// 공유 그림(docs/og)과 휴대폰 화면 사진(shots)을 만들고, 폭마다 넘침과 오류를 잰다.
// 사용법: docs 를 8793 포트로 띄운 뒤 node scripts/shots.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { chrome } from './chrome.mjs'
import { file, pages } from '../site/build.mjs'
import { dress } from '../site/kid.mjs'
const HOME = process.env.SITE || 'http://127.0.0.1:8793/'
mkdirSync('docs/og', { recursive: true }); mkdirSync('shots', { recursive: true })
const og = part => chrome(async p => { // 공유 그림은 둘로 나눠 동시에 그린다
  await p.size(1200, 630)
  for (const g of pages.filter((_, i) => i % 2 === part)) {
    const big = g.big, gift = g.gift && g.gift !== 'cloth', cold = !gift && (!g.path || g.ask), d = dress(gift ? {} : { wear: '여름옷', size: g.size || (cold ? 80 : ''), mood: cold ? 'cold' : 'good' }) // 첫 쪽과 옷 질문 쪽은 한겨울에 반팔을 입은 아기
    await p.open(HOME + encodeURI(g.path))
    await p.run(`(()=>{const kid=document.getElementById('kid').innerHTML,sky=document.getElementById('sky').outerHTML;document.head.insertAdjacentHTML('beforeend','<style>body{display:block!important;width:1200px;height:630px;overflow:hidden;background:${cold ? '#a9c3d6' : '#9ed8c9'};position:relative;color:#14302c}#o1{position:absolute;left:0;top:0;width:150px;height:630px;background:#fffefb;border-right:8px solid #cfdad5}#o2{position:absolute;left:150px;right:0;top:168px;height:74px;background:#cf2f1f;border-radius:6px 0 0 6px;box-shadow:inset 0 -15px 0 #fff6e6,inset 0 -17px 0 #7d170c}#o3{position:absolute;right:90px;top:242px;width:276px}#o3 svg{display:block;width:100%;overflow:visible}#o6{position:absolute;inset:0 0 0 158px;background-image:radial-gradient(circle,#fff 7px,#fff0 8px),radial-gradient(circle,#fff 4px,#fff0 5px),radial-gradient(circle,#fff 5px,#fff0 6px);background-size:170px 210px,110px 150px,230px 260px;background-position:40px 0,120px 70px,190px 160px}#o4{position:absolute;left:206px;top:282px;font-size:76px;line-height:1.2;font-weight:700;letter-spacing:-1px}#o5{position:absolute;left:206px;top:44px;font-size:36px;font-weight:600;line-height:1.35}</style>');
      let d='',t='';for(let i=0;i<=90;i++){const y=i*8.4-20;d+='M150 '+y+'h-'+(i%10?i%5?16:28:46);if(i%10==0)t+='<text x="92" y="'+(y+10)+'" text-anchor="end" font-size="28" font-weight="600" fill="#14302c">'+(82-i/10)+'</text>'}
      document.body.innerHTML='<div id="o1"><svg width="150" height="630"><path d="'+d+'" stroke="#14302c" stroke-width="2"/>'+t+'</svg></div>${cold ? '<div id="o6"></div>' : ''}<div id="o5">1cm 밀면 1cm 자라요</div><div id="o2"></div><div id="o3">'+kid+'</div><div id="o4">${big}</div>';
      const o=document.getElementById('o3');o.querySelector('#head').removeAttribute('transform');o.querySelector('#shut').style.display='none';o.querySelector('#open').style.display='';o.querySelector('#h1x').style.display='none';o.querySelector('#h2x').style.display='none';o.querySelector('#h3x').style.display='';for(const [k,v] of Object.entries(${JSON.stringify({ back: d.back, face: d.face, front: d.front })}))o.querySelector('#'+k).innerHTML=v;o.querySelector('#mouth').setAttribute('d','${gift ? 'M82 132Q100 156 118 132' : d.mouth}')})()`)
    writeFileSync(`docs/og/${file(g)}.png`, await p.shot())
  }
}), errors = [], row = {}, SIZES = [[320, 568], [360, 640], [375, 553], [390, 664], [390, 844], [430, 932], [768, 1024], [1440, 900]]
const widths = part => chrome(async p => {
  for (const [w, h] of SIZES.filter((_, i) => i % 3 === part)) {
    const still = on => p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : 'no-preference' }] })
    await still(h === 844); await p.size(w, h, w < 500 ? 2 : 1, w < 500); await p.open(HOME) // 첫 화면 사진은 저절로 자라기 전 모습이어야 한다
    const m = await p.run(`JSON.stringify({over:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('#play button,#play select,#play input')].filter(e=>e.offsetParent&&e.offsetHeight<44).map(e=>e.id||e.textContent),stage:document.getElementById('stage').clientHeight})`)
    const r = JSON.parse(m); row[w + '×' + h] = `| ${w}×${h} | ${r.over > 0 ? r.over + 'px 넘침' : '없음'} | ${r.small.length ? r.small.join(', ') : '없음'} | ${r.stage}px |`
    if (h === 844) {
      await p.sleep(700); writeFileSync('shots/1-start.png', await p.shot()); await still(false)
      await p.run(`document.getElementById('go').click()`); await p.sleep(3100); writeFileSync('shots/2-ai.png', await p.shot())
      await p.sleep(4000); writeFileSync('shots/3-winter.png', await p.shot())
      await p.run(`document.getElementById('go').click()`); await p.sleep(3200); writeFileSync('shots/4-summer.png', await p.shot())
      await p.run(`document.getElementById('go').click()`); await p.sleep(300); writeFileSync('shots/5-buy.png', await p.shot())
      await p.run(`document.getElementById('tonote').click()`); await p.sleep(300); writeFileSync('shots/6-note.png', await p.shot())
    } else { await p.run(`document.getElementById('go').click()`); await p.sleep(5800); writeFileSync(`shots/w${w}.png`, await p.shot()) }
  }
  errors.push(...p.errors)
}), wide = [], heads = { 제목: new Set(), 설명: new Set(), '공유 그림': new Set() }
const narrow = () => chrome(async p => { // 모든 쪽을, 가장 좁은 폭에서 글까지 넘치지 않는지
  await p.size(320, 568, 2, true)
  for (const g of pages) { await p.open(HOME + encodeURI(g.path)); const o = await p.run(`(()=>{const a=document.querySelector('article').getBoundingClientRect();return Math.max(document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('article *')].filter(e=>!e.closest('.over')).map(e=>Math.round(e.getBoundingClientRect().right-innerWidth)))})()`); (await p.run(`[document.title,document.querySelector('meta[name=description]').content,document.querySelector('meta[property="og:image"]').content]`)).forEach((t, i) => Object.values(heads)[i].add(t)); if (o > 0) wide.push(`${g.path || '첫 쪽'} ${o}px`) }
  errors.push(...p.errors)
})
await Promise.all([og(0), og(1), widths(0), widths(1), widths(2), narrow()])
const log = SIZES.map(z => row[z.join('×')])
console.log('320 폭에서 넘친 쪽:', wide.length ? wide.join(', ') : '없음')
writeFileSync('shots/README.md', `# 폭마다 잰 기록\n\n\`node scripts/shots.mjs\` 가 컴퓨터의 크롬으로 열어 쟀어요. 실제 휴대폰으로 잰 기록은 아니에요.\n\n| 화면 | 가로 넘침 | 44px보다 낮은 단추 | 미는 자리 높이 |\n|---|---|---|---|\n${log.join('\n')}\n\n폭 320에서 ${pages.length}쪽을 모두 열어 글이 옆으로 넘친 쪽: ${wide.length}쪽\n\n${pages.length}쪽 가운데 서로 다른 것: ${Object.entries(heads).map(([k, v]) => `${k} ${v.size}개`).join(', ')}\n\n열어 보는 동안 난 자바스크립트 오류: ${errors.length}개\n`)
console.log(log.join('\n'), '\n오류', errors)
