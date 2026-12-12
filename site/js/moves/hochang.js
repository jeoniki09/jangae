'use strict';
/* ---------- 호창 (농구): 크로스오버, 3점슛, 덩크, and 「농구 코트」 (engine id court) ---------- */
const HC = 0x7ac943, HCO = 0xff9d3a;
// 크로스오버: left, right, left again — the target's ankles go the wrong way
async function doCross(A, D, e) {
  callout('足首', '크로스오버', CSSC.hochang, true);
  await approach(A, D, 1.6, 200);
  const d = dirFrom(A, D), s = sideOf(d);
  for (const k of [1, -1, 1]) {
    A.to(P.dribbleLow, 70);
    const b = ballMesh(0.15), from = A.pos.clone().addScaledVector(s, -k * 0.35).setY(0.6), to = A.pos.clone().addScaledVector(s, k * 0.35).setY(0.15);
    go(throwMesh(b, from, to, 90, 0, 8).then(() => { b.visible = false; }));
    await moveTo(A, A.pos.clone().addScaledVector(s, k * 0.45), 90, { ghosts: true, ghostColor: HC });
    snd('tick');
    if (!e.blocked && !e.evaded) { D.jit = 0.25; D.lockYaw = null; D.face = A.pos; }
  }
  if (e.stunned) { D.hold = true; go(D.to(P.kneel, 160)); sayBubble(() => D.headPos(), '발목…', 0.38, 900); }
  A.to(P.roundR, 80); snd('whoosh');
  await wait(70);
  await landHit(A, D, e, { color: 0xffb070, kd: e.stunned ? 0.2 : 0.7 });
  await wait(220); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 3점슛: a high arc from range; a clean one goes in with a swish
async function doThree(A, D, e) {
  callout('三点', '3점슛', CSSC.hochang, true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.setProp(null);
  A.to(P.shoot, 200); await wait(200);
  A.to(P.release, 90); snd('whoosh');
  const b = ballMesh(0.17), to = e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.headPos();
  await throwMesh(b, A.handPos('r'), to, 520, 2.6, 6);
  b.visible = false;
  if (!e.blocked && !e.evaded) { ring(to, 0xffffff, 0.1, 0.9, 260, cam.pos.clone().sub(to).normalize()); if (e.swish) { callout('三点', '클린슛!', '#c4eb9f', true); snd('heal'); } }
  await landHit(A, D, e, { at: to, color: 0xffb070, kd: 0.6 });
  A.setProp('ball');
  await wait(260); camFree(4.5);
  go(A.stance(260));
}
// 덩크: up into the air, the target is the hoop
async function doDunk(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'dunk', '扣籃', '덩크');
  callout('扣籃', '덩크', CSSC.hochang);
  await approach(A, D, 1.3, 220);
  // a hoop springs up behind the target for the gag
  const d = dirFrom(A, D), hoop = hoopMesh(0.85), hp = D.pos.clone().addScaledVector(d, 0.9);
  hoop.position.copy(hp); hoop.rotation.y = Math.atan2(-d.x, -d.z);
  addFx(hoop, 1700, p => { hoop.scale.setScalar(0.85 * (p < 0.12 ? EASE.back(p / 0.12) : p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1)); });
  A.to(P.dunkUp, 140); snd('charge', 0.4);
  await moveTo(A, D.pos.clone().addScaledVector(d, -0.5), 260, { arc: 1.8, ease: EASE.out });
  A.to(P.dunkDown, 70); snd('heavy');
  const at = gojoBlock(D, A, e);
  impact({ at, blur: 0.55, chroma: 0.025, ms: 420 }); shock(at, HCO, 1.8, 380);
  ring(new V3(D.pos.x, 0.05, D.pos.z), HCO, 0.3, 3, 520); dust(D.pos, 18, 1.4); camShake(0.7);
  await landHit(A, D, e, { at, color: 0xffb070, flash: 0xffd0a0, kd: 1.2, lift: 0.2 });
  await wait(260); camFree(4);
  await hopBack(A, D, 4.6, 380);
}
// opening 「농구 코트」 (SG_DOMAIN.hochang in events.js): balls bounce round him, a whistle, the hoops rise
async function courtOpen(A) {
  A.to(P.winHc, 200); snd('tick');
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU, b = ballMesh(0.2), p0 = A.pos.clone().add(new V3(Math.cos(a) * 2.2, 0.2, Math.sin(a) * 2.2));
    b.position.copy(p0); addFx(b, 900, p => { b.position.y = 0.2 + Math.abs(Math.sin(p * Math.PI * 3)) * 1.2 * (1 - p); b.rotation.x += 0.2; });
  }
  ring(new V3(A.pos.x, 0.05, A.pos.z), HCO, 0.4, 5, 800);
  impact({ at: A.chestPos(), vig: 0.7, chroma: 0.03, ms: 700 }); camShake(0.6); snd('boom');
  await wait(300);
}
// one ball of 「농구 코트」 on its target: thrown from one of the hoops round the court
async function courtBall(D, at) {
  const a = rnd(0, TAU), from = new V3(Math.cos(a) * 12, 3, Math.sin(a) * 12);
  const b = ballMesh(0.22);
  await throwMesh(b, from, at.clone(), 240, 1.5, 10);
  b.visible = false;
  shock(at, HCO, 0.9, 240); sparks(at, 0xffffff, 10, 0.8);
  snd('heavy'); D.flash(0xffc080, 0.8);
  impact({ at, blur: 0.2, chroma: 0.014, ms: 200 });
}

