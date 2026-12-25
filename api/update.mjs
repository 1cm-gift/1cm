// 새 주의 AI 답을 GenRank.com API로 읽고 세어 docs/data/genrank.json 을 만든다. 화면은 이 파일을 불러 그린다.
// 사용법: node --env-file=.env api/update.mjs [--force]   이미 새 주를 읽었으면 부르지 않고 끝낸다. --force 는 다시 센다
// 답 원문은 data/weeks 에 저장해 두고 다시 쓰며, 저장소에는 올리지 않는다
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pause, readAnswers, readRun } from './genrank.mjs'
const OUT = 'docs/data/genrank.json', WEEKS = 9, old = existsSync(OUT) ? JSON.parse(readFileSync(OUT)) : {}
const Q = { cloth: 'baby-clothing-best-baby-gift', mini: 'baby-carriers-best-general-2', duplo: 'baby-toys-best-educational-blocks', jump: 'baby-toys-best-general' }
const sunday = new Date(); sunday.setUTCHours(0, 0, 0, 0); sunday.setUTCDate(sunday.getUTCDate() - sunday.getUTCDay())
const want = Array.from({ length: WEEKS }, (_, i) => new Date(sunday - (WEEKS - 1 - i) * 7 * 864e5).toISOString().slice(0, 10)), newest = want.at(-1)
const save = d => writeFileSync(OUT, JSON.stringify(d, null, 1) + '\n')
if (!process.argv.includes('--force') && old.last === newest) { console.log('이미 가장 새 주까지 읽었어요'); process.exit() }

const NAMES = { 'google-ai-mode': '구글 AI 모드', 'google-ai-overview': '구글 AI 개요', 'naver-ai-mode': '네이버 AI탭', 'naver-ai-overview': '네이버 AI 브리핑', copilot: '코파일럿', gemini: 'Gemini', gpt: 'ChatGPT', claude: 'Claude' }
const keep = (week, got) => { if ([401, 403].includes(got.code)) throw new Error(`API 키를 확인하세요(오류 ${got.code})`); save({ ...old, problem: { week, ...got } }); console.log(`${week}: ${got.problem} ${got.code ?? ''}. 세어 둔 숫자는 그대로 두었어요.`); process.exit() }
const file = slug => `data/weeks/${slug}.json`, have = {}
mkdirSync('data/weeks', { recursive: true })
for (const slug of Object.values(Q)) have[slug] = existsSync(file(slug)) ? JSON.parse(readFileSync(file(slug))) : []
// 새 주를 다 쟀는지 먼저 묻는다. 재는 도중에 읽으면 답 몇 개만 세고 한 주를 보내게 된다
if (!process.argv.includes('--force')) { const run = await readRun(newest); if (run.problem) keep(newest, run); await pause() }
// 새 주부터 읽는다. 하나라도 못 읽으면 세어 둔 숫자는 그대로 두고, 까닭만 적어 화면이 알리게 한다
for (const week of want.toReversed()) for (const slug of Object.values(Q)) {
  if (have[slug].some(h => h.week === week)) continue
  const got = await readAnswers(slug, week)
  if (got.problem === 'empty' && week !== newest) continue // 지난 주 가운데 재지 않은 주
  if (got.problem) keep(week, got)
  have[slug].push({ week, ...got }); have[slug].sort((a, b) => a.week < b.week ? -1 : 1)
  writeFileSync(file(slug), JSON.stringify(have[slug])); await pause()
}
const read = slug => have[slug].filter(h => want.includes(h.week)).flatMap(h => h.responses.map(r => ({ week: h.week, ai: Object.entries(NAMES).find(([k]) => r.model_id.includes(k))?.[1] ?? r.model_id, t: r.response_text || '', e: r.entities || [] }))).filter(r => r.t)
const ask = slug => have[slug].findLast(h => h.ask)?.ask

