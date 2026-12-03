import { readFile, readdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { auctionOrigin, auctionPagePath } from '../worker/auction-domain.mjs';

const games = {
  reading: {
    image: '/assets/scribe.jpg',
    ko: ['전생록', '아홉 가지 선택으로 내 전생 직업과 그날의 결말을 만나봐.'],
    en: ['Jeonsaengrok · Past Life', 'Discover your life in Korean history through nine choices. In Korean.']
  },
  auction: {
    image: '/auction/media/nes-glove.jpg',
    ko: ['얼마에 팔렸게?', '실제 경매 물건 두 개 중 어느 쪽이 더 비싸게 팔렸을까?'],
    en: ['What Did It Sell For?', 'Which of these two objects fetched more at auction?']
  }
};

export function gameLinks(lang, surface, standalone = false) {
  const onAuction = surface.startsWith('auction');
  const order = onAuction ? ['reading', 'auction'] : ['auction', 'reading'];
  const auctionGame = standalone ? auctionPagePath(lang) : (onAuction ? '/auction/' : auctionOrigin + '/') + (lang === 'en' ? 'en/' : '');
  const urls = {
    reading: standalone ? 'https://jeonsaengrok.com/#reading' : '/#reading',
    auction: surface === 'auction-game' ? '#heading' : auctionGame
  };
  const cards = order.map(id => {
    const { image, [lang]: [name, description] } = games[id];
    return `    <a class="discovery-card game-${id}" href="${urls[id]}"${id === 'reading' ? ' hreflang="ko"' : ''}>
      <img src="${image}" alt="" width="88" height="80" loading="lazy" decoding="async">
      <span class="discovery-copy"><strong>${name}</strong><span>${description}</span></span>
    </a>`;
  });
  return `<nav class="game-discovery" aria-labelledby="game-discovery-title">
  <h2 id="game-discovery-title">${lang === 'en' ? 'More to play' : '다른 거 해보기'}</h2>
  <div class="discovery-list">
${cards.join('\n')}
  </div>
</nav>`;
}

// Refresh the navigation in the authored reading pages without rewriting their content.
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const web = new URL('../web/', import.meta.url);
  const stories = await readdir(new URL('stories/', web));
  const pages = ['index.html', 'result.html', 'friend.html', 'past-life.html', 'records.html',
    ...stories.filter(name => name.endsWith('.html')).map(name => 'stories/' + name)];
  for (const name of pages) {
    const file = new URL(name, web);
    const original = await readFile(file, 'utf8');
    const newline = original.includes('\r\n') ? '\r\n' : '\n';
    const nav = gameLinks('ko', 'reading').replaceAll('\n', newline);
    const oldNav = /<nav class="game-discovery"[\s\S]*?<\/nav>/;
    let page = oldNav.test(original) ? original.replace(oldNav, nav) : original.replace('</main>', '</main>' + newline + '  ' + nav);
    if (!page.includes('href="/game-links.css"')) {
      page = page.replace('</head>', '  <link rel="stylesheet" href="/game-links.css">' + newline + '</head>');
    }
    if (page !== original) await writeFile(file, page);
  }
}
