import { prices, rateNote, referenceRate, watchRate } from './currency.mjs';
import { copy, revealLines } from './copy.mjs';
import { browserFirstPicks, loadMatchupStats } from './first-picks.mjs';
import { buildSeries, reviewDeck, matchupKey, minimumResponses } from './deck.mjs';
import { sharedPair, sharedFive, fiveUrl, shareLink, shareChallenge } from './challenge.mjs';
import { dailyLine, dailyQuiz, dailyUrl } from './daily.mjs';
import { browserProgress } from './progress.mjs';

(async()=>{
'use strict';
const locale=document.documentElement.lang;
const isDaily=location.pathname.endsWith('/daily/');
const [response,stats]=await Promise.all([fetch('/auction/products.json'),isDaily?{}:loadMatchupStats()]);
if(!response.ok)throw new Error('Catalog unavailable');
const lots=await response.json();
const byId=new Map(lots.map(item=>[item.id,item]));
const daily=isDaily?dailyQuiz(new URL(location.href),byId):null;
const get=id=>document.getElementById(id);
const result=get('result'),next=get('next'),pairBox=get('pair');
const intro=get('play-intro'),normalIntro=intro.textContent;
const priceSide=ids=>byId.get(ids[0]).price>byId.get(ids[1]).price?0:1;
const normalQuestion=get('question').textContent;
let savedRun=null;
function fresh(deck){
 return {runId:crypto.randomUUID(),deck,offset:0,pair:deck.slice(0,2),pick:null,answered:0,correct:0,streak:0,best:0,log:[],picks:[]};
}
function lastRound(s){return s.offset+2===s.deck.length;}
function draw(s){
 if(s.picks.length===5)s.picks=[];
 s.offset+=2;
 s.pair=s.deck.slice(s.offset,s.offset+2);
 s.pick=null;
}
function scorePick(s,chosen){
 s.pick=chosen;s.answered++;
 const correct=chosen===priceSide(s.pair);
 if(correct){s.correct++;s.streak++;}else s.streak=0;
 s.best=Math.max(s.best,s.streak);
 const winner=byId.get(s.pair[priceSide(s.pair)]);
 const other=byId.get(s.pair[1-priceSide(s.pair)]);
 const pick={pair:s.pair,round:s.offset/2+1,lot:byId.get(s.pair[chosen]),correct,winner,other};
 s.picks.push(pick);
 s.log.push(pick);
}
// Discard progress saved by earlier releases. Current rounds live only in this page.
try { localStorage.removeItem('howmuch.products.game.v1'); } catch {}
const retiredChallenge = new URL(location.href);
let challenge=daily?null:sharedPair(retiredChallenge,byId);
let five=challenge || daily ? null : sharedFive(retiredChallenge,byId);
function clearSharedUrl(){
 const url=new URL(location.href);
 for(const key of ['duel','five','beat'])url.searchParams.delete(key);
 history.replaceState(history.state,'',url);
}
if (!daily && (retiredChallenge.searchParams.has('duel') || retiredChallenge.searchParams.has('five')) && !challenge && !five) {
 clearSharedUrl();
 get('previous-link').textContent=copy[locale].unavailableDuel;
 get('previous-link').hidden=false;
}
let series=[],setIndex=0;
function startSeries(avoid=[]){
 if(daily)return fresh(daily.deck);
 series=buildSeries(lots,avoid,stats);
 setIndex=0;
 return fresh(series[setIndex]);
}
let normalGame=startSeries();
let state=challenge || five ? fresh(challenge || five.deck) : normalGame;
const tracker=browserProgress();
const firstPicks=browserFirstPicks();
const lang=locale;
const t=k=>copy[lang][k];
const sharing=lang==='ko' ? {
 button:'친구에게 이 대결 보내기', round:'한 문제 도전', resume:'50판 게임 시작',
 copied:'대결 링크를 복사했어.', manual:'링크를 선택해 복사해 줘.', title:'뭐가 더 비쌀까?'
} : {
 button:'Share this matchup', round:'Quick quiz', resume:'Start the 50-round game',
 copied:'Matchup link copied.', manual:'Select and copy the link.', title:'Which costs more?'
};

function syncChallengeLinks(){
 for(const link of get('languages').querySelectorAll('a')){
  const target=new URL(link.href);
  target.searchParams.delete('five');
  target.searchParams.delete('beat');
  if(daily && retiredChallenge.searchParams.has('day')){
   target.searchParams.set('day',daily.date);
   if(daily.beat!==null)target.searchParams.set('beat',daily.beat);
  }
  if(five){
   target.searchParams.set('five',five.deck.join('~'));
   target.searchParams.set('beat',five.beat);
  }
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
 updateBasketTotal();
 if(get('receipt').open)renderReceipt();
 if(report.open)renderReport();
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
 get('announcement').textContent=[get('question').textContent,get('winning-item').textContent,t('difference')+' '+gap.primary].join(' ');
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

const ko=lang==='ko';
const basket=get('basket'),receipt=get('receipt');
let receiptPicks=[];
const subtotal=picks=>picks.reduce((sum,p)=>sum+Math.round(p.lot.price*100),0)/100;
const points=picks=>picks.filter(p=>p.correct).length;
function scoreLine(picks){
 const score=points(picks),beat=five?.beat??daily?.beat;
 if(beat!=null && picks.length===5 && !savedRun){
  const verdict=score===beat ? (ko?'무승부':'Tie') : score>beat ? (ko?'내가 이겼어!':'You win!') : (ko?'친구 승!':'Friend wins!');
  return verdict+' · '+score+' : '+beat;
 }
 return ko ? '정답 '+score+' / '+picks.length : score+' / '+picks.length+' correct';
}
function updateBasketTotal(){
 const n=state.picks.length;
 get('basket-total').textContent=n ? prices(subtotal(state.picks),lang,fx).primary : (ko?'5판마다 영수증':'Receipt every 5 picks');
}
function pickPhoto(lot){
 const photo=new Image();
 photo.alt='';photo.src=lot.photo;
 return photo;
}
function paintBasket(){
 const record=get('record');
 record.hidden=Boolean(challenge)||!state.answered;
 record.textContent=(ko?'내 기록':'My results')+' · '+(ko?'오답 ':'Misses ')+(state.answered-state.correct)+' ›';
 basket.hidden=Boolean(challenge||savedRun);
 if(basket.hidden)return;
 const n=state.picks.length;
 basket.disabled=!n;
 basket.classList.toggle('complete',n===5);
 get('basket-label').textContent=n===5 ? (ko?'영수증 보기':'View receipt') : (ko?'내 장바구니':'My cart')+' '+n+'/5';
 const slots=get('basket-picks');
 slots.replaceChildren();
 for(let i=0;i<5;i++){
  const pick=state.picks[i];
  const slot=text('span',pick?(pick.correct?'hit':'missed'):'',pick?'':String(i+1));
  if(pick)slot.append(pickPhoto(pick.lot));
  slots.append(slot);
 }
 updateBasketTotal();
}
function renderReceipt(){
 const list=get('receipt-items');
 list.replaceChildren();
 for(const {lot,correct} of receiptPicks){
  const row=document.createElement('li');
  const mark=text('b',correct?'hit':'missed',correct?'✓':'✕');
  mark.setAttribute('aria-label',t(correct?'right':'wrong'));
  row.append(mark,pickPhoto(lot),text('span','',itemText(lot).name),text('strong','',prices(lot.price,lang,fx).primary));
  list.append(row);
 }
 const total=subtotal(receiptPicks);
 get('receipt-score').textContent=scoreLine(receiptPicks);
 get('receipt-sum').textContent=prices(total,lang,fx).primary;
 get('receipt-fact').textContent=receiptFact(total);
 get('share-five').hidden=receiptPicks.length!==5;
}
function receiptFact(total){
 const quantity=id=>Math.floor(Math.round(total*100)/Math.round(byId.get(id).price*100));
 const format=n=>n.toLocaleString(ko?'ko-KR':'en-US');
 const block=Math.floor((receiptPicks[0].round-1)/5);
 if(block%3===1){
  const count=quantity('potato-mail');
  if(count>1)return ko?'감자 편지 '+format(count)+'통을 보낼 돈이야. 매일 한 통씩 보내도 '+format(count)+'일이 걸려.':
   'That buys '+format(count)+' potato letters. Send one a day and you’ll be writing for '+format(count)+' days.';
 }
 if(block%3===2){
  const count=quantity('squirrel-horse-head');
  if(count>1)return ko?'다람쥐 '+format(count)+'마리에게 말 머리 먹이통을 하나씩 선물할 수 있어.':
   'You could give '+format(count)+' squirrels a horse-head feeder each.';
 }
 const pairs=quantity('mackerel-slippers');
 if(!pairs)return ko?'아직 고등어 슬리퍼 한 켤레보다 싸.':'Still cheaper than a pair of mackerel slippers.';
 return ko?'이 돈이면 고등어 슬리퍼 '+format(pairs)+'켤레. 고등어로 치면 '+format(pairs*2)+'마리야.':
  'That buys '+format(pairs)+(pairs===1?' pair':' pairs')+' of mackerel slippers. That’s '+format(pairs*2)+' fish.';
}
get('receipt-title').textContent=ko?'내 장바구니 영수증':'My shopping receipt';
get('receipt-close').setAttribute('aria-label',ko?'닫기':'Close');
get('receipt-sum-label').textContent=ko?'합계':'Total';
get('share-five').textContent=ko?'이 5판으로 친구에게 도전하기':'Challenge a friend to these 5';
get('five-url').setAttribute('aria-label',sharing.manual);
function openReceipt(picks=state.picks){
 receiptPicks=picks;
 renderReceipt();
 get('five-status').textContent='';
 get('five-url').hidden=true;
 receipt.showModal();
}
basket.addEventListener('click',()=>openReceipt());
get('view-five').addEventListener('click',()=>openReceipt());
get('share-five').addEventListener('click',async()=>{
 if(receiptPicks.length!==5)return;
 const title=ko?'내 점수는 5판 중 '+points(receiptPicks)+'점! 넌 몇 개 맞힐 수 있어?':'I got '+points(receiptPicks)+'/5. Can you beat my score?';
 const turn=generation;
 const url=daily?dailyUrl(lang,daily.date,points(receiptPicks)):fiveUrl(receiptPicks);
 const field=get('five-url');
 field.value=url;field.hidden=false;
 const outcome=await shareLink(url,title,()=>{
  if(turn===generation && receipt.open){field.focus();field.select();}
 });
 if(turn===generation)get('five-status').textContent=sharing[outcome]||'';
});
const report=get('report'), retryMisses=get('retry-misses'), again=get('run-again'), fullGame=get('full-game');
fullGame.href=ko?'/ko/':'/en/';
fullGame.textContent=ko?'50판 도전하기':'Play all 50 rounds';
get('report-close').setAttribute('aria-label',ko?'닫기':'Close');
function renderReport(){
 const log=state.log;
 const ended=lastRound(state) && (state.pick!==null || cards.some(c=>c.status==='failed'));
 const misses=log.filter(p=>!p.correct);
 const title=savedRun?(ko?'재도전':'Retry'):daily?daily.date.slice(5).replace('-','.')+(ko?' · 5판':' · Daily 5'):five?(ko?'친구 대결':'Friend challenge'):(ko?'세트 ':'Set ')+(setIndex+1)+' / '+series.length;
 get('report-title').textContent=title+(ended?(ko?' 결과':' results'):(ko?' · 내 기록':' · My results'));
 const score=get('run-score');
 score.replaceChildren(text('strong','',scoreLine(log)),text('span','',(ko?'최고 연속 정답 ':'Best streak ')+state.best));
 const highlight=get('run-highlight');
 highlight.hidden=log.length===0;
 if(log.length){
  const ratio=p=>p.winner.price/p.other.price;
  const top=(misses.length?misses:log).reduce((a,b)=>ratio(a)>=ratio(b)?a:b);
  const multiple=ratio(top).toLocaleString(ko?'ko-KR':'en-US',{maximumFractionDigits:2});
  const gap=prices(Math.round((top.winner.price-top.other.price)*100)/100,lang,fx).primary;
  const tag=misses.length?(ko?'가장 크게 속은 문제':'Biggest upset'):(ko?'가장 압도적인 승리':'Biggest win');
  const detail=ko?itemText(top.other).name+'보다 '+itemText(top.winner).name+' 쪽이 '+gap+' 더 비쌌어.':
   itemText(top.winner).name+' cost '+gap+' more than '+itemText(top.other).name+'.';
  highlight.replaceChildren(text('strong','',tag+' · '+multiple+(ko?'배':'×')),text('span','',detail));
 }
 retryMisses.hidden=Boolean(savedRun)||!misses.length;
 retryMisses.textContent=ko?'틀린 '+misses.length+'문제 다시 풀기':'Retry missed picks ('+misses.length+')';
 again.textContent=savedRun?(ko?'원래 기록으로':'Back to results'):daily?(ko?'같은 5판 다시 하기':'Play these 5 again'):(ko?'새 50판 시작':'Start a new 50');
 if(!savedRun&&!five&&!daily&&ended){
  const nextSet=setIndex+1<series.length;
  again.textContent=nextSet?(ko?'다음 50판 · 새 상품 100개':'Next 50 · 100 new items'):(ko?'300개 다시 섞기':'Shuffle all 300');
 }
 again.hidden=!savedRun && (!ended || Boolean(five));
 fullGame.hidden=!!savedRun || !ended || !(daily||five);
 const list=get('round-log');
 list.replaceChildren();
 for(let start=0;start<log.length;start+=5){
  const group=log.slice(start,start+5);
  const label=group[0].round+(group.length>1?'–'+group.at(-1).round:'');
  const bar=text('div','log-bar','');
  bar.append(text('h3','',ko?label+'판':'Round '+label));
  if(!savedRun){
   const open=text('button','',group.length===5?(ko?'영수증 · 친구 도전 ›':'Receipt · Challenge ›'):(ko?'영수증 ›':'Receipt ›'));
   open.type='button';open.addEventListener('click',()=>openReceipt(group));
   bar.append(open);
  }
  list.append(bar);
  for(const p of group){
   const entry=text('div','log-entry','');
   const flag=text('b',p.correct?'hit':'missed',p.correct?'✓':'✕');
   flag.setAttribute('aria-label',t(p.correct?'right':'wrong'));
   entry.append(flag);
   for(const lot of [p.winner,p.other]){
    const detail=text('div',lot===p.winner?'log-winner':'log-other','');
    const label=text('span','',itemText(lot).name);
    if(lot===p.lot)label.prepend(text('b','log-pick',ko?'내 선택':'Picked'));
    detail.append(label,text('strong','',prices(lot.price,lang,fx).primary));
    entry.append(detail);
   }
   list.append(entry);
  }
 }
}
function openReport(){
 renderReport();
 report.showModal();
 report.scrollTop=0;
}
function returnFromReview(){
 state=savedRun;savedRun=null;
 showRound();openReport();
}
get('record').addEventListener('click',openReport);
again.addEventListener('click',()=>{
 report.close();
 if(savedRun)returnFromReview();
 else if(!daily&&!five&&setIndex+1<series.length){
  normalGame=fresh(series[++setIndex]);
  state=normalGame;
  showRound();
 }else newRun();
});
retryMisses.addEventListener('click',()=>{
 const deck=reviewDeck(state.log);
 if(!deck.length||savedRun)return;
 report.close();
 savedRun=state;
 state=fresh(deck);
 showRound();
});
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
  if(!savedRun){
   const roundKey=challenge||five||daily?'duel:'+matchupKey(state.pair):state.runId+':'+state.answered;
   void tracker?.answer(roundKey);
   if(!daily && cards[0].lot.matchup===cards[1].lot.matchup) void firstPicks?.record(matchupKey(state.pair),state.pair[side]);
  }
  paint();
  get('question').focus({preventScroll:true});
  if(get('heading').getBoundingClientRect().top<0)get('heading').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
 return {lot,btn,shot,amount,tag,primary,secondary,saleYear,category,name,hint,status:'loading'};
}
function paint(){
 const done=state.pick!==null,win=priceSide(state.pair),correct=state.pick===win;
 const verdict=t(correct?'right':'wrong'),winner=itemText(cards[win].lot);
 get('question').textContent=done?verdict:savedRun?t('question'):normalQuestion;
 const heading=get('heading');if(done)heading.dataset.verdict=correct?'right':'wrong';else delete heading.dataset.verdict;
 const stamp=get('stamp');stamp.hidden=!done;stamp.textContent=correct?'✓':'✕';
 const winningItem=get('winning-item');
 winningItem.hidden=!done;
 const line=done && (revealLines[state.pair[win]+'~'+state.pair[1-win]]?.[lang] ??
   dailyLine(cards[win].lot,cards[1-win].lot,lang));
 winningItem.textContent=done ? (line ?? t('winner')+' · '+winner.name) : '';
 const round=state.offset/2+1;
 const maxRounds=state.deck.length/2;
 const prefix=savedRun?(ko?'재도전 ':'Retry '):daily?daily.date.slice(5).replace('-','.')+' · ':five?(ko?'친구 대결 ':'VS '):(ko?'라운드 ':'ROUND ');
 get('round').textContent=challenge?sharing.round:prefix+String(round).padStart(2,'0')+' / '+maxRounds;
 const stage=get('stage');stage.hidden=Boolean(challenge||five||daily||savedRun);
 stage.textContent=(setIndex+1)+'/3 · '+(lang==='ko'?['입문','도전','고난도']:['Warm-up','Challenge','Expert'])[round<=5?0:round<=20?1:2];
 const progress=get('round-progress');progress.max=maxRounds;progress.value=round;progress.hidden=Boolean(challenge);
 pairBox.classList.toggle('answered',done);
 const finished=!challenge&&lastRound(state);
 next.textContent=challenge?sharing.resume:finished?(ko?'결과 보기':'See results'):t('next');
 next.hidden=!done;
 get('skip').textContent=savedRun?(ko?'기록으로':'Back to results'):challenge||five||daily?sharing.resume:finished?(ko?'결과 보기':'See results'):t('skip');
 get('finish-note').hidden=!done||!finished||Boolean(five||daily||savedRun);
 document.querySelector('.stats').hidden=Boolean(challenge);
 intro.hidden=done;intro.textContent=challenge?intro.dataset.shared:normalIntro;
 const beat=five?.beat??daily?.beat;
 if(beat!=null)intro.textContent=ko?'친구는 5판 중 '+beat+'개를 맞혔어. 더 비싼 쪽을 골라 봐!':'Your friend got '+beat+'/5. Pick the pricier item!';
 if(savedRun)intro.textContent=ko?'아까 틀린 문제야. 원래 점수는 그대로야.':'You missed this one earlier. Your original score stays the same.';
 restart.textContent=savedRun?(ko?'기록으로 돌아가기':'Back to results'):(ko?'처음부터 다시 하기':'Start over');
 restart.classList.toggle('returning',Boolean(savedRun));
 restart.title=restart.textContent;
 restart.setAttribute('aria-label',restart.textContent);
 const viewFive=get('view-five');
 viewFive.hidden=!done || state.picks.length!==5 || Boolean(savedRun);
 if(!viewFive.hidden)viewFive.textContent=scoreLine(state.picks)+(ko?' · 영수증 열기 ›':' · Open receipt ›');
 paintBasket();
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
  c.saleYear.replaceChildren(t(c.lot.priceType)+' · ',text('time','',c.lot.checked));
  if(c.lot.outOfStock)c.saleYear.append(' · '+t('outOfStock'));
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
 if(challenge||five){
  clearSharedUrl();
  challenge=null;five=null;state=normalGame;syncChallengeLinks();
 }
}
function showRound(){
 display();
 get('question').focus({preventScroll:true});
 if(get('question').getBoundingClientRect().top<0)get('question').scrollIntoView({block:'start'});
}
function nextPair(){
 if(savedRun && state.pick===null)return returnFromReview();
 if(daily && state.pick===null){location.assign(fullGame.href);return;}
 if(challenge || (five && state.pick===null))exitChallenge();
 else if(lastRound(state))return openReport();
 else draw(state);
 showRound();
}
const restart=get('restart');
get('resume').textContent=sharing.resume;
get('resume').addEventListener('click',()=>{if(challenge)nextPair();});
restart.hidden=false;
function newRun(){
 const avoid=[...normalGame.pair,...state.pair];
 exitChallenge();
 normalGame=startSeries(avoid);
 state=normalGame;showRound();
}
restart.addEventListener('click',()=>{
 if(savedRun)return returnFromReview();
 const message=daily?(ko?'이 다섯 문제를 처음부터 다시 풀까?':'Restart these five questions?'):
   (ko?'지금까지 푼 기록을 지우고 300개를 다시 섞을까?':'Reset the series and reshuffle all 300 products?');
 if((state.answered>0||state.offset>0)&&!window.confirm(message))return;
 newRun();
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
syncChallengeLinks();translateShell();display();
const retryRate=watchRate((current,failed)=>{fx=current;rateFailed=failed;paintFx();});
get('fx-retry').addEventListener('click',retryRate);
})().catch(()=>{
 const loading=document.getElementById('loading');
 loading.classList.remove('sr-only');
 loading.textContent=document.documentElement.lang==='ko'?'상품을 불러오지 못했어. 새로고침하거나 상품 도감을 열어 봐.':'The products could not load. Reload or open the product guide.';
});
