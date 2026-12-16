'use strict';
/* ---------- (V5.7) 자홈 (짜파게티 머리 · 람자홈자홈자홈 · 제로투): 짜파게티 채찍 (doMelee), 짜장 범벅, 람자홈자홈자홈 (흥 +1), 제로투 (흥을 다 써서 크게) ---------- */
const JH = 0xb8742a, JHW = 0xecc890, JH_SAUCE = 0x2a160a;
// notes floating off the singer: small dark discs that drift up and fade
function noteBurst(A, n) {
  for (let i = 0; i < (n || 6); i++) {
    const m = outlined(SPH, gagMat(i % 2 ? JH : 0x3a2a1a), 1.1); m.scale.setScalar(0.06);
    const v = new V3(rnd(-0.6, 0.6), rnd(0.8, 1.6), rnd(-0.6, 0.6));
    m.position.copy(A.headPos()).add(new V3(rnd(-0.2, 0.2), 0.1, rnd(-0.2, 0.2)));
    addFx(m, 900, (p, dt) => { m.position.addScaledVector(v, dt); m.scale.setScalar(0.06 * (1 - p * 0.6)); });
  }
}
// 짜장 범벅: a ladle of black-bean sauce flung in the target's face
async function doSauce(A, D, e) {
  callout('醬', '짜장 범벅', CSSC.jahom, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  A.to(P.tossR, 120); snd('whoosh'); await wait(90);
  const blob = outlined(SPH, gagMat(JH_SAUCE), 1.08); blob.scale.setScalar(0.16);
  const to = e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.headPos();
  await throwMesh(blob, A.handPos('r'), to, 260, 0.35, 6);
  blob.visible = false;
  if (!e.blocked && !e.evaded) emit(DUST, { at: to, n: 18, speed: [0.6, 2.2], color: [JH_SAUCE, 0x4a2a14], size: [0.05, 0.12], life: [0.3, 0.6], grav: 6, kind: 1 });
  await landHit(A, D, e, { at: to, color: JHW, kd: 0.5 });
  if (e.burn) sayBubble(() => D.headPos(), '앗, 눈에!', 0.38, 900);
  await wait(200); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// 람자홈자홈자홈: sung into a fist, ring after ring of it; it gets stuck in the target's head, and 자홈's 흥 goes up
async function doRamja(A, D, e) {
  callout('歌', '람자홈자홈자홈', CSSC.jahom, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  A.to(P.singFist, 200); A.expr('shout', 1400); snd('tick');
  sayBubble(() => A.headPos(), '람자홈자홈자홈~', 0.42, 1200);
  noteBurst(A, 8);
  for (let i = 0; i < 3; i++) go(wait(i * 140).then(() => ring(A.headPos(), JH, 0.2, 1.6, 420, dirFrom(A, D))));
  await wait(420);
  await landHit(A, D, e, { at: D.headPos(), color: JHW, kd: 0.3 });
  if (e.stunned) sayBubble(() => D.headPos(), '…머리에서 안 떠나', 0.36, 1000);
  if (e.groove) tag(A, '흥 ' + e.groove + '/' + TUNE.grooveMax, '#ecc890', 20);
  await wait(200); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// 제로투: four beats of the dance from leg to leg, then the whole swing of it into the target (stronger with every 흥)
async function doZerotwo(A, D, e) {
  if (!e.copied && !seenCut.has('jahomZt')) { seenCut.add('jahomZt'); await cutin('jahom', 'ゼロツー', '제로투', 'jahom', teamOfFighter(A.id) === 1); }
  callout('ゼロツー', '제로투' + (e.groove ? ' · 흥 ' + e.groove : ''), CSSC.jahom);
  A.hold = true; A.face = D.pos; meleeCam(A, D);
  for (let i = 0; i < 4; i++) { A.to(i % 2 ? P.zeroTwoR : P.zeroTwoL, 110); A.squash(0.3); snd('tick'); await wait(150); }
  sayBubble(() => A.headPos(), '제로투!', 0.42, 800);
  await approach(A, D, 1.0, 160);
  A.to(P.roundR, 80); snd('whoosh'); await wait(70);
  if (!e.blocked && !e.evaded) { shock(D.chestPos(), JH, 1.6, 360); impact({ at: D.chestPos(), blur: 0.4, chroma: 0.02, ms: 360 }); camShake(0.5); }
  await landHit(A, D, e, { melee: true, color: JHW, kd: 1.0 });
  await wait(220); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
