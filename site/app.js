const $ = i => document.getElementById(i), S = $('stage'), R = matchMedia('(prefers-reduced-motion:reduce)');
const { start: START, size: SIZE, gift: GIFT0, root: ROOT, own: OWN, brand: BRAND } = $('play').dataset; // own: 사이즈가 정해진 쪽(size-85 같은), brand: 브랜드 쪽의 이름
// AI 답을 센 숫자. 코드에 적어 두지 않고 load() 가 data/genrank.json 을 불러 채운다. 그 파일은 api/update.mjs 가 GenRank.com API 응답으로 만든다
let AI = null, broken = '', first = true, busy = false; // busy: 저절로 자라는 중
const LO = 50, HI = 92.4, TOP = 97, BOT = 38, BOOK = 54; // BOOK: 빨간 책의 높이(px)
const NOTES = [[0, '태어난 날'], [3.3, '백일'], [12, '첫돌'], [24, '두 돌']];
const ICO = {
  여름옷: '<path d="M16 8L6 14L10 23L14 21V41H34V21L38 23L42 14L32 8C30 13 18 13 16 8Z" fill="#2f8fd0"/><path d="M14 27H34M14 33H34" stroke="#fff" stroke-width="2.5"/>',
  봄가을옷: '<path d="M16 7L7 13L4 35H11L14 22V41H34V22L37 35H44L41 13L32 7C30 12 18 12 16 7Z" fill="#e98a3a"/><path d="M24 11V41" stroke="#fff" stroke-width="2.5"/><path d="M20 20h.1M20 27h.1M20 34h.1" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  겨울옷: '<path d="M16 9L6 15L3 36H12L14 25V42H34V25L36 36H45L42 15L32 9Z" fill="#8c3b5e"/><path d="M15 10C15 2 33 2 33 10C33 15 15 15 15 10Z" fill="#f5e6d8"/><path d="M14 22H34M14 29H34M14 36H34" stroke="#5f2440" stroke-width="2.5"/>',
  mini: '<path d="M12 6C8 20 10 30 14 40H34C38 30 40 20 36 6" fill="none" stroke="#e0a800" stroke-width="5"/><path d="M13 17H35V36C35 43 13 43 13 36Z" fill="#6b7f7a"/><path d="M4 33H44" stroke="#e0a800" stroke-width="5"/>',
  duplo: '<path d="M6 24H42V42H6Z" fill="#cf2f1f"/><path d="M10 18H18V24H10ZM30 18H38V24H30Z" fill="#cf2f1f"/><path d="M14 8H34V18H14Z" fill="#2f8fd0"/><path d="M20 3H28V8H20Z" fill="#2f8fd0"/>',
  jump: '<path d="M6 44L14 6H34L42 44" fill="none" stroke="#7d8f8a" stroke-width="4"/><path d="M15 8L18 26M33 8L30 26" stroke="#e0a800" stroke-width="3"/><ellipse cx="24" cy="28" rx="15" ry="6" fill="#ef6a4c"/><path d="M17 30H31L28 40H20Z" fill="#e0a800"/>' };
// AI 답 하나에 한 획씩, 바를 정(正) 자로 센다
const JEONG = ['M4 5L20 4', 'M12.5 4.5L12 20', 'M12.5 11.5L19 11', 'M6.5 11L6 20', 'M2 20.5L22 19.5'], tally = n => Array.from({ length: Math.ceil(n / 5) }, (_, i) => `<svg viewBox="0 0 24 24"><path d="${JEONG.slice(0, n - i * 5).join('')}"/></svg>`).join('');
const SKY = {
  겨울: '<rect width="112" height="84" fill="#34527a"/><path d="M0 66Q28 54 56 64T112 60V84H0Z" fill="#fff"/><g fill="#fff"><circle cx="16" cy="14" r="3"/><circle cx="38" cy="30" r="2.5"/><circle cx="66" cy="13" r="3"/><circle cx="80" cy="26" r="2.5"/><circle cx="98" cy="10" r="3"/><circle cx="24" cy="46" r="2.5"/><circle cx="68" cy="44" r="3"/><circle cx="96" cy="44" r="2.5"/></g>',
  봄: '<rect width="112" height="84" fill="#bfe4f5"/><path d="M112 20Q70 26 20 60" stroke="#6d4a35" stroke-width="5" fill="none"/><path d="M72 30Q60 16 44 14" stroke="#6d4a35" stroke-width="3" fill="none"/><g fill="#f7a8c0"><circle cx="24" cy="57" r="9"/><circle cx="44" cy="44" r="10"/><circle cx="44" cy="15" r="8"/><circle cx="62" cy="33" r="9"/><circle cx="84" cy="26" r="11"/><circle cx="103" cy="18" r="10"/></g><g fill="#fff"><circle cx="44" cy="44" r="3"/><circle cx="84" cy="26" r="3"/><circle cx="24" cy="57" r="3"/></g>',
  여름: '<rect width="112" height="84" fill="#38a9e0"/><circle cx="84" cy="24" r="14" fill="#ffd348"/><path d="M8 44C8 34 24 32 28 40C36 34 48 40 44 50H12C6 50 6 46 8 44Z" fill="#fff"/><path d="M0 70Q30 56 60 68T112 62V84H0Z" fill="#3f9a4a"/>',
  가을: '<rect width="112" height="84" fill="#f3d9a4"/><path d="M78 84V46" stroke="#6d4a35" stroke-width="7"/><circle cx="78" cy="34" r="25" fill="#d9601f"/><circle cx="60" cy="42" r="14" fill="#e98a3a"/><path d="M0 74H112V84H0Z" fill="#b5762f"/><g fill="#d9601f"><ellipse cx="20" cy="30" rx="5" ry="3"/><ellipse cx="34" cy="54" rx="5" ry="3"/><ellipse cx="14" cy="66" rx="5" ry="3"/></g>' };
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const example = () => { const d = today(); return new Date(d.getFullYear() - (d.getMonth() < 11), 11, 1); };
const date = t => { const [y, m, d] = (t || '').split('-').map(Number), b = new Date(y, m - 1, d), n = today(); return b >= new Date(n.getFullYear() - 2, n.getMonth(), n.getDate()) && (n - b) / DAY > -10 ? b : null; };
const lately = d => { const n = today(), b = new Date(n.getFullYear(), d.getMonth(), d.getDate()); return b > n ? new Date(n.getFullYear() - 1, d.getMonth(), d.getDate()) : b; };
const DAY = MONTH * 864e5, to = n => n % 10 ? '로' : '으로', link = new URLSearchParams(location.hash.slice(1));
let given = !!date(link.get('b')), birth = date(link.get('b')) || (START ? new Date(START + 'T00:00') : example()), gift = GIFT0, size = +SIZE, wear = '여름옷';
if (SIZES.includes(+link.get('s'))) size = +link.get('s'); if (WEAR[link.get('w')]) wear = link.get('w');
const rate = v => v > .85 && v < 1.15 ? +v : 1; if (given && link.has('s')) GROW.k = rate(link.get('k')); // 보낸 사람이 키를 넣었으면 그 키에 맞춘다
let h = LO, cam = LO, base = LO, moved = false, ppc = guess(), W = 0, H = 0, raf = 0, hold = 0, skip = null, was, sky, age = 0, plan;
try { ppc = +localStorage.ppc || ppc; } catch {}
function guess() { const u = navigator.userAgent, w = Math.min(screen.width, screen.height); if (/iPhone/.test(u)) return devicePixelRatio > 2 ? 60.3 : 64.2; if (/Android/.test(u) && w < 500) return w / 6.6; return 44; }
const now = () => dayAt(birth, monthAt(h));
const kidW = () => Math.min(W > 700 ? 250 : 190, (W - fw()) * .56, H * .36), rest = () => H - Math.min(H - BOOK - 80, Math.max(kidW() * .9 + 40, H * .52)), Y = c => rest() - (c - cam) * ppc, fw = () => Math.max(112, 1.85 * ppc);
const LAPTOP = matchMedia('(min-width:900px)');
const mid = () => Math.min((W - fw()) * .7, kidW() * .56 + 190); // 아기가 서는 자리(문틀에서). 넓은 화면에서는 문틀 가까이에 세우고 남는 벽을 창문과 옷걸이에 준다
// 선물마다: 맞기 시작하는 키 from, 끝나는 키 to, 이미 늦었는지 late
const GIFT = {
  cloth: () => ({ from: size - 2.5, to: size + 2.5, at: size, name: `${size} 사이즈`, tag: `키 ${size - 2.5}~${size + 2.5}cm`, ico: ICO[wear] }),
  mini: () => ({ from: 53, at: 53, name: '베이비뵨 미니', find: '베이비뵨 미니 아기띠', tag: '53cm부터', ico: ICO.mini, late: age >= 12 }),
  duplo: () => ({ from: cmAt(18), at: cmAt(18), name: '레고 듀플로', find: '레고 듀플로', tag: '18개월부터', ico: ICO.duplo }),
  jump: () => ({ to: 81, at: 81, name: '점퍼루', find: '피셔프라이스 점퍼루', tag: '81cm 전까지', ico: ICO.jump, late: age >= monthAt(81) }) };
