// These tiers estimate how readily the pricier item can be recognized from its card.
const tiers = [
  [14,19,20,24,31,32,34,37,40,41,43,44,46],
  [2,6,7,9,12,15,17,23,28,30,33,35,38,42,45,50],
  [1,3,5,8,10,11,13,16,22,26,29,48,49],
  [4,18,21,25,27,36,39,47]
];
const priors = new Map(tiers.flatMap((ids, i) => ids.map(id => [id, [.85,.68,.52,.36][i]])));
export const minimumResponses = 30;
const openers = [14,32,41,43,46];
const surprises = [1,3,16,25,36,39];
// Curated from the photos: the more unassuming object wins against a plausible favorite.
const reversals = new Set([1,3,8,9,16,18,21,22,23,25,26,27,29,30,36,39,47,48]);

function shuffle(list) {
  for (let i=list.length-1; i>0; i--) {
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}

export function reviewDeck(log) {
  return shuffle(log.filter(p=>!p.correct)).flatMap(p=>shuffle([...p.pair]));
}

export function matchupKey(ids) {
  return [...ids].sort().join('~');
}

// Each of the three sets has 50 equivalent difficulty slots. A pairing keeps
// its own number and statistics even when it moves to another set on replay.
const slot = number => (number-1)%50+1;

export function expectedAccuracy(number, stats) {
  const prior=Number.isInteger(number)&&number>=1&&number<=150 ? priors.get(slot(number)) : undefined;
  if (prior===undefined) throw new Error('Missing difficulty for matchup '+number);
  if (!stats || !Number.isSafeInteger(stats.responses) || stats.responses<minimumResponses ||
      !Number.isSafeInteger(stats.correct) || stats.correct<0 || stats.correct>stats.responses) return prior;
  return (stats.correct+20*prior)/(stats.responses+20);
}

export function buildSeries(products, previousPair=[], stats={}) {
  const groups=new Map();
  for (const item of products) {
    if (!groups.has(item.matchup)) groups.set(item.matchup,[]);
    groups.get(item.matchup).push(item);
  }
  const buckets=Array.from({length:50},()=>[]);
  for (const [number,items] of groups) {
    if (items.length!==2 || items[0].price===items[1].price) throw new Error('Invalid matchup '+number);
    const ids=shuffle(items.map(p=>p.id));
    const score=expectedAccuracy(number,stats[matchupKey(ids)]) + (Math.random()-.5)*.10;
    const position=slot(number);
    buckets[position-1].push({number:position,ids,score,high:items.some(p=>p.price>=150),added:number>50});
  }
  for(const choices of buckets){
    if(choices.length!==3)throw new Error('Incomplete rotation');
    shuffle(choices);
  }
  // Leave all 150 pairings playable and guarantee fresh material within three rounds.
  const firstTwist=shuffle([...surprises])[0];
  const options=buckets[firstTwist-1];
  if(!options[0].added) [options[0],options[1]]=[options[1],options[0]];
  return [0,1,2].map(index=>schedule(buckets.map(choices=>choices[index]),previousPair,index===0?firstTwist:null));
}

function schedule(pool,previousPair,firstTwist){
  pool.sort((a,b)=>b.score-a.score);
  function take(number) {
    const index=pool.findIndex(p=>p.number===number);
    if (index<0) throw new Error('Missing matchup '+number);
    return pool.splice(index,1)[0];
  }
  const starts=shuffle([...openers]);
  const first=take(starts.find(n=>pool.find(p=>p.number===n).ids.every(id=>!previousPair.includes(id))));
  const twist=take(firstTwist??shuffle([...surprises])[0]);
  const opening=[first,...pool.splice(0,3)];
  opening.splice(1+Math.floor(Math.random()*2),0,twist);

  // Save three approachable matchups for the longer final stage.
  const breathers=pool.splice(0,3);
  // Pick across the difficulty range so the reversals also get harder as the game goes on.
  const contrasts=pool.filter(p=>p.high && reversals.has(p.number));
  const anchors=Array.from({length:9},(_,i)=>take(contrasts[Math.floor((i+.5)*contrasts.length/9)].number));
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

export function buildDeck(products,previousPair=[],stats={}) {
  return buildSeries(products,previousPair,stats)[0];
}
