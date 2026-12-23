# 1cm 밀면 1cm 자라요

휴대폰 화면이 문틀의 자가 돼요. 빨간 책을 손가락으로 1cm 밀면 아기가 1cm 자라고, 날짜와 창밖 계절이 같이 넘어가요.
친구 아기에게 사 줄 80 사이즈 여름옷이 맞는 날, 창밖이 정말 여름인지 바로 보여요.

- 열어 보기: https://1cm-gift.github.io/1cm/
- 누가 언제 여나: 출산, 백일, 돌 선물로 아기 옷을 사려는 사람이 결제 직전에 사이즈를 고를 때
- 다시 여는 때: 적어 둔 아기의 다음 선물 날. 수첩에서 선물 날 알림을 달력에 넣어 두면 일주일 전에 알려 주고, 다시 열면 지난번보다 몇 cm 컸을지와 골라 둔 옷을 입을 날까지 며칠 남았는지부터 보여 줘요
- 선물 받은 사람이 여는 때: 쪽지와 같이 간 링크를 열면 「12.6cm 더 자라면 이 옷이 딱 맞아요」가 실물 길이의 띠로 보여요. 화면보다 긴 띠는 밀어 올리며 봐요

![처음 화면, 겨울에 맞는 80, 여름에 맞는 70, 옷 고르기, 선물 받은 사람이 열었을 때, 한 달 뒤 다시 열었을 때](shots/flow.png)

## GenRank.com 데이터에서 찾은 것

