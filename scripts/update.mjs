// 새 주 답을 읽어 site/facts.json 을 다시 만든다.
// 사용법: node --env-file=.env scripts/update.mjs [--force]   이미 새 주를 읽었으면 바로 끝낸다. --force 는 다시 센다. (답 원문은 data/weeks 에 저장하고, 저장소에는 올리지 않는다)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const API = 'https://www.genrank.com/api/v2', WEEKS = 9
const Q = { cloth: 'baby-clothing-best-baby-gift', mini: 'baby-carriers-best-general-2', duplo: 'baby-toys-best-educational-blocks', jump: 'baby-toys-best-general' }
const sunday = new Date(); sunday.setUTCHours(0, 0, 0, 0); sunday.setUTCDate(sunday.getUTCDate() - sunday.getUTCDay())
const want = Array.from({ length: WEEKS }, (_, i) => new Date(sunday - (WEEKS - 1 - i) * 7 * 864e5).toISOString().slice(0, 10))
if (!process.argv.includes('--force') && existsSync('site/facts.json') && JSON.parse(readFileSync('site/facts.json')).last === want.at(-1)) { console.log('이미 가장 새 주까지 읽었어요'); process.exit() }
const wait = ms => new Promise(r => setTimeout(r, ms))

const NAMES = { 'google-ai-mode': '구글 AI 모드', 'google-ai-overview': '구글 AI 개요', 'naver-ai-mode': '네이버 AI탭', 'naver-ai-overview': '네이버 AI 브리핑', copilot: '코파일럿', gemini: 'Gemini', gpt: 'ChatGPT', claude: 'Claude' }

async function read(slug) {
  const file = `data/weeks/${slug}.json`, have = existsSync(file) ? JSON.parse(readFileSync(file)) : []
  for (const week of want.filter(w => !have.some(h => h.week === w))) {
    let res
    for (let i = 0; i < 3; i++) {
      res = await fetch(`${API}/questions/${slug}/results?language=ko&week=${week}`, { headers: { Authorization: `Bearer ${process.env.GENRANK_API_KEY}` }, redirect: 'error' })
      if (res.status !== 429 && res.status < 500) break
      await wait(20000)
    }
    if (res.status === 404) { console.log(slug, week, '아직 없음'); continue }
    if (!res.ok) throw new Error(`${slug} ${week}: ${res.status}. facts.json 은 그대로 두었어요.`)
    have.push({ week, responses: (await res.json()).responses }); await wait(2200) // 분당 30번 한도
  }
  mkdirSync('data/weeks', { recursive: true }); writeFileSync(file, JSON.stringify(have.sort((a, b) => a.week < b.week ? -1 : 1)))
  return have.filter(h => want.includes(h.week)).flatMap(h => h.responses.map(r => ({ week: h.week, ai: Object.entries(NAMES).find(([k]) => r.model_id.includes(k))?.[1] ?? r.model_id, t: r.response_text || '', e: r.entities || [] }))).filter(r => r.t)
}

// 답이 그 사이즈를 언제 입는다고 말했는지. 2026-12-20 주까지는 70·75·80·85·90이 나온 답을 모두 읽고 규칙이 고른 것과 맞춰 봤다.
const D = '\\s*[\\\\~∼–-]+\\s*', near = (t, z) => [...t.matchAll(new RegExp(`(?<![\\d%])${z}(?!\\d|,\\d|%)`, 'g'))].map(m => t.slice(Math.max(0, m.index - 45), m.index + 34)).join(' ')
const early = new RegExp(`6${D}1[02]\\s*개월|6개월\\s*이상\\s*\\(80|6개월${D}돌`), after = new RegExp(`돌\\s*(?:이후|지나서|아기라면)|12M${D}18M or`), dol = /돌\s*전후(?!라면 90)/
const newborn = z => new RegExp(`신생아[^\\n→]{0,22}?(?:[56]0${D}${z === 70 ? '7[05]' : '75'}|70\\s*${z === 70 ? '(?:내외|[\\\\~∼–-]+\\s*75)' : `[\\\\~∼–-]+\\s*75`})`)
const two = new RegExp(`90(?:${D}100)?\\s*사이즈[*\\s]*\\\\?\\((?:두\\s*돌|18${D}24)`), dol90 = new RegExp(`돌\\s*전후라면 90|85${D}90\\s*\\(돌\\s*전후`), dol85 = new RegExp(`85${D}90\\s*\\(돌\\s*전후`)
export const when80 = t => { const n = near(t, 80); return early.test(n) ? 'early' : after.test(n) ? 'after' : dol.test(n) ? 'dol' : null }
// '계절'을 고르는 기준으로 말한 답. 상품 이름(사계절 세트), 계절을 안 타는 옷, 되묻기는 뺀다.
export const season = t => { const s = t.replace(/사계절|계절을 덜 타|쌀쌀한 계절|가벼운 계절용|계절 옷이나|예산, 계절을 알려|월령이나 계절에 맞춰 브랜드/g, ''); return s.includes('계절') }

const A = {}; for (const [k, slug] of Object.entries(Q)) A[k] = await read(slug)
const n = (a, f) => a.filter(f).length, named = {}
for (const r of A.cloth) for (const e of new Map(r.e.map(e => [e.slug, e])).values()) (named[e.slug] ??= { slug: e.slug, name: e.name.replace(/ \(.*\)$/, ''), hit: 0 }).hit++
const say = (month, text, f) => ({ month, text, n: n(A.cloth, r => f(r.t)) }), who = re => { const r = A.cloth.find(r => re.test(r.t)); return r ? { ai: r.ai, week: r.week } : null }
const says = {
  70: [say(0, '신생아 옷', t => newborn(70).test(t))], 75: [say(0, '신생아 옷', t => newborn(75).test(t))],
  80: [say(6, '6개월부터', t => when80(t) === 'early'), say(12, '돌 전후', t => when80(t) === 'dol'), say(14, '돌 지나서', t => when80(t) === 'after')],
  85: [say(12, '돌 전후', t => dol85.test(t))], 90: [say(12, '돌 전후', t => dol90.test(t)), say(24, '두 돌 전후', t => two.test(t))],
}
for (const z in says) says[z] = says[z].filter(s => s.n)
const facts = {
  first: A.cloth[0].week, last: A.cloth.at(-1).week, weeks: new Set(A.cloth.map(r => r.week)).size,
  cloth: { slug: Q.cloth, total: A.cloth.length, season: n(A.cloth, r => season(r.t)), says },
  // 겨울에 태어난 아기에게 80 여름옷을 사라는 답과, 80 반팔을 겨울에 입히게 되는 일을 조심하라는 답
  quotes: { buy: who(/겨울에 태어난[^\n]{0,60}80[^\n]{0,70}여름 옷/), beware: who(/80\s*사이즈 반팔[^\n]{0,70}겨울/) },
  brands: Object.values(named).sort((a, b) => b.hit - a.hit).slice(0, 6),
  mini: { slug: Q.mini, total: A.mini.length, hit: n(A.mini, r => r.e.some(e => e.name === 'BabyBjörn Mini')) },
  duplo: { slug: Q.duplo, total: A.duplo.length, hit: n(A.duplo, r => /듀플로|duplo/i.test(r.t)) },
  jump: { slug: Q.jump, total: A.jump.length, hit: n(A.jump, r => /점퍼루|jumperoo/i.test(r.t)) },
}
writeFileSync('site/facts.json', JSON.stringify(facts, null, 1) + '\n'); console.log(JSON.stringify(facts))
