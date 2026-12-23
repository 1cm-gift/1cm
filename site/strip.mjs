// 선물 상자에 넣는 종이 자. 지금 키에서 옷을 꺼낼 때의 키까지를 A4 종이에 실물 길이로 그린다. 그림 속 1은 종이의 1mm
const PIECE = 240, WIDE = 46, HEAD = 12, FOOT = 9; // 한 조각의 가장 긴 길이, 폭, 위쪽 빨간 책, 아래쪽 시작 줄
// from: 지금 키, grow: 더 자랄 길이, fit: 옷이 맞기 시작하는 키, season: 입는 계절
export function strip({ from, grow, fit, size, wear, start, when, season, face, text }) {
  const long = Math.round(grow * 10), n = Math.ceil(long / PIECE), part = Math.ceil(long / n), low = Math.round(from * 10), at = Math.max(0, Math.round(fit * 10) - low), touch = long - at < 5; // mm. touch: 맞기 시작하는 키가 곧 빨간 책
  const piece = i => {
    const a = i * part, b = Math.min(long, a + part), last = i === n - 1, top = last ? HEAD : 0, foot = i ? 0 : FOOT, tall = top + b - a + foot, y = m => top + b - m, on = Math.max(a, at); let d = '', t = '';
    for (let m = a; m <= b; m++) { const cm = (low + m) % 10 === 0; d += `M0 ${y(m)}h${cm ? 11 : (low + m) % 5 ? 4 : 7}`; if (cm && m - a > 2 && b - m > 2) t += `<text x="13" y="${y(m) + 1.6}" font-size="4.6" font-weight="600">${(low + m) / 10}</text>`; }
    return `<svg class="piece" width="${WIDE}mm" height="${tall}mm" viewBox="0 0 ${WIDE} ${tall}" fill="#14302c">` +
      (!touch && on < b ? `<path d="M0 ${y(b)}H${WIDE}V${y(on)}H0Z" fill="#ffe68a"/>${b - on > 8 ? `<text x="26" y="${y(on) - 2.5}" font-size="3.6">${on > a || !a ? `여기부터 ${size}` : ''}</text>` : ''}` : '') +
      `<path class="run" data-mm="${b - a}" d="M.2 ${top}V${y(a)}M${WIDE - .2} ${top}V${y(a)}" stroke="#14302c" stroke-width=".4"/><path d="${d}" stroke="#14302c" stroke-width=".25"/>${t}` +
      (last ? `<path d="M0 0H${WIDE}V${HEAD}H0Z" fill="#cf2f1f"/><path d="M0 ${HEAD - 2.4}H${WIDE}V${HEAD}H0Z" fill="#fff6e6"/><text x="3" y="6.6" font-size="4.2" font-weight="700" fill="#fff">${touch ? '여기 닿으면 꺼내 입기' : `${when} 예상 키`}</text>` : `<path d="M0 .2H${WIDE}" stroke="#14302c" stroke-width=".4" stroke-dasharray="2 1.5"/>`) +
      (i ? `<path d="M0 ${tall - .2}H${WIDE}" stroke="#14302c" stroke-width=".4" stroke-dasharray="2 1.5"/>` : `<path d="M0 ${tall - FOOT}H${WIDE}V${tall}H0Z" fill="#cfe9e1"/><text x="3" y="${tall - 3}" font-size="4.2" font-weight="600">${start}, ${from.toFixed(1)}cm</text>`) +
      (n > 1 ? `<text x="${WIDE - 4}" y="${last ? top + 7 : 9}" font-size="5" font-weight="700" text-anchor="end">${i + 1}번</text>` : '') + '</svg>';
  };
  return `<style>@page{size:A4 portrait;margin:0}</style>${Array.from({ length: n }, (_, i) => piece(i)).join('')}<div class="how"><svg class="face" viewBox="0 0 200 190">${face}</svg><h2>${size} ${wear}, ${when}쯤 꺼내 입기</h2>
<p>앞으로 ${grow.toFixed(1)}cm. 이 종이 자가 진짜 그 길이예요.</p>
<ol><li>종이 자를 오려 옷과 같이 선물 상자에 넣어요.${n > 1 ? ' 1번 위쪽 점선과 2번 아래쪽 점선을 맞대어 붙여요.' : ''}</li><li>받은 집에서는 잰 키를 눈금에 표시하고 날짜를 적어요. 눈금 숫자가 아기 키예요.</li><li>${season}에, 표시가 ${touch ? '빨간 책에 닿으면' : '노란 칸에 들어오면'} 꺼내 입어요.</li></ol>
<div class="letter">${text}</div>
<div class="size"><i></i>신용카드 짧은 쪽을 이 줄에 대 보세요. 길이가 같으면 실물 크기로 나온 거예요. 다르면 배율을 100%로 바꿔 다시 뽑으세요.</div>
<p class="by">1cm 밀면 1cm 자라요, 1cm-gift.github.io/1cm</p></div>`;
}
