const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js');
const D = ['gojo','yuta','nanami','nobara','megumi'];
const st = { clash:0, why:{}, up:0, push:0, ko:0, len:[] , winHi:0, gEnd:[]};
const pair = {};
for (const a of D) for (const b of D) if (a < b) for (let k = 0; k < 300; k++) {
  const side = k & 1, L = side ? [[b],[a]] : [[a],[b]];
  const r = E.simulate((k*7919+a.length*31+b.length)>>>0, false, L, { first: (k>>1)&1 });
  let open = 0;
  for (const e of r.ev) {
    if (e.t === 'clash') { st.clash++; open = e.n; }
    if (e.t === 'clashPush') { st.push++; if (e.up) st.up++; }
    if (e.t === 'clashWin') { st.why[e.why] = (st.why[e.why]||0)+1; st.len.push(e.n - open); const key=a+'-'+b; pair[key]=pair[key]||{}; pair[key][e.w]=(pair[key][e.w]||0)+1; }
  }
}
console.log(JSON.stringify(st.why), 'clash', st.clash, 'push', st.push, 'up', st.up, 'avgLen', (st.len.reduce((s,x)=>s+x,0)/st.len.length).toFixed(2));
console.log(JSON.stringify(pair));
// sample one clash
for (let k = 0; k < 50; k++) { const r = E.simulate(k, false, [['gojo'],['yuta']], {first:0}); const i = r.ev.findIndex(e => e.t==='clash'); if (i<0) continue;
  console.log(r.ev.slice(i, i+40).filter(e=>/clash|domain|domEnd|act|void|swords|simple/.test(e.t)).map(e=>e.n+':'+e.t+(e.mv?'/'+e.mv:'')+(e.a?' '+e.a:'')+(e.g!==undefined?' g'+e.g:'')+(e.why?' '+e.why:'')+(e.up?' up':'')).join(' | ')); break; }
// who presses 영역 강화
const ups = {}, pushes = {};
for (const a of D) for (const b of D) if (a < b) for (let k = 0; k < 200; k++) { const r = E.simulate(k*31+7, true, [[a],[b]], {first:k&1}); }
for (const a of D) for (const b of D) if (a !== b) for (let k = 0; k < 100; k++) { const r = E.simulate(k*31+7, false, [[a],[b]], {first:k&1}); for (const e of r.ev) if (e.t==='clashPush') { pushes[e.a]=(pushes[e.a]||0)+1; if (e.up) ups[e.a]=(ups[e.a]||0)+1; } }
console.log('up/push', D.map(x => x+' '+(ups[x]||0)+'/'+(pushes[x]||0)).join(' '));
