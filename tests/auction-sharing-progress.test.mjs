import test from 'node:test';
import assert from 'node:assert/strict';
import { sharedPair, challengeUrl, shareChallenge, sharedFive, fiveUrl } from '../web/auction/challenge.mjs';
import { progressTracker } from '../web/auction/progress.mjs';
import worker from '../worker/cloudflare.mjs';
import { localD1 } from './local-d1.mjs';

const site = 'https://howmuch.win';
const sample = crypto.randomUUID();
const catalog = new Map([['left',{price:3}], ['right',{price:2}], ['tie',{price:3}]]);

test('도전장은 다섯 쌍의 순서와 점수만 전달하고 바뀐 대진이나 잘못된 점수는 거른다', () => {
  const products=new Map();
  const picks=Array.from({length:5}, (_,i)=>{
    const pair=['b'+i,'a'+i];
    products.set(pair[0],{price:3,matchup:i});
    products.set(pair[1],{price:9,matchup:i});
    return {pair,correct:i<3};
  });
  const url=new URL(fiveUrl(picks));
  assert.deepEqual([...url.searchParams.keys()],['five','beat']);
  const deck=picks.flatMap(p=>p.pair);
  assert.deepEqual(sharedFive(url,products),{deck,beat:3});
  for(const beat of ['-1','6','1.5','NaN','']){
    url.searchParams.set('beat',beat);
    assert.equal(sharedFive(url,products),null);
  }
  url.searchParams.set('beat','0');
  for(const ids of [deck.slice(0,8),deck.with(2,'a0'),deck.with(0,'retired'),deck.toSpliced(0,3,'b0','b1','a0')]){
    url.searchParams.set('five',ids.join('~'));
    assert.equal(sharedFive(url,products),null);
  }
});

test('공유 링크는 양쪽 물건 순서만 담고 언어 리디렉션을 거친 후에도 같은 문제를 연다', async () => {
  const url = new URL(challengeUrl(['right','left']));
  assert.deepEqual([...url.searchParams.keys()], ['duel']);
  for (const language of ['ko','en']) {
    const response = await worker.fetch(new Request(url, {headers:{'Accept-Language':language}}), {});
    const destination = new URL(response.headers.get('location'));
    assert.equal(destination.pathname, '/'+language+'/');
    assert.deepEqual(sharedPair(destination,catalog), ['right','left']);
    destination.searchParams.set('setlang','1');
    const selected = await worker.fetch(new Request(destination), {});
    assert.deepEqual(sharedPair(new URL(selected.headers.get('location')),catalog), ['right','left']);
  }
  for (const value of ['missing~left','left~left','left~tie','left','left~right~tie','']) {
    url.searchParams.set('duel',value);
    assert.equal(sharedPair(url,catalog),null);
  }
});

test('브라우저 집계는 중복 클릭·다시 방문·전송 실패 후에도 1·5·10만 전송한다', async () => {
  const records = new Map(), attempts = [];
  let online = false;
  const options = {
    storage:{getItem:k=>records.get(k), setItem:(k,v)=>records.set(k,v)},
    locked:fn=>fn(), newId:()=>sample,
    send:async (id,step)=>{ assert.equal(id,sample); attempts.push(step); return online; }
  };
  const first = progressTracker(options);
  await first.sync();
  assert.deepEqual(attempts,[]);
  await first.answer('duel:left~right');
  assert.deepEqual(attempts,[1]);
  online = true;
  const next = progressTracker(options);
  await next.sync();
  await Promise.all([next.answer('duel:left~right'),next.answer('duel:left~right')]);
  for (let i=1; i<=13; i++) await next.answer('round:'+i);
  assert.deepEqual(attempts,[1,1,5,10]);
});

test('공유 창을 취소하면 멈추고, 공유나 복사가 불가능한 환경에서도 링크를 가져갈 수 있다', async t => {
  const ids=['right','left'], url=challengeUrl(ids);
  let copied, manual;
  t.mock.getter(globalThis,'navigator',()=>platform);
  const platform={clipboard:{writeText:async value=>{copied=value;}}};
  const share=()=>shareChallenge(ids,'Matchup',value=>{manual=value;});
  assert.equal(await share(),'copied');
  assert.equal(copied,url);
  platform.share=async data=>{assert.equal(data.url,url);};
  assert.equal(await share(),'shared');
  platform.share=async()=>{throw new DOMException('Cancelled','AbortError');};
  assert.equal(await share(),'cancelled');
  platform.share=async()=>{throw new Error('Blocked');};
  delete platform.clipboard;
  assert.equal(await share(),'manual');
  assert.equal(manual,url);
});

test('도달률의 분모와 분자는 브라우저당 한 번만 세며 재전송과 역순 도착에 안전하다', async t => {
  const db = localD1();
  t.after(()=>db.close());
  const report = () => db.prepare('SELECT * FROM auction_retention').first();
  const post = (id,milestone,origin=site) => worker.fetch(new Request(site+'/api/auction/progress',{
    method:'POST', headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({id,milestone})
  }), {DB:db});
  assert.equal((await report()).fifth_pct,null);
  const second = crypto.randomUUID(), third = crypto.randomUUID();
  for (const [id,step] of [[sample,5],[sample,1],[sample,5],[second,1],[third,1],[sample,10],[third,5]]) {
    assert.equal((await post(id,step)).status,204);
  }
  assert.deepEqual({...await report()},{first_round:3,fifth_round:2,tenth_round:1,fifth_pct:66.7,tenth_pct:33.3});
  assert.equal((await post(second,8)).status,400);
  assert.equal((await post([sample],1)).status,400);
  assert.equal((await post(second,10,'https://example.com')).status,403);
  assert.equal((await worker.fetch(new Request(site+'/api/auction/progress'),{DB:db})).status,405);
});
