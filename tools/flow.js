const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js'); Object.assign(E.TUNE, JSON.parse(process.argv[5] || '{}'));
const [A, B] = [process.argv[3], process.argv[4]]; const t = {}; const add = k => t[k] = (t[k] || 0) + 1;
for (let k = 0; k < 400; k++) { const side = k & 1, L = side ? [[B], [A]] : [[A], [B]]; const r = E.simulate((k * 7919 + 99) >>> 0, false, L, { first: (k >> 1) & 1 });
  const w = r.ev[r.ev.length - 1].w !== undefined ? null : null; const win = r.winner === side ? A : r.winner === 1 - side ? B : 'draw';
  let story = [];
  for (const e of r.ev) { if (e.t === 'domain') story.push('D:' + e.a.slice(0, 2)); if (e.t === 'clash') story.push('C:' + e.a.slice(0, 2)); if (e.t === 'clashWin') story.push('W:' + e.w.slice(0, 2) + '/' + e.why); if (e.t === 'simple') story.push('S:' + e.a.slice(0, 2)); }
  add(story.slice(0, 3).join(' ') + ' => ' + win.slice(0, 2)); }
console.log(Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 18).map(x => x[1] + '  ' + x[0]).join('\n'));
