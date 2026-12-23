// Each entry describes a documented setting and the work a fictional character could do.
const catalog = [
  {
    endYear: -10000,
    era: '구석기시대, 수만 년 전',
    place: '오늘날 연천 전곡리의 한탄강 자갈밭',
    roles: ['석기공', '사냥꾼'],
    work: '한 손에 쥘 만한 자갈을 찾아 옮기기, 먼저 돌을 깨는 사람 곁에서 떨어져 나온 쓸 만한 돌조각을 고르기',
    detail: '같은 자갈이라도 부딪힌 자리에 따라 날이 다르게 섰다. 금이 엉뚱한 데로 가면 아침부터 고른 돌을 다시 구해야 했다.',
    history: '전곡리에서는 주먹도끼뿐 아니라 돌을 때리는 망치돌, 돌조각이 떨어져 나간 몸돌, 떼어 낸 격지도 나왔다. 한탄강 자갈은 석기의 재료가 되었다.',
    sources: [{ label: '경기문화재연구원 · 연천 전곡리 유적', url: 'https://gjicp.ggcf.kr/mediaObjects/460' }],
  },
  {
    endYear: -2000,
    era: '신석기시대, 약 5천 년 전',
    place: '오늘날 부산 영도 동삼동의 바닷가',
    roles: ['채집인', '어부'],
    landscapes: ['coast'],
    work: '물이 빠진 바위틈에서 조개를 줍기, 먹을 몫을 나누고 빈 껍데기를 거처 한쪽으로 치우기',
    detail: '물에 잠기면 같은 바위에 다시 손을 뻗을 수 없다. 먼저 채운 사람은 아직 빈손인 사람 몫을 남겨 둘지 정해야 했다.',
    history: '동삼동에 쌓인 조개무지에는 조개껍데기와 물고기 뼈, 토기와 뼈로 만든 도구가 남았다. 바닷가에서 무엇을 먹고 살았는지를 보여 주는 흔적이다.',
    sources: [{ label: '국가유산청 · 부산 동삼동 패총', url: 'https://digital.khs.go.kr/heri/heriDetail.do?ctptUid=13898859676171300883' }],
  },
  {
    endYear: -300,
    era: '청동기시대 중기',
    place: '오늘날 부여 송국리의 벼농사 마을',
    roles: ['농민'],
    landscapes: ['field'],
    work: '돌칼로 거둔 이삭을 나르기, 젖은 낟알을 펴 말리기, 남길 볍씨를 먹을 곡식과 갈라 두기',
    detail: '곡식이 덜 마르면 쌓아 두기 어렵다. 다음에 뿌릴 볍씨까지 먹어 버리면 한 철 뒤에 쓸 것이 없었다.',
    history: '송국리에서는 곡물을 거둘 때 쓰는 돌칼과 불에 탄 쌀, 곡식을 저장한 시설, 사람들이 함께 살던 집터가 확인되었다.',
    sources: [{ label: '한국학중앙연구원 · 부여 송국리 선사 취락지', url: 'https://encykorea.aks.ac.kr/Article/E0024420' }],
  },
  {
    endYear: -1,
    era: '초기 철기시대, 기원전 1세기',
    place: '영산강 가까이, 오늘날 광주 신창동의 마을',
    roles: ['직조공'],
    landscapes: ['field'],
    work: '가락바퀴로 섬유에 꼬임을 주기, 이어 놓은 실을 감기, 올이 끊어지면 처음 보는 사람도 따라 할 수 있게 손동작을 보여 주기',
    detail: '실은 꼬임이 모자라면 풀리고 너무 세게 잡아당기면 끊어졌다. 엉킨 실 한 뭉치가 풀릴 때까지 다음 손은 기다려야 했다.',
    history: '신창동의 젖은 땅은 나무와 직물의 흔적을 보존했다. 당시 사람들이 실을 뽑고 천을 짠 흔적인 방직 도구도 남아 있다.',
    sources: [{ label: '한국학중앙연구원 · 광주 신창동 유적과 출토 도구', url: 'https://encykorea.aks.ac.kr/Article/E0005276' }],
  },
  {
    endYear: 357,
    era: '고구려 357년',
    place: '황해도 안악 일대, 우물과 부엌이 따로 있는 집',
    roles: ['노비', '요리사', '집사'],
    work: '우물가에서 물을 길어 솥 옆에 채우기, 불 앞에 선 사람에게 식재료를 건네고 빈 그릇을 거두기',
    detail: '물을 긷는 곳과 음식을 익히는 곳은 떨어져 있었다. 솥이 끓을 때 물동이가 비면 누군가는 다시 우물까지 다녀와야 했다.',
    history: '357년으로 추정되는 안악 3호분 벽화에는 우물과 부엌, 외양간이 그려져 있다. 벽화에 묘사된 집안일을 이야기의 무대로 삼았다.',
    sources: [{ label: '국립문화유산연구원 · 안악 3호분', url: 'https://portal.nrich.go.kr/kor/koguryoView.do?idx=59&menuIdx=668' }],
  },
  {
    endYear: 400,
    era: '삼국시대, 4세기 금관가야',
    place: '김해의 물길 가까운 덩이쇠 짐터',
    roles: ['짐꾼', '뱃사공', '도둑'],
    landscapes: ['market'],
    work: '다른 물건과 바꿀 덩이쇠를 세어 모으기, 한 번에 들 수 있는 무게로 짐을 나누어 물가로 나르기',
    detail: '덩이쇠는 다른 쇠 물건의 재료로 다시 쓸 수 있었다. 하나를 빠뜨리면 물가까지 옮긴 묶음을 다시 풀어 세어야 했다.',
    history: '김해의 고분에서 덩이쇠가 나왔다. 가야에서는 철제품의 재료인 이 쇠가 유통됐고 바닷길을 통한 교류도 이루어졌다.',
    sources: [{ label: '국사편찬위원회 · 가야의 철 생산과 유통', url: 'https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_10&levelId=kc_r101450' }],
  },
  {
    endYear: 900,
    era: '남북국시대, 9세기 발해',
    place: '발해 수도 상경성, 지붕에 올릴 기와를 쌓아 둔 마당',
    roles: ['기와장이', '인부', '감독관'],
    work: '문자를 찍은 기와와 민기와를 나누어 놓기, 가장자리가 깨진 것을 빼고 지붕에 올릴 몫을 건네기',
    detail: '서로 포개질 기와 한쪽이 깨지면 틈이 났다. 무거운 기와를 높이 올리기 전에 마당에서 골라내는 편이 쉬웠다.',
    history: '발해 상경성의 궁궐터와 절터에서 문자를 찍거나 새긴 기와가 발견됐다. 같은 유적에 남은 여러 표식이 이야기 속 분류 일감의 실마리다.',
    sources: [{ label: '국사편찬위원회 · 발해의 기와와 벽돌', url: 'https://contents.history.go.kr/front/nh/view.do?levelId=nh_010_0060_0030_0020_0020' }],
  },
  {
    endYear: 1200,
    era: '고려 12세기',
    place: '강진 대구면의 청자 가마 곁',
    roles: ['도공', '짐꾼'],
    work: '마른 그릇을 가마 곁으로 한 벌씩 나르기, 구운 뒤 금이 갔거나 서로 붙은 그릇을 골라내기',
    detail: '그릇을 빚고 말리는 데 걸린 시간은 불 한 번에 사라질 수 있었다. 가마 문을 열어야 어느 그릇이 살아남았는지 알 수 있었다.',
    history: '강진 대구면에는 고려 때 청자를 구운 가마터가 밀집해 있다. 가마와 그릇 조각은 청자의 색과 장식이 달라져 온 과정을 전한다.',
    sources: [{ label: '국가유산청 · 강진 고려청자 요지', url: 'https://digital.khs.go.kr/heri/heriDetail.do?ctptNo=1333600680000&ctptUid=13898859674078200701' }],
  },
  {
    endYear: 1592,
    era: '조선 1592년',
    place: '충주 탄금대와 달천 강가',
    roles: ['마부', '뱃사공', '밀정'],
    work: '말에게 먹일 풀을 모으기, 강가로 몰려온 사람에게 길을 일러주기, 떨어진 일행의 소식을 전하기',
    detail: '강가에는 말이 달리기 힘든 논이 이어졌고, 고개 너머에서 온 소식은 사람의 입을 거쳐야 했다.',
    history: '임진왜란 초기에 조선군과 일본군이 충주에서 맞붙었다. 성에 머물던 주민들도 피해를 입었다.',
    sources: [{ label: '한국학중앙연구원 · 탄금대전투', url: 'https://encykorea.aks.ac.kr/Article/E0058773' }],
  },
  {
    endYear: 612,
    era: '612년 · 수나라의 고구려 침공',
    place: '살수에서 물러나는 수나라 군대',
    roles: ['병사', '장교', '탈영병'],
    work: '고구려를 침공한 수나라 병사다. 패전하고 돌아오는 길에 헤어진 동료의 소식을 그 집에 전할 처지다.',
    detail: '살아 돌아온 사람이 하는 말만 고향에 닿는다. 동료의 마지막 부탁과 자기에게 유리한 이야기가 다를 수 있다.',
    history: '612년 수나라가 고구려를 침공했다. 평양으로 향했던 수나라 군대는 물러나던 중 살수에서 고구려군에 크게 패했다.',
    sources: [{label:'국사편찬위원회 · 살수대첩',url:'https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_10&levelId=kc_i101200'}],
  },
  {
    endYear: 1019,
    era: '1019년 · 고려와 거란의 전쟁',
    place: '귀주를 지나 고향으로 물러나는 거란군',
    roles: ['기병', '마부', '포로'],
    work: '고려를 침공했다가 귀주에서 패한 거란군이다. 잡힌 포로라면 고향에 돌아갈 동료에게 짐을 맡긴다. 돌아오지 않은 동료의 짐을 그 가족 앞에 내려놓는다.',
    detail: '짐의 임자가 없으면 살아남은 사람이 대신 대답해야 한다. 잃어버린 물건 하나 때문에 그동안 숨겨 온 거래가 드러날 수 있다.',
    history: '고려를 침공한 소배압의 거란군은 퇴각 중이던 1019년 귀주에서 강감찬이 이끈 고려군에 크게 패했다.',
    sources: [{label:'국사편찬위원회 · 귀주대첩',url:'https://contents.history.go.kr/mobile/kc/view.do?levelId=kc_i200400'}],
  },
  {
    endYear: 1109,
    era: '1109년 · 고려가 동북 9성을 돌려주던 해',
    place: '고려군이 물러간 뒤 돌아온 여진 마을',
    roles: ['농민', '목동', '사냥꾼'],
    landscapes: ['field'],
    work: '동북 변경의 여진 마을에서 살다 터전을 떠났다가 돌아온 인물이다. 고향에 남겨 둔 집과 그동안 그곳에서 산 사람의 몫이 겹친다.',
    detail: '집의 옛 임자는 주춧돌 자리를 기억하고 새 임자는 새로 올린 지붕값을 기억한다. 양쪽 말을 다 들어도 집은 한 채다.',
    history: '고려는 여진과 전쟁을 벌여 동북 변경에 9성을 세웠다. 여진 측은 반환을 요구했고 고려는 1109년 9성을 돌려주었다.',
    sources: [{label:'국사편찬위원회 · 윤관의 9성 설치',url:'https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_20&levelId=kc_i201250'}],
  },
  {
    endYear: 1592,
    era: '1592년 · 임진왜란',
    place: '충주에 들어온 일본군의 숙영지',
    roles: ['병사', '정찰병', '장수'],
    work: '조선을 침략한 일본군 소속으로 충주에 와 있다. 민가에서 가져간 그릇이나 식량의 주인이 눈앞에 나타났을 때 동료와 주민 앞에서 자기 몫을 정한다.',
    detail: '같은 쌀 한 말이 일본군에게는 다음 끼니이고 집을 빼앗긴 주민에게는 남은 전부일 수 있다. 양심이 조금 남았다고 이미 끼친 피해가 사라지지는 않는다.',
    history: '1592년 충주에서 고니시 유키나가의 일본군과 신립의 조선군이 맞붙었다. 조선군이 패했고 피난하지 못한 주민들 사이에서도 희생이 컸다.',
    sources: [{label:'한국학중앙연구원 · 탄금대전투',url:'https://encykorea.aks.ac.kr/Article/E0058773'}],
  },
  {
    endYear: 550,
    era: '백제 웅진시대, 6세기 전반',
    place: '웅진의 왕릉 공사터',
    roles: ['인부', '벽돌공', '도굴꾼'],
    work: '가마에서 온 전돌을 무늬대로 가려 놓기, 둥글게 휘는 천장에 맞춰 벽돌 줄을 맞추기',
    detail: '무덤방의 양쪽 벽은 위로 갈수록 안쪽으로 휜다. 글자가 새겨진 전돌도 나왔다.',
    history: '지금의 공주에 있는 무령왕릉은 벽돌을 쌓은 무덤이다. 부여 정동리 가마터에서도 공주의 벽돌무덤에서 나온 것과 같은 전돌이 발견됐다.',
    sources: [
      { label: '국사편찬위원회 · 무령왕릉 발굴 자료', url: 'https://db.history.go.kr/id/gskh_002_0020_0010_0010' },
      { label: '한국학중앙연구원 · 공주 출토 백제와전명', url: 'https://encykorea.aks.ac.kr/Article/E0077875' },
    ],
  },
  {
    endYear: 771,
    era: '통일신라 771년',
    place: '신라 왕경, 오늘날의 경주',
    roles: ['장인'],
    work: '큰 종에 들어갈 무늬의 본을 손보기, 글자 획과 꽃무늬가 뭉개진 곳을 살피기',
    detail: '종 몸체의 글과 넝쿨무늬는 청동을 부을 때 함께 만들어졌다. 완성된 종은 무게가 약 19톤이다.',
    history: '성덕대왕신종은 두 왕의 재위 기간에 걸쳐 만들어져 771년에 완성됐다. 종 표면에 남은 명문과 장식으로 당시의 작업을 살필 수 있다.',
    sources: [{ label: '국립경주박물관 · 성덕대왕신종 해설', url: 'https://gyeongju.museum.go.kr/kor/html/sub03/0305.html?file_id=9599&mode=D&no=5307' }],
  },
  {
    endYear: 1323,
    era: '고려와 원의 교역기, 1323년',
    place: '고려 신안 앞바다의 무역선',
    roles: ['선원', '짐꾼', '밀수꾼'],
    landscapes: ['coast'],
    work: '도자기 꾸러미의 임자를 목간으로 구분하기, 짐칸에서 그릇이 서로 부딪히지 않게 살피기',
    detail: '화물에는 나무 꼬리표를 달았다. 한 배에 깨지기 쉬운 그릇과 무거운 동전이 함께 실렸다.',
    history: '중국 닝보를 떠나 일본 하카타로 향하던 무역선이 신안 앞바다에 가라앉았다. 출수된 화물과 목간은 누가 무엇을 실었는지 보여준다.',
    sources: [{ label: '국립광주박물관 · 신안해저문화재', url: 'https://modu.museum.go.kr/explore/video/691' }],
  },
  {
    endYear: 1500,
    era: '조선 15세기 후반',
    place: '합천 가야산 해인사 장경판전',
    roles: ['승려', '일꾼'],
    landscapes: ['mountain'],
    work: '일정한 순서로 경판을 판가에 꽂기, 빠진 판을 찾아 짝을 맞추기, 습기가 밴 나무를 살피기',
    detail: '경판을 세운 판가 사이로 바람이 돌아야 했다. 앞뒤 벽의 위아래 창은 서로 크기가 다르다.',
    history: '고려 때 새긴 대장경판을 보존하려고 조선에서 장경판전을 갖추었다. 창의 배치와 자연 통풍은 나무가 상하는 것을 줄였다.',
    sources: [{ label: '문화체육관광부 · 해인사 장경판전', url: 'https://www.mcst.go.kr/usr/child/cultureStory/traditional/heritage.jsp?pMenuCD=4102020202' }],
  },
  {
    endYear: 1600,
    era: '조선 16세기 후반',
    place: '풍기 순흥의 소수서원, 오늘날의 영주',
    roles: ['유생', '필사공', '노비'],
    work: '여러 사람이 돌려 볼 책을 베끼기, 같은 경전 구절을 달리 풀이한 대목을 모아 강학을 준비하기',
    detail: '유생들은 강학당에 모였고 서책은 따로 보관했다. 여럿이 한 책을 보려면 손으로 옮겨 쓸 시간이 들었다.',
    history: '1543년에 세운 백운동서원이 1550년에 소수서원이라는 이름을 받았다. 강학과 제향을 함께 맡은 지방 교육기관이었다.',
    sources: [{ label: '국사편찬위원회 · 풍기 소수서원', url: 'https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&levelId=kc_r300680' }],
  },
  {
    endYear: 1800,
    era: '조선 18세기',
    place: '동래부 초량왜관의 개시대청',
    roles: ['역관', '상인', '밀정'],
    landscapes: ['market','coast'],
    work: '서로 다른 말로 오간 값을 옮겨 전하기, 약속한 수량과 창고에 들인 물목을 맞춰 보기',
    detail: '공식 거래는 왜관 안의 개시대청에서 했다. 여기에 드나들며 교역할 수 있는 조선 상인의 수가 정해져 있었다.',
    history: '1678년 초량으로 옮긴 왜관은 조선과 일본 사이 외교와 무역의 무대였다. 사절이 묵는 곳과 상인이 물건을 거래하는 곳이 따로 있었다.',
    sources: [{ label: '국사편찬위원회 · 초량왜관', url: 'https://contents.history.go.kr/mobile/kc/view.do?levelId=kc_i302810' }],
  },
  {
    endYear: 1800,
    era: '조선 후기, 18세기',
    place: '대구 경상감영 객사 주변 약령시',
    roles: ['약재상', '사기꾼', '의원'],
    landscapes: ['market'],
    work: '산지별로 온 약재 꾸러미를 나누기, 말린 뿌리를 골라 무게를 달고 운송할 양을 정하기',
    detail: '장은 봄과 가을에 섰다. 먼 고을에서 나온 약재도 장이 열리는 시기에 맞춰 가져와야 했다.',
    history: '육로와 물길이 만나는 대구에는 여러 고을의 약재가 모였다. 조선 후기의 약령시는 감영 객사 일대에 열렸다.',
    sources: [{ label: '한국학중앙연구원 · 대구 약령시', url: 'https://encykorea.aks.ac.kr/Article/E0014120' }],
  },
  {
    endYear: 1859,
    era: '조선 후기, 1850년대',
    place: '강릉 단오의 놀이마당',
    roles: ['탈꾼', '악사', '무당'],
    landscapes: ['market'],
    work: '가면 너머로 악사의 장단에 맞춰 몸짓하기, 뒤쪽 구경꾼에게까지 동작의 뜻이 보이게 자리 잡기',
    detail: '관노가면극은 대사가 없는 탈놀이다. 무거운 장면도 우스운 장면도 몸짓과 음악으로 전해야 한다.',
    history: '조선시대 관청의 노비들이 놀았다는 강릉 관노가면극은 강릉단오제의 연희로 이어진다. 가면을 쓴 연희자와 악사가 함께한다.',
    sources: [{ label: '강릉단오제위원회 · 관노가면극', url: 'https://www.danojefestival.or.kr/kor/info/yeonhee.html' }],
  },
  {
    endYear: 1800,
    era: '조선 후기, 18세기',
    place: '충청도 한산의 모시 짜는 집',
    roles: ['직조공'],
    work: '모시풀에서 뽑은 섬유를 가늘게 쪼개 잇기, 베틀에서 날실의 긴장과 방 안의 습기를 살피기',
    detail: '공기가 마르면 가는 날실이 끊어진다. 같은 베틀에 앉아도 그날의 습기에 따라 손이 가는 데가 다르다.',
    history: '18세기 『택리지』에는 한산의 모시밭이 나온다. 모시를 짓는 데는 풀을 재배하는 일부터 실을 잇고 베를 짜는 일까지 여러 사람의 손이 들었다.',
    sources: [
      { label: '한국학중앙연구원 · 한산모시짜기', url: 'https://encykorea.aks.ac.kr/Article/E0061679' },
      { label: '한국학중앙연구원 · 한산모시의 직조', url: 'https://encykorea.aks.ac.kr/Article/E0061678' },
    ],
  },
  {
    endYear: 1795,
    era: '조선 정조 19년, 1795년',
    place: '수원 화성 행궁의 잔칫상 준비터',
    roles: ['숙수', '내시', '기생'],
    work: '여럿이 나눠 만들 상차림의 수를 헤아리기, 그릇과 재료를 나누고 음식을 내는 때를 맞추기',
    detail: '큰 잔치에는 임시 주방인 숙설소를 두었다. 여러 상에 오르는 음식을 차례에 맞춰 내야 했다.',
    history: '『원행을묘정리의궤』에는 화성 행차 때 차린 음식이 실려 있다. 왕실의 여드레 행차에 어떤 식사가 마련됐는지 살필 수 있다.',
    sources: [{ label: '국사편찬위원회 · 궁중음식과 의궤', url: 'https://contents.history.go.kr/play/view.do?levelId=tt_b44' }],
  },
  {
    endYear: 1884,
    era: '조선 개항기, 1884년',
    place: '한성 우정총국과 인천 제물포 사이',
    roles: ['우편배달원'],
    landscapes: ['coast'],
    work: '처음 온 손님에게 우표 쓰는 법을 보이기, 봉투의 수신처를 읽어 같은 곳으로 갈 편지를 나누기',
    detail: '처음 쓸 수 있었던 우표는 5문과 10문 두 종류였다. 첫 우편 노선은 한성과 인천을 이었다.',
    history: '1884년에 우정총국이 근대식 우편 업무를 시작했다. 그해 갑신정변으로 문을 닫으면서 첫 우편 노선도 끊겼다.',
    sources: [
      { label: '우정박물관 · 우편사업의 개시', url: 'https://www.koreapost.go.kr/postmuseum/subIndex/4513.do' },
      { label: '우정박물관 · 최초의 우표', url: 'https://kpds.koreapost.go.kr/postmuseum/subIndex/4531.do' },
    ],
  },
  {
    endYear: 1898,
    era: '대한제국 1898년 여름',
    place: '한성의 독립신문 인쇄 작업터',
    roles: ['식자공', '교정원', '기자'],
    work: '한글 지면의 띄어쓰기를 읽어 보기, 견본에서 빠진 글자를 찾아 표시하기, 찍어 낸 신문을 접어 나누기',
    detail: '날마다 신문을 내기 시작한 뒤로 오늘 찾은 오자는 오늘 손봐야 했다. 한 칸의 틈을 잘못 두면 소리 내 읽는 뜻까지 달라졌다.',
    history: '독립신문은 한글판에 띄어쓰기를 썼다. 한글판과 영문판을 따로 내던 이 신문은 1898년 7월부터 일간으로 발행되었다.',
    sources: [{ label: '국가유산청 · 독립신문', url: 'https://digital.khs.go.kr/heri/heriDetail.do?ctptNo=4411105060000&ctptUid=13983497591123025829' }],
  },
  {
    endYear: 1933,
    era: '일제강점기 1933년',
    place: '영등포 경성방직 공장의 직기 사이',
    roles: ['직공'],
    work: '직기에 보낼 실을 나르기, 베가 짜이다 실이 끊긴 자리를 찾아 다시 잇는 법을 배우기',
    detail: '끊어진 실을 고치는 동안에도 옆줄 직기는 돌아갔다. 손을 멈춘 이유를 말하려면 기계 소리보다 큰 목소리가 필요했다.',
    history: '경성방직은 영등포에 면직물 공장을 두었다. 1933년에 증축을 마친 공장에는 직기가 672대 있었다.',
    sources: [{ label: '한국학중앙연구원 · 경성방직주식회사', url: 'https://encykorea.aks.ac.kr/Article/E0077991' }],
  },
  {
    endYear: 1951,
    era: '한국전쟁 중인 1951년',
    place: '피란지 부산의 임시 교실',
    roles: ['학생', '교사'],
    work: '늦게 온 아이에게 앉을 자리를 내기, 앞줄에서 받아 적은 글자를 뒷줄에 옮겨 주기, 수업을 마치고 걸상을 함께 나르기',
    detail: '책과 자리가 모자랐다. 한 아이가 앞에서 읽으면 뒤에 앉은 아이는 들리는 대로 자기 종이에 옮겨야 했다.',
    history: '1951년 12월의 부산 현지 보도에는 피란 온 중학생들이 천막이나 판자로 마련한 교실에서 배웠다고 적혀 있다. 여러 학교가 한곳에 모여 수업하기도 했다.',
    sources: [{ label: '국사편찬위원회 · 1951년 부산 피난학교 실태 보도', url: 'https://db.history.go.kr/contemp/level.do?levelId=dh_023_1951_12_16_0060' }],
  },
  {
    endYear: 1969,
    era: '1960년대 후반',
    place: '서울 청계천 평화시장 봉제 작업장',
    roles: ['재봉사', '견습공', '사장'],
    landscapes: ['market'],
    work: '막 재봉틀에서 나온 옷의 실밥 따기, 다림질한 옷을 포개고 다음 묶음을 가져오는 견습 일',
    detail: '비좁은 작업대에 옷이 쌓이면 옆사람이 움직일 자리부터 없어졌다. 실밥 하나가 남으면 이미 포갠 옷을 다시 풀어야 했다.',
    history: '평화시장은 1960년대에 기성복 도매시장으로 성장했다. 좁은 봉제 작업장에서 견습 보조공들은 실밥을 뜯고 다림질을 하며 재봉 일을 도왔다.',
    sources: [{ label: '국사편찬위원회 · 평화시장의 봉제 노동', url: 'https://contents.history.go.kr/data/pdf/eh/eh_n0930_0010.pdf' }],
  },
  {
    endYear: 1974,
    era: '1974년 서울 지하철 개통 첫해',
    place: '서울 지하철 1호선 종로 구간의 매표 창구',
    roles: ['매표원'],
    work: '목적지를 되물어 표를 건네기, 거스름돈을 세고 지하철이 처음인 손님에게 개찰구를 가리켜 주기',
    detail: '표를 한 장 고르는 동안에도 줄은 길어졌다. 목적지를 잘못 들으면 손님은 창구로 돌아와야 했다.',
    history: '서울 지하철 1호선은 1974년에 개통했다. 그해의 서울시 지하철 운임 규정에는 승차권의 종류와 운임이 남아 있다.',
    sources: [{ label: '국가기록원 · 1974년 서울시 지하철 운임 규정', url: 'https://theme.archives.go.kr/next/localSelf/records/detail.do?flag=0&page=15&searchKey=&searchTxt=&seq=190' }],
  },
  {
    endYear: 1983,
    era: '1983년 여름',
    place: '서울 여의도 방송국 앞, 이산가족을 찾는 벽보가 붙은 광장',
    roles: ['자원봉사자', '대필가'],
    work: '어르신이 말한 고향과 헤어진 가족 이름을 종이에 받아 적기, 벽보를 붙이고 닮은 사연이 있는 자리까지 함께 걷기',
    detail: '이름 한 자나 마을 이름 하나가 달라도 찾는 사람은 지나칠 수 있었다. 벽보를 올리기 전에 적은 말을 임자에게 다시 읽어 주어야 했다.',
    history: '1983년 6월 KBS 이산가족 찾기 생방송이 시작되자 여의도에는 가족의 사연을 적은 벽보가 모였다. 현장 사진에는 벽보 곁을 지키는 사람들이 남아 있다.',
    sources: [{ label: 'KBS 아카이브 · 이산가족 찾기 현장 사진', url: 'https://world.kbs.co.kr/special/dispersed_families/page/photos.htm?lang=k' }],
  },
  {
    endYear: 1996,
    era: '1996년, PC통신 시절',
    place: '집 전화선에 물린 하이텔 단말기 앞, 동호회 자료실',
    roles: ['대학생', '회사원'],
    work: '게시판에 올라온 초보 회원의 접속 질문에 답하기, 찾기 어려운 자료의 제목을 다시 적어 목록으로 올리기',
    detail: '집 전화선 하나를 같이 썼다. 식구가 급히 전화를 써야 하면 쓰던 글을 마칠지 접속부터 끊을지 정해야 했다.',
    history: '당시에는 전화망을 쓰는 PC통신이 인기를 끌었다. 하이텔에서는 전용 단말기로 게시판과 동호회, 자료실에 들어갈 수 있었다.',
    sources: [{ label: '서울생활사박물관 · 하이텔 단말기', url: 'https://museum.seoul.go.kr/sulm/board/NR_boardView.do?bbsCd=1176&seq=20230918102822170' }],
  },
  {
    endYear: 2002,
    era: '2002년 한일 월드컵',
    place: '서울월드컵경기장 주변의 안내소',
    roles: ['안내원'],
    work: '외국에서 온 관중의 지도를 돌려 같은 방향으로 보기, 경기장 가는 길을 짚어 주고 일행을 놓친 사람을 안내소로 데려가기',
    detail: '경기 시작 시각은 정해져 있었다. 말이 통하지 않을 때는 길게 설명하는 것보다 종이 지도의 갈림길 하나를 짚는 편이 빨랐다.',
    history: '2002년 4월 서울시는 월드컵에 오는 외국 선수단과 관광객을 환영하고 안내할 시민 서포터즈를 모집했다. 당시 모집 공고에 안내와 응원 일이 함께 적혀 있다.',
    sources: [{ label: '서울역사박물관 · 2002년 서울시민 서포터즈 모집 공고', url: 'https://museum.seoul.go.kr/www/board/NR_boardView.do?bbsCd=1014&seq=00000000000000013&sso=ok' }],
  },
  {
    endYear: 2018,
    era: '2018년 1월, 평창 동계올림픽 개막 전',
    place: '평창 올림픽 슬라이딩 센터의 썰매 트랙',
    roles: ['정빙원'],
    landscapes: ['mountain'],
    work: '트랙을 돌며 패인 자리를 찾아 표시하기, 정빙 담당자 곁에서 얼음 부스러기를 치우고 손질한 구간을 다시 살피기',
    detail: '굽이가 달라질 때마다 얼음의 모양도 달랐다. 아침에 고르게 다듬은 곳도 성에가 끼면 다시 들여다봐야 했다.',
    history: '대회 개막을 앞둔 2018년 1월, 슬라이딩 센터의 정빙 담당자는 매일 트랙을 살폈다. 얼음이 패인 곳은 메우고 솟은 부분은 코스 모양에 맞춰 손으로 깎았다.',
    sources: [{ label: '문화체육관광부 위클리 공감 · 평창 정빙 담당자 인터뷰', url: 'https://www.korea.kr/goNewsRes/attaches/2019.05/23/57_20180115_01I0vUscYDGJM000.pdf' }],
  },
  {
    endYear: 2023,
    era: '2023년 2월',
    place: '지하철 서울역, 승차권 발매기 앞',
    roles: ['안내사'],
    work: '화면이 처음으로 돌아가 당황한 승객과 목적지부터 다시 찾기, 손님이 직접 표를 뽑을 때까지 곁에서 다음 버튼을 짚어 주기',
    detail: '대신 눌러 주면 줄은 빨리 줄었다. 승객이 돌아올 때 혼자서도 표를 뽑게 하려면 스스로 버튼을 찾아볼 시간이 필요했다.',
    history: '서울시는 2023년 2월 디지털 안내사를 역과 시장 등에 배치했다. 서울역에서는 주황색 근무복을 입은 안내사들이 승객에게 무인 발매기 사용법을 설명했다.',
    sources: [
      { label: '서울특별시 · 2023년 디지털 안내사 현장 배치', url: 'https://news.seoul.go.kr/gov/archives/545166' },
      { label: '내 손안에 서울 · 서울역 발매기 앞 현장 취재', url: 'https://mediahub.seoul.go.kr/archives/2006924?tr_code=new01' },
    ],
  },
];

