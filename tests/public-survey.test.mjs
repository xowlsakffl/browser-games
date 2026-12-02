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
