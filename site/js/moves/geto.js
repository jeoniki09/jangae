'use strict';
/* ---------- 동연: 조바오 상위 호환 — swallows anything, throws it back up (덩어리) ---------- */
const GC = 0xb9c46a; // goo
// a blob of goo thrown up and flying at the target, with a wet trail
function curseFly(from, to, ms, big) {
  const s = big || 1;
  const g = gooBlob(0.22 * s); g.position.copy(from); scene.add(g);
  const mid = from.clone().lerp(to, 0.5).add(new V3(rnd(-0.4, 0.4), 0.9, rnd(-0.4, 0.4)));
  addFx(g, ms, p => {
    const q = EASE.in2(p), a = from.clone().lerp(mid, q), b = mid.clone().lerp(to, q);
    g.position.copy(a.lerp(b, q)); g.rotation.x += 0.2; g.rotation.y += 0.13;
    g.scale.set(0.22 * s * (1 + Math.sin(p * 20) * 0.12), 0.22 * s * (1 - Math.sin(p * 20) * 0.1), 0.22 * s);
    if (Math.random() < 0.6) emit(DUST, { at: g.position.clone(), n: 1, speed: [0.1, 0.4], color: GOO, size: [0.1 * s, 0.2 * s], life: [0.3, 0.5], grav: 6, kind: 1 });
  });
  return wait(ms);
}
const curseFrom = A => A.headPos().addScaledVector(A.forward(), 0.3).add(new V3(0, -0.1, 0));
function gooSplat(at, k) { goo(at, Math.round(18 * (k || 1)), 1.2 * (k || 1)); shock(at, GC, 1.1 * (k || 1), 280); }
// 토해 내기: he heaves and a blob of something he ate comes flying out at the target
async function doCurse(A, D, e) {
  callout('吐', '토해 내기', CSSC.geto, true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D);
  A.to(P.vomit, 200); A.expr('shout', 700); A.jit = 0.3; snd('heavy');
  await wait(200);
  const from = curseFrom(A);
  goo(from, 14, 0.8);
  await curseFly(from, gojoBlock(D, A, e), 360, 1.2);
  if (!e.blocked && !e.evaded) gooSplat(D.chestPos());
  await landHit(A, D, e, { color: 0xd8cf8a, flash: 0xd8cf8a, kd: 0.9 });
  if (e.out) tag(A, '뱉은 덩어리 ' + e.out, '#ecb886', 52);
  await wait(220); go(A.stance(260));
}
// a blob on the floor jumps at the target on its own
async function doBite(A, D, e) {
  A.face = D.pos;
  const from = CURSES.list.length ? CURSES.list[0].body.position.clone() : curseFrom(A);
  await curseFly(from, gojoBlock(D, A, e), 260, 0.8);
  if (!e.blocked && !e.evaded) gooSplat(D.chestPos(), 0.6);
  await landHit(A, D, e, { color: 0xd8cf8a, flash: 0xd8cf8a, kd: 0.4 });
  await wait(120);
}
// 「역류」: everything in him (and on the floor) rolls up into one huge ball and he blasts it out
async function doUzumaki(A, D, e) {
  const d = dirFrom(A, D);
  letterbox(true);
  if (!e.copied) await cutinOnce(A.id, 'uzumaki', '逆流', '「역류」');
  callout('逆流', '「역류」', CSSC.geto);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.to(P.vomit, 200); A.expr('shout', 1600); snd('charge', 0.6);
  const core = A.pos.clone().add(new V3(0, 2.6, 0)).addScaledVector(d, 0.6);
  const n = Math.max(3, Math.min(10, e.used || 3));
  for (let i = 0; i < n; i++) { go(curseFly(curseFrom(A), core, 320 + i * 40, 0.7)); A.jit = 0.3; }
  await wait(560);
  const ball = gooBlob(0.5 + n * 0.06); ball.position.copy(core);
  addFx(ball, 1200, p => { ball.rotation.y += 0.05; const w = 1 + Math.sin(p * 30) * 0.05; ball.scale.setScalar((0.5 + n * 0.06) * w); });
  camShake(0.4);
  await wait(260);
  A.to(P.headButt, 120); snd('fire');
  const at = gojoBlock(D, A, e);
  await tween(260, p => { ball.position.lerpVectors(core, at, EASE.in2(p)); emit(DUST, { at: ball.position.clone(), n: 3, speed: [0.2, 1], color: GOO, size: [0.2, 0.4], life: [0.4, 0.7], grav: 6, kind: 1 }); });
  ball.visible = false;
  slowmo(0.45, 360); snd('boom');
  impact({ at, blur: 0.6, chroma: 0.024, ms: 500 });
  gooSplat(at, 2.2); ring(new V3(D.pos.x, 0.05, D.pos.z), GC, 0.4, 4, 700); dust(D.pos, 20, 1.4);
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0xb9c46a, transparent: true, opacity: 0.8, depthWrite: false }));
  puddle.rotation.x = -Math.PI / 2; puddle.position.set(D.pos.x, 0.02, D.pos.z);
  addFx(puddle, 2000, p => { puddle.scale.setScalar(Math.min(1, p / 0.1) * 1.8); puddle.material.opacity = 0.8 * (p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3); });
  await landHit(A, D, e, { at, color: 0xd8cf8a, flash: 0xd8cf8a, kd: 2.2, lift: 0.6 });
  letterbox(false);
  await wait(300); camFree(4); go(A.stance(300));
}
// the blobs he has spat out: they wobble and hop round his feet while they are out
const CURSES = { n: 0, list: [] };
function curseWisp() { const body = gooBlob(0.2); scene.add(body); return { body }; }
function setCurses(n) { CURSES.n = n || 0; }
function updateCurses(t) {
  const f = CURSES.n ? F.geto : null, show = f && f.on && !f.down && ST.live ? CURSES.n : 0;
  while (CURSES.list.length < show) CURSES.list.push(curseWisp());
  CURSES.list.forEach((w, i) => {
    const on = i < show; w.body.visible = on;
    if (!on) return;
    const a = t * 0.9 + i * TAU / Math.max(1, show);
    w.body.position.set(f.pos.x + Math.cos(a) * 1.1, 0.2 + Math.abs(Math.sin(t * 4 + i)) * 0.35, f.pos.z + Math.sin(a) * 1.1);
    w.body.rotation.y = -a;
  });
}
