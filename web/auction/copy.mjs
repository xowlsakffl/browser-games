// The winner is first so a price change cannot display a reversed verdict.
export const revealLines = {
  'mountain-stone~photo-toaster': {ko:'사진 속 수석과 받침 한 세트 값이면 터치스크린 토스터를 세 대 사고도 남아.', en:'The dealer’s list price for this stone and stand would buy three touchscreen toasters with money to spare.'},
  'murchison-pebble~croc-box': {ko:'9.74g짜리 머치슨 운석 조각이 금장식 악어 보관함보다 비싸.', en:'The 9.74 g Murchison meteorite fragment costs more than the gold-trimmed crocodile box.'},
  'apollo-foil-square~giraffe-chandelier': {ko:'2.65m짜리 기린보다 1cm짜리 필름 한 조각이 더 비싸.', en:'One centimeter of foil costs more than the 2.65 m giraffe.'},
  'tungsten-cube~cash-bag': {ko:'반짝이는 지폐 다발보다 네모난 쇳덩어리가 더 비싸.', en:'The plain metal block costs more than the crystal stack of cash.'},
  'tumbleweed~banana-phone': {ko:'바나나는 전화도 되는데, 더 비싼 건 굴러다니는 마른 풀이야.', en:'The banana can take calls. The tumbleweed still costs more.'},
  'car-paint~pacman-instrument': {ko:'팩맨은 연주도 되는데, 굳은 자동차 페인트 쪽이 더 비싸.', en:'You can play a tune on Pac-Man. The chunk of dried car paint costs more.'},
  'century-vinegar~turtle-bookcase': {ko:'거북이 책장 한 개보다 식초 100mL가 더 비싸.', en:'Just 100 mL of vinegar costs more than the whole tortoise bookcase.'},
  'potato-mail~cat-wine': {ko:'고양이 와인 한 병보다 편지 써서 보내는 감자 한 알이 더 비싸.', en:'One potato with a message costs more than the bottle of cat wine.'}
};

export const copy = {
  ko: {
    brand:'뭐가 더 비쌀까?', title:'뭐가 더 비쌀까? | 실제 상품 가격 맞히기 게임', catalog:'세상에 이런 상품 100개 · 가격과 판매처',
    description:'산맥을 닮은 자연석과 터치스크린 토스터 중 뭐가 더 비쌀까? 실제 상품 100개의 사진을 보고 더 비싼 쪽을 고르는 50판 가격 맞히기 게임.',
    catalogDescription:'핫도그 핸드백, 샹들리에를 문 기린, 스티브 잡스의 목폴라 조각까지. 게임에 나오는 상품 100개의 사진과 원화 환산가, 달러 판매가, 판매처를 확인해 보세요.',
    rules:'상품 사진 두 장을 보고 더 비싼 쪽을 골라 봐. 100개 상품으로 50번의 대결!',
    sharedRules:'친구가 고른 상품 두 개야. 더 비싸다고 생각하는 쪽을 골라 봐.',
    question:'뭐가 더 비쌀까?', gameNav:'게임하기', recordsNav:'상품 도감', allRecords:'전체 상품', choices:'더 비싼 상품 고르기', result:'대결 결과',
    archiveLink:'100개 상품 가격과 판매처', privacy:'개인정보·광고 안내', back:'게임하기', before:'도감에는 게임의 정답이 나와요.',
    method:'2026년 12월 9일 판매처에 표시된 미국 달러 가격을 비교해요. 크기와 수량은 각 상품에 표시했고, 별도 배송비와 세금은 제외했어요. 개인 매물은 판매자가 제시한 즉시구매가예요. 현재 판매가와 재고는 달라질 수 있어요.',
    js:'플레이하려면 자바스크립트를 켜 주세요. 상품 도감은 바로 열 수 있어요.',
    score:'정답',streak:'연속',right:'정답!',wrong:'오답!',winner:'더 비싼 상품',correctPick:'✓ 내 선택 · 정답',miss:'✕ 내 선택 · 오답',answer:'✓ 정답',lang:'언어 선택',
    difference:'가격 차이',next:'다음 대결',stories:'이걸 진짜 팔아?',finished:'상품 100개를 다 봤어. 다시 섞어서 한 번 더 해 볼까?',reshuffle:'다시 섞기',
    record:'판매 페이지 보기',photo:'판매처 사진',failed:'상품 사진을 불러오지 못했어.',retry:'사진 다시 불러오기',skip:'이 대결 건너뛰기',ready:'두 상품 사진을 불러왔어.',loading:'상품 사진을 불러오는 중이야.',
    fxLoading:'원화 환율 조회 중…',fxFailed:'환율을 불러오지 못했어.',retryRate:'환율 다시 조회',fxCached:'저장된 기준환율',fxDate:'기준환율',
    price:'표시가',dealer:'판매자 제시가',asking:'개인 매물 즉시구매가',retail:'판매처 표시가',date:'가격 확인',unavailableDuel:'이전 대결이 종료되어 새 상품 대결을 열었어.'
  },
  en: {
    brand:'Which Costs More?',title:'Which Costs More? | Guess the Price of Real Products', catalog:'100 strange products, prices and sellers',
    description:'A mountain-shaped viewing stone or a touchscreen toaster? Guess which costs more in 50 rounds featuring photos of 100 real products.',
    catalogDescription:'A hot dog handbag, a giraffe holding a chandelier and a piece of Steve Jobs’s turtleneck. Browse all 100 game items with photos, US dollar prices and seller links.',
    rules:'Two real products. Pick the pricier one. Play 50 matchups without seeing an item twice.',
    sharedRules:'Your friend picked this matchup. Which product do you think costs more?',
    question:'Which costs more?',gameNav:'Play',recordsNav:'Product guide',allRecords:'All products',choices:'Choose the more expensive product',result:'Round result',
    archiveLink:'Explore all 100 products',privacy:'Privacy & advertising',back:'Play the game',before:'This guide reveals the answers.',
    method:'We compare US dollar listing prices checked on December 9, 2026 for the sizes and quantities shown. Additional shipping and taxes are excluded. For private listings we use the seller’s Buy It Now price. Prices and availability may change.',
    js:'Enable JavaScript to play. The product guide is also available without it.',
    score:'Correct',streak:'Streak',right:'Correct!',wrong:'Incorrect!',winner:'The pricier product',correctPick:'✓ Your pick · Correct',miss:'✕ Your pick · Incorrect',answer:'✓ Correct answer',lang:'Choose language',
    difference:'Price difference',next:'Next matchup',stories:'Someone actually sells this?',finished:'That’s all 100 products. Shuffle for another run!',reshuffle:'Shuffle again',
    record:'Visit seller',photo:'Seller’s photo',failed:'A product photo couldn’t load.',retry:'Retry photos',skip:'Skip matchup',ready:'Both product photos are ready.',loading:'Loading product photos.',
    fxLoading:'Getting the USD/KRW rate…',fxFailed:'The exchange rate is unavailable.',retryRate:'Retry rate',fxCached:'Saved reference rate',fxDate:'Reference rate',
    price:'Listed price',dealer:'Dealer’s asking price',asking:'Private seller’s asking price',retail:'Retail listing',date:'Price checked',unavailableDuel:'That matchup has retired. Here’s a new product matchup.'
  }
};
