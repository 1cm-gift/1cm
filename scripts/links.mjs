// 선물 받은 사람이 여는 링크, 수첩이 기억하는 옷, 작은 화면을 실제로 만들어 보는 검사. docs 를 8793 포트로 띄운 뒤 node scripts/links.mjs
import { writeFileSync } from 'node:fs'
import { chrome } from './chrome.mjs'
const HOME = process.env.SITE || 'http://127.0.0.1:8793/', log = [], ok = (name, pass, seen) => { log.push(`${pass ? '맞음' : '틀림'}  ${name}: ${seen}`); if (!pass) process.exitCode = 1 }
const T = `var $=i=>document.getElementById(i),set=(i,v)=>{$(i).value=v;$(i).onchange({target:$(i)})},ask=()=>document.querySelector('.ask')?.textContent??'',see=()=>[$('num').textContent,$('msg').textContent,$('sub').textContent,ask()].join(' / ');`
const link = (b, s, w) => `#b=${b}&g=cloth&s=${s}&w=${encodeURIComponent(w)}`
// 2026년 12월 24일, 1cm가 60.3px인 아이폰처럼 열고, 보내는 링크는 붙잡아 둔다
const phone = f => chrome(async p => {
  await p.size(390, 844, 2, true); await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{const D=Date,gap=new D('2026-12-24T12:00:00')-D.now();Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+gap)}static now(){return D.now()+gap}}}navigator.share=async d=>{window.SENT=d.url};try{localStorage.ppc=60.3}catch{}` })
  await f(p, async (hash, path = '') => { await p.open('about:blank'); await p.open(HOME + path + hash); await p.sleep(400); return p.run(T + 'see()') }); ok('난 오류', !p.errors.length, p.errors.join(' ') || '0개')
})
// 쪽지까지 가는 선물을 여러 벌 만들어, 쪽지의 말과 링크를 연 화면의 말이 같은지 본다
const gifts = [['2026-12-01', ''], ['2026-10-05', ''], ['2026-06-20', '72'], ['2026-06-20', '65'], ['2026-02-10', ''], ['2026-03-15', '78'], ['2025-09-09', ''], ['2027-03-01', '']].flatMap(([b, t]) => ['여름옷', '봄가을옷', '겨울옷'].map(w => [b, t, w]))
let same = 0; const off = [], pair = part => phone(async (p, open) => { for (const [b, t, w] of gifts.filter((_, i) => i % 3 === part)) {
  await open(''); const url = await p.run(T + `(()=>{set('birth','${b}');if('${t}')set('tall','${t}');set('size',80);set('wear','${w}');for(let i=0;i<6&&!$('buy').open;i++)$('go').click();$('tonote').click();$('share').click();window.L=$('text').value;return window.SENT})()`)
  const note = await p.run('window.L'), seen = await open(url.slice(HOME.length)), cm = note.match(/앞으로 ([\d.]+)cm/)?.[1]; if (cm ? seen.includes(`앞으로 ${cm}cm`) : seen.includes('지금 딱 맞아요') || seen.includes('입을 때예요')) same++; else off.push([b, t, w, note.slice(0, 60), seen]) } })
await Promise.all([pair(0), pair(1), pair(2),
  phone(async (p, open) => {
    let a = await open(link('2025-04-24', 70, '여름옷')); ok('링크: 이미 작아진 옷', !/NaN|0\.0cm/.test(a) && a.includes('작아요'), a)
    a = await open(link('2026-05-10', 70, '겨울옷')); ok('링크: 지금 딱 맞는 옷', !/NaN|-?0\.0cm/.test(a) && (a.includes('지금 딱 맞아요') || a.includes('입을 때예요')), a)
    a = await open(link('2026-11-10', 80, '여름옷')); ok('링크: 제철이 없는 옷', !/NaN|-?0\.0cm/.test(a), a)
    a = await open(link('2026-11-10', 70, '여름옷')); await p.run(T + `$('bookbtn').click();$('newname').value='지우';$('add').requestSubmit();$('diary').close()`); a = await p.run(T + `see()+' / '+localStorage['1cm.babies']`); ok('받은 사람이 수첩에 적어도 그 옷 그대로', a.includes('"s":70') && a.includes('70 여름옷'), a)
    a = await open('', 'size-85/'); await p.run(T + `document.querySelector('[data-g=mini]').click();document.querySelector('[data-g=cloth]').click()`); const l = await p.run(`localStorage['1cm.babies']`); ok('사이즈 쪽을 봐도 수첩의 옷은 그대로', l.includes('"s":70') && !a.includes('85 여름옷은'), a)
    a = await open(''); await p.run(T + `$('bookbtn').click();$('newname').value='하나';$('newbirth').value='2026-03-10';$('add').requestSubmit();$('diary').close()`); const l2 = JSON.parse(await p.run(`localStorage['1cm.babies']`)); ok('새 아기는 앞 아기의 옷을 물려받지 않음', l2[0].n === '하나' && !l2[0].s && l2[1].s === 70, JSON.stringify(l2))
    await p.run('localStorage.clear()'); await open(''); await p.run(T + `set('birth','2025-01-05');set('tall','95')`); const box = await p.run(`(()=>{const r=document.getElementById('stage').getBoundingClientRect();return [r.left+200,r.top+300]})()`); for (const [type, y] of [['mousePressed', box[1]], ['mouseMoved', box[1] - 40], ['mouseReleased', box[1] - 40]]) await p.cdp('Input.dispatchMouseEvent', { type, x: box[0], y, button: 'left', buttons: 1, clickCount: 1 }); const big = parseFloat(await p.run(`document.getElementById('num').textContent`)); ok('95cm 아기를 위로 밀어도 줄지 않음', big >= 95, big)
  }),
  phone(async (p, open) => {
    for (const [w, h] of [[320, 568], [375, 553], [390, 664], [393, 659], [390, 844]]) { await p.size(w, h, 2, true); for (const hash of ['', link('2026-11-10', 70, '여름옷')]) { await open(hash); const hit = await p.run(`(()=>{const r=e=>e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect(),a=r(document.querySelector('.ask')),x=(a,b)=>a&&b&&a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;const f=r(document.getElementById('fitbtn'));const g=r(document.getElementById('go')),s=r(document.getElementById('stage'));return [x(a,f)&&'단추',x(f,g)&&'단추끼리',a&&a.top<s.top&&'위로 넘침',x(a,r(document.getElementById('win')))&&'창문',x(f,r(document.getElementById('book')))&&'책'].filter(Boolean).join()})()`); ok(`${w}×${h}${hash ? ' 받은 링크' : ''}: 벽 글씨가 가려지지 않음`, !hit, hit || (await p.run(T + 'ask()') || '자리가 없어 안 적음')) }
      await p.run(`localStorage['1cm.babies']=${JSON.stringify(JSON.stringify([{ n: '지우', b: '2026-10-20', k: 1, h: 54.1, at: '2026-11-24', s: 70, w: '여름옷' }]))}`); await open(''); ok(`${w}×${h}: 지난번 키가 보임`, await p.run(`(()=>{const m=document.getElementById('mark').getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect();return m.top>s.top&&m.bottom<=s.bottom+1})()`), await p.run(`document.getElementById('mark').textContent+' '+document.getElementById('mark').className`)); if (h === 664) writeFileSync('shots/state-back-low.png', await p.shot()); await p.run(`delete localStorage['1cm.babies']`) }
  }),
])
ok('쪽지와 링크가 같은 말을 함', !off.length && same === gifts.length, `${same}벌 같음${off.length ? ', 다름 ' + JSON.stringify(off) : ''}`)
console.log(log.join('\n'))
