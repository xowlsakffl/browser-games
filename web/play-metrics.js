// A fixed vocabulary only. No answers, hash, page title, request identifiers or invitation links.
const allowed=new Set(["survey_start","survey_half","survey_complete","generate_request","generate_success","generate_error","share","share_copy","card_download","record_download","shared_open","duo_create","duo_join","duo_result","job_start","job_complete","match_start","match_complete"]);
const official=location.origin==='https://jeonsaengrok.com';
const measurementId='G-70DMPB7VGK';
const pref='jr.statistics.v1';
let privacy='';
try{privacy=localStorage.getItem(pref)||'';}catch{}
const restricted=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
const path=location.pathname;
const safePath=/^\/(?:index\.html|friend\.html|result\.html|past-life(?:-job|-match)?\.html|loyalty\.html|loading\.html|privacy\.html|records\.html|stories\/[a-z0-9-]+\.html)?$/.test(path)?path:'/';
const page={page_location:location.origin+safePath,page_title:'전생록 '+safePath,page_referrer:''};
try{if(document.referrer)page.page_referrer=new URL(document.referrer).origin+'/';}catch{}
const enabled=official&&!restricted&&privacy!=='off';
let ga;
if(privacy==='on')startGA();
function startGA(){
  if(!enabled||ga||!/^G-[A-Z0-9]+$/.test(measurementId))return;
  window.dataLayer=window.dataLayer||[];
  ga=function(){window.dataLayer.push(arguments);};
  ga('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
  ga('js',new Date());
  ga('config',measurementId,{...page,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:7776000});
  ga('event','page_view',{...page,send_to:measurementId});
  const tag=document.createElement('script');tag.async=true;tag.referrerPolicy='no-referrer';
  tag.src='https://www.googletagmanager.com/gtag/js?id='+measurementId;
  document.head.append(tag);
}
window.jrMeasure=function(name){
  if(!enabled||!allowed.has(name))return;
  // A same-origin, bodyless request is counted in existing Cloudflare HTTP statistics.
  // No individual event record is written to D1. Analytics failures never block play.
  try{fetch('/api/measure/'+name,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,cache:'no-store'}).catch(()=>{});}catch{}
  try{ga?.('event',name,{...page,send_to:measurementId});}catch{}
};
function preferences(){
  const p=document.getElementById('measurePrefs');if(!p)return;
  const ready=Boolean(measurementId);
  p.textContent=restricted?'브라우저에서 추적을 거부하여 행동 통계가 꺼져 있습니다.':(privacy==='off'?'행동 통계 꺼짐':(ready&&privacy==='on'?'사이트 통계와 Google 애널리틱스 켜짐':'사이트 자체 행동 집계만 켜짐'));
  if(restricted)return;
  const options=[['off','행동 통계 끄기'],['local','사이트 집계만 허용']];
  if(ready)options.push(['on','Google 애널리틱스도 허용']);
  for(const [value,label] of options){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:9px 12px;margin:6px 6px 0 0;border:1px solid #726345;border-radius:5px;color:#283f34;background:#fffdf6;cursor:pointer';
    b.onclick=()=>{try{localStorage.setItem(pref,value);location.reload();}catch{p.textContent='이 브라우저에서 설정을 저장할 수 없습니다.';}};
    p.parentElement.append(b);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',preferences,{once:true});else preferences();
// Keep the game usable without analytics. No tag is installed before a positive choice.
if(official&&!privacy&&!restricted&&measurementId&&['/','/past-life-job.html','/past-life-match.html','/loyalty.html'].includes(path)){
  const mount=document.querySelector('.hero')||document.querySelector('main');
  if(mount){
    const note=document.createElement('aside');note.className='wrap';note.setAttribute('aria-label','방문 통계 선택');
    note.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 14px;margin:12px auto;max-width:920px;font-size:14px;color:#4b4a40;background:#f1ecdf;border-radius:6px';
    const label=document.createElement('span');label.style.flex='1 1 280px';label.textContent='테스트 개선을 위해 Google 애널리틱스 통계 쿠키를 허용할까요?';
    const info=document.createElement('a');info.href='/privacy.html#statistics';info.textContent='자세히';info.style.textDecoration='underline';note.append(label,info);
    for(const [value,text] of [['local','거절'],['on','허용']]){
      const button=document.createElement('button');button.type='button';button.textContent=text;button.style.cssText='font:inherit;cursor:pointer;padding:9px 16px;border:1px solid #817153;border-radius:5px;background:#fffdf7;color:#233e36';
      button.onclick=()=>{try{localStorage.setItem(pref,value);}catch{}note.remove();if(value==='on')startGA();};note.append(button);
    }
    mount.after(note);
  }
}
