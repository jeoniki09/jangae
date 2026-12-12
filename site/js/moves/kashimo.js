'use strict';
/* ---------- 예성: acne (기름 손 펀치, 여드름 짜기, and 사춘기 대폭발 with 고름 레이저 · 피지 폭풍) ---------- */
const KC = 0xff6b7a, KW = 0xfff1b0; // inflamed pink-red, and the cream of a popped spot
// spots popping on a body: little cream splats and red bumps that flash up and fade
function acneBurst(f, n) {
  const c = f.chestPos();
  for (let i = 0; i < (n || 3); i++) {
    const a = c.clone().add(new V3(rnd(-0.3, 0.3), rnd(-0.5, 0.55), rnd(-0.25, 0.25)));
    emit(DUST, { at: a, n: 3, speed: [0.6, 2.2], color: [KW, 0xffe27a, 0xffd0c0], size: [0.06, 0.14], life: [0.3, 0.55], grav: 6, kind: 1 });
    emit(ADD, { at: a, n: 2, speed: [0.1, 0.4], color: [KC], size: [0.08, 0.14], life: [0.15, 0.3] });
  }
}
const crackle = acneBurst;
// 기름 손 펀치: an oily slap that leaves a spot behind
async function doRod(A, D, e) {
  await doMeleeNoHop(A, D, e);
  if (e.charge) { acneBurst(D, 2); tag(D, '痘 여드름 ' + e.charge, '#ffaaa8', 52); }
  await wait(120); camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// 여드름 짜기: he pinches the air and every spot on the target pops, one after another
async function doBolt(A, D, e) {
  callout('絞', '여드름 짜기', '#ffaaa8', true);
  A.hold = true; A.face = D.pos;
  rangedCam(A, D);
  A.to(P.pinch, 160); snd('tick'); await wait(170);
  const to = gojoBlock(D, A, e), n = 1 + (e.used || 0);
  for (let i = 0; i < n; i++) {
    const p = to.clone().add(new V3(rnd(-0.18, 0.18), rnd(-0.25, 0.3), rnd(-0.12, 0.12)));
    A.jit = 0.15;
    if (!e.blocked && !e.evaded) {
      emit(DUST, { at: p, n: 10, speed: [1.5, 4], dir: dirFrom(D, A).setY(0.6), cone: 0.6, color: [KW, 0xffe27a], size: [0.08, 0.18], life: [0.3, 0.6], grav: 7, kind: 1 });
      shock(p, KC, 0.5, 200); snd(i % 2 ? 'tick' : 'claw');
    }
    await wait(80);
  }
  if (!e.blocked && e.used) tag(D, '여드름 ' + e.used + '개 짜기', '#ffaaa8', 52);
  await landHit(A, D, e, { at: to, color: KW, flash: 0xffd0c0, kd: 0.6 });
  await wait(240); go(A.stance(260));
}
// 고름 레이저 (사춘기 대폭발): a jet of it, as fast as light — he is already past the target
async function doThunder(A, D, e) {
  const d = dirFrom(A, D);
  if (!e.copied) await cutinOnce(A.id, 'thunder', '膿光', '고름 레이저');
  callout('膿光', '고름 레이저', '#fff1b0');
  A.hold = true; A.face = D.pos;
  rangedCam(A, D, 4);
  A.to(P.pinch, 120); snd('charge', 0.25); acneBurst(A, 5); await wait(130);
  const start = A.headPos(), past = D.pos.clone().addScaledVector(d, 1.6);
  beam(start, D.chestPos(), KW, 0.16, 380); beam(start, D.chestPos(), 0xffffff, 0.06, 300);
  screenFlash('w'); snd('zap'); snd('boom');
  await moveTo(A, past, 70, { ghosts: true, ghostColor: KC, ease: EASE.out2 });
  A.to(P.jabR, 60); A.face = D.pos;
  const at = gojoBlock(D, A, e);
  impact({ at, blur: 0.7, chroma: 0.03, ms: 480 });
  shock(at, KC, 2.2, 420); ring(new V3(D.pos.x, 0.05, D.pos.z), KW, 0.4, 3.6, 600);
  emit(DUST, { at, n: 40, speed: [2, 6], color: [KW, 0xffe27a, 0xffd0c0], size: [0.1, 0.24], life: [0.4, 0.8], grav: 6, kind: 1 });
  await landHit(A, D, e, { at, color: KW, flash: 0xffd0c0, kd: 1.8, lift: 0.5 });
  await wait(320); camFree(4);
  await hopBack(A, D, 4.6, 300);
}
/* ---------- 사춘기 대폭발 (engine: 환수호박): hot pink steam rolling off a body that's all breakouts ---------- */
// one tongue of steam: cream at the root, pink, then deep red licking upward
const FLAME_TEX = canvasTex(64, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const tongue = (cx, top, bw, col) => {
    g.beginPath(); g.moveTo(cx, top);
    g.bezierCurveTo(cx + bw * 0.55, h * 0.42, cx + bw, h * 0.7, cx, h * 0.97);
    g.bezierCurveTo(cx - bw, h * 0.7, cx - bw * 0.55, h * 0.42, cx, top);
    g.fillStyle = col; g.fill();
  };
  g.filter = 'blur(3px)';
  const outer = g.createLinearGradient(0, h, 0, 0);
  outer.addColorStop(0, 'rgba(255,90,110,0.85)'); outer.addColorStop(0.5, 'rgba(230,60,90,0.6)'); outer.addColorStop(1, 'rgba(200,40,70,0)');
  tongue(w / 2, 2, w * 0.46, outer);
  const mid = g.createLinearGradient(0, h, 0, h * 0.2);
  mid.addColorStop(0, 'rgba(255,190,190,1)'); mid.addColorStop(1, 'rgba(255,140,150,0)');
  tongue(w / 2, h * 0.25, w * 0.3, mid);
  const core = g.createLinearGradient(0, h, 0, h * 0.5);
  core.addColorStop(0, 'rgba(255,248,220,1)'); core.addColorStop(1, 'rgba(255,240,200,0)');
  tongue(w / 2, h * 0.52, w * 0.15, core);
  g.filter = 'none';
});
// [joint, x, y, z (local to the joint), size] — tongues over the back, shoulders, head, arms and legs
const FLAME_AT = [['chest', 0.14, 0.32, -0.12, 1.15], ['chest', -0.14, 0.32, -0.12, 1.15], ['chest', 0, 0.1, -0.16, 1.3], ['chest', 0, 0.2, 0.12, 0.9],
  ['chest', 0.18, 0.05, 0.05, 0.8], ['chest', -0.18, 0.05, 0.05, 0.8], ['spine', 0, 0.1, -0.12, 1.0], ['spine', 0, 0.12, 0.12, 0.75],
  ['head', 0, 0.22, -0.04, 1.0], ['head', 0.09, 0.15, 0.02, 0.6], ['head', -0.09, 0.15, 0.02, 0.6],
  ['lSh', 0.05, 0.03, 0, 0.8], ['rSh', -0.05, 0.03, 0, 0.8], ['lEl', 0, -0.1, 0, 0.65], ['rEl', 0, -0.1, 0, 0.65], ['lHa', 0, -0.03, 0, 0.5], ['rHa', 0, -0.03, 0, 0.5],
  ['lHip', 0, -0.15, 0, 0.7], ['rHip', 0, -0.15, 0, 0.7], ['lKn', 0, -0.12, 0, 0.6], ['rKn', 0, -0.12, 0, 0.6], ['hips', 0, 0, -0.12, 0.9], ['hips', 0, 0, 0.12, 0.7]];
