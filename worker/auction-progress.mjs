export const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export async function readEvent(request, limit) {
  if (request.method !== 'POST') return new Response(null, {status:405, headers:{Allow:'POST'}});
  if (request.headers.get('Origin') !== new URL(request.url).origin) return new Response(null, {status:403});
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return new Response(null, {status:415});
  if (Number(request.headers.get('Content-Length')) > limit) return new Response(null, {status:413});
  if (!request.body) return new Response(null, {status:400});
  const reader = request.body.getReader(), decoder = new TextDecoder();
  let size = 0, body = '';
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return new Response(null, {status:413});
    }
    body += decoder.decode(value, {stream:true});
  }
  body += decoder.decode();
  let payload;
  try { payload = JSON.parse(body); } catch { return new Response(null, {status:400}); }
  return payload;
}

export async function recordAuctionProgress(request, db) {
  const payload = await readEvent(request, 160);
  if (payload instanceof Response) return payload;
  if (typeof payload?.id !== 'string' || !uuidV4.test(payload.id) || ![1,5,10].includes(payload.milestone)) return new Response(null, {status:400});
  await db.prepare(`INSERT INTO auction_progress (browser_id, milestone) VALUES (?, ?)
    ON CONFLICT (browser_id) DO UPDATE SET milestone = excluded.milestone
    WHERE excluded.milestone > auction_progress.milestone`).bind(payload.id, payload.milestone).run();
  return new Response(null, {status:204, headers:{'Cache-Control':'no-store'}});
}