// 답이 그 사이즈를 언제부터 입는다고 말했는지. 2026-12-20 주까지는 70·75·80·85·90이 나온 답을 모두 읽고 규칙이 고른 것과 맞춰 봤다.
// 「돌 전후까지」는 뜻이 반대라 빼고, 「70~80(6개월~돌 전후)」처럼 여러 사이즈를 한 기간으로 묶은 답도 뺀다
const D = '\\s*[\\\\~∼–-]+\\s*', near = (t, z) => [...t.matchAll(new RegExp(`(?<![\\d%])${z}(?!\\d|,\\d|%)`, 'g'))].map(m => t.slice(Math.max(0, m.index - 45), m.index + 34)).join(' ')
const early = new RegExp(`6${D}1[02]\\s*개월|6개월\\s*이상\\s*\\(80`), after = new RegExp(`돌\\s*(?:이후|지나서|아기라면)|12M${D}18M or`), dol = new RegExp(`(?<!월${D})돌\\s*전후(?!라면 90|\\s*까지)`)
const newborn = z => new RegExp(`신생아[^\\n→]{0,22}?(?:[56]0${D}${z === 70 ? '7[05]' : '75'}|70\\s*${z === 70 ? '(?:내외|[\\\\~∼–-]+\\s*75)' : `[\\\\~∼–-]+\\s*75`})`)
const two = new RegExp(`90(?:${D}100)?\\s*사이즈[*\\s]*\\\\?\\((?:두\\s*돌|18${D}24)`), dol90 = new RegExp(`돌\\s*전후라면 90|85${D}90\\s*\\(돌\\s*전후`), dol85 = new RegExp(`85${D}90\\s*\\(돌\\s*전후`)
export const when80 = t => { const n = near(t, 80); return early.test(n) ? 'early' : after.test(n) ? 'after' : dol.test(n) ? 'dol' : null }
// '계절'을 고르는 기준으로 말한 답. 상품 이름(사계절 세트), 계절을 안 타는 옷, 되묻기는 뺀다.
export const season = t => { const s = t.replace(/사계절|계절을 덜 타|쌀쌀한 계절|가벼운 계절용|계절 옷이나|예산, 계절을 알려|월령이나 계절에 맞춰 브랜드/g, ''); return s.includes('계절') }

// 「6월」, 「12월」처럼 몇 월인지 적은 답. 「몇 개월」, 「월령」, 「2026년 12월 기준」 같은 자료 날짜는 아니다
export const month = t => /(?<!\d|20\d\d년\s*)(?:1[0-2]|0?[1-9])\s*월(?!령|\s*(?:\d+일|기준|출시))|20\d\d년\s*\d+\s*월(?:에|쯤|부터|이면)/.test(t)

// 그 사이즈를 숫자로 권한 답. 신생아 옷이라 금방 작아진다고 한 것은 뺀다. 2026-12-20 주까지는 원문을 모두 읽고 맞춰 봤다.
export const named = (t, z) => new RegExp(`(?<![\\d%.A-Z])${z}(?!\\d|,\\d|%|\\.\\d|만|개|원|cm|/80|\\\\?\\) —)`).test(t) && !(z < 80 && newborn(z).test(t))

