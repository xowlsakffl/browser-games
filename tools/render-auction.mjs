import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { gameLinks } from './game-links.mjs';

const dir = new URL('../web/auction/', import.meta.url);
const lots = JSON.parse(await readFile(new URL('lots.json', dir), 'utf8'));
const shell = await readFile(new URL('auction-shell.html', import.meta.url), 'utf8');
const origin = 'https://jeonsaengrok.com';
const locales = {
  ko: {
    site: '전생록', title: '얼마에 팔렸게? | 실제 경매 낙찰가 맞히기', catalog: '실제 경매 물건 100개의 낙찰가와 사진 출처',
    description: '실제로 경매에 나온 두 물건 중 어느 쪽의 기록 금액이 더 높을까? 실물 사진으로 고르고 달러 낙찰가, 원화 환산액, 물건에 얽힌 사연을 확인해 보세요.',
    catalogDescription: '퀴즈에 등장한 실물의 경매 연도와 달러 금액, 물건의 사연을 확인하세요. 각 항목에 경매 기록과 사진의 작가·이용 조건을 함께 실었습니다.',
    rules: '두 실물 사진 중 경매 기록의 달러 금액이 더 높은 쪽을 골라 봐. {count}개가 한 번씩 등장해.',
    archiveLink: '낙찰 기록과 사진 이용 조건', privacy: '개인정보·광고 안내', back: '가격 맞히기',
    before: '이 페이지에는 게임의 정답이 나와요.', price: '가격을 읽는 법',
    method: '각 금액은 해당 연도의 미 달러입니다. 기록에 따라 수수료를 포함한 판매가, 해머가(최종 입찰가), 또는 문헌에 기록된 경매가를 표시합니다. 당시 돈의 구매력은 보정하지 않습니다. 게임에 작게 표시되는 원화는 유럽중앙은행의 최근 기준환율로 계산한 참고값입니다.',
    record: '가격 출처', image: '이미지 원본', rights: '이미지 이용 조건', note: '아래에 각 이미지의 저작자와 원본, 이용 조건을 표시했습니다. 게임에 쓰는 사본은 비율을 유지해 크기를 조정하고 JPEG로 저장했습니다. 각 사본에는 표시된 원본의 이용 조건이 적용됩니다.',
    js: '플레이하려면 자바스크립트를 켜 주세요. 경매 기록은 바로 읽을 수 있어요.',
    question: '어느 쪽이 더 비싸게 팔렸을까?', brand:'얼마에 팔렸게?',score:'정답',streak:'연속',failed:'경매 사진을 불러오지 못했어.',retry:'사진 다시 불러오기',skip:'이 대결 건너뛰기',difference:'낙찰가 차이',next:'다음 대결',finished:'준비된 경매 물건을 모두 봤어.',retryRate:'환율 다시 조회',stories:'두 물건의 뒷이야기'
  },
  en: {
    site: 'Jeonsaengrok', title: 'What Did It Sell For? | Guess the Auction Price', catalog: '100 auction sale prices, stories and photo credits',
    description: 'Compare photographs of two actual auction lots. Pick the higher recorded dollar price, then discover the result, the sale history and the story of each object.',
    catalogDescription: 'Explore the objects in the auction game, with their sale years, recorded dollar prices, stories, sources, image credits and reuse terms.',
    rules: 'Pick the object with the higher recorded dollar price. All {count} lots appear once per deck.',
    archiveLink: 'Auction records and image credits', privacy: 'Privacy and advertising', back: 'Play the price quiz',
    before: 'This page reveals the answers to the game.', price: 'How to read the prices',
    method: 'Each amount is in US dollars from the year of sale. The label identifies the reported sale price, hammer price (winning bid), or an amount recorded in a historical auction account. Prices are not adjusted for inflation. The optional won figures in the game use the latest available European Central Bank reference rate.',
    record: 'Price source', image: 'Original image', rights: 'Image terms', note: 'Each entry credits the creator and links to the original image and its reuse terms. Game copies have been resized proportionally and saved as JPEGs. They retain the terms shown for the original.',
    js: 'Enable JavaScript to play. The auction records are also available without it.',
    question:'Which sold for more?',brand:'What Did It Sell For?',score:'Correct',streak:'Streak',failed:'An auction photo couldn’t load.',retry:'Retry photos',skip:'Skip this matchup',difference:'Difference in sale prices',next:'Next matchup',finished:'You’ve seen every lot.',retryRate:'Retry rate',stories:'Behind the two lots'
  }
};
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const route = (lang, archive) => '/auction/' + (lang === 'en' ? 'en/' : '') + (archive ? 'records.html' : '');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
assert.equal(lots.length,100);
for (const field of ['id', 'photo', 'name']) assert.equal(new Set(lots.map(l => l[field])).size, lots.length, field);
for (const lot of lots) {
  assert.match(lot.id,/^[a-z0-9_-]+$/i);
  assert.match(lot.photo,/^\/auction\/media\/[a-z0-9_-]+\.(jpg|webp|png)$/i);
  assert.ok(lot.price > 0 && Number.isInteger(lot.year));
  for (const url of [lot.source, lot.photoPage, lot.rights?.licenseUrl, lot.rights?.evidence]) assert.equal(new URL(url).protocol,'https:');
  assert.ok(lot.rights.creator && lot.rights.assetId && lot.rights.license && lot.priceBasis?.ko && lot.priceBasis?.en);
  assert.ok(lot.story && lot.en?.story && lot.en.name);
}
function head(lang, archive) {
  const w = locales[lang], title = archive ? w.catalog+' | '+w.brand : w.title;
  const desc = archive ? w.catalogDescription : w.description;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="theme-color" content="#f6f5f0"><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${origin+route(lang,archive)}">
${['ko','en','x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${origin+route(l==='en'?'en':'ko',archive)}">`).join('\n')}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${origin+route(lang,archive)}">
<meta property="og:image" content="${origin}/auction/media/mars.jpg"><meta property="og:image:alt" content="${lang==='ko'?'니제르에서 발견된 화성 운석 NWA 16788':'Martian meteorite NWA 16788, found in Niger'}">
<link rel="icon" href="/assets/seal.svg" type="image/svg+xml"><link rel="stylesheet" href="/auction/game.css"><link rel="stylesheet" href="/game-links.css">${archive ? '<script defer src="/public-ads.js"></script>' : '<script defer src="/auction/game.js"></script>'}</head>`;
}
function languages(lang, archive) {
  return `<nav id="languages" class="languages" aria-label="${lang==='ko'?'언어 선택':'Choose language'}">${['ko','en'].map(l=>`<a href="${route(l,archive)}" lang="${l}" hreflang="${l}"${l===lang?' aria-current="page"':''}>${l==='ko'?'한국어':'English'}</a>`).join('')}</nav>`;
}
function footer(lang, archive) {
  const w=locales[lang];
  return gameLinks(lang, archive ? 'auction-records' : 'auction-game') + `<footer><nav class="wrap game-footer"><a href="${route(lang,!archive)}">${archive?w.back:w.archiveLink}</a><a href="/privacy.html${lang==='en'?'#auction-privacy-en':''}">${w.privacy}</a></nav></footer>`;
}
function featuredRecords(lang) {
  const archive = route(lang, true);
  const entries = lang === 'ko'
    ? [['pickford-hair', '메리 픽퍼드의 머리카락'], ['blackie', '에릭 클랩튼의 기타 블래키'], ['mars', '화성 운석 NWA 16788']]
    : [['pickford-hair', 'Mary Pickford’s lock of hair'], ['blackie', 'Eric Clapton’s Blackie guitar'], ['mars', 'The Martian meteorite NWA 16788']];
  const links = entries.map(([id, label]) => `<li><a href="${archive}#${id}">${esc(label)}</a></li>`).join('');
  const title = lang === 'ko' ? '경매 기록 미리 보기 (가격 공개)' : 'Explore a sale record (reveals prices)';
  return `<details class="featured-records"><summary>${title}</summary><ul>${links}</ul></details>`;
}
function markup(lang) {
  const w=locales[lang];
  return shell.replace(/<div class="languages".*?<\/div>/,languages(lang,false))
    .replace(/data-copy="(\w+)">[^<]*/g,(_,k)=>`data-copy="${k}">${esc(w[k])}`)
    .replace('어느 쪽이 더 비싸게 팔렸을까?',w.question)
    .replace('aria-label="비싸게 팔린 물건 선택"',`aria-label="${esc(w.question)}"`)
    .replace('aria-label="대결 결과"',`aria-label="${lang==='ko'?'대결 결과':'Round result'}"`)
    .replace('id="next">다음 대결',`id="next">${w.next}`)
    .replace('<div class="pair"',`<p class="play-intro">${w.rules.replace('{count}',lots.length)}</p>\n<div class="pair"`);
}
function entry(lot, lang) {
  const w=locales[lang], l=lang==='ko'?lot:lot.en;
  const name=esc(l.name), link=(url,label,property='')=>`<a href="${esc(url)}" rel="external"${property ? ` itemprop="${property}"` : ''}>${esc(label)}</a>`;
  const extra=lot.rights.creditUrl?' · '+link(lot.rights.creditUrl,lot.rights.creditLabel||'CNG'):'';
  return `<article class="archive-item" id="${lot.id}" itemscope itemtype="https://schema.org/ImageObject"><img itemprop="contentUrl" loading="lazy" width="150" height="140" src="${esc(lot.photo)}" alt="${esc(l.alt||l.name)}">
<meta itemprop="creditText" content="${esc(lot.credit)}">
<div><h2>${name}</h2><p class="archive-price">${money.format(lot.price)} <span>· ${lot.year} · ${esc(lot.priceBasis[lang])}</span></p>
<p>${esc(l.story)}</p><p class="story-links">${link(lot.source,w.record)} · ${link(lot.photoPage,w.image+' · '+lot.credit)} · ${link(lot.rights.licenseUrl,lot.rights.license,'license')}${extra}</p></div></article>`;
}
for (const lang of ['ko','en']) {
  const w=locales[lang], sub=lang==='ko'?'':'en/';
  await writeFile(new URL(sub+'index.html',dir),head(lang,false)+'<body><main>'+markup(lang)+`<noscript><p>${w.js}</p></noscript>`+featuredRecords(lang)+footer(lang,false)+'</main></body></html>\n');
  const archive=`<body><main><header><a class="brand" href="${route(lang,false)}">${w.brand}</a>${languages(lang,true)}</header><h1 class="archive-title">${w.catalog}</h1><p>${w.before} <a href="${route(lang,false)}">${w.back}</a></p>
<section class="archive-guide"><h2>${w.price}</h2><p>${w.method}</p><h2>${w.rights}</h2><p>${w.note}</p></section>
${lots.map(l=>entry(l,lang)).join('\n')}${footer(lang,true)}</main></body></html>\n`;
  await writeFile(new URL(sub+'records.html',dir),head(lang,true)+archive);
}
