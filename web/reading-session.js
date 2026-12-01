import { rememberCompleted } from './saved-readings.js';

const key = 'jeonsaeng.reading-session.v1';
const maxAge = 60 * 60 * 1000;
export const readingVersion = 3;
export function clearSession(){sessionStorage.removeItem(key);}

export function readSession() {
  try{
    let value=JSON.parse(sessionStorage.getItem(key));
    if(!value)return null;
    if(value.version!==readingVersion){
      clearSession();
      if(value.stage!=='done' || !value.reading?.title)return null;
      const {reading,savedId,scenePick,updated,requestId}=value;
      value={version:readingVersion,stage:'done',draft:{},reading,savedId,scenePick,updated,requestId};
      value=rememberCompleted(value);
      sessionStorage.setItem(key,JSON.stringify(value));
    }
    if(!value.draft || Date.now()-value.updated>=maxAge){clearSession();return null;}
    return value;
  }catch{return null;}
}

export function writeSession(value){
  sessionStorage.setItem(key,JSON.stringify({...value,version:readingVersion,updated:Date.now()}));
}
