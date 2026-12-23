export const groups = {
  specimens: {ko:'돌·화석과 수집품', en:'Rocks, fossils & specimens', cover:'t-rex-rock',
    intro:{ko:'닮은꼴 돌, 우주에서 온 표본, 우연히 생긴 수집품의 가격표를 비교해 보세요.',en:'Compare the asking price of a found object with the price tags on fossils and space specimens.'}},
  food: {ko:'먹거리와 이상한 향기', en:'Food & curious scents', cover:'jerky-bouquet',
    intro:{ko:'육포 꽃다발과 전갈 사탕부터 바닷가재 향수까지, 맛과 냄새가 예상 밖인 상품을 모았어요.',en:'Shop windows have room for jerky flowers, scorpion candy and even a perfume that smells like lobster.'}},
  animals: {ko:'반려동물과 집사 용품', en:'Pets & their people', cover:'squirrel-horse-head',
    intro:{ko:'닭 기저귀, 다람쥐 급식기, 씨몽키 스위트룸은 누가 어떻게 쓰는지 살펴보세요.',en:'Find out who uses chicken diapers, horse-head squirrel feeders and executive suites for brine shrimp.'}},
  home: {ko:'집에 두는 별난 물건', en:'Unexpected home goods', cover:'croissant-lamp',
    intro:{ko:'빵 껍질에 전등을 달고, 가위 날을 벌리면 불이 켜져요. 일상 물건이 다른 역할을 맡은 상품들이에요.',en:'A pastry lights up and a pair of scissors switches on a lamp. Explore a different kind of homeware.'}},
  wearables: {ko:'입고 신는 물건', en:'Things you can wear', cover:'mackerel-slippers',
    intro:{ko:'고등어 슬리퍼부터 나사를 돌리는 반지까지, 몸에 걸치면 쓰임새가 드러나는 상품이에요.',en:'Explore mackerel slippers, a screwdriver ring and other products best understood once you put them on.'}},
  play: {ko:'게임과 황당한 선물', en:'Games & peculiar gifts', cover:'yodelling-pickle',
    intro:{ko:'피클이 요들송을 부르고, 카드 한 장이 노래를 멈추지 않아요. 장난에 실제로 얼마를 붙였는지 확인해 보세요.',en:'A pickle yodels and a singing card refuses to stop. See what sellers charge for a good running joke.'}}
};

// 검색 결과에서는 가격을 확인하려는 물건을 먼저 밝히고, 본문에서 두 상품을 함께 보여 준다.
export const priceQuestions = {
 'mountain-stone-vs-photo-toaster': {ko:'일본 수석 가격, 산맥을 닮은 자연석 한 점은 얼마일까?',en:'How much is a Japanese suiseki viewing stone?'},
 'murchison-meteorite-vs-gold-crocodile': {ko:'머치슨 운석 가격, 9.74g 표본을 1g당 얼마에 팔까?',en:'Murchison meteorite price per gram for a 9.74 g specimen'},
 'space-foil-vs-giraffe-chandelier': {ko:'아폴로 11호 단열재 1㎠와 기린 조명 가격 비교',en:'How much is a 1 cm² piece of Apollo 11 foil?'},
 'tungsten-cube-vs-cash-clutch': {ko:'4인치 텅스텐 큐브와 크리스털 지폐 가방 가격 비교',en:'4-inch tungsten cube vs. crystal cash clutch prices'},
 'tumbleweed-vs-banana-phone': {ko:'서부 영화에서 굴러다니는 풀, 텀블위드 한 포기 가격은?',en:'How much does a real tumbleweed cost?'},
 'toilet-brush-vs-shuttle-tire': {ko:'가죽 변기솔 세트 하나로 우주왕복선 타이어 조각 몇 개를 살까?',en:'A $1,023 toilet brush vs. a Space Shuttle tire fragment'},
 'hot-dog-bag-vs-giraffe-chandelier': {ko:'주디스 리버 핫도그 가방 가격과 기린 샹들리에 비교',en:'How much is the Judith Leiber hot dog bag?'},
 'cardboard-chair-vs-shark-tooth': {ko:'프랭크 게리의 비트라 골판지 의자 가격과 구조',en:'Vitra Wiggle Side Chair price and cardboard construction'},
 'dinosaur-rock-vs-dinosaur-poop': {ko:'공룡 똥 화석 가격, 티라노를 닮은 돌과 비교해 보니',en:'How much is fossilized dinosaur poop? A coprolite vs. a rock'},
 'croissant-lamp-vs-banana-phone': {ko:'크루아상 조명 가격, 진짜 빵으로 어떻게 불을 밝힐까?',en:'Pampshade croissant lamp price and how it lights up'},
 'bob-ross-vs-van-gogh': {ko:'밥 로스 화분과 귀가 떨어지는 반 고흐 인형 가격 비교',en:'Bob Ross Chia Pet vs. Van Gogh doll prices'},
 'duck-cheeto-vs-moon-rock': {ko:'오리 모양 치토스 한 알에 100달러? 달 운석 가격과 비교',en:'A $100 duck-shaped Cheeto vs. a lunar meteorite'},
 'tungsten-cube-vs-horse-lamp': {ko:'텅스텐 큐브 4인치 가격과 무게, 왜 이렇게 무거울까?',en:'How much does a 4-inch tungsten cube cost and weigh?'},
 'elephant-coffee-vs-paper': {ko:'코끼리 똥 커피 가격과 한 잔 원두값 계산기 | 블랙 아이보리',en:'Black Ivory coffee price per cup and cost calculator'}
};