/* ---------- the court itself: a wooden floor with its lines, hoops all round, stands behind them ---------- */
const COURT_TEX = canvasTex(512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 6;
  g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(w * 0.03, h / 2); g.lineTo(w * 0.97, h / 2); g.stroke();
  g.beginPath(); g.arc(w / 2, h / 2, w * 0.09, 0, TAU); g.stroke();
  for (const sy of [1, -1]) {
    const y0 = h / 2 + sy * h * 0.47;
    g.fillStyle = 'rgba(200,60,40,.55)'; g.fillRect(w * 0.42, Math.min(y0, y0 - sy * h * 0.16), w * 0.16, h * 0.16);
    g.strokeRect(w * 0.42, Math.min(y0, y0 - sy * h * 0.16), w * 0.16, h * 0.16);
    g.beginPath(); g.arc(w / 2, y0, w * 0.3, sy > 0 ? Math.PI : 0, sy > 0 ? TAU : Math.PI); g.stroke();
  }
});
const court = (() => {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: COURT_TEX, transparent: true, depthWrite: false, color: 0xd8d8d8 }));
  lines.rotation.x = -Math.PI / 2; lines.position.y = 0.035; G.add(lines);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26, h = hoopMesh(1.4); h.position.set(Math.cos(a) * 15.5, 0, Math.sin(a) * 15.5); h.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); G.add(h); }
  // the stands: tiers of seats in a ring, a crowd of little heads
  for (let t = 0; t < 4; t++) {
    const r = 19 + t * 1.3, ring2 = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.6, 48, 1, true), toon(t % 2 ? 0x2c4a8a : 0x3a5aa0, { side: THREE.DoubleSide }));
    ring2.position.y = 0.3 + t * 0.9; G.add(ring2);
    const step2 = new THREE.Mesh(new THREE.RingGeometry(r - 1.3, r, 48), toon(0x5a5e68, { side: THREE.DoubleSide })); step2.rotation.x = -Math.PI / 2; step2.position.y = 0.6 + t * 0.9; G.add(step2);
  }
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 8, 6), toon(0x2a2024), 160), M = new THREE.Matrix4();
  for (let i = 0; i < 160; i++) { const t = i % 4, a = i / 160 * TAU * 4 + t * 0.3, r = 19.6 + t * 1.3; M.makeTranslation(Math.cos(a) * r, 1.15 + t * 0.9, Math.sin(a) * r); heads.setMatrixAt(i, M); }
  G.add(heads);
  return G;
})();
