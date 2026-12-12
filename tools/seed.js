const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js');
for (let seed = 1; seed < 200; seed++) {
  const picks = []; let r, n = 0;
  for (;;) { r = E.simulate(seed, false, [['gojo'], ['yuta']], { ctl: { teams: [0], picks, auto: false } }); if (!r.pending) break;
    if (r.pending.reply) { console.log('seed', seed, 'reply after', n, 'picks at turn', r.pending.turn, JSON.stringify(r.pending.opts.map(o => o.mv + (o.on ? '' : '(off)')))); process.exit(0); }
    const o = r.pending.opts.find(o => o.on && o.mv !== 'domain'); picks.push({ mv: o.mv, k: o.k, op: r.pending.foes[0] }); n++; if (n > 40) break; }
}
