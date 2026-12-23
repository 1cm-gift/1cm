# 1cm 밀면 1cm 자라요

친구 아기에게 80 사이즈 여름옷을 사 주면 언제 입을까요?
태어난 날을 넣고 빨간 책을 손가락으로 1cm 밀면 아기가 1cm 자라요. 날짜와 창밖 계절도 같이 바뀌어서, 그 옷이 맞는 날이 정말 여름인지 바로 보여요. 안 맞으면 제철에 맞는 사이즈로 바꿔 주고, 선물에 붙일 쪽지와 꺼낼 날 달력까지 이어져요.

- 열어 보기: https://1cm-gift.github.io/1cm/
- 누가 언제 여나: 출산 선물이나 돌 선물로 아기 옷을 사려는 사람이, 결제하기 전에 사이즈를 고를 때

![처음 화면, AI 답을 지나는 화면, 겨울에 맞는 80, 여름에 맞는 70](shots/flow.png)

## GenRank.com 데이터에서 찾은 것

‘아기 옷 선물하기 좋은 브랜드 뭐 있어?’에 AI들이 9주 동안 내놓은 답 66개를 읽었어요(2026년 12월 20일 주까지).

- 7개가 70 사이즈를 금방 작아지는 ‘신생아 옷’으로 봤어요. 한국 아기 키 조사에서 70이 가장 많은 때는 7~9개월이에요. 겨울에 태어난 아기의 첫 여름에 맞는 옷이 바로 70이에요.
- 80 사이즈를 언제 입는지 말한 17개는 갈렸어요. 6개월부터 5개, 돌 전후 7개, 돌 지나서 5개예요. 여섯 달이 어긋나면 여름옷이 겨울에 맞아요.
- 38개가 계절을 따지라고 했어요. 그 계절이 언제인지는 아기마다 스스로 계산해야 해요.

그래서 이 답들을 문틀 옆 벽에 적어 두고, 아기를 밀어 올리며 키와 견주게 했어요. 사이즈(70~90)를 바꾸면 그 사이즈에 대한 AI 답이 벽에 나와요.

최신 숫자는 [site/facts.json](site/facts.json)에 있고, 화면도 이 파일로 만들어요. AI가 자주 꼽았다고 품질이나 판매가 1위라는 뜻은 아니에요.

## 실행 방법

Node.js 24가 필요하고, 따로 설치할 패키지는 없어요.

```sh
node site/build.mjs                              # facts.json 으로 docs/ 21쪽 만들기
python3 -m http.server 8793 --directory docs     # http://localhost:8793 에서 보기
```

새 주 답으로 숫자를 다시 셀 때는 GenRank.com API 키가 필요해요. `.env` 파일에 `GENRANK_API_KEY=...` 한 줄을 적어요.

```sh
node --env-file=.env scripts/update.mjs && node site/build.mjs
```

키는 이 명령을 돌릴 때만 쓰고, 화면과 저장소에는 들어가지 않아요. 답을 읽지 못하면 `facts.json`을 그대로 두고 멈춰요. 이미 새 주를 읽었으면 호출 없이 끝나요. `.github/workflows/weekly.yml`은 저장소 비밀값 `GENRANK_API_KEY`를 넣으면 날마다 새 주가 나왔는지 보고 같은 일을 해요.

## 쓴 GenRank.com API

| 경로 | 쓰는 곳 |
|---|---|
| `GET /api/v2/questions/{slug}/results?language=ko&week={일요일}` | 질문마다 AI 답 원문과 답에 나온 이름 |

질문 네 개를 읽어요: `baby-clothing-best-baby-gift`, `baby-carriers-best-general-2`, `baby-toys-best-educational-blocks`, `baby-toys-best-general`. 답 원문은 저장소에 올리지 않아요.

## 안 될 때 화면에 나오는 말

| 때 | 화면 |
|---|---|
| 고른 사이즈를 말한 AI 답이 없음 | 벽에 「말한 AI 답이 없어요」 |
| 새 주 답을 아직 못 읽음 | 「가장 새 주의 답은 아직 읽지 못했어요」와 지금 자료의 주 |
| 두 돌이 넘었거나 너무 먼 예정일 | 「두 돌 전 아기와 열 달 안의 예정일까지 볼 수 있어요」 |
| 넣은 키가 그 나이와 크게 다름 | 「키를 다시 확인해 주세요」 |
| 선물하기에 늦은 아기띠, 점퍼루 | 「이 아기에게 점퍼루는 늦었어요」와 옷 고르기 단추 |
| 자동 복사가 막힘 | 「글을 길게 눌러 복사하세요」 |

## 파일

| 파일 | 하는 일 |
|---|---|
| `site/core.mjs` | 사이즈와 키, 개월, 계절 계산. 화면과 빌드가 같이 써요 |
| `site/app.js` · `body.html` · `style.css` | 미는 화면 |
| `site/build.mjs` | 첫 쪽, 태어난 달 12쪽, 사이즈 5쪽, 선물 3쪽, 사이트맵 |
| `scripts/update.mjs` | API로 답을 읽고 세기 |
| `scripts/check.mjs` | 화면을 1,005가지로 눌러 문구, 단추, 쪽지의 달이 서로 맞는지 보기 |
| `scripts/shots.mjs` | 공유 그림, 화면 사진, 폭마다 넘침 재기([기록](shots/README.md)) |

## 근거와 한계

- 사이즈와 개월: 「유아복의 KS 치수체계 개정을 위한 제안 연구」, 한국의류산업학회지 16권 1호(2014). [논문](https://koreascience.kr/article/JAKO201412835857603.pdf). 개월마다 가장 많은 키를 쓰고, 그 사이는 선으로 이었어요. 아기마다 자라는 속도는 달라서, 지금 키를 넣으면 그 비율만큼 맞춰요.
- 권하는 사이즈: 제철에 한 달 넘게 맞는 것 가운데 가장 먼저 입는 사이즈예요. 넉넉하게 입히는 것은 따지지 않아요.
- AI 답 세기: 정해 둔 규칙으로 세어요. 2026년 12월 20일 주까지는 사이즈가 나온 답의 원문을 Claude가 모두 읽어 규칙과 맞춰 봤고, 그 뒤 주는 규칙으로만 세요.
- 키를 사이즈로 쓰는 브랜드: 「시판 유아동복 치수체계에 관한 연구」(2014). [논문](https://koreascience.kr/article/JAKO201408739559066.pdf)
- 물건 기준: [베이비뵨 미니 설명서](https://a.storyblok.com/f/187315/x/0301cfadea/2676a-bc-mini_om_us_print.pdf), [레고 듀플로 안내](https://www.lego.com/en-hk/themes/duplo/about), [피셔프라이스 점퍼루 설명서](https://service.mattel.com//instruction_sheets/K6070pr-0822.pdf)
- 실물 크기는 기기마다 어림한 값에서 시작해요. 「자 맞추기」에서 교통카드로 맞추면 정확해져요.

## 쓴 도구

- Claude(Claude Code): 자료 조사, 코드, 그림(SVG), 문구를 만들었어요. 주제와 방향은 사람이 정하고 시제품을 써 보며 바꿨어요.
- 글꼴: IBM Plex Sans KR, 나눔손글씨 펜(둘 다 SIL OFL, Google Fonts)
- 남의 코드, 음악, 그림은 쓰지 않았어요.

출처: [GenRank.com](https://www.genrank.com/ko-kr)
