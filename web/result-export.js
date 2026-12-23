import { editScenes } from './story-editor.js';
import { shortRole, character, abilities } from './history.js';

// Earlier records predate the new AI fields. Keep their text intact and label the extra scene.
export function withEpilogue(r){
  const {seed,stats}=character(r);
  const item=r.keepsake||'낡은 신발';
  const old=[
    ['산길에서 남의 짐까지 지고 가다 발을 헛디딤','내 것부터 좀 받아 줘…','열한 명. 짐 주인은 안 옴','한 번도 못 받아 낸 품삯','남의 일을 먼저 떠맡고 돌아오는 길에야 두 손이 비었다는 걸 눈치채는군요. 오늘도 다 같이 먹은 밥값이 당신 카드로 긁힙니다.'],
    ['폭우 속에 잃어버린 물건을 찾으러 되돌아감','찾았다! 아니, 이쪽 말고…','여섯 명과 물건을 주운 이','한 짝만 남은 신발','놓고 온 물건이 마음에 걸려 마지막 걸음을 꼭 되돌렸습니다. 오늘도 문을 잠갔는지 확인하러 돌아갔다가 약속에 늦습니다.'],
    ['밤새 말다툼을 말리다가 추위에 쓰러짐','둘은 이제 화해했어?','일곱 명. 둘은 나란히 왔음','남의 비밀 세 가지','두 사람이 다투면 꼭 중간에 끼어들었습니다. 오늘도 둘이 화해하고 밥 먹으러 간 줄 모르고 혼자 장문의 답장을 쓰고 있군요.'],
    ['달아날 뒷길을 살피다 낭떠러지에서 추락','앞길은 멀쩡했다고?','세 명. 둘은 길을 잘못 듦','숨긴 곳을 잊은 비상식량','빠져나갈 구멍을 찾느라 정작 앞을 못 봤습니다. 오늘도 모임에서 먼저 가려고 출입문 옆에 앉았다가 신발 정리를 도맡습니다.']
  ];
  const i=['사람들 앞','무슨 일이','친구에게','나까지'].findIndex(p=>r.habitCue?.startsWith(p));
  const [cause,lastWords,mourners,estate,karma]=old[i<0?seed%4:i];
  const extra={...r,stats};
  if(!r.cause||!r.age||!r.lastWords||!r.mourners||!r.estate){
    Object.assign(extra,{age:String(38+seed%38),cause,lastWords,mourners,estate:estate+' · '+item,appendix:'외전'});
  }
  extra.headline ||= r.choiceMade?'그날의 선택 · '+r.choiceMade:r.title;
  extra.verdict ||= ['다 구해 놓고 본인 몫만 놓쳤다','확인하러 간 사람이 제일 늦었다','둘의 평화는 내 수명으로 샀다','눈치는 빨랐고 발은 한발 늦었다'][i<0?seed%4:i];
  extra.karma ||= karma;
  return editScenes(extra);
}
export function obituary(r){
  return [['사망 나이',r.age+'세'],['사인',r.cause],['마지막 유언','“'+r.lastWords+'”'],['조문객',r.mourners],['남은 재산',r.estate]];
}

const quizFields={title:80,role:64,era:120,place:160,summary:240,period:16,choiceMade:80,choiceOther:80};

export function quizCard(reading) {
  return Object.fromEntries(Object.entries(quizFields).map(([key,max])=>[
    key,typeof reading[key]==='string' ? reading[key].trim().slice(0,max) : '',
  ]));
}

