import { auctionHost, auctionOrigin, indexNowKey } from '../worker/auction-domain.mjs';

// 최초 공개 때는 사이트맵 전체를, 이후에는 인수로 지정한 변경된 주소만 알린다.
async function liveFile(path) {
  const response = await fetch(auctionOrigin + path, {redirect:'error',signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw new Error(`${path} 응답 오류 ${response.status}`);
  return response.text();
}

const keyLocation = '/' + indexNowKey + '.txt';
const proof = await liveFile(keyLocation);
if (proof.trim() !== indexNowKey) throw new Error('도메인 소유 확인 파일이 일치하지 않습니다.');
const sitemap = await liveFile('/sitemap.xml');
const pages = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
const changed = process.argv.slice(2);
const urlList = changed.length ? [...new Set(changed.map(path => new URL(path,auctionOrigin).href))] : [...pages];
if (!urlList.length || urlList.some(url => new URL(url).origin !== auctionOrigin || !pages.has(url))) {
  throw new Error('공개 사이트맵에 있는 게임 주소만 제출할 수 있습니다.');
}
const response = await fetch('https://api.indexnow.org/indexnow',{
  method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},
  body:JSON.stringify({host:auctionHost,key:indexNowKey,keyLocation:auctionOrigin+keyLocation,urlList}),
  signal:AbortSignal.timeout(15000)
});
if (![200,202].includes(response.status)) throw new Error(`검색 알림 제출 오류 ${response.status}`);
console.log(`검색엔진에 주소 ${urlList.length}개를 제출했습니다. 응답 코드 ${response.status}.`);
