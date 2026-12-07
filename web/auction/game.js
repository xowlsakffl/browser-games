import { buildDeck } from './deck.mjs';
import { sharedPair, shareChallenge } from './challenge.mjs';
import { browserProgress } from './progress.mjs';

(async()=>{
'use strict';
const locale=document.documentElement.lang;
const response=await fetch('/auction/lots.json');
if(!response.ok)throw new Error('Catalog unavailable');
const lots=await response.json();
const byId=new Map(lots.map(item=>[item.id,item]));
const dollar=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:0});
const cents=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money=value=>Number.isInteger(value)?dollar.format(value):cents.format(value);
const storeKey='jeonsaengrok.auction.public.v1';
const get=id=>document.getElementById(id);
const result=get('result'),next=get('next'),pairBox=get('pair');
const intro=get('play-intro'),normalIntro=intro.textContent;
const priceSide=ids=>byId.get(ids[0]).price>byId.get(ids[1]).price?0:1;
const ids=lots.map(lot=>lot.id);
const countRounds=ids.length/2;
function fresh(previous,avoid=[]){
 const deck=buildDeck(lots,avoid);
 const keepScore=previous?.v===2&&hasScore(previous);
 return {v:2,deck,offset:0,pair:deck.slice(0,2),pick:null,answered:keepScore?previous.answered:0,correct:keepScore?previous.correct:0,streak:keepScore?previous.streak:0};
}
function lastRound(s){return s.offset+2===s.deck.length;}
function draw(s){
 if(lastRound(s)){
  s.deck=buildDeck(lots,s.pair);
  s.offset=0;
 }else s.offset+=2;
 s.pair=s.deck.slice(s.offset,s.offset+2);
 s.pick=null;
}
function playable(pair){
 return Array.isArray(pair)&&pair.length===2&&pair.every(id=>byId.has(id))&&byId.get(pair[0]).price!==byId.get(pair[1]).price;
}
function hasScore(s){
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 return [null,0,1].includes(s.pick)&&count(s.answered)&&count(s.correct)&&count(s.streak)&&s.streak<=s.correct&&s.correct<=s.answered&&(s.pick===null||s.answered>0);
}
function valid(s){
 return s?.v===2&&playable(s.pair)&&hasScore(s)&&Array.isArray(s.deck)&&s.deck.length===ids.length&&
 new Set(s.deck).size===ids.length&&s.deck.every((id,i)=>byId.has(id)&&(i%2===1||playable(s.deck.slice(i,i+2))))&&
 Number.isInteger(s.offset)&&s.offset>=0&&s.offset<s.deck.length&&s.offset%2===0&&
 s.pair[0]===s.deck[s.offset]&&s.pair[1]===s.deck[s.offset+1];
}
function scorePick(s,chosen){
 s.pick=chosen;s.answered++;
 if(chosen===priceSide(s.pair)){s.correct++;s.streak++;}else s.streak=0;
}
function read(k){try{return JSON.parse(localStorage.getItem(k));}catch{return null;}}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(normalGame));}catch{}}
const saved=read(storeKey);
// Saved decks and shared links keep the original matchup when a lot leaves rotation.
const sharedIds=(new URL(location.href).searchParams.get('duel') || '').split('~').filter(Boolean);
const pendingIds=Array.isArray(saved?.deck) ? sharedIds.concat(saved.deck) : sharedIds;
if(pendingIds.some(id=>!byId.has(id))){
 const archive=await fetch('/auction/retired-lots.json');
 if(!archive.ok)throw new Error('Past matchups unavailable');
 for(const lot of await archive.json())byId.set(lot.id,lot);
}
let challenge=sharedPair(new URL(location.href),byId);
let normalGame=valid(saved)?saved:fresh(saved,challenge || []);
let state=challenge ? {pair:challenge,pick:null,answered:0,correct:0,streak:0} : normalGame;
const tracker=browserProgress();
save();
const fxKey='auction-faceoff.ecb.usd-krw.v1';
const rateUrl='https://api.frankfurter.dev/v2/rate/USD/KRW?providers=ECB';
const categories={'기념품':'Memorabilia','테크':'Technology','책':'Books','게임':'Games','스포츠':'Sports','미술':'Art','자연사':'Natural history','영화':'Film','시계':'Watches','디자인':'Design','음악':'Music','카드':'Trading cards'};
const words={
 ko:{brand:'얼마에 팔렸게?',title:'얼마에 팔렸게? · 경매 사진 대결',score:'정답',streak:'연속',question:'어느 쪽이 더 비싸게 팔렸을까?',right:'정답!',wrong:'오답!',winner:'더 비싸게 팔린 물건',correctPick:'✓ 내 선택 · 정답',miss:'✕ 내 선택 · 오답',answer:'✓ 정답',lang:'언어 선택',choices:'비싸게 팔린 물건 선택',result:'대결 결과',difference:'낙찰가 차이',next:'다음 대결',stories:'두 물건의 뒷이야기',finished:'준비된 경매 물건을 모두 봤어. 다시 섞어서 한 번 더 할 수 있어.',combinedSource:'경매 기록과 사진',reshuffle:'다시 섞기',record:'낙찰 기록',photo:'사진',failed:'경매 사진을 불러오지 못했어.',retry:'사진 다시 불러오기',skip:'이 대결 건너뛰기',ready:'두 경매 사진을 불러왔습니다.',loading:'경매 사진을 불러오는 중입니다.',fxLoading:'원화 환산에 쓸 기준환율 조회 중…',fxFailed:'환율을 불러오지 못했어.',retryRate:'환율 다시 조회',fxCached:'저장된 기준환율',fxDate:'기준환율'},
 en:{brand:'What Did It Sell For?',title:'What Did It Sell For? · Auction Faceoff',score:'Correct',streak:'Streak',question:'Which sold for more?',right:'Correct!',wrong:'Incorrect!',winner:'Higher sale price',correctPick:'✓ Your pick · Correct',miss:'✕ Your pick · Incorrect',answer:'✓ Correct answer',lang:'Choose a language',choices:'Choose the item that sold for more',result:'Round result',difference:'Difference in sale prices',next:'Next matchup',stories:'Behind the two lots',finished:'You’ve seen every lot. Reshuffle to play again.',combinedSource:'Sale record and photo',reshuffle:'Shuffle again',record:'Auction record',photo:'Photo',failed:'An auction photo couldn’t load.',retry:'Retry photos',skip:'Skip this matchup',ready:'Both auction photos are ready.',loading:'Loading auction photos.',fxLoading:'Getting the USD/KRW rate…',fxFailed:'The exchange rate is unavailable.',retryRate:'Retry rate',fxCached:'Saved reference rate',fxDate:'Reference rate'}
};
const lang=locale;
const t=k=>words[lang][k];
const sharing=lang==='ko' ? {
 button:'친구에게 이 대결 보내기', round:'친구가 보낸 대결', resume:'내 게임 이어하기',
 copied:'대결 링크를 복사했어.', manual:'링크를 선택해 복사해 줘.', title:'어느 쪽이 더 비싸게 팔렸을까?'
} : {
 button:'Share this matchup', round:'A friend’s matchup', resume:'Continue my game',
 copied:'Matchup link copied.', manual:'Select and copy the link.', title:'Which sold for more?'
};