const A = {}; for (const [k, slug] of Object.entries(Q)) A[k] = read(slug)
const n = (a, f) => a.filter(f).length, brand = {}, weeks = [...new Set(A.cloth.map(r => r.week))], SIZES = [70, 75, 80, 85, 90]
for (const r of A.cloth) for (const e of new Map(r.e.map(e => [e.slug, e])).values()) { const b = brand[e.slug] ??= { slug: e.slug, name: e.name.replace(/ \(.*\)$/, ''), hit: 0, weekly: weeks.map(() => 0) }; b.hit++; b.weekly[weeks.indexOf(r.week)]++ }
const say = (month, text, f) => ({ month, text, n: n(A.cloth, r => f(r.t)) }), who = re => { const r = A.cloth.find(r => re.test(r.t)); return r ? { ai: r.ai, week: r.week } : null }
const says = {
  70: [say(0, '신생아 옷', t => newborn(70).test(t))], 75: [say(0, '신생아 옷', t => newborn(75).test(t))],
  80: [say(6, '6개월부터', t => when80(t) === 'early'), say(12, '돌 전후', t => when80(t) === 'dol'), say(14, '돌 지나서', t => when80(t) === 'after')],
  85: [say(12, '돌 전후', t => dol85.test(t))], 90: [say(12, '돌 전후', t => dol90.test(t)), say(24, '두 돌 전후', t => two.test(t))],
}
// 화면에 옮겨 적는 AI의 말은 이 한 마디뿐이다. 응답에서 그대로 떼어 오고, 답이 아홉 주 밖으로 밀려나도 날짜와 함께 남긴다
const oops = A.cloth.map(r => ({ r, m: r.t.match(/(\d\d)\s*사이즈 반팔[^\n]{0,40}?(겨울에 반팔을 입게 되는 대참사)/) })).filter(x => x.m).map(({ r, m }) => ({ ai: r.ai, week: r.week, size: +m[1], wear: '여름옷', season: '겨울', text: m[2] }))[0] ?? old.quotes?.oops ?? null
for (const z in says) says[z] = says[z].filter(s => s.n)
// 질문마다 답에 많이 나온 이름 다섯
const top = k => { const m = {}; for (const r of A[k]) for (const e of new Map(r.e.map(e => [e.slug, e])).values()) (m[e.slug] ??= { slug: e.slug, name: e.name.replace(/ \(.*\)$/, ''), hit: 0 }).hit++; return Object.values(m).sort((a, b) => b.hit - a.hit).slice(0, 5) }
const last = weeks.at(-1), count = (k, f) => ({ slug: Q[k], top: top(k), ask: ask(Q[k]) ?? old[k]?.ask, total: A[k].length, hit: n(A[k], f) }), rank = Object.values(brand).sort((a, b) => b.hit - a.hit)
const facts = {
  source: 'https://www.genrank.com/api/v2/questions/{slug}/results?language=ko&week={week}',
  first: weeks[0], last, weeks: weeks.length, dates: weeks, problem: null,
  cloth: { slug: Q.cloth, ask: ask(Q.cloth) ?? old.cloth?.ask, total: A.cloth.length, weekly: weeks.map(w => n(A.cloth, r => r.week === w)), season: n(A.cloth, r => season(r.t)), month: n(A.cloth, r => month(r.t)),
    sized: n(A.cloth, r => SIZES.some(z => named(r.t, z))), named: Object.fromEntries(SIZES.map(z => [z, n(A.cloth, r => named(r.t, z))])), new80: n(A.cloth, r => r.week === last && named(r.t, 80)), says },
  // 겨울에 태어난 아기에게 80 여름옷을 사라는 답과, 80 반팔을 겨울에 입히게 되는 일을 조심하라는 답
  quotes: { buy: who(/겨울에 태어난[^\n]{0,60}80[^\n]{0,70}여름 옷/), beware: who(/80\s*사이즈 반팔[^\n]{0,70}겨울/), oops },
  // 많이 나온 여섯 곳. 한 번 쪽을 만든 곳은 순위가 밀려도 남겨 두어 주소가 사라지지 않게 한다
  brands: rank.filter((b, i) => i < 6 || old.brands?.some(o => o.slug === b.slug)),
  mini: count('mini', r => r.e.some(e => /^(BabyBjörn Mini|베이비뵨 미니)/.test(e.name))),
  duplo: count('duplo', r => /듀플로|duplo/i.test(r.t)),
  jump: count('jump', r => /점퍼루|jumperoo/i.test(r.t)),
}
save(facts); console.log(JSON.stringify(facts))
