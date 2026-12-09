import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gameLinks } from './game-links.mjs';
import { guides, privacyCopy } from './auction-guides.mjs';
import { saleFeatures } from './auction-features.mjs';
import { auctionOrigin, auctionPagePath, internalPrefix } from '../worker/auction-domain.mjs';

const dir = new URL('../web/auction/', import.meta.url);
const lots = JSON.parse(await readFile(new URL('lots.json', dir), 'utf8'));
const retired = JSON.parse(await readFile(new URL('retired-lots.json', dir), 'utf8'));
const shell = await readFile(new URL('auction-shell.html', import.meta.url), 'utf8');
const originalOrigin = 'https://jeonsaengrok.com';
const locales = {
  ko: {
    site: '전생록', title: '얼마에 팔렸게? | 사진으로 경매 가격 맞히기 게임', catalog: '실제 경매 물건 100개의 낙찰가와 사진 출처',
    description: '스티브 잡스가 신던 샌들과 주디 갈런드가 오즈의 마법사에서 신은 구두 중 어느 쪽이 더 비쌀까요? 실제 경매 물건 100개의 사진을 보고 낙찰가를 맞혀 보세요.',
    catalogDescription: '퀴즈에 등장한 실물의 경매 연도와 달러 금액, 물건의 사연을 확인하세요. 각 항목에 경매 기록과 사진의 작가·이용 조건을 함께 실었습니다.',
    rules: '실제 경매 사진 두 장, 선택은 한 번. 더 비싼 물건을 골라 봐.',
    sharedRules: '두 사진을 보고 더 비싸게 팔린 물건을 골라 봐.',
    gameNav: '가격 맞히기', recordsNav: '낙찰 기록', allRecords: '전체 기록', choices: '비싸게 팔린 물건 선택', result: '대결 결과',
    archiveLink: '낙찰 기록과 사진 이용 조건', privacy: '개인정보·광고 안내', back: '가격 맞히기',
    before: '이 페이지에는 게임의 정답이 나와요.', price: '가격을 읽는 법',
    method: '금액은 경매 당시 미국 달러 기준입니다. 다른 통화로 팔린 물건은 당시 달러 환산액을 쓰고, 해머가·수수료 포함가·반올림 여부는 개별 기록에 표시합니다. 물가 변동은 반영하지 않습니다. 게임의 원화 표시는 유럽중앙은행의 최근 기준환율을 적용한 참고값입니다.',
    record: '가격 출처', image: '사진 출처', rights: '사진 출처와 이용 조건', note: '각 물건 아래에 사진 제공자와 출처를 표시합니다. 공개 라이선스로 제공되는 사진에는 해당 이용 조건도 연결했습니다.',
    js: '플레이하려면 자바스크립트를 켜 주세요. 경매 기록은 바로 읽을 수 있어요.',
    question: '어느 쪽이 더 비싸게 팔렸을까?', brand:'얼마에 팔렸게?',score:'정답',streak:'연속',failed:'경매 사진을 불러오지 못했어.',retry:'사진 다시 불러오기',skip:'이 대결 건너뛰기',difference:'낙찰가 차이',next:'다음 대결',finished:'준비된 경매 물건을 모두 봤어.',retryRate:'환율 다시 조회',stories:'두 물건의 뒷이야기'
  },
  en: {
    site: 'Jeonsaengrok', title: 'Guess the Auction Price Game | What Did It Sell For?', catalog: '100 auction sale prices, stories and photo credits',
    description: 'Which sold for more, Steve Jobs’s sandals or the ruby slippers Judy Garland wore in The Wizard of Oz? Compare photos and discover the auction prices behind 100 real objects.',
    catalogDescription: 'Explore the objects in the auction game, with their sale years, recorded dollar prices, stories, sources, image credits and reuse terms.',
    rules: 'Two real auction lots. Pick the one with the higher price.',
    sharedRules: 'Choose the object you think fetched the higher price.',
    gameNav: 'Play', recordsNav: 'Sale records', allRecords: 'All records', choices: 'Choose the item that sold for more', result: 'Round result',
    archiveLink: 'Auction records and image credits', privacy: 'Privacy and advertising', back: 'Play the price quiz',
    before: 'This page reveals the answers to the game.', price: 'How to read the prices',
    method: 'Prices use US dollars from the year of sale. Lots sold in other currencies use a contemporary dollar equivalent. Each entry gives the reported price basis, including any rounding or buyer’s premium where known. The optional won amounts use the latest available European Central Bank reference rate. Historical prices are unadjusted for inflation.',
    record: 'Price source', image: 'Photo source', rights: 'Photo credits and reuse terms', note: 'Each entry credits the photo provider and links to its source. Photos with a published open license also link to its terms.',
    js: 'Enable JavaScript to play. The auction records are also available without it.',
    question:'Which sold for more?',brand:'What Did It Sell For?',score:'Correct',streak:'Streak',failed:'An auction photo couldn’t load.',retry:'Retry photos',skip:'Skip this matchup',difference:'Difference in sale prices',next:'Next matchup',finished:'You’ve seen every lot.',retryRate:'Retry rate',stories:'Behind the two lots'
  }
};
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 });
const lotsById = new Map(lots.map(lot => [lot.id, lot]));
const topicCovers = {
  'games-and-tech': {id:'sealed-super-mario-64',ko:'게임·테크',en:'Games & tech'},
  film: {id:'ruby-fbi',ko:'영화 소품',en:'Movie props'},
  music: {id:'music-173157565',ko:'음악',en:'Music'},
  sports: {id:'jordan-last-dance-shoes',ko:'스포츠',en:'Sports'},
  curiosities: {id:'gold-lego',ko:'별난 소장품',en:'Curiosities'},
  'art-and-history': {id:'getty-103JNH',ko:'미술·역사',en:'Art & history'}
};
const featurePath = (lang, feature) => auctionPagePath(lang, 'records/' + feature.slug);
const externalLink = (url, label, property='') => `<a href="${esc(url)}" rel="external"${property ? ` itemprop="${property}"` : ''}>${esc(label)}</a>`;
assert.equal(lots.length,100);
for (const field of ['id', 'photo', 'name']) assert.equal(new Set(lots.map(l => l[field])).size, lots.length, field);
for (const lot of [...lots,...retired]) {
  assert.match(lot.id,/^[a-z0-9_-]+$/i);
  assert.match(lot.photo,/^\/auction\/media\/[a-z0-9_-]+\.(jpg|webp|png)$/i);
  assert.ok(lot.price > 0 && Number.isInteger(lot.year));
  for (const url of [lot.source, lot.photoPage, lot.rights.evidence]) assert.equal(new URL(url).protocol,'https:');
  assert.equal(Boolean(lot.rights.licenseUrl),Boolean(lot.rights.license),lot.id);
  if(lot.rights.licenseUrl)assert.equal(new URL(lot.rights.licenseUrl).protocol,'https:');
  assert.ok(lot.rights.creator && lot.rights.assetId && lot.priceBasis?.ko && lot.priceBasis?.en);
  assert.ok(lot.story && lot.en?.story && lot.en.name);
  assert.equal(lot.photoKind,'exact',lot.id);
}
async function renderEdition(standalone) {
  const origin = standalone ? auctionOrigin : originalOrigin;
  const route = (lang, archive) => standalone ? auctionPagePath(lang, archive ? 'records' : '') : '/auction/' + (lang === 'en' ? 'en/' : '') + (archive ? 'records.html' : '');
  const recordLink = (lang, lot) => standalone && saleFeatures[lot.id] ? featurePath(lang,saleFeatures[lot.id]) : route(lang,true)+'#'+lot.id;
  function head(lang, archive, section) {
    const w = locales[lang], title = section ? section.title+' | '+w.brand : archive ? w.catalog+' | '+w.brand : w.title;
    const desc = section?.description || (archive ? w.catalogDescription : w.description);
    const page = language => section ? auctionPagePath(language,section.slug) : route(language,archive);
    const image = section?.lot?.photo || '/auction/media/mars.jpg';
    const imageAlt = section?.lot ? (lang==='ko'?section.lot:section.lot.en).alt : lang==='ko'?'니제르에서 발견된 화성 운석 NWA 16788':'Martian meteorite NWA 16788, found in Niger';
    const schema = {'@context':'https://schema.org','@type':archive && !section?.privacy && !section?.lot?'CollectionPage':'WebPage',url:origin+page(lang),name:title,description:desc,inLanguage:lang,
      isPartOf:{'@type':'WebSite',url:origin+route(lang,false),name:w.brand}};
    if (section?.lot) {
      schema.primaryImageOfPage = {'@type':'ImageObject',contentUrl:origin+image,caption:imageAlt};
      schema.breadcrumb = {'@type':'BreadcrumbList',itemListElement:section.trail.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:origin+path}))};
    }
    if (!archive) schema.mainEntity = {'@type':'VideoGame',name:w.brand,gamePlatform:'Web browser',applicationCategory:'Game',inLanguage:['ko','en'],isAccessibleForFree:true};
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<meta name="theme-color" content="#f7f7f0"><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${origin+page(lang)}">
${['ko','en','x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${origin+page(l)}">`).join('\n')}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${origin+page(lang)}">
${standalone ? `<meta name="google-adsense-account" content="ca-pub-9112551758734193"><meta name="twitter:card" content="summary_large_image"><meta name="robots" content="max-image-preview:large"><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>` : ''}
<meta property="og:image" content="${origin}${image}"><meta property="og:image:alt" content="${esc(imageAlt)}">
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
    return gameLinks(lang, archive ? 'auction-records' : 'auction-game', standalone) + `<footer><nav class="wrap game-footer" aria-label="${lang==='ko'?'하단 메뉴':'Footer'}"><a class="footer-brand" href="${route(lang,false)}">${w.brand}</a><a href="${route(lang,!archive)}">${archive?w.back:w.archiveLink}</a><a href="${privacy}">${w.privacy}</a></nav></footer>`;
  }
  function masthead(lang, archive, slug) {
    const w = locales[lang];
    return `<header class="masthead"><a class="brand" href="${route(lang,false)}">${w.brand}</a>
<nav class="site-nav" aria-label="${lang==='ko'?'주 메뉴':'Main navigation'}"><a href="${route(lang,false)}"${archive?'':' aria-current="page"'}>${w.gameNav}</a><a href="${route(lang,true)}"${archive && slug!=='privacy' ? ' aria-current="'+(slug?'location':'page')+'"' : ''}>${w.recordsNav}</a></nav>
${languages(lang,archive,slug)}</header>`;
  }
  function featuredRecords(lang) {
    const picks = standalone ? Object.keys(saleFeatures).map(id=>lotsById.get(id)) : lots.filter(lot => lot.openingPick);
    const links = picks.map(lot => `<li><a href="${recordLink(lang,lot)}"><img src="${esc(lot.photo)}" alt="" loading="lazy" width="64" height="54"><span>${esc(lang==='ko' ? lot.name : lot.en.name)}</span></a></li>`).join('');
    const title = lang === 'ko' ? '경매 기록 미리 보기 (가격 공개)' : 'Explore a sale record (reveals prices)';
    return `<details class="featured-records"><summary>${title}</summary><ul>${links}</ul></details>`;
  }
  function markup(lang) {
    const w=locales[lang];
    const copy={...w,intro:w.rules};
    return shell.replace('{{masthead}}',masthead(lang,false))
      .replace(/\{\{(\w+)\}\}/g,(_,key)=>esc(copy[key]))
      .replace(/data-copy="(\w+)">[^<]*/g,(_,key)=>`data-copy="${key}">${esc(w[key])}`);
  }
  function photoCredit(lot, lang) {
    const extra=lot.rights.creditUrl?' · '+externalLink(lot.rights.creditUrl,lot.rights.creditLabel||'CNG'):'';
    const license=lot.rights.licenseUrl?' · '+externalLink(lot.rights.licenseUrl,lot.rights.license,'license'):'';
    const edits=lot.rights.modifications?.[lang];
    return externalLink(lot.photoPage,locales[lang].image+' · '+lot.credit)+license+extra+(edits?' · '+esc(edits):'');
  }
  function entry(lot, lang) {
    const w=locales[lang], l=lang==='ko'?lot:lot.en;
    const name=standalone && saleFeatures[lot.id] ? `<a href="${recordLink(lang,lot)}">${esc(l.name)}</a>` : esc(l.name);
    return `<article class="archive-item" id="${lot.id}" itemscope itemtype="https://schema.org/ImageObject"><img itemprop="contentUrl" loading="lazy" width="150" height="140" src="${esc(lot.photo)}" alt="${esc(l.alt||l.name)}">
<meta itemprop="creditText" content="${esc(lot.credit)}">
<div><h3>${name}</h3><p class="archive-price">${money.format(lot.price)} <span>${lot.year} · ${esc(lot.priceBasis[lang])}</span></p>
<p>${esc(l.story)}</p><details class="sources"><summary>${lang==='ko'?'기록·사진 출처':'Sale & photo sources'}</summary><p class="story-links">${externalLink(lot.source,w.record)}${lot.lotPage?' · '+externalLink(lot.lotPage,lang==='ko'?'경매사 물건 설명':'Auction lot description'):''} · ${photoCredit(lot,lang)}</p></details></div></article>`;
  }
  function salePage(lang, lot, feature) {
    const w=locales[lang], ko=lang==='ko', copy=feature[lang], item=ko?lot:lot.en;
    const topic=guides.find(g=>g.categories.includes(lot.category));
    const amount=Number.isInteger(lot.price)?money.format(lot.price):lot.price.toLocaleString('en-US',{style:'currency',currency:'USD'});
    const description=ko ? `${copy.subject}. ${lot.year}년 경매 낙찰가는 ${amount.slice(1)}달러였다. ${copy.heading}`
      : `${copy.subject} fetched ${amount} at auction in ${lot.year}. ${copy.heading}`;
    const trail=[[w.recordsNav,route(lang,true)],[topic[lang][0],auctionPagePath(lang,'records/'+topic.slug)],[copy.subject,featurePath(lang,feature)]];
    const slug='records/'+feature.slug;
    const crumbs=trail.slice(0,-1).map(([name,path])=>`<a href="${path}">${esc(name)}</a>`).join(' <span aria-hidden="true">›</span> ');
    return head(lang,true,{slug,title:copy.title,description,lot,trail})+`<body><main>${masthead(lang,true,slug)}
<nav class="sale-crumbs" aria-label="${ko?'현재 위치':'Breadcrumb'}">${crumbs}</nav>
<article class="sale-feature"><h1 class="archive-title">${esc(copy.title)}</h1><div class="sale-spread">
<figure itemscope itemtype="https://schema.org/ImageObject"><img itemprop="contentUrl" src="${esc(lot.photo)}" alt="${esc(item.alt)}" width="580" height="400"><figcaption>${photoCredit(lot,lang)}</figcaption></figure>
<div class="sale-copy"><div class="sale-ticket"><p>${ko?'낙찰가':'Sale price'}</p><p class="sale-amount">${amount}</p><p class="sale-basis">${lot.year} · USD · ${esc(lot.priceBasis[lang])}</p></div><p>${esc(item.story)}</p>
<h2>${esc(copy.heading)}</h2><p>${esc(copy.detail)}</p>
<p class="story-links">${externalLink(lot.source,ko?'경매 낙찰 기록':'Auction sale record')}${feature.extraSource?' · '+externalLink(feature.extraSource,copy.extraLabel):''}</p>
<a class="sale-play" href="${route(lang,false)}">${ko?'다른 물건 가격 맞히기':'Play the auction price game'} →</a></div></div></article>
${footer(lang,true)}</main></body></html>\n`;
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
  function guideLinks(lang, showAll=false) {
    const title = lang==='ko'?'주제별 경매 기록':'Browse auction records by topic';
    const entries=guides.map(g=>{
      const tile=topicCovers[g.slug];
      const group=lots.filter(lot=>g.categories.includes(lot.category));
      const cover=group.find(lot=>lot.id===tile.id);
      assert.ok(cover,g.slug);
      return `<li data-topic="${g.slug}"><a href="${auctionPagePath(lang,'records/'+g.slug)}"><span><strong>${esc(tile[lang])}</strong><small>${lang==='ko'?'낙찰 기록 '+group.length+'건':group.length+' sale records'}</small></span><img src="${esc(cover.photo)}" width="128" height="100" alt="" loading="lazy"></a></li>`;
    });
    return `<nav class="topic-nav" aria-label="${title}"><div class="section-title"><h2>${title}</h2>${showAll?`<a href="${route(lang,true)}">${locales[lang].allRecords} <span aria-hidden="true">↗</span></a>`:''}</div><ul>${entries.join('')}</ul></nav>`;
  }
  function collectionHeading(lang,title,description,count,topic) {
    return `<header class="collection-heading"${topic?' data-topic="'+esc(topic)+'"':''}><div><h1 class="archive-title">${esc(title)}</h1><p>${esc(description)}</p></div><div class="collection-count"><strong>${count}</strong><span>${lang==='ko'?'경매 물건':'auction lots'}</span></div></header>`;
  }
  function sectionPage(lang,section,body) {
    return head(lang,true,section)+`<body><main>${masthead(lang,true,section.slug)}${body}${footer(lang,true)}</main></body></html>\n`;
  }
  for (const lang of ['ko','en']) {
    const w=locales[lang];
    const topics = standalone ? guideLinks(lang) : '';
    await savePage(lang,'',head(lang,false)+'<body><main>'+markup(lang)+`<noscript><p>${w.js}</p></noscript>`+(standalone?guideLinks(lang,true):'')+featuredRecords(lang)+footer(lang,false)+'</main></body></html>\n');
    const archive=`<body><main>${masthead(lang,true)}${collectionHeading(lang,w.recordsNav,w.catalogDescription+' '+w.before,lots.length)}
${topics}<section class="catalog-list"><div class="section-title"><h2>${lang==='ko'?'모든 경매 물건':'All auction lots'}</h2></div>
<details class="archive-guide"><summary>${w.price} · ${w.rights}</summary><p>${w.method}</p><p>${w.note}</p></details>
<div class="archive-grid">${lots.map(l=>entry(l,lang)).join('\n')}</div></section>
<section class="archive-guide"><h2>${lang==='ko'?'이전 대결의 낙찰 기록':'Sales from earlier matchups'}</h2>${retired.map(lot=>`<p id="${esc(lot.id)}"><a href="${esc(lot.source)}">${esc(lang==='ko'?lot.name:lot.en.name)}</a> · ${lot.year} · ${money.format(lot.price)}</p>`).join('\n')}</section>${footer(lang,true)}</main></body></html>\n`;
    await savePage(lang,'records',head(lang,true)+archive);
    if (!standalone) continue;
    for (const guide of guides) {
      const [title,description]=guide[lang], slug='records/'+guide.slug;
      const group=lots.filter(lot=>guide.categories.includes(lot.category));
      const entries=group.map(lot=>{
        const copy=lang==='ko'?lot:lot.en;
        return `<li itemscope itemtype="https://schema.org/ImageObject"><meta itemprop="creditText" content="${esc(lot.credit)}"><a class="gallery-card" href="${recordLink(lang,lot)}"><img itemprop="contentUrl" src="${esc(lot.photo)}" alt="" width="400" height="240" loading="lazy"><div class="gallery-copy"><h2>${esc(copy.name)}</h2><p>${esc(copy.hint)}</p><div class="gallery-price"><strong>${money.format(lot.price)}</strong><span>${lot.year} · USD</span></div></div></a><details class="sources"><summary>${w.image}</summary><p class="story-links">${photoCredit(lot,lang)}</p></details></li>`;
      });
      const body=`<nav class="sale-crumbs" aria-label="${lang==='ko'?'현재 위치':'Breadcrumb'}"><a href="${route(lang,true)}">${w.recordsNav}</a></nav>${collectionHeading(lang,title,description,group.length,guide.slug)}<ul class="guide-sales">${entries.join('')}</ul><a class="back-link" href="${route(lang,true)}">${w.archiveLink}</a>`;
      await savePage(lang,slug,sectionPage(lang,{slug,title,description},body));
    }
    for (const [id, feature] of Object.entries(saleFeatures)) {
      await savePage(lang,'records/'+feature.slug,salePage(lang,lotsById.get(id),feature));
    }
    const policy=privacyCopy[lang];
    const contents=policy.sections.map(([title],i)=>`<a href="#policy-${i+1}">${esc(title)}</a>`).join('');
    const body=`<header class="policy-heading"><h1 class="archive-title">${esc(policy.title)}</h1><p>${esc(policy.description)}</p></header><div class="policy-layout"><nav aria-label="${lang==='ko'?'안내 목차':'On this page'}">${contents}</nav><div class="policy-text">`+
      policy.sections.map(([title,copy],i)=>`<section class="policy-section" id="policy-${i+1}"><h2>${esc(title)}</h2><p>${esc(copy)}</p></section>`).join('')+
      `<p class="story-links"><a href="https://policies.google.com/technologies/partner-sites?hl=${lang}">${policy.google}</a><a href="https://myadcenter.google.com/">${policy.controls}</a></p></div></div><a class="back-link" href="${route(lang,true)}">${w.archiveLink}</a>`;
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
