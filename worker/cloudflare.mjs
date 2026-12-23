import { api } from './api.mjs';
import { auctionHost, auctionOrigin, internalPrefix, legacyDestination, originalHost, serveAuction } from './auction-domain.mjs';

// Scope the reading markup to the Korean site, before it reaches crawlers.
const images={
  'seal.svg':'전생록 붉은 인장', 'scribe.jpg':'장부를 쓰는 서기의 초상', 'price-tag.svg':'가격 맞히기 게임의 가격표',
  'era-early.jpg':'구석기부터 청동기까지 선사시대 이야기의 배경 풍경',
  'era-ancient.jpg':'고대 왕국과 고려를 무대로 한 전생 이야기의 풍경',
  'era-joseon.jpg':'조선 시대 전생 이야기의 배경 풍경', 'era-modern.jpg':'개항기와 일제강점기 이야기의 배경 풍경',
  'era-recent.jpg':'광복 이후 한국을 배경으로 한 전생 이야기의 풍경'
};
const measures=new Set(["survey_start","survey_half","survey_complete","generate_request","generate_success","generate_error","share","share_copy","card_download","record_download","shared_open","duo_create","duo_join","duo_result","job_start","job_complete","match_start","match_complete"]);
export function readingPage(response,path){
  if(response.status!==200||!response.headers.get('content-type')?.includes('text/html'))return response;
  const story=path.startsWith('/stories/');
  const rewrite=new HTMLRewriter()
    .on('head',{element(e){e.prepend('<script src="/play-metrics.js" defer></script>',{html:true});}})
    .on('img',{element(e){
      const src=e.getAttribute('src')||'';
      const desc=images[src.split('/').pop()];
      if(!e.getAttribute('alt')?.trim()&&typeof desc==='string')e.setAttribute('alt',desc);
    }});
  if(story||['/records.html','/past-life.html'].includes(path)){
    rewrite.on('main',{element(e){e.append('<nav class="reading-picks" aria-label="전생 놀이" style="display:flex;gap:12px 22px;flex-wrap:wrap;padding:20px 0"><a href="/past-life-job.html">전생 직업 테스트</a><a href="/past-life-match.html">전생 궁합 테스트</a><a href="/loyalty.html">친구 의리 테스트</a></nav>',{html:true});}});
  }
  return rewrite.transform(response);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith(internalPrefix)) return new Response(null,{status:404});
    if (url.hostname === auctionHost || url.hostname === 'www.' + auctionHost) return serveAuction(request, env, ctx);
    if (url.hostname === originalHost && env.AUCTION_DOMAIN_LIVE === '1' && ['GET','HEAD'].includes(request.method)) {
      const destination = legacyDestination(url.pathname);
      if (destination) return Response.redirect(auctionOrigin + destination + url.search, 308);
      if (url.pathname === '/sitemap.xml') {
        const movedSitemap = new URL(internalPrefix + 'original-sitemap.xml',url);
        return env.ASSETS.fetch(new Request(movedSitemap, request));
      }
    }
    const publicHttp = url.hostname === 'jeonsaengrok.com' && url.protocol === 'http:';
    const indexAlias = url.pathname === '/index.html' && ['GET', 'HEAD'].includes(request.method);
    if (publicHttp || indexAlias) {
      if (publicHttp) url.protocol = 'https:';
      if (indexAlias) url.pathname = '/';
      return Response.redirect(url.toString(), 308);
    }
    if (url.hostname === originalHost && url.pathname === '/favicon.ico' && ['GET', 'HEAD'].includes(request.method)) {
      return new Response(request.method === 'HEAD' ? null : sealIcon, {
        headers: {
          'Content-Type': 'image/x-icon',
          'Content-Length': String(sealIcon.byteLength),
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }
    if(url.hostname===originalHost&&url.pathname.startsWith('/api/measure/')){
      const allowed=request.method==='POST'&&request.headers.get('Origin')===url.origin&&!url.search&&measures.has(url.pathname.slice('/api/measure/'.length));
      return new Response(null,{status:allowed?204:404,headers:{'Cache-Control':'no-store'}});
    }
    if (url.pathname.startsWith('/api/')) {
      // This deployment has no Sites login. Only the Cloudflare edge supplies the visitor address.
      const apiRequest = new Request(request);
      apiRequest.headers.delete('oai-authenticated-user-id');
      return api(apiRequest, env);
    }
    if (['GET','HEAD'].includes(request.method) && /^\/auction(?:\/en)?(?:\/index\.html)?$/.test(url.pathname)) {
      url.pathname = url.pathname.replace(/\/index\.html$/, '') + '/';
      return Response.redirect(url.toString(), 308);
    }
    if (url.pathname === '/auction/' || url.pathname === '/auction/en/') url.pathname += 'index.html';
    if (url.pathname === '/') url.pathname = '/index.html';
    const response=await env.ASSETS.fetch(new Request(url, request));
    if(url.hostname===originalHost&&request.method==='GET'&&url.pathname.endsWith('.html')&&!url.pathname.startsWith('/auction/'))return readingPage(response,url.pathname);
    return response;
  }
};

// 48×48 ICO fallback for clients that request /favicon.ico directly (web/assets/seal.svg).
const sealIcon = Uint8Array.from(atob('AAABAAEAMDAQAAEABABoBgAAFgAAACgAAAAwAAAAYAAAAAEABAAAAAAAgAQAAAAAAAAAAAAAEAAAAAAAAAAAAAAAMkGfAD5OpgBLW6wAV2ezAGN0uQBvgcAAfI7GAIibzQCUp9QAobTaAK3B4QC5zucAxdruANLn9ADe9PsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABEREREREREREREREREREREREREAAAAAERERERERERERERERERERERERERERAAAAERERERERERERERERERERERERERERAAABEU3//////////////////////9QREAABEdgREREREREREREREREREREREY0REAABEfERERERERERERERERERERERER8REAABEfERERERERERERERERERERERER8REAABEfERERERERERERERERERERERER8REAABEfERERESVVVSJVVVIRERERERER8REAABEfEREREV///1X///dVVVVVVVVS8REAABEfEREREV///1X////////////18REAABEfERERESVX/1JVf//////////18REAABEfERJVVVVX/1ERX/dVV/91VVVS8REAABEfERX//////1VSX/URFf9RERER8REAABEfERX//////4/1X/URFf9RERER8REAABEfERJVVVVX/4/1X/URFf9RERER8REAABEfERJVVVVX/4/1X/URFf9RERER8REAABEfERX//////4/1X/URFf9RERER8REAABEfERX//////4/1X/URFf9RERER8REAABEfERJVVVVX/4/1X/VVV/91VVUh8REAABEfEREREREV/4/1X/j///////9R8REAABEfERJVVVVX/4/1X/j///////9R8REAABEfERX//////4/1X/ilV/91VVUh8REAABEfERX//////4/1X//0Ff9RERER8REAABEfERJVVVVVVV/1X//2Ff9RERER8REAABEfESVVVVVVVX/1X//5Ff9RERER8REAABEfEV/////////1X//8Ff9RERER8REAABEfEV/////////1X/z/Ff9RERER8REAABEfESVVWqVVVVVSX/r/Z/91VVIR8REAABEfERERb/YRERERX/f///////UR8REAABEfEREW//9hERERX/X///////UR8REAABEfERFv///2ERERX/XPx/91VVIR8REAABEfERb/9m//YRERX/Wf9f9RERER8REAABEfEW//YRb/9hERJVJv9/9RERER8REAABEfEW/2ERFv9hERERFP+v9RERER8REAABEfERZhEREWYREREREWRf9RERER8REAABEfERERERERERERERERElUhERER8REAABEfERERERERERERERERERERERER8REAABEfERERERERERERERERERERERER8REAABEdgREREREREREREREREREREREY0REAABEU3//////////////////////9QREAAAERERERERERERERERERERERERERERAAAAERERERERERERERERERERERERERERAAAAABEREREREREREREREREREREREREAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////////AAD///////8AAPgAAAAAHwAA4AAAAAAHAADgAAAAAAcAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADgAAAAAAcAAOAAAAAABwAA+AAAAAAfAAD///////8AAP///////wAA'), c => c.charCodeAt(0));
