// 옷 입은 아기. 옷은 그대로 있고 아기만 자란다. big 이 1이면 옷에 파묻혀 눈만 나오고, 0이면 딱 맞는다
// 머리는 body.html 에 있고(0~180), 여기서는 머리 뒤(back)와 앞(front)에 놓을 그림, 표정(face)을 만든다
const DYE = { 여름옷: ['#2f8fd0', '#1f6ea6'], 봄가을옷: ['#e98a3a', '#b9641d'], 겨울옷: ['#8c3b5e', '#5f2440'], 평소: ['#f4b92f', '#c98f10'] }, SKIN = '#fbd0b0', SHADE = '#eeb48f';
// 옷의 따뜻함과 철이 바라는 따뜻함. 차이가 0보다 크면 춥고, 작으면 덥다
const WARM = { 여름옷: 0, 봄가을옷: 1, 겨울옷: 2 }, NEED = { 여름: 0, 봄: 1, 가을: 1, 겨울: 2 };
export const feels = (wear, season) => Math.sign(NEED[season] - WARM[wear]);
const ink = (d, color, w, more = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
// mood: big 아직 큼, good 딱 맞음, cold 추움, hot 더움, small 작아짐, plain 옷이 아닌 선물을 볼 때
export function dress({ wear = '평소', big = 0, mood = 'plain', size = '' }) {
  const [dye, dark] = DYE[wear], short = wear === '여름옷', c = 176 - 68 * big, cw = 42 + 38 * big, sx = 76 + 44 * big, sy = c + 24 + 8 * big, hem = mood === 'small' ? c + 62 : 1000, wide = 80 + 62 * big;
  const body = `M${100 - cw} ${c}Q100 ${c + 20 + 14 * big} ${100 + cw} ${c}Q${100 + sx} ${c + 4} ${100 + sx} ${sy + 20}L${100 + wide} ${hem}H${100 - wide}L${100 - sx} ${sy + 20}Q${100 - sx} ${c + 4} ${100 - cw} ${c}Z`;
  // 팔 하나: 어깨에서 팔꿈치를 지나 손까지. 짧은 소매면 어깨 쪽 3분의 1쯤만 옷이다
  const arm = s => {
    const S = [100 + s * (sx - 12), sy + 14], [E, H] = { good: [[118, 170], [112, 66]], cold: [[132, 262], [-30, 240]], hot: [[118, 230], [116, 330]] }[mood] || [[112, 240], [104, 330]];
    if (mood === 'big') { const len = short ? 74 + 60 * big : 190; return ink(`M${S}Q${100 + s * (sx + 24)} ${sy + len * .4} ${100 + s * (sx + 20 + 14 * big)} ${sy + len}`, dye, 40 + 34 * big, 'stroke-linecap="butt"') }
    const d = `M${S}Q${100 + s * E[0]} ${E[1]} ${100 + s * H[0]} ${H[1]}`, hand = `<circle cx="${100 + s * H[0]}" cy="${H[1]}" r="17" fill="${SKIN}"/>`;
    return ink(d, SKIN, 27) + hand + `<path d="${d}" fill="none" stroke="${dye}" stroke-width="38" pathLength="100" stroke-dasharray="${short ? mood === 'cold' ? 26 : 34 : 84} 200"/>`;
  };
  const arms = arm(-1) + arm(1), n = 58 + 26 * big, y = c + 72 + 30 * big;
  const deco = wear === '겨울옷' ? ink(`M${100 - cw} ${c + 3}Q100 ${c + 25 + 14 * big} ${100 + cw} ${c + 3}`, '#f5e6d8', 22 + 8 * big) + [0, 1, 2].map(i => ink(`M${100 - sx + 6} ${y + 14 + i * 44}H${100 + sx - 6}`, dark, 4)).join('')
    : short ? '' : ink(`M100 ${c + 20}V${hem}`, dark, 4) + [0, 1, 2, 3].map(i => `<circle cx="112" cy="${c + 46 + i * 46}" r="6" fill="#fff"/>`).join('');
  const label = size && wear !== '겨울옷' ? `<text x="${short ? 100 : 60}" y="${y}" text-anchor="middle" font-size="${short ? n : n * .6}" font-weight="700" fill="#fff" font-family="IBM Plex Sans KR,sans-serif">${size}</text>` : '';
  const belly = mood === 'small' ? `<path d="M34 200Q20 300 30 1000H170Q180 300 166 200Z" fill="${SKIN}"/><path d="M96 262Q100 268 104 262" fill="none" stroke="${SHADE}" stroke-width="5" stroke-linecap="round"/>` : '';
  const face = mood === 'cold' ? ink('M46 80L74 71M154 80L126 71', '#4a3328', 6) + `<g><path d="M100 112Q109 126 100 130Q91 126 100 112Z" fill="#7cc4ee"/></g>`
    : mood === 'hot' ? ink('M46 72L74 80M154 72L126 80', '#4a3328', 6) + '<path d="M30 52Q41 70 30 76Q19 70 30 52ZM172 40Q183 58 172 64Q161 58 172 40ZM22 88Q31 102 22 107Q13 102 22 88Z" fill="#5fb6e6"/>'
    : mood === 'small' ? ink('M48 76Q62 68 74 74M152 76Q138 68 126 74', '#4a3328', 6) : '';
  const mouth = { good: 'M80 130Q100 160 120 130', cold: 'M76 146L84 138L92 146L100 138L108 146L116 138L124 146', hot: 'M86 142Q100 128 114 142', small: 'M90 140H110' }[mood] || 'M88 134Q100 143 112 134';
  return { back: `<ellipse cx="100" cy="${c + 2}" rx="${cw}" ry="${10 + 10 * big}" fill="${dark}"/>${belly}${mood === 'cold' ? '' : arms}`, front: `<path d="${body}" fill="${dye}"/>${ink(`M${100 - cw} ${c}Q100 ${c + 20 + 14 * big} ${100 + cw} ${c}`, dark, 6)}${deco}${label}${mood === 'cold' ? arms : ''}`, face, mouth };
}
