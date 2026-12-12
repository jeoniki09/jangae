'use strict';
/* ---------- 형진 (공부): 쪽지 시험, 문제집 내려치기, 수능 한 방 — and his 공부 단계 going up ---------- */
const HJ = 0x4f9dde, HJW = 0xb4d8f5;
// pages fluttering off him (every technique is study too)
function studyPages(A, n) {
  for (let i = 0; i < (n || 3); i++) {
    const p = paperMesh(0.5), from = A.headPos().add(new V3(rnd(-0.3, 0.3), 0.2, rnd(-0.3, 0.3)));
    p.position.copy(from); p.rotation.set(rnd(0, TAU), rnd(0, TAU), 0);
    const v = new V3(rnd(-0.6, 0.6), rnd(0.8, 1.6), rnd(-0.6, 0.6));
    addFx(p, 900, (q, dt) => { p.position.addScaledVector(v, dt); v.y -= 1.5 * dt; p.rotation.x += dt * 4; p.rotation.y += dt * 3; });
  }
}
// 쪽지 시험: a test sheet flies across and slaps onto the target's face
async function doQuiz(A, D, e) {
  callout('小試', '쪽지 시험', CSSC.hyungjin, true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.to(P.tossR, 160); studyPages(A, 2); snd('whoosh');
  await wait(150);
  const p = paperMesh(1.2), to = e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.headPos();
  await throwMesh(p, A.handPos('r'), to, 260, 0.4, 10);
  p.visible = false;
  if (!e.blocked && !e.evaded) { const s = paperMesh(1.1); s.position.copy(D.headPos()).addScaledVector(dirFrom(D, A), 0.25); s.lookAt(camera.position); addFx(s, 900, () => { s.position.y -= 0.004; }); }
  await landHit(A, D, e, { at: to, color: HJW, kd: 0.6 });
  if (e.burn) sayBubble(() => D.headPos(), '???', 0.4, 1000);
  await wait(240); camFree(4.5);
  go(A.stance(260));
}
// 문제집 내려치기: a thick workbook up over his head, then down on the target
async function doBook(A, D, e) {
  callout('問題集', '문제집 내려치기', CSSC.hyungjin, true);
  await approach(A, D, 1.05, 220);
  const bk = bookMesh(1.1);
  const f = addFx(bk, 900, () => { bk.position.copy(A.handPos('r')).lerp(A.handPos('l'), 0.5).add(new V3(0, 0.12, 0)); bk.rotation.y = A.yaw; });
  A.to(P.bookUp, 150); snd('charge', 0.3); studyPages(A, 3);
  await wait(200);
  A.to(P.bookDown, 80); snd('whoosh');
  await wait(80);
  if (!e.blocked && !e.evaded) { shock(D.headPos(), HJ, 1.1, 300); emit(DUST, { at: D.headPos(), n: 14, speed: [1, 3], color: [0xf4f2ea, 0xffffff], size: [0.06, 0.12], life: [0.3, 0.6], grav: 3, kind: 1 }); }
  await landHit(A, D, e, { color: HJW, kd: 1.0, lift: 0 });
  endFx(f);
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 수능 한 방: everything he studied, all at once — a storm of answer sheets, then the full-marks sheet slams home
async function doExam(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'exam', '修能', '수능 한 방');
  callout('修能', '수능 한 방', CSSC.hyungjin);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 3.5);
  A.to(P.bookUp, 200); sgAura(A, [HJ, HJW, 0xffffff], 90); snd('charge', 1);
  swirl(A.chestPos(), [HJ, HJW], 60, 1.6, 0.8);
  for (let i = 0; i < 12; i++) {
    const p = paperMesh(0.8), from = A.headPos().add(new V3(rnd(-1, 1), rnd(0.3, 1.2), rnd(-1, 1))), to = D.chestPos().add(new V3(rnd(-0.4, 0.4), rnd(-0.4, 0.5), rnd(-0.3, 0.3)));
    go(wait(i * 45).then(() => throwMesh(p, from, to, 260, rnd(0.2, 0.8), 14).then(() => { p.visible = false; if (!e.blocked && !e.evaded) sparks(to, HJW, 4, 0.5); })));
  }
  await wait(560);
  A.to(P.thrust, 90); screenFlash('w'); snd('boom');
  const at = gojoBlock(D, A, e);
  impact({ at, blur: 0.6, chroma: 0.03, ms: 460 });
  shock(at, HJ, 2.2, 420); ring(at, HJW, 0.2, 2.4, 420, dirFrom(D, A));
  num(at.clone().add(new V3(0, 0.6, 0)), '100점', 'crit');
  await landHit(A, D, e, { at, color: HJW, flash: HJW, kd: 1.6, lift: 0.5 });
  await wait(320); camFree(4);
  go(A.stance(300));
}
// 공부 단계 25 · 50 · 75 · 100: a page turns over his head and the glow gets brighter
async function doStudy(e) {
  const A = F[e.a];
  if (!A || !A.on) { hud(e); return; }
  studyPages(A, 4); A.flash(HJW, 0.6);
  ring(new V3(A.pos.x, 0.05, A.pos.z), HJ, 0.3, 2.4, 600);
  callout('工夫', '공부 ' + e.lvl + '단계', CSSC.hyungjin, true);
  tag(A, '공격력 +' + Math.round(TUNE.studyAtk * e.lvl * 1000) / 10 + '% · 방어력 +' + Math.round(Math.min(0.9, TUNE.studyDef * e.lvl) * 1000) / 10 + '%', '#b4d8f5', 30);
  snd('heal'); hud(e);
  await wait(520);
}
