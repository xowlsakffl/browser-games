<h1 align="center">전생록 · 前生錄</h1>

<p align="center"><strong>다른 시대에 태어났어도, 나는 같은 선택을 했을까?</strong></p>

<p align="center">
  <a href="https://jeonsaengrok.com/#reading">내 전생 테스트하기</a>
  &nbsp;·&nbsp;
  <a href="https://jeonsaengrok.com/result.html#example">예시 결과 카드 열기</a>
  &nbsp;·&nbsp;
  <a href="https://jeonsaengrok.com/records.html">이야기 서고</a>
</p>

[![강 위의 작은 배와 붉은 해가 그려진 전생록의 수묵 산수화](web/assets/landscape.jpg)](https://jeonsaengrok.com/)

전생록은 **여덟 가지 선택을 단서로 AI가 한국사 속 한 사람의 전생을 단편으로 쓰는 한국어 웹 서비스**입니다. 카드를 열면 먼저 시대와 직업이 드러납니다. 이야기의 갈림길에서 지금의 내가 고를 쪽을 누르면, 전생의 내가 내린 결정과 그 뒤에 벌어진 일이 펼쳐집니다.

## 장부에서 사라진 세 줄

> **조선 후기 · 수원 화성 / 서기**
>
> 돈궤는 하나, 장부에서 이름이 빠진 일꾼은 셋. 열쇠를 쥔 감독이 당신 앞을 지나갑니다.

감독을 붙잡고 내 실수를 밝힐까요? 아니면 내 쌀로 세 집의 저녁부터 챙길까요? 선택을 누르면 막내 일꾼이 보름 뒤에 어떤 말을 꺼냈는지 읽을 수 있습니다. [이 장면 체험하기](https://jeonsaengrok.com/result.html#example)

## 시대별 이야기 서고

| 구석기 · 전곡리 | 조선 후기 · 한산 | 1974년 · 서울 종로 |
| :--- | :--- | :--- |
| [![한탄강가에 놓인 돌과 석기](web/assets/era-early.jpg)](https://jeonsaengrok.com/stories/jeongokri-stone-flake.html) | [![산 아래 마을에서 열린 장터](web/assets/era-joseon.jpg)](https://jeonsaengrok.com/stories/hansan-ramie-sleeve.html) | [![강 위의 다리를 건너는 초록색 버스](web/assets/era-recent.jpg)](https://jeonsaengrok.com/stories/jongno-ticket-window.html) |
| **[망치돌을 놓은 손](https://jeonsaengrok.com/stories/jeongokri-stone-flake.html)** | **[기름 반 병 값의 소맷부리](https://jeonsaengrok.com/stories/hansan-ramie-sleeve.html)** | **[창구 밖에선 거짓말이 된 세 글자](https://jeonsaengrok.com/stories/jongno-ticket-window.html)** |

## 내 선택은 어떻게 이야기가 될까?

설문은 한 화면에 한 문항씩 열립니다. 보기를 누르면 다음 문항으로 넘어가고, 이전 질문에서 답을 고칠 수 있습니다.

- **시대와 직업**은 선사 시대부터 광복 이후까지 한국사에 직접 연결된 34개 현장 안에서 정합니다. 첫 답에서 고른 일과 관련된 현장으로 후보를 좁힌 뒤 전생록이 시대와 일터를 정합니다.
- **갈림길**에는 내게 중요한 것과 두려운 일이 동시에 걸립니다. 식량이 부족할 때와 실수가 드러날 때의 선택이 인물의 행동이 됩니다.
- **결말**에는 그 선택의 이득과 대가, 다시 만나고 싶은 사람의 흔적이 남습니다. 결과 카드에서 설문 답이 쓰인 대목과 시대 자료를 확인할 수 있습니다. [전생의 뜻과 풀이법](https://jeonsaengrok.com/past-life.html)

집필 요청에는 여덟 개의 답 번호만 담습니다. 서버는 선택지와 한국사 배경을 AI에 전달합니다. [개인정보와 광고 안내](https://jeonsaengrok.com/privacy.html)

<details>
<summary><strong>개발 환경과 테스트</strong></summary>

브라우저 화면과 공개 단편은 [web](./web/), AI 집필과 이용 한도 처리는 [worker](./worker/), D1 스키마 변경은 [drizzle](./drizzle/)에 있습니다. Node.js 22.13 이상에서 다음 명령으로 테스트할 수 있습니다.

```sh
npm ci
npm test
```

</details>
