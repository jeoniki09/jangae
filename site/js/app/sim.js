'use strict';
/* ---------- 1000 battles ---------- */
let simCtx = null, simRun = 0;
// 1000판, or 100판 in 최적화 모드 (the buttons and titles say which)
const SIM_N = () => (LITE ? 100 : 1000);
function renderSimLabels() { for (const x of document.querySelectorAll('.simN')) x.textContent = SIM_N() + '판'; }
let SIM_BUSY = false; // while it runs the 3D behind the sheet holds still (boot.js), so a slow phone spends its time on the fights
// V50.2: the 1000 fights run a slice at a time (about 25 ms each), so the page keeps moving and the bar shows how far it has got
// (all at once, a phone used to freeze for a few seconds). Closing the sheet or starting again stops a run.
function runSim() {
  const run = ++simRun, { L, o } = simCtx;
  const N = SIM_N(), base = (Math.random() * 4294967296) >>> 0;
  let w0 = 0, turns = 0, dom = 0, bf = 0, i = 0;
  const fin = new Map();
  $('facts').textContent = ''; $('finList').textContent = ''; $('simA').textContent = ''; $('simB').textContent = '';
  $('splitA').style.background = 'var(--moon-3)'; $('splitB').style.width = '0%';
  SIM_BUSY = true;
  const slice = () => {
    if (run !== simRun) return;
    if ($('sim').hidden) { SIM_BUSY = false; return; }
    const t0 = performance.now();
    do {
      const r = simulate((base + Math.imul(i, 2654435761)) >>> 0, true, L, o || undefined);
      if (r.winner === 0) w0++;
      turns += r.turns; dom += r.stats.domains;
      for (const k in r.stats.bf) bf += r.stats.bf[k];
      const key = r.winner + ':' + r.fin + ':' + (r.by || '');
      fin.set(key, (fin.get(key) || 0) + 1);
      i++;
    } while (i < N && performance.now() - t0 < 25);
    if (i < N) { $('verdict').textContent = '돌리는 중… ' + i + '판'; $('splitA').style.width = (i / N * 100) + '%'; setTimeout(slice, 0); return; }
    SIM_BUSY = false;
    showSim(L, N, w0, turns, dom, bf, fin);
    store.set('featSim', store.get('featSim', 0) + 1); featToast(checkCounters()); // 업적: 통계 덕후
  };
  slice();
}
function showSim(L, N, w0, turns, dom, bf, fin) {
  const p0 = w0 / N * 100, w1 = N - w0;
  const tn = t => L[t].map(shortOf).join(' · ');
  $('simVs').textContent = tn(0) + '  VS  ' + tn(1);
  $('splitA').style.width = p0 + '%'; $('splitA').style.background = FX[L[0][0]].col;
  $('splitB').style.width = (100 - p0) + '%'; $('splitB').style.background = FX[L[1][0]].col;
  $('simA').textContent = w0 + '승'; $('simB').textContent = w1 + '승';
  const gap = Math.abs(w0 - w1) / N, lead = w0 > w1 ? tn(0) : tn(1); // (as a share: 1000판 or 100판)
  $('verdict').textContent = (gap <= 0.04 ? '거의 반반이에요.' : gap <= 0.2 ? lead + ' 쪽이 조금 앞섰어요.' : lead + ' 쪽이 확실히 강해요.') + ' 승률 ' + p0.toFixed(1) + '% 대 ' + (100 - p0).toFixed(1) + '%.';
  const facts = $('facts'); facts.textContent = '';
  for (const [k, v] of [['평균 길이', (turns / N).toFixed(1) + '턴'], ['영역전개', (dom / N).toFixed(1) + '회/판'], ['크리티컬', (bf / N).toFixed(1) + '회/판']]) {
    const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); facts.append(d);
  }
  const rows = [...fin.entries()].sort((x, y) => y[1] - x[1]).slice(0, 7), max = rows.length ? rows[0][1] : 1;
  const list = $('finList'); list.textContent = '';
  for (const [key, count] of rows) {
    const [w, f, by] = key.split(':');
    const li = el('li'), lab = el('span', 'lab');
    lab.append(FIN[f] || f, el('small', '', by ? shortOf(by) : tn(+w)));
    const bar = el('span', 'bar'), fill = el('i'); fill.style.background = FX[by || L[+w][0]].col; fill.style.width = (count / max * 100) + '%'; bar.append(fill);
    li.append(lab, bar, el('span', 'val', count + '판 · ' + (count / N * 100).toFixed(1) + '%'));
    list.append(li);
  }
}
function openSim(L, o) {
  simCtx = { L: L.map(t => t.slice()), o: o || null };
  $('simTitle').textContent = SIM_N() + '판 시뮬레이션';
  $('sim').hidden = false;
  $('verdict').textContent = '돌리는 중…';
  setTimeout(() => { runSim(); $('simClose').focus({ preventScroll: true }); }, 30);
}
$('simClose').addEventListener('click', () => { $('sim').hidden = true; SIM_BUSY = false; });
$('simAgain').addEventListener('click', () => { $('verdict').textContent = '돌리는 중…'; setTimeout(runSim, 30); });
$('simFight').addEventListener('click', () => {
  $('sim').hidden = true;
  const { L, o } = simCtx;
  launch(L, o, { kind: 'ai', title: SIM_N() + '판 대진 · 관전', back: curView === 'battle' ? mode.back : curView, env: ai.env });
});
$('sim').addEventListener('click', ev => { if (ev.target === $('sim')) $('sim').hidden = true; });
