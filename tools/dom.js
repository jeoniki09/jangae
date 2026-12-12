// node dom.js <site> : 영역전개 balance — win-rate gain, usage, damage, clashes, 간이영역 (1:1 and 2:2, released fighters)
const E = require(require('path').resolve(process.argv[2]) + '/js/engine.js');
const NM = { gojo: '한길', yuta: '홍림', nanami: '야동', nobara: '제웅', toji: '대도', panda: '조바오', kashimo: '예성', jaegyu: '재규', megumi: '익배' };
const R = E.CHAR_IDS.filter(x => !E.UNRELEASED.includes(x) && x !== 'sukuna');
const D = R.filter(x => E.CHAR[x].domain).concat(['megumi']);
const KINDS = new Set(['void', 'swords', 'toilet', 'hell', 'garden']);
const pool = x => x === 'megumi' ? R.concat('megumi') : R;
const wr = (x, foes, N, opts) => { let w = 0, n = 0; for (const f of foes) for (let k = 0; k < N; k++) { const side = k & 1, L = side ? [[f], [x]] : [[x], [f]]; const r = E.simulate((k * 7919 + f.length * 131 + 17) >>> 0, true, L, Object.assign({ first: (k >> 1) & 1 }, opts)); n++; if (r.winner === side) w++; } return 100 * w / n; };
const t0 = Date.now();
// A. 1:1 win rate with / without its own domain, and per opponent
console.log('== 1:1 승률: 자기 영역 있음 / 없음 (상대: 출시 캐릭터, 400판씩) ==');
for (const x of D) {
  const foes = pool(x).filter(f => f !== x), dom = E.CHAR[x].domain;
  const per = foes.map(f => { const a = wr(x, [f], 400); E.CHAR[x].domain = null; const b = wr(x, [f], 400); E.CHAR[x].domain = dom; return [f, a, b]; });
  const a = per.reduce((s, p) => s + p[1], 0) / per.length, b = per.reduce((s, p) => s + p[2], 0) / per.length;
  console.log(NM[x], E.CHAR[x].domain, '있음', a.toFixed(1), '없음', b.toFixed(1), '→', (a - b >= 0 ? '+' : '') + (a - b).toFixed(1), '| 상대별:', per.map(p => NM[p[0]] + ' ' + p[1].toFixed(0) + '/' + p[2].toFixed(0)).join(', '));
}
// B. everyone's 1:1 average with all domains on / off
console.log('== 1:1 평균 승률: 영역 전체 켬 / 끔 ==');
console.log(R.map(x => { const foes = R.filter(f => f !== x); const a = wr(x, foes, 200), b = wr(x, foes, 200, { noDomain: true }); return NM[x] + ' ' + a.toFixed(1) + '/' + b.toFixed(1); }).join(' | '));
// C. events: usage, timing, damage, clashes, 간이영역 (1:1, full events)
console.log('== 1:1 영역 사용 기록 (상대별 120판, 이벤트) ==');
for (const x of D) {
  const kind = E.CHAR[x].domain; let fights = 0, reach = 0, opened = 0, opens = 0, firstT = 0, blow = 0, blowN = 0, dmgAll = 0, dmgDom = 0, dmgOpen = 0, clash = 0, clashWin = 0, clashLose = 0, simple = 0, winOpen = 0, winNoOpen = 0, noOpenReach = 0, turns = 0, killDom = 0, wins = 0, stunWasted = 0;
  for (const f of pool(x).filter(f => f !== x)) for (let k = 0; k < 120; k++) {
    const side = k & 1, L = side ? [[f], [x]] : [[x], [f]]; const r = E.simulate((k * 104729 + 7) >>> 0, false, L, { first: (k >> 1) & 1 });
    fights++; turns += r.turns; if (r.turns >= E.TUNE.domFrom) reach++; const won = r.winner === side; if (won) wins++;
    let open = false, did = false, first = 0;
    for (const e of r.ev) {
      if ((e.t === 'clash' && (e.a === x || e.b === x)) || (e.t === 'domain' && e.a === x)) { open = true; did = true; opens++; if (!first) first = e.n; }
      if (e.t === 'clash' && (e.a === x || e.b === x)) clash++;
      if (e.t === 'clashWin') { if (e.w === x) clashWin++; else if (e.l === x) clashLose++; }
      if (e.t === 'simple' && e.vs === x) simple++;
      if (e.t === 'domEnd' && e.a === x) open = false;
      if (e.a !== x) continue;
      let d = 0; if (e.hits) for (const h of e.hits) d += h.dmg || 0; else if (e.dmg && e.d && e.d !== x) d = e.dmg;
      dmgAll += d; if (e.t === kind) { dmgDom += d; blow += d; blowN++; } else if (open) dmgOpen += d;
      if (e.t === 'ko' && KINDS.has(e.by)) killDom++;
    }
    if (did) { opened++; firstT += first; if (won) winOpen++; } else if (r.turns >= E.TUNE.domFrom) { noOpenReach++; if (won) winNoOpen++; }
  }
  const p = v => (100 * v / fights).toFixed(0) + '%';
  console.log(NM[x], kind, JSON.stringify({ 평균턴: +(turns / fights).toFixed(1), 턴10도달: p(reach), 영역연판: p(opened), 판당전개: +(opens / fights).toFixed(2), 첫전개턴: +(firstT / Math.max(1, opened)).toFixed(1),
    첫타평균: Math.round(blow / Math.max(1, blowN)), 피해중영역첫타: (100 * dmgDom / dmgAll).toFixed(0) + '%', 피해중영역중공격: (100 * dmgOpen / dmgAll).toFixed(0) + '%',
    대결: clash, 대결승: clashWin, 대결패: clashLose, 간이영역당함: simple, 승률_연판: (100 * winOpen / Math.max(1, opened)).toFixed(0) + '%', 승률_10턴넘고안연판: noOpenReach ? (100 * winNoOpen / noOpenReach).toFixed(0) + '%(' + noOpenReach + '판)' : '-', 전체승률: p(wins) }));
}
// D. 2:2 — the domain user with each ally vs random released pairs, with / without its domain
console.log('== 2:2 승률: 자기 영역 있음 / 없음 ==');
for (const x of D.filter(x => x !== 'megumi')) {
  const others = R.filter(f => f !== x), dom = E.CHAR[x].domain;
  const run = () => { let w = 0, n = 0; others.forEach((ally, i) => { const rest = others.filter(f => f !== ally); for (let k = 0; k < 120; k++) { const a = rest[k % rest.length], b = rest[(k * 3 + 1 + i) % rest.length]; if (a === b) continue; const side = k & 1, A = [x, ally], B = [a, b], L = side ? [B, A] : [A, B]; const r = E.simulate((k * 2654435761 + i * 97) >>> 0, true, L, { first: (k >> 1) & 1 }); n++; if (r.winner === side) w++; } }); return 100 * w / n; };
  const a = run(); E.CHAR[x].domain = null; const b = run(); E.CHAR[x].domain = dom;
  console.log(NM[x], '있음', a.toFixed(1), '없음', b.toFixed(1), '→', (a - b >= 0 ? '+' : '') + (a - b).toFixed(1));
}
console.log('done', ((Date.now() - t0) / 1000).toFixed(0) + 's');
