// GenRank.com API를 부르는 곳은 이 파일 하나다. 키는 환경 변수로만 받는다.
// 문서: https://www.genrank.com/api/v2  (GET /questions/{slug}/results, GET /runs)
const wait = ms => new Promise(r => setTimeout(r, ms))

// 불러서 읽은 것을 주거나, 못 읽으면 { problem: 'empty' | 'slow' | 'error', code } 를 준다. 화면은 이 problem 을 그대로 말한다(site/messages.mjs)
async function get(path, pick) {
  for (let tries = 1; ; tries++) {
    let problem
    try {
      const res = await fetch(`https://www.genrank.com/api/v2/${path}`, {
        headers: { Authorization: `Bearer ${process.env.GENRANK_API_KEY}` }, redirect: 'error', signal: AbortSignal.timeout(20000) })
      if (res.ok) return pick(await res.json()) ?? { problem: 'empty' }
      if (res.status === 404) return { problem: 'empty' } // 그 주를 아직 재지 않았다
      problem = { problem: 'error', code: res.status }
      if (res.status !== 429 && res.status < 500) return problem // 키나 주소가 틀린 것은 다시 불러도 같다
    } catch (e) { problem = { problem: e.name === 'TimeoutError' ? 'slow' : 'error' } }
    if (tries === 3) return problem
    await wait(20000)
  }
}
// 질문 하나에 그 주 AI들이 내놓은 답
export const readAnswers = (slug, week) => get(`questions/${slug}/results?language=ko&week=${week}`,
  d => d.responses?.some(r => r.response_text) && { ask: d.question.text, responses: d.responses } || null)
// 그 주를 다 쟀는지
export const readRun = week => get('runs?language=ko&weeks=2',
  d => d.runs?.find(r => r.week_start === week && r.scope === 'national' && r.status === 'completed'))

// 보통 날은 분당 30번, 재는 날인 일요일(한국 시간)은 분당 10번까지 부를 수 있다
export const pause = () => wait(new Date(Date.now() + 9 * 36e5).getUTCDay() ? 2200 : 6500)