const periods = [
  {key:'early', label:'선사시대', through:-1},
  {key:'ancient', label:'고대·고려', through:1391},
  {key:'joseon', label:'조선', through:1875},
  {key:'modern', label:'개항기·일제강점기', through:1945},
  {key:'recent', label:'광복 이후', through:Infinity},
];

// Older saved and shared cards sometimes used an entire description as their role.
export function shortRole(role,place) {
  if(typeof role!=='string'||!role.trim().includes(' '))return role;
  const last=role.trim().split(/\s+/).at(-1);
  const setting=catalog.find(entry=>entry.place===place);
  if(catalog.some(entry=>entry.roles.includes(last))||['서기','학생','일꾼','견습생','조수'].includes(last))return last;
  if(last==='사람' && setting)return setting.roles[0];
  return role;
}

export function drawContext(landscape,random=Math.random) {
  const pick=items=>items[Math.floor(random()*items.length)];
  const matches=landscape.key==='any' ? catalog : catalog.filter(entry=>entry.landscapes?.includes(landscape.key));
  const byPeriod=new Map();
  for (const entry of matches) {
    const group=periods.find(period=>entry.endYear<=period.through);
    if (!byPeriod.has(group)) byPeriod.set(group,[]);
    byPeriod.get(group).push(entry);
  }
  const period=pick([...byPeriod.keys()]);
  const {era,place,roles,work,detail,history,sources}=pick(byPeriod.get(period));
  const selectionNote=landscape.key==='any'
    ? '장소를 따로 고르지 않아 한국사 전체에서 배경을 골랐습니다. 이야기의 무대는 ‘'+place+'’입니다.'
    : '그립다고 고른 곳은 ‘'+landscape.label+'’입니다. 이 풍경과 가까운 한국사 현장 가운데 ‘'+place+'’에서 이야기가 시작됩니다.';
  return {era,place,roles,work,detail,history,sources,period:period.key,selectionNote};
}

