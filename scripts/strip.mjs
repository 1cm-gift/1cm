// 종이 자가 실물 길이로, 한 장 안에 나오는지 인쇄용 PDF에서 재는 검사. docs 를 8793 포트로 띄운 뒤 node scripts/strip.mjs (poppler 의 pdftoppm 필요)
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { chrome } from './chrome.mjs'
const bad = [], births = ['2027-06-01', '2026-12-24', '2026-11-10', '2026-06-20', '2026-01-15', '2025-09-09', '2025-02-01']
const dir = mkdtempSync(`${tmpdir()}/1cm-pdf-`); process.on('exit', () => rmSync(dir, { recursive: true, force: true }))
let n = 0, longest = 0, two = 0, touch = 0
// PDF를 1mm 에 10점으로 그려서, 종이 자 왼쪽 테두리(x = 12.2mm, 두 번째 조각은 66.2mm)의 길이를 잰다
function ruler(pdf, pieces, name) {
  writeFileSync(`${dir}/${name}.pdf`, pdf); execFileSync('pdftoppm', ['-r', '254', '-f', '1', '-singlefile', `${dir}/${name}.pdf`, `${dir}/${name}`], { timeout: 10000, stdio: 'ignore' })
  const img = readFileSync(`${dir}/${name}.ppm`), [, w, h] = img.subarray(0, 40).toString('latin1').match(/P6\s+(\d+)\s+(\d+)\s+255\s/), head = img.length - w * h * 3
  let mm = 0; for (let i = 0; i < pieces; i++) for (let y = 0; y < h; y++) { const o = head + (y * w + 122 + 540 * i) * 3; if (img[o] < 90 && img[o + 1] < 110) mm += .1 }
  return mm
}
const LONG = `https://1cm-gift.github.io/1cm/#${'b=2026-11-10&g=cloth&s=70&w=%EC%97%AC%EB%A6%84'.repeat(3)} ${'ㅋ'.repeat(60)} <b>굵게</b>`
const part = i => chrome(async p => {
  await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{const D=Date,gap=new D('2026-12-24T12:00:00')-D.now();Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+gap)}static now(){return D.now()+gap}}}window.print=()=>{window.PRINTED=1}` })
  await p.size(794, 1123); await p.open(process.env.SITE || 'http://127.0.0.1:8793/'); await p.sleep(400)
  for (const b of births.filter((_, k) => k % 4 === i)) { const seen = new Set(); for (const s of [70, 75, 80, 85, 90]) for (const w of ['여름옷', '봄가을옷', '겨울옷']) {
    // 제철에 못 입는 사이즈는 화면이 다른 사이즈로 바꾸므로, 같은 선물은 한 번만 뽑는다. 셋에 하나는 쪽지에 띄어쓰기 없는 긴 글을 붙인다
    const m = await p.run(`(()=>{const $=i=>document.getElementById(i),set=(i,v)=>{$(i).value=v;$(i).onchange({target:$(i)})};for(const d of document.querySelectorAll('dialog[open]'))d.close();window.PRINTED=0;set('birth','${b}');set('size',${s});set('wear','${w}');for(let k=0;k<6&&!$('buy').open;k++)$('go').click();$('tonote').click();if($('stripbtn').hidden)return null;if(${n % 3 === 0})$('text').value+=${JSON.stringify(LONG)};$('stripbtn').click();if($('sheet').open)$('print').click();const P=$('paper').textContent;return {key:$('size').value+$('wear').value,cm:window.PRINTED&&parseFloat($('stripbtn').textContent.match(/([\\d.]+)cm/)[1]),pieces:document.querySelectorAll('#paper .piece').length,touch:P.includes('빨간 칸에 닿으면')&&P.includes('여기 닿으면'),zone:P.includes('노란 칸에')&&P.includes('예상 키'),odd:/undefined|NaN/.test(P)||!!document.querySelector('#paper .letter b')}})()`)
    if (!m || seen.has(m.key)) continue; seen.add(m.key)
    const { data } = await p.cdp('Page.printToPDF', { preferCSSPageSize: true }), pdf = Buffer.from(data, 'base64'), pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length, mm = ruler(pdf, m.pieces, i)
    n++; longest = Math.max(longest, m.cm); two += m.pieces > 1; touch += m.touch
    if (Math.abs(mm - m.cm * 10) > .3 * m.pieces || pages !== 1 || m.touch === m.zone || m.odd) bad.push([b, m, `잰 길이 ${mm.toFixed(1)}mm`, `${pages}장`])
  } }
  const left = await p.run(`(async()=>{document.getElementById('note').close();await new Promise(r=>setTimeout(r,200));return document.documentElement.className+document.getElementById('paper').innerHTML})()`); if (left) bad.push(['쪽지를 닫아도 종이 자가 남음'])
  if (p.errors.length) bad.push(p.errors)
})
await Promise.all([part(0), part(1), part(2), part(3)])
console.log(`서로 다른 선물 ${n}가지의 종이 자를 뽑아 봄(두 조각 ${two}가지, 빨간 칸이 곧 맞는 키인 것 ${touch}가지), 가장 긴 것 ${longest}cm, 길이나 장수가 틀린 것 ${bad.length}개`, ...bad.slice(0, 5).map(x => '\n' + JSON.stringify(x)))
if (bad.length || !n) process.exitCode = 1
