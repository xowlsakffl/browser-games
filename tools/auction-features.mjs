// Each feature describes one specific sale in lots.json. The renderer reads its price and photo there.
export const saleFeatures = {
  'big-tux': {
    slug: 'tom-hanks-big-tuxedo',
    ko: {
      title: '톰 행크스가 영화 《빅》에서 입은 턱시도는 얼마에 팔렸을까?',
      subject: '톰 행크스가 《빅》의 회사 파티에서 입은 흰 턱시도',
      heading: '연미복과 함께 어떤 옷이 팔렸을까?',
      detail: '557번 물건에는 아이보리색 연미복과 같은 천의 조끼, 바지가 한 세트로 나왔다. 경매 도록에는 재킷의 금색·은색 장식과 의상실 상표도 기록돼 있다. 이 옷은 2011년 6월 18일 데비 레이놀즈 컬렉션 경매에서 팔렸다.'
    },
    en: {
      title: 'How much did Tom Hanks’s white tuxedo from Big sell for?',
      subject: 'The white tuxedo Tom Hanks wore to the office party in Big',
      heading: 'What came with the tailcoat?',
      detail: 'Lot 557 in the Debbie Reynolds auction included matching trousers and a vest. The catalog identifies gold and silver trim on the ivory tailcoat, an After Six label and a handwritten wardrobe mark for a three-piece suit. The set sold on June 18, 2011.'
    }
  },
  'ruby-fbi': {
    slug: 'wizard-of-oz-ruby-slippers',
    ko: {
      title: '오즈의 마법사 도로시의 빨간 구두, 경매 가격은?',
      subject: '주디 갈런드가 도로시 역으로 신은 빨간 구두 한 켤레',
      heading: '여러 켤레 중 어느 구두였을까?',
      detail: '2005년 미국 미네소타의 주디 갈런드 박물관에서 사라졌다가 2018년에 회수된 구두다. 주인 마이클 쇼에게 돌아간 뒤 2024년 12월 7일 경매에 나왔다. 영화에 쓰인 다른 한 켤레가 2000년에 기록한 가격은 66만 6천 달러였다.'
    },
    en: {
      title: 'How much did Dorothy’s ruby slippers from The Wizard of Oz sell for?',
      subject: 'The recovered pair of ruby slippers Judy Garland wore as Dorothy',
      heading: 'Which pair went to auction?',
      detail: 'This pair disappeared from the Judy Garland Museum in Minnesota in 2005. Recovered in 2018 and returned to owner Michael Shaw, it went to auction on December 7, 2024. Another pair from the film had sold for $666,000 in 2000.'
    }
  },
  'jobs-sandals': {
    slug: 'steve-jobs-birkenstock-sandals',
    ko: {
      title: '스티브 잡스가 신던 버켄스탁 샌들, 경매 낙찰가는?',
      subject: '스티브 잡스가 신던 갈색 버켄스탁 애리조나 샌들',
      heading: '샌들과 함께 무엇이 팔렸을까?',
      detail: '줄리언스 경매 도록을 보면 신발 사진 옆에 책과 NFT도 한 물건으로 묶여 있다. 코르크에 남은 발자국과 낡은 스트랩까지 그대로인 잡스의 개인 소장품이다. 이 금액은 세 가지를 함께 산 구매자가 지불한 가격이다.'
    },
    en: {
      title: 'How much did Steve Jobs’s Birkenstock sandals sell for?',
      subject: 'Steve Jobs’s worn brown Birkenstock Arizona sandals',
      heading: 'What did the winning bidder buy?',
      detail: 'Julien’s catalog groups the physical sandals with a book and an NFT in a single lot. The cork still bears the impressions of Jobs’s feet. The result covers that entire lot, including the worn pair that had belonged to him.'
    }
  },
  'sealed-first-iphone': {
    slug: 'sealed-first-generation-iphone',
    ko: {
      title: '미개봉 아이폰 1세대 8GB, 경매에서 얼마에 팔렸을까?',
      subject: '캐런 그린이 선물 받고 보관한 2007년형 미개봉 아이폰 8GB',
      heading: '출시 가격 599달러에서 어디까지 올랐을까?',
      detail: '2023년 2월 LCG 경매에서 시작가는 2,500달러였다. 입찰 27건을 거친 최종 금액에는 구매 수수료가 포함됐고, 8GB 모델의 미국 출시가와 비교하면 약 106배다. 당시 애플은 저장 용량이 다른 4GB 모델도 함께 판매했다.'
    },
    en: {
      title: 'How much did a sealed first-generation 8GB iPhone sell for?',
      subject: 'Karen Green’s factory-sealed 8GB iPhone from 2007',
      heading: 'How does the result compare with its $599 retail price?',
      detail: 'LCG opened bidding at $2,500 in February 2023 and recorded 27 bids. The published total includes the buyer’s premium and comes to about 106 times the US launch price of the 8GB model. Apple also sold a 4GB version at launch.'
    }
  },
  'sealed-super-mario-64': {
    slug: 'sealed-super-mario-64',
    extraSource: 'https://comics.ha.com/itm/video-games/super-mario-64-wata-96-a-sealed-n64-nintendo-1996-usa/a/7263-28171.s',
    ko: {
      title: '미개봉 슈퍼 마리오 64 게임팩, 경매 가격은?',
      subject: '상태 등급 9.8을 받은 미국판 미개봉 슈퍼 마리오 64',
      heading: '같은 게임에 같은 봉인 등급이면 가격도 같을까?',
      detail: '2021년 7월에 팔린 미국판은 상자 9.8점, 봉인 A++였다. 그해 10월 같은 경매사에서 미국판 한 개가 더 팔렸다. 봉인은 똑같이 A++였지만 상자는 9.6점이었고, 이때 낙찰가는 10만 2천 달러였다.',
      extraLabel: '10월에 팔린 9.6점 게임팩 기록'
    },
    en: {
      title: 'How much did a sealed Super Mario 64 sell for at auction?',
      subject: 'The sealed US copy of Super Mario 64 graded Wata 9.8',
      heading: 'What did another sealed US copy fetch that year?',
      detail: 'The copy sold in July 2021 carried a 9.8 box grade and an A++ seal grade. In October, Heritage sold another US copy with the same A++ seal grade, this time with a 9.6 box grade. That sale closed at $102,000.',
      extraLabel: 'October sale record for the 9.6 copy'
    }
  },
  'ohtani-50-50-ball': {
    slug: 'shohei-ohtani-50-50-home-run-ball',
    extraSource: 'https://www.mlb.com/stories/shohei-ohtani-historic-50-50-day',
    ko: {
      title: '오타니 50-50 홈런공 낙찰가는 얼마였을까?',
      subject: '오타니 쇼헤이가 한 시즌 50홈런·50도루를 달성한 공',
      heading: '하루에 친 홈런 세 개 중 어느 공일까?',
      detail: '마이애미전 네 번째 타석에서 오타니가 넘긴 공은 시즌 49호였다. 경매에 나온 공은 바로 다음 타석에서 반대 방향 담장을 넘긴 50호다. 이미 이날 두 차례 도루에 성공한 뒤였다. 골딘이 발표한 최종가에는 구매 수수료가 들어 있다.',
      extraLabel: 'MLB의 타석별 경기 기록'
    },
    en: {
      title: 'How much did Shohei Ohtani’s 50-50 home run ball sell for?',
      subject: 'The baseball that made Shohei Ohtani the first member of MLB’s 50-50 club',
      heading: 'Which of his three home runs was it?',
      detail: 'In his fourth plate appearance in Miami, Ohtani hit home run number 49. The ball at auction came from his next trip to the plate, when he sent number 50 over the opposite-field wall. He had already stolen two bases that day. Goldin’s final price includes the buyer’s premium.',
      extraLabel: 'MLB’s account of the game'
    }
  }
};
