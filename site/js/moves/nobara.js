'use strict';
/* ---------- 제웅: cheekbones (광대뼈 치기, 광대 연타, 광대 폭발, 광대 승천) — every blow lands with the cheekbone itself ---------- */
// one cheekbone landing: an orange flash at the cheekbone and a ring on the target
function cheekHit(A, D, k) {
  const at = D.chestPos(), c = A.cheekPos ? A.cheekPos(D) : A.headPos();
  shock(c, 0xffb98a, 0.5 * (k || 1), 240); sparks(c, 0xffffff, 8, 0.5); ring(at, 0xffb98a, 0.1, 1.1 * (k || 1), 260, dirFrom(D, A));
  emit(ADD, { at, n: Math.round(14 * (k || 1)), speed: [1, 4], color: [0xffb98a, 0xffffff], size: [0.05, 0.12], life: [0.2, 0.4], drag: 3 });
}
// 광대 연타: the head whipped left, right, left — three cheekbone blows, each one leaving a mark
async function doNail(A, D, e) {
  callout('顴骨連打', '광대 연타', '#ffb98a', true);
  meleeCam(A, D);
  A.hold = true; A.face = D.pos;
  await approach(A, D, e.blocked ? 1.35 : 0.95, 200);
  for (let i = 0; i < 3; i++) {
    const L = i % 2 === 1;
    A.to(L ? P.cheekWindL : P.cheekWind, 90); await wait(90);
    if (A.cheekPop) A.cheekPop(260, 1.3);
    A.to(L ? P.cheekHitL : P.cheekHit, 60); snd('heavy'); await wait(55);
    if (!e.blocked && !e.evaded) { cheekHit(A, D, 0.8); D.jit = 0.3; camShake(0.25); }
    if (i < 2) await wait(40);
  }
  await landHit(A, D, e, { color: 0xffb98a, kd: 0.6 });
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// 광대 승천: a huge grin swells the cheekbones up, and he launches cheekbone-first into the target, sending it skyward
async function doResonance(A, D, e) {
  A.hold = true; A.face = D.pos;
  A.to(P.headUp, 240); A.expr('shout', 1600);
  if (A.cheekPop) A.cheekPop(1500, 2.2);
  shotFit(A.headPos(), sideOf(dirFrom(A, D)).multiplyScalar(0.8).addScaledVector(dirFrom(A, D), 0.6), 0.08, [A.pos], { k: 4, fov: 42, min: 2.2 });
  num(A.headPos().add(new V3(0, 0.5, 0)), '씨익', 'big');
  emit(ADD, { at: A.headPos(), n: 24, speed: [0.2, 0.8], color: [0xffb98a, 0xffffff], size: [0.04, 0.1], life: [0.3, 0.6], drag: 2 });
  await wait(420);
  callout('昇天', '광대 승천', '#ffb98a');
  camFree(4);
  A.to(P.crouchPower, 120); await wait(120);
  const d = dirFrom(A, D), from = A.pos.clone(), to = D.pos.clone().addScaledVector(d, -0.8);
  A.to(P.cheekHit, 80); snd('whoosh');
  await tween(160, p => { A.pos.lerpVectors(from, to, p); A.pos.y = Math.sin(p * Math.PI) * 0.6; });
  A.pos.y = 0;
  hitstop(120); screenFlash('w'); snd('boom'); camShake(0.7);
  const at = D.chestPos();
  for (let k = 0; k < 3; k++) ring(at, k % 2 ? 0xffffff : 0xffb98a, 0.1, 1.2 + k * 0.5, 500, cam.pos.clone().sub(at).normalize());
  pillar(D.pos, 0xffb98a, 8, 0.8, 700);
  D.flash(0xffb98a, 1);
  emit(ADD, { at, n: 50, speed: [1, 5], dir: UPV, cone: 0.7, color: [0xffb98a, 0xffffff], size: [0.05, 0.14], life: [0.3, 0.7], drag: 2 });
  if (e.used) tag(D, '광대 자국 ' + e.used + '개', '#ffb98a', 52);
  await landHit(A, D, e, { at, color: 0xffb98a, kd: 0.6, lift: 1.6 });
  await wait(300); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}

/* ---------- (V66) 제웅: the pointy cheekbones (no more 광대 자국) ---------- */
// 뾰족 광대 찌르기: the cheekbones swell to a point and she drives one straight in — past the target's own guard
async function doPoke(A, D, e) {
  callout('尖顴', '뾰족 광대 찌르기', '#ffb98a', true);
  meleeCam(A, D);
  A.hold = true; A.face = D.pos;
  if (A.cheekPop) A.cheekPop(700, 1.8);
  await approach(A, D, e.blocked ? 1.35 : 0.9, 200);
  A.to(P.cheekWind, 100); await wait(100);
  A.to(P.cheekHit, 60); snd('heavy'); await wait(55);
  if (!e.blocked && !e.evaded) { cheekHit(A, D, 1.2); D.jit = 0.35; camShake(0.3); }
  await landHit(A, D, e, { color: 0xffb98a, kd: 0.6 });
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// 광대 드릴: the head spins, and the cheekbones bore in — three turns of it, and the wound stays open
async function doDrill(A, D, e) {
  callout('顴骨鑽', '광대 드릴', '#ffb98a', true);
  meleeCam(A, D);
  A.hold = true; A.face = D.pos;
  await approach(A, D, e.blocked ? 1.35 : 0.95, 200);
  if (A.cheekPop) A.cheekPop(900, 1.6);
  for (let i = 0; i < 3; i++) {
    const L = i % 2 === 1;
    A.to(L ? P.cheekWindL : P.cheekWind, 80); await wait(80);
    A.to(L ? P.cheekHitL : P.cheekHit, 55); snd('heavy'); await wait(50);
    if (!e.blocked && !e.evaded) { cheekHit(A, D, 0.8); D.jit = 0.3; camShake(0.22); }
    if (i < 2) await wait(35);
  }
  await landHit(A, D, e, { color: 0xffb98a, kd: 0.6 });
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// 광대 승천 (V66: no marks to set off): the grin swells the cheekbones up and she launches, sending the target skyward
async function doRise(A, D, e) { return doResonance(A, D, e); }
// 광대 미사일: both cheekbones fire off her face like missiles, trailing smoke, and burst on the target
async function doMissile(A, D, e) {
  A.hold = true; A.face = D.pos;
  rangedCam(A, D);
  A.to(P.headUp, 200); A.expr('shout', 1400);
  if (A.cheekPop) A.cheekPop(1200, 2.4);
  callout('顴骨彈', '광대 미사일', '#ff8a5a');
  await wait(360);
  snd('whoosh');
  const at = D.chestPos();
  for (const sx of [1, -1]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 10), toon(0xe8a888)); m.rotation.x = Math.PI / 2;
    const from = A.headPos().addScaledVector(sideOf(dirFrom(A, D)), sx * 0.12);
    go(throwMesh(m, from, at.clone().addScaledVector(sideOf(dirFrom(A, D)), sx * 0.15), 360, 0.8, 0).then(() => { m.visible = false; }));
    for (let i = 0; i < 6; i++) go(wait(i * 50).then(() => emit(DUST, { at: from.clone().lerp(at, i / 6), n: 4, speed: [0.2, 0.6], color: [0x8a8a8a, 0xc8c8c8], size: [0.15, 0.3], life: [0.4, 0.7], drag: 2, kind: 1 })));
  }
  await wait(380);
  hitstop(100); snd('boom'); camShake(0.7);
  shock(at, 0xff8a5a, 1.4, 360); sparks(at, 0xffffff, 20, 1.2); ring(at, 0xff8a5a, 0.2, 2.2, 420, cam.pos.clone().sub(at).normalize());
  await landHit(A, D, e, { at, color: 0xff8a5a, kd: 1.0 });
  await wait(260); go(A.stance(260)); camFree(4.5);
}
