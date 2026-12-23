// Serve the compact feed from the Worker bundle, even if the static asset binding is unavailable.
import { topics } from '../tools/price-topics.mjs';
import { giftSlug } from '../tools/gift-guide.mjs';
import { features, groups } from '../tools/product-guides.mjs';

export function compactSitemap(origin, pagePath) {
  const slugs = ['', 'daily', 'products', ...Object.keys(groups).map(k=>'products/'+k), ...topics.map(t=>'products/'+t.slug), giftSlug,
    ...Object.keys(features).map(k=>'matchups/'+k), 'privacy'];
  const entries = ['ko','en'].flatMap(lang=>slugs.map(slug=>{
    const path = pagePath(lang,slug);
    if (!/^\/[a-z0-9/-]+$/.test(path)) throw new Error('Invalid canonical path');
    return '<url><loc>'+origin+path+'</loc></url>';
  }));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries.join('\n')+'\n</urlset>\n';
}

export async function sitemapResponse(path, method, compact, assets, assetURL) {
  const xml = path.endsWith('.xml');
  let data = compact;
  if (path !== '/pages.xml') {
    // Fetch the full file, never forwarding external validators or byte ranges.
    const source = await assets.fetch(new Request(assetURL));
    if (source.status !== 200) return new Response(null,{status:503,headers:{'Retry-After':'120'}});
    data = await source.text();
    if (xml ? !data.trimEnd().endsWith('</urlset>') : !data.startsWith('https://howmuch.win/')) {
      return new Response(null,{status:503,headers:{'Retry-After':'120'}});
    }
  }
  const bytes = new TextEncoder().encode(data);
  return new Response(method==='HEAD'?null:bytes,{headers:{
    'Content-Type':(xml?'application/xml':'text/plain')+'; charset=utf-8',
    'Content-Length':String(bytes.byteLength),
    'Cache-Control':'public, max-age=300, no-transform',
    'X-Content-Type-Options':'nosniff'
  }});
}

// Count only sitemap requests on Google's network. Labels are signals, not bot authentication.
// No IP, raw User-Agent, query string, cookie or per-request record is stored.
const schema = `CREATE TABLE IF NOT EXISTS sitemap_fetch_totals (
  path TEXT NOT NULL, agent TEXT NOT NULL, method TEXT NOT NULL, status INTEGER NOT NULL,
  hits INTEGER NOT NULL, last_hour TEXT NOT NULL, PRIMARY KEY (path, agent, method, status)
)`;
async function withTable(db, query) {
  try { return await query(); }
  catch (error) {
    if (!/no such table: sitemap_fetch_totals/i.test(error.message)) throw error;
    await db.prepare(schema).run();
    return query();
  }
}
export async function noteSitemapFetch(db, request, path, status) {
  if (!db || request.cf?.asn !== 15169) return;
  const ua=request.headers.get('user-agent') || '';
  const agent=/Google-InspectionTool/i.test(ua)?'inspection':/Googlebot/i.test(ua)?'googlebot':'other';
  await withTable(db, ()=>db.prepare(`INSERT INTO sitemap_fetch_totals (path,agent,method,status,hits,last_hour)
    VALUES (?,?,?,?,1,strftime('%Y-%m-%dT%H:00Z','now'))
    ON CONFLICT(path,agent,method,status) DO UPDATE SET hits=hits+1,last_hour=excluded.last_hour`)
    .bind(path,agent,request.method,status).run());
}

export async function sitemapStatus(db) {
  const headers={'Cache-Control':'public, max-age=30','X-Robots-Tag':'noindex'};
  try {
    const {results}=await withTable(db,()=>db.prepare(
      'SELECT path,agent,method,status,hits,last_hour FROM sitemap_fetch_totals ORDER BY path,agent,method,status'
    ).all());
    return Response.json({network:'AS15169',totals:results},{headers});
  } catch { return new Response(null,{status:503,headers}); }
}
