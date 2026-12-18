import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import worker from '../worker/cloudflare.mjs';
import {questions} from '../web/survey.js';

test('the crawlable questionnaire matches the questions and choices in the test',()=>{
  const html=readFileSync(new URL('../web/past-life.html',import.meta.url),'utf8');
  const list=html.match(/<ol id="questionList">([\s\S]*?)<\/ol>/)[1];
  const published=[...list.matchAll(/<li><strong>([^<]+)<\/strong><p>([^<]+)<\/p><\/li>/g)]
    .map(([,title,options])=>({title,options:options.split(' · ')}));
  assert.deepEqual(published,questions);
});

test('each questionnaire option has its own WebP illustration',()=>{
  const images=new Set();
  for(const [questionIndex,question] of questions.entries()){
    for(const [optionIndex,label] of question.options.entries()){
      const file=new URL(`../web/assets/choices/q${questionIndex+1}-${optionIndex+1}.webp`,import.meta.url);
      const bytes=readFileSync(file);
      assert.equal(bytes.toString('ascii',8,12),'WEBP',label);
      const content=bytes.toString('base64');
      assert.ok(!images.has(content),label);
      images.add(content);
    }
  }
});

test('전생록 홈의 검색·공유 설명이 같고 80자 이내다',()=>{
  const html=readFileSync(new URL('../web/index.html',import.meta.url),'utf8');
  const description=html.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.ok(description.trim() && [...description].length<=80);
  for(const tag of ['property="og:description"','name="twitter:description"']){
    assert.ok(html.includes('<meta '+tag+' content="'+description+'">'));
  }
  const website=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(website.description,description);
  assert.match(html,/rel="icon" href="\/favicon\.ico"/);
});

test('전생록의 기본 파비콘은 GET과 HEAD에 같은 아이콘 정보를 반환한다',async()=>{
  const icon=method=>worker.fetch(new Request('https://jeonsaengrok.com/favicon.ico',{method}),{AUCTION_DOMAIN_LIVE:'1'});
  const get=await icon('GET');
  assert.equal(get.status,200);
  assert.equal(get.headers.get('content-type'),'image/x-icon');
  const file=Buffer.from(await get.arrayBuffer());
  assert.deepEqual([...file.subarray(0,8)],[0,0,1,0,1,0,48,48]);
  assert.equal(file.readUInt32LE(14)+file.readUInt32LE(18),file.length);
  const head=await icon('HEAD');
  assert.equal(head.status,200);
  assert.equal(head.headers.get('content-length'),String(file.length));
  assert.equal(head.body,null);
});
