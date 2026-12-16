'use strict';
/* ---------- 축구부 규언 and 재원 (V77–V5.6 the two halves of 재규; V5.7 two fighters, F.jaegyu and F.jaegyuJ) —
   규언 (리프팅 0~5개, 삑사리 패스, 어어? 드리블, 소녀 슛, AURA) and 재원 (리프팅 10~100개, 완벽한 패스, 슈슈슉 드리블, 콜파머 슛, 신남). ---------- */
const JG = 0x2457d6, JGH = 0xa8c0ff;
const kickTo = (b, from, to, ms, arc, spin) => throwMesh(b, from, to, ms, arc, spin); // (the same ball, kicked again: V78 throwMesh hands it over)
const goalAt = (A, D, e) => (e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.chestPos());
// 패스: 규언's goes the wrong way and only hits the target on the way back; 재원's finds 규언 when he is on the same side, who knocks it on
async function doPass(A, D, e) {
  const good = e.mv === 'passJ';
  callout(good ? '完璧' : '誤蹴', good ? '완벽한 패스' : '삑사리 패스', CSSC.jaegyu, true);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4);
  A.setProp(null);
  A.to(P.kickR, 110, EASE.back); snd('whoosh'); await wait(90);
  const d = dirFrom(A, D), foot = A.pos.clone().addScaledVector(d, 0.4).setY(0.25), b = soccerMesh(0.13), to = goalAt(A, D, e);
  const mate = good && e.auraTo && F[e.auraTo] && F[e.auraTo].on ? F[e.auraTo] : null; // (V5.7) 규언 on 재원's side
  if (good && mate && mate.on && !mate.down) {
    const mf = mate.pos.clone().setY(0.3);
    await kickTo(b, foot, mf, 300, 0.4, 6); snd('tick');
    mate.hold = true; mate.face = D.pos; mate.to(P.kickR, 90, EASE.back); sayBubble(() => mate.headPos(), '나이스!', 0.38, 700);
    await kickTo(b, mf, to, 260, 0.3, 8);
    setTimeout(() => { if (!mate.down) { mate.hold = false; go(mate.stance(260)); } }, 320);
  } else if (good) await kickTo(b, foot, to, 320, 0.5, 8);
  else {
    const off = A.pos.clone().addScaledVector(d, 1.5).addScaledVector(sideOf(d), 1.7).setY(0.5);
    sayBubble(() => A.headPos(), '앗', 0.36, 600);
    await kickTo(b, foot, off, 260, 0.6, 10); snd('tick');
    await kickTo(b, off, to, 260, 0.4, 10);
  }
  b.visible = false;
  await landHit(A, D, e, { at: to, color: JGH, kd: 0.4 });
  if (e.aura !== undefined) tag(mate || A, '규언 AURA +' + TUNE.passAura + ' → ' + e.aura, '#a8c0ff', 52);
  A.setProp('soccer');
  await wait(220); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// 드리블: 규언's "어어?" (the ball gets caught under his feet and he falls on the target); 재원's 슈슈슉 (left, right, left, past him)