if (GIFT[link.get('g')]) gift = link.get('g');
// 수첩에 적어 둔 아기 me, 문틀에 남은 지난번 키 mark, 선물하는 날 on
let me = null, mark = null, on = null, hello = '', chosen = given && SIZES.includes(+link.get('s')) && !!WEAR[link.get('w')]; // chosen: 사이즈나 옷을 직접 골랐는지
// 선물 받은 사람이 연 링크인지. 보낸 사람이 고른 옷이 담겨 있다
const got = () => given && !me && link.has('s') && link.get('b') === iso(birth) && (link.get('g') || 'cloth') === gift && (gift !== 'cloth' || +link.get('s') === size && link.get('w') === wear);
const KEEP = () => open() > age + .1 ? '꺼낼 날 달력에 넣기' : '아기 수첩에 적기'; // 이미 받았으니 또 고르게 하지 않는다
const saved = () => shelf.read().filter(b => date(b.b)), marks = {}, day = () => on ? on.date : today();
function take(b) {
  me = b; birth = date(b.b); given = true; on = null; GROW.k = b.k || 1; $('tall').value = ''; mark = marks[b.n + b.b] ??= { h: b.h, at: b.at }; // 이번에 연 동안에는 지난번 줄을 그대로 둔다
  chosen = SIZES.includes(b.s) && !!WEAR[b.w]; if (!OWN) { size = chosen ? b.s : +SIZE; wear = chosen ? b.w : '여름옷'; }
  const cm = Math.round(cmAt(ageAt(birth, today())) * 10) / 10, up = cm - b.h;
  hello = b.at !== iso(today()) && up > .15 ? `${b.n}, ${md(new Date(b.at + 'T00:00'))}보다 ${up.toFixed(1)}cm쯤 컸을 거예요` : '';
  keep({ ...b, h: cm, at: iso(today()) });
}
const save = () => { chosen = true; if (me) keep({ ...me, s: size, w: wear }); }; // 고른 옷을 수첩에 적는다
const keep = b => { me = b; return shelf.write([b, ...shelf.read().filter(x => x.n !== b.n || x.b !== b.b)]); };
const state = g => g.from && h < g.from ? 'before' : g.to && h >= g.to ? 'after' : 'fit';
const says = () => gift === 'cloth' && AI?.cloth.says[size] || [];
// 처음 보이는 벽에 AI 답을 모아 적는다. 다른 글씨와 겹칠 자리면 적지 않는다
function ask(f, g) {
  if (gift !== 'cloth' || !AI) return '';
  const a = says(), px = n => BOOK + .2 * ppc + (LAPTOP.matches ? 34 : 25) * n, yes = AI.cloth.named[size], all = a.reduce((t, x) => t + x.n, 0);
  let line = !yes ? [SAY.nobody(size)] : a.some(x => !x.month) ? [`AI 답 ${yes}개는 ${size}${size % 10 ? '를' : '을'} 권했고`, `${a[0].n}개는 신생아 옷이래요`] : [`AI 답 ${yes}개가 권한 ${size},`, ...(a.length ? [`언제부터인지 말한 ${all}개는`, ...a.map(x => `<i>${x.text}</i>${tally(x.n)} ${x.n}개`)] : [])];
  if (got() && !grow1() && plan.run.days >= ENOUGH) line = ['선물 받은 이 옷,', '지금 딱 맞아요'];
  if (got() && plan.run.days < ENOUGH) return ''; // 받은 사람에게 AI가 권한 말은 필요 없다
  if (got() && grow1()) line = [`${grow1().toFixed(1)}cm 더 자라면`, '이 옷이 딱 맞아요']; // 자가 실물 크기라 옆의 빨간 띠도 진짜 그 길이다
  const tight = () => rest() - px(line.length) < 4; // 위로 넘친다
  if ((tight() || W < 540) && a.length > 1 && !got()) return ''; // 좁거나 낮은 화면에서는 적지 않는다. 밀기 시작하면 AI가 말한 때마다 나온다
  const lo = base + BOOK / ppc + .2, hi = base + px(line.length) / ppc, busy = (c, up = .6) => c > lo - .2 && c < hi + up;
  return tight() || busy(g.at) || a.some(x => busy(cmAt(x.month), 46 / ppc)) ? '' : `<span class="ask" style="left:${f + 9}px;top:${(TOP - lo) * ppc}px">${line.join('<br>')}</span>`;
}
const grow1 = () => !plan || plan.run.days < ENOUGH || cmAt(plan.run.month) - base < .05 ? 0 : cmAt(plan.run.month) - base; // 이 옷이 제철에 맞을 때까지 더 자랄 길이. 이미 맞거나 작아졌으면 0
const count = ([a, b]) => Math.round((b - a) / 864e5) + 1 + (a > b ? 365 : 0), MISS = {}, misses = y => MISS[`${y} ${size} ${wear}`] ??= joined(misfit(size, wear, y));
function build() {
  plan = gift === 'cloth' ? { run: run(birth, size, wear, age), pick: pick(birth, wear, age) } : null;
  if (plan && plan.run.days < ENOUGH && GROW.k === 1 && run(birth, size, wear).days < ENOUGH) plan.miss = misses(birth.getFullYear()).find(m => inside(birth, m)); // 이 아기만의 일이 아니라는 것
  const f = fw(), tall = (TOP - BOT) * ppc, g = GIFT[gift](); let d = '', t = '';
  for (let m = 0; m <= (TOP - BOT) * 10; m++) { const y = (m * ppc / 10).toFixed(1); d += `M${f - 5} ${y}h-${m % 10 ? m % 5 ? 7 : 12 : 20}`; if (m % 10 === 0) t += `<text x="${f - 29}" y="${+y + 5}" text-anchor="end">${TOP - m / 10}</text>`; }
  $('frame').style.cssText = `width:${f}px;height:${tall}px`;
  $('frame').innerHTML = `<svg width="${f - 5}" height="${tall}"><path d="${d}" stroke="#14302c" stroke-width="1"/>${t}</svg>` + NOTES.filter(([m]) => !mark || Math.abs(cmAt(m) - mark.h) * ppc > 24).map(([m, s]) => `<span class="note" style="top:${(TOP - cmAt(m)) * ppc}px">${s}</span>`).join('') +
    lines.filter(l => ![...NOTES.map(([m]) => cmAt(m)), mark?.h].some(c => Math.abs(c - l.h) * ppc < 24)).map(l => `<span class="line" style="top:${(TOP - l.h) * ppc}px">${l.s}</span>`).join('') +
    says().map(a => `<span class="ai" style="left:${f - 5}px;top:${(TOP - cmAt(a.month)) * ppc}px">AI 답 ${a.n}개<br>${a.text} ${size}</span>`).join('') + ask(f, g) +
    (mark ? `<span class="mark" id="mark" style="top:${(TOP - mark.h) * ppc}px">${+mark.at.slice(5, 7)}/${+mark.at.slice(8)} 키</span>` : '');
  $('tags').innerHTML = (gift === 'cloth' ? `<div class="zone" style="left:${f - 7}px;top:${(TOP - g.to) * ppc}px;height:${(g.to - g.from) * ppc}px"></div>` : '') + (got() && grow1() ? `<div class="gap" style="left:${f - 7}px;top:${(TOP - base - grow1()) * ppc}px;height:${grow1() * ppc}px"></div>` : '') +
    `<div class="tag" id="tag" style="left:${f - 5}px;top:${(TOP - g.at) * ppc}px"><i></i><b><svg viewBox="0 0 48 48">${g.ico}</svg><span>${g.name}<span>${g.tag}</span></span></b></div>`;
  const kw = kidW(); $('kid').style.width = kw + 'px'; $('kid').style.left = f + mid() - kw / 2 + 'px'; $('grew').style.left = f + mid() - kw / 2 - 40 + 'px';
  const side = W - f - mid() - kw * .74, roomy = side > 300 && Math.min(side - 64, innerHeight * .56) * .75 + 262 < H; /* 큰 창문과 옷걸이가 다 들어갈 때만 */ $('book').style.right = (roomy ? side : 0) + 'px'; $('room').classList.toggle('roomy', roomy); $('room').style.setProperty('--side', side + 'px'); rail(roomy);
  S.style.setProperty('--post', f - 5 + 'px'); S.style.setProperty('--cm', ppc + 'px');
  $('quote').style.cssText = `left:${f + 9}px;width:${mid() - kw * .56 - 9}px`; $('book').style.left = f - 5 + 'px';  was = undefined; draw();
  const b = $('fitbtn'); b.style.left = $('paperbtn').style.left = f + 8 + 'px';
  b.style.visibility = [$('tag').querySelector('b'), $('quote')].some(e => getComputedStyle(e).visibility !== 'hidden' && over(b, e)) ? 'hidden' : ''; // 이름표나 벽 글씨를 덮으면 뺀다. 아래 글에도 같은 단추가 있다
}
const over = (x, y) => { const a = x.getBoundingClientRect(), b = y.getBoundingClientRect(); return !!a.width && !!b.width && !!b.height && a.top < b.bottom && a.bottom > b.top && a.left < b.right && a.right > b.left; };
function draw() {
  $('world').style.transform = $('tags').style.transform = `translateY(${rest() - (TOP - cam) * ppc}px)`;
  const y = Y(h), d = now(), s = seasonOf(d), g = GIFT[gift](), st = state(g);
  $('kid').style.transform = `translateY(${y}px)`; $('book').style.transform = `translateY(${y - BOOK}px)`;
  const ty = Y(g.at), low = ty > y - BOOK - 24 && ty < y + 26 || st === 'fit' && (gift !== 'jump' && ty < 28 || gift === 'cloth' && ty > y && ty > H - 96); $('tag').style.transform = `translateY(calc(-50% + ${low ? y + (H - y < 100 ? 22 : 28) - ty : 0}px))`; $('tag').classList.toggle('low', low || ty > y || ty < 124 && fw() + 280 > W); // 얼굴이나 창문을 가리지 않게 작게 적는다
  if ($('mark')) { const under = moved ? 0 : Math.max(0, Y(mark.h) + 26 - H); $('mark').style.transform = `translateY(${-under}px)`; $('mark').classList.toggle('under', under > 0); } // 화면 아래로 벗어나면 맨 아래에 적어 둔다
  $('num').firstChild.data = h.toFixed(1);
  // 처음 키에서 여기까지 자란 길이를 벽에 연필로 잰다. 눈금 한 칸이 진짜 1cm. 글씨는 이름표와 겹치면 그 아래로 내린다
  const up = +h.toFixed(1) - base, fit1 = plan ? grow1() : 0, G = $('grew'); G.hidden = !moved || up < .1 || gift === 'cloth' && st !== 'fit'; G.style.height = up * ppc + 'px'; G.style.transform = `translateY(${y}px)`;
  G.querySelector('b').textContent = (fit1 && Math.abs(up - fit1) < .11 ? fit1 : up).toFixed(1) + 'cm'; G.firstElementChild.style.top = Math.max(10, low ? 54 : 0, !low && ty > y && ty < y + 84 ? ty - y + 30 : 0) + 'px';
  S.setAttribute('aria-valuenow', h.toFixed(1)); S.setAttribute('aria-valuetext', `${h.toFixed(1)}센티미터, ${ym(d)}, ${s}`);
  if (sky !== s) { sky = s; $('sky').innerHTML = SKY[s]; } $('when').textContent = moved ? ym(d) : '위로 밀어요';
  face($('head'), h, moved || gift === 'cloth' && st === 'fit');
  look(g, st, s);
  // 벽 글씨는 이름표를 비켜서 적는다. 아래로 잘리면 이름표를 빼고 올려 적고, 그래도 잘리면 글씨를 뺀다
  const q = $('quote'), below = low || ty > y && ty < y + 130 ? Math.max(ty, y + 28) + 24 : y + 12, cut = v => v + q.offsetHeight > H - 4, alone = !!oops && !!q.firstChild && low && cut(below), qy = alone ? y + 12 : below;
  $('tag').style.visibility = alone && !cut(qy) ? 'hidden' : ''; q.style.visibility = cut(qy) ? 'hidden' : ''; q.style.transform = `translateY(${qy}px)`;
  if (was !== st) { $('tag').classList.toggle('lit', st === (gift === 'jump' ? 'after' : 'fit')); if (was && moved) { navigator.vibrate?.(30); if (gift === 'jump' && st === 'after') fall(g); } was = st; }
  say(d, s, g, st);
}
// 키에 맞는 머리카락과, 뜬 눈이나 감은 눈
function face(g, cm, awake) { const on = { h1x: cm < 58, h2x: cm >= 58 && cm < 76, h3x: cm >= 76, open: awake, shut: !awake }; for (const i in on) g.querySelector('#' + i).style.display = on[i] ? '' : 'none'; }
// 처음 화면에서 옷이 아직 크다고 벽에 적을지. 적을 자리가 없으면 적지 않는다
const loose = (mood, far) => mood === 'big' && !moved && far > 1 && H - rest() > 150;
// 옷을 입힌다. 옷은 고른 사이즈 그대로라서, 아기가 자랄수록 옷 밖으로 나온다
let worn, oops = null;
function look(g, st, s) {
  const cloth = gift === 'cloth', far = cloth && st === 'before' ? g.from - h : 0, off = cloth && st === 'fit' ? feels(wear, s) : 0;
  const mood = !cloth ? 'plain' : st === 'before' ? 'big' : st === 'after' ? 'small' : off > 0 ? 'cold' : off < 0 ? 'hot' : plan.run.days < ENOUGH ? 'meh' : 'good', big = Math.round(Math.min(1, far / 25) ** .45 * 100) / 100, key = [gift, wear, size, mood, big, s, moved].join();
  if (worn === key) return; worn = key;
  const d = dress(cloth ? { wear, size, mood, big } : {});
  $('head').setAttribute('transform', d.head); $('back').innerHTML = d.back; $('front').innerHTML = d.front; $('face').innerHTML = d.face; $('mouth').setAttribute('d', d.mouth);
  S.classList.toggle('grown', cloth && st === 'fit'); S.classList.toggle('cold', mood === 'cold'); S.classList.toggle('hot', mood === 'hot'); S.classList.toggle('snowy', mood === 'cold' && s === '겨울');
  const q = AI?.quotes?.oops; oops = q && mood === 'cold' && q.size === size && q.wear === wear && q.season === s ? q : null; $('quote').innerHTML = oops && (moved || H - rest() > 210) ? `“${q.text}”<span>${q.ai} 답이 조심하라던 일, ${week(q.week)}</span>` : loose(mood, far) ? `옷이 아직<br>${far > 8 ? '너무' : '조금'} 커요<svg viewBox="0 0 62 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M4 3Q8 32 48 34M38 25L49 34L38 42"/></svg>` : '';
}
// 넓은 화면의 옷걸이: 사이즈마다 이 아기가 제철에 한 달 이상 입는 옷 가운데 가장 먼저 입는 것을 건다. 없으면 빈 옷걸이만 건다. 누르면 그 옷을 고른다
function rail(on) {
  $('rail').hidden = !on; if (!on) return;
  $('rail').innerHTML = '<p>이 아기가 제철에 입는 옷</p>' + SIZES.map(z => { const w = wears(birth, z, age).split(', ')[0], own = WEAR[w] && w, d = own && dayAt(birth, run(birth, z, own, age).month), no = fits(z).b <= age ? '작아요' : '한 달도<br>못 입어요';
    return `<button data-z="${z}" data-w="${own}"${own ? '' : ' disabled'} aria-pressed="${gift === 'cloth' && z === size && own === wear}" aria-label="${z} ${own ? `${own}, ${ym(d)}부터` : no.replace('<br>', ' ')}"><svg viewBox="0 -9 48 53" style="width:${z / .9}%"><path d="M24 6V0C24 -4 29 -4 28 -7${own ? '' : 'M24 6L42 17H6Z'}" fill="none" stroke="#14302c" stroke-width="1.6"/>${ICO[own] || ''}</svg><b>${z}</b><span>${own ? `${d.getFullYear()}년<br>${d.getMonth() + 1}월부터` : no}</span></button>`; }).join('');
}
$('rail').onclick = e => { const b = e.target.closest('button'); if (!b) return; gift = 'cloth'; size = +b.dataset.z; wear = b.dataset.w; save(); hello = ''; again(); options(); $('rail').querySelector(`[data-z="${size}"]`)?.focus(); };
let quiet, lines = []; // lines: 밀고 놓을 때마다 문틀에 긋는 연필 줄
function leave() { if (!lines.length) lines.push({ h: base, s: on ? on.name : '오늘' }); lines = [...lines.filter(l => Math.abs(l.h - h) * ppc > 22), { h, s: `${now().getMonth() + 1}월` }]; build(); }
function say(d, s, g, st) {
  let m, go = '맞는 날까지 키우기'; const x = c => Math.max(.1, Math.abs(c - h)).toFixed(1), mo = monthAt(h), note = '선물 쪽지 쓰기';
  if (g.late) { m = gift === 'mini' ? '베이비뵨 미니는 11kg까지예요. 돌이 지났다면 몸무게부터 물어보세요' : '이 아기에게 점퍼루는 늦었어요. 키 81cm 미만까지만 써요'; go = '아기 옷 고르기'; }
  else if (gift === 'cloth') {
    const r = plan.run, ok = r.days >= ENOUGH, match = WEAR[wear].includes(s), by = AI?.cloth.named[size], but = `${by > 1 ? `AI가 권한 ${size}${size % 10 ? '가' : '이'}` : `${size} 사이즈가`} 맞는\u00a0날, ${wear === '여름옷' && s === '겨울' ? '한겨울에 반팔이에요' : `${s}인데 ${wear}이에요`}`, ai = says().find(a => mo >= a.month - .1 && mo < a.month + 4 && g.from - h > 2);
    m = !moved && st === 'before' ? got() && ok ? `선물 받은 ${size} ${wear}, ${ym(dayAt(birth, r.month)).replace(' ', '\u00a0')}에 꺼내면 딱 맞아요` : !me && BRAND ? `${BRAND} ${size} ${wear}, 이\u00a0아기는 언제 입을까요?` : !me && by ? `AI 답 ${by}개가 권한 ${size}, ${wear}을 선물하면 언제\u00a0입을까요?` : `${on ? on.name + '에 ' : ''}${me ? me.n : '친구 아기'}에게 ${size} ${wear}을 선물하면, 언제 입을까요?`
      : st === 'before' ? (ai ? `AI 답 ${ai.n}개는 이쯤${ai.month ? '부터' : ''} ${size}${size % 10 ? '라고' : '이라고'} 해요. 아직 ${x(g.from)}cm 큰 옷이에요` : `${size} 사이즈까지 ${x(g.from)}cm 더 자라야 해요`)
      : st === 'after' ? `이제 ${size} 사이즈는 작아요`
      : ok ? (match ? `딱 맞고 창밖도 ${s}, ${size} ${wear} 입을 때예요` : but)
      : match ? `창밖은 ${s}인데 ${size} 사이즈는 ${r.days}일만 맞아요` : but;
    if (ok) go = mo < r.month - .1 ? (st === 'before' ? go : `${seasonOf(dayAt(birth, r.month))}까지 키우기`) : got() ? KEEP() : `${size} ${wear} 고르기`;
    else if (st !== 'before') go = plan.pick ? `${wear}은 ${plan.pick}${to(plan.pick)} 바꾸기` : `100 ${wear} 찾기`; // 또래보다 커서 90도 작아지는 아기
  } else if (gift === 'mini') {
    m = !moved && got() ? '선물 받은 베이비뵨 미니, 키 53cm부터 쓸 수 있어요' : !moved && st === 'before' ? `${AI ? `AI 답 ${AI.mini.hit}개가 꼽은 ` : ''}신생아 아기띠, 첫날부터 쓸 수 있을까요?` : st === 'before' ? `베이비뵨 미니까지 ${x(53)}cm 더 자라야 해요` : `${base < 53 ? '첫날은 아직, 키 53cm부터예요' : '키 53cm를 넘었어요'}. 몸무게가 3.2~11kg인지도 보세요`;
    if (st === 'fit') go = got() ? KEEP() : note;
  } else if (gift === 'duplo') {
    m = !moved && got() ? '선물 받은 듀플로, 18개월부터 쓸 수 있어요' : !moved && st === 'before' ? AI ? `돌 아기 블록을 물으니 AI 답 ${AI.duplo.hit}개에 듀플로가 나와요. 돌에 바로 쓸까요?` : '돌 선물로 듀플로, 돌에 바로 쓸까요?' : st === 'fit' ? '18개월, 레고가 말하는 듀플로 시작 나이예요' : mo >= 12 ? '돌이 지났지만 듀플로는 18개월부터예요' : `듀플로는 18개월부터, 지금은 ${mo < 1 ? '갓 태어났어요' : Math.floor(mo) + '개월이에요'}`;
    if (st === 'fit') go = got() ? KEEP() : note;
  } else {
    m = !moved && got() ? '선물 받은 점퍼루, 목을 가눈 뒤부터 키 81cm 전까지 타요' : !moved ? `${AI ? `AI 답 ${AI.jump.hit}개에 나온 ` : ''}점퍼루, 목을 가눈 뒤 언제까지 쓸까요?` : st === 'after' ? '점퍼루는 여기서 졸업이에요. 키 81cm 미만까지만 써요' : `점퍼루 졸업까지 ${x(81)}cm, 걷기 시작하면 그 전에도 끝이에요`;
    go = st === 'after' ? got() ? '아기 수첩에 적기' : note : '졸업까지 키우기';
  }
  if (!moved && hello) m = hello;
  if (skip) go = '건너뛰기';
  if (busy) { clearTimeout(quiet); $('paperbtn').hidden = true; $('go').textContent = go; return; } // 자라는 동안에는 글을 바꾸지 않는다. 멈춘 뒤에 읽게 한다
  if (first && !given) return; // 답을 읽는 동안에는 첫 HTML 에 적힌 글을 그대로 둔다
  if ($('msg').textContent !== m) $('msg').textContent = m;
  const tiny = gift === 'cloth' && st === 'fit' && says().find(a => !a.month);
  const next = me && nextGift(birth, today()), r = me?.s === size && me.w === wear && plan?.run, wait = r && r.days >= ENOUGH && Math.max(0, Math.round((dayAt(birth, r.month) - today()) / 864e5));
  if (!given) { const own = moved && gift === 'cloth' && st === 'fit'; $('whose').textContent = own ? '아기 생일은?' : '예시 생일'; $('whose').classList.toggle('hey', own); }
  const other = wear === '여름옷' ? '겨울옷' : '여름옷', season = w => w.replace('옷', ''); // 이 옷은 맞아도 같은 사이즈의 다른 철 옷은 어긋나는지
  $('sub').textContent = (moved || !me && !got()) && plan?.miss && st === 'fit' ? `생일 ${count(plan.miss)}일(${plan.miss.map(d => `${d.getMonth() + 1}/${d.getDate()}`).join('~')})\u2060은 ${season(wear)}에 한 달도 못 입어요.`
    : moved && tiny && !got() ? `AI 답 ${tiny.n}개는 신생아 옷이라는데, 생후 ${Math.round(mo)}개월에 맞아요.`
    : moved && plan && !got() && st === 'fit' && plan.run.days >= ENOUGH && WEAR[wear].includes(s) && run(birth, size, other, age).days < ENOUGH ? `같은 ${size}${size % 10 ? '라도' : '이라도'} ${other}은 ${season(other)}에 한 달도 못 입어요.`
    : moved ? `${ym(d)}, ${mo < .5 ? '갓 태어난 때예요' : '생후 ' + Math.round(mo) + '개월쯤이에요'}.`
    : on ? `${on.name}은 ${md(on.date)}, 그날 키 ${h.toFixed(1)}cm쯤에서 시작해요.`
    : wait > 0 ? `${size} ${wear}은 ${wait}일 뒤부터${next ? `, ${next.name}은 ${until(next.date, today())}` : ' 맞아요'}.`
    : wait === 0 ? `골라 둔 ${size} ${wear}, 지금 입을 때예요.${next ? ` ${next.name}은 ${until(next.date, today())}.` : ''}`
    : got() && grow1() ? `앞으로 ${grow1().toFixed(1)}cm 남았어요. 빨간 책을 위로 밀어 보세요.`
    : next ? `다음 선물은 ${next.name}, ${md(next.date)}이에요. ${until(next.date, today())}.`
    : given ? (age ? `지금 ${GROW.k === 1 ? '보통 ' : ''}키 ${h.toFixed(1)}cm에서 시작해요.` : '태어난 날의 키 50cm에서 시작해요.') : gift === 'cloth' ? `키 ${size}cm${st === 'before' ? '용이라 커요' : ' 아기 옷이에요'}. ${ppc === 44 ? '1cm' : '진짜 1cm를'} 밀면 1cm 자라요.` : `${WHAT[gift]} 1cm 밀면 1cm 자라요.`;
  $('paperbtn').hidden = !moved || !!skip || gift !== 'cloth' || st !== 'fit' || plan.run.days < ENOUGH || !WEAR[wear].includes(s) || grow1() < .5; // 딱 맞는 때에는 자란 길이를 종이로 뽑게 한다
  tidy(); if ($('go').textContent !== go) $('go').textContent = go;
  clearTimeout(quiet); quiet = setTimeout(() => { $('said').textContent = `${m} ${$('sub').textContent}`; }, 700); // 읽어 주는 말은 움직임이 멈춘 뒤에 한 번만
}
// 종이 단추가 이름표를 덮으면 단추를 빼고, 자란 길이를 덮거나 길이가 아래로 잘리면 길이를 뺀다
function tidy() { const b = $('paperbtn'), G = $('grew').firstElementChild; if (over(b, $('tag').querySelector('b'))) b.hidden = true; G.classList.toggle('beneath', over(b, G) || G.getBoundingClientRect().bottom > S.getBoundingClientRect().bottom); }
function fall(g) { const e = document.createElement('div'); e.className = 'fall'; e.style.cssText = `left:${fw() + 4}px;top:${Y(g.at) + 24}px`; e.innerHTML = `<svg viewBox="0 0 48 48">${g.ico}</svg>`; e.onanimationend = () => e.remove(); S.append(e); }
const set = v => { h = Math.min(Math.max(HI, base), Math.max(Math.min(LO, base), Math.round(v * 100) / 100)); if (Y(h) < BOOK + 14) cam = h - (rest() - BOOK - 14) / ppc; draw(); };
const start = () => { moved = true; first = false; hello = ''; S.classList.remove('idle'); };
const stop = () => { cancelAnimationFrame(raf); clearTimeout(hold); clearTimeout(tour); skip = null; busy = false; };
function settle() { cancelAnimationFrame(raf); if (R.matches) { cam = h; draw(); return; } const a = cam, t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 380); cam = a + (h - a) * (1 - (1 - k) ** 3); draw(); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
// to 까지 자란다. AI가 말한 때(to)에서 잠깐 멈췄다가 end 까지 더 자라고, 도중에 단추를 누르면 바로 end 로 간다
function grow(to, end = to) {
  stop(); start(); const done = () => { stop(); h = cam = end; leave(); }; if (R.matches) return done();
  skip = done; if (to < h) { $('msg').textContent = `${size} 사이즈가 맞는 때로 돌아가요`; $('sub').textContent = `${size}${size % 10 ? '는' : '은'} 더 어릴 때 입는 옷이에요.`; }
  const a = h, t0 = performance.now(), T = Math.min(3200, 500 + Math.abs(to - a) * 95);
  const f = t => { const k = Math.min(1, (t - t0) / T); if (k === 1 && to === end) return done(); busy = k < 1; h = cam = a + (to - a) * (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); draw(); if (k < 1) raf = requestAnimationFrame(f); else hold = setTimeout(() => grow(end), 2200); };
  raf = requestAnimationFrame(f); }
