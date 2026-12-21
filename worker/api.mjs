import { questions, validAnswers, surveyVersion, landscapes } from '../web/survey.js';
import { settingForAnswers, ratings, validCharacter } from '../web/history.js';

const respond = (obj,status=200) => new Response(JSON.stringify(obj),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const declinedReading = () => respond({error:'AI가 이번 입력으로 전생 풀이를 작성하지 못했습니다. 입력으로 돌아가 내용을 확인해주세요.'},422);

const instructions = `당신은 한국사 단편 소설가다. 실제 독자의 신상이나 과거 생애를 추측하지 않는다. 배경 자료와 아홉 개의 가상 상황 응답에서 한 인물의 이야기를 쓴다. 한국사 사건의 상대편 인물도 그 현장에 살았던 사람으로 다룬다. 독립적인 외국사 사건으로 옮겨 가지 않는다.
setting.history에서 확인되는 물건이나 조건 하나를 사건에 사용한다. 관직·사료·실존 인물과의 인연을 지어내지 않는다. 선사 시대에 문자·화폐를 쓰지 않는다. 역할은 제공된 roles 중 하나로 고르고, 소속과 임무는 본문에 쓴다. 침공군을 현지 주민으로 바꾸지 않는다.
1번 장소는 서버가 정한 배경의 단서다. 2번 물건은 한 인물과 얽혀 사건에 쓰이고 훗날 다른 뜻을 얻는다. 시대에 있을 수 없는 은반지·지도·유리 거울 등을 그대로 등장시키지 말고 그 쓰임이나 추억을 당시의 물건으로 옮긴다. 3번 꿈은 도입이나 반복되는 이미지로, 4번 평소 역할은 사람들 사이의 위치로, 5번 두려움과 6번 가치는 결정의 대가로 쓴다. ‘딱히 없음’과 ‘기억나는 꿈 없음’은 해당 단서를 생략한다는 뜻이다. 꿈이나 공포에서 실제 전생·질병·죽음의 원인을 추론하지 않는다.
7번은 판단 근거이고 8번은 그 판단이 행동으로 바뀌는 방식이다. habitCue는 8번 응답 원문이다. choiceMade와 deed는 이 답의 태도를 실천한 행동이어야 한다. 한발 물러난 사람이 모두 앞에서 결백을 외쳤다고 풀이하지 않는다. 억울한 친구를 매번 등장시키지 말고 당시 일터의 곤란으로 바꾼다. 행동으로 누가 도움을 얻고 무엇을 잃었는지 focusHabit에서 구체적으로 짚는다. 9번 인연은 본편에서 역할을 하고 끝에서 다시 떠오르는 동일한 사람이다. 설문을 차례로 복창하지 말고 단서가 한 사건 안에서 만나게 한다. presentFortune은 본편 deed에서 실제로 한 행동의 득이나 대가가 오늘도 생긴다면 어떤 모습일지 그리는 짧은 비유다. 현실의 직업·자산·가족·건강을 지어내지 않는다. 서버가 deed를 복 풀이 앞에 붙인다. 일어나지 않은 대체 결말의 선행을 본편의 복으로 돌리지 않는다.
첫 문장은 이미 벌어진 사고나 누군가의 수상한 말로 시작한다. title은 결말을 숨긴 제목, summary는 독자가 무엇을 걸고 선택하는지 드러나는 한두 문장(65자 이내)이다. 고를 수 있는 일을 불가능하다고 쓰지 않는다. 직업 소개나 꿈을 꿨다는 설명으로 시작하지 않는다.
bond는 9번의 인연이 누구이고 어떤 행동으로 그 관계가 드러났는지, 다 읽은 사람에게 건네는 구체적인 한 문장(70자 이내)이다. 그 사람을 처음부터 부를 수 있는 이름이나 별칭 하나로 정한다. 본편을 읽어도 그 사람이 누군지 알 수 있어야 한다. 다른 사람에게 그 역할을 넘기지 않는다. 첫 장면의 사소한 말이나 물건 하나가 끝에 가서 전혀 다른 뜻으로 읽히게 한다.
choiceMade와 choiceOther는 지금 누를 버튼이다. 반드시 ‘봉투를 몰래 뜯는다’처럼 목적어와 현재형 동사로 20자 안팎, ‘당신은’과 마침표 없이 쓴다. 한쪽은 사람을, 한쪽은 내 몫이나 신념을 잃을 위험이 있다. 선악이 뻔하지 않게 한다. 본편 인물은 choiceMade를 실행한다. deed는 그 순간의 구체적인 행동이며 버튼 문구를 그대로 쓰지 않는다.
focusHabit은 이 사람의 버릇을 친한 친구가 콕 찌르는 두 문장이다. 4·7·8번의 조합이 낳은 득과 민망한 대가를 이야기 속 한 장면으로 짚는다. 두루뭉술한 칭찬이나 훈계는 피한다. presentFortune은 현대 일상에 같은 버릇이 튀어나온 장면으로 웃음이나 뜨끔함을 준다. 옛 소품만 반복하지 않는다.
한 편의 역사 단편으로 읽히도록 도입부터 다른 결말까지 합쳐 한글 약 1,100~1,500자를 쓴다. 아래 장면마다 사건이 한 걸음씩 전진해야 한다. 자연스러운 2인칭 존댓말을 쓰되 같은 어미가 계속 이어지지 않게 한다. 모호한 감상이나 같은 사실을 다시 말해서 분량을 채우지 않는다.
opening에는 주인공이 평소 하던 일에 이상이 생기는 순간을, crossroads에는 그 이상을 두고 상대가 주인공과 다르게 원하는 것이 무엇인지 쓴다. 각각 100~155자의 한 문단이다. 독자가 두 선택을 모두 상상할 수 있는 찰나에 멈춘다.
deed는 habitCue가 행동으로 드러나는 선택 한 문장이다. middle은 그 즉시 상대가 보인 뜻밖의 반응과 눈앞에서 바뀐 일(100~160자), consequence는 그 여파로 누군가 한 번 더 움직이는 두 번째 장면(130~190자)이다. 두 사람 사이의 사정이 드러날 때는 설명보다 짧은 말이나 행동을 쓴다. 긴박함이 어울리지 않는 일터라면 엇갈린 셈, 실없는 농담, 민망한 침묵도 사건이 될 수 있다.
ending은 얼마 뒤 누가 무엇을 되찾거나 떠안았는지 보여주는 장면(110~170자)이다. later는 일상이 다시 돌아온 날의 짧은 장면(100~160자)으로 끝낸다. 처음과 달라진 관계를 독자가 알아차릴 만한 행동을 남긴다. 선행을 했어도 실수의 대가는 남을 수 있다. 마지막에 교훈을 덧붙이지 않는다.
단편의 중심은 주인공이 남에게 들키기 싫은 욕심 하나다. setting.roles에 밀정·탈영병·도굴꾼·사기꾼 등 극적인 직업이 있으면 인연과 맞물리는 쪽을 적극 쓴다. work는 현장의 일이며 직업마다 그 일에 끼어드는 이유가 다르다. 실제 인물을 범인으로 만들지 않는다. 온정으로 모두가 화해하거나 단순히 물건 개수만 다시 세는 결말을 피한다. 행동은 8번에 맞추되 동기는 뜻밖이어도 좋다. 도와주고 생색낸 영웅, 친구를 팔고 공까지 챙긴 겁쟁이도 좋다. 득과 대가가 충돌하는 결정적인 한마디를 남긴다. 참사 피해자나 출신을 희화화하지 말고 웃음의 표적은 본인의 모순이다.
본편 이후를 짧은 사망 기록으로 완성한다. 주인공은 성인이다. 본편과 유품 이야기보다 뒤에 생긴 일이다. 올해가 2026년이므로 최근 무대라면 당시부터 이미 나이 든 인물일 수도 있다. 사인과 유언에는 본편의 사소한 버릇이나 물건이 다른 의미로 돌아온다. 죽은 사람이 다시 행동하거나 과거에 없던 돈이 등장하지 않게 한다. 오늘의 독자가 죽을 때나 건강을 예측하지 않는다. 업보는 상황극으로, 선택한 꿈·공포·물건 중 한 가지를 정확히 짚어 본편의 구체적 행동과 연결하고 오늘 친구가 놀릴 법한 한마디로 끝낸다. 같은 말을 presentFortune과 반복하지 않는다.
`;
const textField={type:'string'};
const epilogueInstructions = `keepsake는 이 인물이 만졌던 물건의 짧은 이름이다. keepsakeStory는 한 문단(150~230자)으로, 닳거나 고쳐 쓴 자국을 알아보는 사람과 그가 훗날 이 물건을 어디에 썼는지를 그린다. 본편의 마지막 장면을 재연하지 않는다. otherOutcome은 choiceOther를 정말로 실행한 짧은 별개의 결말(170~250자)이다. 같은 두 사람이 주인공이다. 첫 행동, 그로 인해 뒤집힌 상대의 대응, 이 길에서만 얻게 된 것과 잃은 것을 보여준다. 마지막은 대사나 물증 하나로 닫아 이 결말만 읽어도 완결되게 한다. 가정형을 매 문장 되풀이하거나 본편과 비교해 어느 쪽이 낫다고 평하지 않는다.`;
const textKeys = ['title','role','summary','bond','opening','crossroads','habitCue','choiceMade','deed','middle','consequence','ending','later','presentFortune','choiceOther','otherOutcome','keepsake','keepsakeStory','headline','verdict','age','cause','lastWords','mourners','estate','karma','focusHabit'];
const properties = Object.fromEntries(textKeys.map(key => [key,textField]));
const endings = {
  "headline": "본편의 황당하거나 기막힌 행적을 한 줄로 폭로. 주어 생략, 구체적인 동사로 28자 이내",
  "verdict": "행적에 대한 친구의 뼈 있는 한 줄 평. 28자 이내. 예시 복사 금지",
  "age": "사망 당시 나이. 26~93 사이 숫자만",
  "cause": "그 사람다운 구체적인 사망 원인. 25자 이내",
  "lastWords": "시대 말투를 살린 짧은 마지막 대사. 따옴표 없이 26자 이내",
  "mourners": "장례를 찾은 인원과 의외의 참석자 등 23자 이내",
  "estate": "남은 전 재산. 시대에 맞는 엉뚱한 물건과 수량 24자 이내",
  "karma": "설문 단서 한 가지와 본편의 업보가 만나는 현생의 짧은 장면 65~110자"
};
for(const [key,description] of Object.entries(endings))properties[key]={type:'string',description};
properties.presentFortune = {type:'string',description:'deed 원문 다음에 붙는 오늘의 짧은 장면. 현생의 도움 또는 치르는 대가를 두 문장 이내로 그린다. 과거를 다시 쓰거나 풀이 자체를 논평하지 않는다.'};

// Set the two opposing actions before the model writes the dilemma. The answer is
// a decision under pressure, not a trait inferred later from an arbitrary scene.
const approaches = [
  ['남들이 보는 앞에서 당사자 편에 서거나 대신 책임을 진다','공개적으로 나서지 않고 조용히 사실부터 확인한다'],
  ['판단을 미루고 남몰래 현장의 흔적이나 당사자의 말을 확인한다','확인을 기다리지 않고 남들 앞에서 한쪽을 지지한다'],
  ['결정하기 전에 당사자에게 먼저 다가가 무슨 도움을 원하는지 묻는다','상대에게 묻지 않고 자기 판단대로 처리한다'],
  ['나도 의심받거나 손해 볼까 봐 증언이나 개입을 피하고 한발 물러선다. 증거 공개나 고발, 공개 변호는 금지한다','위험을 감수하고 먼저 나서서 사실을 밝히거나 대신 책임을 진다'],
];
const ties = [
  '사랑했던 두 사람만 아는 약속 하나를 정한다. 누가 어느 순간 그 약속을 지켰거나 깼는지 끝에 보여준다.',
  '무엇이 당신의 목숨을 위협했고 그 사람이 어떤 손해를 감수해 당신을 살렸는지 행동으로 보여준다. 단순한 호의로 끝내지 않는다.',
  '상대는 처음에 신뢰를 얻고 뒤에서 당신의 비밀이나 공을 자기 몫과 바꾼다. 본편에서 배신이 사실로 드러나는 증거나 말 한마디가 반드시 나온다. 누명을 벗는 오해로 끝내지 않는다.',
  '당신이 지켜 주겠다고 한 사람에게 약속한 구체적인 일과 끝내 지키지 못한 순간을 본편에 남긴다. 손실을 마지막에 기적으로 돌려놓지 않는다.',
];

function authorInput(answers) {
  // Replaying the same answers after a connection failure keeps the historical setting.
  const setting=settingForAnswers(landscapes[answers[0]],answers);
  const {era,place,roles,work,detail,history}=setting;
  const responses=questions.map(({title,options},i)=>({question:title,answer:options[answers[i]]}));
  return {stats:ratings(answers),setting,settingForWriter:{era,place,roles,work,detail,history},responses,action:approaches[answers[7]],tie:ties[answers[8]],behaviorCue:responses[7].answer};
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
  const habitCue=p.behaviorCue;
  const detail=typeof t.focusHabit==='string' && /[가-힣]/.test(t.focusHabit) && t.focusHabit.length<=600
    ? t.focusHabit.trim() : t.deed.trim();
  const clues = [
    {label:'이야기의 무대',detail:p.setting.selectionNote},
    {label:'답이 드러난 장면',detail},
  ];
  if (typeof t.bond==='string' && /[가-힣]/.test(t.bond) && t.bond.length<=180) {
    clues.push({label:'그날의 인연',detail:t.bond.trim()});
  }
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
  const extras={stats:p.stats};
  for(const key of Object.keys(endings)){
    const value=typeof t[key]==='string'?t[key].trim():'';
    if(key==='age'){
      const age=Number(value.match(/\d{2}/)?.[0]);
      if(age>=20&&age<=99)extras.age=String(age);
    }else if(value && value.length<=300)extras[key]=value;
  }
  return {...extras,era,place,history,sources,period,title:t.title,role,summary:t.summary,paragraphs,clues,
    choiceMade:t.choiceMade.trim(),choiceOther:t.choiceOther.trim(),habitCue,fortune,
    keepsake:t.keepsake.trim(),keepsakeStory:t.keepsakeStory.trim(),otherOutcome:t.otherOutcome.trim()};
}

const dayMilliseconds = 86400000;

function recoverCompleteStory(raw,brief) {
  // Only a completed, validated card is usable. Never complete an unfinished story sentence.
  const candidates=[raw,raw.trimEnd()+'}'];
  const annotations=[...raw.matchAll(/,\s*"(?:headline|verdict|age|cause|lastWords|mourners|estate|karma|focusHabit)"\s*:/g)];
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

// One invitation, one sealed answer per seat. No prose, raw answers or contacts.
const roomId=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
async function duel(request,db){
  const error=(message,status=400)=>respond({error:message},status);
  if(request.method!=='POST'||request.headers.get('origin')!==new URL(request.url).origin)return error('전생록에서 다시 열어 주세요.',403);
  const length=Number(request.headers.get('content-length'));
  if(!length||length>900||!request.headers.get('content-type')?.startsWith('application/json'))return error('초대 형식을 확인해 주세요.');
  const {action,key,player,pick}=await request.json().catch(()=>null)||{};
  if(typeof key!=='string'||!roomId.test(key)||!['create','join','host','guest'].includes(action))return error('잘못된 초대입니다.');
  const now=Date.now();
  if(action==='create'||action==='join'){
    if(!validCharacter(player)||![0,1].includes(pick))return error('전생 인물과 선택을 확인해 주세요.');
    const {role,period,stats,seed}=player;
    const entry=JSON.stringify({role,period,stats,seed,pick});
    if(action==='create'){
      // Lazy initialization also covers deployments without a separate migration step.
      await db.prepare('CREATE TABLE IF NOT EXISTS fate_rooms (host TEXT PRIMARY KEY, guest TEXT UNIQUE NOT NULL, a TEXT NOT NULL, b TEXT, expires INTEGER NOT NULL)').run();
      await db.batch([
        db.prepare('DELETE FROM fate_rooms WHERE expires<=?').bind(now),
        db.prepare('INSERT OR IGNORE INTO fate_rooms(host,guest,a,expires) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM fate_rooms)<5000').bind(key,crypto.randomUUID(),entry,now+dayMilliseconds),
      ]);
    } else {
      // Never let a late answer replace the first, even when tabs race.
      await db.prepare('UPDATE fate_rooms SET b=? WHERE guest=? AND b IS NULL AND expires>?').bind(entry,key,now).run();
    }
  }
  const host=action==='create'||action==='host';
  const room=await db.prepare('SELECT guest,a,b,expires FROM fate_rooms WHERE '+(host?'host':'guest')+'=? AND expires>?').bind(key,now).first();
  if(!room)return action==='create'?error('지금은 초대가 많아요. 잠시 후 다시 시도해 주세요.',429):error('초대가 만료됐거나 주소가 잘렸어요.',404);
  const status={expires:room.expires,ready:Boolean(room.b)};
  if(host)status.invite=room.guest;
  if(room.b)status.pair=[JSON.parse(room.a),JSON.parse(room.b)];
  return respond(status);
}

export async function api(request,env,providerFetch=fetch) {
  const path=new URL(request.url).pathname;
  if(path==='/api/duel'){
    try{return await duel(request,env.DB);}catch{return respond({error:'인연첩을 열 수 없어요. 초대 주소를 확인하고 다시 시도해 주세요.'},503);}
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
  if(!answers)return respond({error:'새 설문의 아홉 문항에 답해주세요. 이전 화면이 열려 있다면 새로고침해주세요.'},422);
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
    const [actual,alternate]=brief.action;
    const storySchema={type:'object',additionalProperties:false,required:Object.keys(properties),properties:{...properties,
      choiceMade:{type:'string',description:'본편 버튼. 이 행동을 현장 속 구체적인 동작으로 쓴다. '+actual},
      choiceOther:{type:'string',description:'다른 결말 버튼. 본편과 반대로 행동한다. '+alternate},
      deed:{type:'string',description:'choiceMade를 그대로 실행하는 한 문장. 반드시 다음 행동을 한다. '+actual},
      bond:{type:'string',description:'본편에서 실제로 드러날 인연의 행동. '+brief.tie},
      keepsake:{type:'string',description:'고른 물건은 '+brief.responses[1].answer+'이다. 본편에서 쓴 그 물건 또는 시대에 맞춘 같은 기능의 물건 이름.'},
      role:{type:'string',enum:brief.setting.roles},habitCue:{type:'string',enum:[brief.behaviorCue]}}};
    const response=await providerFetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({model:'gpt-6-luna',reasoning:{effort:'none'},store:false,instructions:instructions+'\n'+epilogueInstructions+
        '\n이 이야기의 두 길을 먼저 고정한다. 아래 규칙이 다른 예시보다 우선한다.\n'+
        '본편에서 당신이 취할 행동: '+actual+'\n오직 다른 결말에서 취할 행동: '+alternate+
        '\n9번 인연의 필수 사건: '+brief.tie+
        '\n갈림길에서 두 행동의 판단 기준을 동일하게 하라. 긴급한 사고가 났다면 수습하고 난 뒤의 선택에 집중한다. 두 가지를 한꺼번에 시키지 않는다. 본편에서 실제로 한 행동이 deed, middle, ending, focusHabit, presentFortune에 끝까지 일치해야 한다. 다른 선택은 otherOutcome에만 쓴다. 인연이 보인 행동은 bond와 본편에서 같은 사실이어야 한다. 유품이 갑자기 나타나지 않도록 2번 물건을 opening 또는 crossroads부터 사건에 쓴다.',input:JSON.stringify({setting:brief.settingForWriter,answers:brief.responses}),max_output_tokens:4800,text:{format:{type:'json_schema',name:'korean_past_life',strict:true,schema:storySchema}}}),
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
