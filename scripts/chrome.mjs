// 이 컴퓨터의 크롬을 화면 없이 띄워 쓰는 작은 도구. 새 임시 프로필로 띄우고, 끝나면 그 크롬만 닫는다.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1)) // 밖에서 끊어도 아래 exit 가 돌게
export async function chrome(work) {
  const dir = mkdtempSync(`${tmpdir()}/1cm-`), bin = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  const child = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
  process.on('exit', () => child.kill()) // 검사가 중간에 멈춰도 크롬은 남기지 않는다
  const url = await new Promise((ok, no) => { let b = ''; child.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]) }); child.on('exit', () => no(new Error('크롬이 바로 꺼졌어요'))) })
  const ws = new WebSocket(url), wait = new Map(), on = []; let id = 0
  await new Promise(r => ws.onopen = r)
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = wait.get(m.id); wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result) } else for (const f of on) f(m) }
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId })) })
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
  const cdp = (m, p) => send(m, p, sessionId); await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }, { name: 'prefers-color-scheme', value: 'light' }] }); const errors = []
  on.push(m => { if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text) })
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  const page = { cdp, on, errors, sleep,
    size: (width, height, scale = 1, mobile = false) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile }),
    open: async u => { const done = new Promise(r => { const f = m => { if (m.method === 'Page.loadEventFired') { on.splice(on.indexOf(f), 1); r() } }; on.push(f) }); await cdp('Page.navigate', { url: u }); let late; await Promise.race([done, new Promise((_, no) => late = setTimeout(() => no(new Error(`20초 안에 안 열림: ${u}`)), 20000))]); clearTimeout(late); await page.run('document.fonts.ready.then(()=>1)') },
    run: async js => { const r = await cdp('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value },
    shot: async () => Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64') }
  try { return await work(page) } finally { ws.close(); child.stderr.destroy(); if (child.exitCode === null) await new Promise(r => { const late = setTimeout(r, 3000); child.once('exit', () => { clearTimeout(late); r() }); child.kill() }); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) }
}
