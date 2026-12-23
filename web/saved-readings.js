import { groundedTitle } from './story-editor.js';
import { readingSnapshot } from './result-export.js';


// Only compare titles on this device. Nothing from the shelf enters the AI request.
const keyOf = s => s.normalize('NFKC').replace(/[^가-힣a-z0-9]/gi,'').toLowerCase();
export function freshTitle(reading, used){
  const choices=[reading.title,reading.titleEcho,reading.titleTwist,reading.choiceMade,
    [reading.role,reading.keepsake].filter(Boolean).join('의 '),reading.verdict];
  for(const text of choices){
    if(typeof text!=='string'||!text.trim()||text.length>80)continue;
    if(!used.has(keyOf(text)))return text.trim();
  }
  // All alternatives have appeared before. Keep the repeated title distinguishable.
  const stem=reading.title.slice(0,60);
  for(let i=2;;i++)if(!used.has(keyOf(stem+' · 제'+i+'권')))return stem+' · 제'+i+'권';
}

const prefix = 'jeonsaeng.saved.v1.';
const validId = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id);

export function savedReading(id) {
  if (!validId(id)) return null;
  try {
    const record = JSON.parse(localStorage.getItem(prefix + id));
    if (record?.id !== id || !Number.isFinite(record.created) || !record.reading?.title || !Array.isArray(record.reading.paragraphs)) return null;
    record.reading.title=groundedTitle(record.reading);
    return record;
  } catch { return null; }
}

export function rememberCompleted(session) {
  if (session?.stage !== 'done' || !session.reading?.title || session.savedId) return session;
  try {
    const id = validId(session.requestId) ? session.requestId : crypto.randomUUID();
    const existing=savedReading(id);
    if(existing)return {...session,reading:{...session.reading,title:existing.reading.title},savedId:id};
    const used=new Set(listSavedReadings().map(r=>keyOf(r.reading.title)));
    const {titleEcho,titleTwist,...reading}=session.reading;
    reading.title=freshTitle(session.reading,used);
    const snapshot = readingSnapshot(reading, session.scenePick);
    const created = Number.isFinite(session.updated) ? session.updated : Date.now();
    localStorage.setItem(prefix + id, JSON.stringify({id, created, ...snapshot}));
    return {...session,reading,savedId:id};
  } catch { return session; }
}

export function saveReadingPick(id, pick) {
  const record = savedReading(id);
  if (!record || !['choiceMade','choiceOther','skip'].includes(pick)) return;
  try { localStorage.setItem(prefix + id, JSON.stringify({...record,pick})); } catch {}
}

export function listSavedReadings() {
  const records = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(prefix)) continue;
    const record = savedReading(key.slice(prefix.length));
    if (record) records.push(record);
  }
  return records.sort((a,b) => b.created - a.created);
}

export function removeSavedReading(id) {
  if (validId(id)) localStorage.removeItem(prefix + id);
}
