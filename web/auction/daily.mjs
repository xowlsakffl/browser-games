// These columns rotate independently. A week has no repeated products.
// Keep the names in stable order so an older date link replays the same quiz.
const rows = [
  // A familiar price gap to get started.
  ['human-dog-bed giraffe-chandelier turtle-bookcase scissor-lamp horse-lamp cactus-rack floating-planter',
   'grass-soda chicken-diaper racing-feet moose-poop-earrings potato-mail scorpion-lollipop cat-unicorn-horn space-ice-cream'],
  // Objects that look cheap but beat the likely favorite.
  ['cork-stool cardboard-chair toilet-brush silver-pencil toothbrush-cup silver-ethernet clothespin-bench mountain-stone',
   'titanium-yoyo gold-popcorn tactical-baby-carrier pet-golf-cover screwdriver-ring sea-monkey-suite cat-bridge'],
  // Food vs improbable keepsakes.
  ['elephant-coffee jerky-bouquet melon gummy-python century-vinegar miracle-berry kitten-perfume',
   'jobs-thread duck-cheeto car-paint tumbleweed mammoth-muscle moon-meteorite hollywood-wood dinosaur-poop'],
  // A luxury round.
  ['apollo-foil-square dino-skin newton-the tungsten-cube cash-bag hot-dog-bag monster-game',
   'pill-weight laundry-chair lobster-cabbage horn-smoke spinning-chair croissant-lamp photo-toaster croc-box'],
  // Small absolute price gaps make the last pick count.
  ['brick-mail cat-cult bob-ross-planter yodelling-pickle useless-box earwax-candle-box endless-yodel-card van-gogh-doll',
   'lobster-perfume bacon-wrapping-paper sea-monkey-diploma squirrel-horse-head cat-wine t-rex-rock titanic-coal']
].map(columns=>columns.map(s=>s.split(' ')));

// Keep old challenge dates intact. Alternate two pools of 56 days. The
// opening and the early reversal stay intact, three categories get new pairs.
const extraRows = [
  ['box-12-15-giant-japanese-strawberries 600-ml-marsh-snail-vinegar ounce-albino-sturgeon-caviar 500-edible-cherry-leaves kilo-hand-dived-sea-lettuce five-seven-japanese-pears kilo-preserved-cherry-blossoms',
   'stone-sold-as-dinosaur-gastrolith trilobite-fossil-devonian slice-tree-survived-tunguska-blast wood-grown-seed-orbited-moon 300-million-year-old-fossil-tree real-beetle-riding-motorbike giant-panda-skull-replica 300-million-year-old-fossil-dropping'],
  ['backless-wooden-stool translucent-purple-mushroom-sculpture black-wooden-whale-shelf brass-hand-holding-wall-light beaded-picture-scattered-pills acrylic-hand-grasping-at-thin-air plant-stand-carved-look-like-roots',
   'narwhal-skull-replica-its-tusk wooden-henhouse-fenced-yard 1-5-inch-tall-metal-tetrahedron 1-8-kg-tin-golden-caviar grey-metal-ball-just-5-5 about-15-lb-bone-ribeye two-taxidermy-rats-balancing-ball 100-pounds-beef-retired-dairy-cow'],
  ['emergency-frog-sound-machine shrimp-finger-puppets pocket-audience-at-push-button racing-rubber-chickens emotional-support-rubber-chicken squirrel-office-desk racing-cats-loaf-position squawking-pigeon-toy',
   'planter-standing-duck-feet lounging-capybara-toothbrush-holder circular-saw-pizza-cutter five-clothes-hanger-paper-clips string-glowing-pickles steam-breathing-microwave-dragon emergency-underpants-dispenser']
].map(columns=>columns.map(s=>s.split(' ')));
const expandedFrom=Date.parse('2026-12-22')/86400000;

export function seoulDay(now=Date.now()) {
  return new Date(now+9*3600000).toISOString().slice(0,10);
}

