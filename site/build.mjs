// node site/build.mjs             → docs/ (배포용 정적 HTML 21쪽과 sitemap.xml)
// node site/build.mjs <파일 경로>  → 한 쪽짜리 미리보기
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { BAND, cell, dayAt, pick, rows, run, wears, when, ym } from './core.mjs'
const SITE = 'https://1cm-gift.github.io/1cm/'
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8')
const F = JSON.parse(read('facts.json')), css = read('style.css'), body = read('body.html'), js = read('core.mjs').replace(/^export /gm, '') + read('app.js')
const short = s => { const [, m, d] = s.split('-').map(Number); return `${m}월 ${d}일 주` }, src = ({ slug, total }) => ({ slug, total })
const AI = JSON.stringify({ last: F.last, week: short(F.last), says: F.cloth.says, mini: F.mini.hit, duplo: F.duplo.hit, jump: F.jump.hit, src: { cloth: src(F.cloth), mini: src(F.mini), duplo: src(F.duplo), jump: src(F.jump) } })
const day = s => { const [y, m, d] = s.split('-').map(Number); return `${y}년 ${m}월 ${d}일` }, week = `<small>(${day(F.last)} 주까지 ${F.weeks}주)</small>`
const GR = 'https://www.genrank.com/ko-kr', q = (f, text) => `<a href="${GR}/q/${f.slug}">‘${text}’</a>`
const today = new Date(F.last + 'T00:00:00'), months = Array.from({ length: 12 }, (_, i) => i + 1), SIZES = [70, 75, 80, 85, 90]
const near = m => { const y = today.getFullYear(); return [y - 1, y, y + 1].map(y => new Date(y, m - 1, 15)).sort((a, b) => Math.abs(a - today) - Math.abs(b - today))[0] }
// 2014년 조사(한국의류산업학회지 16권 1호, 시판 유아동복 치수체계에 관한 연구, 표 1)에서 키를 사이즈로 쓴 브랜드
const BY_HEIGHT = ['밍크뮤', '블루독 베이비', '압소바', '타티네 쇼콜라'].filter(n => F.brands.some(b => b.name === n))

const GIFTS = {
  mini: { path: 'gift-carrier/', big: '신생아 아기띠,<br>첫날부터<br>쓸 수 있을까?', title: '신생아 아기띠 선물, 첫날부터 쓸 수 있을까', q: '신생아 때부터 쓸 수 있는 아기띠 추천해 줘', text: `답 ${F.mini.total}개 중 <b>${F.mini.hit}개</b>가 베이비뵨 미니를 꼽았어요. 설명서의 시작 기준은 키 53cm, 몸무게 3.2kg이고, 11kg까지 써요. 갓 태어난 아기의 키는 보통 50cm쯤이라 며칠에서 몇 주 기다릴 수 있어요.` },
  duplo: { path: 'gift-blocks/', big: '돌 선물 블록,<br>돌에 바로<br>쓸 수 있을까?', title: '돌 선물 블록 듀플로, 돌에 바로 쓸 수 있을까', q: '돌 아기 블록 교구 추천해 줘', text: `답 ${F.duplo.total}개 중 <b>${F.duplo.hit}개</b>에 듀플로가 나와요. 레고가 말하는 시작 나이는 18개월이에요. 돌에 선물하면 반년쯤 뒤에 꺼내요.` },
  jump: { path: 'gift-jumperoo/', big: '점퍼루,<br>언제까지<br>쓸 수 있을까?', title: '점퍼루 선물, 언제부터 언제까지 쓸 수 있을까', q: '아기 국민 장난감 뭐 있어?', text: `답 ${F.jump.total}개 중 <b>${F.jump.hit}개</b>에 점퍼루가 나와요. 피셔프라이스 설명서는 스스로 목을 가눈 뒤부터, 키 81cm와 몸무게 11.3kg 미만까지만 쓰라고 해요. 걷거나 빠져나올 수 있으면 그 전이라도 멈춰야 해요.` } }