// 첫 쪽을 처음 열면 물음을 읽을 틈을 준 뒤 저절로 맞는 날까지 자란다. 손을 대거나 무엇이든 고르면 멈춘다
let tour;
function show1() { if (R.matches || ROOT || given || chosen || me || moved || p || document.hidden || gift !== 'cloth' || document.querySelector('dialog[open]')) return; const end = plan.run.days >= ENOUGH ? grown(plan.run.month) : GIFT.cloth().from; if (scrollY < H / 2) { grow(end); S.classList.add('auto'); } }
let p = null;
S.addEventListener('pointerdown', e => { if (p) return; stop(); S.classList.remove('auto'); S.setPointerCapture(e.pointerId); p = { id: e.pointerId, y: e.clientY, h }; S.classList.add('hold'); });
S.addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id || !moved && Math.abs(e.clientY - p.y) < 3) return; start(); const cm = Math.floor(h); set(p.h + (p.y - e.clientY) / ppc); if (Math.floor(h) !== cm) navigator.vibrate?.(8); }); // 1cm 지날 때마다 톡
for (const n of ['pointerup', 'pointercancel']) S.addEventListener(n, e => { if (!p || e.pointerId !== p.id) return; p = null; S.classList.remove('hold'); if (moved) { leave(); if (!R.matches) $('kid').firstElementChild.animate([{ transform: 'scale(1.05,.94)' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); } settle(); });
S.addEventListener('keydown', e => { const d = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1, PageUp: 1, PageDown: -1 }[e.key]; if (!d || e.target !== S) return; e.preventDefault(); stop(); start(); set(h + d); cam = h; draw(); });
function table() { if (!$('rows')) return; $('rows').innerHTML = rows(birth, age); $('cap').textContent = `${birth.getFullYear()}년 ${birth.getMonth() + 1}월 ${birth.getDate()}일${birth > today() ? '이 예정일인' : '에 태어난'} 아기${GROW.k === 1 ? '' : ', 넣은 키에 맞춤'}`; }
const seat = () => { const low = mark && (base - mark.h) * ppc - (H - rest() - 34); return low > 0 ? base - Math.min(low, Math.max(0, rest() - 160)) / ppc : base; };
const day1 = () => !given && gift === 'mini'; // ‘첫날부터 쓸 수 있을까요?’를 묻는 아기띠는 예시 아기를 첫날부터 보여 준다
function born() { stop(); lines = []; age = day1() ? 0 : ageAt(birth, day()); h = base = Math.round(cmAt(age) * 10) / 10; cam = seat(); moved = false; S.classList.add('idle'); $('tallbox').hidden = !given || !!on || age < 1; $('who').classList.toggle('two', !$('tallbox').hidden); $('tall').placeholder = h.toFixed(1); $('birth').value = iso(birth); $('whose').textContent = given ? '태어난 날' : '예시 생일'; $('birth').setAttribute('aria-label', given ? '태어난 날' : '태어난 날, 지금은 예시');
  $('bookbtn').textContent = me ? me.n : '아기 수첩'; $('bookbtn').setAttribute('aria-label', me ? `아기 수첩, 지금은 ${me.n}` : '아기 수첩'); pin(); table(); }
// 지난번 키에서 오늘 키까지 자라는 모습을 보여 준다
function greet() { if (!hello || !mark || R.matches) return; const to = h, a = mark.h, t0 = performance.now() + 500, f = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1600)); h = a + (to - a) * (1 - (1 - k) ** 3); cam = Math.min(h, seat()); draw(); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
// 글 속 달력 띠에 이 아기 생일을 꽂는다
function pin() { const d = (new Date(2026, birth.getMonth(), birth.getDate()) - new Date(2026, 0, 1)) / 864e5 / 3.65; for (const e of document.querySelectorAll('.pin')) { e.style.cssText = `left:${d}%;--d:${d}%`; e.hidden = false; } }
const again = () => { moved = false; S.classList.add('idle'); }; // 오늘 키에서 다시 시작한다
function options() { if (!given && day1() !== !age) born(); stop(); first = false; if (!moved) { h = base; cam = seat(); } show(); }
function show() {
  for (const b of $('gifts').children) b.setAttribute('aria-pressed', b.dataset.g === gift);
  $('size').hidden = $('wear').hidden = gift !== 'cloth'; $('fact').hidden = gift === 'cloth';
  $('fact').textContent = { mini: '키 53cm, 몸무게 3.2~11kg', duplo: '18개월부터', jump: '목 가눈 뒤부터 81cm, 11.3kg 전까지' }[gift] || '';
  const q = AI?.[gift]; $('src').innerHTML = q ? `출처: GenRank.com<br>답 ${q.total}개, ${+AI.last.slice(5, 7)}/${+AI.last.slice(8)} 주` : broken ? SAY.none : SAY.loading;
  if (q) $('src').href = 'https://www.genrank.com/ko-kr/q/' + q.slug; else $('src').href = 'https://www.genrank.com/ko-kr';
  if (q) $('src').setAttribute('aria-label', `출처: GenRank.com, 답 ${q.total}개, ${week(AI.last)}. 질문 ‘${q.ask}’ 보기`); else $('src').removeAttribute('aria-label');
  $('size').value = size; $('wear').value = wear; $('g0').innerHTML = ICO[wear]; build();
}
$('birth').onchange = e => { if (+e.target.value.slice(0, 4) < 1000) return; // 자판으로 연도를 치는 중
  let b = date(e.target.value), d = new Date(e.target.value + 'T00:00'); if (b) notice(...calm); else if (d < today()) { b = lately(d); notice(SAY.mine(b)); } else { e.target.value = iso(birth); return notice(SAY.toofar); } // 두 돌이 넘은 생일은 월과 일만 쓴다. 내 생일도 넣어 볼 수 있다
  birth = b; given = true; me = mark = on = null; hello = ''; GROW.k = 1; $('tall').value = ''; born(); build(); };
