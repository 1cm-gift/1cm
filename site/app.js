const $ = i => document.getElementById(i), S = $('stage'), R = matchMedia('(prefers-reduced-motion:reduce)');
const LO = 50, HI = 92.4, TOP = 97, BOT = 38;
const NOTES = [[0, '태어난 날'], [3.3, '백일'], [12, '첫돌'], [24, '두 돌']];
const ICO = {
  여름옷: '<path d="M16 8L6 14L10 23L14 21V41H34V21L38 23L42 14L32 8C30 13 18 13 16 8Z" fill="#2f8fd0"/><path d="M14 27H34M14 33H34" stroke="#fff" stroke-width="2.5"/>',
  봄가을옷: '<path d="M16 7L7 13L4 35H11L14 22V41H34V22L37 35H44L41 13L32 7C30 12 18 12 16 7Z" fill="#e98a3a"/><path d="M24 11V41" stroke="#fff" stroke-width="2.5"/><path d="M20 20h.1M20 27h.1M20 34h.1" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  겨울옷: '<path d="M16 9L6 15L3 36H12L14 25V42H34V25L36 36H45L42 15L32 9Z" fill="#8c3b5e"/><path d="M15 10C15 2 33 2 33 10C33 15 15 15 15 10Z" fill="#f5e6d8"/><path d="M14 22H34M14 29H34M14 36H34" stroke="#5f2440" stroke-width="2.5"/>',
  mini: '<path d="M12 6C8 20 10 30 14 40H34C38 30 40 20 36 6" fill="none" stroke="#e0a800" stroke-width="5"/><path d="M13 17H35V36C35 43 13 43 13 36Z" fill="#6b7f7a"/><path d="M4 33H44" stroke="#e0a800" stroke-width="5"/>',
  duplo: '<path d="M6 24H42V42H6Z" fill="#cf2f1f"/><path d="M10 18H18V24H10ZM30 18H38V24H30Z" fill="#cf2f1f"/><path d="M14 8H34V18H14Z" fill="#2f8fd0"/><path d="M20 3H28V8H20Z" fill="#2f8fd0"/>',
  jump: '<path d="M6 44L14 6H34L42 44" fill="none" stroke="#7d8f8a" stroke-width="4"/><path d="M15 8L18 26M33 8L30 26" stroke="#e0a800" stroke-width="3"/><ellipse cx="24" cy="28" rx="15" ry="6" fill="#ef6a4c"/><path d="M17 30H31L28 40H20Z" fill="#e0a800"/>' };
