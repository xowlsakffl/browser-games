export function sharedPair(url, catalog) {
  const value = url.searchParams.get('duel');
  if (!value) return null;
  const ids = value.split('~');
  if (ids.length !== 2 || !ids.every(id => catalog.has(id))) return null;
  return catalog.get(ids[0]).price !== catalog.get(ids[1]).price ? ids : null;
}

export function challengeUrl(pair) {
  const url = new URL('https://howmuch.win/');
  url.searchParams.set('duel', pair.join('~'));
  return url.href;
}

// Keep the exact left/right order. Product IDs also let us reject retired pairings.
export function sharedFive(url, catalog) {
  const five = url.searchParams.get('five');
  const beat = url.searchParams.get('beat');
  if (!five || !/^[0-5]$/.test(beat)) return null;
  const deck = five.split('~');
  if (deck.length !== 10 || new Set(deck).size !== 10) return null;
  for (let i = 0; i < deck.length; i += 2) {
    const a = catalog.get(deck[i]), b = catalog.get(deck[i+1]);
    if (!a || !b || a.matchup !== b.matchup || a.price === b.price) return null;
  }
  return {deck, beat:Number(beat)};
}

export function fiveUrl(picks) {
  const url = new URL('https://howmuch.win/');
  url.searchParams.set('five', picks.flatMap(pick => pick.pair).join('~'));
  url.searchParams.set('beat', picks.filter(pick => pick.correct).length);
  return url.href;
}

export function shareChallenge(pair, title, fallback) {
  return shareLink(challengeUrl(pair), title, fallback);
}

export async function shareLink(url, title, fallback) {
  if (navigator.share) {
    try {
      await navigator.share({title, text:title, url});
      return 'shared';
    } catch (error) {
      if (error.name === 'AbortError') return 'cancelled';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    fallback(url);
    return 'manual';
  }
}
