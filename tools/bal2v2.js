const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js');
const N = { gojo: '한길', yuta: '홍림', nanami: '야동', nobara: '제웅', toji: '대도', panda: '조바오', kashimo: '예성', jaegyu: '재규' };
const R = Object.keys(N), K = 600;
// first-move: mirror + all pairs, share of wins for the side that moves first
let fw = 0, ft = 0; const mir = [];
for (const a of R) { let w = 0; for (let k = 0; k < K; k++) { const r = E.simulate((k * 7919 + 13) >>> 0, true, [[a], [a]], { first: k & 1 }); if (r.winner === (k & 1)) w++; } mir.push(N[a] + ' ' + Math.round(100 * w / K)); }
for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) for (let k = 0; k < 200; k++) { const r = E.simulate((k * 104729 + i * 31 + j) >>> 0, true, [[R[i]], [R[j]]], { first: k & 1 }); ft++; if (r.winner === (k & 1)) fw++; }
console.log('선공 승률(미러):', mir.join(' | '), '· 전체', (100 * fw / ft).toFixed(1));
// 2v2 every released pair vs every other pair: average team win rate per fighter
const pairs = []; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) pairs.push([R[i], R[j]]);
const W = {}, G = {}; for (const a of R) { W[a] = 0; G[a] = 0; } const pw = {};
pairs.forEach((A, x) => pairs.forEach((B, y) => { if (y <= x || A.some(a => B.includes(a))) return; let w = 0; const n = 60;
  for (let k = 0; k < n; k++) { const sw = k & 1, L = sw ? [B, A] : [A, B]; const r = E.simulate((k * 2654435761 + x * 97 + y) >>> 0, true, L, { first: (k >> 1) & 1 }); if ((r.winner === 0) !== !!sw) w++; }
  for (const a of A) { W[a] += w; G[a] += n; } for (const b of B) { W[b] += n - w; G[b] += n; }
  const ka = A.join('+'), kb = B.join('+'); pw[ka] = (pw[ka] || [0, 0]); pw[kb] = (pw[kb] || [0, 0]); pw[ka][0] += w; pw[ka][1] += n; pw[kb][0] += n - w; pw[kb][1] += n; }));
console.log('2:2 개인 평균:', R.slice().sort((a, b) => W[b] / G[b] - W[a] / G[a]).map(a => N[a] + ' ' + (100 * W[a] / G[a]).toFixed(1)).join(' | '));
const ps = Object.entries(pw).map(([k, v]) => [k.split('+').map(x => N[x]).join('+'), 100 * v[0] / v[1]]).sort((a, b) => b[1] - a[1]);
console.log('조합 상위:', ps.slice(0, 6).map(p => p[0] + ' ' + p[1].toFixed(0)).join(' | '));
console.log('조합 하위:', ps.slice(-6).map(p => p[0] + ' ' + p[1].toFixed(0)).join(' | '));
