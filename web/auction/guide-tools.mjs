export function searchKey(str) {
  return str.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
}

export function filterPrices(entries, {query='', budget='', sort='', multiplier=1}) {
  const words=query.trim().split(/\s+/).map(searchKey).filter(Boolean);
  const limit=budget==='' ? Infinity : Number(budget);
  const visible=entries.filter(item=>(multiplier===1 ? item.price : Math.round(item.price*multiplier))<=limit &&
    words.every(word=>item.key.includes(word)));
  if (sort==='low') visible.sort((a,b)=>a.price-b.price);
  if (sort==='high') visible.sort((a,b)=>b.price-a.price);
  return visible;
}

export function coffeeCost(boxPrice, grams, dose) {
  if (![boxPrice,grams,dose].every(v=>Number.isFinite(v)&&v>0) || dose>grams) throw new RangeError('Invalid coffee dose');
  return {amount:Math.round(boxPrice*100*dose/grams)/100,cups:Math.floor(grams/dose),remaining:grams%dose};
}
