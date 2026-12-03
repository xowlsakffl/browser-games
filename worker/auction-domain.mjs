export const auctionHost = 'howmuch.win';
export const auctionOrigin = 'https://' + auctionHost;
export const originalHost = 'jeonsaengrok.com';
export const internalPrefix = '/_howmuch/';
// IndexNow는 도메인 루트에서 공개 키 파일을 읽어 소유를 확인한다.
export const indexNowKey = 'fab5d3b06fce4484af5e59e61658f4f0';

export function auctionPagePath(lang, page = '') {
  return '/' + (lang === 'en' ? 'en/' : '') + (page ? page + '/' : '');
}

export function legacyDestination(path) {
  const match = /^\/auction(?:\/(en))?(?:\/(?:index\.html|(records\.html))?)?$/.exec(path);
  return match ? auctionPagePath(match[1], match[2] ? 'records' : '') : null;
}

export async function serveAuction(request, env) {
  const url = new URL(request.url);
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const alias = legacyDestination(url.pathname);
  let path = alias || url.pathname;
  if (path.endsWith('/index.html')) path = path.slice(0, -10);
  if (/^\/(?:en|(?:en\/)?(?:privacy|records)(?:\/[a-z0-9-]+)?)$/.test(path)) path += '/';
  if (path !== url.pathname || url.hostname !== auctionHost || url.protocol !== 'https:') {
    url.protocol = 'https:'; url.host = auctionHost; url.pathname = path;
    return Response.redirect(url.href, 308);
  }
  if (path === '/favicon.ico' || path === '/apple-touch-icon.png') {
    url.pathname = '/auction' + path;
    return env.ASSETS.fetch(new Request(url,request));
  }
  if (['/ads.txt','/'+indexNowKey+'.txt','/public-ads.js','/game-links.css','/assets/scribe.jpg','/auction/gavel.svg','/auction/favicon.ico','/auction/apple-touch-icon.png'].includes(path) ||
      /^\/auction\/(?:game\.(?:js|css)|deck\.mjs|lots\.json|media\/[\w-]+\.jpg)$/.test(path)) return env.ASSETS.fetch(request);
  if (path === '/robots.txt' || path === '/sitemap.xml') url.pathname = internalPrefix + path.slice(1);
  else if (/^\/(?:en\/)?(?:(?:privacy|records)(?:\/[a-z0-9-]+)?\/)?$/.test(path)) url.pathname = internalPrefix + path.slice(1) + 'index.html';
  else return new Response('페이지를 찾을 수 없습니다. / Page not found.', {status:404});
  return env.ASSETS.fetch(new Request(url,request));
}
