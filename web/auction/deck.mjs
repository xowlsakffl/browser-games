// These tiers estimate how readily the pricier item can be recognized from its card.
const tiers = [
  [32,44,50,7,11,15,24,31,38,42,45,46,47],
  [2,9,14,17,19,22,23,28,30,34,35,37,40,43],
  [1,3,6,8,10,12,18,20,26,33,41,48,49],
  [4,5,13,16,21,25,27,29,36,39]
];
const priors = new Map(tiers.flatMap((ids, i) => ids.map(id => [id, [.85,.68,.52,.36][i]])));
export const minimumResponses = 30;
const openers = [32,44,50,24];
const surprises = [16,29,21,36];

function shuffle(list) {
  for (let i=list.length-1; i>0; i--) {
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}

export function matchupKey(ids) {
  return [...ids].sort().join('~');
}

export function expectedAccuracy(number, stats) {
  const prior=priors.get(number);
  if (prior===undefined) throw new Error('Missing difficulty for matchup '+number);
  if (!stats || !Number.isSafeInteger(stats.responses) || stats.responses<minimumResponses ||
      !Number.isSafeInteger(stats.correct) || stats.correct<0 || stats.correct>stats.responses) return prior;
  return (stats.correct+20*prior)/(stats.responses+20);
}

export function buildDeck(products, previousPair=[], stats={}) {
  const groups=new Map();
  for (const item of products) {
    if (!groups.has(item.matchup)) groups.set(item.matchup,[]);
    groups.get(item.matchup).push(item);
  }
  const pool=[];
  for (const [number,items] of groups) {
    if (items.length!==2 || items[0].price===items[1].price) throw new Error('Invalid matchup '+number);
    const ids=shuffle(items.map(p=>p.id));
    const score=expectedAccuracy(number,stats[matchupKey(ids)]) + (Math.random()-.5)*.10;
    pool.push({number,ids,score,high:items.some(p=>p.price>=150)});
  }
  pool.sort((a,b)=>b.score-a.score);
  function take(number) {
    const index=pool.findIndex(p=>p.number===number);
    if (index<0) throw new Error('Missing matchup '+number);
    return pool.splice(index,1)[0];
  }
  const starts=previousPair.length ? shuffle([...openers]) : openers;
  const first=take(starts.find(n=>pool.find(p=>p.number===n).ids.every(id=>!previousPair.includes(id))));
  const twist=take(previousPair.length ? shuffle([...surprises])[0] : surprises[0]);
  const opening=[first,...pool.splice(0,3)];
  opening.splice(1+Math.floor(Math.random()*2),0,twist);

  // Save three approachable matchups for the longer final stage.
  const breathers=pool.splice(0,3);
  // Spread the expensive objects across the nine remaining five-round blocks.
  const high=pool.filter(p=>p.high);
  const anchors=Array.from({length:9},(_,i)=>take(high[Math.floor((i+.5)*high.length/9)].number));
  const rounds=[...opening];
  for(let block=0; block<9; block++){
    const rest=block===3 || block===5 || block===7 ? breathers.shift() : null;
    const group=pool.splice(0,rest?3:4);
    if(rest) group.push(rest);
    shuffle(group);
    group.splice(1+Math.floor(Math.random()*3),0,anchors[block]);
    rounds.push(...group);
  }
  if(rounds.length!==50 || pool.length) throw new Error('Incomplete difficulty schedule');
  return rounds.flatMap(p=>p.ids);
}
