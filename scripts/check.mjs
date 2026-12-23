// 화면을 실제로 눌러 보는 검사. docs 를 8793 포트로 띄운 뒤 node scripts/check.mjs
// 1) 태어난 날·사이즈·옷을 바꿔 가며 쪽지가 나올 때까지 누르고, 문구·단추·쪽지의 달이 서로 맞는지 본다
// 2) 심사와 발표가 있는 날을 포함해 여러 날에 열어 첫 화면의 흐름이 그대로인지 본다
import { chrome } from './chrome.mjs'
const HOME = 'http://127.0.0.1:8793/', NOW = process.argv[2] || '2026-12-24'
const at = (p, day) => p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `{const D=Date,gap=new D('${day}T12:00:00')-D.now();Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+gap)}static now(){return D.now()+gap}}}` })
const lab = `const $=i=>document.getElementById(i),set=(i,v)=>{$(i).value=v;$(i).onchange({target:$(i)})},see=()=>[$('num').textContent,$('msg').textContent,$('go').textContent];
const SEASON=['겨울','겨울','봄','봄','봄','여름','여름','여름','가을','가을','가을','겨울'],OK={여름옷:['여름'],봄가을옷:['봄','가을'],겨울옷:['겨울']};`
const jobs = [chrome(async p => {
  await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await p.size(390, 844); await at(p, NOW); await p.open(HOME)
  const r = JSON.parse(await p.run(`(()=>{${lab}const bad=[];let n=0;const t=new Date();
    for(let i=-280;i<725;i+=15)for(const s of [70,75,80,85,90])for(const w of Object.keys(OK)){
      const b=new Date(t.getFullYear(),t.getMonth(),t.getDate()-i),iso=[b.getFullYear(),String(b.getMonth()+1).padStart(2,'0'),String(b.getDate()).padStart(2,'0')].join('-'),log=[iso,s,w];n++;
      set('birth',iso);set('size',s);set('wear',w);
      for(let k=0;k<6&&!$('note').open;k++){const [,m,g]=see();log.push(m+' ['+g+']');if(m.includes('입을 때예요')&&g.includes('바꾸기'))bad.push(['문구와 단추가 어긋남',...log]);$('go').click()}
      if(!$('note').open){bad.push(['쪽지까지 못 감',...log]);continue}
      const text=$('text').value,mm=text.match(/년 (\\d+)월에 꺼내/),mon=mm?+mm[1]:t.getMonth()+1;if(!OK[w].includes(SEASON[mon-1]))bad.push(['쪽지의 달이 제철이 아님',...log,text]);
      $('note').close()}
    return JSON.stringify({n,bad:bad.length,first:bad.slice(0,3)})})()`))
  return [`1) ${r.n}가지를 눌러 봄, 어긋난 것 ${r.bad}개`, ...r.first.map(x => JSON.stringify(x)), `오류 ${p.errors.length}개`].join('\n')
}), chrome(async p => {
  const out = ['2) 여는 날마다 첫 화면의 흐름']; await p.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); let id
  for (const day of ['2026-12-24', '2027-01-11', '2027-01-19', '2027-03-01', '2027-07-20', '2027-11-30', '2027-12-01']) {
    if (id) await p.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: id }); id = (await at(p, day)).identifier; await p.open(HOME)
    out.push(day + ' ' + await p.run(`(()=>{${lab}const o=[$('birth').value];for(let k=0;k<5&&!$('note').open;k++){$('go').click();if(!$('note').open)o.push(see().join(' / '))}return o.join(' → ')})()`))
  }
  return out.join('\n') + `\n오류 ${p.errors.length}개`
})]
const res = (await Promise.all(jobs)).join('\n\n'); console.log(res); if (!/어긋난 것 0개/.test(res) || /오류 [1-9]/.test(res)) process.exitCode = 1
