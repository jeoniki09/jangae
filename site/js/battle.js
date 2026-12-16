'use strict';
/* ---------- the arena for a fight ----------
   One arena per fight, never changed mid-fight. '무작위' picks one from the seed, so a replay of the same seed
   is in the same place. (Old saves may say 'cycle': that means the same as 'random'.) */
function pickArena(seed, env) {
  if (env !== 'random' && env !== 'cycle') return ENV[env] ? env : 'school';
  let x = (seed ^ 0x9e3779b9) >>> 0 || 1;
  x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0;
  return ENVS[x % ENVS.length].id;
}
function showWhere(id) { $('where').textContent = envOf(id).name; }

/* ---------- a fight: run the engine, stage its events, stop for the player's pick ---------- */
let battle = null, pickCancel = null, pickResolve = null, pickFoe = null;
let mode = { kind: 'quick', title: '빠른 대전', back: 'quick', env: 'school', tags: [] };
const dockEl = $('dock'), skillsEl = $('skills'), skRow = $('skRow'), resultEl = $('result');

function clearStage() {
  clearFx(); clearDecals(); dropSimple(); letterbox(false); $('vs').hidden = true; $('game').classList.remove('danger');
  cutEl.hidden = true; numsEl.textContent = ''; flashEl.className = '';
  for (const k of Object.keys(lastChips)) delete lastChips[k];
  clock.slow = 1; clock.stopUntil = 0;
  camFree(); cam.side = 1;
  RIKA.busy = false;
}
function cancelPick() { hideTip(); if (pickCancel) { const c = pickCancel; pickCancel = null; c(); } }
const runOpts = () => Object.assign({}, battle.opts || {}, battle.ctl ? { ctl: battle.ctl } : {});
// a fight from the menus: L lineup, opts engine options, m: { kind, title, back, env, tags, manual, seed, picks, match }
function launch(L, opts, m) {
  mode = Object.assign({ kind: 'quick', title: '빠른 대전', back: 'quick', env: 'school', tags: [] }, m || {});
  inkWipe();
  showScreen('battle');
  startBattle(L, opts, mode.seed, mode.picks);
}
async function startBattle(L, opts, seed, picks) {
  abortAll(); cancelPick();
  const id = runId;
  resultEl.hidden = true; $('sim').hidden = true; dockEl.hidden = false; hudEl.hidden = false;
  clearStage(); seenCut.clear();
  if (seed === undefined || seed === null) seed = (Math.random() * 4294967296) >>> 0;
  const arena = LITE ? 'lite' : pickArena(seed, mode.env); // (V62) 최적화 모드 fights on its own stage
  stageLineup(L, arena);
  showWhere(arena);
  buildHud(L);
  au(); bgm(true);
  const manual = !!mode.manual && mode.kind !== 'replay';
  const ctl = manual ? { teams: [0], picks: [], auto: false } : picks ? { teams: [0], picks: picks.slice(), auto: true } : null;
  battle = { seed, L: L.map(t => t.slice()), opts: opts || null, ctl, side: manual ? 0 : null, res: null, ev: null, done: false, recorded: false, arena };
  battle.res = simulate(seed, false, battle.L, runOpts());
  battle.ev = battle.res.ev.slice();
  for (const fid of ST.on) F[fid].ringOn = manual && teamOfFighter(fid) === 0 ? 1 : 0;
  // the skill panel keeps its space for the whole fight, so the picture never jumps
  skillsEl.hidden = !manual; dockEl.classList.remove('wait');
  lastFace = null; lastCount = 6;
  if (manual) renderSkills(null);
  $('bTitle').textContent = mode.title + (mode.tags && mode.tags.length ? ' · ' + mode.tags.join(' · ') : '');
  requestAnimationFrame(resize);
  hudSet(battle.ev[0].s, 0);
  { const s0 = battle.ev[0].s; if (s0 && s0.sukuna && F.sukuna && F.sukuna.on) F.sukuna.setFour(s0.sukuna.evo >= FOUR_AT, true); } // 극단적인 능력 starts him changed
  setCap(null, '결전 준비', battle.L.map(t => t.map(x => names[x]).join(' · ')).join('  VS  '));
  ST.live = true;
  try {
    let i = 0;
    while (true) {
      if (id !== runId) return;
      if (i >= battle.ev.length) {
        if (!battle.res.pending) break;
        const pk = await askPick(battle.res.pending);
        if (id !== runId || !pk) return;
        battle.ctl.picks.push(pk);
        battle.res = simulate(battle.seed, false, battle.L, runOpts());
        for (let j = battle.ev.length; j < battle.res.ev.length; j++) battle.ev.push(battle.res.ev[j]);
        continue;
      }
      const e = battle.ev[i++]; battle.at = i;
      deckWatch(e);
      await perform(e, battle.side === null ? undefined : battle.side);
      if (e.t !== 'end') await wait(e.t === 'act' || e.t === 'aoe' ? 110 : 60);
    }
    if (id !== runId) return;
    battle.done = true; ST.live = false;
    finishBattle(battle.ev[battle.ev.length - 1]);
  } catch (err) {
    if (err !== ABORT) console.error(err);
  }
}