export function dailyQuiz(url,catalog,today=seoulDay()) {
  const day=url.searchParams.get('day'), beat=url.searchParams.get('beat');
  const valid=/^\d{4}-\d{2}-\d{2}$/.test(day) && day>='2026-12-21' && day<=today &&
    Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10)===day;
  const date=valid?day:today;
  const n=Math.floor(Date.parse(date)/86400000);
  // Vary the order of the two middle questions and both sides independently of language.
  const order=[0,1,2,3,4];
  if(n%2) [order[1],order[2]]=[2,1];
  // Shuffle winning sides once per date. The last answer should not be predictable.
  let seed=n;
  function random(limit) {
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return Math.floor(limit*seed/4294967296);
  }
  const sides=[0,1,random(2),random(2),random(2)];
  for(let i=sides.length-1;i>0;i--){
    const j=random(i+1);
    [sides[i],sides[j]]=[sides[j],sides[i]];
  }
  const deck=order.flatMap(i=>{
    const expanded=n>=expandedFrom && Math.floor((n-expandedFrom)/56)%2===0;
    const [a,b]=expanded&&i>=2?extraRows[i-2]:rows[i];
    const pair=[a[(n+3*i)%a.length],b[(n+5*i)%b.length]];
    const winner=catalog.get(pair[0]).price>catalog.get(pair[1]).price?0:1;
    return sides[i]===winner?pair:pair.reverse();
  });
  return {deck,date,beat:valid && /^[0-5]$/.test(beat)?Number(beat):null};
}

export function dailyUrl(lang,date,score) {
  const url=new URL(lang==='en'?'/en/daily/':'/daily/','https://howmuch.win');
  url.searchParams.set('day',date);
  url.searchParams.set('beat',score);
  return url.href;
}

// Give scale to the warm-up, and explain the unassuming object in the reversal.
const quantities = {
  'grass-soda':['잔디 맛 탄산음료','병','bottles of grass soda'],
  'chicken-diaper':['닭 기저귀','개','chicken diapers'],
  'racing-feet':['달리는 맨발 장난감','세트','sets of racing feet'],
  'moose-poop-earrings':['무스 똥 귀걸이','쌍','pairs of moose poop earrings'],
  'potato-mail':['감자 편지','통','potato letters'],
  'scorpion-lollipop':['전갈 사탕','개','scorpion lollipops'],
  'cat-unicorn-horn':['고양이용 유니콘 뿔','개','unicorn horns for cats'],
  'space-ice-cream':['우주 아이스크림','개','freeze-dried ice cream sandwiches']
};
const twists = {
  'mountain-stone':['이긴 건 돌이야. 산맥처럼 생긴 이 수석에 전시용 받침까지 포함한 가격이야.','The stone wins. Its mountain range comes with a display stand.'],
  'toilet-brush':['변기솔이 이겼어. 솔을 꽂아 두는 황동 통에 송아지가죽까지 입혔거든.','The toilet brush wins. Its brass holder is wrapped in calfskin.'],
  'silver-pencil':['연필이 이겼어. 은으로 만든 뚜껑 안에 연필깎이까지 들어 있어.','The pencil wins. Its silver cap hides a tiny sharpener.'],
  'toothbrush-cup':['칫솔꽂이가 이겼어. 몸통을 누빈 가죽으로 감쌌어.','The toothbrush holder wins. It wears a quilted leather jacket.'],
  'cork-stool':['병마개처럼 생긴 의자가 이겼어. 통코르크를 깎아 만든 디자이너 가구야.','The cork wins. It’s a designer stool carved from solid cork.'],
  'clothespin-bench':['빨래집게가 이겼어. 길이 190cm짜리 삼나무 벤치야.','The clothespin wins. It’s a cedar bench almost two metres long.'],
  'cardboard-chair':['골판지 의자가 이겼어. 건축가 프랭크 게리가 골판지를 겹겹이 붙여 설계했어.','Cardboard wins. Frank Gehry designed this chair with layers of corrugated cardboard.'],
  'silver-ethernet':['랜선이 이겼어. 연결하는 기기는 따로 사야 해.','The Ethernet cable wins. Computers sold separately.']
};
export function dailyLine(winner,other,lang){
  const ko=lang==='ko', units=quantities[other.id];
  if(units){
    const count=Math.floor(Math.round(winner.price*100)/Math.round(other.price*100)).toLocaleString(ko?'ko-KR':'en-US');
    return ko?winner.name+' 값이면 '+units[0]+' '+count+units[1]+'!':
      'The pricier item costs enough to buy '+count+' '+units[2]+'.';
  }
  return twists[winner.id]?.[ko?0:1];
}