const DYE = { 여름옷: '#2f8fd0', 봄가을옷: '#e98a3a', 겨울옷: '#8c3b5e' };
const SKY = {
  겨울: '<rect width="112" height="84" fill="#34527a"/><path d="M0 66Q28 54 56 64T112 60V84H0Z" fill="#fff"/><g fill="#fff"><circle cx="16" cy="14" r="3"/><circle cx="38" cy="30" r="2.5"/><circle cx="58" cy="12" r="3"/><circle cx="80" cy="26" r="2.5"/><circle cx="98" cy="10" r="3"/><circle cx="24" cy="46" r="2.5"/><circle cx="68" cy="44" r="3"/><circle cx="96" cy="44" r="2.5"/></g>',
  봄: '<rect width="112" height="84" fill="#bfe4f5"/><path d="M112 20Q70 26 20 60" stroke="#6d4a35" stroke-width="5" fill="none"/><path d="M72 30Q60 16 44 14" stroke="#6d4a35" stroke-width="3" fill="none"/><g fill="#f7a8c0"><circle cx="24" cy="57" r="9"/><circle cx="44" cy="44" r="10"/><circle cx="44" cy="15" r="8"/><circle cx="62" cy="33" r="9"/><circle cx="84" cy="26" r="11"/><circle cx="103" cy="18" r="10"/></g><g fill="#fff"><circle cx="44" cy="44" r="3"/><circle cx="84" cy="26" r="3"/><circle cx="24" cy="57" r="3"/></g>',
  여름: '<rect width="112" height="84" fill="#38a9e0"/><circle cx="84" cy="24" r="14" fill="#ffd348"/><path d="M8 44C8 34 24 32 28 40C36 34 48 40 44 50H12C6 50 6 46 8 44Z" fill="#fff"/><path d="M0 70Q30 56 60 68T112 62V84H0Z" fill="#3f9a4a"/>',
  가을: '<rect width="112" height="84" fill="#f3d9a4"/><path d="M78 84V46" stroke="#6d4a35" stroke-width="7"/><circle cx="78" cy="34" r="25" fill="#d9601f"/><circle cx="60" cy="42" r="14" fill="#e98a3a"/><path d="M0 74H112V84H0Z" fill="#b5762f"/><g fill="#d9601f"><ellipse cx="20" cy="30" rx="5" ry="3"/><ellipse cx="34" cy="54" rx="5" ry="3"/><ellipse cx="14" cy="66" rx="5" ry="3"/></g>' };
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const example = () => { const d = today(); return new Date(d.getFullYear() - (d.getMonth() < 11), 11, 1); };
const date = t => { const [y, m, d] = (t || '').split('-').map(Number), b = new Date(y, m - 1, d), old = (today() - b) / DAY; return old < 24 && old > -10 ? b : null; };
const DAY = MONTH * 864e5, to = n => n % 10 ? '로' : '으로', link = new URLSearchParams(location.hash.slice(1));
let given = !!date(link.get('b')), birth = date(link.get('b')) || (START ? new Date(START) : example()), gift = GIFT0, size = SIZE, wear = '여름옷';
if (SIZES.includes(+link.get('s'))) size = +link.get('s'); if (WEAR[link.get('w')]) wear = link.get('w');
let h = LO, cam = LO, base = LO, moved = false, ppc = guess(), W = 0, H = 0, raf = 0, hold = 0, was, sky, age = 0, plan;
try { ppc = +localStorage.ppc || ppc; } catch {}
function guess() { const u = navigator.userAgent, w = Math.min(screen.width, screen.height); if (/iPhone/.test(u)) return devicePixelRatio > 2 ? 60.3 : 64.2; if (/Android/.test(u) && w < 500) return w / 6.6; return 44; }
const now = () => dayAt(birth, monthAt(h));
const kidW = () => Math.min(190, (W - fw()) * .56, H * .38), rest = () => H - Math.max(kidW() * .9 + 62, Math.min(H * .42, H - 3.6 * ppc)), Y = c => rest() - (c - cam) * ppc, fw = () => Math.max(112, 1.85 * ppc);
// 선물마다: 맞기 시작하는 키 from, 끝나는 키 to, 이미 늦었는지 late
const GIFT = {
  cloth: () => ({ from: size - 2.5, to: size + 2.5, at: size, name: `${size} 사이즈`, tag: `키 ${size - 2.5}~${size + 2.5}cm`, ico: ICO[wear] }),
  mini: () => ({ from: 53, at: 53, name: '베이비뵨 미니', tag: '53cm부터', ico: ICO.mini, late: age >= 12 }),
  duplo: () => ({ from: cmAt(18), at: cmAt(18), name: '레고 듀플로', tag: '18개월부터', ico: ICO.duplo }),
  jump: () => ({ to: 81, at: 81, name: '점퍼루', tag: '81cm 전까지', ico: ICO.jump, late: age >= monthAt(81) }) };