/* ---------- the player's turn: a hand of talismans ---------- */
// one brush glyph per technique, written on its talisman
// (V79) the big letter on a talisman: the first letter of its Korean name (no kanji)
const SK_K = { simple: '간', ignore: '무', domain: '영' }; // (V87) the answer to an enemy domain; (V5.3) 영역전개's own letter
const skK = mv => { if (SK_K[mv]) return SK_K[mv]; const n = META[mv] ? String(META[mv].ko || META[mv].kr).replace(/[^가-힣A-Za-z0-9]/g, '') : ''; return n ? n[0] : '부'; };
const BASIC_MV = new Set(['strike', 'claw', 'slash', 'blunt', 'hammer', 'fist', 'mstrike', 'paw', 'rod', 'gfist', 'jfist', 'pen', 'dribble', 'stick', 'tap', 'bag', 'butt', 'jab', 'liftG', 'liftJ']);
const UTIL_MV = new Set(['rct', 'rest', 'amp', 'ampOff']);
// a shorter name where the full one won't fit on a talisman (the full name stays in its label)
const CARD_NAME = { blue: '용암', red: '피스톤', world: '한 달 몸', selfPurple: '폭탄 블록', claw: '겨드랑이', fuga: '양말 투척', slash: '정강이', speech: '고함', rika: '어퍼컷', ratio: '여장', collapse: '러시아 형', blunt: '립스틱',
  pen: '샤프', quiz: '쪽지 시험', book: '문제집', exam: '수능', dribble: '드리블', cross: '크로스', stick: '셀카봉', flash: '플래시', mirror: '거울', copycat: '따라 하기', first: '1등', prodigy: '재능 폭발', hammer: '광대뼈', drum: '통 폭탄', paw: '통 던지기', belly: '통 가두기', cloud: '학폭', spear: '이어폰', gaslight: '가스라이팅', uzumaki: '역류', jfist: '근육 펀치', insects: '드롭킥', erupt: '내려찍기', meteor: '바벨', rod: '기름 손', bolt: '짜기', thunder: '고름 레이저', wave: '피지 폭풍', amber: '대폭발',
  bag: '핸드백', heel: '하이힐', kiss: '뽀뽀 세례', twirl: '회오리', monster: '여장괴물', butt: '박치기', poke: '광대 찌르기', drill: '광대 드릴', rise: '광대 승천', missile: '광대 미사일' };
const MV_HINT = { strike: '기본 공격', claw: '기본 공격', slash: '기본 공격', blunt: '기본 공격', hammer: '자국 1개', fist: '기본 공격', mstrike: '기본 공격', nocare: '허둥대게', pcbang: '1턴 정지', gaslight: TUNE.gaslightTurns + '턴 대타',
  blue: '허둥대게', red: '밀어 날리기', purple: '큰 한 방', selfPurple: '자폭 위험', dismantle: '싸고 빠름', cleave: '강한 냄새', fuga: '불붙은 양말', world: '방어 무시',
  speech: '움직임 봉인', rika: '띄우기', beam: '거인 전용', copy: '기술 따라 하기', ratio: '급소 노리기', collapse: '전체 공격', nail: '자국 3개', hairpin: '자국 전부 폭발',
  resonance: '방어 무시', cloud: '방패·경감 무시', soul: '피해 경감 무시', spear: '기술 봉인', domain: '필중 영역', rct: '체력 회복', rest: '다음 턴 회복', amp: '방어 무시 타격', ampOff: '전연 풀기', paw: '기본 공격', belly: '정지 ' + Math.round(TUNE.bellyStun * 100) + '%', drum: '방어 관통', gorilla: '변신 + 던지기' , jfist: '기본 공격', insects: '근육통 남김', erupt: '근육통 · 띄우기', meteor: '큰 한 방 · 근육통',
  pen: '기본 공격', quiz: '허둥대게', book: '묵직한 한 방', exam: '큰 한 방', dribble: '기본 공격', cross: '정지 ' + Math.round(TUNE.crossStun * 100) + '%', three: '클린슛 ×' + TUNE.threeMult, dunk: '큰 한 방',
  stick: '기본 공격', flash: '정지 ' + Math.round(TUNE.flashStun * 100) + '%', mirror: '공격 반사', shot: '큰 한 방', tap: '기본 공격', copycat: '따라 하기', first: '허둥대게', prodigy: '큰 한 방',
  bag: '기본 공격', heel: '정지 ' + Math.round(TUNE.heelStun * 100) + '%', kiss: '흡수 ' + Math.round(TUNE.kissDrain * 100) + '%', twirl: '전체 · 정지 ' + Math.round(TUNE.twirlStun * 100) + '%', monster: '피해 감소 무시',
  butt: '기본 공격', poke: '방어 무시', drill: '방어력 −' + Math.round(TUNE.drillCut * 100) + '%', rise: '정지 ' + Math.round(TUNE.riseStun * 100) + '%', missile: '큰 한 방' };
