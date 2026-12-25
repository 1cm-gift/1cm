// node site/build.mjs  →  docs/data/genrank.json(API 응답을 센 숫자)으로 docs/ 의 쪽과 app.js, app.css, sitemap.xml 을 만든다
// 제목, 설명, 공유 그림은 쪽마다 다르다: copy() 의 title 과 desc, file() 의 og 그림. 모두 다른지는 scripts/shots.mjs 가 센다(shots/README.md)
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { BAND, BY_HEIGHT, cell, dayAt, joined, md, misfit, pick, rows, run, shop, SIZES, tint, WEAR, wears, WHAT, when, ym } from './core.mjs'
import { week as short } from './messages.mjs'
const SITE = 'https://1cm-gift.github.io/1cm/', GR = 'https://www.genrank.com/ko-kr'
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), out = new URL('../docs/', import.meta.url)
const F = JSON.parse(readFileSync(new URL('data/genrank.json', out))), C = F.cloth, body = read('body.html'), css = ['style.css', 'phone.css', 'laptop.css'].map(read).join('')
const js = `{\n${['core.mjs', 'messages.mjs', 'diary.mjs', 'strip.mjs', 'kid.mjs', 'app.js'].map(read).join('\n').replace(/^export /gm, '')}}\n`, hash = createHash('sha1').update(js + css).digest('hex').slice(0, 8)
const today = new Date(F.last + 'T00:00:00'), Y = 2026 /* 철이 어긋나는 생일은 이해에 태어난 아기로 센다 */, months = Array.from({ length: 12 }, (_, i) => i + 1), KINDS = Object.keys(WEAR), FIRST = +Object.entries(C.named).sort((a, b) => b[1] - a[1])[0][0] // 처음 보여 줄 사이즈는 AI 답이 가장 많이 권한 것
const day = s => { const [y, m, d] = s.split('-').map(Number); return `${y}년 ${m}월 ${d}일` }
// 숫자 옆에 붙이는 출처: 그 숫자가 나온 GenRank 질문과 측정 주
const from = f => `<span class="from">(<a href="${GR}/q/${f.slug}">GenRank 질문 보기</a>, ${short(F.last)}까지)</span>`
const near = m => [-1, 0, 1].map(n => today.getFullYear() + n).map(y => new Date(y, m - 1, 15)).sort((a, b) => Math.abs(a - today) - Math.abs(b - today))[0]
const DYE = { 여름옷: '#2f8fd0', 봄가을옷: '#e98a3a', 겨울옷: '#8c3b5e' }

