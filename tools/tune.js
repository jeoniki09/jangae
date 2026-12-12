// node tune.js <site> '<json TUNE overrides>' : domain users' 1:1 avg, 특급 triangle, everyone's 1:1 avg, 2:2 domain gain
const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js'); const ov = JSON.parse(process.argv[3] || '{}'); Object.assign(E.TUNE, ov);
const NM = { gojo: '한길', yuta: '홍림', nanami: '야동', nobara: '제웅', toji: '대도', panda: '조바오', kashimo: '예성', jaegyu: '재규', megumi: '익배' };
const R = E.CHAR_IDS.filter(x => !E.UNRELEASED.includes(x) && x !== 'sukuna');
const wr = (x, f, n, o) => { let w = 0; for (let k = 0; k < n; k++) { const side = k & 1, L = side ? [[f], [x]] : [[x], [f]]; const r = E.simulate((k * 7919 + f.length * 131 + x.length * 17) >>> 0, true, L, Object.assign({ first: (k >> 1) & 1 }, o)); if (r.winner === side) w++; } return 100 * w / n; };
const line = [];
for (const x of R.concat('megumi')) { const foes = R.filter(f => f !== x); line.push(NM[x] + ' ' + (foes.reduce((s, f) => s + wr(x, f, 160), 0) / foes.length).toFixed(1)); }
console.log(JSON.stringify(ov)); console.log('1:1', line.join(' | '));
console.log('특급', ['gojo-yuta', 'gojo-nanami', 'yuta-nanami'].map(p => { const [a, b] = p.split('-'); return NM[a] + ':' + NM[b] + ' ' + wr(a, b, 400).toFixed(0); }).join(' | '));
const g2 = [];
for (const x of ['gojo', 'yuta', 'nanami', 'nobara']) {
  const others = R.filter(f => f !== x), dom = E.CHAR[x].domain;
  const run = () => { let w = 0, n = 0; others.forEach((ally, i) => { const rest = others.filter(f => f !== ally); for (let k = 0; k < 60; k++) { const a = rest[k % rest.length], b = rest[(k * 3 + 1 + i) % rest.length]; if (a === b) continue; const side = k & 1, A = [x, ally], B = [a, b], L = side ? [B, A] : [A, B]; const r = E.simulate((k * 2654435761 + i * 97) >>> 0, true, L, { first: (k >> 1) & 1 }); n++; if (r.winner === side) w++; } }); return 100 * w / n; };
  const a = run(); E.CHAR[x].domain = null; const b = run(); E.CHAR[x].domain = dom; g2.push(NM[x] + ' ' + a.toFixed(0) + '/' + b.toFixed(0) + ' (' + (a - b >= 0 ? '+' : '') + (a - b).toFixed(0) + ')');
}
console.log('2:2', g2.join(' | '));