const BIG_MV = new Set(['purple', 'selfPurple', 'fuga', 'world', 'beam', 'resonance', 'pcbang', 'domain', 'cloud', 'soul', 'rika', 'spear', 'hairpin', 'collapse', 'drum', 'gorilla', 'meteor', 'exam', 'dunk', 'shot', 'prodigy', 'monster', 'missile', 'twirl', 'rise']);
const DOMAIN_KR = { void: '모루 지옥', shrine: '쓰레기장', swords: '소인국', garden: '밤샘 피시방', volcano: '헬스장', court: '농구 코트', toilet: '오줌받아라', hell: '광대지옥', social: '사회주의' };
function mvLabel(o, me) {
  if (o.mv === 'domain') return '영역전개';
  if (o.mv === 'rct') return rctName(me);
  if (o.mv === 'rest') return '자연회복';
  if (o.mv === 'amp') return '영역전연';
  if (o.mv === 'ampOff') return '전연 해제';
  if (o.mv === 'copy') return '따라 하기';
  if (o.mv === 'simple') return '간이영역'; // (V87) the answer to an enemy domain
  if (o.mv === 'ignore') return '무시';
  return META[o.mv] ? META[o.mv].ko : o.mv;
}
function mvNote(o, me) {
  const M = MOVES[o.mv];
  if (o.mv === 'rct') { const r = me === 'yuta' ? TUNE.yutaHeal : TUNE.rctHeal; return '회복 ' + r[0] + '–' + r[1]; }
  if (o.mv === 'domain') return o.p == null ? DOMAIN_KR[CHAR[me].domain] : (o.vs ? '대결 승률 ' : '승률 ') + o.p + '%'; // (V89) answering a domain: the odds of 즉시 판정; (V5.3) opening mine: the odds if the enemy answers
  if (o.mv === 'simple') return '피해 −' + Math.round((1 - TUNE.simpleDmg) * 100) + '%';
  if (o.mv === 'ignore') return '그냥 받기';
  if (o.mv === 'claw') return '고정 ' + M.min; // (V66) 하율
  if (M && M.max > 0) return M.min + '–' + M.max;
  return MV_HINT[o.mv] || '';
}
const skUt = $('skUt');
let lastFace = null, pickedT = 0, lastCount = 6; // lastCount: cards in the last real hand (the face-down hand copies it)
// which paper a technique is written on
function paperOf(o, amped) {
  if (o.mv === 'domain' || o.mv === 'gaslight') return 'ult';
  if (o.mv === 'ignore') return 'basic';
  if (BASIC_MV.has(o.mv)) return 'basic';
  if (o.mv === 'amp' && amped) return 'big';
  if (BIG_MV.has(o.mv)) return 'big';
  return '';
}
// V61: the hand's target in a team fight, drawn by the share of HP left — two enemies: the lower 60%, the higher 40%;
// three: the lowest 50%, the middle 30%, the highest 20%. The pick carries the target, so a replay hits the same one.
const AIM_W = { 2: [0.6, 0.4], 3: [0.5, 0.3, 0.2] };
function aimFoe(foes, snap, u) {
  if (foes.length < 2) return foes[0];
  const frac = id => (snap && snap[id] ? snap[id].hp / snap[id].maxHp : 1);
  const ranked = foes.slice().sort((a, b) => frac(a) - frac(b)), w = AIM_W[ranked.length] || ranked.map(() => 1 / ranked.length);
  let r = u === undefined ? Math.random() : u, k = 0;
  while (k < ranked.length - 1 && r >= w[k]) { r -= w[k]; k++; }
  return ranked[k];
}
function renderSkills(p) {
  const me = p ? p.who : null;
  if (typeof hideTip === 'function') hideTip();
  clearTimeout(pickedT);
  skRow.textContent = ''; skUt.textContent = '';
  skillsEl.classList.remove('picked');
  skillsEl.classList.toggle('wait', !p);
  dockEl.classList.toggle('wait', !p); // (V5.2) off my turn the hand is hidden and the narration takes its place (it keeps its space, so nothing moves)
  if (!p) {
    // face down while the other side moves (invisible: they only hold the hand's height)
    $('skWho').textContent = '상대의 차례'; $('skSub').textContent = '부적을 길게 누르면 설명이 나와요';
    const lead = lastFace || (battle && battle.L[0][0]);
    if (lead) { skillsEl.style.setProperty('--c', CSSC[lead]); $('skFace').dataset.c = lead; }
    for (let n = 0; n < lastCount; n++) { const b = el('button', 'sk back'); b.type = 'button'; b.disabled = true; b.tabIndex = -1; const k = el('span', 'k', '부'); b.append(k); skRow.append(b); }
    for (let n = 0; n < 2; n++) { const b = el('button', 'ut back'); b.type = 'button'; b.disabled = true; b.tabIndex = -1; skUt.append(b); }
    return;
  }
  lastFace = me;
  skillsEl.classList.remove('myturn'); void skillsEl.offsetWidth; skillsEl.classList.add('myturn'); // the hand opens: its header lights up for a beat
  const snap = battle.ev[battle.ev.length - 1].s, s = snap[me], amped = p.opts.some(o => o.mv === 'ampOff');
  // only the basic strike left: why (V66: 하율 never has more; 고함 and 오줌 lock it too)
  const forced = p.opts.length !== 1 || me === 'sukuna' ? '' : s.bind > 0 ? '고함에 눌려 이번엔 기본 공격만 쓸 수 있어요' : s.burnout > 0 ? (s.pee === 'basic' ? '오줌을 맞아서 이번엔 기본 공격만 쓸 수 있어요' : '허둥대서 이번엔 기본 공격만 쓸 수 있어요') : '이번엔 기본 공격만 쓸 수 있어요';
  $('skFace').dataset.c = me;
  $('skWho').textContent = p.reply ? '상대 ' + shortOf(p.reply) + '의 영역전개!' : shortOf(me) + '의 차례'; // (V87) an enemy domain: how does this fighter answer?
  $('skSub').textContent = p.reply ? (p.opts.length > 2 ? '영역전개 · 간이영역 · 무시 중에 골라요' : '간이영역 · 무시 중에 골라요') : forced || (amped ? '영역전연 중이에요. 계속 두르거나 풀 수 있어요' : 'HP ' + Math.max(0, Math.round(s.hp)) + (CHAR[me].ceMax ? ' · 주력 ' + Math.round(s.ce) : '')); // (short, so a phone keeps the 주력 in view)
  skillsEl.style.setProperty('--c', CSSC[me]);
  // who to aim at (not picked by hand): drawn once for this hand, weighted by how much of its HP each enemy has left (aimFoe); its ring shows it
  pickFoe = aimFoe(p.foes, battle.ev[battle.ev.length - 1].s);
  // techniques as talismans; healing, resting and the amplification as small tags beside them
  const cards = [], tags = [];
  for (const o of p.opts) ((UTIL_MV.has(o.mv) && !(o.mv === 'amp' && amped)) ? tags : cards).push(o);
  { // V48: 평타, 능력1 … 능력4 in that order, then whatever isn't in a slot (the domain)
    const at = o => { const i = handSlot(me, o.mv === 'summon' ? 'gaslight' : o.mv); return i < 0 ? 9 : i; }; // (V77: 재원's hand too)
    cards.sort((a, b) => at(a) - at(b));
  }
  lastCount = Math.max(3, cards.length);
  let n = 0;
  for (const o of cards) {
    const b = el('button', 'sk pk ' + paperOf(o, amped));
    b.type = 'button'; b.style.setProperty('--n', n); b.style.setProperty('--c', CSSC[me]);
    const k = el('span', 'k', skK(o.mv));
    const nm = CARD_NAME[o.mv] || mvLabel(o, me);
    b.append(k, el('span', 'n' + (nm.replace(/\s/g, '').length >= 5 ? ' long' : ''), nm), el('span', 'c', o.on ? mvNote(o, me) : (o.why || '불가')));
    if (o.cost > 0) b.append(el('span', 'cost', String(o.cost)));
    if (!o.on) { const st = el('span', 'stamp', '봉인'); b.append(st); }
    if (n < 9) b.append(el('span', 'key', String(n + 1)));
    const si = handSlot(me, o.mv), slot = si === 0 ? '평타' : si > 0 ? '능력' + si : '';
    if (slot) { const sm = el('span', 'slot', '평①②③④'[si]); sm.setAttribute('aria-hidden', 'true'); b.append(sm); } // 평타, 능력1–4 (the full name is in the label)
    b.setAttribute('aria-label', (slot ? '[' + slot + '] ' : '') + mvLabel(o, me) + (mvNote(o, me) ? ' — ' + mvNote(o, me) : '') + (o.cost > 0 ? ', 주력 ' + o.cost : '') + (o.on ? '' : ' (' + (o.why || '불가') + ')'));
    b._o = o; b._me = me; // (held down, it shows what it does: showTip)
    b.disabled = !o.on;
    b.addEventListener('click', () => choose(o, p, b));
    skRow.append(b); n++;
  }
  for (const o of tags) {
    const b = el('button', 'ut pk' + (o.mv === 'rct' || o.mv === 'rest' ? ' heal' : ''));
    b.type = 'button'; b.style.setProperty('--n', n); b.style.setProperty('--c', CSSC[me]);
    const k = el('span', 'k', skK(o.mv));
    const tx = el('span', 'n', mvLabel(o, me));
    tx.append(el('small', '', o.on ? mvNote(o, me) : (o.why || '불가')));
    b.append(k, tx);
    if (o.cost > 0) b.append(el('span', 'cost', String(o.cost)));
    if (n < 9) b.append(el('span', 'key', String(n + 1)));
    b.setAttribute('aria-label', mvLabel(o, me) + (mvNote(o, me) ? ' — ' + mvNote(o, me) : '') + (o.cost > 0 ? ', 주력 ' + o.cost : '') + (o.on ? '' : ' (' + (o.why || '불가') + ')'));
    b._o = o; b._me = me;
    b.disabled = !o.on;
    b.addEventListener('click', () => choose(o, p, b));
    skUt.append(b); n++;
  }
}
// V50.3: hold a talisman down (or rest the mouse on it) to read what it does — the 도감's own entry for it (so the words and the
// numbers are the codex's), and why it is sealed. Sealed talismans let the pointer through to the hand, so they can be read too.
const skTip = el('div', 'sk-tip'); skTip.hidden = true; skTip.setAttribute('role', 'tooltip'); $('game').append(skTip);
let tipT = 0, tipOn = null, tipHeld = false, tipPress = null;
function codexEntry(me, o) {
  const card = $('card-' + me), own = card ? [...card.querySelectorAll('.abil li')] : [];
  const common = [...document.querySelectorAll('#chBody .abil li')].filter(li => !li.closest('.fighter-card'));
  const name = li => (li.querySelector('b') || {}).textContent || '', meta = li => (li.querySelector('.ab-meta') || {}).textContent || '';
  const si = handSlot(me, o.mv === 'summon' ? 'gaslight' : o.mv);
  if (si >= 0) { const tag = si === 0 ? '평타' : '능력' + si, hit = own.find(li => meta(li).startsWith(tag)); if (hit) return hit; }
  if (o.mv === 'domain') return own.find(li => name(li).startsWith('영역전개')) || null;
  if (o.mv === 'rct') return own.find(li => meta(li).startsWith('반전술식')) || own.find(li => name(li).startsWith(rctName(me))) || null;
  const label = o.mv === 'ampOff' ? '영역전연' : mvLabel(o, me);
  return own.find(li => name(li).startsWith(label)) || common.find(li => name(li).startsWith(label)) || null;
}
function showTip(b) {
  const o = b._o, me = b._me; if (!o || !me) return;
  const li = codexEntry(me, o);
  skTip.textContent = '';
  const h = el('div', 'tip-h'); h.append(el('b', '', li ? (li.querySelector('b') || {}).textContent : mvLabel(o, me)));
  skTip.append(h);
  const meta = li ? (li.querySelector('.ab-meta') || {}).textContent : [mvNote(o, me), o.cost > 0 ? '주력 ' + o.cost : ''].filter(Boolean).join(' · ');
  if (meta) skTip.append(el('div', 'tip-m', meta));
  const p = li && li.querySelector('p'); if (p) skTip.append(el('p', '', p.textContent));
  if (!o.on) skTip.append(el('div', 'tip-w', '지금은 못 써요 · ' + (o.why || '불가')));
  skTip.style.setProperty('--c', CSSC[me]);
  skTip.hidden = false; tipOn = b;
  // above the hand, over the talisman, inside the screen
  const r = b.getBoundingClientRect(), deck = skillsEl.getBoundingClientRect(), w = skTip.offsetWidth, hh = skTip.offsetHeight;
  const x = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8), y = Math.max(8, Math.min(r.top, deck.top + 30) - hh - 8);
  skTip.style.left = x + 'px'; skTip.style.top = y + 'px';
}
function hideTip() { clearTimeout(tipT); tipT = 0; tipOn = null; skTip.hidden = true; }
const tipCardAt = (x, y) => [...skillsEl.querySelectorAll('.pk')].find(b => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
skillsEl.addEventListener('pointerdown', ev => {
  hideTip(); tipHeld = false;
  if (skillsEl.classList.contains('wait') || skillsEl.classList.contains('picked')) return;
  const b = tipCardAt(ev.clientX, ev.clientY); if (!b) return;
  tipPress = { x: ev.clientX, y: ev.clientY, b };
  tipT = setTimeout(() => { tipT = 0; tipHeld = true; showTip(b); }, 420);
});
skillsEl.addEventListener('pointermove', ev => {
  if (tipPress && Math.hypot(ev.clientX - tipPress.x, ev.clientY - tipPress.y) > 12) { clearTimeout(tipT); tipT = 0; } // a drag, not a hold
  if (ev.pointerType !== 'mouse' || tipPress) return;
  const b = skillsEl.classList.contains('wait') ? null : tipCardAt(ev.clientX, ev.clientY);
  if (b === tipOn || (b && tipT && b === tipPress)) return;
  hideTip();
  if (b) tipT = setTimeout(() => { tipT = 0; showTip(b); }, 650);
});
const tipUp = () => { tipPress = null; if (tipT) { clearTimeout(tipT); tipT = 0; } if (tipHeld) setTimeout(() => { hideTip(); tipHeld = false; }, 250); }; // (the click that follows the release comes first, and is swallowed)
skillsEl.addEventListener('pointerup', tipUp); skillsEl.addEventListener('pointercancel', tipUp);
skillsEl.addEventListener('pointerleave', () => { tipPress = null; hideTip(); });
skillsEl.addEventListener('click', ev => { if (tipHeld) { tipHeld = false; ev.stopPropagation(); ev.preventDefault(); } }, true); // the hold was for reading, not for picking
skillsEl.addEventListener('contextmenu', ev => ev.preventDefault());
// while the hand is face down, its header says whose move is playing out
const WATCH_T = new Set(['act', 'aoe', 'domain', 'clash', 'summon', 'rct', 'rest', 'core']);
let watchE = null;
function deckWatch(e) {
  if (!battle || battle.side === null || pickResolve || !e || !WATCH_T.has(e.t) || !F[e.a]) return;
  watchE = e;
  if (!skillsEl.classList.contains('wait')) return;
  const mine = battle.L[battle.side].includes(e.a);
  $('skFace').dataset.c = e.a; skillsEl.style.setProperty('--c', CSSC[e.a]);
  $('skWho').textContent = mine ? shortOf(e.a) + '의 기술' : '상대 ' + shortOf(e.a) + '의 차례';
  $('skSub').textContent = mine ? '고른 부적이 발동하는 중이에요' : '부적을 길게 누르면 설명이 나와요';
}
function askPick(p) {
  return new Promise(res => {
    pickResolve = res;
    pickCancel = () => { pickResolve = null; res(null); };
    renderSkills(p);
    hudTurn(p.who);
    for (const id of ST.on) F[id].ringOn = id === p.who ? 1 : teamOfFighter(id) === 0 ? 0.35 : 0;
    if (p.foes.length > 1 && pickFoe && F[pickFoe]) F[pickFoe].ringOn = 0.6; // the one this turn's blow will go to
    if (p.opts.length === 1 && p.opts[0].on) { const id = runId; wait(900).then(() => { if (id === runId && pickResolve === res) choose(p.opts[0], p); }).catch(() => {}); }
    camSideFor(p.who);
    snd('turn');
  });
}
function choose(o, p, btn) {
  hideTip();
  if (!pickResolve) return;
  const r = pickResolve; pickResolve = null; pickCancel = null;
  snd('tick');
  // the chosen talisman gets the seal, the rest fall back, then the hand turns face down
  const b = btn || [...skillsEl.querySelectorAll('.pk')].find(x => !x.disabled);
  if (b) {
    const st = b.querySelector('.stamp') || b.appendChild(el('span', 'stamp'));
    st.textContent = '발동';
    b.classList.add('chosen'); skillsEl.classList.add('picked');
    skillsEl.querySelectorAll('.pk').forEach(x => { x.disabled = true; });
    b.disabled = false; b.tabIndex = -1;
  }
  clearTimeout(pickedT);
  watchE = null;
  pickedT = setTimeout(() => { if (!pickResolve) { renderSkills(null); deckWatch(watchE); } }, REDUCE ? 60 : 420);
  for (const id of ST.on) F[id].ringOn = teamOfFighter(id) === 0 ? 1 : 0;
  r({ mv: o.mv, k: o.k, op: pickFoe || p.foes[0] });
}
document.addEventListener('keydown', ev => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (pickResolve && /^[1-9]$/.test(ev.key)) {
    const b = skillsEl.querySelectorAll('.pk')[Number(ev.key) - 1];
    if (b && !b.disabled) { ev.preventDefault(); b.click(); }
  } else if ((ev.key === 'p' || ev.key === 'P') && curView === 'battle') togglePause();
  else if (ev.key === 'Escape' && !$('sim').hidden) $('sim').hidden = true;
});

