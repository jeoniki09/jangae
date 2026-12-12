'use strict';
/* ---------- 홍찬 (거울 셀카): 플래시 셀카, 거울 셀카 (the mirror stands in front of him until a blow meets it), 인생샷 ---------- */
const HN = 0xe05ad8, HNW = 0xf5b3f0;
// 플래시 셀카: the phone goes up right in front of the target's eyes, and the flash goes off
async function doFlash(A, D, e) {
  callout('閃光', '플래시 셀카', CSSC.hongchan, true);
  await approach(A, D, 1.2, 200);
  A.to(P.selfie, 140); snd('tick');
  sayBubble(() => A.headPos(), '하나, 둘, 셋', 0.42, 700);
  await wait(320);
  const at = gojoBlock(D, A, e);
  if (!e.blocked) { camFlash(D.headPos(), 1.4); screenFlash('w'); }
  await landHit(A, D, e, { at, color: HNW, flash: 0xffffff, kd: 0.5 });
  if (e.stunned) { D.dazed = true; setTimeout(() => { D.dazed = false; }, 900); }
  await wait(220); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 인생샷: he finds the perfect angle; the shutter goes and a frame of light slams into the target
async function doShot(A, D, e) {
  if (!e.copied) await cutinOnce(A.id, 'shot', '人生写', '인생샷');
  callout('人生写', '인생샷', CSSC.hongchan);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 3.5);
  A.to(P.winHn, 200); sgAura(A, [HN, HNW, 0xffffff], 80); snd('charge', 0.8);
  for (let i = 0; i < 3; i++) { await wait(140); num(A.headPos().add(new V3(rnd(-0.3, 0.3), 0.5, 0)), '찰칵', 'dim'); snd('tick'); }
  A.to(P.selfie, 80);
  const at = gojoBlock(D, A, e);
  // the picture frame: a white square that rushes from his phone onto the target
  const frame = new THREE.Mesh(RING, addMat(0xffffff, 0.9)); frame.geometry = RING;
  const from = A.handPos('r');
  addFx(frame, 360, p => { frame.position.lerpVectors(from, at, EASE.out(p)); frame.lookAt(camera.position); frame.scale.setScalar(0.3 + p * 1.6); frame.material.opacity = 0.9 * (1 - p * 0.5); });
  beam(from, at, HNW, 0.14, 360);
  await wait(300);
  camFlash(at, 2); screenFlash('w'); snd('boom');
  impact({ at, blur: 0.6, chroma: 0.03, ms: 440 }); shock(at, HN, 2, 420);
  await landHit(A, D, e, { at, color: HNW, flash: 0xffffff, kd: 1.5, lift: 0.4 });
  await wait(300); camFree(4);
  go(A.stance(300));
}
// the mirror on its stand in front of him while 거울 셀카 is up (stage.js syncWorld keeps it in step with the engine)
const MIRROR = { fx: null, f: null };
function mirrorStand(f, on) {
  if (on && f && !MIRROR.fx) {
    const m = mirrorMesh(0.62); MIRROR.f = f;
    MIRROR.fx = addFx(m, 3600000, () => {
      const g = MIRROR.f; if (!g || !g.on || g.down) { m.visible = false; return; }
      m.visible = true; const fw = g.forward();
      m.position.set(g.pos.x + fw.x * 0.85, 0, g.pos.z + fw.z * 0.85); m.rotation.y = g.yaw;
    }, () => { MIRROR.fx = null; });
  } else if (!on && MIRROR.fx) MIRROR.fx.t = MIRROR.fx.life; // gone on the next frame
}
async function doMirror(e) {
  const A = F[e.a];
  if (!A || !A.on) { hud(e); return; }
  hudTurn(e.a);
  callout('鏡', '거울 셀카', CSSC.hongchan, true);
  A.hold = true;
  const fw = A.forward();
  shotFit(A.chestPos(), fw.clone().multiplyScalar(0.9).addScaledVector(sideOf(fw), 0.6), 0.08, [A.pos], { k: 4, fov: 44, min: 2.4 });
  mirrorStand(A, true);
  emit(ADD, { at: A.pos.clone().addScaledVector(fw, 0.85).setY(0.7), n: 30, speed: [0.5, 2], color: [0xffffff, HNW], size: [0.05, 0.12], life: [0.3, 0.6], drag: 2 });
  A.to(P.selfie, 200); snd('tick');
  await wait(260);
  camFlash(A.headPos().addScaledVector(fw, 0.5), 0.8);
  tag(A, '다음 공격 반사 · 최대 ' + e.turns + '턴', '#f5b3f0', 30);
  hud(e);
  await wait(420); go(A.stance(260)); A.hold = false; camFree();
}
// 보정 필터: once a fight, low on HP, he puts a filter over himself — a soft pink shimmer and the scratches are gone
async function doFilter(e) {
  const A = F[e.a];
  if (!A || !A.on) { hud(e); return; }
  callout('補正', '보정 필터', CSSC.hongchan, true);
  camFlash(A.headPos(), 0.6); healFx(A, HNW); snd('heal');
  num(A.chestPos(), '+' + e.heal, 'heal'); tag(A, '보정 필터 · 한 판에 한 번', '#f5b3f0', 30);
  hud(e); await wait(480);
}
async function doMirrorEnd(e) {
  mirrorStand(null, false);
  const A = F[e.a];
  if (A && A.on) tag(A, '거울을 접었다', '#f5b3f0', 26);
  hud(e); await wait(260);
}
