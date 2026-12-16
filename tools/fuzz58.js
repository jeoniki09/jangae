// node fuzz58.js <siteDir> <N> — random fights with every engine option mixed (sizes 1–3, awakened, hp/atk/ce ×, no domain/rct/bf/rest,
// bfRate, 주력 무한, who goes first, short turn caps, careless/sharp AI): exceptions, NaN, HP/주력 out of bounds, numbers not ×5,
// endings that don't add up (no end, a winner with nobody standing, a loser still standing before the cap), light ≠ full
const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js'); const N = +process.argv[3] || 5000;
const ids = E.CHAR_IDS; let seed = 12345; const r = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
const pick = a => a[Math.floor(r() * a.length)];
const bad = new Map(); const note = (k, v) => { bad.set(k, (bad.get(k) || { n: 0, ex: v })); bad.get(k).n++; };
const kinds = new Set(); let caps = 0, fights = 0;
for (let k = 0; k < N; k++) {
  const q = ids.slice(); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
  const a = 1 + Math.floor(r() * 3), b = 1 + Math.floor(r() * 3), L = [q.slice(0, a), q.slice(a, a + b)], all = L.flat();
  const o = {};
  if (r() < 0.3) { o.awaken = {}; for (const id of all) if (r() < 0.5) o.awaken[id] = true; }
  for (const key of ['hp', 'atk', 'ce']) if (r() < 0.2) { o[key] = {}; for (const id of all) if (r() < 0.5) o[key][id] = pick([0.5, 0.75, 1.5, 2]); }
  for (const key of ['noDomain', 'noRct', 'noBf', 'noRest', 'ceInf']) if (r() < 0.12) o[key] = true;
  if (r() < 0.1) o.bfRate = pick([0, 0.5, 2]);
  if (r() < 0.8) o.first = r() < 0.5 ? 0 : 1;
  if (r() < 0.1) o.turnCap = 5 + Math.floor(r() * 40);
  if (r() < 0.15) o.aiErr = { team: r() < 0.5 ? 0 : 1, p: 0.25 };
  if (r() < 0.15) o.aiSharp = r() < 0.5 ? 0 : 1;
  const sd = (k * 2654435761 + 7) >>> 0; let full, light;
  try { full = E.simulate(sd, false, L, o); light = E.simulate(sd, true, L, o); } catch (err) { note('THROW ' + err.message, JSON.stringify([L, o])); continue; }
  fights++;
  const ev = full.ev, end = ev[ev.length - 1];
  if (!end || end.t !== 'end') { note('no end event', JSON.stringify([L, o])); continue; }
  if (light.winner !== full.winner || light.turns !== full.turns) note('light differs from full', JSON.stringify([L, o]));
  for (const e of ev) {
    kinds.add(e.t);
    for (const f of ['dmg', 'heal', 'mirror', 'ceGain', 'drain', 'back']) if (typeof e[f] === 'number' && (isNaN(e[f]) || (e[f] % 5 !== 0 && f !== 'back'))) note('not ×5: ' + e.t + '.' + f + (e.mv ? ':' + e.mv : ''), e[f]);
    if (!e.s) continue;
    for (const id of all) { const x = e.s[id]; if (!x) continue;
      if ([x.hp, x.ce, x.maxHp, x.maxCe].some(v => typeof v !== 'number' || isNaN(v))) note('NaN in snapshot ' + id, JSON.stringify(x).slice(0, 120));
      if (x.hp > x.maxHp) note('hp over max: ' + id + ' at ' + e.t, x.hp + '/' + x.maxHp);
      if (x.ce < 0 || (x.maxCe > 0 && x.ce > x.maxCe)) note('주력 out of bounds: ' + id + ' at ' + e.t, x.ce + '/' + x.maxCe);
    }
  }
  const s = end.s || {}; const up = t => L[t].filter(id => s[id] && s[id].hp > 0);
  const cap = o.turnCap || 45 * all.length; if (end.turns >= cap) caps++;
  if (end.w !== 0 && end.w !== 1) note('no winner', JSON.stringify(end).slice(0, 120));
  // (V5.7) both sides down at once is no fault: the decision rule gives it to the side that acted
  else { if (!up(end.w).length && !(end.fin === 'decision' && !up(1 - end.w).length)) note('winner has nobody standing', JSON.stringify([L, o])); if (end.turns < cap && up(1 - end.w).length) note('loser still standing before the cap', JSON.stringify([L, o]).slice(0, 200)); }
}
console.log(fights + ' fights, ' + kinds.size + ' event kinds, ' + caps + ' reached the turn cap');
console.log(bad.size ? [...bad.entries()].map(([k, v]) => k + ' ×' + v.n + ' e.g. ' + String(v.ex).slice(0, 220)).join('\n') : 'no problems');
console.log('kinds: ' + [...kinds].sort().join(' '));
