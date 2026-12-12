// node pre50.js <siteDir> <N> <part> <parts> [statN] — one share of the 1:1 table: win% for each pair (N fights, light mode)
// and the per-fighter numbers shown in the compare panel (statN fights per pair with events): damage per action, healing per fight, 흑섬 per fight, fight length
const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js');
const N = +process.argv[3], part = +process.argv[4], parts = +process.argv[5], SN = +(process.argv[6] || 200);
const ids = E.CHAR_IDS, pairs = [];
for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairs.push([i, j]);
const out = { m: {}, c: {} };
const C = {}; for (const id of ids) C[id] = { dmg: 0, acts: 0, heal: 0, bf: 0, turns: 0, g: 0 };
const ACT = new Set(['act', 'aoe', 'domain', 'void', 'shrine', 'swords', 'garden', 'volcano', 'court', 'rct', 'rest', 'summon']);
const HEAL = new Set(['rct', 'restHeal', 'regen', 'evolve']);
pairs.forEach(([i, j], n) => {
  if (n % parts !== part) return;
  const a = ids[i], b = ids[j]; let w = 0;
  for (let k = 0; k < N; k++) {
    const sw = k & 1, first = (k >> 1) & 1, L = sw ? [[b], [a]] : [[a], [b]];
    const stat = k < SN, r = E.simulate((k * 2654435761 + 1009 + i * 37 + j * 101) >>> 0, !stat, L, { first });
    if ((r.winner === 0) !== !!sw) w++;
    if (!stat) continue;
    for (const x of [a, b]) { C[x].g++; C[x].turns += r.turns; C[x].bf += (r.stats && r.stats.bf && r.stats.bf[x]) || 0; }
    for (const e of r.ev) { // the same counting as the balance report: follow-ups (코딱지, 손키스, 대하율, 덩어리) add damage but no action
      const c = C[e.a]; if (!c) continue;
      if (ACT.has(e.t) && !e.shk && e.mv !== 'tool' && e.mv !== 'rope') { // 동연's 덩어리 bites count as his actions
        c.acts++;
        let d = e.dmg || 0; if (e.hits && e.t !== 'act') { d = 0; for (const h of e.hits) d += h.dmg || 0; }
        c.dmg += d;
      } else if (e.t === 'act') c.dmg += e.dmg || 0;
      if (HEAL.has(e.t) && e.heal) c.heal += e.heal;
    }
  }
  out.m[a + '|' + b] = 100 * w / N;
});
out.c = C;
process.stdout.write(JSON.stringify(out));
