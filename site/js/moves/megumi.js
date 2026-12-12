'use strict';
/* ---------- 익배 (가스라이팅): 아으, 안궁금해, 스카ㄱㄱ, and 홍씨 가문의 최홍림 fighting in his place ----------
   (V77) 최홍림 is 홍림 at half his size (SPEC.maho, engine id mahoraga; was 대하율) who has been talked into fighting for him. */
const MG_C = 0x9be8ee;
// 아으 (his basic): an "아으" and a slap
async function doAeu(A, D, e) {
  sayBubble(() => A.headPos(), '아으', 0.42, 650);
  A.expr('shout', 700); snd('tick');
  await doMelee(A, D, e);
}
// 안궁금해: he looks away and holds up a hand; the word itself flies over and smacks the target. Its next move is a basic one.
async function doNocare(A, D, e) {
  callout('無関心', '안궁금해', CSSC.megumi, true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.to(P.palm, 180);
  await wait(140);
  const S = 0.62, b = wordBubble('안궁금해', S), start = A.headPos().add(new V3(0, 0.55, 0));
  const to = e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : e.evaded ? D.headPos().addScaledVector(sideOf(dirFrom(A, D)), 1.2) : D.headPos();
  let done; const arrived = new Promise(r => { done = r; });
  addFx(b, 1150, (p, dt, me) => {
    const t = me.t * 1000;
    if (t < 300) { const k = Math.max(0.01, EASE.back(t / 300)); b.scale.set(S * 2 * k, S * k, 1); b.position.copy(start); }
    else if (t < 600) { const q = EASE.in2((t - 300) / 300); b.position.lerpVectors(start, to, q); b.position.y += Math.sin(q * Math.PI) * 0.3; b.material.rotation = -q * 0.35; b.scale.set(S * 2, S, 1); }
    else { if (done) { done(); done = null; } const q = (t - 600) / 550; b.scale.set(S * 2 * (1 + q * 0.5), S * Math.max(0.05, 1 - q * 0.7), 1); b.material.opacity = 1 - q; }
  });
  snd('whoosh');
  await arrived;
  if (!e.blocked && !e.evaded) { shock(to, MG_C, 0.9, 280); sparks(to, 0xffffff, 12, 0.6); snd('heavy'); camKick(0.25); }
  await landHit(A, D, e, { at: to, color: MG_C, kd: 0.8 });
  if (e.burn) sayBubble(() => D.headPos(), '…', 0.36, 1000);
  await wait(260); camFree(4.5);
  go(A.stance(260));
}
// 스카ㄱㄱ: "스카 ㄱㄱ" — a 스터디카페 sign comes down over the target and turns round: it was a PC방 all along.
// A seat pops up, it sits down to play, and it loses its next turn.
async function doPcbang(A, D, e) {
  callout('PC房', '스카ㄱㄱ', CSSC.megumi, true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.to(P.point, 160); snd('tick');
  sayBubble(() => A.headPos(), '스카 ㄱㄱ', 0.48, 1100);
  await wait(420);
  const d = dirFrom(D, A), H = D.height || 2, k = H / 2.02, K = Math.max(0.9, k);
  const sign = flipSign(), at = D.pos.clone().setY(H + 0.62 * K), top = at.clone().setY(at.y + 4);
  sign.position.copy(top); sign.scale.setScalar(K);
  const ry0 = Math.atan2(cam.pos.x - at.x, cam.pos.z - at.z);
  addFx(sign, 1500, (p, dt, me) => {
    const t = me.t * 1000;
    sign.position.lerpVectors(top, at, t < 260 ? EASE.out2(t / 260) : 1);
    sign.rotation.y = ry0 + (t < 560 ? 0 : t < 820 ? EASE.inOut((t - 560) / 260) : 1) * Math.PI;
    if (t > 1260) sign.scale.setScalar(K * Math.max(0.01, 1 - (t - 1260) / 240));
  });
  snd('whoosh');
  await wait(600); snd('tick');
  await wait(260);
  num(at.clone().add(new V3(0, 0.5, 0)), '사실 PC방', 'big');
  if (e.blocked || e.evaded) {
    await landHit(A, D, e, { color: MG_C, kd: 0.4 });
  } else {
    // the seat: its chair right where the target stands, the monitor between it and 익배
    const seat = pcSeatMesh(k), deskAt = D.pos.clone().addScaledVector(d, 0.62 * k);
    seat.position.copy(deskAt); seat.rotation.y = Math.atan2(-d.x, -d.z);
    const keep = e.stunned ? 1500 : 900;
    addFx(seat, keep + 760, (p, dt, me) => { const t = me.t * 1000, s = t < 220 ? EASE.back(t / 220) : t > keep + 440 ? 1 - (t - keep - 440) / 320 : 1; seat.scale.setScalar(k * Math.max(0.01, s)); });
    const held = D.hold; D.hold = true; D.face = deskAt.clone();
    go(D.to(P.gamer, 220)); dust(D.pos, 8, 0.6); snd('heavy');
    for (let i = 0; i < 5; i++) go(wait(300 + i * 130).then(() => { sparks(deskAt.clone().setY(0.84 * k), 0xffffff, 4, 0.3); snd('tick'); }));
    go(wait(420).then(() => sayBubble(() => D.headPos(), '한 판만 더', 0.4, 1000)));
    await wait(260);
    await landHit(A, D, e, { color: MG_C, kd: 0 });
    await wait(keep - 160);
    D.hold = held; if (!D.down) go(D.stance(300));
  }
  await wait(200); camFree(4.5);
  go(A.stance(260));
}
// a stopped turn after 스카ㄱㄱ: still at the desk, one more game
async function pcbangStall(A) {
  const fw = A.forward(), k = (A.height || 2) / 2.02, seat = pcSeatMesh(k), deskAt = A.pos.clone().addScaledVector(fw, 0.62 * k);
  seat.position.copy(deskAt); seat.rotation.y = Math.atan2(-fw.x, -fw.z);
  addFx(seat, 1100, (p, dt, me) => { const t = me.t * 1000, s = t < 200 ? EASE.back(t / 200) : t > 800 ? 1 - (t - 800) / 300 : 1; seat.scale.setScalar(k * Math.max(0.01, s)); });
  A.hold = true; A.to(P.gamer, 200);
  sayBubble(() => A.headPos(), '진짜 한 판만…', 0.4, 900);
  for (let i = 0; i < 4; i++) go(wait(200 + i * 140).then(() => { sparks(deskAt.clone().setY(0.84 * k), 0xffffff, 3, 0.3); snd('tick'); }));
  await wait(820);
  A.hold = false; if (!A.down) go(A.stance(260));
}

/* ---------- (V77) 홍씨 가문의 최홍림 (was 대하율): only one move, 「앙잉」 — 홍림's shin kicks from a body half his size ---------- */
async function doDaeyul(A, D, e) {
  const b = shikiBody('mahoraga'); if (!b) return landHit(F.megumi, D, e);
  callout('アンイン', '최홍림 「앙잉」', CSSC.maho, true);
  b.hold = true; b.face = D.pos;
  sayBubble(() => b.headPos(), '앙잉!', 0.36, 700);
  await doMeleeNoHop(b, D, e, { mv: 'slash' });
  await wait(220); camFree(3.5);
  b.hold = false; go(b.stance(300));
}
const SHIKI_FX = { mahoraga: doDaeyul };

/* ---------- 가스라이팅 itself: 대하율 comes in, fights a few turns, comes to its senses and wanders off ---------- */
// "기억 안 나?" — 대하율 drops in from above, in 익배's place, and 익배 steps back
async function doSummon(e) {
  const M = F.megumi, fw = frontOf('megumi'), sd = sideOf(fw);
  M.hold = true; hudTurn('megumi');
  letterbox(true);
  M.to(P.speak, 260);
  shotFit(M.chestPos(), fw.clone().multiplyScalar(0.8).addScaledVector(sd, 0.6), 0.06, [M.pos], { k: 4, fov: 44, min: 2.4 });
  sayBubble(() => M.headPos(), '기억 안 나?', 0.48, 1300); snd('tick');
  await wait(800);
  await cutin('maho', '洪氏', '가스라이팅 · ' + SH_NAME.mahoraga.full, 'maho', teamOfFighter('megumi') === 1);
  callout('洪氏', '가스라이팅 · 최홍림', CSSC.maho);
  ST.shOrder = ['mahoraga'];
  const at = shikiSlot('mahoraga', new V3()), b = addShiki('mahoraga', false).main;
  b.hold = true; b.pos.y = 12; b.pose = fullPose(P.sitDrop); b.anim = null;
  const far = view.w < 600 ? 1.8 : 1;
  camShot(at.clone().addScaledVector(sd, 5.4 * far).addScaledVector(fw, 2.4 * far).setY(0.6 + (far - 1) * 0.6), at.clone().setY(2.1), 3, 54);
  shadowPool(at, 1.7, 900);
  enterTrance(M); // he steps back while it falls
  await tween(520, p => { b.pos.y = 12 * (1 - EASE.in2(p)) + 0.03; }, EASE.lin);
  b.pos.y = 0; b.to(P.land, 80);
  snd('land'); camShake(0.35); dust(b.pos, 16, 1.0);
  ring(new V3(at.x, 0.05, at.z), HEX.maho, 0.4, 2.6, 600);
  emit(ADD, { at: b.chestPos(), n: 20, speed: [0.5, 1.6], color: [0xc49bff, 0xffffff], size: [0.04, 0.09], life: [0.4, 0.7], drag: 2 });
  await wait(260);
  b.to(P.spread, 220); b.expr('shout', 900); snd('heavy');
  sayBubble(() => b.headPos(), '앙잉… 그랬나?', 0.42, 1300, null, 0.35);
  hud(e);
  await wait(1100);
  b.hold = false; go(b.stance(300));
  letterbox(false); camFree();
}
// a turn of 익배's while 대하율 fights: he is at the back, on his phone
async function doTrance(e) {
  const M = F.megumi, x = e.s && e.s.megumi && e.s.megumi.summons[0];
  if (!M.trance) enterTrance(M);
  hudTurn('megumi');
  tag(M, '뒤로 빠짐 · 폰 보는 중', CSSC.megumi, 20);
  const b = shikiBody('mahoraga');
  if (b && x && x.left < 99) tag(b, '최홍림 · ' + x.left + '턴 남음', CSSC.maho, 20);
  hud(e);
  await wait(420);
}
// its time is up: it scratches its head and wonders why it is fighting (syncWorld then walks it off)
async function doGaslightEnd(e) {
  const b = shikiBody('mahoraga');
  if (b) { b.hold = true; b.to(P.scratch, 300); sayBubble(() => b.headPos(), '내가 왜 싸우고 있지?', 0.5, 1500, null, 0.35); }
  callout('正氣', '최홍림 정신 차림', CSSC.maho, true);
  hud(e);
  await wait(1000);
}
// 대하율 is gone (time up or knocked down): 익배 comes back to the front
async function doWake(e) {
  const M = F.megumi;
  if (M.trance) leaveTrance(M);
  callout('復歸', '익배 복귀', CSSC.megumi, true);
  sayBubble(() => M.headPos(), '수고했어~', 0.44, 1000);
  hud(e);
  await wait(700);
}
