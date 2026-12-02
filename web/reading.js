import { surveyVersion } from './survey.js';

async function fetchReading(answers,signal,requestId) {
  let response;
  try {
    response=await fetch('./api/reading',{
      method:'POST',headers:{'Content-Type':'application/json','X-Reading-Id':requestId,'X-Survey-Version':String(surveyVersion)},
      body:JSON.stringify({answers}),signal
    });
  } catch(error) {
    if(signal.aborted)throw error;
    const disconnected=new Error('서버에 연결되지 않았어요. 인터넷 연결을 확인하고 다시 시도해주세요.');
    disconnected.autoRetryAfterMs=1000;
    throw disconnected;
  }
  const data=await response.json().catch(()=>null);
  if(!response.ok||!data?.reading){
    const error=new Error(data?.error||'서버 AI가 응답하지 않았습니다. 잠시 후 다시 시도해주세요.');
    error.reviewInput=response.status===422;
    error.receivedResponse=typeof data?.error==='string';
    error.autoRetryAfterMs=data?.autoRetryAfterMs;
    if(!data && [502,503,504].includes(response.status))error.autoRetryAfterMs=1000;
    error.quotaCode=data?.code;
    throw error;
  }
  const reading=data.reading;
  return {...reading,reverseChoices:Math.random()<0.5,engine:'서버 AI'};
}

function waitToRetry(ms,signal) {
  return new Promise((resolve,reject)=>{
    signal.throwIfAborted();
    const timer=setTimeout(()=>{
      signal.removeEventListener('abort',cancel);
      resolve();
    },ms);
    function cancel(){clearTimeout(timer);reject(signal.reason);}
    signal.addEventListener('abort',cancel,{once:true});
  });
}

export async function generateReading(answers,signal,requestId,{onRecovery,allowRecovery=true}={}) {
  const id=requestId || crypto.randomUUID();
  try {
    return await fetchReading(answers,signal,id);
  } catch(error) {
    const delay=error.autoRetryAfterMs;
    if(signal.aborted || !allowRecovery || !Number.isFinite(delay) || delay<0 || delay>10000)throw error;
    // A lost browser response can hide a successful request. Replay only its existing ID.
    const nextId=error.receivedResponse ? crypto.randomUUID() : id;
    onRecovery?.(nextId);
    await waitToRetry(delay,signal);
    signal.throwIfAborted();
    return fetchReading(answers,signal,nextId);
  }
}

