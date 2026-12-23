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
export const fits = size => ({ a: size === 60 ? 0 : monthAt(size - 2.5), b: monthAt(size + 2.5) });
// 지금(since, 생후 개월)부터 그 옷이 키에도 계절에도 맞는 첫 기간. 한 달(ENOUGH)이 안 되면 다음 제철을 보고, 끝내 없으면 가장 긴 기간을 준다
export function run(birth, size, wear, since = 0) {
  const { a, b } = fits(size), end = Math.floor(b * MONTH); let cur, most = { days: 0 };
  for (let d = Math.ceil(Math.max(a, since) * MONTH); d <= end; d++) {
    const ok = WEAR[wear].includes(seasonOf(dayAt(birth, d / MONTH)));
    if (ok) (cur ??= { month: d / MONTH, days: 0 }).days++;
    if (cur && (!ok || d === end)) { if (cur.days >= ENOUGH) return cur; if (cur.days > most.days) most = cur; cur = null; }
  }
  return most;
}
// 권하는 사이즈: 제철에 한 달 넘게 맞는 것 가운데 가장 먼저 입는 것
export const pick = (birth, wear, since = 0) => SIZES.map(s => [s, run(birth, s, wear, since)]).filter(([, r]) => r.days >= ENOUGH).sort((x, y) => x[1].month - y[1].month)[0]?.[0];
export const wears = (birth, size, since = 0) => Object.keys(WEAR).map(w => [w, run(birth, size, w, since)]).filter(([, r]) => r.days >= ENOUGH).sort((x, y) => x[1].month - y[1].month).map(([w]) => w).join(', ') || '계절이 바뀌는 때라 짧게 입어요';
export const ym = d => `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
export const span = (a, b) => a.getFullYear() === b.getFullYear() ? `${ym(a)}~${b.getMonth() + 1}월` : `${ym(a)}~${ym(b)}`;
export const when = (birth, size) => span(dayAt(birth, fits(size).a), dayAt(birth, fits(size).b));
export const cell = t => t.replace(/[^~]+/g, '<span class="k">$&</span>').replace('~', '~<wbr>');
export const rows = (birth, since = 0) => [60, 65, ...SIZES].filter(s => fits(s).b > since).map(s =>
  `<tr><th scope="row">${s}</th><td>${cell(when(birth, s))}</td><td>${BAND[s]}개월</td><td>${wears(birth, s, since)}</td></tr>`).join('');
