import {runInNewContext} from 'node:vm';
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

// Keep Google and the generation API off the network while exercising the actual home handlers.
function homeScreen({hash='', session=null, saved=false, blocked=false}={}) {
  const elements=new Map(), requests=[], events={};
  function element(){
    return {
      children:[], append(...items){this.children.push(...items);},
      replaceChildren(){this.children=[];}, setAttribute(){}, focus(){},
      addEventListener(type,fn){this[type]=fn;},
    };
  }
  function get(id){
    if(!elements.has(id))elements.set(id,element());
    return elements.get(id);
  }
  const state={session,requests,get,events,reloads:0};
  const location={origin:'https://jeonsaengrok.com',hostname:'jeonsaengrok.com',hash,
    reload(){state.reloads++;},replace(url){state.redirect=url;}};
  const sandbox={questions, location, history:{replaceState(_,title,hash){location.hash=hash;}},
    window:{addEventListener(type,fn){events[type]=fn;}},
    document:{getElementById:get,createElement:element,head:{append(script){requests.push(script.src);}}},
    fetch:async()=>({json:async()=>({server:true})}),
    sessionStorage:{getItem:()=>state.session,setItem(){if(blocked)throw Error('blocked');},removeItem(){}},
    readSession:()=>state.session,writeSession:value=>{state.session=value;},
    listSavedReadings:()=>saved ? [{id:'sample',created:0,reading:{title:'기록'}}] : [],
    shortRole:()=>'',
  };
  const source=file=>readFileSync(new URL('../web/'+file,import.meta.url),'utf8');
  sandbox.startAds=()=>{runInNewContext(source('public-ads.js'),sandbox);return Promise.resolve();};
  runInNewContext(source('app.js').replace(/^import .*;$/gm,'').replace("import('./public-ads.js')",'startAds()'),sandbox);
  return state;
}

test('홈 광고는 공개 첫 화면에서 한 번만 요청하고 첫 답은 광고 없는 다음 문서로 이어진다',()=>{
  const home=homeScreen();
  assert.deepEqual(home.requests,['https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9112551758734193']);
  home.get('answers').children[2].click({detail:1});
  assert.equal(home.reloads,1);
  assert.equal(home.session.draft.answers[0],2);
  assert.equal(home.get('questionTitle').textContent,questions[0].title);
  const next=homeScreen({session:home.session});
  assert.equal(next.get('questionTitle').textContent,questions[1].title);
  assert.equal(next.requests.length,0);
  next.get('answers').children[0].click({detail:1});
  assert.equal(next.get('questionTitle').textContent,questions[2].title);
  assert.equal(next.reloads,0);
});

test('설문 바로가기, 저장 목록, 결과, 저장소 접근 제한 화면에서 광고를 요청하지 않는다',()=>{
  for(const options of [{hash:'#reading'},{hash:'#result'},{hash:'#loading'},{hash:'#example'},{saved:true},{blocked:true}]){
    assert.equal(homeScreen(options).requests.length,0,JSON.stringify(options));
  }
  for(const page of ['loading','result','friend']){
    const html=readFileSync(new URL('../web/'+page+'.html',import.meta.url),'utf8');
    assert.doesNotMatch(html,/public-ads\.js|adsbygoogle\.js/);
  }
});
