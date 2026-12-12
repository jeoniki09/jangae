// node bal.js <site> [N] : 1:1 average win rate of every fighter vs the released ones, plus 2:2 among released (domain users)
const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js'); const N = +process.argv[3] || 200;
const NM = { gojo: '한길', yuta: '홍림', nanami: '야동', nobara: '제웅', toji: '대도', panda: '조바오', kashimo: '예성', jaegyu: '재규', megumi: '익배', hochang: '호창', jogo: '주환', geto: '동연', koyun: '코윤', chaeho: '채호', hongchan: '홍찬', hyungjin: '형진' };
const R = E.CHAR_IDS.filter(x => !E.UNRELEASED.includes(x) && x !== 'sukuna');
const ALL = E.CHAR_IDS.filter(x => x !== 'sukuna');
const wr = (x, f, n) => { let w = 0; for (let k = 0; k < n; k++) { const side = k & 1, L = side ? [[f], [x]] : [[x], [f]]; const r = E.simulate((k * 7919 + f.length * 131 + x.length * 17) >>> 0, true, L, { first: (k >> 1) & 1 }); if (r.winner === side) w++; } return 100 * w / n; };
const out = [];
for (const x of ALL) { const foes = R.filter(f => f !== x); const per = foes.map(f => wr(x, f, N)); out.push([x, E.GRADE_N[x], per.reduce((a, b) => a + b, 0) / per.length, foes.map((f, i) => NM[f] + Math.round(per[i])).join(' ')]); }
out.sort((a, b) => a[1] - b[1] || b[2] - a[2]);
for (const o of out) console.log(String(o[1]) + '급', (NM[o[0]] || o[0]).padEnd(4), o[2].toFixed(1).padStart(5), '|', o[3]);