// 제철에 한 달도 못 입는 생일
const miss = Object.fromEntries(SIZES.map(z => [z, Object.fromEntries(KINDS.map(w => [w, misfit(z, w, Y)]))]))
const days = s => s.reduce((n, [a, b]) => n + Math.round((b - a) / 864e5) + 1, 0), tell = s => joined(s).map(x => x.map(md).join('~')).join(', ')
const both = z => { const bad = new Set(['여름옷', '겨울옷'].flatMap(w => miss[z][w].flatMap(([a, b]) => { const o = []; for (let d = new Date(a); d <= b; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) o.push(md(d)); return o }))); return 365 - bad.size }
const loose = misfit(80, '여름옷', Y, 5) // 한 사이즈 크게, 5cm 일찍부터 입힐 때
// 제철에 한 달 이상 입는 생일. misfit 이 준 묶음의 바깥
const step = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const good = (z, w) => { const s = joined(miss[z][w]); return s.map(([, b], i) => [step(b, 1), step(s[(i + 1) % s.length][0], -1)]) }
// 같은 달에 태어나도 날에 따라 권하는 사이즈가 바뀌면 그날을 알려 준다
function turn(mid) {
  const at = (n, w) => pick(new Date(mid.getFullYear(), mid.getMonth(), n), w), last = new Date(mid.getFullYear(), mid.getMonth() + 1, 0).getDate(), say = {}
  for (const w of KINDS) {
    for (let n = 14; n; n--) if (at(n, w) !== at(15, w)) { (say[`${n}일까지는`] ??= []).push(`${w}이 ${at(n, w)}`); break }
    for (let n = 16; n <= last; n++) if (at(n, w) !== at(15, w)) { (say[`${n}일부터는`] ??= []).push(`${w}이 ${at(n, w)}`); break }
  }
  const text = Object.entries(say).map(([k, v]) => `${k} ${v.join(', ')}`).join(', ')
  return text && ` 같은 ${mid.getMonth() + 1}월생이라도 ${text}${text.endsWith('0') ? '이에요' : '예요'}.`
}
const pos = d => (Math.round((d - new Date(Y, 0, 1)) / 864e5) / 3.65).toFixed(2)
function year(z) {
  const line = w => { const s = miss[z][w]; let at = 0; const good = []; for (const [a, b] of s) { if (+pos(a) > at) good.push([at, +pos(a)]); at = +pos(b) + 100 / 365 } if (at < 99.9) good.push([at, 100])
    return `<div class="ln"><span>${w}</span><div class="bar">${good.map(([a, b]) => `<i style="left:${a.toFixed(1)}%;width:${(b - a).toFixed(1)}%;background:${DYE[w]}"></i>`).join('')}</div></div>` }
  return `<figure class="year"><figcaption>${z} 사이즈를 제철에 한 달 이상 입는 생일(칠한 곳)</figcaption><div class="yr" role="img" aria-label="${KINDS.map(w => `${w}: ${miss[z][w].length ? tell(miss[z][w]) + '에 태어나면 제철에 한 달을 못 입음' : '언제 태어나도 제철에 한 달 이상 입음'}`).join('. ')}">${KINDS.map(line).join('')}<div class="ln"><span>태어난 달</span><div class="months12">${months.map(m => `<b>${m}</b>`).join('')}</div></div><div class="over"><span class="pin" hidden><b>이 아기</b></span></div></div></figure>`
}
const fact80 = `70, 80 같은 치수로 사이즈를 권한 AI 답 ${C.sized}개 ${C.named[80] === C.sized ? '모두에' : `가운데 ${C.named[80]}개에`} 80이 들어 있어요`
// 계절을 따지라면서 몇 월인지는 말하지 않은 AI 답. 이 서비스가 그 달을 알려 준다
const MONTH = `아기 옷 선물을 물으니 AI 답 ${C.total}개 중 ${C.season}개가 계절을 따지라고 했어요. ${C.month === 0 ? '그런데 <b>몇 월에 입힐지 적은 답은 하나도 없어요.</b> 그 달은 생일마다 다르니까,' : '몇 월에 입는지는 생일마다 다르니까,'} 여기서 태어난 날을 넣고 보세요. ${from(C)}`
const FACT = `<h2 id="eighty">AI가 권한 80, 생일에 따라 철이 어긋나요</h2>
<p>‘${C.ask}’에 나온 답 ${C.total}개를 읽었어요. <b>${fact80}.</b> 개월로만 권한 답과, 70이나 75를 금방 작아지는 신생아 옷이라고만 한 답은 빼고 셌어요. ${from(C)}</p>
<p>한국 아기에게 개월마다 가장 많은 키로, ${Y}년 생일 365개를 하나씩 넣어 봤어요. <b>${tell(miss[80]['여름옷'])}에 태어난 아기는 80 여름옷을 여름에 한 달도 못 입어요.</b> 365일 가운데 ${days(miss[80]['여름옷'])}일이에요. 80 겨울옷은 ${tell(miss[80]['겨울옷'])}에 태어난 아기가 그래요. 여름옷도 겨울옷도 제철에 맞는 생일은 1년에 ${both(80)}일뿐이에요.</p>
<p>한 사이즈 크게 입히는 집이라면(키 72.5cm부터) 어긋나는 생일은 ${days(loose)}일로 줄어요. 그래도 ${tell(loose)}생은 여전히 여름에 한 달도 못 입어요.</p>
${year(80)}`

