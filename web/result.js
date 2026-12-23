import { groundedTitle } from './story-editor.js';
import './site.js';
import { readSession, clearSession, writeSession } from './reading-session.js';
import { example } from './sample.js';
import { portrait, drawPoster } from './fate-art.js?v=card24';
import { shortRole, abilities, character } from './history.js';
import { fullRecordLink, readFullRecord, withEpilogue, obituary } from './result-export.js';
import { recordImage } from './record-image.js';
import { savedReading, saveReadingPick } from './saved-readings.js';
const $ = id => document.getElementById(id);
let activeReading = null;
let activeExample = false;
let activePick = null;
let archivedObservations = [];
let savingCard = false;
let sharedView = false;
let savedView = false;
let currentLink;
let opening = 0;
function node(tag,text,className){
  const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;
}
function showProse(id,text) {
  const paragraphs=(text || '').trim().split(/\n\s*\n/).filter(Boolean);
  $(id).replaceChildren(...paragraphs.map(paragraph=>node('p',paragraph)));
}
const periodKeys = ['early','ancient','joseon','modern','recent'];
function eraImage(period) {
  return periodKeys.includes(period) ? './assets/era-'+period+'.jpg' : './assets/landscape.jpg';
}

// Viewing a different ending must not overwrite the first choice sent to friends.
function displayPath(alternate,focus=false) {
  const both = savedView || sharedView;
  const hasOther = Boolean(activeReading.otherOutcome);
  const showOther = hasOther && alternate;
  $('lifePath').hidden = showOther && !both;
  $('otherPath').hidden = !hasOther || (!showOther && !both);
  $('routes').hidden = $('flipPath').hidden = !hasOther || both;
  $('madeTab').setAttribute('aria-pressed',String(!showOther));
  $('otherTab').setAttribute('aria-pressed',String(showOther));
  $('flipPath').textContent = showOther ? '전생의 결말과 사망 기록 보기' : '다른 길로 가 보기';
  $('fortuneCard').hidden = $('lifePath').hidden || !$('fortuneText').textContent;
  $('explain').hidden = $('lifePath').hidden;
  $('fatePanel').hidden=$('lifePath').hidden;
  $('afterStory').hidden=false;
  if(focus) {
    const target = $('comparison');
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }
}
$('madeTab').addEventListener('click',()=>displayPath(false));
$('otherTab').addEventListener('click',()=>displayPath(true));
$('flipPath').addEventListener('click',()=>displayPath($('otherPath').hidden,true));

function offerFriendGuess(keys,picked) {
  if (!keys.includes(picked) || !keys.every(key=>activeReading[key]) || activeReading.choiceMade === activeReading.choiceOther) return;
  $('dilemma').hidden=false;
  // The recap includes the answer, so reveal all of it only after a guess or a skip.
  $('outcome').hidden=true;
  $('fortuneCard').hidden=true;
  $('explain').hidden=true;
  $('fatePanel').hidden=$('afterStory').hidden=true;
  $('dilemmaTitle').textContent='친구는 어느 쪽을 골랐을까요?';
  $('choiceHint').textContent='전생의 선택과 지금 친구의 선택은 다를 수도 있어요.';
  $('skipChoice').textContent='바로 전체 기록 보기';
  $('sceneChoices').replaceChildren();
  function finish(guess) {
    $('dilemma').hidden=true;
    $('outcome').hidden=false;
    displayPath(false);
    if(guess) $('comparison').textContent=(guess===picked?'맞혔어요! ':'아쉽게 빗나갔어요. ')+
      (picked==='choiceMade'?'친구는 전생과 같은 쪽을 골랐어요.':'친구는 전생과 다른 쪽을 골랐어요.');
    $('sharedChoices').before($('comparison'));
    $('comparison').focus({preventScroll:true});
    $('comparison').scrollIntoView({block:'start'});
  }
  for (const key of keys) {
    const button=node('button',activeReading[key]);
    button.type='button';
    button.addEventListener('click',()=>finish(key));
    $('sceneChoices').append(button);
  }
  $('skipChoice').onclick=()=>finish(null);
}

