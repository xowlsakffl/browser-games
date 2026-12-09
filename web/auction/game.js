import { prices, rateNote, referenceRate, watchRate } from './currency.mjs';
import { copy } from './copy.mjs';
import { browserFirstPicks, loadMatchupStats } from './first-picks.mjs';
import { buildDeck, matchupKey, minimumResponses, refreshCatalogDeck, upgradeDeck } from './deck.mjs';
import { sharedPair, shareChallenge } from './challenge.mjs';
import { browserProgress } from './progress.mjs';

(async()=>{
'use strict';
const locale=document.documentElement.lang;
const [response,stats]=await Promise.all([fetch('/auction/products.json'),loadMatchupStats()]);
if(!response.ok)throw new Error('Catalog unavailable');
const lots=await response.json();
const byId=new Map(lots.map(item=>[item.id,item]));
const storeKey='howmuch.products.game.v1';
const get=id=>document.getElementById(id);
const result=get('result'),next=get('next'),pairBox=get('pair');
const intro=get('play-intro'),normalIntro=intro.textContent;
const priceSide=ids=>byId.get(ids[0]).price>byId.get(ids[1]).price?0:1;
const ids=lots.map(lot=>lot.id);
const countRounds=ids.length/2;
function fresh(previous,avoid=[]){
 const deck=buildDeck(lots,avoid,stats);
 const keepScore=previous?.v===2&&hasScore(previous);
 return {v:2,schedule:2,runId:crypto.randomUUID(),deck,offset:0,pair:deck.slice(0,2),pick:null,answered:keepScore?previous.answered:0,correct:keepScore?previous.correct:0,streak:keepScore?previous.streak:0};
}
function lastRound(s){return s.offset+2===s.deck.length;}
function draw(s){
 if(lastRound(s)){
  s.deck=buildDeck(lots,s.pair,stats);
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
const saved=refreshCatalogDeck(read(storeKey),lots,stats);
let challenge=sharedPair(new URL(location.href),byId);
const retiredChallenge = new URL(location.href);
if (retiredChallenge.searchParams.has('duel') && !challenge) {
 retiredChallenge.searchParams.delete('duel');
 history.replaceState(history.state, '', retiredChallenge);
 get('previous-link').textContent=copy[locale].unavailableDuel;
 get('previous-link').hidden=false;
}
let normalGame=valid(saved)?upgradeDeck(saved,lots,stats):fresh(saved);
let state=challenge ? {pair:challenge,pick:null,answered:0,correct:0,streak:0} : normalGame;
const tracker=browserProgress();
const firstPicks=browserFirstPicks();
save();
const lang=locale;
const t=k=>copy[lang][k];
const sharing=lang==='ko' ? {
 button:'친구에게 이 대결 보내기', round:'친구가 보낸 대결', resume:'내 게임 이어하기',
 copied:'대결 링크를 복사했어.', manual:'링크를 선택해 복사해 줘.', title:'뭐가 더 비쌀까?'
} : {
 button:'Share this matchup', round:'A friend’s matchup', resume:'Continue my game',
 copied:'Matchup link copied.', manual:'Select and copy the link.', title:'Which costs more?'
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
 return lang==='ko' ? lot : lot.en;
}
function translateShell(){
 for(const node of document.querySelectorAll('[data-copy]'))node.textContent=t(node.dataset.copy);
 get('languages').setAttribute('aria-label',t('lang'));pairBox.setAttribute('aria-label',t('choices'));result.setAttribute('aria-label',t('result'));

}
let fx = referenceRate, rateFailed = false;
function paintFx(){
 if(state.pick===null)return;
 for(const c of cards){
  const value=prices(c.lot.price,lang,fx);
  c.primary.textContent=value.primary;
  c.secondary.textContent=value.secondary;
  c.btn.setAttribute('aria-label',[itemText(c.lot).name,value.primary,value.secondary,c.tag.hidden?'':c.tag.textContent].filter(Boolean).join(' · '));
 }
 const gap=prices(gapAmount(),lang,fx);
 get('gap-primary').textContent=gap.primary;
 get('gap-secondary').textContent=gap.secondary;
 get('rate-note').textContent=rateNote(lang,fx)+' · ';
 get('fx-retry').hidden=!rateFailed;
 get('announcement').textContent=get('question').textContent+' '+get('winning-item').textContent+'. '+t('difference')+' '+gap.primary;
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
let cards=[],generation=0;
function availability(){
 const failed=cards.some(c=>c.status==='failed'),ready=cards.length===2&&cards.every(c=>c.status==='ready');
 for(const c of cards)c.btn.disabled=!ready||state.pick!==null;
 get('recovery').hidden=!failed;get('skip').hidden=state.pick!==null;
 get('loading').textContent=t(failed?'failed':ready?'ready':'loading');
}
function fillPhoto(c,turn){
 c.status='loading';const img=new Image();
 img.referrerPolicy='no-referrer';img.alt=itemText(c.lot).name;img.decoding='async';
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
 const letter=side===0?'A':'B';
 const action=text('span','pick-action',lang==='ko'?letter+' 선택':'Choose '+letter);
 action.setAttribute('aria-hidden','true');
 const amount=text('span','money',''),saleYear=text('span','sale-year',''),line=text('span','amounts',''),primary=text('strong','price',''),secondary=text('small','secondary-price','');
 line.append(primary,secondary);amount.append(line,saleYear);body.append(category,name,hint,amount);
 picture.append(tag);btn.append(picture,body,action);pairBox.append(btn);
 btn.addEventListener('click',()=>{
  if(state.pick!==null||cards.some(c=>c.status!=='ready'))return;
  scorePick(state,side);
  if(!challenge)save();
  const roundKey=challenge?'duel:'+challenge.slice().sort().join('~'):(state.runId || 'round')+':'+state.answered;
  void tracker?.answer(roundKey);
  if(cards[0].lot.matchup===cards[1].lot.matchup) void firstPicks?.record(matchupKey(state.pair),state.pair[side]);
  paint();
  get('question').focus({preventScroll:true});
  if(get('heading').getBoundingClientRect().top<0)get('heading').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
 return {lot,btn,shot,amount,tag,primary,secondary,saleYear,category,name,hint,status:'loading'};
}
function paint(){
 const done=state.pick!==null,win=priceSide(state.pair),correct=state.pick===win;
 const verdict=t(correct?'right':'wrong'),winner=itemText(cards[win].lot);
 get('question').textContent=done?verdict:t('question');
 const heading=get('heading');if(done)heading.dataset.verdict=correct?'right':'wrong';else delete heading.dataset.verdict;
 const stamp=get('stamp');stamp.hidden=!done;stamp.textContent=correct?'✓':'✕';
 get('winning-item').hidden=!done;get('winning-item').textContent=done?t('winner')+' · '+winner.name:'';
 const round=normalGame.offset/2+1;
 get('round').textContent=challenge?sharing.round:(lang==='ko'?'라운드 ':'ROUND ')+String(round).padStart(2,'0')+' / '+countRounds;
 const stage=get('stage');stage.hidden=Boolean(challenge);
 stage.textContent=(lang==='ko'?['입문','도전','고난도']:['Warm-up','Challenge','Expert'])[round<=5?0:round<=20?1:2];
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
 get('streak').parentElement.classList.toggle('on-streak',state.streak>=2);
 result.hidden=!done;
 for(const [i,c] of cards.entries()){
  const isWinner=done&&i===win,isPick=done&&i===state.pick;
  c.btn.classList.toggle('win',isWinner);c.btn.classList.toggle('missed',isPick&&!isWinner);c.amount.hidden=!done;c.tag.hidden=!(isWinner||isPick);
  c.tag.textContent=t(isWinner&&isPick?'correctPick':isWinner?'answer':'miss');
  const copy=itemText(c.lot);
  c.category.textContent=copy.category;c.name.textContent=copy.name;c.hint.textContent=c.lot.option[lang];
  c.saleYear.textContent=t(c.lot.priceType)+' · '+c.lot.checked;
  const choice=i===0?'A':'B';
  if(!done)c.btn.setAttribute('aria-label',(lang==='ko'?choice+' 선택':'Choose '+choice)+' · '+copy.name);
  const img=c.shot.querySelector('img');if(img)img.alt=copy.name;
  const err=c.shot.querySelector('small');if(err)err.textContent=t('failed');
 }
 if(done){
  result.dataset.correct=String(correct);
  const ratio=byId.get(state.pair[win]).price / byId.get(state.pair[1-win]).price;
  const multiple=get('price-multiple');
  multiple.hidden=ratio<3;
  if(!multiple.hidden){
   const n=ratio.toLocaleString(lang==='ko'?'ko-KR':'en-US',{maximumFractionDigits:1});
   multiple.textContent=lang==='ko'?'약 '+n+'배 차이':'About '+n+'× the price';
  }
  const sample=stats[matchupKey(state.pair)], accuracy=get('first-accuracy');
  accuracy.hidden=!(sample?.responses>=minimumResponses);
  if(!accuracy.hidden) accuracy.textContent=lang==='ko'?'첫 응답 정답률 '+sample.accuracyPct+'% · '+sample.responses+'회 기준':'First-try accuracy '+sample.accuracyPct+'% · '+sample.responses+' responses';
  paintFx();
  const stories=get('stories-body');stories.replaceChildren();
  for(const {lot} of cards){
   const copy=itemText(lot),article=document.createElement('article');
   article.append(text('h3','',copy.name));
   if(copy.story)article.append(text('p','',copy.story));
   const refs=text('div','story-links','');
   link(refs,lot.source,t('record')+' ↗');
   refs.firstElementChild.className='seller-link';
   refs.append(text('small','seller-name',lot.seller));
   link(refs,lot.photoSource,t('photo'));
   article.append(refs);stories.append(article);
  }
 }else get('announcement').textContent='';
 availability();
}
function display(){
 const turn=++generation;pairBox.replaceChildren();
 get('share-status').textContent='';get('share-url').hidden=true;
 cards=state.pair.map(makeCard);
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
 state=normalGame;save();showRound();
});
next.addEventListener('click',()=>{if(state.pick!==null)nextPair();});
get('skip').addEventListener('click',()=>{if(state.pick===null&&cards.some(c=>c.status==='failed'))nextPair();});
get('retry').addEventListener('click',()=>{for(const c of cards)if(c.status==='failed')fillPhoto(c,generation);availability();});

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
 try{const s=JSON.parse(e.newValue);if(valid(s)){normalGame=upgradeDeck(s,lots,stats);if(!challenge){state=normalGame;display();}}}catch{}
});
syncChallengeLinks();translateShell();display();
const retryRate=watchRate((current,failed)=>{fx=current;rateFailed=failed;paintFx();});
get('fx-retry').addEventListener('click',retryRate);
})().catch(()=>{
 const loading=document.getElementById('loading');
 loading.classList.remove('sr-only');
 loading.textContent=document.documentElement.lang==='ko'?'상품을 불러오지 못했어. 새로고침하거나 상품 도감을 열어 봐.':'The products could not load. Reload or open the product guide.';
});