// 첫 화면 바로 아래: 선물 상자에 넣는 종이 자
const BOX = `<figure class="box"><svg viewBox="0 0 360 200" role="img" aria-label="아기 옷과 종이 자를 넣은 선물 상자"><g transform="rotate(7 262 150)"><path d="M238 8H286V170H238Z" fill="#fffefb" stroke="#14302c" stroke-width="1.5"/><path d="M238 8H286V26H238Z" fill="#cf2f1f"/><path d="M238 22H286V26H238Z" fill="#fff6e6"/><path d="${Array.from({ length: 26 }, (_, i) => `M238 ${34 + i * 5}h${i % 5 ? 7 : 15}`).join('')}" stroke="#14302c"/>${[68, 67, 66, 65].map((n, i) => `<text x="258" y="${38 + i * 25}" font-size="11" font-weight="600" fill="#14302c">${n}</text>`).join('')}</g><path d="M96 74L66 92L78 118L90 112V170H202V112L214 118L226 92L196 74C186 88 106 88 96 74Z" fill="#2f8fd0"/><path d="M96 74C106 88 186 88 196 74" fill="none" stroke="#1f6ea6" stroke-width="5"/><text x="146" y="128" font-size="38" font-weight="700" text-anchor="middle" fill="#fff">70</text><path d="M44 132H316V196H44Z" fill="#ffd348"/><path d="M36 122H324V142H36Z" fill="#e0a800"/><path d="M168 122H192V196H168Z" fill="#cf2f1f"/></svg><figcaption><b>자랄 길이를 종이로 뽑아 선물에 넣어요</b><span id="boxsay">실물 길이의 종이 자예요. 받은 집에서 아기 키를 표시하다가, 표시가 빨간 칸에 닿으면 옷을 꺼내요.</span><button id="boxbtn">종이 자 뽑아 보기</button></figcaption></figure>
`
const GIFTS = {
  mini: { path: `q/${F.mini.slug}/`, big: '신생아 아기띠,<br>첫날부터<br>쓸 수 있을까?', title: '신생아 아기띠 선물, 첫날부터 쓸 수 있을까', text: `AI 답 ${F.mini.total}개 중 <b>${F.mini.hit}개</b>가 베이비뵨 미니를 꼽았어요. ${from(F.mini)} 설명서의 시작 기준은 키 53cm, 몸무게 3.2kg이고, 11kg까지 써요. 갓 태어난 아기의 키는 보통 50cm쯤이라 며칠에서 몇 주 기다릴 수 있어요.` },
  duplo: { path: `q/${F.duplo.slug}/`, big: '돌 선물 블록,<br>돌에 바로<br>쓸 수 있을까?', title: '돌 선물 블록 듀플로, 돌에 바로 쓸 수 있을까', text: `AI 답 ${F.duplo.total}개 중 <b>${F.duplo.hit}개</b>에 듀플로가 나와요. ${from(F.duplo)} 레고가 말하는 시작 나이는 18개월이에요. 돌에 선물하면 반년쯤 뒤에 꺼내요.` },
  jump: { path: `q/${F.jump.slug}/`, big: '점퍼루,<br>언제까지<br>쓸 수 있을까?', title: '점퍼루 선물, 언제부터 언제까지 쓸 수 있을까', text: `AI 답 ${F.jump.total}개 중 <b>${F.jump.hit}개</b>에 점퍼루가 나와요. ${from(F.jump)} 피셔프라이스 설명서는 스스로 목을 가눈 뒤부터, 키 81cm와 몸무게 11.3kg 미만까지만 쓰라고 해요. 걷거나 빠져나올 수 있으면 그 전이라도 멈춰야 해요.` } }
// GenRank 카테고리마다 한 쪽. 그 카테고리에서 읽은 질문과 답에 많이 나온 이름
const CATS = [
  { key: 'products-baby-clothing', name: '아기 옷', asks: ['cloth'], gift: 'cloth', big: '아기 옷 선물,<br>AI는 뭐라고<br>했을까?', h1: '아기 옷 선물, AI는 무엇을 꼽고 언제 입으라고 했을까' },
  { key: 'products-baby-carriers', name: '아기띠', asks: ['mini'], gift: 'mini', big: '아기띠 선물,<br>AI는 뭐라고<br>했을까?', h1: '아기띠 선물, AI는 무엇을 꼽았고 언제부터 쓸까' },
  { key: 'products-baby-toys', name: '장난감', asks: ['duplo', 'jump'], gift: 'duplo', big: '아기 장난감 선물,<br>AI는 뭐라고<br>했을까?', h1: '아기 장난감 선물, AI는 무엇을 꼽았고 언제부터 쓸까' }]
const brandPath = b => `brand/${b.slug.normalize('NFC')}/`
export const pages = [{ path: '', big: '80 여름옷이<br>맞는 날이<br>한겨울이라면' }, ...months.map(month => ({ path: `born-${month}/`, month, big: `${month}월에 태어난<br>아기 옷 선물,<br>언제 맞을까?` })), ...SIZES.map(size => ({ path: `size-${size}/`, size, big: `아기 옷 ${size},<br>몇 개월에 맞을까?` })),
  { path: `q/${C.slug}/`, ask: true, big: 'AI가 권한<br>아기 옷 80,<br>여름에 맞을까?' }, ...Object.entries(GIFTS).map(([gift, g]) => ({ path: g.path, gift, big: g.big })), ...F.brands.map(brand => ({ path: brandPath(brand), brand, big: `${brand.name}<br>옷 선물,<br>몇 사이즈를 살까?` })), ...CATS.map(cat => ({ path: `category/${cat.key.replace('products-baby-', '')}/`, cat, big: cat.big, ...(cat.gift !== 'cloth' && { gift: cat.gift }) }))]
