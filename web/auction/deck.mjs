function shuffle(values) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

// Give each stretch of play a higher-priced listing while varying its position.
function mixRounds(pairs) {
  const highlights = [], others = [];
  for (const pair of shuffle(pairs)) {
    (pair.some(p => p.price >= 150) ? highlights : others).push(pair);
  }
  if (!highlights.length) return others;
  return highlights.flatMap((highlight, i) => {
    const start = Math.floor(i * others.length / highlights.length);
    const end = Math.floor((i + 1) * others.length / highlights.length);
    return shuffle([highlight, ...others.slice(start, end)]);
  });
}

export function buildDeck(products, previousPair = []) {
  const byMatchup = new Map();
  for (const product of products) {
    if (!byMatchup.has(product.matchup)) byMatchup.set(product.matchup, []);
    byMatchup.get(product.matchup).push(product);
  }
  const pairs = [...byMatchup.entries()].sort(([a], [b]) => a - b).map(([, pair]) => {
    if (pair.length !== 2 || pair[0].price === pair[1].price) throw new Error('Invalid product matchup');
    return shuffle(pair);
  });
  const deck = previousPair.length ? mixRounds(pairs) : [...pairs.slice(0, 5), ...mixRounds(pairs.slice(5))];
  if (previousPair.length) {
    const index = deck.findIndex(pair => pair.every(item => !previousPair.includes(item.id)));
    if (index > 0) [deck[0], deck[index]] = [deck[index], deck[0]];
  }
  return deck.flat().map(item => item.id);
}
