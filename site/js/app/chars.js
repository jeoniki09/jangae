'use strict';
/* ---------- characters: the 3D model, the codex and match-ups ---------- */
let chSel = IDS[0], chComp = null, chPose = 'stance'; // opens on the strongest (renderChars puts the 종합 순위's first here)
const COMPANIONS = { megumi: [['mahoraga', '최홍림']] };
// (V77) what the 미출시 tab lets slip about each locked fighter: a grade and a hint, never a name or a face
const LOCK_HINT = {
  megumi: '말 몇 마디로 남을 대신 싸우게 만들어요. 밤을 새우는 게 특기래요.',
  koyun: '왼손만 쓰는 사람이에요. 상대의 다음 수를 미리 읽는대요.',
  hochang: '공 하나로 코트를 지배하는 운동부예요. 높이 뛰는 걸 조심하세요.',
  jogo: '몸 하나로 다 해결하는 타입이에요. 어디선가 쇳소리가 들려요.',
  geto: '누군가의 상위 호환이라고 주장해요. 뭐든 삼켜 둔대요.',
  chaeho: '노력 없이 뭐든 해내는 사람이에요. 가끔 말도 안 되는 일이 터져요.',
  hongchan: '카메라를 손에서 놓지 않아요. 눈부심 주의.',
  hyungjin: '싸우는 동안에도 뭔가를 익혀요. 오래 끌수록 위험해요.',
};
const lockedIds = () => IDS.filter(LOCKED);
// (V5.4) the codex's tabs follow the 종합 순위: the average 1:1 win rate against whoever can be picked (avgOf, records.js)
const dexOrder = () => { const P = PLAY(); return matrix ? P.slice().sort((a, b) => avgOf(matrix, b) - avgOf(matrix, a) || P.indexOf(a) - P.indexOf(b)) : P; };
function renderModelCtl() {
  const box = $('mCtl'); box.textContent = '';
  if (chSel === 'rules' || chSel === 'locked') return;
  const poses = el('div', 'mrow');
  for (const [k, lab] of [['stance', '기본 자세'], ['show', '기술 자세'], ['win', '승리 포즈']]) {
    const b = el('button', 'chip-b', lab); b.type = 'button'; b.setAttribute('aria-pressed', String(chPose === k));
    b.addEventListener('click', () => { chPose = k; applyModelPose(); renderModelCtl(); });
    poses.append(b);
  }
  const spin = el('button', 'chip-b', turntable && turntable.spin ? '회전 멈춤' : '회전'); spin.type = 'button';
  spin.addEventListener('click', () => { if (turntable) turntable.spin = turntable.spin ? 0 : 0.35; renderModelCtl(); });
  poses.append(spin);
  box.append(poses);
  const comps = COMPANIONS[chSel];
  if (comps) {
    const row = el('div', 'mrow');
    for (const [k, lab] of comps) {
      const b = el('button', 'chip-b', lab); b.type = 'button'; b.setAttribute('aria-pressed', String(chComp === k));
      b.addEventListener('click', () => { chComp = chComp === k ? null : k; renderModelCtl(); hideCast(); measureInsets(); applyView(); modelScene(chSel); applyModelPose(); });
      row.append(b);
    }
    box.append(row);
  }
}
function applyModelPose() {
  const f = F[chSel]; if (!f || !f.on) return;
  f.aura = null; f.expr('normal', 1);
  amberLook(F.kashimo, chSel === 'kashimo' && chPose === 'show'); // 기술 자세 shows 환수호박
  if (chSel === 'nanami' && F.nanami.dressLvl !== (chPose === 'show' ? TUNE.dressMax : 0)) {
    // (V66) 기술 자세 shows the full 여장괴물: the dress, the horns and the bigger body, so the camera steps back to fit her
    F.nanami.setDress(chPose === 'show' ? TUNE.dressMax : 0, true);
    const b = bodyBox(F.nanami); if (F.nanami.dressLvl) b.h *= 1.06; // the horns stand above the head
    orbitFit([b], { el: 0.08, swing: 0, speed: 0, fov: 34, look: new V3(0, b.h * 0.5, 0) });
  }
  if (chPose === 'show') { f.to(P[SHOW_POSE[chSel]], 400); if (chSel !== 'kashimo') f.aura = { color: AURA_COL[chSel], rate: 40 }; f.expr('shout', 99999); }
  else if (chPose === 'win') f.to(P[WIN_POSE[chSel]], 500);
  else f.stance(400);
  const j = chSel === 'jaegyu' && DUO.j && DUO.j.on ? DUO.j : null; // (V78) 재원 beside him does the same: kick, 콜파머 세리머니, stand
  if (j) { j.aura = null; j.expr('normal', 1); if (chPose === 'show') { j.to(P.kickR || P[SHOW_POSE.jaegyu], 400); j.aura = { color: AURA_COL.jaegyu, rate: 30 }; } else if (chPose === 'win') j.to(P.coldCeleb, 500); else j.stance(400); }
}
function renderChars() {
  const tabs = $('chTabs'); tabs.textContent = '';
  const locked = lockedIds();
  if (chSel !== 'rules' && (chSel === 'locked' ? !locked.length : !IDS.includes(chSel) || LOCKED(chSel))) chSel = dexOrder()[0];
  for (const id of dexOrder().concat(locked.length ? ['locked'] : [], ['rules'])) {
    const b = el('button', 'ct' + (id === 'rules' || id === 'locked' ? ' rule' : '')); b.type = 'button'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(chSel === id));
    if (id === 'rules') { const a = el('span', 'av rule', '규'); b.append(a, el('span', '', '공통 규칙')); }
    else if (id === 'locked') b.append(el('span', 'av rule q', '?'), el('span', '', '미출시'));
    else { b.style.setProperty('--fc', FX[id].col); b.append(avatar(id), el('span', '', shortOf(id))); }
    b.addEventListener('click', () => { chSel = id; chComp = null; chPose = 'stance'; renderChars(); hideCast(); measureInsets(); applyView(); if (id !== 'rules' && id !== 'locked') modelScene(id); else rosterScene(); $('chScroll').scrollTop = 0; });
    tabs.append(b);
  }
  const hero = $('chHero'); hero.textContent = '';
  document.querySelectorAll('#chBody .fighter-card, #chBody .common').forEach(x => x.classList.remove('show'));
  const old = $('chExtra'); if (old) old.remove();
  renderModelCtl();
  if (chSel === 'rules') { hero.style.removeProperty('--fc'); document.querySelector('#chBody .common').classList.add('show'); return; }
  if (chSel === 'locked') {
    hero.style.removeProperty('--fc');
    const box = el('div', 'char-extra locked'); box.id = 'chExtra';
    const hd = el('div', 'ch'); hd.append(el('h3', '', '미출시 캐릭터 ' + locked.length + '명'), el('p', 'hint', '아직 공개되지 않은 캐릭터예요. 등급과 살짝 흘린 정보만 볼 수 있어요.'));
    const ul = el('ul', 'lk-list');
    for (const id of locked) {
      const li = el('li'), tx = el('div');
      tx.append(el('span', 'grade' + (GRADE[id] === '특급' ? ' sp' : ''), GRADE[id] || '?'), el('p', '', LOCK_HINT[id] || '아직 아무것도 알려지지 않았어요.'));
      li.append(el('span', 'lk-pic', '?'), tx); ul.append(li);
    }
    box.append(hd, ul); $('chBody').prepend(box);
    return;
  }
  const id = chSel, c = CHAR[id];
  hero.style.setProperty('--fc', FX[id].col); hero.style.setProperty('--fh', FX[id].hi);
  const hx = el('div', 'hx');
  const jp = el('small', '', FX[id].jp);
  // the name can be changed here; it shows everywhere (HUD, captions, records)
  const nm = el('input', 'rename'); nm.type = 'text'; nm.value = names[id]; nm.maxLength = 10; nm.setAttribute('aria-label', '이름 바꾸기');
  nm.addEventListener('input', () => {
    names[id] = nm.value.trim() || FX[id].name;
    try { localStorage.setItem(NAME_KEY, JSON.stringify(names)); } catch (err) { /* storage unavailable */ }
    const tab = $('chTabs').querySelector('[aria-selected="true"] span:last-child'); if (tab) tab.textContent = shortOf(id);
    const cn = $('codexName-' + id); if (cn) cn.textContent = names[id];
  });
  nm.addEventListener('keydown', ev => { if (ev.key === 'Enter') nm.blur(); });
  hx.append(jp, nm); if (GRADE[id]) hx.append(el('span', 'grade' + (GRADE[id] === '특급' || GRADE[id] === '67급' ? ' sp' : ''), GRADE[id])); hx.append(el('p', '', TAGLINE[id]));
  let pic = el('div', 'pic'); pic.dataset.c = id;
  if (id === 'jaegyu') { // (V78) two people, two pictures: 규언 (안경) and 재원
    pic = el('div', 'pic-duo');
    for (const [c, n] of [['jaegyu', '규언'], ['jaegyuJ', '재원']]) { const w = el('div', 'pd'), p = el('div', 'pic'); p.dataset.c = c; w.append(p, el('small', '', n)); pic.append(w); }
  }
  hero.classList.toggle('duo', id === 'jaegyu');
  hero.append(pic, hx);
  const extra = el('div', 'char-extra'); extra.id = 'chExtra';
  const qs = el('div', 'qstats');
  const QS = id === 'jaegyu' // (V78) 재규: each of the two
    ? [['체력', '규언 ' + TUNE.duoHp + ' · 재원 ' + TUNE.duoHp], ['주력', '규언 ' + TUNE.duoCe.g[0] + '/' + TUNE.duoCe.g[1] + ' · 재원 ' + TUNE.duoCe.j[0] + '/' + TUNE.duoCe.j[1]], [rctName(id), '없음'], ['영역', '없음']]
    : [['체력', String(c.hp)], ['주력', c.ceMax ? c.ceStart + ' / ' + c.ceMax : '없음'], [rctName(id), c.rctMax ? c.rctMax + '번' : '없음'], ['영역', c.domain ? DOMAIN_KR[c.domain] : '없음']];
  qs.classList.toggle('duo', id === 'jaegyu');
  for (const [k, v] of QS) {
    const d = el('div'); d.append(el('small', '', k), el('b', '', v)); qs.append(d);
  }
  extra.append(qs);
  const card = $('card-' + id); if (card) card.classList.add('show');
  if (matrix && matrix[id]) {
    const opp = PLAY().filter(x => x !== id && matrix[id][x] !== undefined).sort((x, y) => matrix[id][y] - matrix[id][x]);
    const hard = GRADE_OF[id] === 0 ? opp : opp.filter(x => GRADE_OF[x] !== 0); // (V77) below 특급, losing to a 특급 goes without saying
    const mu = el('section', 'card'); const mh = el('div', 'ch'); mh.append(el('h3', '', '상성'), el('p', 'hint', '1:1 승률이에요.'));
    const grid = el('div', 'matchups');
    for (const [lab, list] of [['강한 상대', opp.slice(0, 3)], ['어려운 상대', hard.slice(-3).reverse()]]) {
      const box = el('div', 'mu'), ul = el('ul');
      box.append(el('small', '', lab));
      for (const o of list) { const li = el('li'); li.title = names[o]; li.append(avatar(o), el('span', '', shortOf(o)), el('em', '', pct(matrix[id][o]))); ul.append(li); }
      box.append(ul); grid.append(box);
    }
    mu.append(mh, grid);
    extra.append(mu);
  }
  $('chBody').prepend(extra);
}