export const file = p => p.path ? p.path.slice(0, -1).replaceAll('/', '-') : 'home' // 공유 그림 이름
const plain = t => t.replace(/<span class="from">.*?<\/span> ?/g, '').replace(/<[^>]+>/g, ''), sayLine = z => C.says[z]?.map(a => `${a.text}라는 답이 ${a.n}개`).join(', ')
const byMonth = `<table class="bymonth"><caption>태어난 달마다 제철에 맞는 가장 이른 사이즈(그 달 15일에 태어난 아기)</caption><thead><tr><th scope="col">태어난 달</th>${KINDS.map(w => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${months.map(m => `<tr><th scope="row">${m}월</th>${KINDS.map(w => `<td>${pick(near(m), w)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const shops = `<h2 id="shop">옷을 고른다면</h2>
<p>AI 답 ${C.total}개에서 자주 나온 곳이에요. ${from(C)} 많이 나왔다고 품질이나 판매가 1위라는 뜻은 아니에요.</p>
<ul>${F.brands.map(b => `
<li><a href="{{UP}}${encodeURI(brandPath(b))}">${b.name}</a> <a href="${GR}/e/${encodeURIComponent(b.slug)}">GenRank 답 ${b.hit}개</a>${BY_HEIGHT.includes(b.name) ? ', 2014년 조사에서 키를 사이즈로 썼어요' : ''}</li>`).join('')}
</ul>
<p>브랜드마다 사이즈 표기가 달라요. 사기 전에 상품 사이즈표에서 키를 확인하세요. <a href="https://koreascience.kr/article/JAKO201408739559066.pdf">브랜드 사이즈 조사 논문(2014)</a></p>`

export function copy({ month, size, gift, ask, brand, cat }) {
  const birth = month ? near(month) : new Date(today.getFullYear() - (today.getMonth() < 11), 11, 1), M = birth.getMonth() + 1, z = size || FIRST, base = { birth, M, z, table: '' }
  if (cat) { const here = cat.asks.map(k => F[k]), names = here.flatMap(f => (f.top || F.brands).slice(0, 2).map(t => t.name)).join(', ')
    return { ...base, h1: cat.h1, title: `${cat.name} 선물, AI가 꼽은 것과 쓰는 때`, desc: `GenRank.com의 AI 답 ${here.reduce((t, f) => t + f.total, 0)}개에 ${names} 같은 이름이 많이 나왔어요. 꼽힌 선물을 언제부터 언제까지 쓰는지 아기 키로 보세요.`,
      lead: `<a href="${GR}/c/${cat.key}">GenRank.com ${cat.name} 카테고리</a>에 있는 질문 ${here.length}개의 AI 답 ${here.reduce((t, f) => t + f.total, 0)}개를 읽었어요(${short(F.last)}까지). 자주 나온 이름과, 그 선물을 언제 쓰는지를 같이 보세요.`,
      table: cat.asks.map(k => `<table><caption>‘${F[k].ask}’ 답 ${F[k].total}개에 많이 나온 이름 ${from(F[k])}</caption><thead><tr><th scope="col">이름</th><th scope="col">나온 답</th></tr></thead><tbody>${(F[k].top || F.brands.slice(0, 5)).map(t => `<tr><td><a href="${GR}/e/${encodeURIComponent(t.slug)}">${t.name}</a></td><td>${t.hit}개</td></tr>`).join('')}</tbody></table>${GIFTS[k] ? `<p>${GIFTS[k].text}</p>` : ''}`).join('\n') + `<p>표의 이름은 GenRank.com에 적힌 그대로예요.${cat.gift === 'cloth' ? '' : ' 표는 이름마다 따로 셌고, 표 아래 숫자는 같은 물건을 가리키는 말을 모두 합쳐 세어서 더 커요.'}${cat.gift === 'cloth' ? '' : ' 많이 나왔다고 품질이나 판매가 1위라는 뜻은 아니에요.'}</p>` } }
  if (gift) { const g = GIFTS[gift]; return { ...base, h1: g.title, title: g.title, desc: plain(g.text), lead: `GenRank.com이 AI들에게 ‘${F[gift].ask}’라고 물었어요. ${g.text}` } }
  if (ask) return { ...base, h1: 'AI가 권한 아기 옷 80, 정말 여름에 맞을까', title: `‘${C.ask}’ AI 답 ${C.named[80]}개가 권한 80 사이즈`, desc: `${fact80}. 80 여름옷은 ${tell(miss[80]['여름옷'])}에 태어난 아기에게 여름에 한 달도 안 맞아요.`, lead: `GenRank.com이 AI들에게 ‘${C.ask}’라고 물었어요. 브랜드만 물었는데도 답 ${C.total}개 중 ${C.named[80]}개가 80 사이즈를 권했어요. ${from(C)} 그 사이즈가 맞을 때가 정말 그 계절인지 생일마다 계산했어요.` }
  if (brand) return { ...base, h1: `${brand.name} 아기 옷 선물, <span class="k">몇 사이즈를</span> 살까`, title: `${brand.name} 아기 옷 선물, 몇 사이즈를 살까`, desc: `AI 답 ${C.total}개 중 ${brand.hit}개가 ${brand.name}을(를) 말했어요. 태어난 달마다 제철에 맞는 사이즈를 보고 고르세요.`.replace(/을\(를\)/, (brand.name.charCodeAt(brand.name.length - 1) - 0xac00) % 28 ? '을' : '를'),
    lead: `아기 옷 선물을 물으니 AI 답 ${C.total}개 중 <b>${brand.hit}개</b>에 <a href="${GR}/e/${encodeURIComponent(brand.slug)}">${brand.name}</a>${(brand.name.charCodeAt(brand.name.length - 1) - 0xac00) % 28 ? '이' : '가'} 나왔어요. ${from(C)} ${BY_HEIGHT.includes(brand.name) ? '2014년 조사에서는 키를 사이즈로 썼어요. 지금은 12M처럼 개월로 적은 상품도 있을 수 있으니 상품 사이즈표에서 키를 보세요.' : '사이즈를 키로 적는지는 확인하지 못했어요. 상품 사이즈표에서 키를 먼저 보세요.'}`, table: byMonth }
  if (size) return { ...base, h1: `아기 옷 ${z} 사이즈는 몇 개월에 맞을까`, title: `아기 옷 ${z} 사이즈, 몇 개월에 맞을까`, desc: `${z} 사이즈는 키 ${z - 2.5}~${z + 2.5}cm에 맞아요. 한국 아기에게는 ${BAND[z]}개월에 가장 많은 키예요. 태어난 달마다 언제, 어느 계절에 입는지 보세요.`,
    lead: `${z} 사이즈는 키 ${z - 2.5}~${z + 2.5}cm에 맞아요. 한국 아기 키 조사에서 ${BAND[z]}개월에 가장 많은 키예요. AI 답 ${C.total}개 가운데 ${C.named[z]}개가 ${z}${z % 10 ? '를' : '을'} 권했${z < 80 && C.says[z]?.[0] ? `고, ${C.says[z][0].n}개는 금방 작아지는 신생아 옷이라고 했어요` : sayLine(z) ? `어요. 언제부터 입는지는 ${sayLine(z)}예요` : '어요'}. ${from(C)}${z % 10 ? ` ${z - 5}~${z + 5}처럼 묶어 말한 답은 세지 않았어요.` : ''}`,
    table: `${year(z)}<table><caption>태어난 달마다 ${z} 사이즈가 맞는 때(그 달 15일에 태어난 아기)</caption><thead><tr><th scope="col">태어난 달</th><th scope="col">키가 맞는 때</th><th scope="col">어울리는 옷(입는 차례)</th></tr></thead><tbody>${months.map(m => { const b = near(m); return `<tr><th scope="row">${m}월</th><td>${cell(when(b, z))}</td><td>${tint(wears(b, z))}</td></tr>` }).join('')}</tbody></table>` }
  const list = KINDS.map(w => { const s = pick(birth, w), r = run(birth, s, w); return `${w}은 ${s} 사이즈(${ym(dayAt(birth, r.month))}부터)` }).join(', ')
  return { ...base, h1: `${month ? `${M}월에 태어난 ` : ''}아기 옷 선물, <span class="k">몇 사이즈를</span> 언제 입을까`, title: month ? `${M}월에 태어난 아기 옷 선물, 몇 사이즈가 맞을까` : '1cm 밀면 1cm 자라요: 아기 옷 선물, 언제 맞을까',
    desc: `${M}월 ${birth.getDate()}일에 태어난 아기라면 ${list}가 제철에 맞아요. 빨간 책을 1cm 밀면 아기가 1cm 자라요.`,
    lead: `70, 80 같은 아기 옷 사이즈는 키를 뜻해요. 80은 키 77.5~82.5cm에 맞아요. ${M}월 ${birth.getDate()}일에 태어난 아기라면 ${list}가 70부터 90 가운데 제철에 한 달 이상 맞는 가장 이른 사이즈예요.${month ? turn(birth) : ''}`,
    table: `<table class="post"><caption id="cap">${birth.getFullYear()}년 ${M}월 ${birth.getDate()}일에 태어난 아기</caption><thead><tr><th scope="col">사이즈</th><th scope="col">키가 맞는 때</th><th scope="col">그 키가 많은 때</th><th scope="col">어울리는 옷(입는 차례)</th></tr></thead><tbody id="rows">${rows(birth)}</tbody></table>
<p>아기마다 자라는 속도가 달라요. 넉넉하게 입히는 집은 이보다 한 사이즈 일찍 입히기도 해요. 태어난 지 한 달이 넘었으면 태어난 날과 지금 키를 위에 넣는 게 가장 정확해요.</p>` }
}
function article(p, c, up) {
  const S = C.says, sum = S[80].reduce((a, s) => a + s.n, 0), n80 = m => S[80].find(s => s.month === m)?.n ?? 0, [cold] = good(70, '여름옷'), by = x => `${x.ai}, ${short(x.week)}`, home = !p.path
  const link = (path, text, on) => `<li><a href="${up}${encodeURI(path)}"${on ? ' aria-current="page"' : ''}>${text}</a></li>`
  const split = `<h2 id="ai">80을 언제부터 입는지도 답이 갈려요</h2>
<ul>
<li>80 사이즈를 언제부터 입는지 말한 답 ${sum}개는 <b>${S[80].map(s => `${s.text} ${s.n}개`).join(', ')}</b>로 갈렸어요. 돌 무렵이나 그 뒤라는 ${n80(12) + n80(14)}개는 키 조사와 대체로 맞고, 6개월부터라는 ${n80(6)}개는 여섯 달쯤 일러요. 70~80처럼 묶어 말한 답과 ‘돌 전후까지’ 입는다는 답은 뺐어요. ${from(C)}</li>
${S[70]?.[0] ? `<li><b>${S[70][0].n}개</b>는 70 사이즈를 금방 작아지는 신생아 옷으로 봤어요. 키 조사에서 70이 가장 많은 때는 ${BAND[70]}개월이에요. 그런데 ${cold.map(md).join('~')}에 태어난 아기가 첫 여름에 입는 옷이 바로 70이에요. ${from(C)}</li>` : ''}
${F.quotes.buy && F.quotes.beware ? `<li>겨울에 태어난 아기에게 80이면 다음 해 여름옷을 사 주라는 답(${by(F.quotes.buy)})도, 80 반팔을 샀다가 겨울에 입히는 일을 조심하라는 답(${by(F.quotes.beware)})도 있었어요. ${from(C)}</li>` : ''}
</ul>
<p>AI가 다 틀렸다는 뜻은 아니에요. 크게 입히려고 이르게 말한 답일 수도 있어요. 그래서 키와 계절을 놓고 직접 밀어 보게 했어요.</p>`
  const weekly = p.brand && `<h2>주마다 나온 답</h2><table><caption>${p.brand.name}${(p.brand.name.charCodeAt(p.brand.name.length - 1) - 0xac00) % 28 ? '이' : '가'} 나온 AI 답 <a href="${GR}/e/${encodeURIComponent(p.brand.slug)}">GenRank에서 보기</a></caption><thead><tr><th scope="col">측정 주</th><th scope="col">나온 답</th><th scope="col">그 주의 답</th></tr></thead><tbody>${p.brand.weekly.map((n, i) => `<tr><td>${day(F.dates[i])}</td><td>${n}개</td><td>${C.weekly[i]}개</td></tr>`).join('')}</tbody></table>
<p><a href="${shop(pick(c.birth, '여름옷'), '여름옷', p.brand.name)}">네이버에서 ${p.brand.name} 아기 옷 찾기</a></p>`
  const others = `<h2>${p.gift ? '다른 선물도 때가 있어요' : '옷 말고 다른 선물도 때가 있어요'}</h2>
<ul>${Object.entries(GIFTS).filter(([k]) => k !== p.gift).map(([k, g]) => `
<li><a href="${up}${g.path}">‘${F[k].ask}’</a> ${g.text}</li>`).join('')}
</ul>`
  return `<h1>${c.h1}</h1>
${home ? `<p>${MONTH}</p>\n` : ''}<p>${c.lead}</p>${p.ask ? `\n<p>${MONTH}</p>` : ''}
${home ? BOX : ''}${c.table}
${[weekly, (home || p.ask) && FACT, home && byMonth, p.ask && split, !p.gift && !p.brand && shops.replaceAll('{{UP}}', up), (home || p.gift && !p.cat) && others].filter(Boolean).join('\n')}
<h2>태어난 달로 보기</h2><ul class="months">${months.map(m => link(`born-${m}/`, `${m}월`, p.month === m)).join('')}</ul>
<h2>사이즈로 보기</h2><ul class="months">${SIZES.map(z => link(`size-${z}/`, `${z}`, p.size === z)).join('')}</ul>
<h2>AI에게 한 질문으로 보기</h2><ul class="asks">${link(`q/${C.slug}/`, C.ask, p.ask)}${Object.entries(GIFTS).map(([k, g]) => link(g.path, F[k].ask, p.gift === k && !p.cat)).join('')}</ul>
<h2>카테고리로 보기</h2><ul class="months">${CATS.map(cat => link(`category/${cat.key.replace('products-baby-', '')}/`, cat.name, p.cat === cat)).join('')}</ul>
<h2>브랜드로 보기</h2><ul class="months wide3">${F.brands.map(b => link(brandPath(b), b.name, p.brand === b)).join('')}</ul>
<h2>숫자는 여기서 왔어요</h2>
<ul>
<li><b>AI 답:</b> GenRank.com API로 ${day(F.first)} 주부터 ${day(F.last)} 주까지 ${F.weeks}주 동안의 답을 읽고 셌어요. 새 답은 일요일마다 재고, 나오면 다시 세요. 읽은 질문은 GenRank.com의 ${CATS.map(cat => `<a href="${GR}/c/${cat.key}">${cat.name}</a>`).join(', ')} 카테고리에 있어요. <a href="${GR}">출처: GenRank.com</a></li>
<li><b>옷 사이즈와 개월:</b> ‘유아복의 KS 치수체계 개정을 위한 제안 연구’, 한국의류산업학회지 16권 1호(2014). 제5차 인체치수조사로 개월마다 가장 많은 키를 찾은 논문이에요. 태어난 날은 50cm로 놓고 개월 사이는 선으로 이었어요. 지금 키를 넣으면 그 비율만큼 늘이거나 줄여요. <a href="https://koreascience.kr/article/JAKO201412835857603.pdf">논문</a></li>
<li><b>제철:</b> 여름은 6~8월, 겨울은 12~2월, 봄가을은 3~5월과 9~11월로 봤어요. 그 안에 30일 이상 맞으면 제철에 맞는 옷이에요.</li>${home || p.gift ? `
<li><b>베이비뵨 미니:</b> <a href="https://a.storyblok.com/f/187315/x/0301cfadea/2676a-bc-mini_om_us_print.pdf">제조사 설명서(영어)</a></li>
<li><b>레고 듀플로:</b> <a href="https://www.lego.com/en-hk/themes/duplo/about">레고 안내(영어)</a></li>
<li><b>점퍼루:</b> <a href="https://service.mattel.com//instruction_sheets/K6070pr-0822.pdf">피셔프라이스 설명서(영어)</a>. 모델마다 다를 수 있어요.</li>` : ''}
<li><b>실물 크기:</b> 문틀의 자만 실물 크기예요. <button class="fit">실물 크기로 맞추기</button>를 누르고 카드를 대면 더 정확해요.</li>
<li><b>이름과 태어난 날:</b> 수첩에 적으면 이 기기에만 저장해요. 선물 쪽지에서 링크를 보내면 태어난 날과, 넣었다면 키도 링크에 담겨 받는 사람에게 가요.</li>
</ul>
<p>물건을 쓰기 전에는 키만 보지 말고 몸무게, 목 가누기, 가진 제품의 설명서를 함께 보세요.</p>
<footer>${home ? '' : `<a href="${up}">1cm 밀면 1cm 자라요 첫 쪽</a>. `}<a href="${GR}">출처: GenRank.com</a>. <a href="https://github.com/1cm-gift/1cm">코드와 만든 방법(GitHub)</a>. 글꼴 IBM Plex Sans KR, 나눔손글씨 펜(SIL OFL). 그림은 이 서비스를 위해 그린 SVG예요.</footer>`
}
function html(p) {
  const c = copy(p), url = SITE + encodeURI(p.path), img = `${SITE}og/${encodeURI(existsSync(new URL(`og/${file(p)}.png`, out)) ? file(p) : 'home')}.png`, // 새로 생긴 브랜드는 아직 그림이 없다
     up = '../'.repeat(p.path.split('/').length - 1), f = F[p.gift || 'cloth']
  const msg = { mini: `AI 답 ${F.mini.hit}개가 꼽은 신생아 아기띠, 첫날부터 쓸 수 있을까요?`, duplo: `돌 아기 블록을 물으니 AI 답 ${F.duplo.hit}개에 듀플로가 나와요. 돌에 바로 쓸까요?`, jump: `AI 답 ${F.jump.hit}개에 나온 점퍼루, 목을 가눈 뒤 언제까지 쓸까요?` }[p.gift] ?? (p.brand ? `${p.brand.name} ${c.z} 여름옷, 이\u00a0아기는 언제 입을까요?` : C.named[c.z] ? `AI 답 ${C.named[c.z]}개가 권한 ${c.z}, 여름옷을 선물하면 언제\u00a0입을까요?` : `친구 아기에게 ${c.z} 여름옷을 선물하면, 언제 입을까요?`)
  const fill = { DATA: `data-root="${up}" data-gift="${p.gift || 'cloth'}" data-size="${c.z}"${p.size ? ' data-own="1"' : ''}${p.brand ? ` data-brand="${p.brand.name}"` : ''} data-start="${p.month ? `${c.birth.getFullYear()}-${String(c.M).padStart(2, '0')}-15` : ''}"`, MSG: msg, SUB: WHAT[p.gift] ? `${WHAT[p.gift]} 1cm 밀면 1cm 자라요.` : `키 ${c.z}cm용이라 커요. 진짜 1cm를 밀면 1cm 자라요.`, SRC: `${GR}/q/${f.slug}`, SRCASK: `출처: GenRank.com, 답 ${f.total}개, ${short(F.last)}. 질문 ‘${f.ask}’ 보기`, SRCTEXT: `출처: GenRank.com<br>답 ${f.total}개, ${F.last.slice(5).split('-').map(Number).join('/')} 주`,
    SIZES: SIZES.map(z => `<option value="${z}"${z === c.z ? ' selected' : ''}>${z} 사이즈</option>`).join(''), ARTICLE: article(p, c, up) }
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${c.desc}">
<link rel="canonical" href="${url}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%239ed8c9'/%3E%3Cpath d='M4 9H28V20H4Z' fill='%23cf2f1f'/%3E%3Cpath d='M4 20H28V24H4Z' fill='%23fff6e6'/%3E%3C/svg%3E">
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:site_name" content="1cm 밀면 1cm 자라요">
<meta property="og:title" content="${c.title}"><meta property="og:description" content="${c.desc}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: '1cm 밀면 1cm 자라요', url, description: c.desc, applicationCategory: 'LifestyleApplication', operatingSystem: 'Web', inLanguage: 'ko', image: img, isBasedOn: `${GR}/q/${f.slug}`, offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } })}</script>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;600;700&family=Nanum+Pen+Script&display=swap">
<link rel="stylesheet" href="${up}app.css?${hash}"></head><body>
${body.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k])}
<script src="${up}app.js?${hash}"></script></body></html>
`
}
if (import.meta.filename === process.argv[1]) {
  for (const p of pages) { mkdirSync(new URL(p.path, out), { recursive: true }); writeFileSync(new URL(p.path + 'index.html', out), html(p)) }
  writeFileSync(new URL('app.js', out), js); writeFileSync(new URL('app.css', out), css); writeFileSync(new URL('.nojekyll', out), '')
  writeFileSync(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${SITE}${encodeURI(p.path)}</loc><lastmod>${F.last}</lastmod></url>`).join('')}</urlset>\n`)
  console.log(`docs 에 ${pages.length}쪽`)
}