/* ---------- the end of a fight ---------- */
function finishBattle(end) {
  recordBattle(end);
  if (mode.kind === 'tour') tourResult(end);
  const got = checkFeats(end); // V50.3 업적 (app/feats.js)
  showResult(end);
  featToast(got);
}
function showResult(end) {
  const w = battle.L[end.w], lead = w[0];
  const mine = battle.side !== null;
  const won = mine ? end.w === battle.side : true;
  resultEl.style.setProperty('--c', CSSC[lead]);
  resultEl.classList.toggle('lose', mine && !won);
  const face = $('rsFace'); face.dataset.c = lead;
  $('rsK').textContent = won ? '승' : '패';
  $('rsTitle').textContent = mine ? (won ? '승리' : '패배') : w.map(shortOf).join(' · ') + ' 승리';
  $('rsName').textContent = mine ? w.map(x => names[x]).join(' · ') + '의 승리' + (won && battle.streak > 1 ? ' · ' + battle.streak + '연승' : '') : FX[lead].quoteKr;
  const bf = end.bf ? Object.values(end.bf).reduce((a, b) => a + b, 0) : 0;
  { // three small tiles: how long, what ended it, how many 크리티컬
    const box = $('rsStats'); box.textContent = '';
    const tile = (k, v) => { const sp = el('span', 'rs-tile'); sp.append(el('small', '', k), el('b', '', v)); box.append(sp); };
    tile('길이', end.turns + '턴');
    tile('결정타', end.fin === 'decision' ? '판정' : (end.by ? shortOf(end.by) + '의 ' : '') + (FIN[end.fin] || end.fin));
    tile('크리티컬', bf + '회');
  }
  showBoard(end);
  { // a replay runs under today's rules: say so when it didn't end the way it was saved
    const sv = mode.kind === 'replay' && mode.saved, off = !!sv && (sv.w !== end.w || sv.turns !== end.turns), note = $('rsNote');
    if (note) { note.hidden = !off; note.textContent = off ? (sv.v ? verName(sv.v) : '이전 버전') + '에서 저장한 기록이에요. 그때와 규칙이 달라져서 지금 규칙으로는 다르게 흘러갔어요.' : ''; }
  }
  const tm = mode.kind === 'tour';
  $('bAgain').hidden = tm; $('bTour').hidden = !tm; $('bSim').hidden = tm;
  $('bSave').disabled = false; $('bSave').textContent = '명장면 저장';
  skillsEl.hidden = true; dockEl.hidden = true; $('game').classList.remove('danger');
  resultEl.hidden = false;
  requestAnimationFrame(resize);
  (tm ? $('bTour') : $('bAgain')).focus({ preventScroll: true });
}
// V50.2: who did what over the fight, read from the engine's snapshots (each event against the one before it).
// dealt: HP taken off fighters (and 대하율) of the other side; taken / healed: a fighter's own HP going down / up;
// kos: the last one to take HP off a fighter before it fell. A blow that comes back (거울) counts for whoever sent it back.
const backOf = e => (e.back || 0) + (e.hits ? e.hits.reduce((t, h) => t + (h.back || 0), 0) : 0); // (V66) what a blow sent back at its thrower
function battleStats(ev, L) {
  const ids = L.flat(), team = {}, st = {}, last = {};
  L.forEach((t, ti) => t.forEach(id => { team[id] = ti; st[id] = { dealt: 0, taken: 0, healed: 0, kos: 0 }; }));
  const hpOf = x => Math.max(0, x ? x.hp : 0);
  const credit = (src, id, d, onSummon) => { if (src && st[src] && team[src] !== team[id]) { st[src].dealt += d; if (!onSummon) last[id] = src; } };
  let prev = null;
  for (const e of ev) {
    const s = e.s; if (!s) continue;
    if (prev) for (const id of ids) {
      const a = prev[id], b = s[id]; if (!a || !b) continue;
      const d = hpOf(a) - hpOf(b);
      if (d > 0) {
        st[id].taken += d;
        if (id !== e.a) credit(e.a, id, d);
        else if (e.mirror && e.d) credit(e.d, id, Math.min(d, e.mirror)); // 거울: part of his own blow came back at him
        else if (backOf(e) && st.nobara && team.nobara !== team[id]) credit('nobara', id, Math.min(d, backOf(e))); // (V66) 뾰족한 광대 · 광대지옥: 제웅's doing
        else last[id] = null; // his own doing (대폭발's end, a sore throat): nobody gets the knock-out for it
      } else if (d < 0) st[id].healed -= d;
      // the other side's 대하율 soaking it up still counts as damage done
      const sa = a.summons || [], sb = b.summons || [];
      for (const x of sa) {
        const y = sb.find(z => z.k === x.k), sd = Math.max(0, (x.hp || 0) - (y ? Math.max(0, y.hp || 0) : 0));
        if (sd > 0) { if (id !== e.a) credit(e.a, id, sd, true); else if (e.mirror && e.d) credit(e.d, id, Math.min(sd, e.mirror), true); }
      }
    }
    if (e.t === 'ko' && last[e.a]) st[last[e.a]].kos++;
    prev = s;
  }
  return st;
}
// the board under the result: a bar of damage dealt per fighter (winners first), knock-outs, the MVP
function showBoard(end) {
  const box = $('rsBoard'); box.textContent = '';
  if (!battle || !battle.ev || !battle.ev.length || !battle.ev[0].s) return;
  const st = battleStats(battle.ev, battle.L), last = battle.ev[battle.ev.length - 1].s || {};
  const ids = battle.L.flat(), top = Math.max(1, ...ids.map(id => st[id].dealt));
  const mvp = ids.reduce((m, id) => (st[id].dealt > st[m].dealt || (st[id].dealt === st[m].dealt && battle.L[end.w].includes(id) && !battle.L[end.w].includes(m)) ? id : m), ids[0]);
  const fmt = n => Math.round(n).toLocaleString('ko-KR');
  const row = id => {
    const r = el('div', 'rb-row' + (last[id] && last[id].hp <= 0 ? ' down' : '')); r.style.setProperty('--c', CSSC[id]);
    const bar = el('i', 'rb-bar'), fill = el('i'); fill.style.width = (st[id].dealt / top * 100).toFixed(1) + '%'; bar.append(fill);
    const v = el('span', 'rb-v', fmt(st[id].dealt));
    if (st[id].kos) v.append(el('small', '', '처치 ' + st[id].kos));
    if (id === mvp && st[id].dealt > 0) v.append(el('span', 'rb-mvp', 'MVP'));
    r.append(avatar(id), el('b', '', shortOf(id)), bar, v);
    r.title = names[id] + ' — 준 피해 ' + fmt(st[id].dealt) + ' · 받은 피해 ' + fmt(st[id].taken) + ' · 회복 ' + fmt(st[id].healed) + (st[id].kos ? ' · 처치 ' + st[id].kos : '');
    return r;
  };
  const sides = [battle.L[end.w], battle.L[1 - end.w]];
  box.classList.toggle('two', ids.length > 3);
  const head = el('div', 'rb-head'); head.append(el('span', '', '준 피해'), el('span', '', '처치 · 마지막 한 방'));
  box.append(head);
  if (ids.length > 3) for (const side of sides) { const col = el('div', 'rb-col'); for (const id of side) col.append(row(id)); box.append(col); }
  else for (const side of sides) for (const id of side) box.append(row(id));
}
function skipToEnd() {
  if (!battle || battle.done) return;
  abortAll(); cancelPick();
  if (battle.ctl && battle.res.pending) {
    battle.ctl.auto = true; // the AI plays the rest of your side
    battle.res = simulate(battle.seed, false, battle.L, runOpts());
    battle.ev = battle.res.ev.slice();
  }
  const end = battle.ev[battle.ev.length - 1];
  const last = battle.ev[battle.ev.length - 2] || end;
  clearFx(); letterbox(false); cutEl.hidden = true; dropSimple();
  setTheme(envBase);
  camFree(); clock.slow = 1; clock.stopUntil = 0;
  syncWorld(last.s, true);
  hudSet(end.s, end.n);
  for (const id of battle.L[1 - end.w]) if (!F[id].down) layDown(F[id], true);
  for (const id of battle.L[0].concat(battle.L[1])) if (F[id].down) layDown(F[id], true); // one caught mid-fall (V50.1: the knees go first) lies flat too
  for (const id of battle.L[end.w]) { const f = F[id]; if (!f.down) { f.hold = true; f.to(P[SPEC[id].win], 300).then(() => startCheer(f)); } }
  capEvent(end);
  battle.done = true; ST.live = false;
  finishBattle(end);
}