function syncChallengeLinks(){
 for(const link of get('languages').querySelectorAll('a')){
  const target=new URL(link.href);
  if(challenge)target.searchParams.set('duel',challenge.join('~'));
  else target.searchParams.delete('duel');
  link.href=target.href;
 }
}


function itemText(lot){
 if(lang==='ko')return lot;
 return {...lot.en,alt:lot.en.alt||('Auction photograph of '+lot.en.name),category:lot.en.category||categories[lot.category]||'Collectibles'};
}
function translateShell(){
 for(const node of document.querySelectorAll('[data-copy]'))node.textContent=t(node.dataset.copy);
 get('languages').setAttribute('aria-label',t('lang'));pairBox.setAttribute('aria-label',t('choices'));result.setAttribute('aria-label',t('result'));

}
function rateValid(r){
 if(!Number.isFinite(r?.rate)||r.rate<=0||!/^\d{4}-\d{2}-\d{2}$/.test(r.date))return false;
 const date=new Date(r.date+'T00:00:00Z');return !Number.isNaN(date.valueOf())&&date.toISOString().slice(0,10)===r.date;
}
const cachedRate=read(fxKey);
let fx=rateValid(cachedRate)?cachedRate:null,fxStatus='idle',busy=false,lastAttempt=0;
const oneHour=60*60*1000;
const compactWon={
 ko:new Intl.NumberFormat('ko-KR',{notation:'compact',maximumFractionDigits:2}),
 en:new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2})
};
function renderWon(node,usd){
 node.hidden=!fx;
 if(!fx){node.textContent='';node.removeAttribute('title');node.removeAttribute('aria-label');return;}
 const won=Math.round(usd*fx.rate);
 const short=lang==='ko'&&won>=1000000&&won<100000000
  ?Math.round(won/10000).toLocaleString('ko-KR')+'만'
  :compactWon[lang].format(won);
 node.textContent=lang==='ko'?'약 '+short+' 원':'≈ ₩'+short;
 const full=won.toLocaleString(lang==='ko'?'ko-KR':'en-US');node.title=lang==='ko'?'약 '+full+'원':'Approximately '+full+' South Korean won';node.setAttribute('aria-label',node.title);
}
function paintFx(){
 if(state.pick===null)return;
 for(const c of cards)renderWon(c.won,c.lot.price);
 renderWon(get('gap-krw'),gapAmount());
 const note=get('rate-note');get('fx-retry').hidden=fxStatus!=='failed';get('rate-source').hidden=!fx;
 if(!fx){note.textContent=t(fxStatus==='failed'?'fxFailed':'fxLoading');return;}
 const date=new Intl.DateTimeFormat(lang==='ko'?'ko-KR':'en-US',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(fx.date+'T00:00:00Z'));
 const quote=fx.rate.toLocaleString(lang==='ko'?'ko-KR':'en-US',{maximumFractionDigits:5});
 note.textContent=t(fxStatus==='failed'?'fxCached':'fxDate')+' · '+date+' · 1 USD ≈ '+(lang==='ko'?quote+'원':'₩'+quote)+' · ';
}
async function refreshRate(force=false){
 if(busy)return;
 const now=Date.now(),age=now-(fx?.checkedAt||0);
 if(!force&&((age>=0&&age<oneHour)||(now-lastAttempt<300000)))return;
 busy=true;lastAttempt=now;fxStatus='loading';paintFx();
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),8000);
 try{
  const response=await fetch(rateUrl,{signal:controller.signal,cache:'no-store',credentials:'omit'});
  if(!response.ok)throw Error('FX');
  const r=await response.json();if(r.base!=='USD'||r.quote!=='KRW'||!rateValid(r)||(fx&&r.date<fx.date))throw Error('FX');
  fx={date:r.date,rate:r.rate,checkedAt:Date.now()};fxStatus='ok';
  try{localStorage.setItem(fxKey,JSON.stringify(fx));}catch{}
 }catch{fxStatus='failed';}
 finally{clearTimeout(timeout);busy=false;paintFx();}
}
function gapAmount(){
 const [a,b]=state.pair.map(id=>Math.round(byId.get(id).price*100));
 return Math.abs(a-b)/100;
}
function text(tag,css,value){
 const element=document.createElement(tag);if(css)element.className=css;element.textContent=value;return element;
}
function link(parent,url,label){
 const a=text('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';parent.append(a);
}
function photoLinks(parent,lot){
 link(parent,lot.photoPage,t('photo')+' · '+lot.credit);
 if(lot.rights.licenseUrl)link(parent,lot.rights.licenseUrl,lot.rights.license);
 if(lot.rights.creditUrl)link(parent,lot.rights.creditUrl,lot.rights.creditLabel||'CNG');
}
let cards=[],generation=0;
function availability(){
 const failed=cards.some(c=>c.status==='failed'),ready=cards.length===2&&cards.every(c=>c.status==='ready');
 for(const c of cards)c.btn.disabled=!ready||state.pick!==null;
 get('recovery').hidden=!failed;get('skip').hidden=state.pick!==null;
 get('loading').textContent=t(failed?'failed':ready?'ready':'loading');
}
function fillPhoto(c,turn){
 c.status='loading';const img=new Image();
 img.referrerPolicy='no-referrer';img.alt=itemText(c.lot).alt;img.decoding='async';
 c.shot.replaceChildren(img);
 const update=ok=>{
  if(turn!==generation||!c.shot.contains(img))return;
  c.status=ok?'ready':'failed';
  if(!ok)c.shot.replaceChildren(text('small','',t('failed')));
  availability();
 };
 img.onload=()=>update(img.naturalWidth>0);img.onerror=()=>update(false);img.src=c.lot.photo;
}
function makeCard(id,side){
 const lot=byId.get(id),btn=document.createElement('button');btn.type='button';btn.className='card';btn.disabled=true;
 const picture=text('span','card-photo',''),shot=text('span','shot',''),tag=text('span','tag',''),body=text('span','caption','');
 picture.append(shot);
 const category=text('span','category',''),name=text('span','name',''),hint=text('span','hint','');
 const label=text('span','card-meta',''),letter=text('span','option-letter',side===0?'A':'B');
 letter.setAttribute('aria-hidden','true');
 label.append(letter,category);
 const title=text('span','card-title',''),arrow=text('span','pick-arrow','→');
 arrow.setAttribute('aria-hidden','true');title.append(name,arrow);
 const amount=text('span','money',''),saleYear=text('span','sale-year',''),line=text('span','amounts',''),won=text('small','won','');
 line.append(text('span','price',money(lot.price)),won);amount.append(line,saleYear);body.append(label,title,hint,amount);
 picture.append(tag);btn.append(picture,body);pairBox.append(btn);
 btn.addEventListener('click',()=>{
  if(state.pick!==null||cards.some(c=>c.status!=='ready'))return;
  scorePick(state,side);
  if(!challenge)save();
  const roundKey=challenge?'duel:'+challenge.slice().sort().join('~'):(state.runId || 'round')+':'+state.answered;
  void tracker?.answer(roundKey);
  paint();
  get('question').focus({preventScroll:true});
  if(get('heading').getBoundingClientRect().top<0)get('heading').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
 return {lot,btn,shot,amount,tag,won,saleYear,category,name,hint,status:'loading'};
}
function paint(){
 const done=state.pick!==null,win=priceSide(state.pair),correct=state.pick===win;
 const verdict=t(correct?'right':'wrong'),winner=itemText(cards[win].lot);
 get('question').textContent=done?verdict:t('question');
 const heading=get('heading');if(done)heading.dataset.verdict=correct?'right':'wrong';else delete heading.dataset.verdict;
 const stamp=get('stamp');stamp.hidden=!done;stamp.textContent=correct?'✓':'✕';
 get('winning-item').hidden=!done;get('winning-item').textContent=done?t('winner')+' · '+winner.name:'';
 const round=normalGame.offset/2+1;
 get('round').textContent=challenge?sharing.round:lang==='ko'?'대결 '+round+' / '+countRounds:'Round '+round+' of '+countRounds;
 get('paddle-number').textContent=challenge?'VS':String(round).padStart(2,'0');
 const progress=get('round-progress');progress.max=countRounds;progress.value=round;progress.hidden=Boolean(challenge);
 pairBox.classList.toggle('answered',done);
 const finished=!challenge&&lastRound(state);
 next.textContent=challenge?sharing.resume:t(finished?'reshuffle':'next');
 next.hidden=!done;
 get('skip').textContent=challenge?sharing.resume:t(finished?'reshuffle':'skip');
 get('finish-note').hidden=!done||!finished;
 document.querySelector('.stats').hidden=Boolean(challenge);
 intro.hidden=done;intro.textContent=challenge?intro.dataset.shared:normalIntro;
 get('resume').hidden=!challenge||done;
 get('score').textContent=state.correct+' / '+state.answered;get('streak').textContent=state.streak;
 result.hidden=!done;
 for(const [i,c] of cards.entries()){
  const isWinner=done&&i===win,isPick=done&&i===state.pick;
  c.btn.classList.toggle('win',isWinner);c.btn.classList.toggle('missed',isPick&&!isWinner);c.amount.hidden=!done;c.tag.hidden=!(isWinner||isPick);
  c.tag.textContent=t(isWinner&&isPick?'correctPick':isWinner?'answer':'miss');
  const copy=itemText(c.lot);
  c.category.textContent=copy.category;c.name.textContent=copy.name;c.hint.textContent=copy.hint;
  c.saleYear.textContent=(lang==='ko'?c.lot.year+'년 경매':'Sold in '+c.lot.year)+' · USD · '+c.lot.priceBasis[lang];
  c.btn.setAttribute('aria-label',done?copy.name+' · '+money(c.lot.price)+(c.tag.hidden?'':' · '+c.tag.textContent):lang==='ko'?copy.name+' 선택':'Choose '+copy.name);
  const img=c.shot.querySelector('img');if(img)img.alt=copy.alt;
  const err=c.shot.querySelector('small');if(err)err.textContent=t('failed');
 }
 if(done){
  result.dataset.correct=String(correct);
  get('gap-usd').textContent=money(gapAmount());
  get('announcement').textContent=verdict+' '+get('winning-item').textContent+'. '+t('difference')+' '+money(gapAmount());
  paintFx();
  const stories=get('stories-body');stories.replaceChildren();
  for(const {lot} of cards){
   const copy=itemText(lot),article=document.createElement('article');
   article.append(text('h3','',copy.name));
   if(copy.story)article.append(text('p','',copy.story));
   const refs=text('div','story-links','');
   link(refs,lot.source,t('record'));
   if(lot.lotPage)link(refs,lot.lotPage,lang==='ko'?'경매사 물건 설명':'Auction lot description');
   photoLinks(refs,lot);
   article.append(refs);stories.append(article);
  }
 }else get('announcement').textContent='';
 availability();
}
function display(){
 const turn=++generation;pairBox.replaceChildren();
 get('share-status').textContent='';get('share-url').hidden=true;
 cards=state.pair.map(makeCard);
 const credits=get('photo-credits');credits.replaceChildren();
 for(const {lot} of cards){
  const credit=text('div','credit-line','');
  photoLinks(credit,lot);
  if(lot.rights.modifications?.[lang])credit.append(text('small','photo-edit',lot.rights.modifications[lang]));
  credits.append(credit);
 }
 paint();for(const c of cards)fillPhoto(c,turn);
}
function exitChallenge(){
 if(challenge){
  const url=new URL(location.href);url.searchParams.delete('duel');
  history.replaceState(history.state,'',url);
  challenge=null;state=normalGame;syncChallengeLinks();
 }
}
function showRound(){
 display();
 get('question').focus({preventScroll:true});
 if(get('question').getBoundingClientRect().top<0)get('question').scrollIntoView({block:'start'});
}
function nextPair(){
 if(challenge)exitChallenge();
 else{draw(state);save();}
 showRound();
}
const restart=get('restart');
get('resume').textContent=sharing.resume;
get('resume').addEventListener('click',()=>{if(challenge)nextPair();});
restart.textContent=lang==='ko'?'처음부터 다시 하기':'Start over';
restart.title=restart.textContent;
restart.hidden=false;
restart.addEventListener('click',()=>{
 const message=lang==='ko'?'점수와 연속 정답을 0으로 돌리고 새 대진으로 시작할까?':'Reset your score and streak and start with new matchups?';
 if((normalGame.answered>0||normalGame.offset>0)&&!window.confirm(message))return;
 const avoid=[...normalGame.pair,...state.pair];
 exitChallenge();
 normalGame=fresh(null,avoid);
 normalGame.runId=crypto.randomUUID();
 state=normalGame;save();showRound();
});
next.addEventListener('click',()=>{if(state.pick!==null)nextPair();});
get('skip').addEventListener('click',()=>{if(state.pick===null&&cards.some(c=>c.status==='failed'))nextPair();});
get('retry').addEventListener('click',()=>{for(const c of cards)if(c.status==='failed')fillPhoto(c,generation);availability();});
get('fx-retry').addEventListener('click',()=>refreshRate(true));
get('share-duel').textContent=sharing.button;
get('share-url').setAttribute('aria-label',sharing.manual);
get('share-duel').addEventListener('click',async()=>{
 if(state.pick===null)return;
 const turn=generation;
 const title=cards.map(c=>itemText(c.lot).name).join(' vs. ')+' — '+sharing.title;
 const outcome=await shareChallenge(state.pair,title,url=>{
  if(turn!==generation)return;
  const field=get('share-url');field.value=url;field.hidden=false;field.focus();field.select();
 });
 if(turn===generation)get('share-status').textContent=sharing[outcome] || '';
});
window.addEventListener('storage',e=>{
 if(e.key!==storeKey||!e.newValue)return;
 try{const s=JSON.parse(e.newValue);if(valid(s)){normalGame=s;if(!challenge){state=s;display();}}}catch{}
});
syncChallengeLinks();translateShell();display();refreshRate();
window.setInterval(()=>{if(!document.hidden)refreshRate();},oneHour);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRate();});
})().catch(()=>{
 const loading=document.getElementById('loading');
 loading.classList.remove('sr-only');
 loading.textContent=document.documentElement.lang==='ko'?'경매 목록을 불러오지 못했어. 새로고침하거나 아래 물건 기록을 열어 봐.':'The lots could not load. Reload the game or open the auction records below.';
});
