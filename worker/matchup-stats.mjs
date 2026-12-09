import products from '../web/auction/products.json' with {type:'json'};
import { matchupKey } from '../web/auction/deck.mjs';
import { readEvent, uuidV4 } from './auction-progress.mjs';

const catalog=new Map();
const groups=Map.groupBy(products,p=>p.matchup);
for(const [number,pair] of groups){
  const key=matchupKey(pair.map(p=>p.id));
  catalog.set(key,{number,ids:pair.map(p=>p.id),winner:pair[0].price>pair[1].price?pair[0].id:pair[1].id});
}

export async function matchupStats(request,db) {
  if(request.method==='GET'){
    const {results}=await db.prepare('SELECT matchup, responses, correct FROM matchup_totals').all();
    const totals=new Map(results.map(row=>[row.matchup,row]));
    const matchups=Array.from(catalog,([key,{number}])=>{
      const {responses,correct}=totals.get(key) || {responses:0,correct:0};
      return {number,key,responses,correct,accuracyPct:responses?Math.round(correct*1000/responses)/10:null};
    });
    return Response.json({matchups},{headers:{'Cache-Control':'public, max-age=120'}});
  }
  if(request.method!=='POST') return new Response(null,{status:405,headers:{Allow:'GET, POST'}});
  const event=await readEvent(request,512);
  if(event instanceof Response) return event;
  if(request.headers.get('DNT')==='1' || request.headers.get('Sec-GPC')==='1') return new Response(null,{status:204});
  const pair=catalog.get(event?.matchup);
  if(typeof event?.token!=='string'||!uuidV4.test(event.token)||!pair||!pair.ids.includes(event.choice)) {
    return new Response(null,{status:422});
  }
  await db.prepare('INSERT INTO matchup_first_picks (matchup, token, correct) VALUES (?, ?, ?) ON CONFLICT (matchup, token) DO NOTHING')
    .bind(event.matchup,event.token,Number(event.choice===pair.winner)).run();
  return new Response(null,{status:204,headers:{'Cache-Control':'no-store'}});
}
