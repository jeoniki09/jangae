'use strict';
/* ---------- (V77) 코윤 (좌파·왼손·재산몰수·독): 독 바르기, 재산몰수, 좌파 레프트, 브레인 악셀 (reading a technique, a left answering it) ---------- */
const KY = 0xc2185b, KYP = 0x9b4dff;
function poisonPuff(D, n) {
  emit(ADD, { at: D.chestPos(), n: n || 20, speed: [0.3, 1.4], dir: UPV, cone: 0.9, color: [0x9b4dff, 0x5a1a8a, 0xd8a8ff], size: [0.06, 0.16], life: [0.5, 1.0], drag: 1.2, grav: -0.6 });
}
// 독 바르기: the poisoned left hand rakes once
async function doPoison(A, D, e) {
  callout('毒', '독 바르기', CSSC.koyun, true);
  await approach(A, D, e.blocked ? 1.35 : 1.0, 200);
  A.to(P.clawUpL, 120, EASE.inOut); await wait(120);
  A.to(P.clawDownL, 70, EASE.back); snd('whoosh'); await wait(60);
  if (!e.blocked && !e.evaded) { clawMarks(D, KYP); poisonPuff(D, 26); D.flash(KYP, 0.7); }
  await landHit(A, D, e, { melee: true, color: KYP, kd: 0.3 });
  if (e.poison) tag(A, '독 ' + e.poison + '겹', '#d8a8ff', 52);
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
}
// 재산몰수: "재산몰수!" — a slap of the left hand, and gold runs from the target's pockets to his
async function doSeize(A, D, e) {
  callout('没収', '재산몰수', CSSC.koyun, true);
  A.hold = true; A.face = D.pos;
  await approach(A, D, 1.3, 200);
  A.to(P.point, 160); snd('tick');
  sayBubble(() => A.headPos(), '재산몰수!', 0.44, 1000);
  await wait(300);
  A.to(P.jabL, 70, EASE.back); snd('whoosh'); await wait(60);
  await landHit(A, D, e, { melee: true, color: 0xffd36b, kd: 0.35 });
  if (e.seize) {
    const from = D.chestPos(), to = A.chestPos();
    await tween(520, p => emit(ADD, { at: from.clone().lerp(to, p), n: 3, speed: [0, 0.5], color: [0xffd36b, 0xfff1b0], size: [0.05, 0.11], life: [0.3, 0.5], drag: 2 }), EASE.lin);
    tag(A, '몰수 · 주력 +' + e.seize, '#ffd36b', 52); snd('heal');
  }
  await wait(160); camFree(4.5);
  await hopBack(A, D, 4.6, 340);
  A.hold = false;
}
// 좌파 레프트: a big left hook, heavier for every layer of poison on the target
async function doLefthook(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'lefthook', '左翼', '좌파 레프트');
  callout('左翼', '좌파 레프트', CSSC.koyun);
  await approach(A, D, 1.1, 220);
  A.to(P.windL, 170, EASE.inOut); snd('charge', 0.3); await wait(180);
  A.to(P.jabL, 70, EASE.back); snd('heavy'); await wait(55);
  const at = D.chestPos();
  if (!e.blocked && !e.evaded) {
    shock(at, KY, 1.6, 360); ring(at, KYP, 0.2, 1.8, 400, dirFrom(D, A));
    if (e.hook) poisonPuff(D, 40);
    impact({ at, blur: 0.4, chroma: 0.02, ms: 360 }); camShake(0.5);
  }
  await landHit(A, D, e, { at, color: KY, kd: 1.0, lift: 0.15 });
  if (e.hook) tag(A, '독 ' + e.hook + '겹 노림 · 공격력 +' + Math.round(TUNE.hookPer * e.hook * 100) + '%', '#d8a8ff', 52);
  await wait(240); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 브레인 악셀's answer: one quick left (the reading itself is doBrain)
async function doCounter(A, D, e) {
  tag(A, '브레인 악셀 · 왼손 반격', CSSC.koyun, 78);
  await doMelee(A, D, e);
}
// 브레인 악셀: he saw it coming — the technique never happens
async function doBrain(e) {
  const A = F[e.a], D = F[e.d];
  if (!A || !A.on) { hud(e); return wait(200); }
  hudTurn(e.a);
  callout('読破', '브레인 악셀', CSSC.koyun, true); snd('zap');
  const h = A.headPos();
  ring(h, 0xff7ab0, 0.1, 1.2, 420, cam.pos.clone().sub(h).normalize());
  emit(ADD, { at: h, n: 24, speed: [0.4, 1.6], color: [0xff7ab0, 0xffffff], size: [0.04, 0.1], life: [0.3, 0.6], drag: 2 });
  if (D && D.on) A.face = D.pos;
  sayBubble(() => A.headPos(), '읽었어.', 0.42, 900);
  if (D && D.on && !D.down) { D.jit = 0.3; D.expr('hurt', 700); tag(D, '「' + META[e.mv].ko + '」 읽힘 · 취소', '#ff9ac8', 26); sayBubble(() => D.headPos(), '어…?', 0.36, 800, null, 0.3); }
  hud(e);
  await wait(700);
}
// 독: at the start of a poisoned fighter's turn
async function doPoisonTick(e) {
  const A = F[e.a];
  if (!A || !A.on) { hud(e); return wait(100); }
  poisonPuff(A, 18); A.flash(KYP, 0.5); num(A.chestPos(), '−' + e.dmg, 'self');
  tag(A, e.left ? '독 · 남은 ' + e.left + '겹' : '독이 빠졌다', '#d8a8ff', 20);
  hud(e);
  await wait(360);
}
