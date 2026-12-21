import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import worker from '../worker/cloudflare.mjs';
import { prices } from '../web/auction/currency.mjs';
import { revealLines } from '../web/auction/copy.mjs';
import { buildDeck, buildSeries, matchupKey, expectedAccuracy } from '../web/auction/deck.mjs';

const web = new URL('../web/', import.meta.url);
const read = (path, encoding) => readFile(new URL(path, web), encoding);
const lots = JSON.parse(await read('auction/products.json', 'utf8'));

test('현재 150개 대결은 가격순으로 각각 한국어·영어 해설이 있다', () => {
  for (const number of new Set(lots.map(item=>item.matchup))) {
    const pair=lots.filter(item=>item.matchup===number).sort((a,b)=>b.price-a.price);
    const key=pair.map(item=>item.id).join('~');
    assert.ok(revealLines[key]?.ko && revealLines[key]?.en,key);
  }
});

test('50판은 쉬운 첫 판, 3판 이내 반전, 완급을 둔 난이도 상승과 중복 없는 대진을 보장한다', () => {
  const byId = new Map(lots.map(p => [p.id,p]));
  const surprisingWinners=new Set(['mountain-stone','century-vinegar','silver-pencil','elephant-coffee','toilet-brush','silver-ethernet','toothbrush-cup','pill-weight','gold-popcorn','cork-stool','car-paint','apollo-foil-square','hot-dog-bag','monster-game','cardboard-chair','tungsten-cube','dino-skin','melon']);
  const changes = new Set();
  const slot=n=>(n-1)%50+1;
  const reversalSlots=new Set(lots.filter(p=>surprisingWinners.has(p.id)).map(p=>p.matchup));
  for (let i=0; i<150; i++) {
    const series=buildSeries(lots);
    assert.equal(series.length,3);
    assert.equal(new Set(series.flat()).size,300);
    assert.ok(series[0].slice(2,6).some(id=>byId.get(id).matchup>50 && [1,3,16,25,36,39].includes(slot(byId.get(id).matchup))));
    for(const deck of series){
    assert.equal(deck.length,100);
    assert.equal(new Set(deck).size,100);
    let affordableRounds=0;
    for (let j=0; j<deck.length; j+=2) {
      const [a,b]=deck.slice(j,j+2).map(id=>byId.get(id));
      assert.equal(a.matchup,b.matchup);
      assert.notEqual(a.price,b.price);
      if(j===0) assert.ok([14,32,41,43,46].includes(slot(a.matchup)));
      affordableRounds=Math.max(a.price,b.price)<150 ? affordableRounds+1 : 0;
      assert.ok(affordableRounds<=6, '저가 상품끼리만 일곱 판 연속 나오지 않아야 한다');
    }
    const matchups=deck.filter((_,index)=>index%2===0).map(id=>byId.get(id).matchup);
    assert.ok(matchups.slice(1,3).some(id=>[1,3,16,25,36,39].includes(slot(id))));
    const winners=deck.filter((_,j)=>j%2===0).map((id,j)=>{
      const [a,b]=[id,deck[j*2+1]].map(k=>byId.get(k));
      return a.price>b.price?a.id:b.id;
    });
    for(let start=5;start<50;start+=5) assert.ok(winners.slice(start,start+5).some(id=>reversalSlots.has(slot(byId.get(id).matchup))));
    const mean=ns=>ns.reduce((a,n)=>a+expectedAccuracy(n),0)/ns.length;
    assert.ok(mean(matchups.slice(0,5))>mean(matchups.slice(5,20)));
    assert.ok(mean(matchups.slice(5,20))>mean(matchups.slice(20)));
    for(const start of [20,30,40]) assert.ok(matchups.slice(start,start+5).some(n=>expectedAccuracy(n)===.85));
    changes.add(deck.slice(10).join('~'));
    const previous=deck.slice(-2);
    const replay=buildDeck(lots,previous);
    assert.ok(replay.slice(0,2).every(id=>!previous.includes(id)));
    assert.ok([14,32,41,43,46].includes(slot(byId.get(replay[0]).matchup)));
    assert.ok(replay.slice(2,6).some(id=>[1,3,16,25,36,39].includes(slot(byId.get(id).matchup))));
    }
  }
  assert.ok(changes.size>1);
});

