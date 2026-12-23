import { api } from './api.mjs';
import { auctionHost, auctionOrigin, internalPrefix, legacyDestination, originalHost, serveAuction } from './auction-domain.mjs';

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
    return env.ASSETS.fetch(new Request(url, request));
  }
};

// 48×48 ICO fallback for clients that request /favicon.ico directly (web/assets/seal.svg).
const sealIcon = Uint8Array.from(atob('AAABAAEAMDAQAAEABABoBgAAFgAAACgAAAAwAAAAYAAAAAEABAAAAAAAgAQAAAAAAAAAAAAAEAAAAAAAAAAAAAAAMkGfAD5OpgBLW6wAV2ezAGN0uQBvgcAAfI7GAIibzQCUp9QAobTaAK3B4QC5zucAxdruANLn9ADe9PsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABEREREREREREREREREREREREREAAAAAERERERERERERERERERERERERERERAAAAERERERERERERERERERERERERERERAAABEU3//////////////////////9QREAABEdgREREREREREREREREREREREY0REAABEfERERERERERERERERERERERER8REAABEfERERERERERERERERERERERER8REAABEfERERERERERERERERERERERER8REAABEfERERESVVVSJVVVIRERERERER8REAABEfEREREV///1X///dVVVVVVVVS8REAABEfEREREV///1X////////////18REAABEfERERESVX/1JVf//////////18REAABEfERJVVVVX/1ERX/dVV/91VVVS8REAABEfERX//////1VSX/URFf9RERER8REAABEfERX//////4/1X/URFf9RERER8REAABEfERJVVVVX/4/1X/URFf9RERER8REAABEfERJVVVVX/4/1X/URFf9RERER8REAABEfERX//////4/1X/URFf9RERER8REAABEfERX//////4/1X/URFf9RERER8REAABEfERJVVVVX/4/1X/VVV/91VVUh8REAABEfEREREREV/4/1X/j///////9R8REAABEfERJVVVVX/4/1X/j///////9R8REAABEfERX//////4/1X/ilV/91VVUh8REAABEfERX//////4/1X//0Ff9RERER8REAABEfERJVVVVVVV/1X//2Ff9RERER8REAABEfESVVVVVVVX/1X//5Ff9RERER8REAABEfEV/////////1X//8Ff9RERER8REAABEfEV/////////1X/z/Ff9RERER8REAABEfESVVWqVVVVVSX/r/Z/91VVIR8REAABEfERERb/YRERERX/f///////UR8REAABEfEREW//9hERERX/X///////UR8REAABEfERFv///2ERERX/XPx/91VVIR8REAABEfERb/9m//YRERX/Wf9f9RERER8REAABEfEW//YRb/9hERJVJv9/9RERER8REAABEfEW/2ERFv9hERERFP+v9RERER8REAABEfERZhEREWYREREREWRf9RERER8REAABEfERERERERERERERERElUhERER8REAABEfERERERERERERERERERERERER8REAABEfERERERERERERERERERERERER8REAABEdgREREREREREREREREREREREY0REAABEU3//////////////////////9QREAAAERERERERERERERERERERERERERERAAAAERERERERERERERERERERERERERERAAAAABEREREREREREREREREREREREREAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////////AAD///////8AAPgAAAAAHwAA4AAAAAAHAADgAAAAAAcAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADAAAAAAAMAAMAAAAAAAwAAwAAAAAADAADgAAAAAAcAAOAAAAAABwAA+AAAAAAfAAD///////8AAP///////wAA'), c => c.charCodeAt(0));
