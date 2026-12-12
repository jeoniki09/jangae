'use strict';
/* ---------- 주환: muscles (드롭킥, 바닥 내려찍기, 바벨 낙하) ---------- */
const JY = 0xffc06a, JW = 0xfff2c2; // his gold, white
// sweat flying off a body
function sweat(at, n, k) { emit(ADD, { at, n: n || 14, speed: [1, 3.5 * (k || 1)], color: [0xffffff, 0xd8f0ff], size: [0.04, 0.1], life: [0.25, 0.5], grav: 6, drag: 1.5 }); }
// aching where it landed (근육통): little throbbing marks
function embersOn(D, ms) {
  go(tween(ms, () => { if (Math.random() < 0.25) { const p = D.chestPos().add(new V3(rnd(-0.25, 0.25), rnd(-0.4, 0.3), rnd(-0.2, 0.2))); ring(p, 0xff8a5a, 0.05, 0.3, 300, cam.pos.clone().sub(p).normalize()); } }, EASE.lin));
}
// 드롭킥: a run-up, a leap, both feet into the target's chest
async function doInsects(A, D, e) {
  callout('飛蹴', '드롭킥', CSSC.jogo, true);
  A.hold = true; A.face = D.pos;
  meleeCam(A, D);
  const d = dirFrom(A, D);
  A.to(P.flex, 160); sweat(A.headPos(), 10); await wait(170);
  A.to(P.dash, 140); snd('whoosh');
  await moveTo(A, D.pos.clone().addScaledVector(d, -2.6), 200, { ghosts: true, ghostColor: JY });
  // the leap
  A.to(P.dropkick, 120);
  const from = A.pos.clone(), to = D.pos.clone().addScaledVector(d, e.blocked ? -1.5 : -0.9);
  await tween(240, p => { A.pos.lerpVectors(from, to, p); A.pos.y = Math.sin(p * Math.PI) * 0.9 + p * 0.3; A.body.rotation.x = -0.6 * Math.sin(p * Math.PI); });
  const at = gojoBlock(D, A, e);
  hitstop(90); snd('heavy'); snd('boom');
  shock(at, JY, 2, 380); ring(at, 0xffffff, 0.2, 1.6, 300, d.clone().negate());
  if (!e.blocked && !e.evaded) { sweat(at, 24, 1.3); dust(D.pos, 14, 1.3); }
  impact({ at, blur: 0.6, chroma: 0.02, ms: 420 }); camShake(0.7);
  await landHit(A, D, e, { at, color: JY, flash: JY, kd: 1.6, lift: 0.5 });
  // he lands on his back and springs up
  await tween(220, p => { A.pos.y = (1 - p) * 0.3; A.body.rotation.x = -0.6 * (1 - p); });
  A.pos.y = 0; A.body.rotation.x = 0;
  if (e.scald) embersOn(D, 900);
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// 바닥 내려찍기: a fist into the floor; a crack runs to the target and the ground under it bursts up
async function doErupt(A, D, e) {
  callout('震脚', '바닥 내려찍기', CSSC.jogo, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D);
  A.to(P.liftUp, 200); A.expr('shout', 1200); snd('charge', 0.6);
  await wait(220);
  A.to(P.crouchPower, 90); camShake(0.5); snd('heavy');
  const base = new V3(D.pos.x, 0, D.pos.z);
  dust(A.pos, 16, 1.4); ring(new V3(A.pos.x, 0.05, A.pos.z), JY, 0.3, 2.4, 400);
  groundCut(A.pos, base, 0x5a4030, 0.35, 1200);
  let st = 0;
  await tween(300, p => { if (p - st > 0.12) { st = p; const pt = A.pos.clone().lerp(base, p); dust(pt, 3, 0.8); debris(pt, 2, 0.8); camShake(0.12); } });
  hitstop(90); snd('boom');
  // the floor under the target goes up in slabs
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, slab = outlined(new THREE.BoxGeometry(0.7, 0.18, 0.7), gagMat(0x8a7a6a), 1.05); const p0 = base.clone().add(new V3(Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6)); slab.position.copy(p0); const v = new V3(Math.cos(a) * 1.5, rnd(4, 6), Math.sin(a) * 1.5), sp = rnd(4, 8); addFx(slab, 900, (p, dt) => { v.y -= 14 * dt; slab.position.addScaledVector(v, dt); if (slab.position.y < 0.1) { slab.position.y = 0.1; v.set(0, 0, 0); } slab.rotation.x += sp * dt; slab.rotation.z += sp * 0.6 * dt; }); }
  ring(new V3(base.x, 0.05, base.z), JY, 0.4, 3.6, 600); shock(base.clone().setY(0.6), JY, 2.4, 480);
  debris(base, 18, 1.8); dust(base, 24, 2);
  impact({ at: base.clone().setY(1), blur: 0.8, chroma: 0.02, ms: 560 }); camShake(0.9);
  await landHit(A, D, e, { at: D.chestPos(), color: JY, flash: JY, kd: 0.8, lift: 1.3, waitKnock: false });
  if (e.scald) embersOn(D, 1100);
  await wait(320); go(A.stance(280));
}
// 바벨 낙하: he heaves a giant barbell up over his head and hurls it; it comes down on the target from the sky
async function doMeteor(A, D, e) {
  const d = dirFrom(A, D);
  letterbox(true);
  if (!e.copied) await cutinOnce(A.id, 'meteor', '重量', '바벨 낙하');
  A.hold = true; A.face = D.pos; A.to(P.liftUp, 300); A.expr('shout', 2400);
  impact({ vig: 0.8, ms: 2200, hold: 0.7 });
  const hit = e.dodged || e.evaded ? D.pos.clone().addScaledVector(sideOf(d), 1.4) : D.pos.clone();
  const bar = barbellMesh(0.55); bar.rotation.y = Math.atan2(d.x, d.z) + Math.PI / 2;
  const held = () => A.headPos().add(new V3(0, 0.55 * A.B.h, 0));
  addFx(bar, 1500, () => { if (!bar.userData.thrown) bar.position.copy(held()); }); // (V85) thrown away afterwards (it stayed in memory)
  shotFit(A.pos.clone().add(new V3(0, 1.6, 0)), d.clone().multiplyScalar(-0.8).addScaledVector(sideOf(d), 0.6), 0.1, [A.pos, { x: A.pos.x, z: A.pos.z, h: 3.4 }], { k: 3.4, fov: 48 });
  snd('charge', 1.2); callout('重量', '바벨 낙하', CSSC.jogo);
  // the strain: he shakes, sweat pours off
  await tween(900, p => { A.jit = 0.15 + p * 0.2; if (Math.random() < 0.5) sweat(A.headPos(), 2, 0.6); if (Math.random() < 0.15) camShake(0.1 + p * 0.25); }, EASE.lin);
  A.to(P.tossR, 120); snd('whoosh');
  bar.userData.thrown = true;
  // up it goes, and down on the target
  const top = hit.clone().add(new V3(-d.x * 3, 16, -d.z * 3)), from = bar.position.clone();
  camShot(A.pos.clone().addScaledVector(d, -3.5).addScaledVector(sideOf(d), 4.5).setY(2.2), hit.clone().setY(4.5), 12, 58);
  await tween(380, p => { bar.position.lerpVectors(from, top, EASE.out(p)); bar.rotation.z += 0.12; });
  const big = barbellMesh(1.6); big.rotation.y = bar.rotation.y; bar.visible = false;
  await new Promise(res => addFx(big, 1600, p => {
    const q = Math.min(1, p / 0.45);
    big.position.lerpVectors(top, hit.clone().setY(0.9), EASE.in2(q));
    if (q < 1 && Math.random() < 0.3) camShake(0.1 + q * 0.3);
    if (q >= 1 && !big.userData.hit) { big.userData.hit = true; res(); }
    if (p > 0.85) big.scale.setScalar(1.6 * (1 - (p - 0.85) / 0.15));
  }));
  hitstop(170); screenFlash('w'); snd('boom'); snd('world'); snd('heavy');
  const at = hit.clone().setY(0.8);
  shock(at, JY, 6, 800); shock(at, 0xffffff, 3, 500);
  ring(new V3(hit.x, 0.05, hit.z), JY, 0.6, 8, 900); ring(new V3(hit.x, 0.06, hit.z), JW, 0.4, 4.5, 600);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + rnd(-0.1, 0.1), r = rnd(3, 5.5); groundCut(hit, new V3(hit.x + Math.cos(a) * r, 0, hit.z + Math.sin(a) * r), 0x3a2a20, 0.16, 2000); }
  debris(hit, 34, 2.2); dust(hit, 40, 2.6); scorch(hit, 3.6, 0x4a3a30);
  impact({ at, blur: 1.4, chroma: 0.05, ms: 900 }); camShake(1.6); lightPulse(at, JY, 8, 900);
  go(wait(300).then(() => { shock(at, JY, 10, 1000); ring(new V3(hit.x, 0.05, hit.z), JY, 1, 11, 1000); dust(hit, 24, 2.2); camShake(0.8); }));
  camFree(5);
  await landHit(A, D, e, { at: D.chestPos(), color: JY, flash: JY, kd: 3.4, lift: 1.5 });
  if (e.scald) embersOn(D, 1300);
  letterbox(false);
  A.to(P.flex, 300); sweat(A.headPos(), 12);
  await wait(600); go(A.stance(320));
}
