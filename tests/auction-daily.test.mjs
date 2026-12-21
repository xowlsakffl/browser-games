import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dailyLine, dailyQuiz, dailyUrl, seoulDay } from '../web/auction/daily.mjs';
import { matchupKey, reviewDeck } from '../web/auction/deck.mjs';

const items=JSON.parse(await readFile(new URL('../web/auction/products.json',import.meta.url),'utf8'));
const byId=new Map(items.map(item=>[item.id,item]));
const quiz=(url,today)=>dailyQuiz(url,byId,today);
const base=new URL('https://howmuch.win/daily/');

test('한국 자정에 교체하고 이전 도전장은 두 언어에서 같은 대진과 점수를 유지한다',()=>{
  const midnight=Date.parse('2026-12-21T15:00:00Z');
  assert.equal(seoulDay(midnight-1),'2026-12-21');
  assert.equal(seoulDay(midnight),'2026-12-22');
  const first=quiz(base,seoulDay(midnight-1));
  assert.equal(first.beat,null);
  assert.notDeepEqual(quiz(base,seoulDay(midnight)).deck,first.deck);
  for(const lang of ['ko','en'])for(let beat=0;beat<=5;beat++){
    const url=new URL(dailyUrl(lang,first.date,beat));
    assert.equal(url.pathname,lang==='ko'?'/daily/':'/en/daily/');
    assert.deepEqual(quiz(url,seoulDay(midnight)),{...first,beat});
  }
  for(const day of ['2026-12-20','2026-12-23','2026-11-31','2026-12-00','abc']){
    assert.deepEqual(quiz(new URL('?day='+day+'&beat=4',base),'2026-12-22'),quiz(base,'2026-12-22'));
  }
  assert.equal(quiz(new URL('?day=2026-12-21&beat=6',base),'2026-12-22').beat,null);
});

test('오늘의 5판은 56일간 280개 고유 대진, 매주 70개 다른 물건, 쉬운 첫 판, 반전과 접전을 보장한다',()=>{
  const days=[],pairs=new Set();
  for(let i=0;i<120;i++){
    const date=seoulDay(Date.parse('2026-12-21')+86400000*i);
    if(i%56===0)pairs.clear();
    const {deck}=quiz(base,date);
    if(i>=1&&i<=56)assert.equal(deck.filter(id=>byId.get(id).matchup>50).length,6);
    assert.equal(deck.length,10);
    days.push(deck);
    const week=days.slice(-7).flat();
    assert.equal(new Set(week).size,week.length);
    const winningSides=new Set();
    let twist=false;
    for(let j=0;j<10;j+=2){
      const ids=deck.slice(j,j+2);
      const [a,b]=ids.map(id=>byId.get(id)).sort((a,b)=>b.price-a.price);
      assert.ok(a.price>b.price);
      assert.notEqual(a.matchup,b.matchup);
      assert.notEqual(a.group,b.group);
      winningSides.add(ids.indexOf(a.id));
      assert.ok(!pairs.has(matchupKey(ids)));
      pairs.add(matchupKey(ids));
      if(j===0)assert.ok(a.price/b.price>10);
      if(j===8)assert.ok(a.price-b.price<20);
      if(j===2 || j===4)twist ||= Boolean(dailyLine(a,b,'ko'));
      if(j===0||dailyLine(a,b,'ko')){
        for(const lang of ['ko','en'])assert.ok(dailyLine(a,b,lang)?.length);
      }
    }
    assert.equal(winningSides.size,2);
    assert.ok(twist);
    if(i%56===55)assert.equal(pairs.size,280);
  }
});

test('오답만 재도전해도 원래 대진 순서와 선택 기록을 바꾸지 않는다',()=>{
  const picks=[{pair:['A','B'],correct:false},{pair:['C','D'],correct:true},{pair:['E','F'],correct:false}];
  const original=structuredClone(picks);
  for(let n=0;n<30;n++){
    const deck=reviewDeck(picks);
    assert.equal(deck.length,4);
    assert.deepEqual([matchupKey(deck.slice(0,2)),matchupKey(deck.slice(2))].sort(),['A~B','E~F']);
    assert.deepEqual(picks,original);
  }
  assert.deepEqual(reviewDeck([picks[1]]),[]);
});
