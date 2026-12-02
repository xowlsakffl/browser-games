import test from 'node:test';
import assert from 'node:assert/strict';
import {readSession,writeSession} from '../web/reading-session.js';
import {questions} from '../web/survey.js';

function mockSessionStorage(t){
  const data=new Map();
  const previous=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
    getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)
  }});
  t.after(()=>{
    if (previous) Object.defineProperty(globalThis,'sessionStorage',previous);
    else delete globalThis.sessionStorage;
  });
  return data;
}

test('a completed reading starts a fresh survey while the result and later drafts remain available', t=>{
  mockSessionStorage(t);
  const answers=questions.map(()=>0);
  const reading={title:'기록',choiceMade:'사실을 말한다'};
  writeSession({stage:'done',answers,reading,savedId:'record-1',draft:{answers,step:answers.length}});
  const completed=readSession();
  assert.deepEqual(completed.draft,{});
  assert.deepEqual(completed.reading,reading);
  assert.equal(completed.savedId,'record-1');
  assert.deepEqual(completed.answers,answers);
  const draft={answers:questions.map((_,i)=>i===0 ? 1 : null),step:1};
  writeSession({...completed,stage:'draft',draft});
  assert.deepEqual(readSession().draft,draft);
  writeSession({...completed,stage:'retry',draft:{answers,step:answers.length}});
  assert.equal(readSession().draft.step,answers.length);
});

test('legacy personal input is discarded while a completed story remains usable', t=>{
  const data=mockSessionStorage(t);
  const key='jeonsaeng.reading-session.v1';
  const observations=[{name:'코',reading:'약 30%입니다.'}];
  const face={marks:{},observations:[{...observations[0],mark:{x:0.2,y:0.3}}]};
  const legacy={updated:Date.now(),stage:'done',reading:{title:'기록'},profile:{face},
    draft:{values:{traits:['밥값 먼저 내기']},step:2,features:face,preview:'data:image/jpeg;base64,example',photoName:'private.jpg'}};
  data.set(key,JSON.stringify(legacy));
  const restored=readSession();
  assert.equal(restored.profile,undefined);
  assert.deepEqual(restored.draft,{});
  assert.deepEqual(restored.reading,legacy.reading);
  assert.doesNotMatch(data.get(key),/preview|photoName|observations|features|밥값/);
  data.set(key,JSON.stringify({...legacy,stage:'running'}));
  assert.equal(readSession(),null);
  assert.equal(data.has(key),false);
  const old=[2,1,0,2,3,1,2,0];
  for(const version of [3,4]){
    data.set(key,JSON.stringify({version,stage:'ready',answers:old,draft:{answers:old,step:8},updated:Date.now()}));
    assert.equal(readSession(),null);
    assert.equal(data.has(key),false);
  }
});
