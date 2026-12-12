'use strict';
/* ---------- picking teams: two teams of one to three (TEAM_MAX), filled from the roster ---------- */
// tap a team to aim at it, then tap fighters: one in the aimed team comes out, one elsewhere goes in (or moves over)
function makeTeams(teamsEl, gridEl, labels, init, onChange) {
  // (V85) two teams whatever was saved: a broken save (not two lists) used to stop the whole screen
  const st = { T: [0, 1].map(i => (Array.isArray(init) && Array.isArray(init[i]) ? init[i] : []).filter(id => IDS.includes(id)).slice(0, TEAM_MAX)), active: 0 };
  // (V77) a locked fighter leaves the teams. (V78) A team may be left empty — every fighter can be taken out by hand; 시작 waits
  // until both teams have someone. Only the very first look at a screen fills a team a locked fighter left empty.
  // (V83) the fighters in neither team, shuffled
  const freePool = () => { const used = new Set(st.T[0].concat(st.T[1])); return shuffled(PLAY().filter(id => !used.has(id))); };
  const prune = fill => {
    const had = st.T.map(t => t.length > 0);
    st.T = st.T.map(t => t.filter(id => !LOCKED(id)));
    if (!fill) return;
    const pool = freePool();
    st.T.forEach((t, i) => { if (had[i] && !t.length && pool.length) t.push(pool.shift()); });
  };
  prune(true);
  const L = () => st.T.map(t => t.slice());
  function add(id) {
    const a = st.active, o = 1 - a, T = st.T;
    if (T[a].includes(id)) { T[a] = T[a].filter(x => x !== id); }
    else {
      if (T[o].includes(id)) T[o] = T[o].filter(x => x !== id);
      if (T[a].length >= TEAM_MAX) T[a][TEAM_MAX - 1] = id; else T[a].push(id);
      if (T[a].length >= TEAM_MAX && T[o].length < 1) st.active = o; // a full team: aim at the other one if it is still empty
    }
    render(); onChange(st);
  }
  function render() {
    prune();
    teamsEl.textContent = '';
    st.T.forEach((t, ti) => {
      const box = el('button', 'team' + (ti === st.active ? ' on' : '')); box.type = 'button';
      box.setAttribute('aria-pressed', String(ti === st.active));
      box.setAttribute('aria-label', labels[ti] + ' 고르기, ' + (t.length ? t.map(id => names[id]).join(', ') : '비어 있음'));
      const hd = el('span', 'team-h'); hd.append(el('b', '', labels[ti]), el('small', '', t.length + '/' + TEAM_MAX));
      const list = el('span', 'team-l');
      for (let i = 0; i < TEAM_MAX; i++) {
        const id = t[i], m = el('span', 'mem' + (id ? '' : ' empty'));
        if (id) { m.style.setProperty('--fc', FX[id].col); m.append(avatar(id), el('span', '', shortOf(id))); }
        else m.append(el('span', 'av empty'), el('span', '', i ? '추가' : '고르기'));
        list.append(m);
      }
      box.append(hd, list);
      box.addEventListener('click', () => { st.active = ti; render(); });
      teamsEl.append(box);
      if (!ti) { const v = el('span', 'vs', 'VS'); teamsEl.append(v); }
    });
    gridEl.textContent = '';
    for (const id of PLAY()) {
      const at = st.T[0].includes(id) ? 0 : st.T[1].includes(id) ? 1 : -1;
      const b = el('button', 'pick rp' + (at >= 0 ? ' t' + at : '')); b.type = 'button';
      b.style.setProperty('--fc', FX[id].col);
      b.setAttribute('aria-pressed', String(at >= 0));
      b.setAttribute('aria-label', names[id] + (at >= 0 ? ', ' + labels[at] : ''));
      const tg = el('span', 'tag', at >= 0 ? labels[at].slice(0, 2) : ''); tg.hidden = at < 0;
      b.append(tg, avatar(id), el('b', '', shortOf(id)), el('span', 'grade' + (GRADE[id] === '\ud2b9\uae09' ? ' sp' : ''), GRADE[id] || '\u00a0')); // a blank line keeps the cards level
      b.addEventListener('click', () => add(id));
      gridEl.append(b);
    }
  }
  st.render = render;
  st.lineup = L;
  st.ok = () => st.T[0].length > 0 && st.T[1].length > 0;
  // fill both teams at random to the given sizes
  st.random = (n0, n1) => {
    const p = shuffled(PLAY());
    n0 = n0 || Math.max(1, st.T[0].length); n1 = n1 || Math.max(1, st.T[1].length);
    st.T = [p.slice(0, n0), p.slice(n0, n0 + n1)]; st.active = 0; render(); onChange(st);
  };
  // trim or top up the teams to a size, keeping who is already there
  st.size = (n0, n1) => {
    const pool = freePool();
    st.T = st.T.map((t, i) => { const n = i ? n1 : n0; t = t.slice(0, n); while (t.length < n && pool.length) t.push(pool.shift()); return t; });
    st.active = 0; render(); onChange(st);
  };
  return st;
}
const lineupHint = (L, labels) => L.map((t, i) => (t.length ? t.map(shortOf).join('·') : labels[i] + ' 비어 있음')).join('  VS  ');
function envCards(box, cur, onPick) {
  box.textContent = '';
  for (const E of [RANDOM_ENV].concat(ENVS)) {
    const b = el('button', 'env' + (E === RANDOM_ENV ? ' random' : '')); b.type = 'button'; b.dataset.env = E.id;
    if (E.e1) { b.style.setProperty('--e1', E.e1); b.style.setProperty('--e2', E.e2); }
    b.setAttribute('aria-pressed', String(cur === E.id));
    b.append(el('i', '', E.k), el('b', '', E.name), el('span', '', E.sub));
    b.querySelector('i').lang = 'ja';
    b.addEventListener('click', () => onPick(E.id));
    box.append(b);
  }
}
// the menus preview an arena; 무작위 previews the school
const previewEnv = id => (id === 'random' || id === 'cycle' ? 'school' : id);

