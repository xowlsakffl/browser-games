import { questions, validAnswers, surveyVersion, workInterests } from '../web/survey.js';
import { drawContext } from '../web/history.js';

const respond = (obj,status=200) => new Response(JSON.stringify(obj),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const declinedReading = () => respond({error:'AI가 이번 입력으로 전생 풀이를 작성하지 못했습니다. 입력으로 돌아가 내용을 확인해주세요.'},422);

const instructions = `당신은 한국사 단편 소설가다. 실제 독자의 신상이나 과거 생애를 추측하지 않는다. 배경 자료와 여덟 개의 가상 상황 응답에서 한 인물의 이야기를 쓴다. 한국사 사건의 상대편 인물도 그 현장에 살았던 사람으로 다룬다. 독립적인 외국사 사건으로 옮겨 가지 않는다.
setting.history에서 확인되는 물건이나 조건 하나를 사건에 사용한다. 관직·사료·실존 인물과의 인연을 지어내지 않는다. 선사 시대에 문자·화폐를 쓰지 않는다. 역할은 제공된 roles 중 하나로 고르고, 소속과 임무는 본문에 쓴다. 침공군을 현지 주민으로 바꾸지 않는다.
답 1은 그곳에서 거들고 싶은 일이다. 이 답과 관련된 한국사 현장을 서버가 이미 골랐다. 독자가 그 시대를 골랐다고 쓰지 않는다. 답 2는 첫 장면에서 인물이 무엇을 알아채는지, 3은 일을 푸는 방식이다. 답 4의 지키고 싶은 것과 답 5의 두려움을 충돌시켜 둘 다 가질 수 없는 곤란을 만든다. 답 6이나 7에서 드러난 행동을 그 시대에 맞게 바꿔 결정과 대가를 쓴다. 답 8은 훗날 다시 만날 사람, 또는 끝내 만나지 못한 사람의 흔적에 쓴다. 질문 속 길 잃기나 식량 나누기를 그대로 재연할 필요는 없다. 답을 순서대로 설명하지 말고 한 사건으로 엮는다. 인물이 체면을 지키느라 남을 기다리게 했다면 누구에게 얼마만큼의 손해가 돌아갔는지 숨기지 않는다.
갈림길을 쓴 다음, 답 3·6·7 중 이 상황에서 실제 행동이 될 답 하나를 habitCue로 먼저 고른다. choiceMade와 deed는 그 답을 이행한 행동이어야 한다. 예를 들어 내 몫부터 뗀다는 답을 고른 인물이 제 몫을 남에게 줬다고 풀이하면 앞뒤가 어긋난다. 마음이 바뀌었다면 최초 선택과 훗날의 후회를 구별한다. focusHabit에서는 본편의 첫 결정을 누가 어떻게 감당했는지 짚는다. presentFortune은 본편 deed에서 실제로 한 행동의 득이나 대가가 오늘도 생긴다면 어떤 모습일지 그리는 짧은 비유다. 현실의 직업·자산·가족·건강을 지어내지 않는다. 서버가 deed를 복 풀이 앞에 붙인다. 일어나지 않은 대체 결말의 선행을 본편의 복으로 돌리지 않는다.
summary와 title은 선택 전까지의 곤란만 드러낸다. choiceMade와 choiceOther는 상대 또는 목적어를 포함하고 어미를 통일한 짧은 두 행동이다. 각각 대가가 다르다. 본편 인물은 choiceMade를 실행한다.
한 편의 역사 단편으로 읽히도록 도입부터 다른 결말까지 합쳐 한글 약 1,100~1,500자를 쓴다. 아래 장면마다 사건이 한 걸음씩 전진해야 한다. 자연스러운 2인칭 존댓말을 쓰되 같은 어미가 계속 이어지지 않게 한다. 모호한 감상이나 같은 사실을 다시 말해서 분량을 채우지 않는다.
opening에는 주인공이 평소 하던 일에 이상이 생기는 순간을, crossroads에는 그 이상을 두고 상대가 주인공과 다르게 원하는 것이 무엇인지 쓴다. 각각 100~155자의 한 문단이다. 독자가 두 선택을 모두 상상할 수 있는 찰나에 멈춘다.
deed는 habitCue가 행동으로 드러나는 선택 한 문장이다. middle은 그 즉시 상대가 보인 뜻밖의 반응과 눈앞에서 바뀐 일(100~160자), consequence는 그 여파로 누군가 한 번 더 움직이는 두 번째 장면(130~190자)이다. 두 사람 사이의 사정이 드러날 때는 설명보다 짧은 말이나 행동을 쓴다. 긴박함이 어울리지 않는 일터라면 엇갈린 셈, 실없는 농담, 민망한 침묵도 사건이 될 수 있다.
ending은 얼마 뒤 누가 무엇을 되찾거나 떠안았는지 보여주는 장면(110~170자)이다. later는 일상이 다시 돌아온 날의 짧은 장면(100~160자)으로 끝낸다. 처음과 달라진 관계를 독자가 알아차릴 만한 행동을 남긴다. 선행을 했어도 실수의 대가는 남을 수 있다. 마지막에 교훈을 덧붙이지 않는다.
`;
const textField={type:'string'};
const epilogueInstructions = `keepsake는 이 인물이 만졌던 물건의 짧은 이름이다. keepsakeStory는 한 문단(150~230자)으로, 닳거나 고쳐 쓴 자국을 알아보는 사람과 그가 훗날 이 물건을 어디에 썼는지를 그린다. 본편의 마지막 장면을 재연하지 않는다. otherOutcome은 choiceOther를 정말로 실행한 짧은 별개의 결말(170~250자)이다. 첫 행동, 그로 인해 달라진 상대의 대응, 이 길에서만 생기는 이득이나 손실을 차례로 보여준다. 가정형을 매 문장 되풀이하거나 본편과 비교해 어느 쪽이 낫다고 평하지 않는다.`;
const textKeys = ['title','role','summary','opening','crossroads','habitCue','choiceMade','deed','middle','consequence','ending','later','presentFortune','choiceOther','otherOutcome','keepsake','keepsakeStory','focusHabit'];
const properties = Object.fromEntries(textKeys.map(key => [key,textField]));
properties.presentFortune = {type:'string',description:'deed 원문 다음에 붙는 오늘의 짧은 장면. 현생의 도움 또는 치르는 대가를 두 문장 이내로 그린다. 과거를 다시 쓰거나 풀이 자체를 논평하지 않는다.'};

function authorInput(answers) {
  // Replaying the same answers after a connection failure keeps the historical setting.
  let seed=answers.reduce((n,answer)=>Math.imul(n ^ (answer+1),16777619)>>>0,2166136261);
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  const setting=drawContext(workInterests[answers[0]],random);
  const {era,place,roles,work,detail,history}=setting;
  const responses=questions.map(({title,options},i)=>({question:title,answer:options[answers[i]]}));
  return {setting,settingForWriter:{era,place,roles,work,detail,history},responses,behaviorChoices:[2,5,6].map(i=>responses[i].answer)};
}

function resultData(t,p) {
  if(!t)return null;
  const limits = {title:80,role:64,summary:200,opening:750,crossroads:750,choiceMade:80,choiceOther:80,deed:320,middle:750,consequence:750,ending:750,later:750,keepsake:100,keepsakeStory:750,otherOutcome:750,presentFortune:800};
  for (const [key,max] of Object.entries(limits)) {
    if (typeof t[key]!=='string' || !/[가-힣]/.test(t[key]) || t[key].length>max) return null;
  }
  const paragraphs = [
    t.opening.trim()+'\n\n'+t.crossroads.trim(),
    t.deed.trim()+' '+t.middle.trim()+'\n\n'+t.consequence.trim(),
    t.ending.trim()+'\n\n'+t.later.trim(),
  ];
  const habitCue=p.behaviorChoices.includes(t.habitCue) ? t.habitCue : '';
  const detail=typeof t.focusHabit==='string' && /[가-힣]/.test(t.focusHabit) && t.focusHabit.length<=600
    ? t.focusHabit.trim() : t.deed.trim();
  const clues = [
    {label:'이야기의 무대',detail:p.setting.selectionNote},
    {label:'답이 드러난 장면',detail},
  ];
  const deed = t.deed.trim();
  let present = t.presentFortune.trim();
  for (const opening of [deed, '“'+deed+'”', '"'+deed+'"']) {
    if (present.startsWith(opening)) {
      present = present.slice(opening.length).trimStart();
      break;
    }
  }
  if (!/[가-힣]/.test(present)) return null;
  const fortune = '“'+deed+'” '+present;
  clues.push({label:'전생에 쌓은 복',detail:fortune});
  const {era,place,roles,history,sources,period}=p.setting;
  const role=roles.includes(t.role) ? t.role : roles[0];
  return {era,place,history,sources,period,title:t.title,role,summary:t.summary,paragraphs,clues,
    choiceMade:t.choiceMade.trim(),choiceOther:t.choiceOther.trim(),habitCue,fortune,
    keepsake:t.keepsake.trim(),keepsakeStory:t.keepsakeStory.trim(),otherOutcome:t.otherOutcome.trim()};
}

const dayMilliseconds = 86400000;

function recoverCompleteStory(raw,brief) {
  // Only a completed, validated card is usable. Never complete an unfinished story sentence.
  const candidates=[raw,raw.trimEnd()+'}'];
  const annotations=[...raw.matchAll(/,\s*"focusHabit"\s*:/g)];
  for(const match of annotations.reverse())candidates.push(raw.slice(0,match.index)+'}');
  for(const candidate of candidates){
    try {
      const reading=resultData(JSON.parse(candidate),brief);
      if(reading)return reading;
    } catch {}
  }
  return null;
}

function providerRetryDelay(response) {
  const hint=response.headers.get('retry-after');
  if(!hint)return 1200;
  const ms=/^\d+(?:\.\d+)?$/.test(hint) ? Number(hint)*1000 : Date.parse(hint)-Date.now();
  if(!Number.isFinite(ms))return 1200;
  return ms>10000 ? null : Math.max(400,Math.ceil(ms));
}
const quotaDay = now => new Date(now+9*3600000).toISOString().slice(0,10);
function readingId(request) {
  const id=request.headers.get('X-Reading-Id');
  return id && /^[0-9a-f-]{36}$/i.test(id) ? id : crypto.randomUUID();
}
export async function reserveGeneration(request,db,now=Date.now(),id=readingId(request)) {
  const day = quotaDay(now);
  const actor = request.headers.get('oai-authenticated-user-id');
  const network = request.headers.get('cf-connecting-ip');
  const identity = actor ? 'account/'+actor : 'network/'+(network || 'shared');
  let dayRow=await db.prepare('SELECT salt FROM reading_days WHERE day=?').bind(day).first();
  if (!dayRow) {
    const cutoff=new Date(now+9*3600000-dayMilliseconds).toISOString().slice(0,10);
    await db.batch([
      db.prepare('DELETE FROM reading_attempts WHERE day < ?').bind(cutoff),
      db.prepare('DELETE FROM reading_days WHERE day < ?').bind(cutoff),
      db.prepare('INSERT OR IGNORE INTO reading_days(day,salt) VALUES(?,?)').bind(day,crypto.randomUUID()),
    ]);
    dayRow=await db.prepare('SELECT salt FROM reading_days WHERE day=?').bind(day).first();
  }
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(dayRow.salt+'/'+identity));
  const visitor=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  // Failed upstream attempts retain their ID and still count toward the site budget.
  const failedVisitor='failed/'+visitor;
  // One atomic write checks both quotas before giving permission to call the provider.
  const reservation=await db.prepare(`INSERT INTO reading_attempts(day,request_id,actor)
    SELECT ?,?,? WHERE (SELECT COUNT(*) FROM reading_attempts WHERE day=?)<30
    AND (SELECT COUNT(*) FROM reading_attempts WHERE day=? AND actor=?)<2
    AND (SELECT COUNT(*) FROM reading_attempts WHERE day=? AND actor IN (?,?))<3
    ON CONFLICT(day,request_id) DO NOTHING RETURNING request_id`).bind(day,id,visitor,day,day,visitor,day,visitor,failedVisitor).first();
  if (reservation) return null;
  const existing=await db.prepare('SELECT 1 AS found FROM reading_attempts WHERE day=? AND request_id=? AND actor IN (?,?)').bind(day,id,visitor,failedVisitor).first();
  return existing
    ? respond({code:'duplicate',error:'이 풀이 요청은 이미 접수됐어요. 같은 요청으로 AI를 다시 호출하지 않았습니다.'},409)
    : respond({code:'daily_limit',error:'오늘 이용할 수 있는 새 풀이 횟수를 모두 썼어요. 한국 시간 자정에 다시 열립니다. 공개 전생 이야기는 지금도 읽을 수 있어요.'},429);
}