if (GIFT[link.get('g')]) gift = link.get('g');
const state = g => g.from && h < g.from ? 'before' : g.to && h >= g.to ? 'after' : 'fit';
const says = () => gift === 'cloth' ? AI.says[size] : [];
// 처음 보이는 벽에 AI 답을 모아 적는다. 다른 글씨와 겹칠 자리면 적지 않는다
function ask(f, g) {
  if (gift !== 'cloth') return '';
  const a = says(), px = n => 52 + 23.5 * n;
  let line = [`키 ${size}cm 옷은 언제?`, ...(a.length ? a.map(x => `AI ${x.n}개: ${x.text}`) : ['말한 AI 답이 없어요'])];
  if (rest() < px(line.length)) line = a.length > 1 ? [`AI 답 ${a.reduce((t, x) => t + x.n, 0)}개가`, `${a.length}가지로 갈려요`] : line.slice(1); // 낮은 화면
  const lo = base + 46 / ppc + .2, hi = base + px(line.length) / ppc, busy = c => c > lo - .2 && c < hi + .6;
  return rest() < px(line.length) || busy(g.at) || a.some(x => busy(cmAt(x.month))) ? '' : `<span class="ask" style="left:${f + 9}px;top:${(TOP - lo) * ppc}px">${line.join('<br>')}</span>`;
}
function build() {
  plan = gift === 'cloth' ? { run: run(birth, size, wear, age), pick: pick(birth, wear, age) } : null;
  const f = fw(), tall = (TOP - BOT) * ppc, g = GIFT[gift](); let d = '', t = '';
  for (let m = 0; m <= (TOP - BOT) * 10; m++) { const y = (m * ppc / 10).toFixed(1); d += `M${f - 5} ${y}h-${m % 10 ? m % 5 ? 7 : 12 : 20}`; if (m % 10 === 0) t += `<text x="${f - 29}" y="${+y + 5}" text-anchor="end">${TOP - m / 10}</text>`; }
  $('frame').style.cssText = `width:${f}px;height:${tall}px`;
  $('frame').innerHTML = `<svg width="${f - 5}" height="${tall}"><path d="${d}" stroke="#14302c" stroke-width="1"/>${t}</svg>` + NOTES.map(([m, s]) => `<span class="note" style="top:${(TOP - cmAt(m)) * ppc}px">${s}</span>`).join('') +
    says().map(a => `<span class="ai" style="left:${f - 5}px;top:${(TOP - cmAt(a.month)) * ppc}px">AI 답 ${a.n}개<br>${a.text} ${size}</span>`).join('') + ask(f, g);
  $('tags').innerHTML = (gift === 'cloth' ? `<div class="zone" style="left:${f - 7}px;top:${(TOP - g.to) * ppc}px;height:${(g.to - g.from) * ppc}px"></div>` : '') +
    `<div class="tag" id="tag" style="left:${f - 5}px;top:${(TOP - g.at) * ppc}px"><i></i><b><svg viewBox="0 0 48 48">${g.ico}</svg><span>${g.name}<span>${g.tag}</span></span></b></div>`;
  const kw = kidW(); $('kid').style.width = kw + 'px'; $('kid').style.left = f + (W - f) * .7 - kw / 2 + 'px';
  $('book').style.left = f - 5 + 'px'; was = undefined; draw();
}
function draw() {
  $('world').style.transform = $('tags').style.transform = `translateY(${rest() - (TOP - cam) * ppc}px)`;
  const y = Y(h), d = now(), s = seasonOf(d), g = GIFT[gift](), st = state(g);
  $('kid').style.transform = `translateY(${y}px)`; $('book').style.transform = `translateY(${y - 46}px)`;
  const ty = Y(g.at), low = ty > y - 70 && ty < y + 26 || st === 'fit' && ty < 28 && gift !== 'jump'; $('tag').style.transform = `translateY(calc(-50% + ${low ? y + 28 - ty : 0}px))`; $('tag').classList.toggle('low', low);
  $('num').textContent = h.toFixed(1) + 'cm'; S.setAttribute('aria-valuenow', h.toFixed(1)); S.setAttribute('aria-valuetext', `${h.toFixed(1)}센티미터, ${ym(d)}, ${s}`);
  if (sky !== s) { sky = s; $('sky').innerHTML = SKY[s]; } $('when').textContent = moved ? ym(d) : '위로 밀어요';
  $('h1x').style.display = h < 58 ? '' : 'none'; $('h2x').style.display = h >= 58 && h < 76 ? '' : 'none'; $('h3x').style.display = h >= 76 ? '' : 'none';
  $('shut').style.display = moved ? 'none' : ''; $('open').style.display = moved ? '' : 'none';
  $('mouth').setAttribute('d', st === 'fit' && moved ? 'M82 132Q100 156 118 132' : 'M88 134Q100 143 112 134');
  $('body').setAttribute('fill', gift === 'cloth' && st === 'fit' ? DYE[wear] : '#f4b92f');
  if (was !== st) { $('tag').classList.toggle('lit', st === (gift === 'jump' ? 'after' : 'fit')); if (was && moved) { navigator.vibrate?.(30); if (gift === 'jump' && st === 'after') fall(g); } was = st; }
  say(d, s, g, st);
}
function say(d, s, g, st) {
  let m, go = '맞는 날까지 키우기'; const x = c => Math.abs(c - h).toFixed(1), mo = monthAt(h), note = '선물 쪽지 쓰기';
  if (g.late) { m = gift === 'mini' ? '베이비뵨 미니는 11kg까지예요. 돌이 지났다면 몸무게부터 물어보세요' : '이 아기에게 점퍼루는 늦었어요. 키 81cm 미만까지만 써요'; go = '아기 옷 고르기'; }
  else if (gift === 'cloth') {
    const r = plan.run, ok = r.days >= ENOUGH, match = WEAR[wear].includes(s), ai = says().find(a => mo >= a.month - .1 && mo < a.month + 4 && g.from - h > 2);
    m = !moved && st === 'before' ? `친구 아기에게 ${size} ${wear}을 선물하면, 언제 입을까요?`
      : st === 'before' ? (ai ? `AI 답 ${ai.n}개는 이쯤${ai.month ? '부터' : ''} ${size}${size % 10 ? '라고' : '이라고'} 해요. 키로는 아직 ${x(g.from)}cm 커요` : `${size} 사이즈까지 ${x(g.from)}cm 더 자라야 해요`)
      : st === 'after' ? `이제 ${size} 사이즈는 작아요`
      : ok ? (match ? `${size} 사이즈가 맞고 창밖도 ${s}, ${wear} 입을 때예요` : `${size} 사이즈가 맞는데 창밖은 ${s}이에요`)
      : match ? `창밖은 ${s}인데 ${size} 사이즈는 ${r.days}일만 맞아요` : `${size} 사이즈가 맞는데 창밖은 ${s}이에요`;
    if (ok) go = mo < r.month - .05 ? (st === 'before' ? go : `${seasonOf(dayAt(birth, r.month))}까지 키우기`) : note;
    else if (st !== 'before') go = `${wear}은 ${plan.pick}${to(plan.pick)} 바꾸기`;
  } else if (gift === 'mini') {
    m = !moved && st === 'before' ? `AI 답 ${AI.mini}개가 꼽은 신생아 아기띠, 첫날부터 쓸 수 있을까요?` : st === 'before' ? `베이비뵨 미니까지 ${x(53)}cm 더 자라야 해요` : '키 53cm, 이제 기준이에요. 몸무게 3.2kg도 함께 보세요';
    if (st === 'fit') go = note;
  } else if (gift === 'duplo') {
    m = !moved && st === 'before' ? `돌 선물을 물으니 AI 답 ${AI.duplo}개에 듀플로가 나와요. 돌에 바로 쓸까요?` : st === 'fit' ? '18개월, 레고가 말하는 듀플로 시작 나이예요' : mo >= 12 ? '돌이 지났지만 듀플로는 18개월부터예요' : `듀플로는 18개월부터, 지금은 ${mo < 1 ? '갓 태어났어요' : Math.floor(mo) + '개월이에요'}`;
    if (st === 'fit') go = note;
  } else {
    m = !moved ? `AI 답 ${AI.jump}개에 나온 점퍼루, 목을 가눈 뒤 언제까지 쓸까요?` : st === 'after' ? '점퍼루는 여기서 졸업이에요. 키 81cm 미만까지만 써요' : `점퍼루 졸업까지 ${x(81)}cm, 걷기 시작하면 그 전에도 끝이에요`;
    go = st === 'after' ? note : '졸업까지 키우기';
  }
  if ($('msg').textContent !== m) $('msg').textContent = m;
  const tiny = gift === 'cloth' && st === 'fit' && says().find(a => !a.month);
  $('sub').textContent = moved && tiny ? `AI 답 ${tiny.n}개는 ${size}${size % 10 ? '를' : '을'} 신생아 옷이라고 했어요.` : moved ? `${ym(d)}, ${mo < .5 ? '갓 태어난 때' : '생후 ' + Math.round(mo) + '개월쯤'}이에요.` : given ? (age ? `지금 ${GROW.k === 1 ? '평균 ' : ''}키 ${h.toFixed(1)}cm에서 시작해요.` : '태어난 날의 키 50cm에서 시작해요.') : '예로 든 아기예요. 태어난 날을 바꿔 보세요.';
  if ($('go').textContent !== go) $('go').textContent = go;
}
function fall(g) { const e = document.createElement('div'); e.className = 'fall'; e.style.cssText = `left:${fw() + 4}px;top:${Y(g.at) + 24}px`; e.innerHTML = `<svg viewBox="0 0 48 48">${g.ico}</svg>`; e.onanimationend = () => e.remove(); S.append(e); }
const set = v => { h = Math.min(HI, Math.max(Math.min(LO, base), Math.round(v * 100) / 100)); if (Y(h) < 60) cam = h - (rest() - 60) / ppc; draw(); };
const start = () => { moved = true; S.classList.remove('idle'); };
const stop = () => { cancelAnimationFrame(raf); clearTimeout(hold); };
function settle() { cancelAnimationFrame(raf); if (R.matches) { cam = h; draw(); return; } const a = cam, t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 380); cam = a + (h - a) * (1 - (1 - k) ** 3); draw(); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
function grow(to, then) { stop(); start(); if (R.matches) { h = cam = to; draw(); return; } const a = h, t0 = performance.now(), T = Math.min(3200, 500 + Math.abs(to - a) * 95), f = t => { const k = Math.min(1, (t - t0) / T); h = cam = a + (to - a) * (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); draw(); if (k < 1) raf = requestAnimationFrame(f); else then?.(); }; raf = requestAnimationFrame(f); }
let p = null;
S.addEventListener('pointerdown', e => { if (p || e.target.closest('button')) return; stop(); S.setPointerCapture(e.pointerId); p = { id: e.pointerId, y: e.clientY, h }; S.classList.add('hold'); });
S.addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id || !moved && Math.abs(e.clientY - p.y) < 3) return; start(); set(p.h + (p.y - e.clientY) / ppc); });
for (const n of ['pointerup', 'pointercancel']) S.addEventListener(n, e => { if (!p || e.pointerId !== p.id) return; p = null; S.classList.remove('hold'); settle(); });
S.addEventListener('keydown', e => { const d = { ArrowUp: .1, ArrowRight: .1, ArrowDown: -.1, ArrowLeft: -.1, PageUp: 1, PageDown: -1 }[e.key]; if (!d || e.target !== S) return; e.preventDefault(); stop(); start(); set(h + d); cam = h; draw(); });
function table() { if (!$('rows')) return; $('rows').innerHTML = rows(birth, age); $('cap').textContent = `${birth.getFullYear()}년 ${birth.getMonth() + 1}월 ${birth.getDate()}일${birth > today() ? '이 예정일인' : '에 태어난'} 아기${GROW.k === 1 ? '' : ', 넣은 키에 맞춤'}`; }
function born() { stop(); age = ageAt(birth, today()); h = cam = base = Math.round(cmAt(age) * 10) / 10; moved = false; S.classList.add('idle'); $('tallbox').hidden = !given || age < 1; $('tall').placeholder = h.toFixed(1); table(); }
const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
function options() { stop();
  for (const b of $('gifts').children) b.setAttribute('aria-pressed', b.dataset.g === gift);
  $('size').hidden = $('wear').hidden = gift !== 'cloth'; $('fact').hidden = gift === 'cloth';
  $('fact').textContent = { mini: '키 53cm, 몸무게 3.2~11kg', duplo: '18개월부터', jump: '목 가눈 뒤부터 81cm, 11.3kg 전까지' }[gift] || '';
  const q = AI.src[gift]; $('src').href = 'https://www.genrank.com/ko-kr/q/' + q.slug; $('src').innerHTML = `GenRank 답 ${q.total}개<br>${AI.week}까지`;
  $('size').value = size; $('wear').value = wear; $('g0').innerHTML = ICO[wear]; build();
}
$('birth').value = iso(birth);
$('birth').onchange = e => { const b = date(e.target.value); if (!b) { e.target.value = iso(birth); $('sub').textContent = '두 돌 전 아기와 열 달 안의 예정일까지 볼 수 있어요.'; return; }
  birth = b; given = true; GROW.k = 1; $('tall').value = ''; born(); build(); };
