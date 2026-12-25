// 화면을 실제로 눌러 보는 검사. docs 를 8793 포트로 띄운 뒤 node scripts/check.mjs
// 1) 태어난 날·사이즈·옷을 바꿔 가며 쪽지가 나올 때까지 누르고, 문구·단추·쪽지의 달이 서로 맞는지 본다
// 2) 심사와 발표가 있는 날을 포함해 여러 날에 열어 첫 화면의 흐름이 그대로인지 본다
import { chrome } from './chrome.mjs'
const HOME = process.env.SITE || 'http://127.0.0.1:8793/', NOW = process.argv[2] || '2026-12-24'
const at = (p, day) => p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{const D=Date,gap=new D('${day}T12:00:00')-D.now();Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+gap)}static now(){return D.now()+gap}}}` })
const lab = `const $=i=>document.getElementById(i),set=(i,v)=>{$(i).value=v;$(i).onchange({target:$(i)})},see=()=>[$('num').textContent,$('msg').textContent,$('go').textContent];
const SEASON=['겨울','겨울','봄','봄','봄','여름','여름','여름','가을','가을','가을','겨울'],OK={여름옷:['여름'],봄가을옷:['봄','가을'],겨울옷:['겨울']};`
const press = part => chrome(async p => { // 1,005가지를 셋으로 나눠 동시에 누른다
  await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await p.size(390, 844); await at(p, NOW); await p.open(HOME); await p.sleep(400)
  const r = JSON.parse(await p.run(`(()=>{${lab}const bad=[];let n=0;const t=new Date();
    for(let i=-280+15*${part};i<725;i+=45)for(const s of [70,75,80,85,90])for(const w of Object.keys(OK)){
      const b=new Date(t.getFullYear(),t.getMonth(),t.getDate()-i),iso=[b.getFullYear(),String(b.getMonth()+1).padStart(2,'0'),String(b.getDate()).padStart(2,'0')].join('-'),log=[iso,s,w];n++;
      set('birth',iso);set('size',s);set('wear',w);
      for(let k=0;k<6&&!$('note').open;k++){const [,m,g]=see();log.push(m+' ['+g+']');if(m.includes('입을 때예요')&&g.includes('바꾸기'))bad.push(['문구와 단추가 어긋남',...log]);$('go').click();if($('buy').open){if(g!==$('size').value+' '+w+' 고르기')bad.push(['단추와 다른 옷',...log]);if(!$('shops').children.length)bad.push(['고를 곳이 비었음',...log]);$('tonote').click()}}
      if(!$('note').open){bad.push(['쪽지까지 못 감',...log]);continue}
      const text=$('text').value,mm=text.match(/년 (\\d+)월에 꺼내/),mon=mm?+mm[1]:t.getMonth()+1;if(!OK[w].includes(SEASON[mon-1]))bad.push(['쪽지의 달이 제철이 아님',...log,text]);
      $('note').close()}
    return JSON.stringify({n,bad:bad.length,first:bad.slice(0,3)})})()`))
  return { ...r, err: p.errors.length }
}), tall = chrome(async p => { // 또래보다 크거나 작은 아기. 태어난 아기의 키를 0.9~1.12배로 넣는다
  await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await p.size(390, 844); await at(p, NOW); await p.open(HOME); await p.sleep(400)
  const r = JSON.parse(await p.run(`(()=>{${lab}const bad=[];let n=0;const t=new Date(),odd=/undefined|NaN|null/;
    for(let i=45;i<725;i+=34)for(const k of [.9,1.04,1.08,1.12])for(const w of Object.keys(OK)){
      const b=new Date(t.getFullYear(),t.getMonth(),t.getDate()-i),iso=[b.getFullYear(),String(b.getMonth()+1).padStart(2,'0'),String(b.getDate()).padStart(2,'0')].join('-'),log=[iso,k,w];n++;
      set('birth',iso);set('tall',(parseFloat($('num').textContent)*k).toFixed(1));set('size',80);set('wear',w);let end=false;
      for(let j=0;j<6&&!end;j++){const a=see().join(' ')+$('sub').textContent;log.push(a);if(odd.test(a))bad.push(['빈 값이 보임',...log]);$('go').click();if($('buy').open){end=true;if(odd.test($('buy').textContent))bad.push(['옷 고르기에 빈 값',...log]);$('buy').close()}}
      if(!end)bad.push(['옷 고르기까지 못 감',...log]);
      $('newname').value='가';$('newbirth').value=iso;$('add').requestSubmit();if(odd.test($('babies').textContent))bad.push(['수첩에 빈 값',...log,$('babies').textContent]);document.querySelector('[data-do=drop]').click();$('diary').close()}
    return JSON.stringify({n,bad:bad.length,first:bad.slice(0,3)})})()`))
  return { ...r, err: p.errors.length }
}), days = chrome(async p => {
  const out = ['2) 여는 날마다 첫 화면의 흐름']; await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); let id
  for (const day of ['2026-12-24', '2027-01-11', '2027-01-19', '2027-03-01', '2027-07-20', '2027-11-30', '2027-12-01']) {
    if (id) await p.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: id }); id = (await at(p, day)).identifier; await p.open(HOME); await p.sleep(300)
    out.push(day + ' ' + await p.run(`(()=>{${lab}const o=[$('birth').value];for(let k=0;k<5&&!$('buy').open;k++){$('go').click();if(!$('buy').open)o.push(see().join(' / '))}return o.join(' → ')})()`))
  }
  return out.join('\n') + `\n오류 ${p.errors.length}개`
})
const [flow, big, ...parts] = await Promise.all([days, tall, press(0), press(1), press(2)]), sum = k => parts.reduce((t, r) => t + r[k], 0)
console.log(`1) ${sum('n')}가지를 눌러 봄, 어긋난 것 ${sum('bad')}개, 오류 ${sum('err')}개`, ...parts.flatMap(r => r.first).map(x => '\n' + JSON.stringify(x)), `\n   키를 넣은 아기 ${big.n}가지, 어긋난 것 ${big.bad}개, 오류 ${big.err}개`, ...big.first.map(x => '\n' + JSON.stringify(x)), '\n\n' + flow)
if (big.bad || big.err || sum('n') !== 1005 || sum('bad') || sum('err') || /오류 [1-9]/.test(flow)) process.exitCode = 1
