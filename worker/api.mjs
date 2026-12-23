import { questions, validAnswers, surveyVersion, landscapes } from '../web/survey.js';
import { settingForAnswers, ratings, validCharacter, storySeed } from '../web/history.js';

import { editScenes } from '../web/story-editor.js';

const respond = (obj,status=200) => new Response(JSON.stringify(obj),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const declinedReading = () => respond({error:'AI가 이번 입력으로 전생 풀이를 작성하지 못했습니다. 입력으로 돌아가 내용을 확인해주세요.'},422);

const instructions = `당신은 한국사 현장을 무대로 웃다가 마지막에 한 대 맞는 짧은 소설을 쓰는 작가다. 독자의 진짜 전생이나 신상, 건강, 죽음에 대한 주장은 하지 않는다. 독자에게 2인칭 존댓말로 말하고, 대화만 시대와 관계에 맞게 다르게 쓴다. 주인공은 살아남고 싶고 사랑받고 싶고 가끔 비겁한 성인이다. 가장 웃긴 부분은 사람이 들키기 싫어하는 모순에서 나온다. 약자, 피해자, 출신을 놀리지 않는다.

인물 둘의 이해관계를 먼저 확정한다. 주인공은 오직 ‘당신’이다. 상대는 9번 답의 바로 그 사람이다. 상대에게 시대에 맞는 부르기 쉬운 두세 글자 이름이나 호칭을 하나만 주고 끝까지 유지한다. 물건·직업·개념을 사람 이름으로 쓰지 않는다. 둘이 겉으로 원하는 것과 속으로 바라는 것을 다르게 설정하라. 독자가 선택하기 전에는 누가 배신하는지, 어떤 선택이 본편인지 알려주지 않는다. 본편에서만 성립하는 행동을 다른 결말로 가져가지 않는다.

setting.history는 시대 자료다. 그 안의 구체적인 생활 조건 하나가 사건에 꼭 필요하게 하되 수량 다시 세기, 작업 절차 설명으로 이야기를 끝내지 않는다. roles 중 이 사건에 가장 흥미로운 직업을 고른다. 침공군의 입장과 소속은 그대로 둔다. 사료, 관직, 실존 인물과의 관계를 꾸며내지 않는다. 선사 시대에 문자, 화폐를 쓰지 않는다. 2번 소품은 당시 없었다면 쓰임이 같은 당시 물건으로 바꿔 한 가지 이름만 쓴다. 본편 처음부터 마지막까지 당신이 몸에 지니고 있다. 소품을 잃어버리거나 다른 사람에게 넘기거나 복제하지 말고 그 쓰임·흠집이 거짓말을 밝히거나 새 의미를 얻게 하라. 거래되는 물건과 소품은 구분한다.

1번은 이미 배경에 반영됐다. 3번 꿈은 이미지 하나로, 4번은 모임 속 위치, 5번은 피하고 싶은 위험, 6번은 걸린 것, 7번은 판단의 기준으로 녹인다. 해당 없음은 생략한다. 8번 태도를 끝까지 지키되 행동의 동기는 입체적으로 쓴다. 답을 순서대로 복창하지 않는다. 9번 인연의 결정적인 행동은 반드시 본편에서 목격 가능해야 한다.

짧고 구체적인 첫 대사나 사고로 시작한다. 주인공의 변명이 나중에 부메랑이 되게 한다. 인물이 직접 말하고 행동하게 한다. 독자가 인물의 직업 없이도 대사를 구별할 수 있게 하라. 한 사람이 책임을 지는 이유를 독자가 눈으로 볼 수 있어야 한다. 소품이 그 자리에 있었다는 사실만으로 누군가의 속마음이나 공모가 증명되지는 않는다. 시대 설명, 해설, 훈계, 막연한 화해는 빼라. 본편과 다른 결말을 합쳐 한글 약 1100~1500자. 한 장면마다 새 정보가 드러나야 한다. 소설을 다 쓴 뒤 날짜·소유자·근거와 행동 주체가 지켜지는지 확인한다.

본편에서 당신이 실제 면한 난처함은 현재의 복 풀이에, 그때 남에게 떠넘긴 부담이나 욕심이 돌고 돌아 자신에게 돌아오는 상황은 현생의 업보에 쓴다. 서로 다른 일상 장면이다. 오늘도 옛 소품을 쥐고 있거나 옛 인물과 대화하지 않는다. 실제 독자의 직장·가족·질병은 추측하지 않는다. 사망은 본편과 유품 장면이 다 끝난 뒤의 짧은 후일담이다. 옛 버릇이 돌아오는 사인과 유언을 쓰고 익사·굶주림 같은 무관한 불행을 무작위로 붙이지 않는다. 현대 배경이라면 시대에 무리한 시간 점프를 피한다.`;

// Choose a source of conflict and a present-day setting, never a canned ending.
const twists=[
  '모두가 부러워한 보상이 알고 보니 아무도 맡기 싫었던 의무다.',
  '첫 장면에서 큰소리친 바로 그 말을 마지막에 상대가 돌려준다.',
  '작은 거짓말을 수습하려 한 행동이 가장 강력한 증거가 된다.',
  '상대가 모르는 줄 알았던 약점을 상대는 첫 장면부터 알고 있었다.',
  '남들 앞에서 체면을 지킨 값이 처음에 아끼려던 것보다 훨씬 비싸다.',
  '둘이 같은 약속을 지켰는데 한 단어의 뜻을 서로 다르게 알아들었다.',
  '아무도 보지 않았다는 자신감을 마지막 한 사람의 대사가 무너뜨린다.',
  '작은 호의를 한 번 베풀었다가 남들이 아예 그 일을 당신의 본업으로 만들어 버린다.',
  '둘이 몰래 서로를 이용하려 했다. 상대가 한 수 먼저였다는 물증을 마지막에 드러내라.',
  '첫날에 주인공이 무심코 흉본 행동을 마지막 날에는 주인공이 똑같이 한다.',
  '욕심내서 먼저 차지한 자리가 정작 일이 터지면 맨 앞에서 책임져야 하는 자리다.',
  '서로 알리바이를 만들어 주다가 둘만 알 수 있는 사실을 동시에 말한다.'
];
const dailyScenes=[
  ['단톡방에서 친구를 대신해 한 보증','팀플에서 편을 든 동료의 발표','회식 자리에서 앞장서서 한 큰소리','친구들 여행 정산에서 대신 진 책임'],
  ['중고 거래 전에 확인한 후기','예매 전 세 번 대조한 좌석','택시를 부르기 전 확인한 요금','단체 사진을 확대해 찾아낸 단서'],
  ['이사하는 친구에게 뭐가 필요한지 물은 전화','회식 메뉴를 묻는 단톡방 투표','모임에서 도와줄 일을 물었다가 받은 명단','여행 전에 한 명씩 물어본 희망 일정'],
  ['총무 뽑는 단톡방에서 슬쩍 빠진 사이','식당 계산대 앞에서 한발 물러난 순간','회의에서 눈에 안 띄려고 피한 자리','택배를 맡아 달라는 메시지를 못 본 척한 순간']
];
const endings={
  verdict:'친구가 캡처해서 보낼 한 줄. 주인공이 얻으려던 것과 실제 치른 값을 구체적인 말장난이나 반어로 찌른다. 사건 요약과 훈계, 존댓말은 빼라. 누구의 공이고 누구의 잘못인지 바꾸지 않는다. 따옴표 없이 26자 이내.',
  age:'사망 당시 나이. 26~93 사이 숫자만.',
  cause:'주인공의 나중 사망 원인. 본편의 버릇과 연관된 행동과 구체적인 원인, 29자 이내.',
  lastWords:'이 사람만 할 수 있는 유언. 앞의 대사나 변명을 비튼다. 따옴표 없이 26자 이내.',
  mourners:'장례를 찾은 인원과 뜻밖의 인물이나 불참자. 28자 이내.',
  estate:'남긴 전 재산. 시대에 맞는 물건과 수량, 28자 이내.',
  karma:'현대 일상 한 장면. 본편 행동이 내게 돌아와 들키는 순간을 대사나 화면 알림으로 끝낸다. 65~115자.'
};
const storyFields={
  role:'주인공의 직업',
  habitCue:'8번의 태도',
  keepsake:'주인공이 지닌 물건',
  title:'이 이야기만의 독특한 사건이나 수상한 대사에서 뽑은 제목. 본문에 그대로 등장하는 명사만 쓴다. 소품 이름보다 인물의 허세나 거래 조건이 드러나는 제목을 우선한다. 20자 안팎.',
  titleEcho:'초반의 대사를 따온 제목. title과 문구가 겹치지 않게 쓴다. 결말은 숨긴다.',
  titleTwist:'인물 사이에 걸린 대가를 이용한 세 번째 제목. 첫 두 제목과 다른 핵심어를 쓴다.',
  summary:'갈림길에서 잃을 것에 관한 예고 60자. 반전과 정답은 숨긴다.',
  opening:'100~155자. 처음부터 무언가 단단히 잘못됐다. 상대 이름과 당신이 소지한 keepsake를 등장시킨다.',
  crossroads:'100~155자. 두 사람이 당장 다른 것을 원하는 이유와 촉박한 선택. 행동 전에 끊는다.',
  choiceMade:'주인공이 고른 행동',
  deed:'주인공이 행동하는 순간',
  middle:'100~160자. 방금 선택에 대해 상대가 보인 예상 밖의 반응. 두 사람의 손익을 드러내라.',
  consequence:'130~190자. 상대가 직접 두 번째 행동을 하여 사건을 뒤집는다. 약속 또는 배신의 물증이나 짧은 대사.',
  ending:'110~170자. 행동의 대가가 닥쳤다. 당신과 상대가 각각 무엇을 얻고 잃었는지 바꾸지 말 것.',
  later:'100~155자. 독자가 처음 장면을 다시 보고 싶어질 마지막 행동 또는 대사. 감상 없이 끝내라.',
  presentFortune:'오늘의 장면만 두 문장. 그때 당신이 먼저 한 일을 이번엔 남이 당신에게 해 준다. 누가 어떤 말을 했는지 직접 보여라. 옛 장면의 인용·요약이나 작성 과정 설명, 교훈, 가정형 조언은 빼라.',
  choiceOther:'대안 버튼',
  otherOutcome:'170~250자. 같은 갈림길에서 오직 다른 행동을 택한 독립된 사건. 상대의 대응, 새 이득과 손실, 마침표 같은 한마디.',
  keepsakeStory:'130~200자. 처음 물건을 아직 가지고 있는 당신. 흠집이나 쓰임을 한 사람이 알아보고 예상과 다르게 반응한다. 물건이 갑자기 사라지거나 바뀌지 않는다.',
  bond:'인연의 결정적 행동',
  whisper:'그 상대가 당신이 자리를 뜬 다음 옆 사람에게 하는 뒷말 딱 한 줄. 이름을 앞에 쓰지 말고, 앞에서는 절대 못한 속내가 들통나게 쓰되 앞의 사실을 바꾸지 말 것. 45자 이내.',
  ...endings,
  focusHabit:'4·7·8번 답이 만난 장면을 짚고 독자가 자랑할 장점의 민망한 뒷면을 들춘다. 두 문장.',
  recovery:'비상용 교정 문장. 만약 keepsake를 잃었다면 당신이 그 물건을 다시 발견해 손에 넣는 구체적인 동작 한 문장. 물건 이름과 찾았다는 말을 넣는다. 본편에는 이 분실을 사용하지 않는다.'
};
const properties=Object.fromEntries(Object.entries(storyFields).map(([key,description])=>[key,{type:'string',description}]));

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
  return {move:answers[7],stats:ratings(answers),setting,settingForWriter:{era,place,roles,work,detail,history},responses,action:approaches[answers[7]],tie:ties[answers[8]],behaviorCue:responses[7].answer};
}