$('tall').onchange = e => { GROW.k = 1; const k = e.target.value / cmAt(age); if (e.target.value && !(k > .85 && k < 1.15)) { e.target.value = ''; born(); build(); $('sub').textContent = '이 나이의 키와 많이 달라요. 키를 다시 확인해 주세요.'; return; }
  GROW.k = e.target.value ? k : 1; born(); build(); };
for (const b of $('gifts').children) { b.querySelector('svg').innerHTML = ICO[b.dataset.g] || ICO[wear]; b.onclick = () => { gift = b.dataset.g; options(); }; }
$('size').onchange = e => { size = +e.target.value; options(); }; $('wear').onchange = e => { wear = e.target.value; options(); };
const grown = m => cmAt(m) + .05;
$('go').onclick = () => { const g = GIFT[gift](), st = state(g), mo = monthAt(h);
  if (g.late) { gift = 'cloth'; options(); return; }
  if (gift === 'cloth') {
    const ok = plan.run.days >= ENOUGH, end = ok ? grown(plan.run.month) : g.from + .1;
    if (ok ? mo < plan.run.month - .05 : st === 'before') {
      const stopAt = says().map(a => grown(a.month)).find(c => c > h && g.from - c > 2); // AI가 말한 때에 잠깐 멈춘다
      return stopAt && !R.matches ? grow(stopAt, () => { hold = setTimeout(() => grow(end), 2200); }) : grow(end);
    }
    if (!ok) { size = plan.pick; options(); return grow(grown(plan.run.month)); }
  } else if (gift === 'jump' ? st === 'fit' : st === 'before') return grow((gift === 'jump' ? g.to : g.from) + .1);
  $('text').value = letter(); $('copied').textContent = ''; $('shoplink').hidden = gift !== 'cloth'; $('linknote').hidden = $('share').hidden || !page(); $('note').showModal(); };
