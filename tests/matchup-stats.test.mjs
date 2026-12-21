import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/cloudflare.mjs';
import {localD1} from './local-d1.mjs';

test('대결별 첫 응답을 서버에서 채점하고 재전송 및 다른 선택을 한 번만 센다',async t=>{
  const db=localD1();
  t.after(()=>db.close());
  const origin='https://howmuch.win', url=origin+'/api/auction/matchups';
  const matchup='mountain-stone~photo-toaster', token=crypto.randomUUID();
  const read=async()=>{
    const response=await worker.fetch(new Request(url),{DB:db});
    const {matchups}=await response.json();
    assert.equal(matchups.length,150);
    return matchups.find(row=>row.key===matchup);
  };
  const post=(body,headers={})=>worker.fetch(new Request(url,{method:'POST',
    headers:{Origin:origin,'Content-Type':'application/json',...headers},body:JSON.stringify(body)}),{DB:db});
  assert.equal((await read()).accuracyPct,null);
  for(const choice of ['photo-toaster','photo-toaster','mountain-stone']){
    assert.equal((await post({matchup,token,choice,correct:true})).status,204);
  }
  const miss=await read();
  assert.deepEqual([miss.responses,miss.correct,miss.accuracyPct],[1,0,0]);
  assert.equal((await post({matchup,token:crypto.randomUUID(),choice:'mountain-stone'})).status,204);
  const result=await read();
  assert.deepEqual([result.responses,result.correct,result.accuracyPct],[2,1,50]);
  for(const error of [{choice:'unknown'},{matchup:'other~pair'},{token:'bad'}]){
    assert.equal((await post({matchup,token,choice:'mountain-stone',...error})).status,422);
  }
  for(const headers of [{'Sec-GPC':'1'},{DNT:'1'}]){
    assert.equal((await post({matchup,token:crypto.randomUUID(),choice:'mountain-stone'},headers)).status,204);
  }
  assert.equal((await read()).responses,2);
  assert.equal((await post({}, {Origin:'https://elsewhere.example'})).status,403);
  assert.equal((await post({padding:'x'.repeat(512)})).status,413);
});