export const features = {
 'mountain-stone-vs-photo-toaster': {products:['mountain-stone','photo-toaster'], ko:'산맥을 닮은 자연석과 화면에 사진이 뜨는 토스터', en:'A mountain-shaped stone vs. a touchscreen toaster', detail:{ko:'받침에 올려 감상하는 일본 수석과, 빵을 굽지 않을 때 화면이 디지털 액자가 되는 토스터예요. 수석은 사진 속 돌과 받침을 함께 파는 판매자의 표시가로 비교해요.',en:'A Japanese viewing stone meets a toaster that doubles as a digital photo frame. The game uses the dealer’s displayed price for this exact stone and stand.'}},
 'murchison-meteorite-vs-gold-crocodile': {products:['murchison-pebble','croc-box'], ko:'머치슨 운석 조각과 24캐럿 금장식 악어 보관함', en:'A Murchison meteorite fragment vs. a gold-trimmed crocodile box', detail:{ko:'1969년 호주에 떨어진 머치슨 운석의 9.74g짜리 표본과, 열여섯 개의 틀로 빚어 24캐럿 금으로 장식한 도자기 악어 보관함이에요.',en:'This 9.74 g specimen comes from the Murchison meteorite that fell in Australia in 1969. The porcelain crocodile box was cast in sixteen molds and trimmed in 24-karat gold.'}},
 'space-foil-vs-giraffe-chandelier': {products:['apollo-foil-square','giraffe-chandelier'], ko:'1cm짜리 우주선 단열재와 샹들리에를 문 기린', en:'A square of spacecraft foil vs. a giraffe chandelier', detail:{ko:'장갑 위에 올라가는 금빛 필름 한 조각과 높이 2.65m의 기린 조명이에요. 필름을 두르고 지구를 떠났던 우주선은 아폴로 11호 사령선이었어요.',en:'The foil in the display case is just one centimeter across. The giraffe carrying the chandelier stands 2.65 meters tall. The foil once covered the Apollo 11 command module.'}},
 'tungsten-cube-vs-cash-clutch': {products:['tungsten-cube','cash-bag'], ko:'4인치 텅스텐 큐브와 지폐 다발 핸드백', en:'A 4-inch tungsten cube vs. a stack-of-cash clutch', detail:{ko:'작은 쇳덩어리처럼 보이는 큐브는 약 19kg이고, 지폐를 묶은 것처럼 보이는 가방에는 크리스털 장식과 가죽 안감이 있어요.',en:'The plain-looking four-inch block weighs nearly 19 kg. What looks like a stack of bills is a crystal clutch with a leather lining.'}},
 'tumbleweed-vs-banana-phone': {products:['tumbleweed','banana-phone'], ko:'서부극에서 굴러가는 마른 풀과 블루투스 바나나 전화기', en:'A tumbleweed vs. a Bluetooth banana phone', detail:{ko:'서부극 소품으로 쓰는 마른 풀은 한 포기 단위로 팔아요. 노란 바나나는 스마트폰에 연결해서 실제로 전화를 받을 수 있는 수화기예요.',en:'The western movie prop is sold one tumbleweed at a time. The yellow banana connects to a smartphone so you can actually answer calls on it.'}},
 'toilet-brush-vs-shuttle-tire': {products:['toilet-brush','shuttle-tire'], ko:'송아지가죽 변기솔과 우주왕복선 타이어 한 조각', en:'A calfskin toilet brush vs. a space shuttle tire fragment', detail:{ko:'이탈리아에서 황동 통을 가죽으로 감싼 변기솔 세트와 컬럼비아호 앞바퀴에 쓰인 타이어 단면을 비교해요. 한쪽은 욕실에서 쓰는 완제품이고 다른 쪽은 길이 약 11cm인 우주 비행 표본이에요.',en:'Compare an Italian brush with a leather-wrapped brass holder and an approximately 11 cm section of a tire used on Columbia’s nose landing gear.'}},
 'hot-dog-bag-vs-giraffe-chandelier': {products:['hot-dog-bag','giraffe-chandelier'], ko:'주디스 리버 핫도그 가방과 기린 샹들리에', en:'Judith Leiber hot dog bag vs. Qeeboo giraffe lamp', detail:{ko:'겨자와 냅킨까지 갖춘 길이 20cm의 크리스털 가방과 높이 2.65m의 기린 조명이 만났어요. 사진 속 기린은 세 가지 색으로 판매하는 실내용 중간 크기 모델이에요.',en:'A 20 cm crystal hot dog complete with mustard and a folded napkin meets a 2.65 m giraffe lamp. The comparison uses the medium indoor model in black.'}},
 'cardboard-chair-vs-shark-tooth': {products:['cardboard-chair','megalodon-tooth'], ko:'프랭크 게리의 골판지 의자와 메갈로돈 이빨 화석', en:'Vitra Wiggle Side Chair vs. a megalodon tooth', detail:{ko:'결을 번갈아 겹쳐 사람이 앉을 수 있게 만든 골판지 의자예요. 상대는 길이 약 8cm인 거대 상어의 실제 이빨 화석이에요.',en:'Frank Gehry’s chair gets its strength from stacked layers of corrugated cardboard. Opposite it is a real megalodon tooth nearly 8 cm long.'}},
 'dinosaur-rock-vs-dinosaur-poop': {products:['t-rex-rock','dinosaur-poop'], ko:'티라노 머리 모양 돌과 진짜 공룡 똥 화석', en:'A T. rex lookalike rock vs. dinosaur poop', detail:{ko:'이 대결의 차이는 단 1달러예요. 돌은 판매자가 그 한 점에 붙인 가격이고, 화석은 유타에서 나온 소형 전시 표본의 가격이에요.',en:'Just one dollar separates the seller’s asking price for this particular lookalike rock from the small fossil on offer from Utah.'}},
 'croissant-lamp-vs-banana-phone': {products:['croissant-lamp','banana-phone'], ko:'진짜 빵으로 만든 크루아상 조명과 바나나 전화기', en:'Pampshade croissant lamp vs. Banana Phone', detail:{ko:'둘 다 음식처럼 보이지만 재료부터 달라요. 조명에는 실제 빵 껍질을 쓰고 수화기는 바나나 모양으로 만들었어요.',en:'Both look like food. One is a preserved pastry with a light inside, while the other is an electronic handset shaped like fruit.'}},
 'bob-ross-vs-van-gogh': {products:['bob-ross-planter','van-gogh-doll'], ko:'새싹 머리 밥 로스 화분과 귀를 뗄 수 있는 반 고흐 인형', en:'A sprouting Bob Ross vs. a detachable-ear Van Gogh', detail:{ko:'화가의 특징을 하나씩 골라 전혀 다른 물건으로 만들었어요. 물을 줘야 하는 쪽과 귀를 떼었다 붙이는 쪽의 차이는 2달러도 안 돼요.',en:'One artist needs watering and the other comes with a removable ear. Their listed prices are less than two dollars apart.'}},
 'duck-cheeto-vs-moon-rock': {products:['duck-cheeto','moon-meteorite'], ko:'오리 모양 치토스 한 알과 달 운석', en:'One duck-shaped Cheeto vs. a lunar meteorite', detail:{ko:'오리 모양 과자 한 알에 판매자가 붙인 즉시구매가와 달에서 온 운석 표본의 상점 표시가를 비교해요.',en:'Compare a private seller’s asking price for a duck-shaped snack with a retailer’s price for a boxed lunar meteorite.'}},
 'tungsten-cube-vs-horse-lamp': {products:['tungsten-cube','horse-lamp'], ko:'10cm 텅스텐 큐브와 실물 크기 말 조명', en:'A four-inch tungsten cube vs. a life-size horse lamp', detail:{ko:'큐브는 크기 옵션을 확인해야 해요. 한 변이 4인치인 18.88kg 텅스텐 큐브와 높이가 2m를 넘는 실물 크기 말 조명을 비교해요.',en:'Size is crucial to this comparison. A four-inch block weighing 41.62 lb goes up against a life-size horse lamp over two meters tall.'}},
 'elephant-coffee-vs-paper': {products:['elephant-coffee','elephant-poo-journal'], ko:'코끼리 똥 커피 가격, 블랙 아이보리 한 잔은 얼마일까?', en:'Black Ivory coffee price per cup', detail:{ko:'블랙 아이보리 한 상자에 든 원두는 40g이에요. 한 잔에 쓰는 양에 따라 원두값이 어떻게 달라지는지, 같은 코끼리 똥에서 섬유를 얻어 만든 공책은 몇 권을 살 수 있는지 비교해 보세요.',en:'How much does elephant poop coffee cost to brew? Change the dose for a 40 g box of Black Ivory and compare the cost of one cup with a notebook made from elephant dung.'}}
};
