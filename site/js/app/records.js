'use strict';
/* ---------- history, highlights and replays ---------- */
function recordBattle(e) {
  if (!battle || battle.recorded || mode.kind === 'replay') return; // a replay is not a new fight
  battle.recorded = true;
  if (battle.side !== null) { // 직접 대전: a win extends the streak, a loss ends it
    const st = streak();
    st.cur = e.w === 0 ? st.cur + 1 : 0; st.best = Math.max(st.best, st.cur);
    store.set('streak', st); battle.streak = st.cur; heroSub();
  }
  const h = store.get('history', []);
  h.unshift({ t: Date.now(), L: battle.L, o: battle.opts, seed: battle.seed, w: e.w, turns: e.turns, fin: e.fin, by: e.by, kind: mode.kind, env: mode.env, title: mode.title, p: battle.ctl && battle.side !== null ? battle.ctl.picks.slice() : undefined, v: GAME_VER });
  store.set('history', h.slice(0, 200));
}
const entryTitle = x => x.L.map(t => t.map(shortOf).join('·')).join(' VS ');
function entryMeta(x) {
  const w = x.L[x.w].map(shortOf).join('·');
  return w + ' 승리 · ' + x.turns + '턴 · ' + (x.fin === 'decision' ? '판정' : (FIN[x.fin] || x.fin)) + ' · ' + when(x.t) + (x.v === GAME_VER ? '' : ' · ' + (x.v ? verName(x.v) + ' 기록' : '이전 버전 기록'));
}
function replay(x, back) {
  launch(x.L, x.o, { kind: 'replay', title: '다시 보기', back: back || 'dex', env: x.env || 'school', tags: x.p ? ['직접 조작 기록'] : [], seed: x.seed, picks: x.p || null, saved: { w: x.w, turns: x.turns, v: x.v } });
}
function saveScene() {
  if (!battle || !battle.done) return;
  const end = battle.ev[battle.ev.length - 1];
  const list = store.get('scenes', []);
  if (list.some(x => x.seed === battle.seed && JSON.stringify(x.L) === JSON.stringify(battle.L))) { $('bSave').textContent = '이미 저장됨'; return; }
  list.unshift({ t: Date.now(), v: GAME_VER, L: battle.L, o: battle.opts, seed: battle.seed, w: end.w, turns: end.turns, fin: end.fin, by: end.by, p: battle.ctl && battle.ctl.picks.length ? battle.ctl.picks.slice() : (mode.picks || undefined), kind: mode.kind, env: mode.env });
  store.set('scenes', list.slice(0, 60));
  $('bSave').textContent = '저장했어요'; $('bSave').disabled = true;
  featToast(checkCounters());
}
function saveItem(x, o) {
  const li = el('li', 'sv');
  const avs = el('div', 'avs'); x.L[0].concat(x.L[1]).forEach(id => avs.append(avatar(id)));
  const tx = el('div', 'tx'); tx.append(el('b', '', o.title || entryTitle(x)), el('small', '', o.meta || entryMeta(x)));
  const goB = el('div', 'go');
  if (o.play) { const b = el('button', 'btn ghost small', o.playLabel || '다시 보기'); b.type = 'button'; b.addEventListener('click', o.play); goB.append(b); }
  if (o.del) { const d = el('button', 'x', '✕'); d.type = 'button'; d.setAttribute('aria-label', '지우기'); d.addEventListener('click', o.del); goB.append(d); }
  li.append(avs, tx, goB);
  return li;
}
function renderSaves() {
  const sc = $('svScenes'), rc = $('svRecent');
  sc.textContent = ''; rc.textContent = '';
  const scenes = store.get('scenes', []), hist = store.get('history', []).slice(0, 12);
  if (!scenes.length) sc.append(el('li', 'empty', '아직 저장한 명장면이 없어요.'));
  // (V67) a record with a fighter no longer in the game can't be played again (its body is gone)
  const playable = x => x.L.every(t => t.every(id => IDS.includes(id) && !LOCKED(id)));
  const why = x => entryMeta(x) + (x.L.every(t => t.every(id => IDS.includes(id))) ? ' · 미출시 캐릭터' : ' · 삭제된 캐릭터'); // (V77) a fight from 관리자 모드
  scenes.forEach((x, i) => sc.append(saveItem(x, { play: playable(x) ? () => replay(x) : null, meta: playable(x) ? null : why(x), del: () => { scenes.splice(i, 1); store.set('scenes', scenes); renderSaves(); } })));
  if (!hist.length) rc.append(el('li', 'empty', '아직 끝까지 간 전투가 없어요.'));
  hist.forEach(x => rc.append(saveItem(x, { play: playable(x) ? () => replay(x) : null, meta: playable(x) ? null : why(x) })));
}

