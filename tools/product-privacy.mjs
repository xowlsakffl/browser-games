export const privacyCopy = {
  ko: {
    title:'개인정보와 광고 안내', description:'게임 진행 방식과 첫 응답 집계, 원화 참고 환율, 광고 쿠키와 동의 설정을 안내합니다.',
    sections:[
      ['5판 도전장','도전장 링크에는 맞힌 개수와 다섯 대결의 상품 순서가 담겨요. 오늘의 5판은 상품 순서 대신 문제 날짜를 담아요. 내가 어느 쪽을 골랐는지와 장바구니 내역은 이 링크에 담기지 않아요.'],
      ['게임 기록','현재 라운드와 점수는 열린 페이지에서만 유지돼요. 게임을 새로고침하면 1라운드에서 0점으로 시작해요. 공유 링크를 새로고침하면 같은 대결을 다시 풀 수 있어요.'],
      ['대결 도달률','첫 문제를 푼 브라우저 중 몇 개가 5판과 10판까지 이어가는지 집계해요. 이 집계에는 무작위 브라우저 번호와 도달 단계(1·5·10)만 전송해요. 사이트 데이터를 지우거나 다른 브라우저를 사용하면 별도로 집계될 수 있어요. 브라우저에서 추적 방지 요청(DNT)이나 글로벌 개인정보 보호 제어(GPC)를 켜면 도달률을 전송하지 않아요.'],
      ['첫 응답 정답률','같은 브라우저가 한 대결에 처음 답하면 두 상품의 식별자, 고른 상품, 그 대결 전용 무작위 번호를 보내요. 서버는 첫 선택의 정답 여부를 한 번만 집계해요. 다시 시작하거나 언어를 바꿔도 중복 집계를 막도록 브라우저에 표시를 남기며, 연결이 끊기면 나중에 다시 보내요. 사이트 데이터를 지우면 새로 집계될 수 있어요. DNT나 GPC가 켜져 있으면 보내지 않아요.'],
      ['언어 선택','첫 방문에는 브라우저의 언어 설정을 사용해요. 언어 정보가 없으면 접속 국가를 참고해요. 한국어 또는 English를 직접 누르면 이 사이트의 쿠키에 선택한 언어를 1년 동안 기억해요.'],
      ['사진과 환율','사진은 이 사이트에서 불러와요. 원화 금액을 표시할 때 브라우저가 Frankfurter에 유럽중앙은행의 달러·원 기준환율을 요청합니다. 선택이나 점수는 요청에 들어가지 않아요.'],
      ['광고와 동의','공개 상품 도감과 주제별 페이지에는 Google 애드센스 광고가 표시될 수 있어요. Google과 광고 파트너는 IP 주소, 쿠키, 기기 식별자와 방문 정보를 이용해 광고를 제공하고 측정할 수 있어요. 동의 메시지가 적용되는 지역에서는 광고 페이지 하단의 광고 동의 설정에서 선택을 변경할 수 있어요.']
    ], google:'Google의 파트너 사이트 데이터 사용', controls:'내 광고 센터'
  },
  en: {
    title:'Privacy and advertising', description:'How game sessions, first-answer statistics, exchange rates and ad preferences work.',
    sections:[
      ['Five-round challenges','The link contains your score and the order of the ten products. Daily challenges use the quiz date instead of the product order. The link omits the individual choices and the shopping receipt.'],
      ['Game progress','Your current round and score last only while the page is open. Reload the game to start at round one with a score of zero. Reloading a shared matchup lets you play that same matchup again.'],
      ['Rounds completed','We count how many browsers that answer one matchup go on to answer five and ten. Only a random browser ID and the milestone (1, 5 or 10) are sent for this count. Another browser or clearing site data can start a separate count. Enabling Do Not Track or Global Privacy Control in your browser turns this measurement off.'],
      ['First-answer accuracy','For the first answer to a matchup this browser sends the product IDs, the selected product and a random token specific to that matchup. We count whether that first pick was correct. Browser storage prevents repeat counts across restarts and language changes and queues offline picks for retry. Clearing site data can start a new count. Do Not Track and Global Privacy Control turn off this measurement.'],
      ['Language preference','On your first visit we use your browser’s language preferences. If none are available, we use the country of the connection. Selecting 한국어 or English saves that choice in a cookie on this site for one year.'],
      ['Photos and exchange rates','Photos load from this site. For approximate won amounts, your browser requests the European Central Bank’s USD/KRW reference rate from Frankfurter. The request contains no choices or scores.'],
      ['Advertising and consent','Product listings and topic guides may display Google AdSense ads. Google and its partners may use IP addresses, cookies, device identifiers and browsing data to serve and measure advertising. Where a consent message applies, use Ad consent settings at the bottom of an ad-supported page to revisit your choice.']
    ], google:'How Google uses data on partner sites', controls:'My Ad Center'
  }
};
