// node manual.js <site>: play manual fights by picking a seeded legal option at every stop; hash the whole run
const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js'), crypto = require('crypto'), ids = E.CHAR_IDS, h = crypto.createHash('sha256');
let stops = 0, fights = 0;
for (let k = 0; k < 120; k++) {
  const a = ids[k % 16], b = ids[(k * 5 + 3) % 16], c = ids[(k * 7 + 1) % 16];
  const L = k % 2 ? [[a], [b === a ? ids[(k + 1) % 16] : b]] : [[a, c].filter((x, i, A) => A.indexOf(x) === i), [b, ids[(k + 9) % 16]].filter(x => x !== a && x !== c)];
  if (!L[1].length) continue;
  const ctl = { teams: [0], picks: [], auto: false };
  let r, guard = 0;
  while (guard++ < 400) {
    r = E.simulate(k * 31, false, L, { ctl, first: k & 1 });
    if (!r.pending) break;
    stops++;
    const on = r.pending.opts.filter(o => o.on);
    const o = on[(k + ctl.picks.length * 7) % on.length];
    const foes = r.pending.foes;
    ctl.picks.push({ mv: o.mv, k: o.k || null, op: foes[(ctl.picks.length + k) % foes.length] });
    h.update(JSON.stringify(r.pending));
  }
  h.update(JSON.stringify(r.ev) + r.winner); fights++;
  const r2 = E.simulate(k * 31, false, L, { ctl: { teams: [0], picks: ctl.picks.slice(0, 3), auto: true } });
  h.update(JSON.stringify(r2.ev));
}
console.log(fights + ' manual fights, ' + stops + ' stops', h.digest('hex').slice(0, 16));