$('whose').onclick = () => { try { $('birth').showPicker(); } catch { $('birth').focus(); } }; $('egbtn').onclick = () => { $('buy').close(); $('whose').onclick(); };
$('birth').onblur = e => { if (!date(e.target.value)) e.target.value = iso(birth); };
$('tall').onchange = e => { const v = +e.target.value, k = v / (cmAt(age) / GROW.k); if (v && !(k > .85 && k < 1.15)) { e.target.value = ''; return notice(SAY.oddtall); }
  notice(...calm); GROW.k = v ? k : 1; hello = ''; born(); if (me) { keep({ ...me, k: GROW.k, h, at: iso(today()) }); mark = marks[me.n + me.b] = { h, at: iso(today()) }; cam = h; } build(); };
for (const b of $('gifts').children) { b.querySelector('svg').innerHTML = ICO[b.dataset.g] || ICO[wear]; b.onclick = () => { gift = b.dataset.g; hello = ''; again(); options(); }; }
$('size').onchange = e => { size = +e.target.value; save(); hello = ''; if (state(GIFT.cloth()) === 'after') again(); options(); }; $('wear').onchange = e => { wear = e.target.value; save(); hello = ''; options(); };
const grown = m => cmAt(m) + .001;
$('go').onclick = () => { if (skip) return skip(); const g = GIFT[gift](), st = state(g), mo = monthAt(h);
  if (g.late) { gift = 'cloth'; moved = false; options(); return; }
  if (gift === 'cloth') {
    const ok = plan.run.days >= ENOUGH, end = ok ? grown(plan.run.month) : g.from;
    if (ok ? mo < plan.run.month - .1 : st === 'before') {
      const stopAt = says().map(a => grown(a.month)).find(c => c > h && g.from - c > 2); // AI가 말한 때에 잠깐 멈춘다
      return grow(stopAt || end, end);
    }
    if (!ok && !plan.pick) return buy(true);
    if (!ok) { size = plan.pick; save(); options(); return grow(grown(plan.run.month)); }
  } else if (gift === 'jump' ? st === 'fit' : st === 'before') return grow(gift === 'jump' ? g.to : g.from);
  if (got()) { if (gift === 'jump' || !(open() > age + .1)) return $('bookbtn').onclick(); $('cal2').onclick(); const d = dayAt(birth, open()); return notice(`${d.getFullYear()}년 ${md(d)} 알림을 만들었어요. 안 뜨면 사파리나 크롬에서 다시 눌러 주세요.`); }
  gift === 'cloth' ? buy() : note(); };
