'use strict';
/* ---------- 채호 (재능충): 한 번 보고 따라 하기, 공부 안 해도 1등, 재능 폭발 ---------- */
const CH = 0x1fbf9f, CHW = 0xa0ecdc, CHG = 0xffe27a;
function talentStars(at, n, k) {
  for (let i = 0; i < (n || 4); i++) {
    const s = starMesh(0.18 * (k || 1)), v = randDir(new V3()).multiplyScalar(rnd(1, 2.5)); v.y = Math.abs(v.y) + 0.5;
    s.position.copy(at); addFx(s, 700, (p, dt) => { s.position.addScaledVector(v, dt); v.y -= 4 * dt; s.rotation.z += dt * 8; s.scale.setScalar(0.18 * (k || 1) * (1 - p)); });
  }
}
// 한 번 보고 따라 하기: he strikes the target's own stance for a beat, then does its move better than it does
async function doCopycat(A, D, e) {
  callout('一見', '한 번 보고 따라 하기', CSSC.chaeho, true);
  A.hold = true; A.face = D.pos;
  meleeCam(A, D);
  A.to(D.base || P.stanceC, 220); sayBubble(() => A.headPos(), '이렇게?', 0.4, 700); snd('tick');
  await wait(380);
  await approach(A, D, 1.0, 180);
  A.to(P.windR, 80); await wait(80);
  A.to(P.roundR, 70); snd('whoosh'); await wait(60);
  if (!e.blocked && !e.evaded) talentStars(D.chestPos(), 4);
  await landHit(A, D, e, { melee: true, color: CHW, kd: 0.8 });
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 공부 안 해도 1등: a report card with a big 1 on it, held up, then thrown in the target's face
async function doFirst(A, D, e) {
  callout('首席', '공부 안 해도 1등', CSSC.chaeho, true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.to(P.winC, 180);
  sayBubble(() => A.headPos(), '나 1등 했대', 0.44, 900); snd('tick');
  const card = paperMesh(1.2), held = addFx(card, 700, () => { card.position.copy(A.handPos('r')).add(new V3(0, 0.25, 0)); card.lookAt(camera.position); });
  await wait(520); endFx(held); card.visible = false;
  A.to(P.tossR, 90); snd('whoosh');
  const p = paperMesh(1.3), to = e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.headPos();
  await throwMesh(p, A.handPos('r'), to, 240, 0.3, 12);
  p.visible = false;
  if (!e.blocked && !e.evaded) { shock(to, CH, 1, 280); num(to.clone().add(new V3(0, 0.5, 0)), '1등', 'big'); }
  await landHit(A, D, e, { at: to, color: CHW, kd: 0.7 });
  if (e.burn) sayBubble(() => D.headPos(), '…밤새 공부했는데', 0.38, 1100);
  await wait(240); camFree(4.5);
  go(A.stance(260));
}
// 재능 폭발: a yawn, a stretch — and a flash of pure talent lands the best blow of the fight
async function doProdigy(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'prodigy', '天才', '재능 폭발');
  callout('天才', '재능 폭발', CSSC.chaeho);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 3.5);
  A.to(P.yawn, 220); sayBubble(() => A.headPos(), '하암', 0.4, 600); sgAura(A, [CH, CHG, 0xffffff], 90); snd('charge', 0.9);
  talentStars(A.headPos(), 8, 1.4);
  await wait(500);
  await blink(A, D.pos.clone().addScaledVector(dirFrom(A, D), -1.0), 90);
  A.to(P.roundR, 70); snd('whoosh');
  const at = gojoBlock(D, A, e);
  impact({ at, blur: 0.65, chroma: 0.035, ms: 460 }); shock(at, CH, 2.2, 420); ring(at, CHG, 0.2, 2.6, 420, dirFrom(D, A));
  if (!e.blocked && !e.evaded) talentStars(at, 10, 1.6);
  screenFlash('w'); snd('boom');
  await landHit(A, D, e, { at, color: CHW, flash: 0xffffff, kd: 1.6, lift: 0.5 });
  await wait(300); camFree(4);
  await hopBack(A, D, 4.6, 360);
}
