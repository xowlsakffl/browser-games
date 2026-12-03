import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import worker from '../worker/cloudflare.mjs';
import { auctionOrigin, originalHost } from '../worker/auction-domain.mjs';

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

test('새 도메인의 사이트맵에 실린 모든 주소가 올바른 언어와 광고 설정으로 열린다',async()=>{
  const sitemap=await (await visit(auctionOrigin+'/sitemap.xml')).text();
  const pages=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(new Set(pages).size,18);
  const entries=new Set(pages);
  assert.match(await (await visit(auctionOrigin+'/robots.txt')).text(), /Sitemap: https:\/\/howmuch\.win\/sitemap\.xml/);
  const file=await (await visit(auctionOrigin+'/ads.txt')).text();
  const publisher=file.match(/google\.com, (pub-\d+), DIRECT/)[1];
  for(const page of pages){
    const response=await visit(page);
    assert.equal(response.status,200,page);
    const html=await response.text(), url=new URL(page);
    const archive=url.pathname.includes('/records/');
    assert.ok(html.includes(`rel="canonical" href="${page}"`),page);
    assert.ok(html.includes(`lang="${url.pathname.startsWith('/en/')?'en':'ko'}"`));
    assert.ok(html.includes(`name="google-adsense-account" content="ca-${publisher}"`));
    assert.equal(html.includes('src="/public-ads.js"'),archive);
    assert.equal(html.includes('src="/auction/game.js"'),['/','/en/'].includes(url.pathname));
    assert.ok(html.includes('https://jeonsaengrok.com/#reading'));
    assert.ok(html.includes('rel="icon" href="/auction/gavel.svg"'),page);
    assert.ok(html.includes('rel="apple-touch-icon" href="/auction/apple-touch-icon.png"'),page);
    assert.ok(!html.includes('/_howmuch/'));
    const alternate=[...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
    assert.equal(alternate.length,3);
    for(const [,lang,href] of alternate) {
      assert.ok(entries.has(href),href);
      assert.equal(new URL(href).pathname.startsWith('/en/'),lang==='en');
    }
    const schema=JSON.parse(html.match(/application\/ld\+json">([^<]+)</)[1]);
    assert.equal(schema.url,page);
    for(const [,href] of html.matchAll(/href="(\/[^"#]*)(?:#[^"]*)?"/g)) {
      assert.equal((await visit(auctionOrigin+href,false,'HEAD')).status,200,href);
    }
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
  for(const [legacy,next] of [['/auction/','/'],['/auction/en/','/en/'],['/auction/records.html','/records/'],['/auction/en/records.html','/en/records/']]){
    assert.equal((await visit(old+legacy)).status,200);
    const redirect=await visit(old+legacy+'?from=old',true);
    assert.equal(redirect.status,308);
    assert.equal(redirect.headers.get('location'),auctionOrigin+next+'?from=old');
  }
  for(const path of ['/records','/records/index.html','/auction/records.html']){
    const response=await visit(auctionOrigin+path+'?q=1');
    assert.equal(response.headers.get('location'),auctionOrigin+'/records/?q=1');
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