// The browser and the writer must draw the same setting, including after a retry.
function storyRandom(answers) {
  let seed=answers.reduce((n,answer)=>Math.imul(n ^ (answer+1),16777619)>>>0,2166136261);
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  return random;
}
export function settingForAnswers(landscape,answers) {
  return drawContext(landscape,storyRandom(answers));
}

// Include every possible job for the chosen scene. Only the writer picks the real job.
export function jobCards(landscape,answers) {
  const setting=settingForAnswers(landscape,answers);
  const random=storyRandom([...answers,34]);
  const cards=setting.roles.map(role=>({role,period:setting.period}));
  const pool=catalog.filter(entry=>!entry.roles.some(role=>setting.roles.includes(role)));
  while (cards.length<3 && pool.length) {
    const [entry]=pool.splice(Math.floor(random()*pool.length),1);
    const role=entry.roles[Math.floor(random()*entry.roles.length)];
    if (cards.some(card=>card.role===role)) continue;
    cards.push({role,period:periods.find(p=>entry.endYear<=p.through).key});
  }
  for(let i=cards.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1));
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}

// The four bars describe the fictional character. Only this small profile goes into a duel.
export const abilities=['배짱','물욕','처세','의리'];
export function storySeed(text){
  let h=2166136261;
  for(const c of text) h=Math.imul(h^c.codePointAt(0),16777619)>>>0;
  return h;
}
export function ratings(a){
  const [,item,,company,,value,judge,move]=a;
  const cap=n=>Math.min(5,Math.max(1,n));
  return [cap([4,2,3,1][move]+Number(company===0)+Number(item===0||judge===0)),
    cap([1,2,5,3,1][value]+Number(item===3)+Number(move===3)),
    cap([3,3,4,4,1][company]+Number(judge===2||judge===3)+Number(move===1)-Number(move===0)),
    cap([5,3,4,1][move]+Number(value===0||company===1)-Number(value===1&&move!==0))].join('');
}
export function character(reading){
  const {title,place,habitCue}=reading;
  // A legacy record may keep a full job description and no period key.
  const role=shortRole(reading.role,place);
  const setting=catalog.find(entry=>entry.place===place);
  const period=periods.some(p=>p.key===reading.period)?reading.period:
    periods.find(p=>setting&&setting.endYear<=p.through)?.key;
  const seed=storySeed([period,role,title,place,habitCue].join('|'));
  const move=['사람들 앞','무슨 일이','친구에게','나까지'].findIndex(p=>habitCue?.startsWith(p));
  const old=[(seed%5)+1,((seed>>>4)%5)+1,((seed>>>8)%5)+1,[5,3,4,1][move]||3].join('');
  return {period,role,stats:/^[1-5]{4}$/.test(reading.stats)?reading.stats:old,seed};
}
export function validCharacter(p){
  if(!p || typeof p.stats!=='string'||!/^[1-5]{4}$/.test(p.stats)||!Number.isInteger(p.seed)||p.seed<0||p.seed>4294967295)return false;
  if(!periods.some(e=>e.key===p.period))return false;
  return ['서기','하인','통역사','학생','일꾼','견습생','조수','심부름꾼'].includes(p.role)||catalog.some(e=>e.roles.includes(p.role));
}
export function quickCharacter(answers,landscape){
  const setting=settingForAnswers(landscape,answers);
  const seed=storySeed('quick/'+answers.join(''));
  return {period:setting.period,role:setting.roles[seed%setting.roles.length],stats:ratings(answers),seed};
}