‘[아기 옷 선물하기 좋은 브랜드 뭐 있어?](https://www.genrank.com/ko-kr/q/baby-clothing-best-baby-gift)’에 AI들이 9주 동안 내놓은 답 66개를 읽었어요(2026년 12월 20일 주까지).

- **70, 80 같은 치수로 사이즈를 권한 답 22개 모두에 80이 들어 있어요.** 「6~12개월용」처럼 개월로만 권한 답과, 70이나 75를 금방 작아지는 신생아 옷이라고만 한 답은 빼고 셌어요. 화면의 첫 물음 「AI가 권한 80, 여름옷으로 선물하면 언제 입을까요?」의 80은 이렇게 센 답에서 가장 많이 나온 사이즈예요.
- **그런데 7월 18일~12월 14일에 태어난 아기는 80 여름옷을 여름에 한 달도 못 입어요.** 365일 가운데 150일이에요. 80 겨울옷은 1월 15일~6월 14일생이 그래요. 둘 다 제철에 맞는 생일은 1년에 64일뿐이에요. 한국 아기에게 개월마다 가장 많은 키로, 2026년 생일 365개를 하나씩 넣어 계산했어요(`site/core.mjs`의 `misfit`).
- 38개가 계절을 따지라고 했어요. 그 계절이 언제인지는 아기마다 스스로 계산해야 해요.
- 7개가 70 사이즈를 금방 작아지는 신생아 옷으로 봤어요. 그런데 9월 14일~1월 16일에 태어난 아기가 첫 여름에 입는 옷이 바로 70이에요.

AI가 자주 꼽았다고 품질이나 판매가 1위라는 뜻은 아니에요.

## GenRank.com API를 쓰는 곳

| 순서 | 파일 | 하는 일 |
|---|---|---|
| 1 | [`api/genrank.mjs`](api/genrank.mjs) | `GET https://www.genrank.com/api/v2/runs?language=ko` 로 새 주를 다 쟀는지 묻고, `GET https://www.genrank.com/api/v2/questions/{slug}/results?language=ko&week={일요일}` 로 그 주의 AI 답 원문과 답에 나온 이름을 읽어요 |
| 2 | [`api/update.mjs`](api/update.mjs) | 질문 네 개, 9주 치 응답을 세어 [`docs/data/genrank.json`](docs/data/genrank.json)을 만들어요 |
| 3 | [`site/app.js`](site/app.js)의 `load()` | 화면이 열릴 때 그 파일을 불러 벽 글씨, 답 개수, 옷 고르기 목록을 그려요. AI 답을 센 숫자는 화면 코드에 적어 두지 않았어요 |
| 4 | [`.github/workflows/weekly.yml`](.github/workflows/weekly.yml) | 날마다 아침에 새 주가 나왔는지 보고, 나왔으면 1~2를 다시 하고 사이트를 다시 만들어요 |

질문 네 개: `baby-clothing-best-baby-gift`, `baby-carriers-best-general-2`, `baby-toys-best-educational-blocks`, `baby-toys-best-general`.
읽은 응답은 `data/weeks`에 저장해 두고 다시 써요. 답 원문은 저장소에 올리지 않아요. 숫자 옆에는 그 숫자가 나온 GenRank.com 질문이나 브랜드 페이지 링크와 측정 주를 붙였어요.

## 안 될 때 화면에 나오는 말

문구는 [`site/messages.mjs`](site/messages.mjs)에 있고, `site/app.js`가 띄워요. `node scripts/states.mjs`가 일부러 그렇게 만들어서 확인해요.

| 때 | 화면 |
|---|---|
| 읽는 중 | 「GenRank 답 읽는 중」 |
| 4초 넘게 느림 | 「4초가 넘었어요. AI 답이 늦게 오고 있어요. 키와 계절은 먼저 볼 수 있어요」 |
| 못 부름(오류, 끊김, 20초 넘음) | 「AI 답을 못 불러왔어요」와 「다시 부르기」 단추. 밀기와 옷 찾기는 그대로 돼요 |
| 빈 결과 | 「모아 둔 AI 답이 비어 있어요」, 그 사이즈를 권한 답이 없으면 「85를 권한 AI 답이 없어요」 |
| 새 주 답을 API가 안 줌 | 「12월 27일 주 답을 GenRank.com에서 못 받았어요(오류 503). 12월 20일 주까지의 답이에요」. 아직 안 나온 것과 늦은 것은 다른 말로 알려요 |
| 또래보다 커서 90도 작음 | 「100 여름옷 찾기」로 바뀌고, 95나 100을 보라고 알려요 |
| 두 돌이 넘었거나 너무 먼 예정일 | 「두 돌 전 아기와 열 달 안의 예정일까지 볼 수 있어요」 |
| 넣은 키가 그 나이와 크게 다름 | 「키를 다시 확인해 주세요」 |
| 휴대폰이 저장을 막음 | 「이 브라우저가 저장을 막고 있어요」 |

![못 불렀을 때, 새 주를 못 받았을 때, 늦을 때, 아기 수첩](shots/states.png)

## 다시 여는 까닭

- **아기 수첩**([`site/diary.mjs`](site/diary.mjs)): 이름과 태어난 날을 적으면 이 휴대폰에만 저장해요. 다음에 열면 그 아기가 지난번 키에서 오늘 키까지 자라며 나오고, 문틀에 지난번 날짜가 빨간 줄로 남아 있어요. 골라 둔 사이즈와 옷도 기억해서 「70 여름옷은 142일 뒤부터」처럼 알려 줘요.
- **다음 선물**: 백일, 첫돌, 두 돌이 며칠 남았는지와 그날 주면 제철에 맞는 사이즈를 미리 보여 줘요.
- **선물 날 알림**: 수첩에서 달력 파일을 받아 넣으면, 파일에 알림이 들어 있어서 선물 날마다 일주일 전 아침 9시에 휴대폰이 알려 줘요. 옷을 꺼낼 날도 따로 넣을 수 있어요. 일정 속 링크로 열면 휴대폰이 수첩을 지웠어도 그 아기부터 이어져요.
- **새 답**: 지난번 뒤로 새 주 답이 들어왔으면 몇 개가 80을 권했는지 알려 줘요.

## 무엇을 어디서 보나

| 볼 것 | 화면 | 파일 |
|---|---|---|
| AI 답으로 만든 결과 | [첫 화면](https://1cm-gift.github.io/1cm/)의 물음과 벽 글씨, 「70 여름옷 고르기」 목록 | `api/genrank.mjs`, `api/update.mjs`, `docs/data/genrank.json` |
| 데이터에서 찾은 사실 | [80은 여름에 맞을까](https://1cm-gift.github.io/1cm/q/baby-clothing-best-baby-gift/) | `site/core.mjs`의 `misfit` |
| 고른 것에 따라 달라지는 결과 | 태어난 날, 키, 사이즈, 옷을 바꿔 보기 | `site/core.mjs`의 `run`, `pick` |
| 이어서 할 일 | 브랜드별 찾기, 선물 쪽지, 달력, 받는 사람 링크 | `site/app.js`의 `buy`, `letter` |
| 질문, 브랜드, 카테고리 주소 | [질문](https://1cm-gift.github.io/1cm/q/baby-toys-best-educational-blocks/), [브랜드](https://1cm-gift.github.io/1cm/brand/%EB%B0%8D%ED%81%AC%EB%AE%A4/), [카테고리](https://1cm-gift.github.io/1cm/category/toys/) | `site/build.mjs` |
| 안 될 때 | 위 표와 사진 | `site/messages.mjs`, `scripts/states.mjs` |

## 실행 방법

Node.js 24가 필요하고, 따로 설치할 패키지는 없어요.

```sh
node site/build.mjs                              # docs/data/genrank.json 으로 docs/ 31쪽 만들기
python3 -m http.server 8793 --directory docs     # http://localhost:8793 에서 보기
```

새 주 답을 읽을 때는 GenRank.com API 키가 필요해요. `.env` 파일에 `GENRANK_API_KEY=...` 한 줄을 적어요.

```sh
node --env-file=.env api/update.mjs && node site/build.mjs
```

키는 이 명령과 GitHub 비밀값에만 쓰고, 화면과 저장소에는 들어가지 않아요.

## 파일

| 파일 | 하는 일 |
|---|---|
| `api/genrank.mjs` · `api/update.mjs` | GenRank.com API 부르기, 답 세기 |
| `site/core.mjs` | 사이즈와 키, 개월, 계절, 철이 어긋나는 생일 계산 |
| `site/app.js` · `diary.mjs` · `messages.mjs` · `body.html` · `style.css` | 미는 화면, 아기 수첩, 안 될 때 문구 |
| `site/build.mjs` | 첫 쪽, 태어난 달 12쪽, 사이즈 5쪽, 질문 4쪽, 브랜드 6쪽, 카테고리 3쪽, 사이트맵 |
| `docs/` | 만들어진 사이트. 손으로 고치지 않아요 |
| `scripts/check.mjs` | 화면을 1,005가지로 눌러 문구, 단추, 쪽지의 달이 서로 맞는지, 키를 따로 넣은 아기 240가지에서 빈 값이 안 보이는지 보기 |
| `scripts/states.mjs` | 느림, 오류, 빈 결과, 아기 수첩, 한 번 났던 고장을 실제로 만들어 보기 |
| `scripts/links.mjs` | 선물 24벌의 쪽지와 받은 사람 화면이 같은 말을 하는지, 작은 화면에서 글씨가 가려지지 않는지 보기 |
| `scripts/shots.mjs` | 공유 그림, 화면 사진, 폭마다 넘침 재기([기록](shots/README.md)) |

## 근거와 한계

- 사이즈와 개월: 「유아복의 KS 치수체계 개정을 위한 제안 연구」, 한국의류산업학회지 16권 1호(2014). [논문](https://koreascience.kr/article/JAKO201412835857603.pdf). 개월마다 가장 많은 키를 쓰고, 태어난 날은 50cm로 놓고, 그 사이는 선으로 이었어요. 아기마다 자라는 속도는 달라서, 지금 키를 넣으면 그 비율만큼 맞춰요.
- 제철: 여름은 6~8월, 겨울은 12~2월, 봄가을은 3~5월과 9~11월로 보고, 그 안에 30일 이상 맞으면 제철에 맞는 옷으로 세요. 기준을 바꾸면 80 여름옷이 어긋나는 생일은 150일에서 이렇게 달라져요. 45일 이상으로 보면 180일, 14일 이상이면 118일, 여름을 5~9월로 넓히면 89일이에요.
- 권하는 사이즈: 70부터 90 가운데 제철에 한 달 이상 맞고 가장 먼저 입는 사이즈예요. 넉넉하게 입히는 것은 따지지 않아요.
- AI 답 세기: 정해 둔 규칙으로 세어요. 2026년 12월 20일 주까지는 사이즈가 나온 답의 원문을 Claude가 모두 읽어 규칙과 맞춰 봤고, 그 뒤 주는 규칙으로만 세요.
- 키를 사이즈로 쓰는 브랜드: 「시판 유아동복 치수체계에 관한 연구」(2014). [논문](https://koreascience.kr/article/JAKO201408739559066.pdf)
- 물건 기준: [베이비뵨 미니 설명서](https://a.storyblok.com/f/187315/x/0301cfadea/2676a-bc-mini_om_us_print.pdf), [레고 듀플로 안내](https://www.lego.com/en-hk/themes/duplo/about), [피셔프라이스 점퍼루 설명서](https://service.mattel.com//instruction_sheets/K6070pr-0822.pdf)
- 실물 크기는 기기마다 어림한 값에서 시작해요. 「자 맞추기」에서 교통카드로 맞추면 정확해져요.

## 쓴 도구

- Claude: 자료 조사, 코드, 그림(SVG), 문구를 만들었어요. 주제와 방향은 사람이 정하고 시제품을 써 보며 바꿨어요.
- 글꼴: IBM Plex Sans KR, 나눔손글씨 펜(둘 다 SIL OFL, Google Fonts)
- 남의 코드, 음악, 그림은 쓰지 않았어요.

출처: [GenRank.com](https://www.genrank.com/ko-kr)
