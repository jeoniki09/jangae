'use strict';
/* ---------- V50.3 업적: small goals across fights, kept in this browser (store 'feats': id → when it was earned).
   Checked when a fight ends (battle.js finishBattle), when a highlight is saved (records.js), when 1000판 finishes (sim.js)
   and when a watched tournament gets its champion (tour.js). A replay never counts. ---------- */
// (V66) 67급 하율 stands above 특급
const gradeRank = id => (GRADE_67.has(id) ? -1 : GRADE_N[id]);
// (V81) only the 8 hard ones are left (the user's list): 한길잡기 is new; the rest were cut, their saved marks are simply no longer shown
const FEATS = [
  // played by you (직접 대전): your side is the first team
  { id: 'hangil', k: '길', name: '한길잡기', how: '특급 없이, 한길 혼자인 팀 이기기', test: c => c.won && c.foes.length === 1 && c.foes[0] === 'gojo' && c.mine.every(id => gradeRank(id) > 0) },
  { id: 'streak10', k: '패', name: '10연승', how: '직접 대전에서 10번 연속 이기기', test: c => c.won && c.streak >= 10 },
  { id: 'comeback', k: '역', name: '역전승', how: '체력이 크게 밀리다가 이기기', test: c => c.won && c.behind <= -0.4 },
  { id: 'perfect', k: '완', name: '완벽한 승리', how: '모두 체력 80% 이상 남기고 이기기', test: c => c.won && c.mine.every(id => c.frac(id) >= 0.8) },
  { id: 'clutch', k: '위', name: '기사회생', how: '남은 체력 10% 이하로 이기기', test: c => c.won && c.up.length > 0 && c.up.every(id => c.frac(id) <= 0.1) },
  { id: 'underdog', k: '약', name: '약자의 반란', how: '1:1에서 등급이 더 높은 상대 이기기', test: c => c.won && c.mine.length === 1 && c.foes.length === 1 && gradeRank(c.mine[0]) > gradeRank(c.foes[0]) },
  { id: 'ko3', k: '싹', name: '싹쓸이', how: '한 캐릭터가 한 판에 3명 쓰러뜨리기', test: c => c.mine.some(id => c.st[id] && c.st[id].kos >= 3) },
  { id: 'bf3', k: '크', name: '크리티컬 장인', how: '한 판에 우리 팀이 크리티컬 3번', test: c => c.bf >= 3 }
];
const hasFeat = id => !!store.get('feats', {})[id];
function earnFeat(f) { const m = store.get('feats', {}); m[f.id] = Date.now(); store.set('feats', m); return f; }
// the counted ones that have just reached their number
function checkCounters() {
  const got = [];
  for (const f of FEATS) if (f.need && !hasFeat(f.id) && f.have() >= f.need()) got.push(earnFeat(f));
  return got;
}
// what a finished fight tells: whose side won, who is still up and with how much, 크리티컬, 영역 대결, knock-outs
function featCtx(end) {
  const side = battle.side, mine = battle.L[side], foes = battle.L[1 - side];
  const last = end.s || (battle.ev[battle.ev.length - 2] || {}).s || {};
  const frac = id => (last[id] ? Math.max(0, last[id].hp) / last[id].maxHp : 0);
  // how far behind your side ever was: your share of HP left minus theirs, at its worst (−0.4: 40%p down)
  const share = (s, t) => { let h = 0, m = 0; for (const id of t) if (s[id]) { h += Math.max(0, s[id].hp); m += s[id].maxHp; } return m ? h / m : 0; };
  let behind = 0; for (const e of battle.ev) if (e.s) behind = Math.min(behind, share(e.s, mine) - share(e.s, foes));
  return {
    behind,
    end, mine, foes, frac, won: end.w === side, streak: battle.streak || 0,
    st: battleStats(battle.ev, battle.L),
    up: mine.filter(id => last[id] && last[id].hp > 0),
    bf: mine.reduce((t, id) => t + ((end.bf && end.bf[id]) || 0), 0),
    clashWon: battle.ev.some(e => e.t === 'clashWin' && mine.includes(e.w)), // (V66) a clash is settled later, by clashWin
    hard: (mode.tags || []).includes(DIFF.hard.name)
  };
}
function checkFeats(end) {
  if (!battle || battle.featsDone || mode.kind === 'replay' || !battle.ev || !battle.ev[0] || !battle.ev[0].s) return [];
  battle.featsDone = true;
  const got = [];
  if (battle.side !== null) {
    const c = featCtx(end);
    if (c.won) { const w = new Set(store.get('featWins', [])); for (const id of c.mine) w.add(id); store.set('featWins', [...w]); }
    for (const f of FEATS) if (f.test && !hasFeat(f.id) && f.test(c)) got.push(earnFeat(f));
  } else store.set('featWatch', store.get('featWatch', 0) + 1); // watched to the end (AI 매칭, 토너먼트, 1000판 대진)
  return got.concat(checkCounters());
}
// a card drops in at the top for each new one, one after another
function featToast(list) {
  if (!list || !list.length) return;
  const box = $('featToast');
  list.forEach((f, i) => setTimeout(() => {
    const t = el('div', 'ft');
    const k = el('span', 'ft-k', f.k); k.setAttribute('aria-hidden', 'true');
    const tx = el('div', 'ft-t'); tx.append(el('small', '', '업적 달성'), el('b', '', f.name));
    t.append(k, tx); box.append(t);
    snd('tick');
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), REDUCE ? 0 : 400); }, 3200);
  }, i * (REDUCE ? 200 : 700)));
}
// the list in 도감 → 기록
function renderFeats() {
  const box = $('featList'); if (!box) return;
  box.textContent = '';
  const m = store.get('feats', {});
  let n = 0;
  for (const f of FEATS) {
    const on = !!m[f.id]; if (on) n++;
    const d = el('div', 'feat' + (on ? ' on' : ''));
    const k = el('span', 'fk', f.k); k.setAttribute('aria-hidden', 'true');
    const tx = el('div', 'fx'); tx.append(el('b', '', f.name), el('small', '', f.how));
    d.append(k, tx);
    const tail = on ? when(m[f.id]).split(' ')[0] : f.need ? Math.min(f.have(), f.need()) + '/' + f.need() : '';
    if (tail) d.append(el('span', 'fv', tail));
    d.setAttribute('aria-label', f.name + (on ? ' · 달성' : ' · 아직') + ' — ' + f.how);
    box.append(d);
  }
  $('featNote').textContent = n + ' / ' + FEATS.length + ' 달성';
}
