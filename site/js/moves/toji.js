'use strict';
/* ---------- 대도: the thief (학폭 보내기, 돈 훔치기, 이어폰 훔치기) ---------- */
async function doWeapon(A, D, e) {
  const mv = e.mv;
  callout(META[mv].jp, META[mv].kr, '#a4efbf', true);
  if (mv === 'cloud') await sendCrew(A, D, e);
  else if (mv === 'soul') await pickPocket(A, D, e);
  else await snatchBuds(A, D, e);
  A.flail = 0;
  A.setProp(null);
}
// 학폭 보내기: a whistle, and a crew of delinquents runs in and piles onto the target in a cloud of dust
async function sendCrew(A, D, e) {
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.to(P.point, 160); snd('tick');
  num(A.headPos().add(new V3(0, 0.4, 0)), '휘익~', 'big');
  await wait(260);
  const d = dirFrom(A, D), s = sideOf(d), H = D.height || 2;
  const crew = [];
  for (let i = 0; i < 3; i++) {
    const t = thugMesh(0.95), from = A.pos.clone().addScaledVector(d, -2.5).addScaledVector(s, (i - 1) * 1.6);
    const spot = D.pos.clone().addScaledVector(d, -0.75).addScaledVector(s, (i - 1) * 0.55);
    t.position.copy(from); t.rotation.y = Math.atan2(d.x, d.z);
    crew.push({ t, from, spot });
  }
  // they run in
  for (const c of crew) addFx(c.t, 2200, (p, dt, me) => {
    const ms = me.t * 1000;
    if (ms < 420) { c.t.position.lerpVectors(c.from, c.spot, EASE.inOut(ms / 420)); c.t.position.y = Math.abs(Math.sin(ms / 60)) * 0.12; }
    else if (ms < 1500) { c.t.position.copy(c.spot).add(new V3(rnd(-0.12, 0.12), Math.abs(Math.sin(ms / 45)) * 0.15, rnd(-0.12, 0.12))); c.t.rotation.y = Math.atan2(d.x, d.z) + rnd(-0.5, 0.5); }
    else { const q = (ms - 1500) / 700; c.t.rotation.y = Math.atan2(-d.x, -d.z); c.t.position.lerpVectors(c.spot, c.from.clone().addScaledVector(s, 3), q); c.t.position.y = Math.abs(Math.sin(ms / 60)) * 0.12; }
  });
  snd('whoosh'); await wait(420);
  meleeCam(A, D);
  // the pile-on
  const at = D.pos.clone().setY(H * 0.45);
  go(brawlCloud(at, 1050, Math.max(1, H * 0.55)));
  if (!e.blocked && !e.evaded) for (let i = 0; i < 4; i++) { go(wait(i * 220).then(() => { tap(A, D, e, 0xa4efbf); num(D.headPos().add(new V3(rnd(-0.4, 0.4), 0.3, 0)), ['퍽', '짝', '빡', '퍽'][i], ''); })); }
  await wait(900);
  await landHit(A, D, e, { color: 0xa4efbf, kd: 1.4, lift: 0.4 });
  await wait(450); camFree(4.5);
  go(A.stance(260));
}
// 돈 훔치기: he brushes past the target; coins and notes spill out of its pocket and fly into his sack
async function pickPocket(A, D, e) {
  await approach(A, D, 0.9, 170, { ghost: 0xa4efbf });
  A.to(P.windR, 80); await wait(80);
  A.to(P.thrust, 60); snd('whoosh'); await wait(50);
  const d = dirFrom(A, D);
  // a quick pass to the far side
  go(moveTo(A, D.pos.clone().addScaledVector(d, 1.1).addScaledVector(sideOf(d), 0.5), 150, { ghosts: true, ghostColor: 0xa4efbf }));
  await wait(120);
  if (!e.blocked && !e.evaded) {
    const at = D.chestPos().addScaledVector(sideOf(d), 0.15);
    emit(ADD, { at, n: 18, speed: [1, 3], color: [0xffd76a, 0xffffff], size: [0.05, 0.1], life: [0.3, 0.5], grav: 4 });
    lootFly(at, A.chestPos().add(new V3(0, 0.1, 0)), 12); snd('tick');
    num(at.clone().add(new V3(0, 0.5, 0)), '짤랑짤랑', 'big');
  }
  A.face = D.pos;
  await landHit(A, D, e, { melee: true, color: 0xffd76a, kd: 0.8 });
  await wait(260); camFree(4.5);
  await hopBack(A, D, 4.6, 320);
}
// 이어폰 훔치기: the hook plucks the earbuds out of the target's ears; the music stops and so does its focus
async function snatchBuds(A, D, e) {
  A.setProp('hook');
  await approach(A, D, 0.95, 170, { ghost: 0xa4efbf });
  A.to(P.windR, 80); await wait(80);
  A.to(P.thrust, 60); snd('slash'); await wait(50);
  const at = D.chestPos(), head = D.headPos();
  if (e.unInf === 'spear') { shards(at, 0x8fe3ff, 24); snd('cut'); tag(D, '방패까지 훔쳤다', '#8fe3ff', 52); }
  ring(at, 0xd8e0ff, 0.1, 1.2, 380, dirFrom(D, A));
  if (!e.blocked && !e.evaded) {
    const buds = earbudMesh(); buds.scale.setScalar(Math.max(1, (D.height || 2) * 0.5));
    go(throwMesh(buds, head.clone(), A.handPos('r'), 280, 0.5, 6).then(() => { buds.visible = false; sparks(A.handPos('r'), 0xffffff, 8, 0.4); }));
    num(head.clone().add(new V3(0, 0.35, 0)), '♪…', 'dim');
    go(wait(320).then(() => num(D.headPos().add(new V3(0, 0.45, 0)), '?', 'big')));
  }
  await landHit(A, D, e, { melee: true, color: 0xd8e0ff, kd: 0.9 });
  await wait(220); camFree(4.5);
  await hopBack(A, D, 4.6, 320);
}
