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

export async function shareChallenge(pair, title, fallback) {
  const url = challengeUrl(pair);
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