/* ---------- 도감: 캐릭터 · 승률 · 기록 ---------- */
let dexTab = 'char';
const DEX_SUB = { char: '캐릭터 소개와 기술, 상성', rate: '종합 순위와 1:1 승률, 두 캐릭터 비교', rec: '내 기록과 명장면, 최근 전투' };
function renderDex() {
  document.querySelectorAll('#vDex .tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === dexTab)));
  document.querySelectorAll('#vDex .pane').forEach(p => { p.hidden = p.dataset.pane !== dexTab; });
  $('dSub').textContent = DEX_SUB[dexTab];
  $('mCtl').hidden = dexTab !== 'char';
  if (dexTab === 'char') renderChars();
  else if (dexTab === 'rate') { renderRate(); renderCmp(); }
  else { renderRec(); renderSaves(); }
}
function dexScene() {
  if (dexTab === 'char') { if (chSel !== 'rules' && chSel !== 'locked') { modelScene(chSel); applyModelPose(); } else rosterScene(); }
  else if (dexTab === 'rate') pairScene(cmp.a, cmp.b);
  else rosterScene();
}
document.querySelectorAll('#vDex .tab').forEach(t => t.addEventListener('click', () => {
  if (dexTab === t.dataset.tab) return;
  dexTab = t.dataset.tab; renderDex(); hideCast(); measureInsets(); applyView(); dexScene(); $('chScroll').scrollTop = 0;
}));

/* ---------- (V78) the codex panel's handle: drag it up to read more, back down to see the model; a tap switches between the two ---------- */
(() => {
  const g = $('dGrab'), hole = document.querySelector('#vDex .hole');
  if (!g || !hole) return;
  const LO = 56;                                                       // dragged all the way up: a strip of the stage stays in view
  const def = () => Math.max(200, window.innerHeight * 0.36);          // where it starts (V76's)
  const hi = () => Math.max(def(), window.innerHeight * 0.62);         // dragged down: the panel still shows its tabs
  const now = () => hole.getBoundingClientRect().height;
  const mark = () => { const t = (def() - now()) / Math.max(1, def() - LO); g.setAttribute('aria-valuenow', String(Math.round(Math.max(0, Math.min(1, t)) * 100))); };
  const set = px => {
    if (px === null) { hole.style.flexBasis = ''; hole.style.minHeight = ''; } else { hole.style.flexBasis = Math.round(px) + 'px'; hole.style.minHeight = '0px'; }
    hole.classList.toggle('tiny', px !== null && px < 150); // too little picture for the pose buttons: they step aside
  };
  const settle = () => setTimeout(() => { measureInsets(); applyView(); mark(); }, 240);
  let drag = null;
  g.addEventListener('pointerdown', ev => { drag = { y: ev.clientY, h: now(), moved: false }; g.classList.add('on'); hole.classList.add('dragging'); try { g.setPointerCapture(ev.pointerId); } catch (err) { /* old browsers */ } ev.preventDefault(); });
  g.addEventListener('pointermove', ev => {
    if (!drag) return;
    const dy = ev.clientY - drag.y;
    if (Math.abs(dy) > 5) drag.moved = true;
    if (drag.moved) { set(Math.max(LO, Math.min(hi(), drag.h + dy))); measureInsets(); applyView(); }
  });
  const end = () => {
    if (!drag) return;
    const tap = !drag.moved; drag = null;
    g.classList.remove('on'); hole.classList.remove('dragging');
    if (tap) set(now() > (def() + LO) / 2 ? LO : null);           // a tap: open it right up, or put it back
    else if (Math.abs(now() - def()) < 24) set(null);                // let go near the start: snap back to it
    settle();
  };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  g.addEventListener('keydown', ev => {
    const k = ev.key;
    if (k !== 'ArrowUp' && k !== 'ArrowDown' && k !== 'Enter' && k !== ' ' && k !== 'Home' && k !== 'End') return;
    ev.preventDefault();
    if (k === 'Enter' || k === ' ') set(now() > (def() + LO) / 2 ? LO : null);
    else if (k === 'Home') set(LO); else if (k === 'End') set(null);
    else set(Math.max(LO, Math.min(hi(), now() + (k === 'ArrowUp' ? -60 : 60))));
    settle();
  });
  window.addEventListener('resize', () => { if (hole.style.flexBasis) set(Math.max(LO, Math.min(hi(), now()))); });
})();
