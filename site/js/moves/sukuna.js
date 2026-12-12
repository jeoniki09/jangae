'use strict';
/* ---------- 하율: stink (방귀, 발냄새, 양말, 한 달 안 씻은 몸, 코딱지) ---------- */
// 방귀: he bends over; an invisible cloud rolls across to the target and it gags
async function doDismantle(A, D, e) {
  callout('屁', '방귀', '#c8d860', true);
  rangedCam(A, D);
  A.hold = true; A.face = D.pos;
  A.to(P.bendOver, 200); await wait(220);
  snd('heavy');
  const butt = A.pos.clone().add(new V3(0, 0.95 * A.B.h, 0)).addScaledVector(dirFrom(D, A), 0.3);
  stink(butt, 18, 0.9, 0.15); ring(butt, 0xa8b45a, 0.1, 1.0, 320, dirFrom(D, A));
  const at = gojoBlock(D, A, e);
  // the cloud rolls over
  await tween(320, p => { emit(DUST, { at: butt.clone().lerp(at, p), n: 4, speed: [0.2, 0.9], spread: 0.25, color: STINK, size: [0.4, 0.9], life: [0.6, 1.1], drag: 2, grav: -0.3, kind: 1 }); });
  if (!e.blocked && !e.evaded) { stink(at, 26, 1, 0.35); stinkLines(D.headPos().add(new V3(0, 0.2, 0))); D.expr('hurt', 900); }
  impact({ at, blur: 0.3, chroma: 0.015, vig: 0.4, ms: 380 }); camKick(0.2);
  await landHit(A, D, e, { color: 0xc8d860, kd: 0.5 });
  await wait(200); go(A.stance(240));
}
// 발냄새: off comes the shoe; the foot goes right up to the target's nose
async function doCleave(A, D, e) {
  callout('足臭', '발냄새', '#a7b52a', true);
  meleeCam(A, D);
  A.hold = true; A.face = D.pos;
  await approach(A, D, e.blocked ? 1.5 : 1.15, 200);
  A.to(P.footOut, 160); snd('whoosh'); await wait(170);
  const foot = A.j.rAn ? A.j.rAn.getWorldPosition(new V3()) : A.chestPos(), at = gojoBlock(D, A, e);
  stink(foot, 14, 0.7);
  await tween(260, () => emit(DUST, { at: foot.clone().lerp(at, Math.random()), n: 3, speed: [0.1, 0.6], color: STINK, size: [0.3, 0.6], life: [0.5, 0.9], drag: 2, grav: -0.4, kind: 1 }));
  if (!e.blocked && !e.evaded) {
    stink(at, 30, 1.3, 0.3); flies(D.headPos().add(new V3(0, 0.3, 0)), 7, 1400); stinkLines(D.headPos().add(new V3(0, 0.25, 0)), 0x8a9a3a, 1.2);
    D.expr('hurt', 1000); shock(at, 0x8fa31e, 1.8, 420);
  }
  hitstop(70); impact({ at, blur: 0.5, chroma: 0.02, vig: 0.5, ms: 480 }); camShake(0.5);
  await landHit(A, D, e, { color: 0xc8d860, kd: 1.6, lift: 0.3 });
  await wait(220); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// 양말 투척: a sock off his foot, set on fire, hurled; it lands with a burst of fire and smell
async function doFuga(A, D, e) {
  const d = dirFrom(A, D);
  letterbox(true);
  if (!e.copied) await cutinOnce(A.id, 'fuga', '靴下', '양말 투척');
  A.hold = true; A.face = D.pos; A.to(P.crouchPower, 260);
  shotFit(A.pos.clone().lerp(D.pos, 0.5).add(new V3(0, 1.1, 0)), d.clone().multiplyScalar(-0.9).addScaledVector(sideOf(d), -0.5), 0.14, [A.pos, D.pos], { k: 3.5, fov: 46 });
  const sock = sockMesh(); sock.scale.setScalar(1.4);
  const H = () => A.handPos('r');
  addFx(sock, 900, () => { sock.position.copy(H()); sock.rotation.y += 0.1; });
  await wait(260);
  A.to(P.windR, 260); snd('fire');
  // it catches fire in his hand
  await tween(700, p => {
    emit(ADD, { at: H(), n: 3, speed: [0.3, 1.4], dir: UPV, cone: 0.6, color: [0xff8a1f, 0xffd27a, 0xff3d00], size: [0.1, 0.26], life: [0.25, 0.45], grav: -2, kind: 2 });
    if (Math.random() < 0.4) stink(H(), 2, 0.5);
    if (Math.random() < 0.12) camShake(0.1 + p * 0.2);
  }, EASE.lin);
  callout('靴下', '양말 투척', '#ff8a1f');
  A.to(P.tossR, 90); A.expr('shout', 800); camFree(5);
  const start = H(), end = e.dodged || e.evaded ? D.chestPos().addScaledVector(d, 1.2) : gojoBlock(D, A, e);
  const fly = sockMesh(); fly.scale.setScalar(1.4);
  snd('whoosh'); speedLines(); camKick(0.4);
  go(tween(260, () => emit(ADD, { at: fly.position, n: 6, speed: [0.3, 1.5], color: [0xff8a1f, 0xffd27a, 0xff3d00], size: [0.14, 0.32], life: [0.25, 0.5], grav: -1, kind: 2 })));
  await throwMesh(fly, start, end, 240, 0.6, 18);
  fly.visible = false;
  hitstop(140); snd('fire'); snd('boom');
  shock(end, 0xff6a1f, 3.4, 600);
  const fb = orb(end, 0xffb050, 0.5, 500); go(tween(500, p => { fb.scale = 1 + p * 4.5; }, EASE.out));
  emit(ADD, { at: end, n: 140, speed: [1, 6], dir: UPV, cone: 1.1, color: [0xfff2c2, 0xffb050, 0xff6a1f], size: [0.15, 0.4], life: [0.4, 1.0], drag: 1.8, grav: -2, kind: 2 });
  stink(end, 40, 1.8, 0.5); flies(end.clone().add(new V3(0, 0.4, 0)), 8, 1600);
  ring(new V3(end.x, 0.05, end.z), 0xff6a1f, 0.6, 5.5, 800);
  impact({ at: end, blur: 1.1, chroma: 0.03, ms: 700 }); screenFlash('r'); camShake(1.2); lightPulse(end, 0xff8a1f, 8, 900);
  if (!e.blocked) scorch(new V3(end.x, 0, end.z), 2.6, 0x6a5a30);
  await landHit(A, D, e, { at: end, color: 0xffb050, kd: 3, lift: 1.2, flash: 0xffb050 });
  letterbox(false);
  await wait(420); go(A.stance(300));
}
// 한 달 안 씻은 몸: he spreads his arms; a month of not washing comes off him in one wave that nothing stops
async function doWorld(A, D, e) {
  const d = dirFrom(A, D);
  letterbox(true);
  if (!e.copied) await cutinOnce(A.id, 'world', '一月不洗', '한 달 안 씻은 몸');
  A.hold = true; A.face = D.pos; A.to(P.spread, 320); A.expr('shout', 2000);
  shotFit(A.pos.clone().lerp(D.pos, 0.5).add(new V3(0, 1.1, 0)), sideOf(d), 0.12, [A.pos, D.pos], { k: 3, fov: 52 });
  impact({ vig: 0.9, ms: 2200, hold: 0.8 });
  slowmo(0.5, 1200);
  // it builds up round him: smell, flies, the air turns yellow-green
  await tween(900, p => {
    stink(A.chestPos(), 4, 0.8 + p, 0.6);
    if (Math.random() < 0.15) flies(A.chestPos().add(new V3(rnd(-1, 1), rnd(0, 1), rnd(-1, 1))), 4, 900);
    if (Math.random() < 0.15) camShake(0.1 + p * 0.3);
  }, EASE.lin);
  hitstop(160); snd('boom'); snd('world');
  // the wave: a wall of green that rolls over everything
  const c = A.chestPos();
  shock(c, 0x8fa31e, 9, 1100); shock(c, 0xc8d860, 5, 700);
  ring(new V3(A.pos.x, 0.05, A.pos.z), 0x8fa31e, 0.5, 14, 1200); ring(new V3(A.pos.x, 0.06, A.pos.z), 0xd4e27a, 0.4, 9, 900);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; emit(DUST, { at: c.clone().add(new V3(Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6)), n: 6, speed: [4, 9], dir: new V3(Math.cos(a), 0.15, Math.sin(a)), cone: 0.2, color: STINK, size: [0.6, 1.4], life: [0.9, 1.6], drag: 1.6, grav: -0.2, kind: 1 }); }
  const at = D.chestPos();
  go(wait(260).then(() => { stink(at, 50, 2, 0.6); flies(D.headPos().add(new V3(0, 0.3, 0)), 10, 2000); stinkLines(D.headPos().add(new V3(0, 0.3, 0)), 0x6f7a2a, 1.5); D.expr('hurt', 1500); }));
  impact({ at, chroma: 0.03, vig: 0.7, blur: 0.8, ms: 1200, hold: 0.3 });
  camShake(1.4);
  await wait(300);
  await landHit(A, D, e, { at, color: 0xd4e27a, kd: 3, lift: 1.2 });
  camFree(4); letterbox(false);
  await wait(480); go(A.stance(300));
}
// 코딱지 튕기기: right after his attack he picks his nose and flicks it
async function doTool(A, D, e) {
  A.face = D.pos; A.to(P.pickNose, 160);
  callout('鼻糞', '코딱지 튕기기', '#c8d860', true);
  await wait(200);
  A.to(P.flick, 70); snd('tick');
  const from = A.handPos('r'), to = gojoBlock(D, A, e);
  const b = new THREE.Mesh(SPH, gagMat(0x7a8a2a)); b.scale.setScalar(0.06);
  go(tween(200, () => emit(DUST, { at: b.position, n: 1, speed: [0, 0.2], color: STINK, size: [0.12, 0.2], life: [0.3, 0.5], kind: 1 })));
  await throwMesh(b, from, to, 180, 0.3, 30);
  b.visible = false;
  if (!e.blocked && !e.evaded) { emit(DUST, { at: to, n: 14, speed: [0.5, 2], color: [0x7a8a2a, 0x9aae3a], size: [0.08, 0.18], life: [0.3, 0.6], grav: 5, kind: 1 }); D.expr('hurt', 800); }
  await landHit(A, D, e, { at: to, color: 0xc8d860, kd: 0.3 });
  if (e.stunned) stinkLines(D.headPos().add(new V3(0, 0.2, 0)));
  await wait(200); go(A.stance(240));
}
