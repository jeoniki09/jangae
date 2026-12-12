const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js');
const D = ['gojo','yuta','nanami']; const t = {};
const add = k => t[k] = (t[k]||0)+1;
for (const x of D) for (const y of D) if (x !== y) for (let k = 0; k < 150; k++) { const r = E.simulate(k*31+7, false, [[x],[y]], {first:k&1}); let op=null, c={};
  for (const e of r.ev) { if (e.t==='clash') { op=e.a; c={o:0,a:0,ou:0,au:0}; }
    if (e.t==='clashPush') { const s = e.a===op?'o':'a'; c[s]++; if (e.up) c[s+'u']++; }
    if (e.t==='clashWin') { add(e.why+' '+(e.w===op?'O':'A')); if (e.why!=='ko') add('pushes o'+c.o+' a'+c.a+' '+(e.w===op?'O':'A')); } } }
console.log(Object.entries(t).sort().map(x=>x.join('=')).join('\n'));
