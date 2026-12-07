import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import worker from '../worker/cloudflare.mjs';
import { buildDeck } from '../web/auction/deck.mjs';

const web = new URL('../web/', import.meta.url);
const read = (path, encoding) => readFile(new URL(path, web), encoding);
const lots = JSON.parse(await read('auction/lots.json', 'utf8'));

test('each 50-round deck has unique lots, distinct prices and cross-category matchups', () => {
  const byId = new Map(lots.map(lot => [lot.id, lot]));
  const openings = new Set();
  let previous = [];
  for (let i = 0; i < 500; i++) {
    const deck = buildDeck(lots, previous);
    assert.equal(deck.length, 100);
    assert.equal(new Set(deck).size, 100);
    const first = deck.slice(0, 2);
    assert.ok(first.every(id => !previous.includes(id)));
    if (!previous.length) assert.ok(first.some(id => byId.get(id).openingPick));
    for (const id of first) if (byId.get(id).openingPick) openings.add(id);
    for (let j = 0; j < deck.length; j += 2) {
      const [left, right] = deck.slice(j, j + 2).map(id => byId.get(id));
      assert.notEqual(left.category, right.category);
      assert.notEqual(left.price, right.price);
    }
    previous = deck.slice(-2);
  }
  assert.deepEqual([...openings].sort(), lots.filter(lot=>lot.openingPick).map(lot=>lot.id).sort());
});

test('첫 대결에 낙찰 물건의 사진을 포함하고 과거에 공유한 두 물건도 읽을 수 있다', async () => {
  const catalog=new Map(lots.map(lot=>[lot.id,lot]));
  for(let i=0;i<100;i++){
    const opening=buildDeck(lots).slice(0,2).map(id=>catalog.get(id));
    assert.ok(opening.some(lot=>lot.photoKind!=='reference'));
  }
  const archived=JSON.parse(await read('auction/retired-lots.json','utf8'));
  assert.deepEqual(archived.map(lot=>lot.id).sort(),['among-us-nugget','cheetozard']);
  for(const lot of archived){
    assert.ok(!catalog.has(lot.id));
    assert.equal((await read(lot.photo.slice(1))).readUInt16BE(0),0xffd8);
  }
});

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
        assert.equal((html.match(/<article /g)||[]).length,100);
        assert.equal((html.match(/itemprop="contentUrl"/g)||[]).length,100);
        assert.equal((html.match(/itemprop="license"/g)||[]).length,100);
        for(const lot of lots)assert.ok(html.includes('id="'+lot.id+'"'));
        for(const lot of lots.filter(lot=>lot.photoKind==='reference')){
          assert.ok(lot.photoNote[lang]);
          assert.ok(html.includes(lot.photoNote[lang].replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('"','&quot;')),lot.id);
        }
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