// A two-way choice must be real. Avoid silently presenting the rival's deed as mine.
const cleanKey=text=>text.normalize('NFKC').replace(/[^가-힣0-9a-z]/gi,'');
const outOfVoice=/^(?:그가|그는|그녀가|그녀는|상대가|상대는|친구가|친구는|동무가|동무는)\s/;
function checkFork(t,p){
  const made=t.choiceMade.trim(),other=t.choiceOther.trim();
  if(cleanKey(made)===cleanKey(other)||cleanKey(t.ending)===cleanKey(t.otherOutcome))return false;
  if(outOfVoice.test(made)||outOfVoice.test(other)||outOfVoice.test(t.deed.trim()))return false;
  if(p.behaviorCue.startsWith('나까지') && /공개적으로 (고발|폭로)|모두 앞에서 (외|고발|폭로)|앞장서서 변호/.test(made))return false;
  return true;
}
const fieldLimits={verdict:45,cause:54,lastWords:44,mourners:54,estate:64,karma:190};
function plain(text,max){
  if(typeof text!=='string')return '';
  const value=text.trim().replace(/\s+/g,' ').replace(/^“([^“”]+)”$|^"([^"]+)"$|^「([^「」]+)」$/u,'$1$2$3');
  return value.length<=max&&/[가-힣]/.test(value)?value:'';
}