/* ---------- controls ---------- */
const SPEEDS = [0.5, 1, 2, 3];
$('bSpeed').addEventListener('click', () => {
  clock.speed = SPEEDS[(SPEEDS.indexOf(clock.speed) + 1) % SPEEDS.length];
  $('bSpeed').textContent = clock.speed + '×';
  store.set('speed', clock.speed);
});
function togglePause() { clock.paused = !clock.paused; $('bPause').textContent = clock.paused ? '계속' : '멈춤'; $('bPause').setAttribute('aria-pressed', String(clock.paused)); document.body.classList.toggle('paused', clock.paused); }
$('bPause').addEventListener('click', togglePause);
$('bSkip').addEventListener('click', skipToEnd);
function leaveBattle(to) {
  abortAll(); cancelPick();
  battle = null; ST.live = false;
  clearStage(); bgm(false);
  clock.paused = false; $('bPause').textContent = '멈춤'; $('bPause').setAttribute('aria-pressed', 'false'); document.body.classList.remove('paused');
  resultEl.hidden = true;
  inkWipe();
  showScreen(to || mode.back || 'home');
}
$('bMenu').addEventListener('click', () => leaveBattle());
$('bBack').addEventListener('click', () => leaveBattle());
$('bTour').addEventListener('click', () => leaveBattle('tour'));
$('bAgain').addEventListener('click', () => {
  if (!battle) return;
  // a replay plays out the same fight; anything else is a fresh seed
  const keep = mode.kind === 'replay' ? battle.seed : undefined;
  const picks = mode.kind === 'replay' ? mode.picks : undefined;
  startBattle(battle.L, battle.opts, keep, picks);
});
$('bSave').addEventListener('click', () => saveScene());
$('bSim').addEventListener('click', () => { if (battle) openSim(battle.L, battle.opts); });
