import './site.js';
import { readSession, clearSession, writeSession } from './reading-session.js';
import { example } from './sample.js';
import { shortRole } from './history.js';
import { fullRecordLink, readFullRecord } from './result-export.js';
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
  $('flipPath').textContent = showOther ? '전생의 결말 읽기' : '다른 길로 가 보기';
  $('fortuneCard').hidden = $('lifePath').hidden || !$('fortuneText').textContent;
  $('explain').hidden = $('lifePath').hidden;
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
      if (session?.reading?.title === reading.title && session.reading.place === reading.place) {
        saveReadingPick(session.savedId,pick);
        try { writeSession({...session,scenePick:pick}); } catch {}
      }
    }
  }
}


function showReading(record,isExample,session,view = 'own') {
  const reading={...record,role:shortRole(record.role,record.place)};
  const shared = view === 'shared';
  sharedView = shared;
  $('sharedStart').hidden = !shared;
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
  $('bondPanel').hidden=!bond;
  $('bondText').textContent=bond?.detail || '';
  $('resultTitle').textContent=reading.title;
  $('resultEra').textContent=reading.era;
  $('resultPlace').textContent=reading.place;
  $('resultRole').textContent=reading.role;
  $('eraArt').src=eraImage(reading.period);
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
  $('clues').replaceChildren(...reading.clues.filter(clue=>!['전생에 쌓은 복','그날의 인연'].includes(clue.label)).map(clue=>{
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

function cardText(ctx,message,x,top,width,height,startSize,color) {
  ctx.save();
  ctx.fillStyle=color;
  ctx.textBaseline='top';
  for(let size=startSize;size>=18;size-=2){
    ctx.font='700 '+size+'px LocalMyeongjo,serif';
    const lines=[];
    let line='';
    for(const char of message){
      if(line&&ctx.measureText(line+char).width>width){lines.push(line.trimEnd());line='';}
      if(line||char.trim())line+=char;
    }
    if(line)lines.push(line);
    const leading=Math.ceil(size*1.36);
    if(lines.length*leading>height&&size>19)continue;
    lines.forEach((text,i)=>ctx.fillText(text,x,top+i*leading,width));
    break;
  }
  ctx.restore();
}
function downloadFile(blob,filename){
  const url=URL.createObjectURL(blob),a=node('a');
  a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}

$('saveCard').addEventListener('click',async()=>{
  if(!activeReading||savingCard)return;
  savingCard=true;
  const reading=activeReading;
  try{
    const cardWords = [reading.role,reading.title,reading.summary,reading.era,reading.place,'전생록 錄'].join(' ');
    await Promise.all([document.fonts.load('700 36px LocalMyeongjo',cardWords),document.fonts.load('700 30px LocalSuit','당신의 전생 직업 시대 무대')]);
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1280;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#29483f';ctx.fillRect(0,0,1080,1280);
    ctx.fillStyle='#f3ebd9';ctx.fillRect(27,27,1026,1226);
    const art=new Image();art.src=eraImage(reading.period);await art.decode();
    const artHeight=280;
    const scale=Math.max(1026/art.naturalWidth,artHeight/art.naturalHeight);
    const cropWidth=1026/scale,cropHeight=artHeight/scale;
    ctx.drawImage(art,(art.naturalWidth-cropWidth)/2,(art.naturalHeight-cropHeight)/2,cropWidth,cropHeight,27,27,1026,artHeight);
    ctx.fillStyle='#294439';ctx.font='700 37px LocalMyeongjo,serif';ctx.fillText('전생록',74,108);
    ctx.fillStyle='#924334';ctx.fillRect(935,65,61,61);ctx.fillStyle='#fff0d6';ctx.font='700 33px LocalMyeongjo,serif';ctx.fillText('錄',948,109);
    ctx.strokeStyle='#ac9266';ctx.lineWidth=2;ctx.strokeRect(39,39,1002,1202);
    ctx.fillStyle='#84402c';ctx.font='700 30px LocalSuit,sans-serif';ctx.fillText('당신의 전생 직업',76,375);
    cardText(ctx,reading.role,70,414,935,204,82,'#203d33');
    ctx.fillStyle='#aa946f';ctx.fillRect(76,645,928,2);
    cardText(ctx,reading.title,76,687,922,111,43,'#503828');
    cardText(ctx,reading.summary,76,819,922,162,32,'#4b493e');
    ctx.fillStyle='#29483f';ctx.fillRect(42,1001,996,238);
    const facts=[['시대',reading.era],['무대',reading.place]];
    facts.forEach(([label,value],i)=>{
      const yy=1076+i*86;ctx.fillStyle='#d9c399';ctx.font='26px LocalSuit,sans-serif';ctx.fillText(label,78,yy);
      cardText(ctx,value,183,yy-32,800,68,36,'#f9f2df');
    });
    const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(),'image/png'));
    downloadFile(blob,'전생록-결과카드.png');
    $('resultMessage').textContent='결과 카드를 이미지로 저장했습니다.';
  }catch{$('resultMessage').textContent='이미지를 저장하지 못했습니다. 다시 시도해주세요.';}
  finally{savingCard=false;}
});

$('saveRecord').addEventListener('click',async()=>{
  if(!activeReading || $('saveRecord').disabled)return;
  const reading=activeReading;
  $('saveRecord').disabled=true;
  $('resultMessage').textContent='전체 기록을 이미지로 만들고 있어요.';
  try{
    const blob=await recordImage(reading,{pick:activePick,observations:archivedObservations});
    const title=reading.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g,' ').trim().slice(0,72);
    downloadFile(blob,'전생록-'+(title || '전체 기록')+'-전체.png');
    $('resultMessage').textContent='이야기와 풀이 근거를 PNG 이미지 한 장에 담았어요.';
  }catch{$('resultMessage').textContent='전체 기록 이미지를 저장하지 못했어요. 다시 시도해주세요.';}
  finally{$('saveRecord').disabled=false;}
});

function prepareLink(){
  const challenge = !sharedView && ['choiceMade','choiceOther'].includes(activePick);
  $('shareRecord').lastChild.textContent=challenge?'친구에게 내 선택 맞히기':'공유하기';
  $('shareHint').textContent=challenge?'친구가 내 선택을 맞혀볼 수 있어요. 두 결말과 풀이도 함께 공유돼요.':'공유 링크에는 전체 결말과 풀이가 담겨요.';
  currentLink=sharedView ? Promise.resolve(location.href) :
    fullRecordLink(activeReading,activePick,archivedObservations,activeExample).catch(()=>null);
}

$('shareRecord').addEventListener('click',async()=>{
  if(!activeReading)return;
  const url=await currentLink;
  if(!url){$('resultMessage').textContent='링크를 만들지 못했어요. 전체 기록 이미지를 저장해 보낼 수 있어요.';return;}
  const data={title:activeReading.title+' · 전생록',url};
  if(typeof navigator.share==='function' && (!navigator.canShare || navigator.canShare(data))){
    try{await navigator.share(data);return;}
    catch(error){if(error.name==='AbortError')return;}
  }
  try{
    await navigator.clipboard.writeText(url);
    $('resultMessage').textContent='전체 기록 링크를 복사했어요. 원하는 대화방에 붙여 넣으세요.';
  }catch{
    const field=$('manualCopy');field.value=url;field.hidden=false;field.focus();field.select();
    $('resultMessage').textContent='아래 링크를 복사해서 보내세요.';
  }
});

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
