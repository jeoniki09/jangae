const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js'); const ov = JSON.parse(process.argv[3] || '{}'); Object.assign(E.TUNE, ov);
const NM = { gojo: '한길', yuta: '홍림', nanami: '야동', nobara: '제웅', toji: '대도', panda: '조바오', kashimo: '예성', jaegyu: '재규' };
const wr = (x, f, n) => { let w = 0; for (let k = 0; k < n; k++) { const side = k & 1, L = side ? [[f], [x]] : [[x], [f]]; const r = E.simulate((k * 7919 + f.length * 131 + x.length * 17) >>> 0, true, L, { first: (k >> 1) & 1 }); if (r.winner === side) w++; } return 100 * w / n; };
const sp = ['gojo-yuta', 'gojo-nanami', 'yuta-nanami'].map(p => { const [a, b] = p.split('-'); return NM[a] + ':' + NM[b] + ' ' + wr(a, b, 600).toFixed(0); });
const low = ['gojo', 'yuta', 'nanami'].map(x => NM[x] + '↓' + (['nobara', 'toji', 'panda', 'kashimo', 'jaegyu'].reduce((s, f) => s + wr(x, f, 120), 0) / 5).toFixed(0));
console.log(JSON.stringify(ov).padEnd(60), sp.join(' | '), '|', low.join(' '));