const AMBER = { list: null, t: 0, arcT: 0 };
const FLAME_JOINTS = ['head', 'chest', 'spine', 'hips', 'lSh', 'rSh', 'lEl', 'rEl', 'lHa', 'rHa', 'lKn', 'rKn', 'lAn', 'rAn'];
function flameSprites(f) {
  if (AMBER.list) return AMBER.list;
  AMBER.list = FLAME_AT.map(([j, x, y, z, s], i) => {
    // normal blending keeps the steam pink on a bright arena too
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: FLAME_TEX, transparent: true, opacity: 0, depthWrite: false }));
    sp.position.set(x, y, z); sp.userData = { s, ph: i * 1.7, x, y }; sp.center.set(0.5, 0.1); sp.renderOrder = 5;
    f.j[j].add(sp); return sp;
  });
  return AMBER.list;
}
// 사춘기 대폭발 on or off: the steam, the 3D face and every portrait of him switch to the second picture
function amberLook(f, on) {
  if (!f) return;
  f.amberOn = !!on; f.glowEyes = 0;
  document.body.classList.toggle('amber-k', !!on);
}
// every frame while it lasts: the tongues flicker, flame rises off every joint, arcs crackle now and then
function updateAmber(dt) {
  const f = F.kashimo;
  const on = !!(f && f.on && f.amberOn && !f.down);
  if (!on) { if (AMBER.list) for (const sp of AMBER.list) sp.visible = false; return; }
  AMBER.t += dt;
  const t = AMBER.t, list = flameSprites(f);
  for (const sp of list) {
    const u = sp.userData, fl = 0.75 + 0.25 * Math.sin(t * 17 + u.ph) + 0.12 * Math.sin(t * 31 + u.ph * 2.3);
    sp.visible = true;
    sp.scale.set(0.55 * u.s * (0.85 + 0.15 * Math.sin(t * 13 + u.ph)), 1.25 * u.s * fl, 1);
    sp.position.x = u.x + Math.sin(t * 9 + u.ph) * 0.02;
    sp.material.opacity = (REDUCE ? 0.5 : 0.8) * (0.75 + 0.25 * Math.sin(t * 23 + u.ph));
  }
  if (REDUCE || dt <= 0) return;
  // steam and spots popping off the body: pink, red and cream
  const n = Math.min(14, Math.round(dt * 280 + Math.random()));
  for (let i = 0; i < n; i++) {
    f.j[FLAME_JOINTS[Math.floor(Math.random() * FLAME_JOINTS.length)]].getWorldPosition(tmpV);
    emit(ADD, { at: tmpV, n: 1, speed: [0.8, 2.0], dir: UPV, cone: 0.4, spread: 0.16, color: [0xff6b7a, 0xff9aa6, 0xffd0c0, 0xe8484f, 0xfff1b0], size: [0.18, 0.4], life: [0.3, 0.6], grav: -3.5, drag: 2.5 });
  }
  AMBER.arcT += dt;
  if (AMBER.arcT > 0.28) { AMBER.arcT = 0; acneBurst(f, 1); }
}