function revealScene(pick,fromButton=false) {
  const reading=activeReading;
  activePick=pick;
  prepareLink();
  const guessed = pick === 'choiceMade' || pick === 'choiceOther';
  $('dilemma').hidden = true;
  $('outcome').hidden = false;
  const otherFirst = pick === 'choiceOther' && Boolean(reading.otherOutcome);
  if (sharedView || savedView) {
    $('comparison').textContent = !guessed ? '두 갈래의 기록' : (sharedView ? '친구는 ' : '그날 나는 ')+
      (pick==='choiceMade'?'전생과 같은 쪽을 골랐어요.':'전생과 다른 쪽을 골랐어요.');
  } else {
    $('comparison').textContent = otherFirst ? '이번엔 전생과 다른 길을 골랐어요.' :
      pick==='choiceMade' ? '전생에도 같은 쪽을 골랐어요.' : '전생의 기록을 열었어요.';
  }
  for(const [id,key,label] of [['madeTab','choiceMade','전생의 길'],['otherTab','choiceOther','다른 길']]) {
    const name=key===pick ? (otherFirst?'내가 고른 길':'내 선택 · 전생의 길') : label;
    $(id).replaceChildren(node('span',name),node('strong',reading[key] || label));
  }
  $('otherTitle').textContent=otherFirst && !sharedView && !savedView ? '내가 고른 결말' : '또 하나의 결말';
  displayPath(otherFirst,fromButton);
  if (fromButton) {
    if (!activeExample && !sharedView && !savedView) {
      const session=readSession();
      if (session?.reading && groundedTitle(session.reading) === reading.title && session.reading.place === reading.place) {
        saveReadingPick(session.savedId,pick);
        try { writeSession({...session,scenePick:pick}); } catch {}
      }
    }
  }
}