function note() { const { name, find } = GIFT[gift](); $('findone').hidden = !find; if (find) { $('findone').href = search(find); $('findone').textContent = `네이버에서 ${name} 찾기`; }
  $('text').value = letter(); $('copied').textContent = ''; const cm = gift === 'cloth' ? grow1() : 0; $('stripbtn').hidden = cm < .5; $('stripbtn').textContent = `선물에 넣을 ${cm.toFixed(1)}cm 종이 자 보기`; $('stripmsg').textContent = ''; $('tobook').hidden = !!me; $('nsay').textContent = given || me ? '마음대로 고쳐 쓰세요.' : `예시 아기(${md(birth)}생)로 쓴 쪽지예요. 태어난 날을 넣으면 그 아기에게 맞춰요.`; $('note').showModal(); }
// 살 옷 고르기. 많이 꼽힌 곳을 보여 주고, 사이즈를 넣은 검색으로 잇는다
let big = false;
function buy(more = false) { big = more; const z = more ? 100 : size, shops = AI?.brands.slice(0, 6).sort((a, b) => (b.name === BRAND) - (a.name === BRAND)); if (!more) save();
  $('bt').innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${ICO[wear]}</svg>${z} ${wear} 고르기`; $('fitline').textContent = more ? SAY.bigger(wear) : `상품 사이즈표에서 키 ${z - 2.5}~${z + 2.5}cm인지 보고 고르세요. 넉넉하게 입히는 집이면 ${z + 5}도 함께 보세요.`; $('tonote').hidden = more;
  $('eg').hidden = given; $('eg').firstElementChild.textContent = `${md(birth)}에 태어난 예시 아기에게 맞는 사이즈예요.`;
  $('shops').innerHTML = AI ? shops.map(b => `<li><b>${b.name}</b><a target="_blank" rel="noopener" href="https://www.genrank.com/ko-kr/e/${encodeURIComponent(b.slug)}">GenRank 답 ${b.hit}개</a><a class="find" target="_blank" rel="noopener" href="${shop(z, wear, b.name)}" aria-label="${b.name} ${z} ${wear} 찾기">찾기</a></li>`).join('') : '';
  const tall = shops?.filter(b => BY_HEIGHT.includes(b.name)).map(b => b.name).join(', ');
  $('shopnote').innerHTML = AI ? `<a target="_blank" rel="noopener" href="https://www.genrank.com/ko-kr/q/${AI.cloth.slug}">GenRank 질문</a>의 답 ${AI.cloth.total}개(${week(AI.last)}까지)에서 많이 나온 여섯 곳이에요. 품질이나 판매 순위가 아니에요.${tall ? ` 키를 사이즈로 쓰는 곳(2014년 조사): ${tall}.` : ''}` : broken ? SAY.noshop : SAY.shopwait;
  $('findall').href = shop(z, wear); if (!$('buy').open) $('buy').showModal();
}
$('tonote').onclick = () => { $('buy').close(); note(); };
// 선물을 꺼낼 날(생후 개월)
const real = () => ageAt(birth, day()), open = () => Math.max(real(), gift === 'cloth' ? plan.run.month : { mini: monthAt(53), duplo: 18, jump: 4 }[gift]);
function letter() {
  const m = open(), at = ym(dayAt(birth, m)), left = cmAt(m) - Math.max(base, day1() ? cmAt(real()) : 0), soon = left > .4, hi = on ? `${on.name} 축하해!` : birth > today() ? '곧 만나자!' : age < 3 ? '세상에 온 걸 축하해!' : '벌써 이만큼 컸구나!';
  if (gift === 'cloth') return `${hi}\n\n이 ${wear}은 ${size} 사이즈야. ` + (soon ? `${at}에 꺼내 입으면 딱 맞을 거야.\n\n앞으로 ${left.toFixed(1)}cm만 더 자라렴!` : '지금 네 키에 딱 맞을 거야.\n\n입고 신나게 놀자!');
  if (gift === 'mini') return `${hi}\n\n이 아기띠는 키 53cm, 몸무게 3.2kg부터 쓸 수 있대. ` + (soon ? `${at}쯤이면 폭 안겨 있겠지?\n\n조금만 더 자라렴!` : '이제 폭 안겨서 같이 나가자!');
  if (gift === 'duplo') return `${hi}\n\n이 블록은 18개월부터 쓰는 거래. ` + (soon ? `${at}에 꺼내서 같이 쌓자.\n\n그때까지 쑥쑥 자라렴!` : '이제 같이 쌓을 수 있겠다!');
  return `${hi}\n\n점퍼루는 스스로 목을 가눈 뒤부터 타는 거래. 걷기 시작하거나 키가 81cm가 되면 졸업이야. 키로는 ${ym(dayAt(birth, monthAt(81)))}쯤이래.\n\n신나게 뛰렴!`;
}
// 이 옷을 꺼낼 때까지 자랄 길이를 종이 자로 뽑는다
$('stripbtn').onclick = () => {
  const d = dress({ wear, mood: 'good' }), g = $('head').cloneNode(true); face(g, base + grow1(), true); g.querySelector('#mouth').setAttribute('d', d.mouth); g.querySelector('#face').innerHTML = ''; // 꺼내 입는 날의 웃는 얼굴
  $('paper').innerHTML = strip({ from: base, grow: grow1(), fit: size - 2.5, size, wear, start: birth > day() ? '태어나는 날' : md(day()), when: ym(dayAt(birth, plan.run.month)), season: seasonOf(dayAt(birth, plan.run.month)), face: g.innerHTML + d.front, text: safe($('text').value) });
  document.documentElement.classList.add('strip');
  $('ssay').textContent = `여기서는 줄여서 보여 줘요. 종이로 뽑으면 자의 ${grow1().toFixed(1)}cm가 진짜 ${grow1().toFixed(1)}cm예요.`; $('smsg').textContent = SAY.strip;
  $('proof').innerHTML = $('paper').innerHTML; $('sheet').showModal(); fitpaper();
};
const fitpaper = () => { const p = $('proof'), k = Math.min(1, $('fold').clientWidth / p.offsetWidth); if (!k) return; p.style.transform = `scale(${k})`; $('fold').style.height = p.offsetHeight * k + 'px'; };
new ResizeObserver(() => fitpaper()).observe($('fold')); // 창을 연 채 휴대폰을 돌려도 종이가 창 폭에 맞게
$('print').onclick = () => window.print?.();
$('paperbtn').onclick = () => { note(); $('stripbtn').click(); };
if ($('boxbtn')) $('boxbtn').onclick = () => { // 지금 고른 옷이 제철에 안 맞으면 맞는 사이즈로 바꿔서 뽑는다
  gift = 'cloth'; options(); if (plan.run.days < ENOUGH) { if (!plan.pick) return buy(true); size = plan.pick; save(); options(); }
  note(); if ($('stripbtn').hidden) $('stripmsg').textContent = SAY.nostrip; else $('stripbtn').click(); };
$('note').addEventListener('close', () => { if ($('note').open) return; document.documentElement.classList.remove('strip'); $('paper').innerHTML = $('proof').innerHTML = ''; });
const home = () => new URL(ROOT || './', location.href).href, deep = more => home() + '#' + new URLSearchParams({ b: iso(birth), ...more });
const download = (events, name) => { const a = document.createElement('a'); a.download = name + '.ics'; a.href = URL.createObjectURL(new Blob([ics(events)], { type: 'text/calendar' })); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); };
$('cal2').onclick = () => { const d = dayAt(birth, open()), what = gift === 'cloth' ? `${size} 사이즈 ${wear}` : GIFT[gift]().name;
  download([{ id: `${iso(birth)}-${gift}-${size}`, date: d, title: `선물한 ${what} 꺼낼 때`, note: '지금 키를 한 번 물어보세요.', alarm: 'PT9H' }], '선물-꺼내는-날');
  $('copied').textContent = `${d.getFullYear()}년 ${md(d)}로 달력 파일을 만들었어요. 열면 달력에 들어가고, 그날 아침 9시에 알려 줘요. ${SAY.nofile}`; };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('text').value); $('copied').textContent = '복사했어요. 카카오톡에 붙여 넣으세요.'; } catch { $('text').select(); $('copied').textContent = '자동 복사가 막혀 있어요. 글을 길게 눌러 복사하세요.'; } };
const gone = () => deep({ g: gift, s: size, w: wear, ...(GROW.k !== 1 && { k: GROW.k.toFixed(4) }) });
if (navigator.share) $('share').onclick = () => navigator.share({ text: $('text').value, url: gone() }).catch(() => {});
else { $('share').textContent = '링크 복사'; $('share').onclick = async () => { try { await navigator.clipboard.writeText(gone()); $('copied').textContent = '받는 사람이 열 링크를 복사했어요.'; } catch { $('text').value += `\n\n${gone()}`; $('copied').textContent = '자동 복사가 막혀 있어서 쪽지 끝에 링크를 붙였어요.'; } }; }
// 아기 수첩
const safe = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
function diary(say = '') {
  $('babies').innerHTML = shelf.read().map((b, i) => { const d = date(b.b), k = GROW.k; if (!d) return `<li><h3>${safe(b.n)}</h3><p>두 돌이 지나서 여기서는 더 볼 수 없어요.</p><div class="row"><button data-i="${i}" data-do="drop">지우기</button></div></li>`; GROW.k = b.k || 1; const cm = cmAt(ageAt(d, today())), g = nextGift(d, today()), from = g && ageAt(d, g.date), best = g && Object.keys(WEAR).map(w => [w, pick(d, w, from)]).filter(([, z]) => z).map(x => x.join(' ')).join(', '); GROW.k = k;
    return `<li><h3>${safe(b.n)}</h3><p>${d > today() ? `${md(d)}이 예정일이에요.` : `지금 키 ${cm.toFixed(1)}cm쯤이에요.`} ${g ? `${g.name}은 ${md(g.date)}, ${until(g.date, today())}. ${best ? `그날 주면 제철에 맞는 옷은 ${best}${best.endsWith('5') ? '예요' : '이에요'}.` : '그때는 90보다 큰 옷이 맞아요.'}` : ''}</p><div class="row"><button data-i="${i}" data-do="look">${safe(b.n)} 보기</button>${g ? `<button data-i="${i}" data-do="gift">${g.name} 선물 고르기</button><button data-i="${i}" data-do="ring">선물 날 알림</button>` : ''}<button data-i="${i}" data-do="drop">지우기</button></div></li>`; }).join('') || '<li class="none">아직 적은 아기가 없어요. 이름과 태어난 날을 적어 두면 다음 선물 때 바로 이어서 볼 수 있어요.</li>';
  $('dmsg').textContent = say; $('newname').value = ''; $('newbirth').value = given && !me ? iso(birth) : ''; if (!$('diary').open) $('diary').showModal();
}
$('bookbtn').onclick = () => { stop(); draw(); diary(); }; $('tobook').onclick = () => { $('note').close(); diary(); };
$('add').onsubmit = e => { e.preventDefault(); const n = $('newname').value.trim(), b = date($('newbirth').value);
  if (!n) { $('dmsg').textContent = '부를 이름을 적어 주세요.'; return; } if (!b) { $('dmsg').textContent = '두 돌 전 아기와 열 달 안의 예정일까지 적을 수 있어요.'; return; }
  const k = given && iso(b) === iso(birth) ? GROW.k : 1; GROW.k = k; const ok = keep({ n, b: iso(b), k, h: Math.round(cmAt(ageAt(b, today())) * 10) / 10, at: iso(today()), ...(chosen && iso(b) === iso(birth) && { s: size, w: wear }) });
  take(me); born(); show(); diary(ok ? `${n}, 수첩에 적어 뒀어요. 다음에 열면 그새 얼마나 컸을지 보여 드려요.` : SAY.nosave); };
$('babies').onclick = e => { const t = e.target.closest('button'), b = t && shelf.read()[t.dataset.i]; if (!b) return;
  if (t.dataset.do === 'drop') { shelf.write(shelf.read().filter(x => x.n !== b.n || x.b !== b.b)); if (me && me.n === b.n && me.b === b.b) { me = mark = on = null; hello = ''; born(); show(); } diary(`${b.n}, 수첩에서 지웠어요.`); return $('dt').focus(); }
  const d = date(b.b), g = nextGift(d, today());
  if (t.dataset.do === 'ring') { download(giftDays(d).filter(x => x.date >= today()).map(x => ({ id: `${b.b}-${encodeURIComponent(b.n + x.name)}`, date: x.date, title: `${b.n} ${x.name} 선물 고르기`, note: `${md(x.date)}이 ${x.name}이에요. 그날 키에 맞는 사이즈를 보세요.`, url: `${home()}#${new URLSearchParams({ b: b.b, n: b.n, h: b.h, at: b.at, k: b.k || 1, ...(b.s && { s: b.s, w: b.w }) })}`, alarm: '-P6DT15H' })), '아기-선물-날'); $('dmsg').textContent = `달력 파일을 만들었어요. 열면 달력에 들어가고, 선물 날마다 일주일 전 아침 9시에 알려 줘요. ${SAY.nofile}`; return; }
  take(b); if (t.dataset.do === 'gift') { on = g; hello = ''; gift = 'cloth'; mark = null; if (!chosen) size = pick(d, wear, ageAt(d, g.date)) || size; } born(); show(); $('diary').close(); greet(); };
