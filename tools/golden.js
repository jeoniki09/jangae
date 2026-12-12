// node golden.js <site> : hash of full simulate output (events + snapshots) over every pair and some team fights
const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js'), crypto = require('crypto');
const ids = E.CHAR_IDS, h = crypto.createHash('sha256'); let n = 0;
for (let i = 0; i < ids.length; i++) for (let j = 0; j < ids.length; j++) if (i !== j) for (let k = 0; k < 6; k++) { const r = E.simulate((k * 7919 + i * 131 + j * 17) >>> 0, false, [[ids[i]], [ids[j]]], { first: k & 1 }); h.update(JSON.stringify(r.ev)); h.update(String(r.winner)); n++; }
for (let k = 0; k < 300; k++) { const p = ids.slice().sort((a, b) => ((a.charCodeAt(0) * 31 + k * 7) % 13) - ((b.charCodeAt(1) * 17 + k) % 11)); const L = [p.slice(0, 1 + k % 3), p.slice(3, 4 + (k >> 2) % 3)]; const r = E.simulate((k * 2654435761) >>> 0, false, L, { first: k & 1 }); h.update(JSON.stringify(r.ev)); n++; }
for (let k = 0; k < 2000; k++) { const r = E.simulate(k, true, [[ids[k % 16]], [ids[(k * 7 + 3) % 16]]].map((t, i) => i && t[0] === ids[k % 16] ? [ids[(k + 1) % 16]] : t), {}); h.update(String(r.winner) + r.turns); n++; }
console.log(n + ' fights', h.digest('hex').slice(0, 16));
