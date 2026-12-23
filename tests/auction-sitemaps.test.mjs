import test from 'node:test';
import assert from 'node:assert/strict';
import {localD1} from './local-d1.mjs';
import worker from '../worker/cloudflare.mjs';
import {auctionOrigin} from '../worker/auction-domain.mjs';

test('간소화한 사이트맵은 저장소 장애나 조건부 요청에도 온전한 XML로 응답한다',async()=>{
  const headers={'If-None-Match':'*', Range:'bytes=100-110', Cookie:'ignored=1'};
  const get=(path,method='GET')=>worker.fetch(new Request(auctionOrigin+path,{headers,method}),{});
  const r=await get('/pages.xml');
  assert.equal(r.status,200);
  assert.equal(r.headers.get('Content-Type'),'application/xml; charset=utf-8');
  const xml=await r.text();
  assert.ok(xml.includes('<loc>https://howmuch.win/ko/</loc>'));
  assert.ok(xml.trim().endsWith('</urlset>'));
  const head=await get('/pages.xml','HEAD');
  assert.equal(await head.text(),'');
  assert.equal(Number(head.headers.get('Content-Length')),Buffer.byteLength(xml));
  assert.equal((await get('/sitemap.xml')).status,503);
  const response=await worker.fetch(new Request(auctionOrigin+'/sitemap.txt?a=1',{headers}),{
    ASSETS:{fetch(r){
      assert.equal(r.url,auctionOrigin+'/_howmuch/sitemap.txt');
      assert.deepEqual([...r.headers],[]);
      return new Response(auctionOrigin+'/en/\n');
    }}
  });
  assert.equal(response.status,200);
});

test('사이트맵 진단은 구글망의 검사와 수집을 구분하고 요청 원문은 기록하지 않는다',async t=>{
  const db=localD1(), promises=[];
  t.after(()=>db.close());
  const ctx={waitUntil:promise=>promises.push(promise)};
  const probe=async(asn,agent)=>{
    const req=new Request(auctionOrigin+'/pages.xml?secret=hidden',{headers:{'User-Agent':agent+' private details'}});
    Object.defineProperty(req,'cf',{value:{asn}});
    const result=await worker.fetch(req,{DB:db},ctx);
    assert.equal(result.status,200);
  };
  await probe(100,'Googlebot');
  await probe(15169,'Google-InspectionTool');
  await probe(15169,'Googlebot');
  await probe(15169,'Googlebot');
  await Promise.all(promises);
  const res=await worker.fetch(new Request(auctionOrigin+'/api/auction/sitemap-status'),{DB:db});
  const report=await res.json();
  assert.deepEqual(report.totals.map(t=>[t.agent,t.hits,t.status]),[['googlebot',2,200],['inspection',1,200]]);
  assert.doesNotMatch(JSON.stringify(report),/private|secret|hidden/);
});
