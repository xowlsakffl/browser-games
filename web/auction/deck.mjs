function shuffle(values) {
  for (let end = values.length - 1; end > 0; end--) {
    const index = Math.floor(Math.random() * (end + 1));
    [values[index], values[end]] = [values[end], values[index]];
  }
  return values;
}

export function buildDeck(lots, previousPair = []) {
  const groups = new Map();
  for (const lot of lots) {
    if (!groups.has(lot.category)) groups.set(lot.category, []);
    groups.get(lot.category).push(lot);
  }
  const half = lots.length / 2;
  // In a circle of 100, two positions 50 apart cannot belong to the same
  // contiguous category when no category has more than 50 entries.
  const circle = shuffle([...groups.values()]).flatMap(group => shuffle(group));
  const pairs = circle.slice(0, half).map((lot, i) => [lot, circle[i + half]]);
  for (const pair of pairs) {
    if (pair[0].price !== pair[1].price) continue;
    const partner = pairs.find(([left, right]) =>
      left.price !== pair[0].price && right.price !== pair[0].price &&
      left.category !== pair[1].category && right.category !== pair[0].category);
    if (!partner) throw new Error('Cannot pair the catalog without a tie');
    [pair[1], partner[1]] = [partner[1], pair[1]];
  }
  shuffle(pairs);
  const canOpen = pair => pair.every(lot => !previousPair.includes(lot.id));
  const openers = pairs.filter(pair => canOpen(pair) && pair.some(lot => lot.photoKind !== 'reference'));
  const first = openers.find(pair => pair.some(lot => lot.openingPick)) || openers[0] || pairs.find(canOpen);
  const index = pairs.indexOf(first);
  [pairs[0], pairs[index]] = [pairs[index], pairs[0]];
  return pairs.flatMap(pair => shuffle(pair).map(lot => lot.id));
}
