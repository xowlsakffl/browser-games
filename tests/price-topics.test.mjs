import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { topics } from '../tools/price-topics.mjs';
import { auctionPagePath, auctionOrigin } from '../worker/auction-domain.mjs';
import { sharedPair } from '../web/auction/challenge.mjs';

const read=path=>readFile(new URL('../web/'+path,import.meta.url),'utf8');
const all=JSON.parse(await read('auction/products.json'));
const stock=new Map(all.map(p=>[p.id,p]));
const pathOf=(t,l)=>auctionPagePath(l,'products/'+t.slug);
const html=path=>read('_howmuch'+path+'index.html');

test('가격 안내 10편의 한영 주소, 제목, 선택지, 판매 링크와 다음 문제가 일치한다',async()=>{
  assert.equal(topics.length,10);
  assert.equal(new Set(topics.map(t=>t.slug)).size,topics.length);
  const titles=new Set(),descriptions=new Set(),duels=new Set();
  for(const lang of ['ko','en']){
    const home=await html(auctionPagePath(lang));
    const catalog=await html(auctionPagePath(lang,'products'));
    let winnersOnLeft=0;
    for(const [i,t] of topics.entries()){
      const url=pathOf(t,lang), body=await html(url);
      for(const source of [home,catalog])assert.ok(source.includes('href="'+url+'"'));
      const title=body.match(/<title>(.*?)<\/title>/)[1];
      const description=body.match(/<meta name="description" content="([^"]+)"/)[1];
      titles.add(title); descriptions.add(description);
      assert.ok(body.includes('<h1>'+title+'</h1>'));
      assert.doesNotMatch(body,/\{\d+\}|\bundefined\b|NaN/);
      assert.ok(body.includes('href="'+pathOf(topics[(i+1)%topics.length],lang)+'"'));
      const pair=[...body.matchAll(/data-pick="([^"]+)" data-usd="([^"]+)"/g)];
      const ids=pair.map(m=>m[1]);
      assert.equal(pair.length,2);
      assert.deepEqual(new Set(ids),new Set([t.items[0][0],t.rival]));
      if(Number(pair[0][2])>Number(pair[1][2]))winnersOnLeft++;
      const game=new URL(body.match(/class="guide-open"><a href="([^"]+)"/)[1],auctionOrigin);
      assert.equal(game.pathname,auctionPagePath(lang));
      assert.deepEqual(sharedPair(game,stock),ids);
      duels.add(ids.slice().sort().join('~'));
      for(const [,id,usd] of pair){
        const p=stock.get(id);
        assert.equal(Number(usd),p.price);
        assert.ok(body.includes('src="'+p.photo+'"'));
        assert.ok(body.includes('href="'+p.source.replaceAll('&','&amp;')+'"'));
      }
      const rows=body.match(/<tbody>(.*?)<\/tbody>/)[1].match(/<tr>.*?<\/tr>/g);
      assert.equal(rows.length,t.items.length);
      t.items.forEach(([id,k,e,variant,usd],j)=>{
        const p=stock.get(id),link=new URL(rows[j].match(/href="([^"]+)"/)[1].replaceAll('&amp;','&'));
        const expected=new URL(p.source);
        if(variant)expected.searchParams.set('variant',variant);
        assert.equal(link.href,expected.href);
        assert.ok(rows[j].includes('data-usd="'+(usd??p.price)+'"'));
      });
    }
    assert.equal(winnersOnLeft,5);
  }
  assert.equal(titles.size,20);
  assert.equal(descriptions.size,20);
  assert.equal(duels.size,10);
});

test('중량 계산기는 선택한 상품의 단위와 가격만 사용한다',async()=>{
  const grams=new Map([['caviar-price',28.349523125],['white-truffle-price',100],['parmesan-wheel-price',36287.3896]]);
  for(const t of topics){
    const page=await html(pathOf(t,'ko'));
    assert.equal(page.includes('id="use-grams"'),grams.has(t.slug));
    if(!grams.has(t.slug))continue;
    const [,w,v]=page.match(/class="guide-meter" data-grams="([\d.]+)" data-total="([\d.]+)"/);
    assert.ok(Math.abs(+w-grams.get(t.slug))<1e-8);
    assert.equal(+v,stock.get(t.items[0][0]).price);
    const usd=page.match(/<output for="use-grams"><span class="archive-price" data-usd="([\d.]+)"/)[1];
    assert.ok(Math.abs(usd-v*t.portions.initial/w)<1e-8);
  }
});