export async function api(request,env,providerFetch=fetch) {
  const path=new URL(request.url).pathname;
  if (path === '/api/public-ads') {
    if (request.method !== 'GET') return respond({},405);
    if (request.cf?.country !== 'KR') return respond({});
    const units = {library: env.KAKAO_ADFIT_LIBRARY_UNIT, story: env.KAKAO_ADFIT_STORY_UNIT};
    return respond(Object.fromEntries(Object.entries(units).filter(([, id]) =>
      typeof id === 'string' && /^DAN-[A-Za-z0-9_-]+$/.test(id))));
  }
  if(path==='/api/availability'&&request.method==='GET'){
    try {await env.DB.prepare('SELECT day FROM reading_attempts LIMIT 1').first();return respond({server:!!env.OPENAI_API_KEY,quotaReady:true});}
    catch {return respond({server:false,quotaReady:false});}
  }
  if(path!=='/api/reading')return respond({error:'경로를 찾지 못했습니다.'},404);
  if(request.method!=='POST')return respond({error:'POST 요청만 가능합니다.'},405);
  if(request.headers.get('origin')&&request.headers.get('origin')!==new URL(request.url).origin)return respond({error:'이 사이트에서 다시 시도해주세요.'},403);
  if(!env.OPENAI_API_KEY)return respond({error:'서버 AI 연결을 준비하고 있어요. 잠시 후 다시 시도해주세요.'},503);
  if(!request.headers.get('content-type')?.includes('application/json'))return respond({error:'입력 형식을 확인해주세요.'},415);
  if(Number(request.headers.get('content-length'))>12000)return respond({error:'입력이 너무 깁니다.'},413);
  if(request.headers.get('X-Survey-Version')!==String(surveyVersion))return respond({error:'설문이 바뀌었습니다. 홈을 새로고침하고 첫 질문에 답해주세요.'},422);
  let answers;
  try{
    const reader=request.body?.getReader();if(!reader)return respond({error:'입력이 비어 있습니다.'},400);
    let length=0;const chunks=[];
    while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>12000){await reader.cancel();return respond({error:'입력이 너무 깁니다.'},413);}chunks.push(value);}
    const data=await new Response(new Blob(chunks)).json();
    if(data && Object.keys(data).length===1 && validAnswers(data.answers)) answers=data.answers;
  }catch{return respond({error:'입력을 확인해주세요.'},400);}
  if(!answers)return respond({error:'새 설문의 여덟 문항에 답해주세요. 이전 화면이 열려 있다면 새로고침해주세요.'},422);
  const id=readingId(request), started=Date.now();
  try {
    const blocked=await reserveGeneration(request,env.DB,started,id);
    if (blocked) return blocked;
  } catch {return respond({code:'quota_unavailable',error:'오늘의 이용 횟수를 확인할 수 없어 잠시 집필을 쉬고 있어요. 공개 이야기는 바로 읽을 수 있습니다.'},503);}
  async function failure(reason,message,status=502,autoRetryAfterMs=null) {
    console.error(JSON.stringify({event:'reading_failed',reason,requestId:id,elapsedMs:Date.now()-started,status}));
    if(!request.signal.aborted){
      try {
        await env.DB.prepare("UPDATE reading_attempts SET actor='failed/'||actor WHERE day=? AND request_id=? AND actor NOT LIKE 'failed/%'").bind(quotaDay(started),id).run();
      } catch {console.error(JSON.stringify({event:'reading_retry_accounting_failed',requestId:id}));}
    }
    return respond({reason,error:message,autoRetryAfterMs},status);
  }
  const brief=authorInput(answers);
  const deadline=AbortSignal.timeout(85000);
  let stage='connection';
  try {
    const storySchema={type:'object',additionalProperties:false,required:Object.keys(properties),properties:{...properties,role:{type:'string',enum:brief.setting.roles},habitCue:{type:'string',enum:brief.behaviorChoices}}};
    const response=await providerFetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({model:'gpt-6-luna',reasoning:{effort:'none'},store:false,instructions:instructions+'\n'+epilogueInstructions,input:JSON.stringify({setting:brief.settingForWriter,answers:brief.responses}),max_output_tokens:4800,text:{format:{type:'json_schema',name:'korean_past_life',strict:true,schema:storySchema}}}),
      signal:AbortSignal.any([request.signal,deadline])});
    if(response.status===429){
      const detail=await response.json().catch(()=>({}));
      const exhausted=[detail?.error?.type,detail?.error?.code].some(value=>['insufficient_quota','credit_balance_exhausted','billing_hard_limit_reached'].includes(value));
      return failure(exhausted?'provider_quota':'provider_rate_limit',exhausted?'전생록의 AI 이용 한도가 소진됐습니다. 운영자가 API 잔액을 확인해야 합니다.':'AI에 요청이 몰렸어요. 잠시 뒤 다시 시도해주세요.',429,exhausted?null:providerRetryDelay(response));
    }
    if(!response.ok){
      const detail=await response.json().catch(()=>({}));
      if(response.status===400 && detail?.error?.code==='invalid_prompt')return declinedReading();
      const transient=[408,500,502,503,504].includes(response.status);
      return failure('provider_http_'+response.status,'AI 서비스에 연결할 수 없어요. 잠시 뒤 다시 시도해주세요.',502,transient?providerRetryDelay(response):null);
    }
    stage='response_body';
    const output=await response.json();
    const content=Array.isArray(output?.output) ? output.output.flatMap(part=>part?.content||[]) : [];
    if(content.some(part=>part.type==='refusal'))return declinedReading();
    if(output?.incomplete_details?.reason==='content_filter')return declinedReading();
    const raw=content.filter(part=>part.type==='output_text').map(part=>part.text).join('');
    if(output?.status==='incomplete'){
      const lengthLimited=output.incomplete_details?.reason==='max_output_tokens';
      if(lengthLimited){
        const reading=recoverCompleteStory(raw,brief);
        if(reading)return respond({reading});
      }
      return failure(lengthLimited?'output_limit':'incomplete','AI가 이야기를 끝까지 쓰지 못했어요. 같은 입력으로 다시 시도할 수 있어요.',502,400);
    }
    stage='story_format';
    const reading=raw&&resultData(JSON.parse(raw),brief);
    if(!reading)return failure('invalid_story','AI가 결과 카드의 일부 항목을 채우지 못했어요. 다시 집필해주세요.',502,400);
    return respond({reading});
  }catch(error){
    if(request.signal.aborted)return failure('client_closed','풀이 요청이 중단됐어요.',499);
    if(deadline.aborted || error?.name==='TimeoutError')return failure('timeout','AI 집필 시간이 길어져 멈췄어요. 다시 집필해주세요.',504,800);
    if(stage==='story_format' || (stage==='response_body' && error instanceof SyntaxError))return failure('invalid_response','AI의 응답이 온전한 형식으로 도착하지 않았어요. 다시 집필해주세요.',502,400);
    return failure('connection_lost','AI와의 연결이 끊겼어요. 잠시 뒤 다시 집필해주세요.',503,1000);
  }
}