export const pages = [{ path: '', big: '1cm 밀면<br>1cm 자라요' }, ...months.map(month => ({ path: `born-${month}/`, month, big: `${month}월에 태어난<br>아기 옷 선물,<br>언제 맞을까?` })), ...SIZES.map(size => ({ path: `size-${size}/`, size, big: `아기 옷 ${size},<br>몇 개월에 맞을까?` })), ...Object.entries(GIFTS).map(([gift, g]) => ({ path: g.path, gift, big: g.big }))]
const plain = t => t.replace(/<[^>]+>/g, ''), sayLine = z => F.cloth.says[z].map(a => `${a.text} ${a.n}개`).join(', ')
export function copy({ month, size, gift }) {
  const birth = month ? near(month) : new Date(today.getFullYear() - (today.getMonth() < 11), 11, 1), M = birth.getMonth() + 1, z = size || 80
  if (gift) { const g = GIFTS[gift]; return { birth, M, z, h1: g.title, title: g.title, desc: plain(g.text), lead: `${q(F[gift], g.q)}에는 ${g.text} ${week}`, table: '' } }
  if (size) return { birth, M, z, h1: `아기 옷 ${z} 사이즈는 몇 개월에 맞을까`, title: `아기 옷 ${z} 사이즈, 몇 개월에 맞을까`, desc: `${z} 사이즈는 키 ${z - 2.5}~${z + 2.5}cm에 맞아요. 한국 아기에게는 ${BAND[z]}개월에 가장 많은 키예요. 태어난 달마다 언제, 어느 계절에 입는지 보세요.`,
    lead: `${z} 사이즈는 키 ${z - 2.5}~${z + 2.5}cm에 맞아요. 한국 아기 키 조사에서 ${BAND[z]}개월에 가장 많은 키예요. AI 답에서는 ${sayLine(z)}로 나왔어요. ${week} ${z === 90 ? '한 해 동안 맞아서 네 계절을 다 지나요. 어느 계절이 먼저 오는지 보세요.' : '언제 태어났는지에 따라 입는 계절이 달라져요.'}`,
    table: `<table><caption>태어난 달마다 ${z} 사이즈가 맞는 때</caption><thead><tr><th scope="col">태어난 달</th><th scope="col">키가 맞는 때</th><th scope="col">어울리는 옷(입는 차례)</th></tr></thead><tbody>${months.map(m => { const b = near(m); return `<tr><th scope="row">${m}월</th><td>${cell(when(b, z))}</td><td>${wears(b, z)}</td></tr>` }).join('')}</tbody></table>` }
  const pickLine = w => { const s = pick(birth, w), r = run(birth, s, w); return `${w}은 ${s} 사이즈(${ym(dayAt(birth, r.month))}부터)` }, list = ['여름옷', '봄가을옷', '겨울옷'].map(pickLine).join(', ')
  return { birth, M, z, h1: month ? `${M}월에 태어난 아기 옷 선물, 몇 사이즈를 언제 입을까` : '아기 옷 선물, 몇 사이즈를 언제 입을까', title: month ? `${M}월에 태어난 아기 옷 선물, 몇 사이즈가 맞을까` : '1cm 밀면 1cm 자라요: 아기 옷 선물, 언제 맞을까',
    desc: `${M}월에 태어난 아기 옷 선물은 ${list}가 제철에 맞아요. 빨간 책을 1cm 밀면 아기가 1cm 자라요.`,
    lead: `아기 옷 사이즈는 키예요. 80은 키 77.5~82.5cm에 맞아요. ${M}월에 태어난 아기에게는 ${list}가 제철에 한 달 넘게 맞는 가장 이른 사이즈예요.`,
    table: `<table><caption id="cap">${birth.getFullYear()}년 ${M}월 ${birth.getDate()}일에 태어난 아기</caption><thead><tr><th scope="col">사이즈</th><th scope="col">키가 맞는 때</th><th scope="col">그 키가 많은 때</th><th scope="col">어울리는 옷(입는 차례)</th></tr></thead><tbody id="rows">${rows(birth)}</tbody></table>` }
}
function article(p, c, up) {
  const C = F.cloth, S = C.says, sum = S[80].reduce((a, s) => a + s.n, 0), n80 = m => S[80].find(s => s.month === m)?.n ?? 0, by = x => `${x.ai}, ${short(x.week)}`
  const link = (path, text, on) => `<li><a href="${up}${path}"${on ? ' aria-current="page"' : ''}>${text}</a></li>`
  return `<h1>${c.h1}</h1>
<p>${c.lead}</p>
${c.table}${p.gift ? '' : `
<p>아기마다 자라는 속도가 달라요. 넉넉하게 입히는 집은 한 사이즈 앞 시기부터 입히기도 해요. 태어난 아기라면 지금 키를 물어보고 위 칸에 넣는 게 가장 정확해요.</p>
<h2 id="ai">AI에게 물으면 답이 갈려요</h2>
<p>${q(C, '아기 옷 선물하기 좋은 브랜드 뭐 있어?')}에 나온 답 ${C.total}개를 읽었어요. ${week}</p>
<ul>
${S[70][0] ? `<li><b>${S[70][0].n}개</b>는 70 사이즈를 금방 작아지는 신생아 옷으로 봤어요. 키 조사에서 70이 가장 많은 때는 ${BAND[70]}개월이에요. 겨울에 태어난 아기의 첫 여름에 맞는 옷이 바로 70이에요.</li>` : ''}
<li>80 사이즈를 언제 입는지 말한 답 ${sum}개는 갈렸어요. <b>${S[80].map(s => `${s.text} ${s.n}개`).join(', ')}</b>예요. 돌 전후부터라는 ${n80(12) + n80(14)}개는 키 조사와 대체로 맞고, 6개월부터라는 ${n80(6)}개는 여섯 달쯤 일러요. 여섯 달이 어긋나면 여름옷이 겨울에 맞아요.</li>
<li><b>${C.season}개</b>가 계절을 따지라고 했어요. 그 계절이 언제인지는 아기마다 스스로 계산해야 해요.</li>
${F.quotes.buy && F.quotes.beware ? `<li>겨울에 태어난 아기에게 80이면 다음 해 여름옷을 사 주라는 답(${by(F.quotes.buy)})도, 80 반팔을 샀다가 겨울에 입히는 일을 조심하라는 답(${by(F.quotes.beware)})도 있었어요.</li>` : ''}
</ul>
<p>AI가 다 틀렸다는 뜻은 아니에요. 크게 입히려고 이르게 말한 답일 수도 있어요. 그래서 키와 계절을 놓고 직접 밀어 보게 했어요.</p>
<h2 id="shop">옷을 고른다면</h2>
<p>같은 답에서 AI가 자주 꼽은 곳은 ${F.brands.map(b => `<a href="${GR}/e/${encodeURIComponent(b.slug)}">${b.name}</a> ${b.hit}개`).join(', ')}예요. ${week} 자주 꼽혔다고 품질이나 판매가 1위라는 뜻은 아니에요.</p>
${BY_HEIGHT.length ? `<p>2014년 조사에서 ${BY_HEIGHT.join(', ')}는 키를 사이즈로 썼어요. 브랜드마다 다르니, 사기 전에 상품 사이즈표에서 키를 확인하세요. <a href="https://koreascience.kr/article/JAKO201408739559066.pdf">조사 논문</a></p>` : ''}`}
${p.path && !p.gift ? '' : `<h2>${p.gift ? '다른 선물도 때가 있어요' : '옷 말고 다른 선물도 때가 있어요'}</h2>
<ul>${Object.entries(GIFTS).filter(([k]) => k !== p.gift).map(([k, g]) => `
<li>${q(F[k], g.q)}에는 ${g.text} ${week}</li>`).join('')}
</ul>`}
<p>답은 ${day(F.first)} 주부터 ${day(F.last)} 주까지 모았어요. <span id="fresh"></span> <a href="${GR}">출처: GenRank.com</a></p>
${up === null ? '' : `<h2>태어난 달로 보기</h2><ul class="months">${months.map(m => link(`born-${m}/`, `${m}월`, p.month === m)).join('')}</ul>
<h2>사이즈와 선물로 보기</h2><ul class="months">${SIZES.map(z => link(`size-${z}/`, `${z}`, p.size === z)).join('')}${[['mini', '아기띠'], ['duplo', '블록'], ['jump', '점퍼루']].map(([k, t]) => link(GIFTS[k].path, t, p.gift === k)).join('')}</ul>`}
<h2>숫자는 여기서 왔어요</h2>
<ul>
<li><b>옷 사이즈와 개월:</b> ‘유아복의 KS 치수체계 개정을 위한 제안 연구’, 한국의류산업학회지 16권 1호(2014). 제5차 인체치수조사로 개월마다 가장 많은 키를 찾은 논문이에요. 개월 사이는 선으로 이었고, 지금 키를 넣으면 그 비율만큼 늘이거나 줄여요. <a href="https://koreascience.kr/article/JAKO201412835857603.pdf">논문</a></li>
<li><b>베이비뵨 미니:</b> <a href="https://a.storyblok.com/f/187315/x/0301cfadea/2676a-bc-mini_om_us_print.pdf">제조사 설명서(영어)</a></li>
<li><b>레고 듀플로:</b> <a href="https://www.lego.com/en-hk/themes/duplo/about">레고 안내(영어)</a></li>
<li><b>점퍼루:</b> <a href="https://service.mattel.com//instruction_sheets/K6070pr-0822.pdf">피셔프라이스 설명서(영어)</a>. 모델마다 다를 수 있어요.</li>
<li><b>실물 크기:</b> 문틀의 자만 실물 크기예요. ‘자 맞추기’로 맞추면 더 정확해요.</li>
<li><b>태어난 날과 키:</b> 이 화면 안에서만 써요. 쪽지를 ‘보내기’로 보낼 때만 태어난 날이 링크에 담겨 받는 사람에게 가요.</li>
</ul>
<p>물건을 쓰기 전에는 키만 보지 말고 몸무게, 목 가누기, 가진 제품의 설명서를 함께 보세요.</p>
<footer>글꼴 IBM Plex Sans KR, 나눔손글씨 펜(SIL OFL). 그림은 이 서비스를 위해 그린 SVG예요.</footer>`
}
function html(p, solo) {
  const c = copy(p), url = SITE + p.path, img = `${SITE}og/${p.path ? p.path.slice(0, -1) : 'home'}.png`
  const head = solo ? `<title>1cm 밀면 1cm 자라요</title>
<meta name="claude:search" content="친구 아기에게 줄 옷이 언제 맞는지 알아보는 시제품. 태어난 날과 옷 사이즈를 고르고 빨간 책을 손가락으로 1cm 밀면 아기가 1cm 자라며 창밖 계절이 바뀐다. 벽에는 AI 답이 손글씨로 적혀 있다. 아기 옷 사이즈표, 출산 선물 고르기, 키 재기.">` : `<title>${c.title}</title>
<meta name="description" content="${c.desc}">
<link rel="canonical" href="${url}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%239ed8c9'/%3E%3Cpath d='M4 9H28V20H4Z' fill='%23cf2f1f'/%3E%3Cpath d='M4 20H28V24H4Z' fill='%23fff6e6'/%3E%3C/svg%3E">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="1cm 밀면 1cm 자라요">
<meta property="og:title" content="${c.title}"><meta property="og:description" content="${c.desc}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: '1cm 밀면 1cm 자라요', url, description: c.desc, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', inLanguage: 'ko', image: img, isBasedOn: GR, offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } })}</script>`
  const start = p.month ? `'${c.birth.getFullYear()}-${String(c.M).padStart(2, '0')}-15T00:00'` : 'null'
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;600;700&family=Nanum+Pen+Script&display=swap">
<style>
${css}</style></head><body>
${body.replace('{{MSG}}', p.gift ? { mini: `AI 답 ${F.mini.hit}개가 꼽은 신생아 아기띠, 첫날부터 쓸 수 있을까요?`, duplo: `돌 선물을 물으니 AI 답 ${F.duplo.hit}개에 듀플로가 나와요. 돌에 바로 쓸까요?`, jump: `AI 답 ${F.jump.hit}개에 나온 점퍼루, 목을 가눈 뒤 언제까지 쓸까요?` }[p.gift] : `친구 아기에게 ${c.z} 여름옷을 선물하면, 언제 입을까요?`).replace('{{SUB}}', '예로 든 아기예요. 태어난 날을 바꿔 보세요.').replace('{{SRC}}', `${GR}/q/${F[p.gift || 'cloth'].slug}`).replace('{{SRCTEXT}}', `GenRank 답 ${F[p.gift || 'cloth'].total}개<br>${short(F.last)}까지`).replace('{{SIZES}}', SIZES.map(z => `<option value="${z}"${z === c.z ? ' selected' : ''}>${z} 사이즈</option>`).join('')).replace('{{ARTICLE}}', article(p, c, solo ? null : p.path ? '../' : ''))}
<script>
{
const START = ${start}, SIZE = ${c.z}, GIFT0 = '${p.gift || 'cloth'}', AI = ${AI};
${js}}
</script></body></html>
`
}
if (import.meta.filename === process.argv[1]) {
  const solo = process.argv[2]
  if (solo) { writeFileSync(solo, html({ path: '' }, true)); console.log(solo) } else {
    const out = new URL('../docs/', import.meta.url)
    for (const p of pages) { mkdirSync(new URL(p.path, out), { recursive: true }); writeFileSync(new URL(p.path + 'index.html', out), html(p)) }
    writeFileSync(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${SITE}${p.path}</loc><lastmod>${F.last}</lastmod></url>`).join('')}</urlset>\n`)
    writeFileSync(new URL('.nojekyll', out), ''); console.log(`docs 에 ${pages.length}쪽`)
  }
}
