import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import worker from '../worker/cloudflare.mjs';

const web = new URL('../web/', import.meta.url);
const read = (path, encoding) => readFile(new URL(path, web), encoding);
const lots = JSON.parse(await read('auction/lots.json', 'utf8'));

test('each lot identifies a unique image, auction record and reuse terms', async () => {
  assert.equal(lots.length, 100);
  const hashes = new Set();
  for (const lot of lots) {
    const photo = await read(lot.photo.slice(1));
    assert.equal(photo.readUInt16BE(0), 0xffd8);
    hashes.add(createHash('sha256').update(photo).digest('hex'));
    assert.equal(new URL(lot.source).protocol,'https:');
    assert.ok(lot.price > 0 && lot.priceBasis.en && lot.priceBasis.ko);
    for (const name of ['assetId','creator','evidence','license','licenseUrl']) assert.ok(lot.rights[name], lot.id+' '+name);
  }
  assert.equal(hashes.size, lots.length);
  assert.equal(new Set(lots.map(l => l.rights.assetId)).size, lots.length);
});

test('the game and both static records pages are linked, translated and listed in the sitemap', async () => {
  const sitemap=await read('sitemap.xml','utf8');
  const home=await read('index.html','utf8');
  assert.ok(home.includes('href="/auction/"'));
  for(const [prefix,lang] of [['auction/','ko'],['auction/en/','en']]){
    for(const [file,suffix] of [['index.html',''],['records.html','records.html']]){
      const html=await read(prefix+file,'utf8');
      const canonical='https://jeonsaengrok.com/'+prefix+suffix;
      assert.ok(html.includes('lang="'+lang+'"'));
      assert.ok(html.includes('rel="canonical" href="'+canonical+'"'));
      assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'));
      assert.match(html,/hreflang="ko"/);assert.match(html,/hreflang="en"/);
      assert.equal(html.includes('/public-ads.js'),file==='records.html');
      if(file==='records.html'){
        assert.equal((html.match(/<article /g)||[]).length,100);
        assert.equal((html.match(/itemprop="contentUrl"/g)||[]).length,100);
        assert.equal((html.match(/itemprop="license"/g)||[]).length,100);
        for(const lot of lots)assert.ok(html.includes('id="'+lot.id+'"'));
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