async function doDrib(A, D, e) {
  const good = e.mv === 'dribJ';
  callout(good ? 'シュシュッ' : 'アレ', good ? '슈슈슉 드리블' : '어어? 드리블', CSSC.jaegyu, true);
  A.setProp(null);
  await approach(A, D, 1.8, 200);
  const d = dirFrom(A, D), s = sideOf(d), b = soccerMesh(0.13);
  if (good) {
    for (const k of [1, -1, 1]) {
      A.to(P.dribbleLow, 60);
      go(kickTo(b, A.pos.clone().addScaledVector(s, -k * 0.3).setY(0.14), A.pos.clone().addScaledVector(s, k * 0.3).addScaledVector(d, 0.3).setY(0.14), 80, 0, 8));
      await moveTo(A, A.pos.clone().addScaledVector(s, k * 0.45).addScaledVector(d, 0.2), 80, { ghosts: true, ghostColor: JG });
      snd('tick');
      if (!e.blocked && !e.evaded) { D.jit = 0.2; D.lockYaw = null; D.face = A.pos; }
    }
    sayBubble(() => A.headPos(), '슈슈슉', 0.4, 700);
    A.to(P.roundR, 80); snd('whoosh'); await wait(70);
  } else {
    A.to(P.dribbleLow, 120);
    go(kickTo(b, A.pos.clone().addScaledVector(d, 0.3).setY(0.14), A.pos.clone().addScaledVector(d, 0.9).setY(0.14), 200, 0, 6));
    await moveTo(A, A.pos.clone().addScaledVector(d, 0.35), 160);
    sayBubble(() => A.headPos(), '어어?', 0.42, 900);
    A.to(P.trip, 140); snd('whoosh');
    await moveTo(A, D.pos.clone().addScaledVector(d, -0.6), 180, { ease: EASE.in });
  }
  b.visible = false;
  await landHit(A, D, e, { melee: true, color: JGH, kd: good ? 0.7 : 0.5 });
  A.setProp('soccer');
  await wait(200); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 슛: 규언's 소녀 슛 rolls along the floor; 재원's 콜파머 슛 curls in, and he doesn't even smile
async function doShoot(A, D, e) {
  const good = e.mv === 'shootJ';
  if (good && !e.copied && !seenCut.has('jaegyuJshoot')) { seenCut.add('jaegyuJshoot'); await cutin('jaegyuJ', '冷静', '콜파머 슛', 'jaegyuJ', teamOfFighter(A.id) === 1); }
  callout(good ? '冷静' : '少女', good ? '콜파머 슛' : '소녀 슛', CSSC.jaegyu, !good);
  A.hold = true; A.face = D.pos; rangedCam(A, D, 4); A.setProp(null);
  const d = dirFrom(A, D), foot = A.pos.clone().addScaledVector(d, 0.45).setY(0.16), b = soccerMesh(0.14);
  A.to(P.windR, good ? 220 : 300, EASE.inOut); await wait(good ? 220 : 300);
  A.to(P.kickR, 80, EASE.back); snd(good ? 'heavy' : 'whoosh'); await wait(60);
  const to = e.blocked ? goalAt(A, D, e) : good ? D.chestPos() : D.pos.clone().addScaledVector(d, -0.2).setY(0.3);
  if (good) {
    const mid = A.pos.clone().lerp(D.pos, 0.5).addScaledVector(sideOf(d), 1.2).setY(1.4);
    await kickTo(b, foot, mid, 200, 0.2, 14); await kickTo(b, mid, to, 200, 0, 14);
    if (!e.blocked && !e.evaded) { shock(to, JG, 1.8, 380); ring(to, 0xffffff, 0.2, 2.2, 420, cam.pos.clone().sub(to).normalize()); impact({ at: to, blur: 0.5, chroma: 0.025, ms: 420 }); camShake(0.6); }
  } else {
    sayBubble(() => A.headPos(), '슛!', 0.4, 700);
    await kickTo(b, foot, to, 700, 0.05, 4);
  }
  b.visible = false;
  await landHit(A, D, e, { at: to, color: good ? 0xffffff : JGH, kd: good ? 1.1 : 0.3, lift: good ? 0.15 : 0 });
  A.setProp('soccer');
  await wait(260); camFree(4.5);
  go(A.stance(260)); A.hold = false;
}
// AURA (규언's turn): up, he feels it; down, it drains out of him
async function doAura(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  hudTurn(e.a);
  const up = e.n >= 0;
  A.hold = true; A.to(P.auraFeel, 300);
  if (up) { emit(ADD, { at: A.pos.clone().add(new V3(0, 0.3, 0)), n: 30, speed: [0.5, 2], dir: UPV, cone: 0.5, color: [0xa8c0ff, 0xffffff, 0x2457d6], size: [0.05, 0.14], life: [0.5, 1.0], drag: 1, grav: -1 }); snd('charge', 0.3); }
  else { emit(DUST, { at: A.headPos(), n: 10, speed: [0.3, 1], dir: new V3(0, -1, 0), cone: 0.6, color: [0x8a8fa0, 0x5a5f70], size: [0.06, 0.12], life: [0.5, 0.9], grav: 2 }); sayBubble(() => A.headPos(), '…현타', 0.38, 800); }
  tag(A, 'AURA ' + (up ? '+' : '−') + Math.abs(e.n) + ' → ' + e.aura, up ? '#a8c0ff' : '#9fa8c0', 20);
  hud(e);
  await wait(650);
  A.hold = false; go(A.stance(300));
}
async function doAuraInf(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  await cutin('jaegyu', '無限', 'AURA +무한', 'jaegyu', teamOfFighter(e.a) === 1);
  callout('無限', 'AURA +무한', CSSC.jaegyu);
  A.hold = true; A.to(P.auraFeel, 300); A.expr('shout', 1200);
  pressure(A, JG, 1.4); snd('heavy');
  tag(A, 'AURA +무한 · 공격력 +' + Math.round(TUNE.auraInfAtk * 100) + '% · 방어력 +' + Math.round(TUNE.auraInfDef * 100) + '%', '#a8c0ff', 20);
  hud(e);
  await wait(900);
  A.hold = false; go(A.stance(300));
}
// 신남 (재원's turn, now and then)
async function doHype(e) {
  const A = F[e.a];
  if (!A || !A.on || A.down) { hud(e); return wait(100); }
  A.squash(0.6); sayBubble(() => A.headPos(), '가자!', 0.4, 800); snd('tick');
  emit(ADD, { at: A.headPos(), n: 18, speed: [0.5, 1.6], color: [0xffe27a, 0xa8c0ff, 0xffffff], size: [0.05, 0.1], life: [0.4, 0.7], drag: 2 });
  tag(A, '신남 · 공격력 +' + Math.round(TUNE.hypeAtk * 100) + '% · 방어력 +' + Math.round(TUNE.hypeDef * 100) + '% · ' + e.turns + '턴', '#ffe27a', 20);
  hud(e);
  await wait(500);
}
// (V77–V5.6) the other half stepped in; the engine no longer sends 'swap' or 'duoDown' (kept for old replays)
async function doSwap(e) {
  const nb = DUO[e.body];
  if (nb && nb.on && !nb.down) tag(nb, DUO_NAME[e.body] + ' 차례', '#a8c0ff', 20);
  hud(e);
  await wait(e.why === 'down' ? 420 : 160);
}
// the one in front goes down: he lies where he fell, and the other one is all that's left
async function doDuoDown(e) {
  const A = F.jaegyu;
  if (!A || A.down) { hud(e); return wait(200); }
  callout('交代', DUO_NAME[e.body] + ' 쓰러짐', CSSC.jaegyu, true);
  A.down = true; A.hold = true; A.noWalk = true; A.aura = null; A.koDue = false; A.ringOn = 0; A.koFace();
  const r0 = A.body.rotation.x; A.to(P.lie, 480);
  await tween(520, p => { A.body.rotation.x = lerp(r0, -Math.PI / 2, EASE.in2(p)); A.body.position.y = 0.13 * p; }, EASE.lin);
  snd('land'); dust(A.pos, 18, 1.2); camShake(0.4);
  const nb = duoBenchBody();
  if (nb && nb.on && !nb.down) sayBubble(() => nb.headPos(), DUO_NAME[e.body] + '!', 0.42, 900);
  hud(e);
  await wait(500);
}
