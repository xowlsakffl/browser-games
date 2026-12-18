// Run from the repository root. Only public Jeonsaengrok pages in the production sitemap qualify.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const origin = 'https://jeonsaengrok.com';
const key = 'fab5d3b06fce4484af5e59e61658f4f0';
const sitemap = await readFile('web/_howmuch/original-sitemap.xml', 'utf8');
const pages = new Map();
for (const [, value] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const url = new URL(value);
  if (url.origin !== origin || url.search || url.hash || url.username || url.password) throw Error('사이트맵 주소 오류');
  const file = 'web' + (url.pathname === '/' ? '/index.html' : url.pathname);
  if (file.endsWith('.html')) pages.set(file, url.href);
}
if ((await readFile('web/' + key + '.txt', 'utf8')).trim() !== key) throw Error('소유 확인 파일 오류');
const primary = ['web/index.html', 'web/past-life.html', 'web/records.html'];
if (!primary.every(file => pages.has(file))) throw Error('대표 페이지가 사이트맵에 없습니다.');
if (process.argv.includes('--check')) {
  console.log('전생록 공개 문서 ' + pages.size + '개의 제출 범위와 소유 확인 파일을 검사했습니다.');
  process.exit(0);
}

let files = primary;
if (process.env.GITHUB_EVENT_NAME === 'push') {
  const { before } = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (!/^[0-9a-f]{40}$/.test(before)) throw Error('비교 대상 커밋 오류');
  files = execFileSync('git', ['diff', '--name-only', '-z', '--diff-filter=ACMR', before, 'HEAD', '--', 'web'],
    { encoding: 'utf8' }).split('\0').filter(file => pages.has(file));
}
if (!files.length) {
  console.log('전생록의 공개 HTML 변경이 없어 검색 알림을 건너뜁니다.');
  process.exit(0);
}

async function live(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw Error(url + ' 응답 오류 ' + response.status);
  return response;
}

// Cloudflare deploys independently. Do not notify search engines while the old version is live.
const keyLocation = origin + '/' + key + '.txt';
const expected = await Promise.all(files.map(async file => {
  const html = await readFile(file, 'utf8');
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
  if (!head || /name=["']robots["'][^>]+noindex/i.test(head)) throw Error(file + ' 검색 설정 확인 필요');
  return { url: pages.get(file), tags: head.match(/<title>[^<]+<\/title>|<meta (?:name="description"|property="og:description")[^>]*>/gi) || [] };
}));
for (let attempt = 0; ; attempt++) {
  try {
    if ((await (await live(keyLocation)).text()).trim() !== key) throw Error('운영 사이트 소유 확인 실패');
    const deployed = await (await live(origin + '/sitemap.xml')).text();
    if (deployed.trim() !== sitemap.trim()) throw Error('사이트맵 배포 대기');
    for (const { url, tags } of expected) {
      const html = await (await live(url)).text();
      if (!tags.length || !tags.every(tag => html.includes(tag))) throw Error(url + ' 검색 정보 배포 대기');
    }
    const favicon = await live(origin + '/favicon.ico');
    const icon = Buffer.from(await favicon.arrayBuffer());
    if (icon.length < 22 || icon.readUInt32LE(0) !== 65536) throw Error('파비콘 배포 대기');
    break;
  } catch (error) {
    if (attempt >= 19) throw error;
    console.log(error.message);
    await delay(15000);
  }
}
const urlList = expected.map(item => item.url);
const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(origin).host, key, keyLocation, urlList }),
  signal: AbortSignal.timeout(20000)
});
if (![200, 202].includes(response.status)) throw Error('IndexNow 응답 오류 ' + response.status);
console.log('IndexNow 접수 ' + response.status, urlList);
