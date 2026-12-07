import { recordAuctionProgress } from './auction-progress.mjs';

export const auctionHost = 'howmuch.win';
export const auctionOrigin = 'https://' + auctionHost;
export const originalHost = 'jeonsaengrok.com';
export const internalPrefix = '/_howmuch/';
// IndexNow는 도메인 루트에서 공개 키 파일을 읽어 소유를 확인한다.
export const indexNowKey = 'fab5d3b06fce4484af5e59e61658f4f0';

export function auctionPagePath(lang, page = '') {
  if (!page) return lang === 'x-default' ? '/' : lang === 'en' ? '/en/' : '/ko/';
  return '/' + (lang === 'en' ? 'en/' : '') + page + '/';
}

function preferredLanguage(request) {
  const saved = /(?:^|;\s*)__Host-howmuch_lang=(ko|en)(?:;|$)/.exec(request.headers.get('Cookie') || '');
  if (saved) return saved[1];

  const preferences = request.headers.get('Accept-Language') || '';
  let best = '', bestQuality = 0, hasLanguage = false;
  for (const entry of preferences.split(',')) {
    const match = /^\s*([a-z]{1,8})(?:-[a-z0-9]{1,8})*\s*(?:;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?\s*$/i.exec(entry);
    if (!match) continue;
    const lang = match[1].toLowerCase(), quality = Number(match[2] ?? 1);
    hasLanguage = true;
    if ((lang === 'ko' || lang === 'en') && quality > bestQuality) {
      best = lang;
      bestQuality = quality;
    }
  }
  if (hasLanguage) return best || 'en';
  return request.cf?.country === 'KR' ? 'ko' : 'en';
}

export function legacyDestination(path) {
  const match = /^\/auction(?:\/(en))?(?:\/(?:index\.html|(records\.html))?)?$/.exec(path);
  return match ? auctionPagePath(match[1], match[2] ? 'records' : '') : null;
}

export async function serveAuction(request, env) {
  const url = new URL(request.url);
  if (url.origin === auctionOrigin && url.pathname === '/api/auction/progress') return recordAuctionProgress(request, env.DB);
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const alias = legacyDestination(url.pathname);
  let path = alias || url.pathname;
  if (path.endsWith('/index.html')) path = path.slice(0, -10);
  if (/^\/(?:ko|en|(?:en\/)?(?:privacy|records)(?:\/[a-z0-9-]+)?)$/.test(path)) path += '/';
  if (path !== url.pathname || url.hostname !== auctionHost || url.protocol !== 'https:') {
    url.protocol = 'https:'; url.host = auctionHost; url.pathname = path;
    return Response.redirect(url.href, 308);
  }
  if (path === '/') {
    url.pathname = auctionPagePath(preferredLanguage(request));
    return new Response(null, {status:302, headers:{
      Location:url.href, 'Cache-Control':'private, no-store', Vary:'Accept-Language, Cookie'
    }});
  }
  if (path === '/favicon.ico' || path === '/apple-touch-icon.png') {
    url.pathname = '/auction' + path;
    return env.ASSETS.fetch(new Request(url,request));
  }
  if (['/ads.txt','/'+indexNowKey+'.txt','/public-ads.js','/game-links.css','/assets/scribe.jpg','/assets/sans.woff2','/auction/gavel.svg','/auction/favicon.ico','/auction/apple-touch-icon.png'].includes(path) ||
      /^\/auction\/(?:game\.(?:js|css)|(?:deck|challenge|progress)\.mjs|(?:retired-)?lots\.json|media\/[\w-]+\.jpg)$/.test(path)) return env.ASSETS.fetch(request);
  if (path === '/robots.txt' || path === '/sitemap.xml') url.pathname = internalPrefix + path.slice(1);
  else if (path === '/ko/' || /^\/(?:en\/)?(?:(?:privacy|records)(?:\/[a-z0-9-]+)?\/)?$/.test(path)) {
    if (url.searchParams.get('setlang') === '1') {
      url.searchParams.delete('setlang');
      const lang = path.startsWith('/en/') ? 'en' : 'ko';
      return new Response(null, {status:303, headers:{
        Location:url.href, 'Cache-Control':'private, no-store',
        'Set-Cookie':'__Host-howmuch_lang=' + lang + '; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax'
      }});
    }
    url.pathname = internalPrefix + path.slice(1) + 'index.html';
  }
  else return new Response('페이지를 찾을 수 없습니다. / Page not found.', {status:404});
  return env.ASSETS.fetch(new Request(url,request));
}
