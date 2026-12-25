// 검수에서 한 번 잡힌 고장이 다시 나지 않는지 보는 검사. docs 를 8793 포트로 띄운 뒤 node scripts/fixed.mjs
import { chrome } from './chrome.mjs'
const HOME = process.env.SITE || 'http://127.0.0.1:8793/', log = [], ok = (name, pass, seen) => { log.push(`${pass ? '맞음' : '틀림'}  ${name}: ${seen}`); if (!pass) process.exitCode = 1 }
const T = `var $=i=>document.getElementById(i),set=(i,v)=>{$(i).value=v;$(i).onchange({target:$(i)})},box=i=>{const r=$(i).getBoundingClientRect();return r.width?r:null},hit=(a,b)=>!!a&&!!b&&a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1,see=()=>[$('msg').textContent,$('go').textContent].join(' / ');`
const page = f => chrome(async p => {
  await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{const D=Date,gap=new D('2026-12-24T12:00:00')-D.now();Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+gap)}static now(){return D.now()+gap}}};window.PRINTED=0;window.print=()=>{PRINTED++}` })
  const still = on => p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] })
  await f(p, async (w, h, path = '') => { await still(true); await p.size(w, h, w < 500 ? 2 : 1, w < 500); await p.open('about:blank'); await p.open(HOME + path); await p.sleep(350) }, still); ok('난 오류', !p.errors.length, p.errors.join(' ') || '0개')
})
await Promise.all([
  page(async (p, open) => { // 다 자란 뒤 더 작은 사이즈를 고르면 오늘 키에서 다시 묻는다
    await open(390, 844); await p.run(T + `$('go').click()`); let a = await p.run(T + `set('size',70);see()`); ok('다 자란 뒤 70 고르기', a.includes('입을까요') && a.endsWith('맞는 날까지 키우기'), a)
    a = await p.run(T + `$('go').click();see()`); ok('이어서 키우면 여름', a.includes('딱 맞고 창밖도 여름'), a)
    a = await p.run(T + `set('size',90);see()`); ok('더 큰 사이즈는 이어서', !a.includes('작아요') && a.endsWith('맞는 날까지 키우기'), a)
    await p.run(T + `set('birth','2025-01-05');set('tall','93')`); a = await p.run(T + `set('size',70);see()`); ok('정말 작아진 옷은 작다고', a.includes('작아요'), a)
    await open(390, 844); a = await p.run(T + `$('birth').max+' '+$('newbirth').max`); ok('생일 연도는 네 자리', a === '2099-12-31 2099-12-31', a)
    // 종이 자 뽑아 보기
    const paper = async js => { await open(390, 844); return p.run(T + js + `;$('boxbtn').click();if($('sheet').open)$('print').click();[PRINTED,$('note').open?$('text').value.slice(0,40).replace(/\\n+/g,' '):'',$('buy').open?$('bt').textContent:'',$('stripmsg').textContent].join(' / ')`) }
    a = await paper(''); ok('종이 자: 처음 화면', a.startsWith('1 /') && a.includes('70 사이즈'), a)
    a = await paper(`set('birth','2025-01-05');set('tall','93')`); ok('종이 자: 90도 작은 아기', a.startsWith('0 /') && a.includes('100') && !a.includes('딱 맞을'), a)
    a = await paper(`set('birth','2025-06-10');set('size',85);set('wear','겨울옷')`); ok('종이 자: 지금 딱 맞는 옷', a.startsWith('0 /') && a.includes('종이 자는'), a)
    a = await paper(`set('wear','봄가을옷');document.querySelector('[data-g=mini]').click()`); ok('종이 자: 아기띠를 보다가', a.startsWith('1 /') && a.includes('80 사이즈'), a) }),
  page(async (p, open) => { // 옷걸이와 출처가 단추를 덮지 않는다
    for (const [w, h] of [[844, 390], [667, 375], [800, 700], [899, 700], [683, 329], [900, 700], [1200, 700], [1280, 600], [1366, 657], [1440, 800]]) { await open(w, h); const a = await p.run(T + `[...document.querySelectorAll('#rail button')].some(b=>hit(b.getBoundingClientRect(),box('go'))||hit(b.getBoundingClientRect(),box('opt')))||hit(box('src'),box('go'))||hit(box('rail'),document.querySelector('article').getBoundingClientRect())`); ok(`${w}×${h}: 단추 위에 덮인 것`, !a, a ? '있음' : '없음')
      if (w >= 900) { const b = await p.run(T + `(()=>{const r=[...document.querySelectorAll('#rail span')].map(e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect()});return r.some((x,i)=>r[i+1]&&x.right>r[i+1].left-2)})()`); ok(`${w}×${h}: 옷걸이 날짜끼리`, !b, b ? '붙음' : '떨어짐')
        const c = await p.run(T + `set('birth','1985-08-20');[$('notice').hidden,hit(box('src'),box('go')),hit(box('src'),box('opt'))].join()`); ok(`${w}×${h}: 알림이 떠도 출처가 따로`, c === 'false,false,false', c) } }
    await open(1440, 800); const f = await p.run(T + `(()=>{const b=document.querySelector('#rail button[data-z="75"]');b.focus();b.click();return document.activeElement.dataset.z+' '+$('size').value})()`); ok('옷걸이를 누른 뒤에도 초점이 남음', f === '75 75', f) }),
  page(async (p, open, still) => { // 낮은 화면의 글씨, 늦게 온 자료, 자라는 중에 연 창
    for (const [w, h, z] of [[375, 553, 70], [390, 664, 90], [320, 568, 70]]) { await open(w, h); const a = await p.run(T + `set('size',${z});if(${z}===90)set('wear','겨울옷');$('go').click();(()=>{const b=box('paperbtn'),seen=e=>getComputedStyle(e).visibility!=='hidden'&&e.offsetParent;return b?[...document.querySelectorAll('.ai,#grew span')].filter(e=>seen(e)&&hit(e.getBoundingClientRect(),b)).map(e=>e.textContent).join('|')||'없음':'단추 없음'})()`); ok(`${w}×${h}: 종이 단추가 가린 글씨`, a === '없음', a) }
    await open(390, 844); await still(false); await p.cdp('Fetch.enable', { patterns: [{ urlPattern: '*genrank.json*' }] }); p.on.push(async m => { if (m.method === 'Fetch.requestPaused') { await p.sleep(1200); p.cdp('Fetch.continueRequest', { requestId: m.params.requestId }).catch(() => {}) } })
    await p.open('about:blank'); await p.open(HOME); await p.sleep(400); await p.run(T + `set('size',90)`); await p.sleep(4200); let a = await p.run(T + `document.getElementById('stage').className+' '+$('size').value`); ok('자료가 오기 전에 고르면 저절로 안 자람', a.startsWith('idle') && a.endsWith('90'), a); await p.cdp('Fetch.disable')
    await p.open('about:blank'); await p.open(HOME); await p.sleep(500); await p.run(T + `$('go').click()`); await p.sleep(500); await p.run(T + `$('bookbtn').click()`); const x = await p.run(T + `$('num').textContent`); await p.sleep(900); a = await p.run(T + `$('num').textContent+' '+$('go').textContent`); ok('자라는 중에 수첩을 열면 멈춤', a.startsWith(x) && !a.includes('건너뛰기'), `${x} → ${a}`) }),
  page(async (p, open) => { // 옷이 아무리 커도 얼굴이 다 보이고, 옷의 숫자와 「너무 커요」가 읽힌다
    for (const [w, h] of [[320, 568], [375, 553], [390, 664], [390, 844], [768, 1024], [1366, 657], [1440, 900]]) { await open(w, h); const a = await p.run(T + `(()=>{const bad=[],st=box('stage'),near=e=>{const r=e.getBoundingClientRect();return r.width?r:null};for(const w of ['여름옷','봄가을옷','겨울옷'])for(const z of [70,75,80,85,90]){set('wear',w);set('size',z);const face=box('mouth'),shirt=$('front').firstElementChild.getBoundingClientRect(),n=$('front').querySelector('text'),q=$('quote').textContent?box('quote'):null;
      if(face.bottom>shirt.top)bad.push(z+w+' 얼굴');if(n&&w==='여름옷'&&n.getBoundingClientRect().bottom-n.getBoundingClientRect().height*.25>st.bottom)bad.push(z+w+' 숫자');if(q&&(hit(q,box('fitbtn'))||hit(q,near($('shut')))||[...document.querySelectorAll('.ai')].some(e=>hit(q,near(e)))))bad.push(z+w+' 벽 글씨')}return bad.join(', ')})()`); ok(`${w}×${h}: 큰 옷과 얼굴`, !a, a || '얼굴이 다 보임') }
    await open(390, 844); const b = await p.run(T + `$('sub').textContent+' / '+$('quote').textContent`); ok('첫 화면이 옷이 크다고 말함', b.includes('용이라 커요') && b.includes('너무 커요'), b) }),
  page(async (p, open, still) => { // 생일을 바꿔도 다 자란 뒤의 벽 글씨가 겹치지 않고, 며칠밖에 못 입는 옷이면 웃지 않는다
    for (const [w, h] of [[320, 568], [375, 549], [390, 664], [390, 844]]) { await open(w, h); const a = await p.run(T + `(()=>{const bad=[];let n=0;for(let i=0;i<360;i+=3){const d=new Date(2026,0,1+i),b=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');set('birth',b);set('size',80);set('wear','여름옷');for(let k=0;k<3&&$('go').textContent.includes('키우기');k++)$('go').click();n++;
      const seen=e=>e&&e.offsetParent&&getComputedStyle(e).visibility!=='hidden'&&e.textContent,B=[$('tag').querySelector('b'),$('grew').firstElementChild,$('paperbtn'),$('quote'),...document.querySelectorAll('.ai')].filter(seen).map(e=>e.getBoundingClientRect());
      if(B.some((x,j)=>B.slice(j+1).some(y=>hit(x,y))))bad.push(b+' 겹침');if($('msg').textContent.includes('일만')&&$('mouth').getAttribute('d').includes('Q'))bad.push(b+' 웃음')}return n+'가지, '+(bad.slice(0,6).join(', ')||'없음')})()`); ok(`${w}×${h}: 다 자란 뒤 겹친 글씨`, a.endsWith('없음'), a) }
    await open(390, 844); await still(false); await p.open('about:blank'); await p.open(HOME); const seen = new Set(); for (let t = 0; t < 70; t++) { seen.add(await p.run(`document.getElementById('msg').textContent`)); await p.sleep(100) } ok('저절로 자라는 동안 글은 한 번만 바뀜', seen.size === 2, [...seen].join(' → ')) }),
])
console.log(log.join('\n'))
