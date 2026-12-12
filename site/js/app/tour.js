'use strict';
/* ---------- tournament: eight fighters drawn at random, three rounds (a bye only if fewer than eight could be drawn) ---------- */
let tour = store.get('tour', null);
// (V67) a saved bracket with a fighter no longer in the game starts over
const tourOk = t => !!t && (t.rounds || []).flat().every(m => !m || [m.a, m.b, m.w].every(id => id === undefined || id === null || typeof id !== 'string' || (IDS.includes(id) && !LOCKED(id))));
if (tour && !tourOk(tour)) tour = null;
// (V81) 관리자 모드 turned off: a bracket drawn with unreleased fighters starts over (boot.js admPrune)
function admPruneViews() { if (tour && !tourOk(tour)) { tour = null; store.set('tour', null); } }
const ROUND_NAMES = ['8강', '4강', '결승'];
const ROUND_ENV = ['random', 'random', 'shinjuku'];
function newTour() {
  const p = shuffled(PLAY());
  while (p.length < 8) p.splice(Math.floor(Math.random() * (p.length + 1)), 0, null);
  tour = { rounds: [[0, 1, 2, 3].map(i => ({ a: p[2 * i], b: p[2 * i + 1] })), [{}, {}], [{}]] };
  settleTour();
}
function settleTour() {
  for (let r = 0; r < 3; r++) tour.rounds[r].forEach((m, i) => {
    if (r > 0) { const s = tour.rounds[r - 1]; m.a = s[2 * i].w || undefined; m.b = s[2 * i + 1].w || undefined; if (m.w && m.w !== m.a && m.w !== m.b) { delete m.w; delete m.res; } }
    if (r === 0 && (m.a === null || m.b === null) && !m.w) { m.w = m.a || m.b; m.bye = true; }
  });
  store.set('tour', tour);
}
const nextMatch = () => { for (let r = 0; r < 3; r++) for (const m of tour.rounds[r]) if (!m.w && m.a && m.b) return m; return null; };
function playTourMatch(m, fast) {
  const seed = (Math.random() * 4294967296) >>> 0, o = mahoOpts(null);
  if (fast) {
    const r = simulate(seed, true, [[m.a], [m.b]], o || undefined);
    m.w = r.winner === 0 ? m.a : m.b; m.res = { seed, turns: r.turns, fin: r.fin, by: r.by, o };
    settleTour(); return;
  }
  const ri = tour.rounds.findIndex(R => R.includes(m));
  launch([[m.a], [m.b]], o, { kind: 'tour', title: '토너먼트 · ' + ROUND_NAMES[ri], back: 'tour', env: ROUND_ENV[ri], tags: [], match: m, seed });
}
function tourResult(e) {
  const m = mode.match; if (!m || m.w) return;
  m.w = battle.L[e.w][0]; m.res = { seed: battle.seed, turns: e.turns, fin: e.fin, by: e.by, o: battle.opts };
  settleTour();
  if (tour.rounds[2][0].w) store.set('featChamp', store.get('featChamp', 0) + 1); // 업적: the final, watched to the end
}
function renderTour() {
  if (!tourOk(tour)) newTour();
  const nm = nextMatch(), done = !!tour.rounds[2][0].w;
  const ch = $('tChamp');
  ch.hidden = !done; ch.textContent = '';
  if (done) {
    const w = tour.rounds[2][0].w;
    ch.style.setProperty('--fc', FX[w].col);
    const k = el('small', '', '우승');
    ch.append(avatar(w), k, el('b', '', names[w] + ' 우승'), el('span', '', FX[w].quoteKr));
  }
  const ri = nm ? tour.rounds.findIndex(R => R.includes(nm)) : 2;
  $('tStage').textContent = done ? '대회 끝' : ROUND_NAMES[ri] + ' 진행 중';
  $('tHint').textContent = done ? '새 대진을 누르면 다시 뽑아요.' : '다음 경기는 ' + names[nm.a] + ' VS ' + names[nm.b] + '이에요.';
  $('tWatch').disabled = !nm; $('tFast').disabled = !nm;
  const br = $('tBracket'); br.textContent = '';
  tour.rounds.forEach((R, r) => {
    const box = el('div', 'round'); box.append(el('h4', '', ROUND_NAMES[r]));
    for (const m of R) {
      const card = el('div', 'match' + (m === nm ? ' next' : ''));
      const sides = el('div', 'm-sides');
      for (const id of [m.a, m.b]) {
        const s = el('div', 'm-side');
        if (id) { s.append(avatar(id), el('b', '', shortOf(id))); if (m.w) s.classList.add(m.w === id ? 'won' : 'lost'); }
        else { s.classList.add('tbd'); s.append(el('span', 'av empty'), el('b', '', id === null ? '부전승' : '대기')); }
        sides.append(s);
      }
      const meta = el('div', 'm-meta');
      if (m.bye) meta.append(el('small', '', '부전승'));
      else if (m.w && m.res) {
        meta.append(el('small', '', m.res.turns + '턴'));
        const rb = el('button', 'btn ghost small', '다시 보기'); rb.type = 'button';
        rb.addEventListener('click', () => launch([[m.a], [m.b]], m.res.o || null, { kind: 'replay', title: '토너먼트 다시 보기', back: 'tour', env: ROUND_ENV[r], tags: [ROUND_NAMES[r]], seed: m.res.seed }));
        meta.append(rb);
      } else if (m === nm) {
        const wb = el('button', 'btn main small', '관전'); wb.type = 'button';
        wb.addEventListener('click', () => playTourMatch(m, false));
        meta.append(wb);
      }
      card.append(sides, meta);
      box.append(card);
    }
    br.append(box);
  });
}
$('tNew').addEventListener('click', () => { newTour(); renderTour(); menuScene('tour'); });
$('tWatch').addEventListener('click', () => { const m = nextMatch(); if (m) playTourMatch(m, false); });
$('tFast').addEventListener('click', () => { let m; while ((m = nextMatch())) playTourMatch(m, true); renderTour(); menuScene('tour'); });
