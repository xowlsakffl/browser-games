import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gameLinks } from './game-links.mjs';
import { groups, features, priceQuestions } from './product-guides.mjs';
import { topics as priceTopics } from './price-topics.mjs';
import { priceTopicRenderer } from './render-price-topics.mjs';
import { giftGuide, giftPairs, giftSlug } from './gift-guide.mjs';
import { comparisons } from './product-comparisons.mjs';
import { privacyCopy } from './product-privacy.mjs';
import { prices, rateNote, referenceRate } from '../web/auction/currency.mjs';
import { coffeeCost } from '../web/auction/guide-tools.mjs';
import { copy } from '../web/auction/copy.mjs';
import { auctionOrigin, auctionPagePath, internalPrefix } from '../worker/auction-domain.mjs';

const dir = new URL('../web/auction/', import.meta.url);
const root = new URL('../web' + internalPrefix, import.meta.url);
const items = JSON.parse(await readFile(new URL('products.json', dir), 'utf8'));
const shell = await readFile(new URL('auction-shell.html', import.meta.url), 'utf8');
const byId = new Map(items.map(p => [p.id, p]));
const quickQuizzes = [
  ['croissant-lamp-vs-banana-phone', '크루아상 조명 vs 바나나 전화기', 'Croissant lamp vs. Banana Phone'],
  ['elephant-coffee-vs-paper', '코끼리 똥 커피 vs 코끼리 똥 공책', 'Elephant coffee vs. elephant paper'],
  ['hot-dog-bag-vs-giraffe-chandelier', '핫도그 가방 vs 기린 샹들리에', 'Hot dog bag vs. giraffe lamp']
];
// Keep older shared guides reachable while recommending the current game's pairings.
const currentFeatures = Object.entries(features).filter(([, f]) => {
  const [a,b]=f.products.map(id=>byId.get(id));
  return a && b && a.matchup===b.matchup;
});
const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const words = (p, lang) => lang === 'ko' ? p : p.en;
const legacyOrigin = 'https://jeonsaengrok.com';
const published = [];
// Finish validating all language editions before replacing pages used to determine lastmod.
const pendingPages = [];
async function previousOutput(file) {
  try { return (await readFile(file, 'utf8')).replaceAll('\r\n', '\n'); }
  catch (error) { if (error.code === 'ENOENT') return ''; throw error; }
}
// 생성기를 재실행해도 실제 HTML이 바뀐 주소만 마지막 수정일을 갱신한다.
const before = await previousOutput(new URL('sitemap.xml', root));
const lastModified = new Map(Array.from(before.matchAll(/<loc>([^<]+)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g), m=>[m[1],m[2]]));
const today = new Date().toISOString().slice(0,10);
assert.equal(items.length, 300);
for (const key of ['id','photo','source','photoSource']) assert.equal(new Set(items.map(p=>p[key])).size, items.length, key);
for (const p of items) {
  assert.ok(groups[p.group] && p.price > 0 && p.name && p.story && p.en.name && p.en.story, p.id);
  assert.match(p.photo, /^\/auction\/products\/[a-z0-9-]+\.jpg$/);
  for (const url of [p.source,p.photoSource]) assert.equal(new URL(url).protocol,'https:');
}
const seller = (p,lang) => '<a class="seller-link" href="'+esc(p.source)+'" rel="external noopener noreferrer" target="_blank">'+copy[lang].record+' ↗</a>';
function product(p, lang, readingLinks = '') {
  const w=copy[lang], l=words(p,lang), value=prices(p.price,lang);
  return '<article class="archive-item" id="'+p.id+'"'+(p.matchup>50?' data-expansion':'')+'><img loading="lazy" width="150" height="140" src="'+p.photo+'" alt="'+esc(l.name)+'"><div><h3>'+esc(l.name)+'</h3><p class="archive-price" data-usd="'+p.price+'"><strong>'+value.primary+'</strong> <small class="secondary-price">'+value.secondary+'</small><span class="price-basis">'+esc([w[p.priceType],p.option[lang],w.date+' '+p.checked,p.outOfStock?w.outOfStock:''].filter(Boolean).join(' · '))+'</span></p><p>'+esc(l.story)+'</p>'+readingLinks+'<div class="story-links">'+seller(p,lang)+'<small class="seller-name">'+esc(p.seller)+'</small><a href="'+esc(p.photoSource)+'" rel="external">'+w.photo+'</a></div></div></article>';
}
function priceGuide(lang) {
  const w=copy[lang];
  return '<details class="archive-guide"><summary>'+(lang==='ko'?'어떤 가격을 비교하나요?':'Which prices does the game use?')+'</summary><p>'+w.method+'</p><p><span class="guide-rate">'+rateNote(lang,referenceRate)+'</span> · <a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html">ECB</a></p></details>';
}
async function edition(lang, standalone) {
  const w=copy[lang], ko=lang==='ko';
  const origin=standalone ? auctionOrigin : legacyOrigin;
  function route(locale,slug='') {
    if (standalone) return auctionPagePath(locale,slug);
    return '/auction/'+(locale==='en'?'en/':'')+(slug?'records.html':'');
  }
  const href=slug=>route(lang,slug);
  const publicPath=slug=>auctionPagePath(lang,slug);
  const quizUrl=ids=>href('')+'?duel='+ids.join('~');
  const guides=priceTopicRenderer({byId,lang,esc,words,href,quizUrl,priceGuide});
  function quickPlay() {
    if (!standalone) return '';
    const cards=quickQuizzes.map(([slug,k,e])=>{
      const ids=features[slug].products;
      const images=ids.map(id=>'<img loading="lazy" width="100" height="80" alt="" src="'+byId.get(id).photo+'">');
      return '<li><a class="mini-pair" href="'+quizUrl(ids)+'"><span aria-hidden="true">'+images.join('<b>VS</b>')+'</span>'+esc(ko?k:e)+' →</a>'+
        '<a class="check-price" href="'+href('matchups/'+slug)+'">'+(ko?'가격과 해설 보기':'See prices and explanation')+'</a></li>';
    });
    return '<section class="quick-play"><h2>'+(ko?'한 문제만 골라 푸는 가격 퀴즈':'What costs more? Pick a quick quiz')+'</h2>'+
      '<p>'+(ko?'50판 게임과 다른 조합이야. 둘 중 더 비싼 상품을 맞히고 친구에게 같은 문제를 보내 봐.':'Try a different pairing from the 50-round game. Guess the pricier item, then send a friend the same question.')+'</p><ul>'+cards.join('')+'</ul></section>';
  }
  function catalogTools(){
    const limits=ko ? [[10000,'1만 원'],[30000,'3만 원'],[50000,'5만 원'],[100000,'10만 원'],[1000000,'100만 원']] :
      [10,25,50,100,1000].map(n=>[n,prices(n,'en').primary]);
    return '<section class="price-finder" hidden aria-label="'+(ko?'가격 검색':'Price finder')+'">'+
      '<label>'+(ko?'상품 찾기':'Find a product')+'<input id="find-product" type="search" autocomplete="off" placeholder="'+(ko?'이름, 설명 또는 판매처':'Name, description or seller')+'"></label>'+
      '<label>'+(ko?'예산':'Budget')+'<select id="max-budget"><option value="">'+(ko?'전체 가격':'Any price')+'</option>'+
      limits.map(([n,label])=>'<option value="'+n+'">'+(ko?label+' 이하':'Up to '+label)+'</option>').join('')+'</select></label>'+
      '<label>'+(ko?'정렬':'Sort')+'<select id="price-order"><option value="">'+(ko?'기본순':'Original order')+'</option>'+
      '<option value="low">'+(ko?'낮은 가격순':'Lowest price')+'</option><option value="high">'+(ko?'높은 가격순':'Highest price')+'</option></select></label>'+
      '<div><button type="button" id="new-only" aria-pressed="false">'+(ko?'새 상품만':'New only')+'</button><span role="status" id="found-count"></span><button id="reset-find" type="button">'+(ko?'초기화':'Reset')+'</button></div></section>';
  }
  function coffeeCalculator(coffee){
    const dose=10, grams=40;
    assert.match(coffee.option.en,/^40 g$/);
    const {amount,cups}=coffeeCost(coffee.price,grams,dose);
    const v=prices(amount,lang);
    return '<section class="brew" data-grams="'+grams+'" data-box="'+coffee.price+'">'+
      '<div><h2>'+(ko?'한 잔 원두값 계산기':'Cost per cup calculator')+'</h2>'+
      '<p>Black Ivory · The Treasure · 40 g · '+prices(coffee.price,'en').primary+'</p>'+
      '<label for="dose">'+(ko?'한 잔에 쓰는 원두':'Coffee per cup')+' <strong id="dose-grams">10 g</strong></label>'+
      '<input id="dose" type="range" min="5" max="25" value="10" step="1"></div>'+
      '<div class="cup-result" role="status"><span>'+(ko?'한 잔 원두값':'Beans per cup')+'</span><strong id="cup-price">'+v.primary+'</strong>'+
      '<span id="cup-alt">'+v.secondary+'</span><p id="cup-yield">'+(ko?'한 상자로 '+cups+'잔':'Makes '+cups+' cups')+'</p></div>'+
      '<p class="brew-note">'+(ko?'한 상자 가격 ÷ 40g × 한 잔에 쓰는 양으로 계산해요. 물, 추출 비용, 배송비와 세금은 제외했어요.':'Box price ÷ 40 g × grams per cup. This covers only the beans. Brewing, shipping and tax are extra.')+'</p></section>';
  }
  function head(slug,title,desc,kind,featureImage) {
    const url=origin+href(slug), img=featureImage?.photo || '/auction/share-'+lang+'.jpg';
    const name=featureImage ? words(featureImage,lang).name : w.brand;
    const schema={'@context':'https://schema.org','@type':kind==='guide'?'CollectionPage':'WebPage',
      url,name:title,description:desc,inLanguage:lang,
      isPartOf:{'@type':'WebSite','@id':auctionOrigin+'/#website',url:auctionOrigin+'/',name:w.brand,alternateName:copy[ko?'en':'ko'].brand}};
    if(kind==='game') schema.mainEntity={'@type':'VideoGame',name:slug==='daily'?title:w.brand,url,description:desc,gamePlatform:'Web browser',inLanguage:['ko','en'],isAccessibleForFree:true};
    if(featureImage) schema.primaryImageOfPage={'@type':'ImageObject',contentUrl:origin+img,caption:name};
    const meta=(type,key,value)=>'<meta '+type+'="'+key+'" content="'+esc(value)+'">';
    return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title>'+
      meta('name','theme-color','#29233e')+meta('name','description',desc)+'<link rel="canonical" href="'+url+'">'+
      ['ko','en','x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+origin+route(l,slug)+'">').join('')+
      meta('property','og:type','website')+meta('property','og:site_name',w.brand)+meta('property','og:title',title)+meta('property','og:description',desc)+meta('property','og:url',url)+meta('property','og:image',origin+img)+meta('property','og:image:alt',name)+meta('property','og:locale',ko?'ko_KR':'en_US')+meta('name','twitter:card','summary_large_image')+
      meta('name','robots','max-image-preview:large')+(standalone?meta('name','google-adsense-account','ca-pub-9112551758734193'):'')+
      '<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>'+
      '<link rel="icon" href="/auction/price-tag.svg" type="image/svg+xml" sizes="any"><link rel="icon" href="/auction/favicon.ico" sizes="16x16 32x32 48x48 64x64"><link rel="apple-touch-icon" href="/auction/apple-touch-icon.png" sizes="180x180">'+
      (kind==='game'?'<link rel="preload" as="fetch" href="/auction/products.json" crossorigin><link rel="modulepreload" href="/auction/daily.mjs">':'')+
      '<link rel="stylesheet" href="/auction/game.css"><link rel="stylesheet" href="/game-links.css">'+(standalone?'<script type="module" src="/auction/language.mjs"></script>':'')+(kind==='game'?'<script type="module" src="/auction/game.js"></script>':kind==='privacy'?'':'<script type="module" src="/auction/guide-currency.mjs"></script><script defer src="/public-ads.js"></script>')+'</head>';
  }
  const dailyLabel=ko?'오늘의 5판':'Daily 5';
  const dailyQuestion=ko?'오늘은 뭐가 더 비쌀까?':'Daily price quiz';
  function masthead(slug) {
    const dailyLink=standalone?'<a href="'+href('daily')+'"'+(slug==='daily'?' aria-current="page"':'')+'>'+dailyLabel+'</a>':'';
    return '<header class="masthead"><a class="brand" href="'+href('')+'">'+w.brand+'</a><nav class="site-nav" aria-label="'+(ko?'주 메뉴':'Main navigation')+'"><a href="'+href('')+'"'+(!slug?' aria-current="page"':'')+'>'+(standalone?(ko?'50판 도전':'Play 50'):w.gameNav)+'</a>'+dailyLink+'<a href="'+href('products')+'"'+(slug==='products'?' aria-current="page"':'')+'>'+w.recordsNav+'</a></nav><nav id="languages" class="languages" aria-label="'+w.lang+'">'+['ko','en'].map(l=>'<a href="'+route(l,slug)+'" hreflang="'+l+'" lang="'+l+'"'+(l===lang?' aria-current="page"':'')+'>'+(l==='ko'?'한국어':'English')+'</a>').join('')+'</nav></header>';
  }
  function footer(game) {
    return gameLinks(lang,game?'auction-game':'auction-records',standalone)+'<footer><nav class="wrap game-footer"><a class="footer-brand" href="'+href('')+'">'+w.brand+'</a><a href="'+href(game?'products':'')+'">'+(game?w.archiveLink:w.back)+'</a><a href="'+(standalone?href('privacy'):'/privacy.html'+(ko?'':'#auction-privacy-en'))+'">'+w.privacy+'</a>'+(standalone?'<a href="/sitemap.xml" type="application/xml">'+(ko?'사이트맵':'Sitemap')+' (XML)</a>':'')+'</nav></footer>';
  }
  function topics() {
    if(!standalone)return '';
    return '<nav class="topic-nav"><div class="section-title"><h2>'+(ko?'상품 둘러보기':'Browse products')+'</h2><a href="'+href('products')+'">'+w.allRecords+' ↗</a></div><ul>'+Object.entries(groups).map(([slug,g])=>{
      const n=items.filter(p=>p.group===slug).length;
      return '<li><a href="'+href('products/'+slug)+'"><span><strong>'+g[lang]+'</strong><small>'+n+(ko?'개 상품':' products')+'</small></span><img src="'+byId.get(g.cover).photo+'" width="128" height="100" loading="lazy" alt=""></a></li>';
    }).join('')+'</ul></nav>';
  }
  function featureLinks() {
    if(!standalone)return '';
    return '<details class="featured-records"><summary>'+(ko?'추천 대결 미리 보기 (가격 공개)':'Explore featured matchups (reveals prices)')+'</summary><ul>'+currentFeatures.map(([slug,f])=>'<li><a href="'+href('matchups/'+slug)+'"><img width="64" height="54" loading="lazy" alt="" src="'+byId.get(f.products[0]).photo+'"><span>'+f[lang]+'</span></a></li>').join('')+'</ul></details>';
  }
  function heading(title,desc,count) {
    return '<header class="collection-heading"><div><h1 class="archive-title">'+esc(title)+'</h1><p>'+esc(desc)+'</p></div><div class="collection-count"><strong>'+count+'</strong><span>'+(ko?'개 상품':'products')+'</span></div></header>';
  }
  function priceRange(list){
    const sorted=[...list].sort((a,b)=>a.price-b.price);
    const last=sorted.length-1;
    const mid=(sorted[Math.floor(last/2)].price+sorted[Math.ceil(last/2)].price)/2;
    const number=usd=>'<span data-guide-usd="'+usd+'">'+prices(usd,lang).primary+'</span>';
    const low=sorted[0], high=sorted[last];
    const summary=ko
      ? esc(low.name)+'('+number(low.price)+')부터 '+esc(high.name)+'('+number(high.price)+')까지, 가격의 중앙값은 '+number(mid)+'이에요.'
      : esc(low.en.name)+' ('+number(low.price)+') and '+esc(high.en.name.replace(/^(A|The|An) /,s=>s.toLowerCase()))+' ('+number(high.price)+') mark the two ends of this collection. The median listing price is '+number(mid)+'.';
    return '<section class="price-range"><div><h2>'+(ko?'최저가부터 최고가까지':'Price range')+'</h2><p>'+summary+'</p></div><a class="sale-play" href="'+href('')+'">'+(ko?'가격 맞히기 게임':'Play the price guessing game')+' →</a></section>';
  }
  async function save(slug,title,desc,body,kind='guide',image=null) {
    const page=head(slug,title,desc,kind,image)+'<body><main>'+masthead(slug)+body+footer(kind==='game')+'</main></body></html>\n';
    if(!standalone){pendingPages.push([new URL((ko?'':'en/')+(slug?'records.html':'index.html'),dir),page]);return;}
    const folder=new URL('.'+publicPath(slug),root);
    await mkdir(folder,{recursive:true});
    const file = new URL('index.html',folder);
    const unchanged = await previousOutput(file) === page.replaceAll('\r\n', '\n');
    const modified = unchanged ? lastModified.get(auctionOrigin+publicPath(slug)) ?? today : today;
    if (!unchanged) pendingPages.push([file,page]);
    published.push({lang,slug,modified});
  }
  function gameBody(daily=false) {
    const question=daily?dailyQuestion:w.question;
    const intro=daily?(ko?'둘 중 비싼 쪽을 골라 봐. 오늘은 누구나 같은 다섯 문제야.':'Which costs more? Pick one photo. Everyone gets the same five pairs today.'):w.rules;
    return shell.replace('{{masthead}}','').replace(/\{\{(\w+)\}\}/g,(_,key)=>esc(key==='intro'?intro:key==='question'?question:w[key])).replace(/data-copy="(\w+)">[^<]*/g,(_,key)=>'data-copy="'+key+'">'+esc(w[key]))
      +'<noscript><p>'+w.js+'</p></noscript>';
  }
  function guidePicks(){
    if(!standalone)return '';
    const examples=[
      ['croissant-lamp-vs-banana-phone','croissant-lamp','크루아상 조명','Croissant lamp'],
      ['elephant-coffee-vs-paper','elephant-coffee','코끼리 똥 커피 40g','Black Ivory Coffee, 40 g'],
      ['hot-dog-bag-vs-giraffe-chandelier','hot-dog-bag','핫도그 가방','Crystal hot dog bag']
    ];
    return '<nav class="guide-picks" aria-label="'+(ko?'인기 상품 가격':'Sample prices')+'">'+examples.map(([slug,id,k,e])=>{
      const p=byId.get(id);
      assert.ok(features[slug].products.includes(id));
      return '<a href="'+href('matchups/'+slug)+'"><img alt="" width="50" height="50" src="'+p.photo+'"><span>'+esc(ko?k:e)+
        '<strong data-guide-usd="'+p.price+'">'+prices(p.price,lang).primary+'</strong></span></a>';
    }).join('')+'</nav>';
  }
  const gifts=giftGuide[lang];
  const giftLink=standalone?'<a class="gift-link" href="'+href(giftSlug)+'">'+esc(gifts.link)+' →</a>':'';
  function giftBody(){
    const picks=giftPairs.flatMap(row=>row.ids).map(id=>byId.get(id));
    assert.equal(new Set(picks).size,8);
    for(const p of picks) assert.ok(p.price<25 && !p.outOfStock, 'Review gift selection: '+p.id);
    const rounds=giftPairs.map(row=>{
      const [title,tip]=row[lang];
      const pair=row.ids.map(id=>byId.get(id));
      assert.notEqual(pair[0].price,pair[1].price);
      return '<section class="gift-pair"><div class="section-title"><h2>'+esc(title)+'</h2><a href="'+quizUrl(row.ids)+'">'+esc(gifts.start)+' →</a></div>'+
        '<p>'+esc(tip)+'</p>'+grid(pair,false)+'</section>';
    });
    return '<nav class="sale-crumbs"><a href="'+href('products')+'">'+w.recordsNav+'</a></nav>'+
      heading(gifts.title,gifts.intro,picks.length)+rounds.join('')+priceGuide(lang)+
      '<section class="price-range"><div><h2>'+gifts.quiz+'</h2><p>'+gifts.tip+'</p></div>'+
      '<a class="sale-play" href="'+quizUrl(['racing-feet','pocket-audience-at-push-button'])+'">'+(ko?'선물 가격 퀴즈':'Play the gift quiz')+' →</a></section>';
  }
  function modeGuide(daily){
    if(!standalone)return '';
    const title=daily?(ko?'친구랑 같은 문제로 겨루는 법':'How to play the daily price quiz with friends'):
      (ko?'사진으로 푸는 가격 맞히기 게임':'How to play Which Costs More');
    const tip=daily?(ko?'실제 판매가를 기준으로 5판을 겨뤄요. 매일 한국 시간 자정에 조합이 바뀌고, 마지막 영수증을 공유하면 내일도 같은 다섯 문제로 점수를 겨룰 수 있어요.':
      'Pick the more expensive product in each of five pairs. New pairs arrive at midnight in Seoul (15:00 UTC). Share your receipt to challenge a friend to the same five, even after the daily reset.'):
      (ko?'50판을 끝내고 다음 세트로 이어가면 실제 상품 300개가 한 번씩 나와요. 더 비싼 쪽을 고르면 두 상품의 판매가와 판매처가 공개돼요. 내 기록에서 가장 크게 속은 문제를 확인하고 오답만 다시 풀어 보세요.':
      'Which is more expensive? Compare two photos to reveal the sellers’ prices. Play three sets of 50 rounds without repeating any of the 300 products. See which price fooled you most and retry your misses.');
    return '<section class="mode-guide"><div><h2>'+title+'</h2><p>'+tip+'</p></div><a href="'+href(daily?'':'daily')+'">'+(daily?(ko?'50판 도전':'Play all 50 rounds'):(ko?'오늘의 가격 퀴즈 5판':'Play the daily price quiz'))+' →</a></section>';
  }
  await save('',w.title,w.description,gameBody()+modeGuide(false)+quickPlay()+giftLink+topics()+(standalone?guides.links():'')+featureLinks(),'game');
  if(standalone){
    const title=ko?'오늘의 가격 퀴즈 5문제 | 뭐가 더 비쌀까?':'Daily Price Quiz – 5 New Pairs | Which Costs More?';
    const description=ko?'오늘 친구보다 몇 개 더 맞힐 수 있을까? 매일 바뀌는 이색 상품 사진 5쌍을 보고 더 비싼 쪽을 고르세요. 실제 판매가를 확인하고 같은 문제로 친구와 겨뤄 보세요.':
      'Which costs more today? Guess the pricier item in five new pairs of unusual products. Reveal real prices, retry your misses and send the same quiz to a friend.';
    await save('daily',title,description,gameBody(true)+modeGuide(true)+priceGuide(lang)+giftLink+topics(),'game');
  }
  function readingLinks(item) {
    if(!standalone)return '';
    return guides.mentions(item)+Object.entries(features)
      .filter(([,feature])=>feature.products.includes(item.id))
      .map(([slug])=>'<p><a class="price-story" href="'+href('matchups/'+slug)+'">'+esc(comparisons[slug][lang][0])+' →</a></p>')
      .join('');
  }
  const grid=(list,withLinks=true)=>'<div class="archive-grid">'+list.map(p=>product(p,lang,withLinks?readingLinks(p):'')).join('')+'</div>';
  await save('products',w.catalog+' | '+w.brand,w.catalogDescription,heading(w.catalog,w.catalogDescription+' '+w.before,items.length)+
    guidePicks()+giftLink+(standalone?'<details class="browse-topics"><summary>'+(ko?'주제별로 보기':'Browse by category')+'</summary>'+topics()+'</details>'+catalogTools():'')+priceGuide(lang)+(standalone?guides.links():'')+grid(items)+priceRange(items));
  if(!standalone)return;
  const back='<a class="back-link" href="'+href('products')+'">'+w.archiveLink+'</a>';
  for(const [slug,g] of Object.entries(groups)){
    const list=items.filter(p=>p.group===slug);assert.ok(list.length && list.some(p=>p.id===g.cover));
    const title=ko?g[lang]+' '+list.length+'개 가격 비교':g[lang]+' – Prices for '+list.length+' items';
    await save('products/'+slug,title+' | '+w.brand,g.intro[lang],heading(g[lang],g.intro[lang],list.length)+catalogTools()+priceGuide(lang)+grid(list)+priceRange(list)+back);
  }
  for(const topic of priceTopics){
    const {title,description,body,base}=guides.details(topic);
    await save('products/'+topic.slug,title,description,body,'feature',base);
  }
  await save(giftSlug,gifts.title,gifts.intro,giftBody(),'guide',byId.get('yodelling-pickle'));
  for(const [slug,f] of Object.entries(features)){
    const pair=f.products.map(id=>byId.get(id));assert.ok(pair.length===2 && pair.every(Boolean), slug);
    const play=quizUrl(f.products);
    const [question,first,second]=comparisons[slug][lang];
    const insight='<section class="comparison-note"><h2>'+esc(question)+'</h2><p>'+esc(first)+'</p><p>'+esc(second)+'</p></section>';
    const tryFirst='<a class="sale-play try-first" href="'+play+'">'+(ko?'가격 보기 전에 맞혀 보기':'Guess before you see the prices')+' →</a>';
    const coffee=pair[0].id==='elephant-coffee';
    const body='<nav class="sale-crumbs"><a href="'+href('products')+'">'+w.recordsNav+'</a></nav>'+heading(f[lang],f.detail[lang],2)+tryFirst+
      (coffee?coffeeCalculator(pair[0]):'')+grid(pair,false)+insight+priceGuide(lang)+back;
    const [a,b]=pair.map(p=>prices(p.price,'en').primary);
    const title=priceQuestions[slug][lang];
    const summary=coffee?first:(ko?pair[0].name+' '+a+', '+pair[1].name+' '+b+'. ':pair[0].en.name+' ('+a+') vs. '+pair[1].en.name+' ('+b+'). ')+question;
    await save('matchups/'+slug,title,summary,body,'feature',pair[0]);
  }
  const policy=privacyCopy[lang];
  await save('privacy',policy.title+' | '+w.brand,policy.description,'<header class="policy-heading"><h1 class="archive-title">'+policy.title+'</h1><p>'+policy.description+'</p></header><div class="policy-text">'+policy.sections.map(([title,s])=>'<section class="policy-section"><h2>'+esc(title)+'</h2><p>'+esc(s)+'</p></section>').join('')+'<p class="story-links"><a href="https://policies.google.com/technologies/partner-sites?hl='+lang+'">'+policy.google+'</a><a href="https://myadcenter.google.com/">'+policy.controls+'</a></p></div>'+back,'privacy');
}
for(const standalone of [false,true]) for(const lang of ['ko','en']) await edition(lang,standalone);
for(const [file,page] of pendingPages) await writeFile(file,page);
const xml=published.map(({lang,slug,modified})=>'<url><loc>'+auctionOrigin+auctionPagePath(lang,slug)+'</loc><lastmod>'+modified+'</lastmod>'+['ko','en','x-default'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+auctionOrigin+auctionPagePath(l,slug)+'"/>').join('')+'</url>');
await writeFile(new URL('sitemap.xml',root),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+xml.join('\n')+'\n</urlset>\n');
const urls=published.map(({lang,slug})=>auctionOrigin+auctionPagePath(lang,slug));
await writeFile(new URL('sitemap.txt',root),urls.join('\n')+'\n');
await writeFile(new URL('robots.txt',root),'User-agent: *\nDisallow: /api/\nDisallow: /_howmuch/\nSitemap: '+auctionOrigin+'/pages.xml\n');
const original=await readFile(new URL('../web/sitemap.xml',import.meta.url),'utf8');
await writeFile(new URL('original-sitemap.xml',root),original.split(/\r?\n/).filter(line=>!line.includes('<loc>'+legacyOrigin+'/auction/')).join('\n'));
