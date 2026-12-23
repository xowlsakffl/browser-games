import { hasChoices, readQuiz } from './result-export.js';

const $=id=>document.getElementById(id);
function openCard(){
  const card=readQuiz(location.hash);
  $('friendCard').hidden=!card;
  $('missingCard').hidden=Boolean(card);
  $('friendChoices').replaceChildren();
  $('friendAnswer').textContent='';
  if(!card){document.title='친구의 전생 인물첩 · 전생록';return;}
  document.title=card.role+' · 친구의 전생 인물첩';
  const period=['early','ancient','joseon','modern','recent'].includes(card.period)?card.period:null;
  $('friendArt').src=period?'./assets/era-'+period+'.jpg':'./assets/landscape.jpg';
  $('friendEra').textContent=[card.era,card.place].filter(Boolean).join(' · ');
  $('friendRole').textContent=card.role;
  $('friendTitle').textContent=card.title;
  $('friendSummary').textContent=card.summary;
  $('friendQuiz').hidden=!hasChoices(card);
  if(!hasChoices(card))return;
  const options=[card.choiceMade,card.choiceOther];
  if(Math.random()<0.5)options.reverse();
  for(const choice of options){
    const button=document.createElement('button');
    button.type='button';button.textContent=choice;
    button.addEventListener('click',()=>{
      for(const b of $('friendChoices').children){
        b.disabled=true;
        b.classList.toggle('correct-choice',b.textContent===card.choiceMade);
      }
      $('friendAnswer').textContent=(choice===card.choiceMade?'맞혔어요!':'전생의 선택은 달랐어요.')+' 그날 고른 쪽은 “'+card.choiceMade+'”입니다.';
    });
    $('friendChoices').append(button);
  }
}
import { character, validCharacter, quickCharacter } from './history.js';
import { questions, landscapes } from './survey.js';
import { listSavedReadings } from './saved-readings.js';
import { relationship } from './pair.js';

