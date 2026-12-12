'use strict';
/* ---------- area attacks: 러시아형 부르기, 피지 폭풍, 폭풍 구토, 광대 폭발 ---------- */
// a single target (a copied 러시아형 부르기)
async function doCollapseOne(A, D, e) {
  await collapseFx(A, [D]);
  await landHit(A, D, e, { color: 0xffd0e0, kd: 0.6 });
  await wait(300); go(A.stance(260));
}
// 러시아형 부르기: 야동 phones a very big friend; he bursts in, picks every enemy up in turn and slams them down
async function collapseFx(A, targets) {
  A.hold = true;
  callout('露兄', '러시아형 부르기', '#ff7aa8');
  A.setProp('phone'); A.to(P.phone, 160);
  sayBubble(() => A.headPos(), '형, 와 줘!', 0.46, 900); snd('tick');
  await wait(520);
  A.setProp('lipstick'); go(A.stance(200));
  const s = sideOf(A.forward()), bro = bigBroMesh(1.15), start = A.pos.clone().addScaledVector(s, 3).addScaledVector(A.forward(), -1);
  bro.position.copy(start); bro.rotation.y = A.yaw;
  let cur = start.clone(), slam = 0;
  const broFx = addFx(bro, 600000, (p, dt) => {
    bro.position.lerp(cur, 1 - Math.exp(-dt * 10));
    bro.position.y = slam > 0 ? Math.sin(slam * Math.PI) * 0.6 : 0;
    if (slam > 0) slam = Math.max(0, slam - dt * 3);
    const arm = bro.userData.armL, arm2 = bro.userData.armR;
    if (arm && arm2) { const up = slam > 0 ? 2.6 * slam : 0.2; arm.rotation.x = -up; arm2.rotation.x = -up; }
  });
  dust(start, 18, 1.4); snd('heavy'); camShake(0.4); camFree();
  await wait(300);
  for (const D of targets) {
    const d = dirFrom(A, D);
    cur = D.pos.clone().addScaledVector(d, -1.1);
    bro.rotation.y = Math.atan2(d.x, d.z);
    await wait(260);
    slam = 1; snd('whoosh');
    if (!D.down) { D.hold = true; go(D.to(P.fly, 120)); go(moveTo(D, D.pos.clone(), 300, { arc: 1.4 })); }
    await wait(320);
    snd('boom'); dust(D.pos, 18, 1.4); ring(new V3(D.pos.x, 0.05, D.pos.z), 0xffd0e0, 0.3, 2.6, 500); camShake(0.7);
    impact({ at: D.chestPos(), blur: 0.35, chroma: 0.02, ms: 300 });
    go(wait(250).then(() => { if (!D.down && !D.trance) { D.hold = false; go(D.stance(300)); } }));
  }
  await wait(200);
  cur = cur.clone().addScaledVector(s, 6);
  go(wait(700).then(() => { broFx.t = broFx.life; }));
}
async function doAoe(e) {
  const A = F[e.a];
  if (!A) { hud(e); return; }
  hudTurn(e.a);
  const targets = e.hits.map(h => (h.sub ? shikiBody(h.sub) : null) || F[h.d]).filter(Boolean);
  if (e.mv === 'collapse') {
    camSideFor(e.a); camFree();
    await collapseFx(A, targets);
  } else if (e.mv === 'wave') {
    camSideFor(e.a); camFree();
    A.hold = true; A.to(P.spread, 160); callout('皮脂嵐', '피지 폭풍', '#ffaaa8');
    acneBurst(A, 10); snd('zap'); await wait(170);
    const c = A.chestPos();
    for (let k = 0; k < 3; k++) ring(new V3(A.pos.x, 0.08 + k * 0.4, A.pos.z), k ? KC : KW, 0.4, 6 + k, 520 + k * 80);
    for (const D of targets) { const dd = D.chestPos().sub(c).normalize(); emit(DUST, { at: c, n: 30, speed: [5, 9], dir: dd, cone: 0.25, color: [0xfff1b0, 0xffe27a, 0xffd0c0], size: [0.15, 0.35], life: [0.5, 0.8], drag: 0.8, grav: 2, kind: 1 }); }
    snd('boom'); camShake(0.6);
    await wait(260);
  } else if (e.mv === 'horde') {
    camSideFor(e.a); camFree();
    A.hold = true; A.to(P.vomit, 180); A.expr('shout', 800); callout('大吐', '폭풍 구토', CSSC.geto);
    snd('whoosh');
    for (const D of targets) for (let k = 0; k < 3; k++) go(curseFly(curseFrom(A), D.chestPos().add(new V3(rnd(-0.3, 0.3), rnd(-0.3, 0.3), 0)), 380 + k * 70, 0.8));
    await wait(520); snd('heavy'); camShake(0.4);
  } else if (e.mv === 'twirl') {
    camSideFor(e.a); camFree();
    await twirlFx(A, targets);
  } else if (e.mv === 'hairpin') {
    if (targets[0]) rangedCam(A, targets[0]);
    A.hold = true; A.to(P.snap, 120); if (A.cheekPop) A.cheekPop(500, 1.0);
    callout('爆', '광대 폭발', '#ffb98a');
    snd('tick'); await wait(180);
  }
  // each target takes its share
  for (let i = 0; i < e.hits.length; i++) {
    const h = e.hits[i], D = targets[i];
    if (!D) continue;
    const at = D.chestPos();
    if (e.mv === 'hairpin') { for (let k = 0; k < (h.n || 1); k++) { const p = at.clone().add(new V3(rnd(-0.18, 0.18), rnd(-0.25, 0.3), rnd(-0.1, 0.1))); shock(p, 0xffb98a, 0.6, 260); sparks(p, 0xff8a5a, 8, 0.6); } snd('heavy'); if (D.setNails) D.setNails(0); }
    if (h.blocked) { barrier(D, A.chestPos()); num(at, '盾 무효', 'blk'); continue; }
    if (h.evaded) { evade(D, A); continue; }
    D.flash(0xffffff, 0.9); D.jit = 0.4; D.expr('hurt', 600);
    num(at, '−' + h.dmg, h.dmg >= 150 ? 'big' : '');
    if (h.back) backFx(A, h.back, e.s, null); // (V66) 광대지옥
    if (h.stunned) { tag(D, '행동 불가 1턴', '#ffe27a', 26); D.dazed = true; setTimeout(() => { D.dazed = false; }, 700); }
    if (h.sub) tag(D, '최홍림이 대신 맞았다', CSSC.maho, 52);
    hitstop(40); camShake(0.2);
    await wait(140);
  }
  // 대하율 caught in it
  for (const x of e.sh || []) {
    const b = shikiBody(x.k); if (!b) continue;
    if (e.mv === 'hairpin') { shock(b.chestPos(), 0xffb98a, 0.6, 260); b.setNails(0); }
    b.flash(0xffffff, 0.8); b.jit = 0.4; num(b.chestPos(), '−' + x.dmg, 'dim');
    if (x.broke) { tag(b, SH_NAME[x.k].kr + ' 쓰러짐', '#ff9aa6', 26); go(shikiGone(x.k, true)); }
  }
  hud(e);
  await wait(420);
  A.hold = false; go(A.stance(300)); camFree();
}
