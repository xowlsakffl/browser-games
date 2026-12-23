import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import worker from '../worker/cloudflare.mjs';
import { auctionOrigin, originalHost } from '../worker/auction-domain.mjs';
import { prices } from '../web/auction/currency.mjs';
import { topics } from '../tools/price-topics.mjs';
import { features, groups } from '../tools/product-guides.mjs';
import { coffeeCost, filterPrices, searchKey } from '../web/auction/guide-tools.mjs';

const web=new URL('../web/',import.meta.url);
const old='https://'+originalHost;
const assets={async fetch(request){
  try {
    const path=new URL(request.url).pathname.slice(1);
    const body=await readFile(new URL(path,web));
    return new Response(request.method==='HEAD'?null:body);
  } catch { return new Response(null,{status:404}); }
}};
const visit=(url, live=false, method='GET')=>worker.fetch(new Request(url,{method}),{ASSETS:assets, AUCTION_DOMAIN_LIVE:live?'1':'0'});

test('홈페이지 스타일시트의 글꼴과 이미지가 경매 도메인에서 열린다',async()=>{
  const css=await (await visit(auctionOrigin+'/auction/game.css')).text();
  const urls=[...css.matchAll(/url\("(\/[^"]+)"\)/g)].map(match=>match[1]);
  assert.ok(urls.some(url=>url.endsWith('.woff2')));
  for(const url of new Set(urls))assert.equal((await visit(auctionOrigin+url,true,'HEAD')).status,200,url);
});

test('이전 경매 상세 주소는 종료됐고 기존 기록 목록은 상품 도감으로 이동한다',async()=>{
  for(const prefix of ['', '/en']){
    assert.equal((await visit(auctionOrigin+prefix+'/records/film/')).status,410);
    assert.equal((await visit(auctionOrigin+prefix+'/records/')).headers.get('location'),auctionOrigin+prefix+'/products/');
  }
});

test('이전 운석 대결 링크는 언어와 쿼리를 유지하고 새 주소로 이동한다', async () => {
  for (const prefix of ['', '/en']) {
    const base = auctionOrigin + prefix + '/matchups/';
    for (const suffix of ['', '/', '/index.html']) {
      const response = await visit(base + 'black-pebble-vs-gold-crocodile' + suffix + '?from=share');
      assert.equal(response.status, 308);
      assert.equal(response.headers.get('location'), base + 'murchison-meteorite-vs-gold-crocodile/?from=share');
    }
  }
});

test('대표 주소에서 직접 선택한 언어, 브라우저 선호 언어, 접속 국가 순으로 이동한다',async()=>{
  for (const [languages,cookie,country,expected] of [
    ['ko-KR, en-US;q=0.8','','US','ko'],
    ['en-US, ko;q=0.8','','KR','en'],
    ['en;q=0.3, ko-KR;q=0.9','','US','ko'],
    ['en;q=1, ko;q=1','','KR','en'],
    ['ja-JP, fr;q=0.9','','KR','en'],
    ['ko;q=0, en;q=0.4','','KR','en'],
    ['','','KR','ko'], ['*','','JP','en'],
    ['en','other=ok; __Host-howmuch_lang=ko','US','ko'],
    ['ko','__Host-howmuch_lang=en','KR','en'],
    ['ko','__Host-howmuch_lang=invalid','US','ko']
  ]) {
    const request=new Request(auctionOrigin+'/?from=share',{headers:{'Accept-Language':languages,Cookie:cookie}});
    Object.defineProperty(request,'cf',{value:{country}});
    const response=await worker.fetch(request,{ASSETS:assets});
    assert.equal(response.status,302);
    assert.equal(response.headers.get('location'),auctionOrigin+'/'+expected+'/?from=share');
    assert.match(response.headers.get('cache-control'),/no-store/);
    assert.equal(response.headers.has('set-cookie'),false);
  }
});

test('언어 버튼은 선택을 저장하고 같은 페이지로 돌아가며 언어별 직접 링크는 항상 열린다',async()=>{
  for (const [language,path] of [['ko','/ko/'],['en','/en/'],['ko','/products/food/'],['en','/en/privacy/']]) {
    const request=new Request(auctionOrigin+path+'?ref=menu&setlang=1');
    const response=await worker.fetch(request,{ASSETS:assets});
    const saved=response.headers.get('set-cookie');
    assert.equal(response.status,303);
    assert.equal(response.headers.get('location'),auctionOrigin+path+'?ref=menu');
    assert.match(saved,new RegExp('^__Host-howmuch_lang='+language+';'));
    const next=await worker.fetch(new Request(auctionOrigin+'/',{headers:{Cookie:saved.split(';')[0]}}),{ASSETS:assets});
    assert.equal(next.headers.get('location'),auctionOrigin+'/'+language+'/');
    const other=language==='en'?'ko':'en';
    const direct=await worker.fetch(new Request(auctionOrigin+path,{headers:{Cookie:'__Host-howmuch_lang='+other,'Accept-Language':other}}),{ASSETS:assets});
    assert.equal(direct.status,200);
    assert.ok((await direct.text()).includes('<html lang="'+language+'">'));
  }
});

test('네이버 소유 확인 파일은 가격 게임 도메인에서만 제공한다',async()=>{
  const name='naver4f8230199d6f176eecae939416fad195.html';
  const proof=await visit(auctionOrigin+'/'+name,true);
  assert.equal(proof.status,200);
  assert.equal((await proof.text()).trim(),'naver-site-verification: '+name);
  assert.equal((await visit(old+'/'+name,true)).status,404);
});

test('새 도메인의 사이트맵에 실린 모든 주소가 올바른 언어와 광고 설정으로 열린다',async()=>{
  const sitemap=await (await visit(auctionOrigin+'/sitemap.xml')).text();
  const pages=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(new Set(pages).size,2*(5+topics.length+Object.keys(groups).length+Object.keys(features).length));
  assert.equal(pages.length,new Set(pages).size);
  const entries=new Set(pages);
  const records=[...sitemap.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>(.*?)<\/url>/g)];
  assert.equal(records.length,pages.length);
  const robots=await (await visit(auctionOrigin+'/robots.txt')).text();
  assert.deepEqual(robots.match(/^Sitemap: .+$/gm),['Sitemap: '+auctionOrigin+'/pages.xml']);
  const simple=await (await visit(auctionOrigin+'/pages.xml')).text();
  assert.deepEqual([...simple.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),pages);
  const textMap=await (await visit(auctionOrigin+'/sitemap.txt')).text();
  assert.deepEqual(textMap.trimEnd().split(/\r?\n/),pages);
  assert.equal((await visit(old+'/sitemap.txt',true)).status,404);
  const file=await (await visit(auctionOrigin+'/ads.txt')).text();
  const publisher=file.match(/google\.com, (pub-\d+), DIRECT/)[1];
  for(const page of pages){
    const response=await visit(page);
    assert.equal(response.status,200,page);
    const html=await response.text(), url=new URL(page);
    const archive=/\/(?:products|matchups)\//.test(url.pathname);
    assert.ok(html.includes(`rel="canonical" href="${page}"`),page);
    assert.ok(html.includes(`lang="${url.pathname.startsWith('/en/')?'en':'ko'}"`));
    assert.ok(html.includes(`name="google-adsense-account" content="ca-${publisher}"`));
    assert.equal(html.includes('src="/public-ads.js"'),archive);
    assert.equal(html.includes('src="/auction/game.js"'),['/ko/','/en/','/daily/','/en/daily/'].includes(url.pathname));
    assert.ok(html.includes('https://jeonsaengrok.com/#reading'));
    assert.ok(html.includes('rel="icon" href="/auction/price-tag.svg"'),page);
    assert.ok(html.includes('rel="apple-touch-icon" href="/auction/apple-touch-icon.png"'),page);
    assert.ok(!html.includes('/_howmuch/'));
    const alternate=[...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
    assert.equal(alternate.length,3);
    const [, ,modified,links] = records.find(([,loc])=>loc===page);
    assert.equal(new Date(modified).toISOString().slice(0,10),modified);
    assert.ok(modified <= new Date().toISOString().slice(0,10));
    const english=alternate.find(([,lang])=>lang==='en')[2];
    for(const [,lang,href] of alternate) {
      assert.ok(entries.has(href),href);
      assert.ok(links.includes('hreflang="'+lang+'" href="'+href+'"'));
      if (lang==='x-default') assert.equal(href,english);
      else assert.ok(html.includes('href="'+new URL(href).pathname+'" hreflang="'+lang+'"'));
      assert.equal(new URL(href).pathname.startsWith('/en/'),lang!=='ko');
    }
    assert.ok(!html.includes('setlang='),page);
    assert.ok(html.includes('src="/auction/language.mjs"'));
    assert.ok(html.includes('href="/sitemap.xml"'));
    const schema=JSON.parse(html.match(/application\/ld\+json">([^<]+)</)[1]);
    assert.equal(schema.url,page);
    for(const [,href] of html.matchAll(/href="(\/[^"#]*)(?:#[^"]*)?"/g)) {
      const response=await visit(auctionOrigin+href,false,'HEAD');
      assert.equal(response.status,200,href);
    }
  }
});

test('양쪽 게임 첫 화면에서 쿼리나 리디렉션 없이 모든 사이트맵 페이지에 도달한다',async()=>{
  const urls=(await (await visit(auctionOrigin+'/sitemap.txt')).text()).trim().split(/\r?\n/);
  const graph=new Map();
  for(const page of urls){
    const html=await (await visit(page)).text();
    const anchors=[...html.matchAll(/<a\b[^>]*?\bhref="(\/[^?#"]*)"/g)];
    graph.set(page,anchors.map(m=>auctionOrigin+m[1]).filter(href=>urls.includes(href)));
  }
  for(const locale of ['ko','en']){
    const depth=new Map([[auctionOrigin+'/'+locale+'/',0]]);
    for(const [url,d] of depth){
      for(const to of graph.get(url)) if(!depth.has(to))depth.set(to,d+1);
    }
    assert.deepEqual(new Set(depth.keys()),new Set(urls));
    assert.ok(Math.max(...depth.values())<=3);
  }
});

test('추천 대결의 검색 페이지에는 두 상품의 사진, 판매 링크와 플레이 주소가 있다',async()=>{
  const items=JSON.parse(await readFile(new URL('auction/products.json',web),'utf8'));
  for(const lang of ['ko','en']){
    const prefix=lang==='en'?'/en':'';
    const home=await (await visit(auctionOrigin+'/'+lang+'/')).text();
    const catalog=await (await visit(auctionOrigin+prefix+'/products/')).text();
    const quick=home.match(/<section class="quick-play">([\s\S]*?)<\/section>/)[1];
    const featured=home.match(/<details class="featured-records">([\s\S]*?)<\/details>/)[1];
    assert.equal((quick.match(/class="mini-pair"/g)||[]).length,3);
    assert.equal((catalog.match(/<article class="archive-item"/g)||[]).length,items.length);
    assert.ok(catalog.includes('id="find-product"'));
    assert.ok(catalog.includes('id="new-only"'));
    assert.equal((catalog.match(/ data-expansion>/g)||[]).length,200);
    for(const p of items){
      assert.ok(catalog.includes('src="'+p.photo+'"'),p.id);
      for(const url of [p.source,p.photoSource]){
        assert.ok(catalog.includes('href="'+url.replaceAll('&','&amp;')+'"'),p.id);
      }
      if(p.outOfStock)assert.ok(catalog.includes(lang==='ko'?'확인 당시 품절':'Sold out when checked'));
    }
    for(const [slug,feature] of Object.entries(features)){
      const path=prefix+'/matchups/'+slug+'/';
      const html=await (await visit(auctionOrigin+path)).text();
      const pair=feature.products.map(id=>items.find(p=>p.id===id));
      assert.equal(featured.includes('href="'+path+'"'),pair[0].matchup===pair[1].matchup);
      if(quick.includes('href="'+path+'"')){
        assert.notEqual(pair[0].matchup,pair[1].matchup);
        assert.ok(quick.includes('href="/'+lang+'/?duel='+feature.products.join('~')+'"'));
      }
      assert.ok(catalog.includes('href="'+path+'"'));
      for (const p of pair) {
        const topic=await (await visit(auctionOrigin+prefix+'/products/'+p.group+'/')).text();
        assert.ok(topic.includes('href="'+path+'"'));
      }
      assert.ok(html.includes('?duel='+pair.map(p=>p.id).join('~')));
      for(const p of pair) {
        assert.ok(html.includes('src="'+p.photo+'"'));
        assert.ok(html.includes('href="'+p.source.replaceAll('&','&amp;')+'"'));
        const {primary,secondary}=prices(p.price,lang);
        assert.ok(html.includes('<strong>'+primary+'</strong> <small class="secondary-price">'+secondary+'</small>'));
      }
    }
  }
});

test('도감에서 한글 띄어쓰기, 원화 반올림, 달러 예산, 가격순 정렬을 함께 처리한다',()=>{
  const rows=[{key:searchKey('코끼리 똥 커피 Black Ivory'),price:170},
    {key:searchKey('코끼리 똥 공책'),price:22},{key:searchKey('Banana Phone'),price:39.99}];
  assert.deepEqual(filterPrices(rows,{query:'코끼리똥커피'}),[rows[0]]);
  assert.deepEqual(filterPrices(rows,{query:'IVORY black'}),[rows[0]]);
  assert.deepEqual(filterPrices(rows,{query:'코끼리',budget:'30000',multiplier:1300}),[rows[1]]);
  assert.deepEqual(filterPrices(rows,{sort:'high',budget:'39.99'}),[rows[2],rows[1]]);
  assert.deepEqual(filterPrices(rows,{query:'banana',budget:'51987',multiplier:1300}),[rows[2]]);
  assert.deepEqual(filterPrices(rows,{query:'banana',budget:'51986',multiplier:1300}),[]);
  assert.deepEqual(filterPrices(rows,{sort:'low'}),[rows[1],rows[2],rows[0]]);
  assert.deepEqual(filterPrices(rows,{}), rows);
});

test('커피 한 잔 가격과 남는 원두를 계산하고 양쪽 언어 페이지에 초기값을 제공한다',async()=>{
  assert.deepEqual(coffeeCost(170,40,10),{amount:42.5,cups:4,remaining:0});
  assert.deepEqual(coffeeCost(170,40,16),{amount:68,cups:2,remaining:8});
  assert.throws(()=>coffeeCost(170,40,0),RangeError);
  assert.equal((await visit(auctionOrigin+'/auction/guide-tools.mjs')).status,200);
  for(const prefix of ['','/en']){
    const html=await (await visit(auctionOrigin+prefix+'/matchups/elephant-coffee-vs-paper/')).text();
    assert.ok(html.includes('id="dose"'));
    assert.ok(html.includes('Black Ivory'));
    assert.ok(html.includes('$42.50'));
  }
});

test('경매 도메인의 기본 아이콘과 모바일 아이콘이 경매 전용 파일을 제공한다',async()=>{
  for(const name of ['favicon.ico','apple-touch-icon.png']){
    const response=await visit(auctionOrigin+'/'+name);
    assert.equal(response.status,200);
    const file=Buffer.from(await response.arrayBuffer());
    assert.deepEqual(file,await readFile(new URL('auction/'+name,web)));
    if(name==='favicon.ico'){
      assert.equal(file.readUInt16LE(2),1);
      assert.equal(file.readUInt16LE(4),4);
      assert.deepEqual([0,1,2,3].map(i=>file[6+i*16]),[16,32,48,64]);
    }else{
      assert.equal(file.readUInt32BE(16),180);
      assert.equal(file.readUInt32BE(20),180);
    }
  }
});

test('기존 경매 주소는 도메인 전환 후에만 이동하며 대표 주소는 한 번에 정규화된다',async()=>{
  for(const [legacy,next] of [['/auction/','/ko/'],['/auction/en/','/en/'],['/auction/records.html','/products/'],['/auction/en/records.html','/en/products/']]){
    assert.equal((await visit(old+legacy)).status,200);
    const redirect=await visit(old+legacy+'?from=old',true);
    assert.equal(redirect.status,308);
    assert.equal(redirect.headers.get('location'),auctionOrigin+next+'?from=old');
  }
  for(const path of ['/records','/records/index.html','/auction/records.html']){
    const response=await visit(auctionOrigin+path+'?q=1');
    assert.equal(response.headers.get('location'),auctionOrigin+'/products/?q=1');
  }
  assert.equal((await visit(auctionOrigin.replace('https://','http://www.')+'/en')).headers.get('location'),auctionOrigin+'/en/');
  for(const url of [old+'/_howmuch/index.html',auctionOrigin+'/_howmuch/sitemap.xml',auctionOrigin+'/api/readings',auctionOrigin+'/records/unknown/',auctionOrigin+'/past-life.html']){
    assert.equal((await visit(url)).status,404,url);
  }
  const originalSitemap=await (await visit(old+'/sitemap.xml',true)).text();
  assert.ok(originalSitemap.includes(old+'/'));
  assert.ok(!originalSitemap.includes(old+'/auction/'));
  assert.equal((await visit(auctionOrigin+'/',false,'POST')).status,405);
});

test('오늘의 퀴즈는 양 언어의 게임과 상품 도감에서 찾을 수 있고 언어 전환 시 날짜를 보존한다',async()=>{
  for(const [lang,root,prefix] of [['ko','/ko/','/'],['en','/en/','/en/']]){
    const path=prefix+'daily/';
    for(const home of [root,prefix+'products/']){
      const page=await (await visit(auctionOrigin+home)).text();
      assert.ok(page.includes('href="'+path+'"'));
    }
    const alias=await visit(auctionOrigin+path.slice(0,-1)+'?day=2026-12-21&beat=3');
    assert.equal(alias.status,308);
    assert.equal(alias.headers.get('location'),auctionOrigin+path+'?day=2026-12-21&beat=3');
    const page=await (await visit(auctionOrigin+path)).text();
    assert.ok(page.includes(lang==='ko'?'오늘의 가격 퀴즈':'Daily Price Quiz'));
    assert.ok(page.includes('href="'+root+'"'));
    assert.ok(page.includes('id="report"'));
    const change=await visit(auctionOrigin+path+'?day=2026-12-21&beat=0&setlang=1');
    assert.equal(change.status,303);
    assert.equal(change.headers.get('location'),auctionOrigin+path+'?day=2026-12-21&beat=0');
  }
  assert.equal((await visit(auctionOrigin+'/auction/daily.mjs')).status,200);
});

test('선물 가이드의 여덟 상품과 가격 퀴즈는 실제 판매가와 일치하고 두 언어의 도감에서 연결된다',async()=>{
  const stock=JSON.parse(await readFile(new URL('auction/products.json',web),'utf8'));
  const byId=new Map(stock.map(p=>[p.id,p]));
  for(const lang of ['ko','en']){
    const prefix=lang==='ko'?'/':'/en/';
    const path=prefix+'products/gag-gifts/';
    const html=await (await visit(auctionOrigin+path)).text();
    const links=[...html.matchAll(/href="\/(ko|en)\/\?duel=([^~"]+)~([^"]+)"/g)];
    assert.equal(links.length,5);
    const ids=new Set(links.flatMap(([,locale,a,b])=>{
      assert.equal(locale,lang);
      assert.notEqual(byId.get(a).price,byId.get(b).price);
      return [a,b];
    }));
    assert.equal(ids.size,8);
    for(const id of ids){
      const p=byId.get(id);
      assert.ok(!p.outOfStock && p.price<25);
      assert.ok(html.includes('src="'+p.photo+'"'));
      assert.ok(html.includes('href="'+p.source.replaceAll('&','&amp;')+'"'));
    }
    for(const originPath of ['/'+lang+'/',prefix+'daily/',prefix+'products/']){
      const body=await (await visit(auctionOrigin+originPath)).text();
      assert.ok(body.includes('href="'+path+'"'),originPath);
      if(originPath.endsWith('/products/')){
        const samples=body.match(/<nav class="guide-picks"[\s\S]*?<\/nav>/)[0];
        for(const id of ['croissant-lamp','elephant-coffee','hot-dog-bag']){
          const p=byId.get(id);
          assert.ok(samples.includes('src="'+p.photo+'"'));
          assert.ok(samples.includes('data-guide-usd="'+p.price+'"'));
        }
      }
    }
  }
});