function showReading(record,isExample,session,view = 'own') {
  const reading=withEpilogue({...record,role:shortRole(record.role,record.place)});
  const shared = view === 'shared';
  sharedView = shared;
  $('sharedStart').hidden = !shared;
  if(shared)window.jrMeasure?.('shared_open');
  savedView = view === 'saved';
  const expanded = shared || savedView;
  $('unavailableRecord').hidden=true;
  activeReading = reading;
  activeExample = isExample;
  activePick=null;
  archivedObservations=session?.observations || [];
  $('manualCopy').hidden=true;
  $('resultBack').hidden=shared;
  $('resultView').hidden = false;
  document.title=reading.role+' · 전생록';
  $('resultKind').textContent=shared?'친구가 보낸 전생 인물첩':savedView?'내 전생 목록에 보관한 기록':isExample?'전생 인물첩 · 예시':'전생 인물첩 · '+reading.engine+' 집필';
  $('dilemmaTitle').textContent='지금이라면, 어느 쪽을 고를까요?';
  $('choiceHint').textContent=reading.otherOutcome?'먼저 고른 길부터 열립니다. 두 결말 모두 볼 수 있어요.':'내 선택과 전생의 선택을 비교해 보세요.';
  $('skipChoice').textContent='선택하지 않고 결말 보기';
  $('skipChoice').onclick=()=>revealScene('skip',true);
  $('explain').hidden=true;
  const guess=!expanded && !isExample && session?.jobGuess;
  $('jobVerdict').hidden=!guess;
  $('jobVerdict').textContent=guess ? (guess===reading.role?'직업 적중! '+guess+' 맞혔어요.':'내 예상은 '+guess+' · 전생은 '+reading.role) : '';
  $('jobVerdict').classList.toggle('hit',Boolean(guess && guess===reading.role));
  const bond=reading.clues.find(c=>c.label==='그날의 인연');
  const remark=reading.clues.find(c=>c.label==='내가 떠난 뒤');
  $('bondPanel').hidden=!bond&&!remark;
  $('lastRemark').hidden=!remark;
  $('lastRemark').open=false;
  $('remarkLine').textContent=remark?.detail||'';
  $('bondText').textContent=bond?.detail || '';
  $('resultTitle').textContent=reading.title;
  $('resultEra').textContent=reading.era;
  $('resultPlace').textContent=reading.place;
  $('resultRole').textContent=reading.role;
  $('eraArt').src=eraImage(reading.period);
  $('fatePanel').hidden=$('afterStory').hidden=true;
  prepareFate(reading,shared);
  const [opening,action,...ending]=reading.paragraphs;
  showProse('sceneOpening',opening);
  showProse('sceneDeed',action);
  $('habitEcho').hidden=!reading.habitCue;
  $('habitEcho').textContent=reading.habitCue ? '선택의 단서 · “'+reading.habitCue+'”' : '';
  showProse('sceneEnding',ending.join('\n\n'));
  $('keepsakeSection').hidden=!(reading.keepsake && reading.keepsakeStory);
  $('keepsakeTitle').textContent='당신이 남긴 물건 · '+(reading.keepsake || '');
  showProse('keepsakeText',reading.keepsakeStory || '');
  $('otherPath').hidden=!reading.otherOutcome;

  showProse('otherText',reading.otherOutcome || '');
  $('fortuneText').textContent=reading.fortune || reading.clues.find(clue=>clue.label==='전생에 쌓은 복')?.detail || '';
  $('outcome').hidden=true;
  $('fortuneCard').hidden=true;
  $('dilemma').hidden=false;
  $('sceneChoices').replaceChildren();
  const keys=reading.reverseChoices ? ['choiceOther','choiceMade'] : ['choiceMade','choiceOther'];
  if (keys.every(key=>reading[key]) && reading.choiceMade!==reading.choiceOther) {
    for (const key of keys) {
      const button=node('button',reading[key]);
      button.type='button';
      button.addEventListener('click',()=>revealScene(key,true));
      $('sceneChoices').append(button);
    }
    if (!isExample && !expanded && ['choiceMade','choiceOther','skip'].includes(session?.scenePick)) revealScene(session.scenePick);
  } else {
    revealScene('skip');
  }
  $('storyQuote').textContent=reading.summary;
  $('clues').replaceChildren(...reading.clues.filter(clue=>!['전생에 쌓은 복','그날의 인연','내가 떠난 뒤'].includes(clue.label)).map(clue=>{
    const div=node('div',undefined,'clue');
    const description=node('dd',clue.detail);
    div.append(node('dt',clue.label),description);
    return div;
  }));
  if(archivedObservations.length){
    const details=node('div',undefined,'clue');
    details.append(node('dt','이 기록에 보관한 단서'),node('dd',archivedObservations.map(o=>o.name+' · '+o.reading).join(' / ')));
    $('clues').append(details);
  }
  $('historyText').textContent=reading.history;
  $('sourceLinks').replaceChildren(...reading.sources.filter(s=>/^https:\/\//.test(s.url)).map(s=>{const a=node('a',s.label);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';return a;}));
  $('resultBack').querySelector('span').textContent=savedView?'내 전생 목록으로':isExample?'풀이로 돌아가기':'홈으로 돌아가기';
  $('again').textContent=isExample?'내 전생 풀이하기':'새 전생 풀이 시작';
  $('resultMessage').textContent=!expanded && !isExample && !session?.savedId ? '이 브라우저에 기록을 보관하지 못했어요. 전체 기록 이미지로 저장할 수 있어요.' : '';
  const sharedChoices=$('sharedChoices');
  sharedChoices.replaceChildren();
  sharedChoices.hidden=!expanded || !(reading.choiceMade || reading.choiceOther);
  if(!sharedChoices.hidden){
    const picked=session?.scenePick;
    for(const [label,answer] of [['전생 인물이 고른 쪽',reading.choiceMade],['또 다른 갈림길',reading.choiceOther],[savedView?'당시 내가 고른 쪽':'공유한 사람이 고른 쪽',['choiceMade','choiceOther'].includes(picked) && reading[picked]]]){
      if(answer)sharedChoices.append(node('dt',label),node('dd',answer));
    }
  }
  $('explain').open=expanded;
  if(expanded){
    revealScene(session?.scenePick || 'skip');
    if (shared) offerFriendGuess(keys,session?.scenePick);
    for(const detail of document.querySelectorAll('#explain details, #fortuneCard details')) detail.open=true;
    if(shared)$('again').textContent='나도 전생 테스트 하기';
  }
  prepareLink();
  $('readingNav').classList.toggle('nav-current',!isExample);
  document.querySelector('.masthead [data-example]').classList.toggle('nav-current',isExample);
  window.scrollTo(0,0);
  $('resultRole').focus({preventScroll:true});
}

function downloadFile(blob,filename){
  const url=URL.createObjectURL(blob),a=node('a');
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

let posterTask;
function prepareFate(r,shared){
  posterTask=null;
  $('deathRecord').open=false;
  $('poster').hidden=true;
  $('posterMessage').textContent='';
  $('portrait').setAttribute('aria-label',r.role+' 인물화');
  portrait($('portrait'),r);
  $('statBars').replaceChildren(...abilities.map((label,i)=>{
    const row=node('div'),score=Number(r.stats[i]);
    row.append(node('span',label),node('b',score+'/5'));
    for(let n=0;n<5;n++)row.append(node('i','',n<score?'filled':''));
    return row;
  }));
  $('fateCaption').textContent=(r.headline===r.choiceMade?'전생의 내가 고른 한 수':'전생의 행적')+(r.appendix?' · 사망 기록은 새로 덧붙인 외전입니다':'');
  $('fateHeadline').textContent=r.headline;
  $('fateVerdict').textContent='“'+r.verdict+'”';
  $('deathRows').replaceChildren(...obituary(r).map(([key,value])=>{
    const row=node('div');row.append(node('dt',key),node('dd',value));return row;
  }));
  $('fateKarma').textContent=r.karma;
  $('duoLink').href='./friend.html#start'+(shared?'':'/'+encodeURIComponent(JSON.stringify(character(r))));
  $('sendPoster').textContent=typeof navigator.share==='function'?'카드 이미지 공유':'카드 이미지 저장';
}
function getPoster(){
  if(!posterTask){
    const r=activeReading;
    const canvas=node('canvas');
    posterTask=drawPoster(canvas,r,$('portrait'),$('eraArt')).then(blob=>{
      if(activeReading===r){
        const preview=$('poster');
        preview.width=canvas.width;preview.height=canvas.height;
        preview.getContext('2d').drawImage(canvas,0,0);preview.hidden=false;
      }
      return blob;
    }).catch(err=>{if(activeReading===r)posterTask=null;throw err;});
  }
  return posterTask;
}
$('deathRecord').addEventListener('toggle',()=>{
  if($('deathRecord').open)getPoster().catch(()=>{$('posterMessage').textContent='카드 버튼을 눌러 다시 시도해 주세요.';});
});
async function posterAction(share){
  if(!activeReading||savingCard)return;
  savingCard=true;
  const message=share?$('posterMessage'):$('resultMessage');
  try{
    const blob=await getPoster();
    const filename='전생록-결과카드.png';
    if(share&&navigator.share&&typeof File==='function'){
      const data={files:[new File([blob],filename,{type:'image/png'})]};
      if(navigator.canShare?.(data)){
        try{await navigator.share(data);window.jrMeasure?.('share');return;}catch(e){if(e.name==='AbortError')return;}
      }
    }
    downloadFile(blob,filename);window.jrMeasure?.('card_download');message.textContent='전생 카드 이미지를 저장했어요.';
  }catch{message.textContent='이미지를 만들지 못했어요. 다시 시도해 주세요.';}
  finally{savingCard=false;}
}
$('saveCard').addEventListener('click',()=>posterAction(false));
$('sendPoster').addEventListener('click',()=>posterAction(true));

$('saveRecord').addEventListener('click',async()=>{
  if(!activeReading || $('saveRecord').disabled)return;
  const reading=activeReading;
  $('saveRecord').disabled=true;
  $('resultMessage').textContent='전체 기록을 이미지로 만들고 있어요.';
  try{
    const blob=await recordImage(reading,{pick:activePick,observations:archivedObservations});
    const title=reading.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g,' ').trim().slice(0,72);
    downloadFile(blob,'전생록-'+(title || '전체 기록')+'-전체.png');window.jrMeasure?.('record_download');
    $('resultMessage').textContent='이야기와 풀이 근거를 PNG 이미지 한 장에 담았어요.';
  }catch{$('resultMessage').textContent='전체 기록 이미지를 저장하지 못했어요. 다시 시도해주세요.';}
  finally{$('saveRecord').disabled=false;}
});

function prepareLink(){
  const challenge = !sharedView && ['choiceMade','choiceOther'].includes(activePick);
  const card=$('friendPreview');
  card.hidden=!challenge;
  $('challengeStatus').textContent='';
  if(challenge){
    $('challengeTitle').textContent=activeReading.era+'의 '+activeReading.role+'였던 나, 어느 쪽을 골랐을까?';
    const options=activeReading.reverseChoices?[activeReading.choiceOther,activeReading.choiceMade]:[activeReading.choiceMade,activeReading.choiceOther];
    $('challengeOptions').textContent='가. '+options[0]+'\n나. '+options[1];
    $('challengeAction').textContent=typeof navigator.share==='function'?'친구에게 도전장 보내기':'도전장과 링크 복사';
  }
  $('shareRecord').lastChild.textContent=challenge?'친구에게 내 선택 맞히기':'공유하기';
  $('shareHint').textContent=challenge?'친구가 내 선택을 맞혀볼 수 있어요. 두 결말과 풀이도 함께 공유돼요.':'공유 링크에는 전체 결말과 풀이가 담겨요.';
  currentLink=sharedView ? Promise.resolve(location.href) :
    fullRecordLink(activeReading,activePick,archivedObservations,activeExample).catch(()=>null);
}

async function sendStory(teaser){
  if(!activeReading)return;
  const report=teaser?$('challengeStatus'):$('resultMessage');
  report.textContent='';
  const pending=currentLink;
  const url=await pending;
  if(pending!==currentLink)return;
  if(!url){report.textContent='링크를 만들지 못했어요. 전체 기록 이미지를 저장해 보낼 수 있어요.';return;}
  const text=teaser?$('challengeTitle').textContent+'\n'+$('challengeOptions').textContent+'\n정답과 두 결말을 확인해 봐.':'내 전생은 '+activeReading.era+'의 '+activeReading.role+'! 너라면 그날 뭘 골랐을까?';
  const data={title:activeReading.title+' · 전생록',text,url};
  const copyText=teaser?text+'\n'+url:url;
  if(typeof navigator.share==='function' && (!navigator.canShare || navigator.canShare(data))){
    try{await navigator.share(data);window.jrMeasure?.('share');return;}
    catch(error){if(error.name==='AbortError')return;}
  }
  try{
    await navigator.clipboard.writeText(copyText);
    window.jrMeasure?.('share_copy');
    report.textContent=teaser?'선택지 두 개와 전체 기록 주소를 복사했어요. 친구에게 붙여 넣어 보세요.':'전체 기록 링크를 복사했어요. 원하는 대화방에 붙여 넣으세요.';
  }catch{
    const field=$('manualCopy');field.value=copyText;field.hidden=false;field.focus();field.select();
    report.textContent='선택된 내용을 복사해서 보내세요.';
  }
}
$('challengeAction').addEventListener('click',()=>sendStory(true));
$('shareRecord').addEventListener('click',()=>sendStory(false));

async function openRecord() {
  const version=++opening;
  const hash=location.hash;
  const sharedExample=/^#read-example(?:-(choiceMade|choiceOther))?$/.exec(hash);
  if(sharedExample){showReading(example,true,{scenePick:sharedExample[1] || 'skip'},'shared');return;}
  const archived=hash.startsWith('#saved/');
  if(archived || hash.startsWith('#record.')){
    $('resultView').hidden=true;
    const snapshot=archived ? savedReading(hash.slice(7)) : await readFullRecord(hash);
    if(version!==opening)return;
    if(!snapshot){
      activeReading=null;
      $('unavailableRecord').hidden=false;
      const message=archived?'이 기기에서 기록을 찾을 수 없어요':'공유 기록을 열 수 없어요';
      $('unavailableTitle').textContent=message;
      $('unavailableHelp').textContent=archived?'풀이를 만든 브라우저의 내 전생 목록을 확인해주세요.':'받은 링크가 끝까지 복사됐는지 확인해주세요.';
      document.title=message+' · 전생록';
      return;
    }
    showReading(snapshot.reading,false,{scenePick:snapshot.pick,observations:snapshot.observations},archived?'saved':'shared');
    return;
  }
  const session=readSession();
  const isExample=hash==='#example';
  const reading=isExample ? example : session?.reading;
  if(!reading){location.replace('./#reading');return;}
  showReading(reading,isExample,session);
}
$('resultBack').addEventListener('click', () => location.assign(savedView?'./#past-lives':'./#reading'));
$('again').addEventListener('click', () => {
  if (!sharedView && !savedView && location.hash !== '#example') clearSession();
  location.assign('./#reading');
});
document.querySelector('[data-example]').addEventListener('click', () => {
  if (location.hash !== '#example') location.hash = 'example';
});
window.addEventListener('hashchange', openRecord);
window.addEventListener('pageshow', event => { if (event.persisted) openRecord(); });
openRecord();
