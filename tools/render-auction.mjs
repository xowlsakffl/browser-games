import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gameLinks } from './game-links.mjs';
import { guides, privacyCopy } from './auction-guides.mjs';
import { auctionOrigin, auctionPagePath, internalPrefix } from '../worker/auction-domain.mjs';

const dir = new URL('../web/auction/', import.meta.url);
const lots = JSON.parse(await readFile(new URL('lots.json', dir), 'utf8'));
const retired = JSON.parse(await readFile(new URL('retired-lots.json', dir), 'utf8'));
const shell = await readFile(new URL('auction-shell.html', import.meta.url), 'utf8');
const originalOrigin = 'https://jeonsaengrok.com';
const locales = {
  ko: {
    site: '전생록', title: '얼마에 팔렸게? | 실제 경매 낙찰가 맞히기', catalog: '실제 경매 물건 100개의 낙찰가와 사진 출처',
    description: '스티브 잡스가 신던 샌들과 주디 갈런드가 오즈의 마법사에서 신은 구두 중 어느 쪽이 더 비쌀까요? 실제 경매 물건 100개의 사진을 보고 낙찰가를 맞혀 보세요.',
    catalogDescription: '퀴즈에 등장한 실물의 경매 연도와 달러 금액, 물건의 사연을 확인하세요. 각 항목에 경매 기록과 사진의 작가·이용 조건을 함께 실었습니다.',
    rules: '두 물건 중 더 비싸게 팔린 쪽을 골라 봐. 50번의 대결 동안 {count}개가 한 번씩 등장해.',
    archiveLink: '낙찰 기록과 사진 이용 조건', privacy: '개인정보·광고 안내', back: '가격 맞히기',
    before: '이 페이지에는 게임의 정답이 나와요.', price: '가격을 읽는 법',
    method: '금액은 경매 당시 미국 달러 기준입니다. 다른 통화로 팔린 물건은 당시 달러 환산액을 쓰고, 해머가·수수료 포함가·반올림 여부는 개별 기록에 표시합니다. 물가 변동은 반영하지 않습니다. 게임의 원화 표시는 유럽중앙은행의 최근 기준환율을 적용한 참고값입니다.',
    record: '가격 출처', image: '이미지 원본', rights: '이미지 이용 조건', note: '낙찰품을 찍은 사진과 같은 모델·제품을 보여 주는 참고 사진을 사용합니다. 참고 사진에는 실제로 팔린 물건과의 차이를 적었습니다. 각 사진 아래에서 저작자, 원본, 이용 조건을 확인할 수 있습니다. 게임용 사본은 원본 비율을 유지하며, 별도 편집은 개별 항목에 표시합니다.',
    js: '플레이하려면 자바스크립트를 켜 주세요. 경매 기록은 바로 읽을 수 있어요.',
    question: '어느 쪽이 더 비싸게 팔렸을까?', brand:'얼마에 팔렸게?',score:'정답',streak:'연속',failed:'경매 사진을 불러오지 못했어.',retry:'사진 다시 불러오기',skip:'이 대결 건너뛰기',difference:'낙찰가 차이',next:'다음 대결',finished:'준비된 경매 물건을 모두 봤어.',retryRate:'환율 다시 조회',stories:'두 물건의 뒷이야기'
  },
  en: {
    site: 'Jeonsaengrok', title: 'What Did It Sell For? | Guess the Auction Price', catalog: '100 auction sale prices, stories and photo credits',
    description: 'Which sold for more, Steve Jobs’s sandals or the ruby slippers Judy Garland wore in The Wizard of Oz? Compare photos and discover the auction prices behind 100 real objects.',
    catalogDescription: 'Explore the objects in the auction game, with their sale years, recorded dollar prices, stories, sources, image credits and reuse terms.',
    rules: 'Pick the object with the higher recorded dollar price. All {count} lots appear once per deck.',
    archiveLink: 'Auction records and image credits', privacy: 'Privacy and advertising', back: 'Play the price quiz',
    before: 'This page reveals the answers to the game.', price: 'How to read the prices',
    method: 'Prices use US dollars from the year of sale. Lots sold in other currencies use a contemporary dollar equivalent. Each entry gives the reported price basis, including any rounding or buyer’s premium where known. The optional won amounts use the latest available European Central Bank reference rate. Historical prices are unadjusted for inflation.',
    record: 'Price source', image: 'Original image', rights: 'Image terms', note: 'The game uses photos of the auctioned objects and labeled reference photos. Each reference explains how the pictured object differs from the lot. The entries credit the creator, link the original and its reuse terms, and note specific edits. Display copies preserve the source proportions.',
    js: 'Enable JavaScript to play. The auction records are also available without it.',
    question:'Which sold for more?',brand:'What Did It Sell For?',score:'Correct',streak:'Streak',failed:'An auction photo couldn’t load.',retry:'Retry photos',skip:'Skip this matchup',difference:'Difference in sale prices',next:'Next matchup',finished:'You’ve seen every lot.',retryRate:'Retry rate',stories:'Behind the two lots'
  }
};
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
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
  if (lot.photoKind === 'reference') assert.ok(lot.photoNote?.ko && lot.photoNote.en, lot.id);
}
async function renderEdition(standalone) {
  const origin = standalone ? auctionOrigin : originalOrigin;
  const route = (lang, archive) => standalone ? auctionPagePath(lang, archive ? 'records' : '') : '/auction/' + (lang === 'en' ? 'en/' : '') + (archive ? 'records.html' : '');
  function head(lang, archive, section) {
    const w = locales[lang], title = section ? section.title+' | '+w.brand : archive ? w.catalog+' | '+w.brand : w.title;
    const desc = section?.description || (archive ? w.catalogDescription : w.description);
    const page = language => section ? auctionPagePath(language,section.slug) : route(language,archive);
    const schema = {'@context':'https://schema.org','@type':section?.privacy?'WebPage':archive?'CollectionPage':'WebPage',url:origin+page(lang),name:title,description:desc,inLanguage:lang,
      isPartOf:{'@type':'WebSite',url:origin+route(lang,false),name:w.brand}};
    if (!archive) schema.mainEntity = {'@type':'VideoGame',name:w.brand,gamePlatform:'Web browser',applicationCategory:'Game',inLanguage:['ko','en'],isAccessibleForFree:true};
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="theme-color" content="#f6f5f0"><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${origin+page(lang)}">
${['ko','en','x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${origin+page(l)}">`).join('\n')}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${origin+page(lang)}">
${standalone ? `<meta name="google-adsense-account" content="ca-pub-9112551758734193"><meta name="twitter:card" content="summary_large_image"><meta name="robots" content="max-image-preview:large"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>` : ''}
<meta property="og:image" content="${origin}/auction/media/mars.jpg"><meta property="og:image:alt" content="${lang==='ko'?'니제르에서 발견된 화성 운석 NWA 16788':'Martian meteorite NWA 16788, found in Niger'}">
<link rel="icon" href="/auction/favicon.ico" sizes="16x16 32x32 48x48 64x64"><link rel="icon" href="/auction/gavel.svg" type="image/svg+xml" sizes="any"><link rel="apple-touch-icon" href="/auction/apple-touch-icon.png" sizes="180x180">
<link rel="stylesheet" href="/auction/game.css"><link rel="stylesheet" href="/game-links.css">${section?.privacy ? '' : archive ? '<script defer src="/public-ads.js"></script>' : '<script type="module" src="/auction/game.js"></script>'}</head>`;
  }
  function languages(lang, archive, slug) {
    const link = l => (slug ? auctionPagePath(l,slug) : route(l,archive)) + (standalone ? '?setlang=1' : '');
    return `<nav id="languages" class="languages" aria-label="${lang==='ko'?'언어 선택':'Choose language'}">${['ko','en'].map(l=>`<a href="${link(l)}" lang="${l}" hreflang="${l}"${l===lang?' aria-current="page"':''}>${l==='ko'?'한국어':'English'}</a>`).join('')}</nav>`;
  }
  function footer(lang, archive) {
    const w=locales[lang];
    const privacy = standalone ? auctionPagePath(lang,'privacy') : '/privacy.html'+(lang==='en'?'#auction-privacy-en':'');
    return gameLinks(lang, archive ? 'auction-records' : 'auction-game', standalone) + `<footer><nav class="wrap game-footer"><a href="${route(lang,!archive)}">${archive?w.back:w.archiveLink}</a><a href="${privacy}">${w.privacy}</a></nav></footer>`;
  }
  function featuredRecords(lang) {
    const archive = route(lang, true);
    const links = lots.filter(lot => lot.openingPick).map(lot => `<li><a href="${archive}#${lot.id}">${esc(lang==='ko' ? lot.name : lot.en.name)}</a></li>`).join('');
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
    const label=lot.photoLabel?.[lang] || (lang==='ko'?'동일 모델 참고 사진':'Same-model reference photo');
    const note=lot.photoKind==='reference'?`<p class="photo-explanation"><strong>${esc(label)}</strong> · ${esc(lot.photoNote[lang])}</p>`:'';
    const edits=lot.rights.modifications?.[lang];
    return `<article class="archive-item" id="${lot.id}" itemscope itemtype="https://schema.org/ImageObject"><img itemprop="contentUrl" loading="lazy" width="150" height="140" src="${esc(lot.photo)}" alt="${esc(l.alt||l.name)}">
<meta itemprop="creditText" content="${esc(lot.credit)}">
<div><h2>${name}</h2><p class="archive-price">${money.format(lot.price)} <span>· ${lot.year} · ${esc(lot.priceBasis[lang])}</span></p>
<p>${esc(l.story)}</p>${note}<p class="story-links">${link(lot.source,w.record)}${lot.lotPage?' · '+link(lot.lotPage,lang==='ko'?'경매사 물건 설명':'Auction lot description'):''} · ${link(lot.photoPage,w.image+' · '+lot.credit)} · ${link(lot.rights.licenseUrl,lot.rights.license,'license')}${extra}${edits?' · '+esc(edits):''}</p></div></article>`;
  }
  const newRoot = new URL('../web' + internalPrefix, import.meta.url);
  const sitemapPages = [];
  async function savePage(lang, slug, html) {
    if (!standalone) {
      const name = (lang==='en'?'en/':'') + (slug?'records.html':'index.html');
      await writeFile(new URL(name,dir),html);
      return;
    }
    const path = auctionPagePath(lang,slug);
    const folder = new URL('.'+path,newRoot);
    await mkdir(folder,{recursive:true});
    await writeFile(new URL('index.html',folder),html);
    sitemapPages.push({lang,slug});
  }
  function guideLinks(lang) {
    const title = lang==='ko'?'주제별 경매 기록':'Browse auction records by topic';
    return `<nav class="topic-nav" aria-label="${title}"><h2>${title}</h2><ul>${guides.map(g=>`<li><a href="${auctionPagePath(lang,'records/'+g.slug)}">${esc(g[lang][0])}</a></li>`).join('')}</ul></nav>`;
  }
  function sectionPage(lang,section,body) {
    const w = locales[lang];
    return head(lang,true,section)+`<body><main><header><a class="brand" href="${route(lang,false)}">${w.brand}</a>${languages(lang,true,section.slug)}</header><h1 class="archive-title">${esc(section.title)}</h1>${body}${footer(lang,true)}</main></body></html>\n`;
  }
  for (const lang of ['ko','en']) {
    const w=locales[lang];
    const topics = standalone ? guideLinks(lang) : '';
    await savePage(lang,'',head(lang,false)+'<body><main>'+markup(lang)+`<noscript><p>${w.js}</p></noscript>`+featuredRecords(lang)+topics+footer(lang,false)+'</main></body></html>\n');
    const archive=`<body><main><header><a class="brand" href="${route(lang,false)}">${w.brand}</a>${languages(lang,true)}</header><h1 class="archive-title">${w.catalog}</h1><p>${w.before} <a href="${route(lang,false)}">${w.back}</a></p>
<section class="archive-guide"><h2>${w.price}</h2><p>${w.method}</p><h2>${w.rights}</h2><p>${w.note}</p></section>${topics}
${lots.map(l=>entry(l,lang)).join('\n')}
<section class="archive-guide"><h2>${lang==='ko'?'이전 대결의 낙찰 기록':'Sales from earlier matchups'}</h2>${retired.map(lot=>`<p id="${esc(lot.id)}"><a href="${esc(lot.source)}">${esc(lang==='ko'?lot.name:lot.en.name)}</a> · ${lot.year} · ${money.format(lot.price)}</p>`).join('\n')}</section>${footer(lang,true)}</main></body></html>\n`;
    await savePage(lang,'records',head(lang,true)+archive);
    if (!standalone) continue;
    for (const guide of guides) {
      const [title,description]=guide[lang], slug='records/'+guide.slug;
      const entries=lots.filter(lot=>guide.categories.includes(lot.category)).map(lot=>{
        const copy=lang==='ko'?lot:lot.en;
        return `<li><a href="${route(lang,true)}#${lot.id}">${esc(copy.name)}</a><p>${esc(copy.hint)} · ${lot.year} · ${money.format(lot.price)}</p></li>`;
      });
      const body=`<p class="guide-intro">${esc(description)}</p><ul class="guide-sales">${entries.join('')}</ul><a href="${route(lang,true)}">${w.archiveLink}</a>`;
      await savePage(lang,slug,sectionPage(lang,{slug,title,description},body));
    }
    const policy=privacyCopy[lang];
    const body=policy.sections.map(([title,copy])=>`<section class="policy-section"><h2>${esc(title)}</h2><p>${esc(copy)}</p></section>`).join('')+
      `<p class="story-links"><a href="https://policies.google.com/technologies/partner-sites?hl=${lang}">${policy.google}</a><a href="https://myadcenter.google.com/">${policy.controls}</a></p><a href="${route(lang,true)}">${w.archiveLink}</a>`;
    await savePage(lang,'privacy',sectionPage(lang,{...policy,slug:'privacy',privacy:true},body));
  }
  if (standalone) {
    for (const lot of lots) assert.equal(guides.filter(g=>g.categories.includes(lot.category)).length,1,lot.id);
    const urls=sitemapPages.map(({lang,slug})=>{
      const alternatives=['ko','en','x-default'].map(code=>`<xhtml:link rel="alternate" hreflang="${code}" href="${origin}${auctionPagePath(code,slug)}"/>`).join('');
      return `<url><loc>${origin}${auctionPagePath(lang,slug)}</loc>${alternatives}</url>`;
    });
    await writeFile(new URL('sitemap.xml',newRoot),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
    await writeFile(new URL('robots.txt',newRoot),'User-agent: *\nDisallow: /api/\nDisallow: /_howmuch/\nSitemap: '+origin+'/sitemap.xml\n');
    const originalSitemap=await readFile(new URL('../web/sitemap.xml',import.meta.url),'utf8');
    await writeFile(new URL('original-sitemap.xml',newRoot),originalSitemap.split(/\r?\n/).filter(line=>!line.includes('<loc>'+originalOrigin+'/auction/')).join('\n'));
  }
}
await renderEdition(false);
await renderEdition(true);