/* ---------- 대전: my team (I choose every move) against an AI team ---------- */
let playDiff = store.get('playDiff', 'normal'), playEnv = fixEnv(store.get('quickEnv2', 'random'));
const PLAY_LABELS = ['내 팀', '상대'];
const play = makeTeams($('pTeams'), $('pGrid'), PLAY_LABELS, store.get('playTeams', [['gojo'], ['yuta']]), st => {
  store.set('playTeams', st.T);
  $('pGo').disabled = !st.ok();
  $('pHint').textContent = st.ok() ? lineupHint(st.T, PLAY_LABELS) + ' · 팀마다 ' + TEAM_MAX + '명까지' : '위에서 팀을 누르고 캐릭터를 골라요. 팀마다 1~' + TEAM_MAX + '명이에요.';
  if (curView === 'play') { hideCast(); teamScene(st.lineup()); }
});
const streak = () => store.get('streak', { cur: 0, best: 0 });
function heroSub() { const b = streak().best; $('heroSub').textContent = b ? '내 캐릭터로 직접 싸워요 · 최고 ' + b + '연승' : '내 캐릭터로 직접 싸워요'; }
function renderPlay() {
  play.render();
  $('pGo').disabled = !play.ok();
  $('pHint').textContent = play.ok() ? lineupHint(play.T, PLAY_LABELS) + ' · 팀마다 ' + TEAM_MAX + '명까지' : '위에서 팀을 누르고 캐릭터를 골라요. 팀마다 1~' + TEAM_MAX + '명이에요.';
  $('pDiff').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === playDiff)));
  envCards($('pEnv'), playEnv, id => { playEnv = id; store.set('quickEnv2', id); setTheme(previewEnv(id)); renderPlay(); });
}
$('pDiff').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { playDiff = b.dataset.v; store.set('playDiff', playDiff); renderPlay(); }));
$('pRandom').addEventListener('click', () => play.random());
// the foe's numbers move with the difficulty; they ride along in the saved fight, so a replay is the same fight
function diffOpts(foes) {
  const d = DIFF[playDiff] || DIFF.normal;
  if (d === DIFF.normal) return null;
  const o = { atk: {}, hp: {} };
  for (const f of foes) { o.atk[f] = d.atk; o.hp[f] = d.hp; }
  if (d.err) o.aiErr = { team: 1, p: d.err }; // 쉬움: the enemy presses a careless button now and then
  if (d.sharp) o.aiSharp = 1;                 // 어려움: and here it never wavers
  return o;
}
$('pGo').addEventListener('click', () => {
  if (!play.ok()) return;
  const L = play.lineup();
  launch(L, mahoOpts(diffOpts(L[1])), { kind: 'play', title: '대전', back: 'play', env: playEnv, manual: true, tags: playDiff === 'normal' ? [] : [DIFF[playDiff].name] });
});
