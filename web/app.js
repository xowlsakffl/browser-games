import './site.js';
import { shortRole } from './history.js';
import { questions, validAnswers } from './survey.js';
import { readSession, writeSession, readingVersion } from './reading-session.js';
import { listSavedReadings, removeSavedReading } from './saved-readings.js';

const $ = id => document.getElementById(id);
fetch('./api/availability',{cache:'no-store'}).then(r=>r.json()).then(data=>{
  if(data?.server===false)$('availability').hidden=false;
}).catch(()=>{});

const total=questions.length;
let answers, step;
let publicHome = false;
let leavingHome = false;

// Auto ads live for the lifetime of a document. Start a clean document before
// rendering any saved content or advancing beyond the public first question.
function enterReading() {
  if (leavingHome) return;
  leavingHome = true;
  if (location.hash !== '#reading') history.replaceState(history.state, '', '#reading');
  location.reload();
}
function startHomeAds() {
  if (location.origin !== 'https://jeonsaengrok.com' || !['', '#home', '#jeongokri'].includes(location.hash)) return;
  try {
    if (readSession() || listSavedReadings().length) return;
    // Refuse to start an ad-supported preview when the first choice cannot be saved.
    sessionStorage.setItem('jeonsaeng.storage-check', '1');
    sessionStorage.removeItem('jeonsaeng.storage-check');
  } catch { return; }
  publicHome = true;
  window.addEventListener('hashchange', () => {
    if (publicHome && location.hash === '#reading') enterReading();
  });
  import('./public-ads.js').catch(() => { publicHome = false; });
}
function restore(){
  const draft=readSession()?.draft;
  answers=questions.map(({options},i)=>Number.isInteger(draft?.answers?.[i]) && options[draft.answers[i]] ? draft.answers[i] : null);
  const firstBlank=answers.indexOf(null);
  const limit=firstBlank===-1 ? total : firstBlank;
  step=Number.isInteger(draft?.step) ? Math.max(0,Math.min(draft.step,limit)) : 0;
  render();
}
function saveDraft(){
  const previous=readSession();
  writeSession({...previous,stage:'draft',draft:{answers:[...answers],step}});
}
function render(focus=false){
  const done=step===total;
  const remaining=answers.filter(i=>i===null).length;
  $('surveyCount').textContent=Math.min(step+1,total)+' / '+total;
  $('remaining').textContent='남은 질문 '+remaining+'개';
  $('surveyMeter').max=total;
  $('surveyMeter').value=total-remaining;
  $('questionTitle').textContent=done ? '아홉 번의 선택이 모였습니다.' : questions[step].title;
  $('answers').replaceChildren();
  $('previous').hidden=step===0;
  $('generate').hidden=!done;
  $('formNotice').textContent=done ? '선택한 답으로 AI가 한국사 단편 한 편을 씁니다. 새 집필은 하루 최대 2회예요.' : '';
  if(!done)for(const [i,label] of questions[step].options.entries()){
    const button=document.createElement('button');
    button.type='button';
    const art=document.createElement('img');
    art.alt=label;
    // 선택지의 그림과 같은 문구가 두 번 읽히지 않도록 버튼 이름을 명시한다.
    button.setAttribute('aria-label',label);
    art.width=art.height=240;
    art.decoding='async';
    art.addEventListener('error',()=>art.remove(),{once:true});
    art.src='./assets/choices/q'+(step+1)+'-'+(i+1)+'.webp';
    const caption=document.createElement('span');
    caption.textContent=label;
    button.append(art,caption);
    button.setAttribute('aria-pressed',String(answers[step]===i));
    button.addEventListener('click',event=>{
      if(event.detail>1 || leavingHome)return;
      const fresh=answers[step]===null;
      answers[step]=i; step++;
      try { saveDraft(); } catch {
        if (publicHome) {
          answers[--step]=null;
          $('formNotice').textContent='답을 저장할 수 없어요. 브라우저의 사이트 데이터 설정을 확인해주세요.';
          return;
        }
      }
      if(fresh){
        if(step===1)window.jrMeasure?.('survey_start');
        if(step===5)window.jrMeasure?.('survey_half');
        if(step===total)window.jrMeasure?.('survey_complete');
      }
      if (publicHome) { enterReading(); return; }
      render(true);
    });
    $('answers').append(button);
  }
  if(focus)$('questionTitle').focus({preventScroll:true});
}
$('previous').addEventListener('click',()=>{
  if(step>0){step--;try{saveDraft();}catch{} render(true);}
});
$('surveyForm').addEventListener('submit',event=>{
  event.preventDefault();
  if(step!==total || !validAnswers(answers))return;
  try{
    const previous=readSession();
    const draft={answers:[...answers],step};
    if(previous?.reading?.choiceMade && JSON.stringify(previous.answers)===JSON.stringify(answers)){
      writeSession({...previous,stage:'done',draft:{}});
      location.assign('./result.html');
    }else{
      writeSession({version:readingVersion,draft,answers:[...answers],stage:'ready'});
      location.assign('./loading.html');
    }
  }catch{$('formNotice').textContent='이 탭에 답을 보관할 수 없어요. 브라우저의 사이트 데이터 설정을 확인해주세요.';}
});
restore();
const savedDate = new Intl.DateTimeFormat('ko-KR',{year:'numeric',month:'long',day:'numeric'});
function renderSavedList() {
  const list = $('savedList'), notice = $('savedNotice');
  list.replaceChildren();
  list.hidden = true;
  try {
    const records = listSavedReadings();
    if (publicHome && records.length) { location.reload(); return; }
    notice.textContent = records.length ? '이 브라우저에서 펼친 기록이에요.' : '아직 펼친 전생이 없어요. 첫 풀이를 마치면 여기에 보관돼요.';
    list.hidden = !records.length;
    for (const {id,created,reading} of records) {
      const row = document.createElement('li'), link = document.createElement('a'), remove = document.createElement('button');
      link.href = './result.html#saved/'+id;
      const title = document.createElement('strong'), info = document.createElement('span'), date = document.createElement('time');
      title.textContent = reading.title;
      info.textContent = [reading.era,shortRole(reading.role,reading.place)].filter(Boolean).join(' · ');
      date.dateTime = new Date(created).toISOString();
      date.textContent = savedDate.format(created);
      link.append(title,info,date);
      remove.type = 'button';
      remove.textContent = '삭제';
      remove.setAttribute('aria-label',reading.title+' 삭제');
      remove.addEventListener('click',()=>{
        if (!window.confirm('‘'+reading.title+'’을 이 기기의 내 전생 목록에서 삭제할까요?')) return;
        try { removeSavedReading(id); renderSavedList(); $('pastLivesHeading').focus(); }
        catch { notice.textContent='기록을 삭제하지 못했어요. 브라우저의 저장 공간 설정을 확인해주세요.'; }
      });
      row.append(link,remove);
      list.append(row);
    }
  } catch { notice.textContent = '이 브라우저의 저장 공간에 접근할 수 없어요.'; }
}
renderSavedList();
window.addEventListener('storage',renderSavedList);
if (location.hash === '#example') location.replace('./result.html#example');
else if (location.hash === '#result') location.replace('./result.html');
else if (location.hash === '#loading') location.replace('./loading.html');
else startHomeAds();
window.addEventListener('pageshow',event=>{
  if (!event.persisted) return;
  if (publicHome && (readSession() || location.hash === '#reading')) { location.reload(); return; }
  renderSavedList();
  restore();
});
