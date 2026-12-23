import { compactSitemap, sitemapResponse, noteSitemapFetch, sitemapStatus } from './auction-sitemaps.mjs';
import { matchupStats } from './matchup-stats.mjs';
import { recordAuctionProgress } from './auction-progress.mjs';

export const auctionHost = 'howmuch.win';
export const auctionOrigin = 'https://' + auctionHost;
export const originalHost = 'jeonsaengrok.com';
export const internalPrefix = '/_howmuch/';
// IndexNow는 도메인 루트에서 공개 키 파일을 읽어 소유를 확인한다.
export const indexNowKey = 'fab5d3b06fce4484af5e59e61658f4f0';

export function auctionPagePath(lang, page = '') {
  // /는 언어별로 이동하는 진입점이다. 대체 언어도 리디렉션 없는 대표 주소로 연결한다.
  if (lang === 'x-default') lang = 'en';
  if (!page) return lang === 'en' ? '/en/' : '/ko/';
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
  return match ? auctionPagePath(match[1], match[2] ? 'products' : '') : null;
}

const minimalXML = compactSitemap(auctionOrigin, auctionPagePath);

export async function serveAuction(request, env, ctx) {
  const url = new URL(request.url);
  if (url.origin === auctionOrigin && url.pathname === '/api/auction/matchups') return matchupStats(request, env.DB);
  if (url.origin === auctionOrigin && url.pathname === '/api/auction/progress') return recordAuctionProgress(request, env.DB);
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const alias = legacyDestination(url.pathname);
  let path = alias || url.pathname;
  const oldGuide = /^\/(en\/)?records(?:\/([a-z0-9-]+))?(?:\/index\.html|\/)?$/.exec(path);
  if (oldGuide) {
    const prefix = oldGuide[1] ? '/en/' : '/';
    const slug = oldGuide[2];
    if (!slug) path = prefix + 'products/';
    else if (slug === 'curiosities') path = prefix + 'products/specimens/';
    else if (['games-and-tech','film','music','sports','art-and-history','wizard-of-oz-ruby-slippers','tom-hanks-big-tuxedo','steve-jobs-birkenstock-sandals','shohei-ohtani-50-50-home-run-ball','sealed-super-mario-64','sealed-first-generation-iphone'].includes(slug)) {
      const locale = oldGuide[1] ? 'en' : 'ko';
      const text = locale === 'en' ? 'This auction page has retired. Play Which Costs More?' : '이 경매 페이지는 종료됐어요. 뭐가 더 비쌀까? 게임하기';
      return new Response('<!doctype html><html lang="'+locale+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+text+'</title><p><a href="'+auctionPagePath(locale)+'">'+text+'</a></p></html>',{status:410,headers:{'Content-Type':'text/html; charset=utf-8'}});
    } else return new Response(null,{status:404});
  }
  if (path.endsWith('/index.html')) path = path.slice(0, -10);
  if (/^\/(?:ko|en|(?:en\/)?(?:daily|(?:privacy|products|matchups)(?:\/[a-z0-9-]+)?))$/.test(path)) path += '/';
  path = path.replace(/^\/(en\/)?matchups\/black-pebble-vs-gold-crocodile\/$/, '/$1matchups/murchison-meteorite-vs-gold-crocodile/');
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
  if (['/ads.txt','/'+indexNowKey+'.txt','/public-ads.js','/game-links.css','/assets/scribe.jpg','/assets/sans.woff2','/auction/price-tag.svg','/auction/share-ko.jpg','/auction/share-en.jpg','/auction/favicon.ico','/auction/apple-touch-icon.png'].includes(path) ||
      /^\/auction\/(?:game\.(?:js|css)|(?:copy|deck|daily|challenge|progress|currency|guide-currency|guide-tools|language|first-picks)\.mjs|products\.json|products\/[\w-]+\.jpg)$/.test(path)) return env.ASSETS.fetch(request);
  if (path === '/api/auction/sitemap-status') return sitemapStatus(env.DB);
  if (['/pages.xml','/sitemap.xml','/sitemap.txt'].includes(path)) {
    const assetURL = new URL(internalPrefix+path.slice(1),auctionOrigin);
    const response = await sitemapResponse(path,request.method,minimalXML,env.ASSETS,assetURL)
      .catch(()=>new Response(null,{status:503,headers:{'Retry-After':'120'}}));
    ctx?.waitUntil(noteSitemapFetch(env.DB,request,path,response.status).catch(()=>{}));
    return response;
  }
  if (['/robots.txt','/naver4f8230199d6f176eecae939416fad195.html'].includes(path)) {
    url.pathname = internalPrefix + path.slice(1);
  }
  else if (path === '/ko/' || /^\/(?:en\/)?(?:(?:daily|(?:privacy|products|matchups)(?:\/[a-z0-9-]+)?)\/)?$/.test(path)) {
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