const root=$('duo');
let timer, revision=0;
function el(tag,text,cls){
  const e=document.createElement(tag);
  if(text)e.textContent=text;
  if(cls)e.className=cls;
  return e;
}
function button(text,fn,cls=''){
  const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;
}
function screen(kicker,title,desc){
  root.replaceChildren();
  const head=el('header');
  head.append(el('span',kicker),el('h1',title));
  root.append(head);
  const body=el('div',null,'duo-body');root.append(body);
  if(desc)body.append(el('p',desc,'duo-lead'));
  document.title=title+' · 전생록';
  window.scrollTo(0,0);
  const h=head.querySelector('h1');h.id='duoTitle';h.tabIndex=-1;h.focus({preventScroll:true});
  return body;
}
async function post(action,key,player,pick){
  const r=await fetch('./api/duel',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({action,key,player,pick})});
  const data=await r.json();
  if(!r.ok)throw Error(data.error);
  return data;
}
function send(body,href,caption){
  const status=el('p',null,'duo-note');status.setAttribute('role','status');
  const manual=el('input');manual.value=href;manual.readOnly=true;manual.hidden=true;manual.setAttribute('aria-label','친구에게 보낼 주소');
  const copy=async()=>{
    try{await navigator.clipboard.writeText(href);window.jrMeasure?.('share_copy');status.textContent='링크를 복사했어요. 붙여넣기가 안 되면 주소 직접 보기를 누르세요.';}
    catch{manual.hidden=false;manual.focus();manual.select();status.textContent='위 주소를 길게 눌러 복사하세요.';}
  };
  const share=button(caption,async()=>{
    if(navigator.share){
      try{await navigator.share({title:'전생록 · 친구 의리 테스트',text:caption.includes('판결')?'둘 중 누가 먼저 이름을 댔을까? 우리 둘의 판결문을 확인해 봐.':'나는 벌써 답했어. 내 이름을 대면 너만 풀려난대. 넌 어떻게 할래?',url:href});window.jrMeasure?.('share');return;}
      catch(e){if(e.name==='AbortError')return;}
    }
    await copy();
  },'duo-cta');
  const show=button('주소 직접 보기',()=>{
    manual.hidden=!manual.hidden;
    show.textContent=manual.hidden?'주소 직접 보기':'주소 접기';
    if(!manual.hidden){manual.focus();manual.select();}
  },'duo-text');
  manual.onclick=()=>manual.select();
  const links=el('div',null,'duo-tools');links.append(button('링크 복사',copy,'duo-text'),show);
  body.append(share,links,manual,status);
}
const titles={early:'선사 시대',ancient:'고대·고려',joseon:'조선',modern:'개항기·일제강점기',recent:'광복 이후'};
function seats(pair,body){
  const row=el('div',null,'duo-seats');
  pair.forEach(({role,period,pick},i)=>{
    const seat=el('div');seat.append(el('small',i?'초대받은 친구':'초대한 사람'),el('strong',role),el('span',titles[period]),el('b',pick?'친구 이름을 댔다':'끝까지 입을 다물었다',pick?'traitor':''));row.append(seat);
  });
  body.append(row);
}
function resolveRoom(data,guestKey){
  clearTimeout(timer);
  window.jrMeasure?.('duo_result');
  const result=relationship(data.pair);
  const body=screen('의리 테스트  /  두 사람의 진술',result.ruling);
  seats(data.pair,body);
  body.append(el('p',result.reason,'duo-lead'),el('hr'));
  const panel=el('article',null,'duo-story');
  panel.append(el('small','둘만의 또 한 번의 전생  ·  '+result.era),el('h2',result.title),el('p',result.story),el('strong',result.punch));
  body.append(panel);
  const scroll=el('details');scroll.append(el('summary','전생 성향 일치도 '+result.score+'%  ·  판결문 열기'));
  data.pair.forEach((p,i)=>scroll.append(el('p',(i?'초대받은 친구':'초대한 사람')+' · '+p.role+'  /  '+result.comments[i])));
  scroll.append(el('small','배짱·물욕·처세·의리 네 능력치의 차이로 계산한 놀이 점수입니다.'));
  body.append(scroll);
  send(body,roomLink(guestKey),'우리 둘의 판결 공유하기');
  body.append(button('다른 친구와 새로 하기',()=>{location.hash='start';},'duo-again'),el('small','주소를 아는 사람은 초대 후 24시간 동안 두 선택과 결과를 볼 수 있어요.'));
}
function roomLink(key){return location.origin+location.pathname+'#duo/'+key;}
function waitForFriend(data,key,version){
  if(data.ready)return resolveRoom(data,data.invite);
  const body=screen('첫 번째 진술 봉인 완료','친구도 입을 다물까?','한 친구에게 초대 링크를 보내세요. 주소창 대신 아래 초대 링크를 쓰세요. 먼저 답한 한 명과의 인연만 열립니다.');
  send(body,roomLink(data.invite),'친구에게 의리 테스트 보내기');
  const status=el('p','친구의 진술을 기다리는 중…','duo-wait');status.setAttribute('role','status');
  body.append(status,el('small','처음 5분간 자동으로 확인해요. 이후에는 아래 버튼을 누르거나 24시간 안에 초대 링크를 다시 여세요.'));
  let count=0,checking=false;
  const refresh=async()=>{
    if(checking||version!==revision)return;
    clearTimeout(timer);checking=true;
    try{
      const fresh=await post('host',key);
      if(version!==revision)return;
      if(fresh.ready)return resolveRoom(fresh,fresh.invite);
      status.textContent='아직 친구가 답하지 않았어요.';
      if(++count<34)timer=setTimeout(refresh,count<10?3800:11000);
      else status.textContent='자동 확인이 끝났어요. 아래 버튼으로 다시 확인하세요.';
    }catch(e){status.textContent=e.message||'연결을 확인해 주세요.';}
    finally{checking=false;}
  };
  body.append(button('지금 결과 확인',refresh,'duo-again'));
  timer=setTimeout(refresh,3500);
}
function trial(player,guestKey,version){
  const body=screen('조선  /  관아의 취조실','친구 이름을 불겠는가?','둘이 관아의 쌀을 훔치다 붙잡혔다. “친구가 시켰다고 하면 너만 풀어 주마.” 옆방의 친구에게도 같은 제안이 갔다.');
  body.append(el('p','내 인물  ·  '+titles[player.period]+' '+player.role,'duo-label'));
  const choices=el('div',null,'scene-choices'),status=el('p',null,'duo-note');status.setAttribute('role','status');
  const key=guestKey||crypto.randomUUID();
  let locked=false;
  async function choose(pick){
    if(locked)return;
    locked=true;for(const b of choices.children)b.disabled=true;
    status.textContent='진술을 봉인하고 있습니다…';
    try{
      const data=await post(guestKey?'join':'create',key,player,pick);
      window.jrMeasure?.(guestKey?'duo_join':'duo_create');
      if(version!==revision)return;
      if(guestKey)return resolveRoom(data,key);
      history.replaceState(null,'','#host/'+key);
      waitForFriend(data,key,version);
    }catch(e){
      status.textContent=e.message+' 같은 선택으로 다시 시도하세요.';
      locked=false;choices.children[pick].disabled=false;
    }
  }
  choices.append(button('끝까지 입을 다문다',()=>choose(0)),button('친구의 이름을 댄다',()=>choose(1)));
  body.append(choices,status,el('small','선택은 한 번뿐입니다. 둘 다 답해야 공개돼요. 전생 직업·시대·능력치·조합 번호와 진술만 서버에 남아요. 초대는 24시간 후 닫힙니다.'));
  const info=el('a','보관 안내','duo-text');info.href='./privacy.html';info.target='_blank';info.rel='noopener';body.append(info);
}
function quickQuiz(guestKey,version,answers=[]){
  const step=answers.length;
  if(step===questions.length)return trial(quickCharacter(answers,landscapes[answers[0]]),guestKey,version);
  const q=questions[step];
  const body=screen('인연 전용 간편 테스트  /  '+(step+1)+' · '+questions.length+'   남은 질문 '+(questions.length-step)+'개',q.title);
  const grid=el('div');grid.id='answers';
  q.options.forEach((label,i)=>{
    const b=button('',e=>{if(e.detail<2)quickQuiz(guestKey,version,[...answers,i]);});
    const img=el('img');img.src='./assets/choices/q'+(step+1)+'-'+(i+1)+'.webp';img.width=img.height=240;img.alt='';
    b.append(img,el('span',label));grid.append(b);
  });
  body.append(grid,button('이전으로',()=>step?quickQuiz(guestKey,version,answers.slice(0,-1)):lobby(guestKey,version),'duo-text'));
}
function lobby(guestKey,version){
  const body=screen(guestKey?'친구의 진술이 도착했습니다':'전생 인연첩  /  두 사람','우린 전생에 무슨 사이였을까?',guestKey?'친구의 답은 봉인됐어요. 내 인물을 정하고 취조실에 들어가면 둘의 인연과 의리 판결을 볼 수 있어요.':'내 인물을 정하고 먼저 진술한 뒤 친구를 초대하세요.');
  let records=[];try{records=listSavedReadings().map(({reading})=>({player:character(reading),title:reading.title})).filter(r=>validCharacter(r.player));}catch{}
  if(records.length){
    body.append(el('small','이 기기의 전생 기록으로 바로 참여'));
    const options=el('div',null,'duo-list');
    const more=el('details');
    more.append(el('summary','이전 기록 '+(records.length-4)+'개 더 보기'));
    records.forEach(({player,title},i)=>{
      const entry=button(titles[player.period]+' · '+player.role+'  〉',()=>trial(player,guestKey,version));
      entry.append(el('small',title));
      (i<4?options:more).append(entry);
    });
    body.append(options);
    if(records.length>4)body.append(more);
  }
  body.append(button('9문항으로 새 인물 뽑기',()=>quickQuiz(guestKey,version),'duo-cta'),el('small','간편 테스트는 AI 집필 횟수를 쓰지 않아요. 개인 단편은 홈에서 따로 볼 수 있어요.'));
}
async function route(){
  clearTimeout(timer);const version=++revision;
  const hash=location.hash;
  root.hidden=hash.startsWith('#v1.');
  if(root.hidden)return openCard();
  $('friendCard').hidden=$('missingCard').hidden=true;
  try{
    if(!hash||hash==='#start')return lobby(null,version);
    if(hash.startsWith('#start/')&&hash.length<600){
      const p=JSON.parse(decodeURIComponent(hash.slice(7)));
      if(validCharacter(p))return trial(p,null,version);
      return lobby(null,version);
    }
    const parts=/^#(host|duo)\/([a-f0-9-]{36})$/.exec(hash);
    if(!parts)throw Error('초대 주소가 잘렸어요.');
    const [,seat,key]=parts;
    screen('전생 인연첩','봉인 확인 중…');
    const data=await post(seat==='host'?'host':'guest',key);
    if(version!==revision)return;
    if(seat==='host')return waitForFriend(data,key,version);
    if(data.ready)return resolveRoom(data,key);
    lobby(key,version);
  }catch(e){
    const body=screen('전생 인연첩','초대를 열 수 없어요',e.message);
    body.append(button('다시 확인',route,'duo-again'),button('새 초대 만들기',()=>{location.hash='start';},'duo-cta'));
  }
}
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted)route();});
route();
