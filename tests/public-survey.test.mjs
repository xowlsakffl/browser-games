import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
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
