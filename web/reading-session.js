import { surveyVersion } from './survey.js';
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
      if(value.stage!=='done' || !reading?.title)return null;
      value=rememberCompleted({version:readingVersion,stage:'done',draft:{},reading,savedId,scenePick,updated,requestId});
      sessionStorage.setItem(key,JSON.stringify(value));
    }
    if(!value.draft || Date.now()-value.updated>=maxAge){clearSession();return null;}
    // Older completed sessions still carry the last page of the submitted questionnaire.
    if(value.stage==='done') value.draft={};
    return value;
  }catch{return null;}
}

export function writeSession(value){
  sessionStorage.setItem(key,JSON.stringify({...value,version:readingVersion,updated:Date.now()}));
}