test('대결 순서와 관계없이 표본 30건부터 실제 첫 응답을 반영한다', () => {
  const key=matchupKey(['mountain-stone','photo-toaster']);
  assert.equal(key,matchupKey(['photo-toaster','mountain-stone']));
  assert.equal(expectedAccuracy(1,{responses:29,correct:0}),expectedAccuracy(1));
  assert.ok(expectedAccuracy(1,{responses:100,correct:99})>expectedAccuracy(32));
});

test('언어에 따라 통화 순서가 바뀌고 환산 전 달러의 센트 단위를 보존한다', () => {
  const fx = {rate: 1300};
  assert.deepEqual(prices(382.46, 'ko', fx), {primary:'약 497,198원', secondary:'$382.46'});
  assert.deepEqual(prices(382.46, 'en', fx), {primary:'$382.46', secondary:'≈ ₩497,198'});
  assert.equal(prices(1500, 'en').primary, '$1,500');
});

test('300개 상품 모두 서로 다른 판매처 사진, 실제 판매 URL, 양국어 설명과 검증일을 갖는다', async () => {
  assert.equal(lots.length,300);
  const hashes=new Set();
  for (const p of lots) {
    const photo=await read(p.photo.slice(1));
    assert.equal(photo.readUInt16BE(0),0xffd8);
    hashes.add(createHash('sha256').update(photo).digest('hex'));
    for (const url of [p.source,p.photoSource]) assert.equal(new URL(url).protocol,'https:');
    assert.ok(p.name && p.en.name && p.story && p.en.story && p.price>0);
    assert.match(p.checked,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(['asking','dealer','retail'].includes(p.priceType));
  }
  assert.equal(hashes.size,lots.length);
  for (const k of ['id','photoSource','source']) assert.equal(new Set(lots.map(p=>p[k])).size,lots.length,k);
});

test('the game and both static records pages are linked, translated and listed in the sitemap', async () => {
  const sitemap=await read('sitemap.xml','utf8');
  const home=await read('index.html','utf8');
  assert.ok(home.includes('href="https://howmuch.win/"'));
  for(const [prefix,lang] of [['auction/','ko'],['auction/en/','en']]){
    for(const [file,suffix] of [['index.html',''],['records.html','records.html']]){
      const html=await read(prefix+file,'utf8');
      const canonical='https://jeonsaengrok.com/'+prefix+suffix;
      assert.ok(html.includes('lang="'+lang+'"'));
      assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));
      assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'));
      assert.match(html,/hreflang="ko"/);assert.match(html,/hreflang="en"/);
      assert.equal(html.includes('/public-ads.js'),file==='records.html');
      if(file==='index.html') assert.match(html, /<script type="module" src="\/auction\/game\.js"><\/script>/);
      if(file==='records.html'){
        assert.equal((html.match(/<article /g)||[]).length,lots.length);
        assert.equal((html.match(/class="seller-link"/g)||[]).length,lots.length);
        for(const lot of lots)assert.ok(html.includes('id="'+lot.id+'"'));
        assert.doesNotMatch(html,/원본 사진 그대로 사용|Original photograph, reproduced unchanged|class="photo-explanation"/i);
      }
    }
  }
});

test('auction canonicals serve index assets and aliases preserve the query string',async()=>{
  const env={ASSETS:{fetch:request=>new Response(new URL(request.url).pathname)}};
  for(const base of ['/auction','/auction/en']){
    for(const path of [base,base+'/index.html']){
      const r=await worker.fetch(new Request('https://jeonsaengrok.com'+path+'?q=1'),env);
      assert.equal(r.status,308);assert.equal(r.headers.get('location'),'https://jeonsaengrok.com'+base+'/?q=1');
    }
    const r=await worker.fetch(new Request('https://jeonsaengrok.com'+base+'/'),env);
    assert.equal(await r.text(),base+'/index.html');
  }
});
