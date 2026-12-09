const endpoint='/api/auction/matchups';
const storeName='firstPicks';

export async function loadMatchupStats() {
  if(location.hostname!=='howmuch.win') return {};
  try {
    const response=await fetch(endpoint,{credentials:'omit',signal:AbortSignal.timeout(1200)});
    if(!response.ok) return {};
    const {matchups}=await response.json();
    return Object.fromEntries(matchups.map(row=>[row.key,row]));
  } catch { return {}; }
}

function openLedger(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('howmuch-matchup-answers',1);
    request.onupgradeneeded=()=>request.result.createObjectStore(storeName,{keyPath:'matchup'});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}

export function browserFirstPicks() {
  if(location.hostname!=='howmuch.win'||navigator.globalPrivacyControl||navigator.doNotTrack==='1') return null;
  let ledger, syncing=false, requested=false;
  async function transaction(mode,action){
    ledger ??= openLedger().catch(error=>{ledger=null;throw error;});
    const db=await ledger;
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(storeName,mode);
      let result;
      action(tx.objectStore(storeName),value=>{result=value;});
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error);
    });
  }
  async function sync(){
    requested=true;
    if(syncing) return;
    syncing=true;
    try {
      do {
        requested=false;
        const rows=await transaction('readonly',(store,done)=>{
          const req=store.getAll();req.onsuccess=()=>done(req.result);
        });
        for(const {matchup,token,choice} of rows){
          if(!choice) continue;
          const response=await fetch(endpoint,{method:'POST',credentials:'omit',keepalive:true,
            signal:AbortSignal.timeout(7000),headers:{'Content-Type':'application/json'},
            body:JSON.stringify({matchup,token,choice})});
          if(response.status!==204 && response.status!==422) return;
          // Acknowledged rows need only a local marker. A retired matchup cannot be retried.
          await transaction('readwrite',store=>store.put({matchup}));
        }
      } while(requested);
    } catch { /* Retry queued picks on the next answer, visit or reconnect. */ }
    finally {syncing=false;}
  }
  async function record(matchup,choice){
    try {
      // IndexedDB serializes read/write transactions for this store across tabs.
      await transaction('readwrite',store=>{
        const req=store.get(matchup);
        req.onsuccess=()=>{if(!req.result) store.add({matchup,choice,token:crypto.randomUUID()});};
      });
      await sync();
    } catch { /* Storage failures do not affect gameplay. */ }
  }
  window.addEventListener('online',sync);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) void sync();});
  void sync();
  return {record};
}
