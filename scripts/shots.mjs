// 공유 그림(docs/og)과 휴대폰 화면 사진(shots)을 만들고, 폭마다 넘침과 오류를 잰다.
// 사용법: docs 를 8793 포트로 띄운 뒤 node scripts/shots.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { chrome } from './chrome.mjs'
import { pages } from '../site/build.mjs'
const HOME = 'http://127.0.0.1:8793/'
mkdirSync('docs/og', { recursive: true }); mkdirSync('shots', { recursive: true })
await chrome(async p => {
  await p.size(1200, 630)
  for (const g of pages) {
    const big = g.big
    await p.open(HOME + g.path)
    await p.run(`(()=>{const kid=document.getElementById('kid').innerHTML,sky=document.getElementById('sky').outerHTML;document.head.insertAdjacentHTML('beforeend','<style>body{display:block!important;width:1200px;height:630px;overflow:hidden;background:#9ed8c9;position:relative;color:#14302c}#o1{position:absolute;left:0;top:0;width:150px;height:630px;background:#fffefb;border-right:8px solid #cfdad5}#o2{position:absolute;left:150px;right:0;top:168px;height:74px;background:#cf2f1f;border-radius:6px 0 0 6px;box-shadow:inset 0 -15px 0 #fff6e6,inset 0 -17px 0 #7d170c}#o3{position:absolute;right:70px;top:242px;width:330px}#o3 svg{display:block;width:100%}#o4{position:absolute;left:206px;top:282px;font-size:76px;line-height:1.2;font-weight:700;letter-spacing:-1px}#o5{position:absolute;left:206px;top:44px;font-size:36px;font-weight:600;line-height:1.35}</style>');
      let d='',t='';for(let i=0;i<=90;i++){const y=i*8.4-20;d+='M150 '+y+'h-'+(i%10?i%5?16:28:46);if(i%10==0)t+='<text x="92" y="'+(y+10)+'" text-anchor="end" font-size="28" font-weight="600" fill="#14302c">'+(82-i/10)+'</text>'}
      document.body.innerHTML='<div id="o1"><svg width="150" height="630"><path d="'+d+'" stroke="#14302c" stroke-width="2"/>'+t+'</svg></div><div id="o5">${g.path ? '1cm 밀면 1cm 자라요' : '아기 옷 선물, 언제 맞을까?'}</div><div id="o2"></div><div id="o3">'+kid+'</div><div id="o4">${big}</div>';
      const o=document.getElementById('o3');o.querySelector('#shut').style.display='none';o.querySelector('#open').style.display='';o.querySelector('#h1x').style.display='none';o.querySelector('#h2x').style.display='none';o.querySelector('#h3x').style.display='';o.querySelector('#mouth').setAttribute('d','M82 132Q100 156 118 132')})()`)
    writeFileSync(`docs/og/${g.path ? g.path.slice(0, -1) : 'home'}.png`, await p.shot())
  }
  p.errors.length = 0 // 위에서는 공유 그림을 그리려고 본문을 갈아 끼웠다. 여기부터가 실제 화면을 재는 구간
  const log = []
  for (const [w, h] of [[320, 568], [360, 640], [375, 553], [390, 664], [390, 844], [430, 932], [768, 1024], [1440, 900]]) {
    await p.size(w, h, w < 500 ? 2 : 1, w < 500); await p.open(HOME)
    const m = await p.run(`JSON.stringify({over:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('#play button,#play select,#play input')].filter(e=>e.offsetParent&&e.offsetHeight<44).map(e=>e.id||e.textContent),stage:document.getElementById('stage').clientHeight})`)
    const r = JSON.parse(m); log.push(`| ${w}×${h} | ${r.over > 0 ? r.over + 'px 넘침' : '없음'} | ${r.small.length ? r.small.join(', ') : '없음'} | ${r.stage}px |`)
    if (h === 844) {
      writeFileSync('shots/1-start.png', await p.shot())
      await p.run(`document.getElementById('go').click()`); await p.sleep(3100); writeFileSync('shots/2-ai.png', await p.shot())
      await p.sleep(4000); writeFileSync('shots/3-winter.png', await p.shot())
      await p.run(`document.getElementById('go').click()`); await p.sleep(3200); writeFileSync('shots/4-summer.png', await p.shot())
      await p.run(`document.getElementById('go').click()`); await p.sleep(300); writeFileSync('shots/5-note.png', await p.shot())
    } else { await p.run(`document.getElementById('go').click()`); await p.sleep(5800); writeFileSync(`shots/w${w}.png`, await p.shot()) }
  }
  writeFileSync('shots/README.md', `# 폭마다 잰 기록\n\n\`node scripts/shots.mjs\` 가 컴퓨터의 크롬으로 열어 쟀어요. 실제 휴대폰으로 잰 기록은 아니에요.\n\n| 화면 | 가로 넘침 | 44px보다 낮은 단추 | 미는 자리 높이 |\n|---|---|---|---|\n${log.join('\n')}\n\n열어 보는 동안 난 자바스크립트 오류: ${p.errors.length}개\n`)
  console.log(log.join('\n'), '\n오류', p.errors)
})