// GenRank 답을 센 숫자를 부른다. 늦으면 늦다고, 못 부르면 못 불렀다고 화면에 띄우고 다시 부르게 한다
let calm = ['']; // 평소에 떠 있을 알림
function notice(text, again) { $('notice').hidden = !text; $('notice').firstElementChild.textContent = text || ''; $('again').hidden = !again; }
async function load() {
  broken = ''; notice(''); const stop = new AbortController(), slow = setTimeout(() => notice(SAY.slow), 4000), late = setTimeout(() => stop.abort(), 20000);
  try {
    const r = await fetch(ROOT + 'data/genrank.json', { signal: stop.signal }); if (!r.ok) throw new Error(r.status);
    const d = await r.json(); if (d.cloth?.total) AI = d; else broken = 'empty';
  } catch { broken = 'error'; }
  clearTimeout(slow); clearTimeout(late); let before; try { before = localStorage['1cm.week']; if (AI) localStorage['1cm.week'] = AI.last; } catch {}
  first = false; calm = [broken ? SAY[broken] : AI.problem ? SAY.late(AI.problem, AI.last) : Date.now() - new Date(AI.last) > 9 * 864e5 ? SAY.old(AI.last) : before && before < AI.last ? SAY.fresh(AI.last, AI.cloth.weekly.at(-1), AI.cloth.new80) : '', !!broken]; notice(...calm);
  show(); if ($('buy').open) buy(big);
}
$('again').onclick = load;
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
const card = () => $('card').style.width = 5.398 * $('ppc').value + 'px';
for (const e of [$('fitbtn'), ...document.querySelectorAll('.fit')]) e.onclick = () => { $('ppc').value = ppc; card(); $('cal').showModal(); }; $('ppc').oninput = card;
$('calok').onclick = () => { ppc = +$('ppc').value; try { localStorage.ppc = ppc; } catch {} $('cal').close(); build(); };
new ResizeObserver(() => { W = S.clientWidth; H = S.clientHeight; if (!moved) cam = Math.min(h, seat()); build(); }).observe(S);
{ const key = link.get('b'), n = (link.get('n') || '').slice(0, 8), old = saved().find(b => b.b === key && (!n || b.n === n));
  // 달력 알림 속 링크에는 이름과 적은 날의 키가 들어 있어서, 휴대폰이 수첩을 지웠어도 이어진다
  const b = !date(key) ? !START && saved()[0] : link.has('s') && !n ? null : old || (n && +link.get('h') > 0 && /^\d{4}-\d\d-\d\d$/.test(link.get('at')) && { n, b: key, k: rate(link.get('k')), h: +link.get('h'), at: link.get('at'), ...(chosen && { s: size, w: wear }) }); if (b) take(b); }
W = S.clientWidth; H = S.clientHeight; born(); show(); greet(); load().then(() => { tour = setTimeout(show1, 2200); });
// 열어 둔 채 날이 바뀌었거나, 같은 창에서 다른 링크로 왔으면 새로 그린다
const opened = iso(today()); document.addEventListener('visibilitychange', () => { if (!document.hidden && iso(today()) !== opened) location.reload(); });
addEventListener('hashchange', () => { if (new URLSearchParams(location.hash.slice(1)).has('b')) location.reload(); });