// 선물을 꺼낼 날(생후 개월)
const open = () => Math.max(age, gift === 'cloth' ? plan.run.month : { mini: monthAt(53), duplo: 18, jump: 4 }[gift]);
function letter() {
  const m = open(), at = ym(dayAt(birth, m)), left = cmAt(m) - cmAt(age), soon = left > .4, hi = birth > today() ? '곧 만나자!' : age < 3 ? '세상에 온 걸 축하해!' : '벌써 이만큼 컸구나!';
  if (gift === 'cloth') return `${hi}\n\n이 ${wear}은 ${size} 사이즈야. ` + (soon ? `${at}에 꺼내 입으면 딱 맞을 거야.\n\n앞으로 ${left.toFixed(1)}cm만 더 자라렴!` : '지금 네 키에 딱 맞을 거야.\n\n입고 신나게 놀자!');
  if (gift === 'mini') return `${hi}\n\n이 아기띠는 키 53cm, 몸무게 3.2kg부터 쓸 수 있대. ` + (soon ? `${at}쯤이면 폭 안겨 있겠지?\n\n조금만 더 자라렴!` : '이제 폭 안겨서 같이 나가자!');
  if (gift === 'duplo') return `${hi}\n\n이 블록은 18개월부터 쓰는 거래. ` + (soon ? `${at}에 꺼내서 같이 쌓자.\n\n그때까지 쑥쑥 자라렴!` : '이제 같이 쌓을 수 있겠다!');
  return `${hi}\n\n점퍼루는 스스로 목을 가눈 뒤부터, 키 81cm가 되기 전까지만 쓰는 거래. ${ym(dayAt(birth, monthAt(81)))}쯤엔 졸업이야.\n\n신나게 뛰렴!`;
}
const page = () => document.querySelector('link[rel=canonical]')?.href, deep = () => page() && page() + '#' + new URLSearchParams({ b: iso(birth), g: gift, s: size, w: wear });
$('cal2').onclick = () => { const d = dayAt(birth, open()), z = x => iso(x).replaceAll('-', ''), n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), what = gift === 'cloth' ? `${size} 사이즈 ${wear}` : GIFT[gift]().name;
  const a = document.createElement('a'); a.download = '선물-꺼내는-날.ics';
  a.href = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//1cm//KO', 'BEGIN:VEVENT', `UID:${z(birth)}-${gift}-${size}@1cm`, `DTSTAMP:${z(today())}T000000Z`, `DTSTART;VALUE=DATE:${z(d)}`, `DTEND;VALUE=DATE:${z(n)}`, `SUMMARY:선물한 ${what} 꺼낼 때`, 'DESCRIPTION:지금 키를 한 번 물어보세요.', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' }));
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); $('copied').textContent = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일로 달력 파일을 만들었어요. 열면 달력에 들어가요.`; };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('text').value); $('copied').textContent = '복사했어요. 카카오톡에 붙여 넣으세요.'; } catch { $('text').select(); $('copied').textContent = '자동 복사가 막혀 있어요. 글을 길게 눌러 복사하세요.'; } };
if (navigator.share) { $('share').hidden = false; $('share').onclick = () => navigator.share({ text: $('text').value, url: deep() }).catch(() => {}); }
$('shoplink').onclick = () => $('note').close();
if (Date.now() - new Date(AI.last) > 9 * 864e5) $('fresh').textContent = '가장 새 주의 답은 아직 읽지 못했어요. 위에 적힌 주까지의 답이에요.';
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => b.closest('dialog').close();
const card = () => $('card').style.width = 5.398 * $('ppc').value + 'px';
$('fitbtn').onclick = () => { $('ppc').value = ppc; card(); $('cal').showModal(); }; $('ppc').oninput = card;
$('calok').onclick = () => { ppc = +$('ppc').value; try { localStorage.ppc = ppc; } catch {} $('cal').close(); build(); };
new ResizeObserver(() => { W = S.clientWidth; H = S.clientHeight; build(); }).observe(S);
W = S.clientWidth; H = S.clientHeight; born(); options();
