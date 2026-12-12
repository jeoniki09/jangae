const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js');
// player team 0 = nanami vs AI gojo; auto picks for normal moves = first legal; reply = arg
const ans = process.argv[3] || 'simple';
let res = {};
for (let seed = 1; seed <= 40; seed++) {
  const picks = []; let r, guard = 0, asked = 0;
  for (;;) {
    r = E.simulate(seed, false, [['nanami'], ['gojo']], { first: seed & 1, ctl: { teams: [0], picks, auto: false } });
    if (!r.pending) break;
    if (++guard > 400) { console.log('loop?', seed); break; }
    if (r.pending.reply) { asked++; if (asked === 1 && seed === 1) console.log('pending', JSON.stringify(r.pending)); const o = r.pending.opts.find(o => o.mv === ans && o.on) || r.pending.opts.find(o => o.mv === 'ignore'); picks.push({ mv: o.mv }); continue; }
    const o = r.pending.opts.find(o => o.on && o.mv !== 'domain') || r.pending.opts.find(o => o.on); picks.push({ mv: o.mv, k: o.k, op: r.pending.foes ? r.pending.foes[0] : undefined });
  }
  const evs = r.ev.filter(e => /clash|simple|domain/.test(e.t)).map(e => e.t).join(',');
  res[asked + ' ' + evs.slice(0, 60)] = (res[asked + ' ' + evs.slice(0, 60)] || 0) + 1;
}
console.log(ans, JSON.stringify(res, null, 0));
