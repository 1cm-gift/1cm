// 치수 = 키. 80 사이즈는 키 77.5~82.5cm (한국의류산업학회지 16권 1호, 2014, 표 4-1)
// 개월마다 가장 많은 키(같은 논문, 제5차 인체치수조사): 0~3개월 60, 4~6 65, 7~9 70, 10~12 75, 13~18 80, 19~24 85, 25~36 90
export const BAND = { 60: '0~3', 65: '4~6', 70: '7~9', 75: '10~12', 80: '13~18', 85: '19~24', 90: '25~36' };
// 위 구간의 경계를 이은 선. [생후 개월, 키 cm]
export const CURVE = [[0, 50], [3.5, 62.5], [6.5, 67.5], [9.5, 72.5], [12.5, 77.5], [18.5, 82.5], [24.5, 87.5], [36.5, 92.5]];
const line = (x, a, b) => { let i = 1; while (i < CURVE.length - 1 && x > CURVE[i][a]) i++; const p = CURVE[i - 1], q = CURVE[i]; return p[b] + (x - p[a]) * (q[b] - p[b]) / (q[a] - p[a]); };
// 지금 키를 넣으면 그 아기에 맞춰 선을 늘이거나 줄인다
export const GROW = { k: 1 };
export const monthAt = cm => line(cm / GROW.k, 1, 0);
export const cmAt = month => line(month, 0, 1) * GROW.k;
export const dayAt = (birth, month) => new Date(birth.getFullYear(), birth.getMonth(), birth.getDate() + Math.round(month * 30.4375));
export const seasonOf = d => ['겨울', '겨울', '봄', '봄', '봄', '여름', '여름', '여름', '가을', '가을', '가을', '겨울'][d.getMonth()];
export const WEAR = { 여름옷: ['여름'], 봄가을옷: ['봄', '가을'], 겨울옷: ['겨울'] };
export const MONTH = 30.4375, ENOUGH = 30, SIZES = [70, 75, 80, 85, 90];
export const ageAt = (birth, now) => Math.min(24, Math.max(0, Math.floor((now - birth) / 864e5) / MONTH));
export const fits = (size, early = 0) => ({ a: size === 60 ? 0 : monthAt(size - 2.5 - early), b: monthAt(size + 2.5) }); // early: 넉넉하게 몇 cm 일찍부터 입히는지
// 지금(since, 생후 개월)부터 그 옷이 키에도 계절에도 맞는 첫 기간. 한 달(ENOUGH)이 안 되면 다음 제철을 보고, 끝내 없으면 가장 긴 기간을 준다
export function run(birth, size, wear, since = 0, early = 0) {
  const { a, b } = fits(size, early), end = Math.floor(b * MONTH); let cur, most = { days: 0 };
  for (let d = Math.ceil(Math.max(a, since) * MONTH); d <= end; d++) {
    const ok = WEAR[wear].includes(seasonOf(dayAt(birth, d / MONTH)));
    if (ok) (cur ??= { month: d / MONTH, days: 0 }).days++;
    if (cur && (!ok || d === end)) { if (cur.days >= ENOUGH) return cur; if (cur.days > most.days) most = cur; cur = null; }
  }
  return most;
}
// 처음 듣는 사람을 위한 한마디
export const WHAT = { mini: '신생아용 아기띠예요.', duplo: '큼직한 블록 장난감이에요.', jump: '앉아서 뛰는 놀이기구예요.' };
// 권하는 사이즈: 제철에 한 달 이상 맞는 것 가운데 가장 먼저 입는 것
export const pick = (birth, wear, since = 0) => SIZES.map(s => [s, run(birth, s, wear, since)]).filter(([, r]) => r.days >= ENOUGH).sort((x, y) => x[1].month - y[1].month)[0]?.[0];
export const wears = (birth, size, since = 0) => Object.keys(WEAR).map(w => [w, run(birth, size, w, since)]).filter(([, r]) => r.days >= ENOUGH).sort((x, y) => x[1].month - y[1].month).map(([w]) => w).join(', ') || '계절이 바뀌는 때라 짧게 입어요';
export const ym = d => `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
export const span = (a, b) => a.getFullYear() === b.getFullYear() ? `${ym(a)}~${b.getMonth() + 1}월` : `${ym(a)}~${ym(b)}`;
export const when = (birth, size) => span(dayAt(birth, fits(size).a), dayAt(birth, fits(size).b));
export const cell = t => t.replace(/[^~]+/g, '<span class="k">$&</span>').replace('~', '~<wbr>');
export const tint = t => t.replace(/여름옷|봄가을옷|겨울옷/g, w => `<span class="w w${'여봄겨'.indexOf(w[0])}">${w}</span>`);
// 문틀의 자처럼 큰 사이즈를 위에 둔다. 아기는 아래에서 위로 자란다
export const rows = (birth, since = 0) => [60, 65, ...SIZES].filter(s => fits(s).b > since).reverse().map(s =>
  `<tr><th scope="row">${s}</th><td>${cell(when(birth, s))}</td><td>${BAND[s]}개월</td><td>${tint(wears(birth, s, since))}</td></tr>`).join('');
export const md = d => `${d.getMonth() + 1}월 ${d.getDate()}일`;
export const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
// 그해에 태어난 날 하루하루를 넣어 보고, 그 옷을 제철에 한 달(ENOUGH)도 못 입는 생일을 [첫날, 끝날] 묶음으로 준다. 평균 키로 센다
export function misfit(size, wear, year, early = 0) {
  const k = GROW.k, out = []; let cur; GROW.k = 1;
  for (let d = new Date(year, 0, 1); d.getFullYear() === year; d = new Date(year, d.getMonth(), d.getDate() + 1))
    if (run(d, size, wear, 0, early).days >= ENOUGH) cur = null; else if (cur) cur[1] = d; else out.push(cur = [d, d]);
  GROW.k = k; return out;
}
// 12월에서 1월로 이어지는 묶음은 하나로 잇는다
export const joined = s => s.length > 1 && iso(s[0][0]).endsWith('01-01') && iso(s.at(-1)[1]).endsWith('12-31') ? [[s.at(-1)[0], s[0][1]], ...s.slice(1, -1)] : s;
export const inside = (d, [a, b]) => a <= b ? d >= a && d <= b : d >= a || d <= b;
// 2014년 조사(한국의류산업학회지 16권 1호, 시판 유아동복 치수체계에 관한 연구, 표 1)에서 키를 사이즈로 쓴 브랜드
export const BY_HEIGHT = ['밍크뮤', '블루독 베이비', '압소바', '타티네 쇼콜라'];
// 사이즈와 옷만 넣어 네이버에서 찾는다. 태어난 날이나 이름은 넣지 않는다
export const search = q => 'https://search.naver.com/search.naver?query=' + encodeURIComponent(q);
export const shop = (size, wear, brand = '') => search(`${brand} 아기 ${wear} ${size}`.trim());
