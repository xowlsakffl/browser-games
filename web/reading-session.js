import { questions, surveyVersion } from './survey.js';
import { rememberCompleted } from './saved-readings.js';

const key = 'jeonsaeng.reading-session.v1';
const maxAge = 60 * 60 * 1000;
export const readingVersion = surveyVersion;
export function clearSession(){sessionStorage.removeItem(key);}

export function readSession() {
  try{
    let value=JSON.parse(sessionStorage.getItem(key));
    if(!value)return null;
    if(value.version!==readingVersion){
      clearSession();
      const {reading,savedId,scenePick,updated,requestId}=value;
      const draft={};
      if(value.version===3 && Array.isArray(value.draft?.answers)){
        const old=value.draft.answers;
        draft.answers=questions.map(({options},i)=>i>0 && Number.isInteger(old[i]) && options[old[i]] ? old[i] : null);
        draft.step=0;
      }
      if(value.stage==='done' && reading?.title){
        value=rememberCompleted({version:readingVersion,stage:'done',draft,reading,savedId,scenePick,updated,requestId});
      }else if(draft.answers){
        value={version:readingVersion,draft,updated};
      }else{return null;}
      sessionStorage.setItem(key,JSON.stringify(value));
    }
    if(!value.draft || Date.now()-value.updated>=maxAge){clearSession();return null;}
    return value;
  }catch{return null;}
}

export function writeSession(value){
  sessionStorage.setItem(key,JSON.stringify({...value,version:readingVersion,updated:Date.now()}));
}