/* ---------- analysis ---------- */
let matrix = PRE ? PRE.m : null, matrixNote = PRE ? '1:1 각 ' + PRE.n.toLocaleString() + '판 기준이에요.' : '';
const avgOf = (M, id) => { if (!M[id]) return 0; const o = PLAY().filter(x => x !== id && M[id][x] !== undefined); return o.reduce((s, x) => s + M[id][x], 0) / Math.max(1, o.length); }; // (V77) against who can be picked
function heat(v) { const d = Math.abs(v - 50) / 50, a = (0.1 + d * 0.6).toFixed(2); return v >= 50 ? 'rgba(46,204,120,' + a + ')' : 'rgba(255,72,96,' + a + ')'; }
function renderRate() {
  $('rateNote').textContent = matrixNote;
  const rk = $('rateRank'); rk.textContent = '';
  if (!matrix) return;
  const order = PLAY().filter(id => matrix[id]).sort((a, b) => avgOf(matrix, b) - avgOf(matrix, a));
  for (const id of order) {
    const v = avgOf(matrix, id), li = el('li');
    li.style.setProperty('--fc', FX[id].col);
    const nm = el('div', 'nm'), bar = el('div', 'bar'), fill = el('i');
    fill.style.width = v + '%'; bar.append(fill); nm.append(el('b', '', names[id]), bar);
    li.append(avatar(id), nm, el('span', 'v', pct(v)));
    rk.append(li);
  }
  const t = $('rateMat'); t.textContent = '';
  const head = el('thead'), hr = el('tr'); hr.append(el('th'));
  for (const id of order) { const th = el('th'); th.append(avatar(id)); th.title = names[id]; hr.append(th); }
  head.append(hr); t.append(head);
  const body = el('tbody');
  for (const a of order) {
    const tr = el('tr'), th = el('th'); th.append(avatar(a)); th.title = names[a]; th.scope = 'row'; tr.append(th);
    for (const b of order) {
      const td = el('td');
      if (a === b) { td.className = 'self'; td.textContent = '—'; }
      else { const v = matrix[a][b]; td.textContent = Math.round(v); td.style.background = heat(v); td.title = names[a] + ' → ' + names[b] + ' ' + pct(v); }
      tr.append(td);
    }
    body.append(tr);
  }
  t.append(body);
}
let rateJob = 0;
$('rateRun').addEventListener('click', () => {
  const job = ++rateJob, N = 300, pairs = [];
  const R = PLAY();
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) pairs.push([R[i], R[j]]);
  const M = {}; for (const id of R) M[id] = {};
  const prog = $('rateProg'); prog.hidden = false; $('rateRun').disabled = true;
  let p = 0;
  const step = () => {
    if (job !== rateJob) return;
    const t0 = performance.now();
    while (p < pairs.length && performance.now() - t0 < 40) {
      const [a, b] = pairs[p], base = (Math.random() * 4294967296) >>> 0; let w = 0;
      for (let k = 0; k < N; k++) { const sw = k & 1, r = simulate((base + Math.imul(k, 2654435761)) >>> 0, true, sw ? [[b], [a]] : [[a], [b]]); if ((r.winner === 0) !== !!sw) w++; }
      M[a][b] = w / N * 100; M[b][a] = 100 - M[a][b]; p++;
    }
    prog.firstElementChild.style.width = (p / pairs.length * 100) + '%';
    if (p < pairs.length) setTimeout(step, 0);
    else { matrix = M; matrixNote = '방금 이 기기에서 1:1 각 ' + N + '판으로 계산했어요.'; prog.hidden = true; $('rateRun').disabled = false; renderRate(); }
  };
  step();
});
function renderRec() {
  const h = store.get('history', []);
  const sum = $('recSum'); sum.textContent = '';
  const W = {}, Lo = {};
  for (const x of h) x.L.forEach((t, ti) => t.forEach(id => { if (ti === x.w) W[id] = (W[id] || 0) + 1; else Lo[id] = (Lo[id] || 0) + 1; }));
  const best = PLAY().filter(id => W[id]).sort((a, b) => W[b] - W[a])[0];
  const avgT = h.length ? h.reduce((s, x) => s + x.turns, 0) / h.length : 0;
  const st = streak();
  for (const [k, v] of [['전투', h.length + '판'], ['최다 승리', best ? shortOf(best) : '—'], ['평균 길이', h.length ? avgT.toFixed(1) + '턴' : '—'], ['직접 대전 최고', st.best ? st.best + '연승' : '—']]) {
    const d = el('div'); d.append(el('small', '', k), el('b', '', v)); sum.append(d);
  }
  const ul = $('recList'); ul.textContent = '';
  const ids = PLAY().filter(id => W[id] || Lo[id]).sort((a, b) => (W[b] || 0) - (W[a] || 0));
  if (!ids.length) ul.append(el('li', 'empty-note', '대전을 끝까지 보면 여기에 쌓여요.'));
  for (const id of ids) {
    const li = el('li'), tx = el('div'), w = W[id] || 0, l = Lo[id] || 0;
    tx.append(el('b', '', names[id]), el('small', '', '승률 ' + pct(w / (w + l) * 100)));
    li.append(avatar(id), tx, el('span', 'wl', w + '승 ' + l + '패'));
    ul.append(li);
  }
  $('recClear').hidden = !h.length;
  renderFeats();
}
$('recClear').addEventListener('click', () => { store.set('history', []); renderRec(); });
const cmp = { a: 'gojo', b: 'yuta' };
function cmpPicker(box, key) {
  box.textContent = '';
  for (const id of PLAY()) {
    const b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(cmp[key] === id)); b.setAttribute('aria-label', names[id]);
    b.append(avatar(id));
    b.addEventListener('click', () => { const o = key === 'a' ? 'b' : 'a'; if (cmp[o] === id) cmp[o] = cmp[key]; cmp[key] = id; renderCmp(); hideCast(); pairScene(cmp.a, cmp.b); });
    box.append(b);
  }
}
function renderCmp() {
  for (const k of ['a', 'b']) if (LOCKED(cmp[k])) cmp[k] = PLAY().find(id => id !== cmp[k === 'a' ? 'b' : 'a']);
  cmpPicker($('cmpA'), 'a'); cmpPicker($('cmpB'), 'b');
  const a = cmp.a, b = cmp.b, hd = $('cmpHead'); hd.textContent = '';
  const na = el('b', '', names[a]), nb = el('b', '', names[b]); na.style.color = FX[a].hi; nb.style.color = FX[b].hi;
  const vs = el('span', 'vs', 'VS');
  hd.append(na, vs, nb);
  if (matrix && matrix[a] && matrix[a][b] !== undefined) {
    const v = matrix[a][b], wr = el('div', 'wr'), l = el('i'), r = el('i');
    l.style.width = v + '%'; l.style.background = FX[a].col; r.style.width = (100 - v) + '%'; r.style.background = FX[b].col;
    wr.append(l, r);
    const wl = el('div', 'wrl'); wl.append(el('span', '', pct(v)), el('span', '', '1:1 승률'), el('span', '', pct(100 - v)));
    hd.append(wr, wl);
  }
  const rows = $('cmpRows'); rows.textContent = '';
  const C = id => {
    const c = CHAR[id], P0 = PRE && PRE.c && PRE.c[id];
    return [['종합 승률', matrix ? avgOf(matrix, id) : 0, x => pct(x), 100], ['체력', c.hp, x => String(x), 1000], ['주력 최대', c.ceMax, x => (x ? String(x) : '없음'), 250],
      ['반전술식', c.rctMax, x => x + '번', 5], ['평균 피해 / 행동', P0 ? P0.dpa : 0, x => Math.round(x), 200], ['회복 / 판', P0 ? P0.heal : 0, x => Math.round(x), 900],
      ['크리티컬 / 판', P0 ? P0.bf : 0, x => x.toFixed(1), 4], ['평균 길이', P0 ? P0.turns : 0, x => x.toFixed(0) + '턴', 60]];
  };
  const A = C(a), B = C(b);
  A.forEach((row, i) => {
    const [k, va, f, max] = row, vb = B[i][1];
    const r = el('div', 'cr');
    const bl = el('div', 'b left'), il = el('i'); il.style.width = Math.min(100, va / max * 100) + '%'; il.style.background = FX[a].col; bl.append(il);
    const br2 = el('div', 'b'), ir = el('i'); ir.style.width = Math.min(100, vb / max * 100) + '%'; ir.style.background = FX[b].col; br2.append(ir);
    r.append(el('span', 'l', f(va)), bl, el('span', 'k', k), br2, el('span', 'r', f(vb)));
    rows.append(r);
  });
  const dom = el('div', 'cr');
  dom.append(el('span', 'l', CHAR[a].domain ? DOMAIN_KR[CHAR[a].domain] : '없음'), el('span'), el('span', 'k', '영역'), el('span'), el('span', 'r', CHAR[b].domain ? DOMAIN_KR[CHAR[b].domain] : '없음'));
  rows.append(dom);
}
$('cmpSim').addEventListener('click', () => openSim([[cmp.a], [cmp.b]], mahoOpts(null)));
$('cmpGo').addEventListener('click', () => launch([[cmp.a], [cmp.b]], mahoOpts(null), { kind: 'ai', title: 'AI 매칭', back: 'dex', env: ai.env }));
