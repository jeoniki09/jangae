'use strict';
/* ---------- 한길: the block game (blocks, lava, a piston, a diamond sword, a bomb block) ---------- */
// 용암 양동이: he swings a bucket and the lava lands at the target's feet; the floor boils and the target hops about
async function doBlue(A, D, e) {
  callout('溶岩', '용암 양동이', '#ff8a2a');
  rangedCam(A, D);
  A.hold = true; A.face = D.pos; A.setProp('bucket');
  A.to(P.windR, 200); snd('whoosh');
  await wait(220);
  A.to(P.tossR || P.point, 120);
  const from = A.handPos('r'), to = new V3(D.pos.x, 0.1, D.pos.z).addScaledVector(dirFrom(D, A), e.blocked ? 0.9 : 0);
  const blob = new THREE.Group(); blob.add(outlined(SPH, gagMat(0xff7a1a), 1.06)); blob.scale.setScalar(0.22);
  go(tween(420, () => emit(ADD, { at: blob.position, n: 3, speed: [0.2, 1], color: [0xffb040, 0xff6a1a], size: [0.08, 0.18], life: [0.2, 0.4], grav: 2 })));
  await throwMesh(blob, from, to, 380, 1.6, 6);
  blob.visible = false;
  hitstop(70); snd('fire'); snd('boom');
  // the lava pool: a flat glowing puddle that bubbles, then cools to stone
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(to.x, 0.025, to.z);
  addFx(pool, 2200, p => { pool.scale.setScalar(Math.min(1, p / 0.08) * 1.3); pool.material.color.setHex(p < 0.6 ? 0xff6a1a : 0x6a5a52); pool.material.opacity = p < 0.85 ? 0.95 : (1 - p) / 0.15; if (p < 0.6 && Math.random() < 0.4) emit(ADD, { at: new V3(to.x + rnd(-1, 1), 0.1, to.z + rnd(-1, 1)), n: 1, speed: [0.5, 1.5], dir: UPV, cone: 0.3, color: [0xffb040, 0xff6a1a], size: [0.08, 0.16], life: [0.3, 0.6], grav: 2 }); });
  emit(ADD, { at: to.clone().setY(0.2), n: 60, speed: [1.5, 5], dir: UPV, cone: 0.7, color: [0xfff2c2, 0xffb040, 0xff6a1a], size: [0.1, 0.26], life: [0.3, 0.7], drag: 1.4, grav: 5 });
  ring(new V3(to.x, 0.05, to.z), 0xff8a2a, 0.3, 2.2, 420); lightPulse(to.clone().setY(0.6), 0xff6a1a, 4, 500);
  if (!e.blocked && !e.evaded) {
    // hot feet: the target hops
    const held = D.hold; D.hold = true; D.noWalk = true;
    go(D.to(P.hitFwd, 160)); D.expr('hurt', 900);
    await tween(420, p => { D.pos.y = Math.abs(Math.sin(p * Math.PI * 2)) * 0.45; });
    D.pos.y = 0; D.noWalk = false; D.hold = held;
  }
  await landHit(A, D, e, { at: D.chestPos(), color: 0xffb040, kd: 0.5 });
  A.setProp(null);
  await wait(220); go(A.stance(260));
}
// 피스톤 펀치: a block drops in front of him, a piston head shoots out of it and sends the target flying
async function doRed(A, D, e) {
  callout('押出', '피스톤 펀치', '#c8a46a');
  rangedCam(A, D);
  const d = dirFrom(A, D);
  A.hold = true; A.face = D.pos; A.to(P.palm, 180);
  const base = A.pos.clone().addScaledVector(d, 0.9); base.y = 0.45;
  block(base, 'stone', 0.9, 1600, { ry: Math.atan2(d.x, d.z) }); snd('block'); dust(base, 8, 0.7);
  await wait(260);
  const head = new THREE.Group();
  const plate = outlined(GAG_BOX, gagMat(0xc99a58), 1.05); plate.scale.set(0.95, 0.95, 0.18); head.add(plate);
  const rod = outlined(GAG_BOX, gagMat(0x8d8f96), 1.06); rod.scale.set(0.25, 0.25, 1); rod.position.z = -0.5; head.add(rod);
  head.rotation.y = Math.atan2(d.x, d.z);
  const start = base.clone().addScaledVector(d, 0.5), end = gojoBlock(D, A, e).setY(0.6).addScaledVector(d, -0.3);
  snd('whoosh'); speedLines(); camKick(0.3);
  await new Promise(res => addFx(head, 900, p => {
    const q = Math.min(1, p / 0.18);
    head.position.lerpVectors(start, end, EASE.out2 ? EASE.out2(q) : q);
    rod.scale.z = 0.2 + head.position.distanceTo(start) * 1.1; rod.position.z = -rod.scale.z / 2;
    if (p > 0.75) head.position.lerpVectors(end, start, (p - 0.75) / 0.25);
    if (q >= 1 && !head.userData.hit) { head.userData.hit = true; res(); }
  }));
  hitstop(90); snd('heavy'); snd('boom');
  shock(end, 0xc8a46a, 2.2, 360); ring(end, 0xffffff, 0.2, 1.6, 300, d.clone().negate());
  cubeBurst(end, ['stone', 'wood'], 8, 1);
  dust(D.pos, 16, 1.4); camShake(0.8); impact({ at: end, blur: 0.8, chroma: 0.02, ms: 420 });
  await landHit(A, D, e, { at: end, color: 0xffe0a0, kd: 3.6, lift: 1.0 });
  await wait(320); go(A.stance(280));
}
// 다이아 검 / 폭탄 블록 (purple · selfPurple)
async function doPurple(A, D, e) {
  if (e.mv === 'selfPurple') return doTnt(A, D, e);
  const d = dirFrom(A, D);
  letterbox(true);
  if (!e.copied) await cutinOnce(A.id, 'purple', '金剛劍', '다이아 검');
  A.hold = true; A.face = D.pos; A.setProp('dsword');
  A.to(P.swordUp, 380, EASE.inOut);
  shotFit(A.pos.clone().addScaledVector(d, 0.8).add(new V3(0, 1.5, 0)), d.clone().multiplyScalar(-0.85).addScaledVector(sideOf(d), 0.55), 0.08, [A.pos], { k: 3.6, fov: 52 });
  snd('charge', 0.8);
  // the blade glints; cyan cube sparkles circle him
  const tip = () => A.tipPos();
  await tween(700, p => {
    if (Math.random() < 0.6) emit(ADD, { at: tip(), n: 2, speed: [0.2, 1], color: [0x5ff0e6, 0xffffff], size: [0.06, 0.14], life: [0.3, 0.5] });
    if (Math.random() < 0.25) block(A.pos.clone().add(new V3(Math.cos(p * 12) * 1.4, 0.3 + p * 1.6, Math.sin(p * 12) * 1.4)), 'diamond', 0.14, 500, { pop: true });
    if (Math.random() < 0.1) camShake(0.1 + p * 0.2);
  });
  callout('金剛劍', '다이아 검', '#5ff0e6');
  camFree(5);
  await approach(A, D, e.blocked ? 1.4 : 1.1, 160, { ghost: 0x5ff0e6 });
  // three cuts, each leaving cyan cubes in the air, then the big one
  const at = gojoBlock(D, A, e);
  for (const [pose, r] of [['swordSweep', -0.4], ['swordSide', 0.6], ['swordDown', -1.2]]) {
    A.to(P[pose], 80); snd('slash'); await wait(70);
    slash(at, 0x5ff0e6, 1.3, 320, r); slash(at, 0xffffff, 1.0, 260, r);
    if (!e.blocked && !e.evaded) cubeBurst(at, ['diamond'], 4, 0.8, 0.1);
    await wait(60);
  }
  A.to(P.swordUp, 140); await wait(150);
  A.to(P.swordDown, 90); A.expr('shout', 900); await wait(70);
  hitstop(150); screenFlash('w'); snd('boom'); snd('slash');
  slash(at, 0x5ff0e6, 2.6, 520, -0.9); slash(at, 0xffffff, 2.1, 420, -0.9);
  groundCut(A.pos, inArena(new V3(at.x, 0, at.z).addScaledVector(d, 6)), 0x5ff0e6, 1.0, 1400);
  shock(at, 0x5ff0e6, 3.2, 500); ring(new V3(at.x, 0.05, at.z), 0x9ff8f0, 0.4, 4.2, 600);
  if (!e.blocked && !e.evaded) { cubeBurst(at, ['diamond', 'stone'], 14, 1.4); debris(at, 12, 1.4); }
  impact({ at, blur: 1.1, chroma: 0.03, ms: 600 }); camShake(1.1); lightPulse(at, 0x5ff0e6, 7, 600);
  await landHit(A, D, e, { at, color: 0x9ff8f0, kd: e.grazed ? 1.4 : 3.8, lift: e.grazed ? 0.35 : 1.2 });
  letterbox(false);
  await wait(320); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
  A.setProp(null);
}
// 폭탄 블록: a bomb block right in front of the target, a fizzing fuse, and everything goes up (him too, sometimes)
async function doTnt(A, D, e) {
  const d = dirFrom(A, D);
  letterbox(true);
  if (!e.copied) await cutinOnce(A.id, 'purple', '爆塊', '폭탄 블록');
  A.hold = true; A.face = D.pos;
  await approach(A, D, 1.6, 180);
  A.to(P.palm, 160); snd('block');
  const at = A.pos.clone().lerp(D.pos, 0.55); at.y = 0.35;
  block(at, 'tnt', 0.7, 1500, { ry: Math.atan2(d.x, d.z) });
  callout('爆塊', '폭탄 블록', '#ff5a3a');
  shotFit(at.clone().setY(0.8), sideOf(d), 0.12, [A.pos, D.pos], { k: 3.4, fov: 46 });
  snd('charge', 0.6);
  // the fuse fizzes and the block blinks white
  await tween(900, p => {
    emit(ADD, { at: at.clone().setY(0.78), n: 2, speed: [0.5, 2], dir: UPV, cone: 0.8, color: [0xffffff, 0xffe070, 0xff8a2a], size: [0.04, 0.1], life: [0.2, 0.4], grav: 3 });
    if (Math.floor(p * 9) % 2 === 0 && Math.random() < 0.3) lightPulse(at, 0xffffff, 2, 120);
  }, EASE.lin);
  camFree(5);
  hitstop(170); screenFlash('w'); snd('boom'); snd('world');
  const c = at.clone().setY(0.8);
  shock(c, 0xffb040, 5.5, 700); shock(c, 0xffffff, 2.6, 400);
  const fb = orb(c, 0xffb040, 0.6, 600); go(tween(600, p => { fb.scale = 1 + p * 5; }, EASE.out));
  emit(ADD, { at: c, n: 160, speed: [2, 8], color: [0xfff2c2, 0xffb040, 0xff6a1a], size: [0.12, 0.34], life: [0.4, 0.9], drag: 1.6, grav: 1 });
  emit(DUST, { at: c, n: 30, speed: [1, 3.5], dir: UPV, cone: 1.2, color: [0x3a3a3e, 0x55555a], size: [0.6, 1.3], life: [1, 1.8], drag: 1, grav: -0.4, kind: 1 });
  cubeBurst(c, ['stone', 'dirt', 'grass', 'tnt'], 22, 1.6, 0.16);
  ring(new V3(c.x, 0.05, c.z), 0xffb040, 0.6, 6.5, 800); scorch(c, 3.2, 0x5a4a40);
  impact({ at: c, blur: 1.4, chroma: 0.05, ms: 800 }); camShake(1.5); lightPulse(c, 0xffb040, 10, 800);
  await landHit(A, D, e, { at: D.chestPos(), color: 0xffd080, kd: 4, lift: 1.4 });
  letterbox(false);
  await wait(420); go(A.stance(320));
}