function resultData(t,p) {
  if(!t)return null;
  const limits = {title:80,role:64,summary:200,opening:750,crossroads:750,choiceMade:80,choiceOther:80,deed:320,middle:750,consequence:750,ending:750,later:750,keepsake:100,keepsakeStory:750,otherOutcome:750,presentFortune:800};
  for (const [key,max] of Object.entries(limits)) {
    if (typeof t[key]!=='string' || !/[가-힣]/.test(t[key]) || t[key].length>max) return null;
  }
  if(!checkFork(t,p))return null;
  // Keep the quoted action identical to the opening sentence of the main path.
  const rawAction=t.deed.trim();
  const deed=/[.!?。…”」]$/u.test(rawAction)||rawAction==='당신은 '+t.choiceMade.trim()?rawAction:rawAction+'.';
  const paragraphs = [
    t.opening.trim()+'\n\n'+t.crossroads.trim(),
    deed+' '+t.middle.trim()+'\n\n'+t.consequence.trim(),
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
  let present = t.presentFortune.trim();
  for (const opening of [deed, '“'+deed+'”', '"'+deed+'"',rawAction,'“'+rawAction+'”','"'+rawAction+'"']) {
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
  const extras={stats:p.stats,headline:t.choiceMade.trim()};
  for(const key of Object.keys(fieldLimits)){
    const value=plain(t[key],fieldLimits[key]);
    if(value)extras[key]=value;
  }
  const age=/^(\d{2})(?:세|살)?$/.exec(String(t.age??'').trim());
  if(age&&+age[1]>=26&&+age[1]<=93)extras.age=age[1];
  // An ungrounded boast makes a misleading poster even if the text is short.
  if(!extras.verdict || outOfVoice.test(extras.verdict) || cleanKey(extras.verdict)===cleanKey(extras.headline)){
    extras.verdict=['의리로 긁고 내 몫으로 갚았다.','확인은 끝났다. 기회도 끝났다.','물어본 게 죄라면 내가 범인이다.','한발 뺐는데 계산은 내 앞으로.'][p.move];
  }
  for(const key of ['titleEcho','titleTwist']){
    const value=plain(t[key],48);
    if(value&&cleanKey(value)!==cleanKey(t.title))extras[key]=value;
  }
  const whisper=plain(t.whisper,95);
  if(whisper && whisper!==extras.verdict && whisper!==t.bond && !whisper.startsWith('당신은')){
    clues.push({label:'내가 떠난 뒤',detail:'“'+whisper+'”'});
  }
  const reading={...extras,era,place,history,sources,period,title:t.title.trim(),role,summary:t.summary,paragraphs,clues,
    choiceMade:t.choiceMade.trim(),choiceOther:t.choiceOther.trim(),habitCue,fortune,
    keepsake:t.keepsake.trim(),keepsakeStory:t.keepsakeStory.trim(),otherOutcome:t.otherOutcome.trim()};
  return editScenes(reading,t.recovery);
}

const dayMilliseconds = 86400000;

function recoverCompleteStory(raw,brief) {
  // Only a completed, validated card is usable. Never complete an unfinished story sentence.
  const candidates=[raw,raw.trimEnd()+'}'];
  const annotations=[...raw.matchAll(/,\s*"(?:bond|whisper|headline|verdict|age|cause|lastWords|mourners|estate|karma|focusHabit|recovery)"\s*:/g)];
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
    const seed=storySeed(id+'|'+answers.join(''));
    const twist=twists[seed%twists.length];
    const options=dailyScenes[brief.move];
    const today=options[(seed>>>12)%options.length];
    const buttonRule='주어 없이 당신이 직접 하는 한 가지 행동. 목적어와 현재형 동사로 20자 안팎. 마침표 없이. 누구의 편인지, 누구를 돕는지 직업 대신 앞에서 쓴 인물 이름을 적는다. ';
    const storySchema={type:'object',additionalProperties:false,required:Object.keys(properties),properties:{...properties,
      choiceMade:{type:'string',description:buttonRule+'결과 카드에도 실리는 본편 행동. '+actual},
      choiceOther:{type:'string',description:buttonRule+'다른 결말의 행동. '+alternate},
      deed:{type:'string',description:'반드시 ‘당신은’으로 시작한다. 버튼에서 정한 상대와 행동을 눈에 보이는 동작이나 짧은 인용으로 풀어 쓰고 존댓말 과거형과 마침표로 마친다. 버튼 문구를 복사하지 않는다. '+actual},
      bond:{type:'string',description:'상대 이름과 본편에서 벌어진 일을 한 문장으로. '+brief.tie},
      keepsake:{type:'string',description:'고른 물건은 '+brief.responses[1].answer+'이다. 시대에 맞춘 짧은 물건 이름. 첫 장면부터 주인공이 지닌 물건이다.'},
      karma:{type:'string',description:endings.karma+' 소재는 '+today+'. 오늘의 장소와 같은 행동을 나타내는 동사를 모두 밝혀라. 상황이 뒤집히는 순간 끝내고 해설을 덧붙이지 않는다.'},
      role:{type:'string',enum:brief.setting.roles},habitCue:{type:'string',enum:[brief.behaviorCue]}}};
    const direction=[instructions,
      '이번 편에 어울리게 다음 반전의 원리를 변형한다. '+twist,
      '두 길 중 오직 본편에서 당신이 할 행동은 '+actual,
      '대체 결말에서만 당신이 할 행동은 '+alternate,
      '다른 장치보다 다음 9번 인연과 본편 행동이 우선이다. '+brief.tie,
      '현생 업보의 배경은 '+today+'. 과거의 사건 구조만 옮겨라. 직접 찍힌 흔적을 한 가지 남겨라. 같은 상황을 복 풀이에도 반복하지 않는다. 8번에서 한 행동이 여기서도 고스란히 보여야 한다. 당신을 배신한 인연이면 당신이 한 호의를 그 사람이 어떻게 이용했는지 한 방에 드러내라.'
    ].join('\n');
    const response=await providerFetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},
      body:JSON.stringify({model:'gpt-6-luna',reasoning:{effort:'none'},store:false,instructions:direction,
        input:JSON.stringify({setting:brief.settingForWriter,answers:brief.responses}),max_output_tokens:4800,
        text:{format:{type:'json_schema',name:'korean_past_life',strict:true,schema:storySchema}}}),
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