export function readQuiz(hash) {
  if(typeof hash!=='string' || hash.length>5000 || !/^#v1\.[a-zA-Z0-9_-]+$/.test(hash))return null;
  try{
    const raw=atob(hash.slice(4).replaceAll('-','+').replaceAll('_','/'));
    const card=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
    if(!card || Object.entries(quizFields).some(([key,max])=>typeof card[key]!=='string' || card[key].length>max))return null;
    if(!card.title.trim() || !card.role.trim())return null;
    return quizCard({...card,role:shortRole(card.role,card.place)});
  }catch{return null;}
}

export function hasChoices(card) {
  return Boolean(card.choiceMade && card.choiceOther && card.choiceMade!==card.choiceOther);
}

export function storySections(reading) {
  const [opening,action,...ending]=reading.paragraphs || [];
  const options=reading.reverseChoices ? [reading.choiceOther,reading.choiceMade] : [reading.choiceMade,reading.choiceOther];
  return [
    ['이야기의 시작',opening],
    ['그날의 갈림길',hasChoices(reading)?options.map(x=>'· '+x).join('\n'):''],
    ['전생의 내가 한 선택',[reading.choiceMade,action].filter(Boolean).join('\n\n')],
    ['그날 이후',ending.join('\n\n')],
    ['당신이 남긴 물건'+(reading.keepsake?' · '+reading.keepsake:''),reading.keepsakeStory],
    ['다른 선택을 했다면?',[reading.choiceOther,reading.otherOutcome].filter(Boolean).join('\n\n')],
  ].filter(([,value])=>value);
}

export function recordSections(reading, {pick, observations = [], references = []} = {}) {
  const sections = storySections(reading).map(([heading, body]) => ({heading, body}));
  const fork = sections.findIndex(section => section.heading === '그날의 갈림길');
  if (fork >= 0 && ['choiceMade', 'choiceOther'].includes(pick)) {
    const comparison = pick === 'choiceMade' ? '전생의 당신도 같은 선택을 했습니다.' : '전생의 당신은 다른 쪽을 택했습니다.';
    sections.splice(fork + 1, 0, {heading: '지금의 내가 고른 선택', body: reading[pick] + '\n' + comparison});
  }
  const clues = reading.clues || [];
  const fortune = reading.fortune || clues.find(clue => clue.label === '전생에 쌓은 복')?.detail;
  sections.push({heading: '선택의 단서', body: reading.habitCue}, {heading: '이번 생에 돌아온 복', body: fortune});
  for (const clue of clues) {
    if (clue.label !== '전생에 쌓은 복') sections.push({heading: clue.label, body: clue.detail});
  }
  if(reading.cause && reading.age){
    sections.push({heading:'한 줄 평',body:[reading.headline,reading.verdict].filter(Boolean).join('\n')},
      {heading:'전생 능력치',body:abilities.map((name,i)=>name+' '+character(reading).stats[i]+'/5').join('   ')},
      {heading:'사망 기록'+(reading.appendix?' · 외전':''),body:obituary(reading).map(([k,v])=>k+' · '+v).join('\n')},
      {heading:'현생에 남은 업보',body:reading.karma});
  }
  if (observations.length) {
    sections.push({heading: '이 기록에 보관한 단서', body: observations.map(o => [o.name, o.reading].filter(Boolean).join(' · ')).join('\n')});
  }
  sections.push({heading: '기록과 창작 사이', body: reading.history, sources: reading.sources}, ...references);
  return sections.filter(section => section.body || section.sources?.length);
}

const readingFields = ['title', 'role', 'era', 'place', 'period', 'summary', 'choiceMade', 'choiceOther',
  'keepsake', 'keepsakeStory', 'otherOutcome', 'habitCue', 'fortune', 'history', 'engine',
  'stats','appendix','headline','verdict','age','cause','lastWords','mourners','estate','karma'];
const string = value => typeof value === 'string' ? value : '';
function namedPairs(values, first, second) {
  return Array.isArray(values) ? values.filter(Boolean).map(value => ({[first]: string(value[first]), [second]: string(value[second])})) : [];
}
export function readingSnapshot(reading, pick, observations) {
  const fields = Object.fromEntries(readingFields.map(key => [key, string(reading[key])]));
  return {reading: {...fields, reverseChoices: reading.reverseChoices === true,
    paragraphs: Array.isArray(reading.paragraphs) ? reading.paragraphs.filter(p => typeof p === 'string') : [],
    clues: namedPairs(reading.clues,'label','detail'),
    sources: namedPairs(reading.sources,'label','url').filter(s => /^https:\/\//i.test(s.url))},
    pick: ['choiceMade','choiceOther'].includes(pick) ? pick : 'skip', ...(observations?.length ? {observations:namedPairs(observations,'name','reading').slice(0,4)} : {})};
}

const maxBytes = 96000;
export async function fullRecordLink(reading, pick, observations, isExample = false) {
  const base = 'https://jeonsaengrok.com/result.html#';
  if (isExample) return base + 'read-example' + (['choiceMade','choiceOther'].includes(pick) ? '-' + pick : '');
  const snapshot = readingSnapshot(reading, pick, observations);
  const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
  if (bytes.length > maxBytes) throw new Error('Record too large');
  const zip = typeof CompressionStream === 'function';
  const data = zip ? new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()) : bytes;
  const encoded = btoa(Array.from(data, c => String.fromCharCode(c)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
  return base + (zip ? 'record.z.' : 'record.u.') + encoded;
}

export async function readFullRecord(hash) {
  if (hash.length > maxBytes * 1.4 || !/^#record\.[zu]\.[A-Za-z0-9_-]+$/.test(hash)) return null;
  try {
    const raw = atob(hash.slice(10).replaceAll('-','+').replaceAll('_','/'));
    const data = Uint8Array.from(raw, c => c.charCodeAt(0));
    let stream = new Blob([data]).stream();
    if (hash.startsWith('#record.z.')) stream = stream.pipeThrough(new DecompressionStream('deflate'));
    const reader = stream.getReader(), chunks = [];
    let length = 0;
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      length += value.length;
      if (length > maxBytes) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    const value = await new Response(new Blob(chunks)).json();
    if (!value?.reading?.title || !value.reading.role || !Array.isArray(value.reading.paragraphs) || !value.reading.paragraphs.length) return null;
    return readingSnapshot(value.reading, value.pick, value.observations);
  } catch { return null; }
}
