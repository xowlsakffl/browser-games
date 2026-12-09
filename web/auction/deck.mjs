function shuffle(values) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export function buildDeck(products, previousPair = []) {
  const byMatchup = new Map();
  for (const product of products) {
    if (!byMatchup.has(product.matchup)) byMatchup.set(product.matchup, []);
    byMatchup.get(product.matchup).push(product);
  }
  const pairs = [...byMatchup.entries()].sort(([a], [b]) => a - b).map(([, pair]) => {
    if (pair.length !== 2 || pair[0].price === pair[1].price) throw new Error('Invalid product matchup');
    return shuffle(pair.map(product => product.id));
  });
  const deck = previousPair.length ? shuffle(pairs) : [...pairs.slice(0, 5), ...shuffle(pairs.slice(5))];
  if (previousPair.length) {
    const index = deck.findIndex(pair => pair.every(id => !previousPair.includes(id)));
    if (index > 0) [deck[0], deck[index]] = [deck[index], deck[0]];
  }
  return deck.flat();
}
