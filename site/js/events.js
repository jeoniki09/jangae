'use strict';
/* ---------- everything that isn't an attack ---------- */
const seenCut = new Set();
async function cutinOnce(id, key, kanji, kr) { if (seenCut.has(id + key)) return wait(120); seenCut.add(id + key); return cutin(id, kanji, kr); }
function healFx(A, color) {
  ring(new V3(A.pos.x, 0.05, A.pos.z), color, 0.3, 1.8, 900);
  go(tween(700, () => { emit(ADD, { at: A.pos.clone().add(new V3(rnd(-0.5, 0.5), rnd(0.1, 0.6), rnd(-0.5, 0.5))), n: 3, speed: [0.8, 2], dir: new V3(0, 1, 0), cone: 0.2, color: [color, 0xffffff], size: [0.08, 0.18], life: [0.5, 0.9], drag: 1 }); }, EASE.lin));
  A.flash(color, 0.6);
}
async function doRct(e) {
  const A = F[e.a], D = F[e.d] || A;
  A.hold = true; A.to(P.heal, 300);
  callout(A.id === 'jogo' ? 'プロテイン' : A.id === 'yuta' ? '牛乳' : '反転術式', rctName(A.id), '#7dffb2', true); snd('heal');
  if (D !== A) {
    // 홍림 mends an ally: a stream of light from his hands
    A.face = D.pos;
    const from = A.chestPos();
    go(tween(600, p => { emit(ADD, { at: from.clone().lerp(D.chestPos(), p), n: 4, speed: [0, 0.4], color: [0x7dffb2, 0xffffff], size: [0.06, 0.14], life: [0.3, 0.5], drag: 2 }); }, EASE.lin));
    await wait(450);
  }
  healFx(D, 0x7dffb2); lightPulse(D.chestPos(), 0x7dffb2, 2.5, 600);
  await wait(300);
  num(D.chestPos(), '+' + e.heal, 'heal'); hud(e);
  await wait(450); go(A.stance(300)); A.hold = false;
}
async function doStun(e) {
  const A = F[e.a];
  if (e.by === 'pcbang') { tag(A, 'PC방에서 못 나온다', '#9be8ee', 20); hud(e); return pcbangStall(A); } // 스카ㄱㄱ: one more game
  A.dazed = true; A.to(P.daze, 220); A.expr('hurt', 700);
  emit(ADD, { at: A.headPos(), n: 18, speed: [0.5, 2], color: [0xffe27a, 0xffffff], size: [0.04, 0.1], life: [0.3, 0.6], drag: 3 });
  snd('zap');
  tag(A, e.left > 0 ? '움직이지 못한다 · ' + e.left + '턴 남음' : '움직이지 못한다', '#ffe27a', 20);
  hud(e);
  await wait(650);
  A.dazed = false; go(A.stance(260));
}
async function doEvolve(e) {
  const A = F[e.a];
  if (A.arms2 && e.lvl >= FOUR_AT && !A.four) return doFourArms(e);
  A.hold = true; A.to(P.crouchPower, 220); await wait(220);
  A.to(P.roar, 160); A.expr('shout', 800); snd('heavy');
  ring(new V3(A.pos.x, 0.05, A.pos.z), 0x8fa31e, 0.3, 3.4, 650); shock(A.chestPos(), 0x8fa31e, 2.2, 500);
  emit(ADD, { at: A.pos.clone().add(new V3(0, 0.6, 0)), n: 90, speed: [1, 5], dir: new V3(0, 1, 0), cone: 0.9, color: [0x8fa31e, 0xc8d860, 0x4d5a0a], size: [0.1, 0.26], life: [0.5, 1.0], drag: 1.5, grav: -1, kind: 2 });
  camShake(0.4); stink(A.chestPos(), 30, 1.2, 0.4); flies(A.headPos().add(new V3(0, 0.3, 0)), 6, 1400);
  callout('熟成', '숙성 ' + e.lvl + '단계', CSSC.sukuna, true);
  if (e.heal) num(A.chestPos(), '+' + e.heal, 'heal');
  if (e.world && e.lvl === TUNE.evoWorldAt) tag(A, '「한 달 안 씻은 몸」 해방', '#d4e27a', 30);
  hud(e);
  await wait(560); go(A.stance(300)); A.hold = false;
}
// 숙성 4단계: the smell is too much for one pair of arms — a second pair of arms, and he grows
async function doFourArms(e) {
  const A = F[e.a], fw = A.forward(), sd = sideOf(fw);
  A.hold = true; letterbox(true); hudTurn(e.a);
  sgAura(A, [0x8fa31e, 0x4d5a0a, 0x2a3008], 120);
  // 1. something is coming up from inside: a low shot, the floor cracking, red pouring off him
  shotFit(A.chestPos(), fw.clone().multiplyScalar(0.9).addScaledVector(sd, 0.5), -0.05, [A.pos], { k: 4, fov: 46, min: 2.6 });
  A.to(P.crouchPower, 260); A.expr('shout', 2600); snd('charge', 1.2);
  impact({ vig: 0.7, ms: 2200, hold: 0.6 });
  liftRocks(A.pos, 14, 2.6, 2000);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + rnd(-0.2, 0.2), r = rnd(1.6, 2.8); groundCut(A.pos, new V3(A.pos.x + Math.cos(a) * r, 0, A.pos.z + Math.sin(a) * r), 0x8fa31e, 0.1, 2200); }
  for (let i = 0; i < 6; i++) {
    emit(ADD, { at: A.pos.clone().add(new V3(0, 0.6, 0)), n: 40, speed: [1, 4], dir: new V3(0, 1, 0), cone: 0.8, color: [0x8fa31e, 0x4d5a0a, 0xc8d860], size: [0.1, 0.24], life: [0.4, 0.8], drag: 1.5, grav: -1, kind: 2 });
    A.jit = 0.5; camShake(0.15 + i * 0.07); snd('heavy');
    await wait(120);
  }
  // 2. the arms tear out and the body swells
  A.setFour(true);
  for (const g of A.arms2) {
    const p = g.getWorldPosition(new V3());
    emit(ADD, { at: p, n: 60, speed: [2, 6], color: [0x8fa31e, 0x4d5a0a, 0x3a4010], size: [0.06, 0.18], life: [0.3, 0.7], drag: 2.5, grav: 3 });
    ring(p, 0x8fa31e, 0.1, 1.2, 380, sideOf(fw).multiplyScalar(g === A.arms2[0] ? 1 : -1));
  }
  stink(A.chestPos(), 60, 2, 0.6); flies(A.headPos().add(new V3(0, 0.4, 0)), 10, 2200);
  A.to(P.roar, 180); snd('boom'); snd('domain');
  hitstop(120); screenFlash('r');
  impact({ at: A.chestPos(), blur: 0.9, chroma: 0.04, ms: 800 });
  shock(A.chestPos(), 0x8fa31e, 3.2, 600); shock(A.chestPos(), 0x4d5a0a, 5, 900);
  ring(new V3(A.pos.x, 0.05, A.pos.z), 0x8fa31e, 0.4, 5, 800);
  pillar(A.pos, 0x8fa31e, 14, 1.8, 1000);
  debris(A.pos, 18, 1.6); dust(A.pos, 24, 2.2); camShake(1.2); lightPulse(A.chestPos(), 0x8fa31e, 8, 900);
  callout('熟成', '숙성 ' + e.lvl + '단계', CSSC.sukuna);
  if (e.heal) num(A.chestPos(), '+' + e.heal, 'heal');
  await wait(500);
  // 3. a slow turn round the new body
  const c0 = A.pos.clone().setY(1.3 * FOUR_SIZE), a0 = Math.atan2(cam.pos.x - c0.x, cam.pos.z - c0.z);
  await sweepCam(c0, 4.4, 0.4, a0, a0 + 1.2, 1200, 48);
  tag(A, '팔이 넷 · 몸이 커졌다', '#d4e27a', 30);
  if (e.world && e.lvl === TUNE.evoWorldAt) tag(A, '「한 달 안 씻은 몸」 해방', '#d4e27a', 56);
  hud(e);
  await wait(300); letterbox(false); unAmp(A); go(A.stance(300)); A.hold = false; camFree();
}
// a domain spreads out from its owner and swallows the world
function domainSphere(at, color, life, size, alpha) {
  const m = new THREE.Mesh(SPH, new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, a: { value: 1 } },
    vertexShader: RIM_VS,
    fragmentShader: 'uniform vec3 c; uniform float a; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - abs(dot(vN, vV)), 1.6); gl_FragColor = vec4(c * (0.5 + f), (0.12 + f * 0.9) * a); }',
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false
  }));
  m.position.copy(at);
  const a0 = alpha || 1;
  addFx(m, life || 1100, p => { m.scale.setScalar(0.3 + EASE.in2(p) * (size || 60)); m.material.uniforms.a.value = a0 * (1 - p * 0.85); });
}
const DOMAIN_NAME = { void: ['鐵砧獄', '「모루 지옥」'], shrine: ['塵芥場', '「쓰레기장」'], swords: ['小人國', '「소인국」'], garden: ['徹夜', '「밤샘 피시방」'], volcano: ['筋肉道場', '「헬스장」'], court: ['籠球場', '「농구 코트」'],
  toilet: ['放尿', '「오줌받아라」'], hell: ['顴骨地獄', '「광대지옥」'] };
// (V65) the burst: a shell of the owner's colour tears out of his chest, a dark lens of bent space right behind it, rings run
// out along the floor, a column of light, rubble thrown off — and the world turns into the domain
function openDomainWorld(A, kind) {
  const col = DOMAIN_COL[kind], at = A.chestPos(), foot = new V3(A.pos.x, 0.05, A.pos.z);
  domainSphere(at, col, 1400, 90, 0.5);
  lens(at, col, 0.3, 26, 1500);
  for (let i = 0; i < 3; i++) go(wait(i * 150).then(() => ring(foot, i ? 0xffffff : col, 0.5, 16 + i * 5, 1300)));
  shock(at, col, 8, 800);
  pillar(A.pos, col, 24, 1.6, 1500);
  streaks(at, col, 34, 9);
  debris(A.pos, 14, 1.3); dust(A.pos, 30, 2.2);
  lightPulse(at, col, 3.2, 900);
  impact({ at, blur: 0.6, chroma: 0.04, inv: kind === 'void' ? 0.8 : 0, vig: 0.9, ms: 1000 });
  if (kind === 'shrine') placeShrine(A, nearestFoe(A.id));
  setEnv(kind, 900);
}
// the light drains out of the world while the owner gathers himself (setEnv takes the light on from wherever it is)
function dimWorld(ms, k) { const h0 = hemi.intensity, k0 = key.intensity; return tween(ms, p => { hemi.intensity = h0 * (1 - k * p); key.intensity = k0 * (1 - k * p); }, EASE.in2); }
// radial cracks of light round the owner's feet
function domainCracks(A, col, n) {
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + rnd(-0.2, 0.2), r0 = 0.5, r1 = rnd(2.6, 4.2);
    go(wait(i * 70).then(() => groundCut(A.pos.clone().add(new V3(Math.cos(a) * r0, 0, Math.sin(a) * r0)), A.pos.clone().add(new V3(Math.cos(a) * r1, 0, Math.sin(a) * r1)), col, 0.14, 1700)));
  }
}
// (V65) 영역전개, longer and heavier (about 6 s at 1×; shorter with reduced motion):
// 1) a low close shot of the owner — the camera cuts to it and creeps in — while the light drains away, the floor cracks
//    and the rubble is dragged in; 2) the owner's own flourish; 3) 領域展開 (the cut-in band); 4) the burst in slow motion,
//    the camera thrown back as the domain swallows the arena; 5) the domain's name over a slow circle round its owner
async function doDomain(e) {
  const A = F[e.a], kind = DOMAIN[e.a], foe = nearestFoe(e.a), d = foe ? dirFrom(A, foe) : A.forward(), sd = sideOf(d), col = DOMAIN_COL[kind];
  letterbox(true); A.hold = true; hudTurn(e.a);
  A.to(e.a === 'megumi' ? P.summon : P.sign, 300); A.glowEyes = 2; A.expr('shout', 6000);
  // 1) gathering
  shotFit(A.chestPos(), d.clone().multiplyScalar(0.75).addScaledVector(sd, 0.6), -0.03, [A.pos], { k: 30, fov: 40, min: 2.2 });
  await wait(60);
  shotFit(A.chestPos().add(new V3(0, 0.1, 0)), d.clone().multiplyScalar(0.8).addScaledVector(sd, 0.45), -0.02, [A.pos], { k: 1.1, fov: 36, min: 1.8 });
  snd('domain');
  go(dimWorld(REDUCE ? 400 : 1300, 0.55));
  A.aura = { color: [FXC(A.id), col, 0xffffff], rate: 90 };
  swirl(A.chestPos(), [FXC(A.id), 0xffffff], 130, 3.4, 1.4); pullRocks(A.pos, 14, 4.2, 1500); domainCracks(A, col, 7);
  lightPulse(A.chestPos(), col, 1.4, 900);
  for (let i = 0; i < 3; i++) go(wait(i * 330).then(() => { ring(new V3(A.pos.x, 0.05, A.pos.z), col, 3.6, 0.4, 420); camShake(0.15 + i * 0.12); }));
  await wait(REDUCE ? 500 : 1150);
  // 2) the owner's own flourish
  if (SG_DOMAIN[A.id]) await SG_DOMAIN[A.id](A, d);
  // 3) the incantation
  await cutin(A.id, '領域展開', '영역전개 ' + DOMAIN_NAME[kind][1]);
  // 4) the burst: the domain swallows everything; the camera is thrown back and up (no slow motion: it stretched the glare)
  A.aura = null;
  openDomainWorld(A, kind);
  screenFlash(kind === 'void' ? 'w' : 'r'); camShake(0.9); camKick(0.6); snd('boom');
  shotFit(A.chestPos().add(new V3(0, 0.6, 0)), d.clone().multiplyScalar(0.9).addScaledVector(sd, 0.5), 0.14, [A.pos, { x: A.pos.x, z: A.pos.z, h: 3.2 }], { k: 3, fov: 50, min: 5.5 });
  hud(e);
  await wait(REDUCE ? 500 : 950);
  // 5) the name, and a slow circle round the owner standing in his domain (from wherever the camera is: no jump)
  callout(DOMAIN_NAME[kind][0], DOMAIN_NAME[kind][1], CSSC[A.id]);
  if (!REDUCE) {
    const c0 = A.chestPos().add(new V3(0, 0.3, 0)), a0 = Math.atan2(cam.pos.x - c0.x, cam.pos.z - c0.z), r0 = clamp(Math.hypot(cam.pos.x - c0.x, cam.pos.z - c0.z), 4.5, 7);
    await sweepCam(c0, r0, clamp(cam.pos.y - c0.y, 0.4, 2.2), a0, a0 + (sd.dot(tmpV.subVectors(cam.pos, c0)) > 0 ? -0.9 : 0.9), 1500, 50);
  } else await wait(700);
  await wait(250);
  letterbox(false); camFree(2.6); A.glowEyes = 0; A.aura = null; unAmp(A); go(A.stance(300)); A.hold = false;
}
// 한길, 하율, 주환 and 익배 open their domains with more weight: anvils slam down round him / the smell comes off him / he flexes / "오늘 밤샘"
const SG_DOMAIN = {
  hochang: courtOpen, // moves/hochang.js
  // (V66) 야동: a curtsy in the dress, a giggle — and the smell of a public restroom; 제웅: the cheekbones swell to points
  async nanami(A) {
    A.to(P.kissBlow, 200); sayBubble(() => A.headPos(), '오줌받아라~', 0.46, 1200); snd('tick');
    emit(ADD, { at: A.chestPos(), n: 40, speed: [0.5, 2.2], color: [0xf2d43a, 0xffffff, 0xff7aa8], size: [0.05, 0.12], life: [0.5, 0.9], drag: 2 });
    ring(new V3(A.pos.x, 0.05, A.pos.z), 0xf2d43a, 0.4, 5, 800);
    await wait(700);
  },
  async nobara(A) {
    A.to(P.headUp, 200); if (A.cheekPop) A.cheekPop(1400, 2.4); sayBubble(() => A.headPos(), '광대지옥!', 0.46, 1100);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; spikeUp(A.pos.clone().add(new V3(Math.cos(a) * 2.2, 0, Math.sin(a) * 2.2)), 1.4, 700); }
    impact({ at: A.chestPos(), blur: 0.4, vig: 0.7, chroma: 0.03, ms: 700 }); camShake(0.6); snd('boom');
    await wait(560);
  },
  async gojo(A) {
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; go(wait(i * 55).then(() => anvilDrop(A.pos.clone().add(new V3(Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3)), 0.6, { stay: 900, ry: -a }))); }
    await wait(560);
    impact({ at: A.chestPos(), blur: 0.4, chroma: 0.02, ms: 600 }); camShake(0.7); snd('boom');
    await wait(300);
  },
  async jogo(A) {
    A.to(P.flex, 200); sweat(A.headPos(), 30, 1.4);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, db = dumbbellMesh(1.4); const p0 = A.pos.clone().add(new V3(Math.cos(a) * 2.4, 0.3, Math.sin(a) * 2.4)); db.position.copy(p0); db.rotation.y = -a; addFx(db, 1000, p => { db.position.y = 0.3 + Math.sin(p * Math.PI) * 1.4; db.rotation.x += 0.1; }); }
    ring(new V3(A.pos.x, 0.05, A.pos.z), 0xff6a1f, 0.4, 5, 800);
    impact({ at: A.chestPos(), blur: 0.4, vig: 0.7, chroma: 0.03, ms: 700 }); camShake(0.7); snd('heavy'); snd('boom');
    await wait(260);
  },
  async megumi(A) {
    A.setProp('phone'); A.to(P.phone, 200);
    sayBubble(() => A.headPos(), '오늘 밤샘 ㄱㄱ', 0.5, 1300); snd('tick');
    ring(new V3(A.pos.x, 0.05, A.pos.z), 0x9be8ee, 0.4, 5, 800);
    await wait(700);
    A.setProp(null); A.to(P.summon, 200);
  },
  async sukuna(A) {
    stink(A.chestPos(), 60, 2, 0.6); flies(A.headPos().add(new V3(0, 0.3, 0)), 12, 2000);
    ring(new V3(A.pos.x, 0.05, A.pos.z), 0x8fa31e, 0.4, 5, 800);
    impact({ at: A.chestPos(), vig: 0.8, chroma: 0.03, ms: 700 }); camShake(0.7); snd('boom');
    await wait(260);
  }
};
// (V66) 광대지옥: a giant pointy cheekbone juts out of the floor and sinks back
function spikeUp(at, h, life) {
  const g = new THREE.Group(); g.position.set(at.x, 0, at.z);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(h * 0.22, h, 10), toon(0xe8a888)); cone.position.y = h / 2; g.add(cone);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(h * 0.07, h * 0.25, 8), toon(0x8a1a1a)); tip.position.y = h * 0.92; g.add(tip);
  addFx(g, life || 600, p => { const k = p < 0.25 ? EASE.out(p / 0.25) : p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1; g.scale.set(1, Math.max(0.01, k), 1); });
  dust(at, 8, 0.9);
}
// (V66) 영역 대결: both domains open — the camera on each owner as his domain opens, then on both as they meet; neither wins yet
async function doClash(e) {
  const A = F[e.a], B = F[e.b];
  if (!A || !B) { hud(e); return wait(300); }
  const turns = e.turns || TUNE.clashTurns, ca = DOMAIN_COL[DOMAIN[A.id]], cb = DOMAIN_COL[DOMAIN[B.id]];
  // (V78) one wide shot of both owners, both domains at once, no flicker of arenas: the splash says whose they are
  letterbox(true); A.hold = B.hold = true; A.face = B.pos; B.face = A.pos;
  A.to(P.sign, 280); B.to(P.sign, 280); A.expr('shout', 4200); B.expr('shout', 4200); snd('domain');
  const dAB = dirFrom(A, B), mid = A.pos.clone().lerp(B.pos, 0.5);
  shotFit(mid.clone().add(new V3(0, 1.1, 0)), sideOf(dAB), 0.1, [A.pos, B.pos], { k: 30, fov: 46 });
  go(dimWorld(500, 0.5));
  swirl(A.chestPos(), [FXC(A.id), 0xffffff], 60, 2.4, 0.9); swirl(B.chestPos(), [FXC(B.id), 0xffffff], 60, 2.4, 0.9);
  const sp = clashSplash(A.id, B.id, turns);
  await wait(380);
  snd('boom'); camShake(0.5);
  // each domain swells from its owner; where they meet, a crackling wall between them
  domainSphere(A.chestPos(), ca, 1600, 6, 0.9); domainSphere(B.chestPos(), cb, 1600, 6, 0.9);
  await wait(420);
  const seam = mid.clone().setY(1.2);
  for (let i = 0; i < 6; i++) {
    const c = i % 2 ? ca : cb;
    ring(seam, c, 0.3, 2.0 + i * 0.25, 420, dAB); sparks(seam, [c, 0xffffff], 12, 0.7);
    if (!REDUCE) camShake(0.18);
    snd(i % 2 ? 'zap' : 'tick'); await wait(170);
  }
  shock(seam, 0xffffff, 2.6, 520); snd('boom');
  await sp;
  setEnv(DOMAIN[A.id], 600);
  hud(e);
  await wait(300);
  go(A.stance(300)); go(B.stance(300));
  letterbox(false); A.hold = B.hold = false; camFree(3);
}
// (V78) 영역 대결 splash: each owner's half (picture, domain, name) slams in from its own side; the seal lands on the seam
async function clashSplash(a, b, turns) {
  const box = $('clashSplash'); if (!box) return;
  const L = teamOfFighter(a) === 0 ? a : b, R = L === a ? b : a;
  for (const [cls, id] of [['a', L], ['b', R]]) {
    const h = box.querySelector('.cs-h.' + cls), nm = DOMAIN_NAME[DOMAIN[id]];
    h.style.setProperty('--fc', CSSC[id]); h.style.setProperty('--fi', FX[id].ink);
    const pic = h.querySelector('.cs-pic'); pic.dataset.c = id; pic.style.backgroundPosition = FX[id].face || '50% 30%';
    h.querySelector('i').textContent = '영역전개'; h.querySelector('b').textContent = nm[1]; h.querySelector('small').textContent = names[id];
  }
  box.querySelector('.cs-r').textContent = '영역 줄다리기 · 최대 ' + turns + '턴 · 끝까지 밀거나 시간이 다 됐을 때 앞선 쪽이 이겨요'; // (V87)
  box.hidden = false; box.classList.remove('go'); void box.offsetWidth; box.classList.add('go');
  try { await wait(2600); } finally { box.classList.remove('go'); box.hidden = true; }
}
// (V66) one side wins the clash: the other domain shatters and only the winner's world stays
// (V87) 영역 줄다리기: one owner pushes the bar its way (영역 강화: a harder push in place of its action)
async function doClashPush(e) {
  const A = F[e.a];
  hud(e);
  const bar = $('clashBar');
  if (bar && !bar.hidden) { bar.classList.remove('push', 'up'); void bar.offsetWidth; bar.classList.add('push'); if (e.up) bar.classList.add('up'); }
  if (!A || !A.on || A.down) return wait(120);
  if (e.up) {
    A.expr('shout', 900); go(A.to(P.sign, 200)); snd('zap'); if (!REDUCE) camShake(0.15);
    swirl(A.chestPos(), [FXC(A.id), 0xffffff], 30, 1.6, 0.6);
    tag(A, '영역 강화 +' + e.p, CSSC[A.id], 26);
    await wait(REDUCE ? 400 : 650);
    if (!A.hold) go(A.stance(260));
  } else { tag(A, '줄다리기 +' + e.p, CSSC[A.id], 26); await wait(260); }
}
async function doClashWin(e) {
  const W = F[e.w], L = F[e.l];
  if (!W || !L) { hud(e); return; }
  shotFit(W.pos.clone().lerp(L.pos, 0.5).add(new V3(0, 1.2, 0)), sideOf(dirFrom(W, L)), 0.12, [W.pos, L.pos], { k: 30, fov: 46 });
  callout('勝', (e.why === 'time' ? '시간 종료 · ' : '') + '영역 대결 승리 · ' + shortOf(W.id), CSSC[W.id], true);
  shards(L.chestPos(), FXC(L.id), 40); screenFlash('w'); snd('boom'); camShake(0.6);
  if (!L.down) { L.dazed = true; go(L.to(P.daze, 240)); setTimeout(() => { L.dazed = false; if (!L.down && !L.hold) go(L.stance(300)); }, 800); }
  tag(L, '영역이 깨졌다', '#ffd36b', 26); // (V77) the callout already names the winner
  setEnv(DOMAIN[W.id], 600);
  hud(e);
  await wait(700);
  camFree();
}
const simpleRings = {};
// (V65) 간이영역: the camera goes to whoever raises it — down on one knee, a circle drawn round the feet, a pale dome
async function doSimple(e) {
  const A = F[e.a], W = F[e.vs];
  const show = A && A.on && !A.down;
  if (show) {
    const d = W ? dirFrom(A, W) : A.forward();
    shotFit(A.chestPos().add(new V3(0, -0.15, 0)), d.clone().multiplyScalar(0.85).addScaledVector(sideOf(d), 0.55), 0.16, [{ x: A.pos.x, z: A.pos.z, h: 2.3, w: 0.8 }], { k: 30, fov: 46, min: 3.4, xm: 0.7 });
    A.hold = true; A.to(P.kneel, 220); A.expr('shout', 900);
    const foot = new V3(A.pos.x, 0.04, A.pos.z);
    ring(foot, 0xdfefff, 0.2, 1.35, 700); go(wait(120).then(() => ring(foot, 0xffffff, 0.2, 1.15, 600)));
    emit(ADD, { at: foot, n: 26, speed: [0.6, 1.8], dir: UPV, cone: 0.4, color: [0xcfe9ff, 0xffffff], size: [0.05, 0.12], life: [0.4, 0.8], drag: 1.5 });
    dust(A.pos, 8, 0.9); snd('tick');
    if (!REDUCE) {
      const dome = new THREE.Mesh(SPH, addMat(0xcfe9ff, 0.14)); dome.position.copy(foot);
      addFx(dome, 900, p => { const k = p < 0.25 ? EASE.out(p / 0.25) : 1; dome.scale.setScalar(Math.max(0.01, 1.2 * k)); dome.material.opacity = 0.14 * (p < 0.7 ? 1 : (1 - p) / 0.3); });
    }
  }
  callout('簡易領域', '간이영역', '#cfe9ff', true);
  if (!simpleRings[e.a]) {
    const m = new THREE.Mesh(RING, addMat(0xdfefff, 0.7)); m.rotation.x = -Math.PI / 2;
    simpleRings[e.a] = addFx(m, 600000, (p, dt, me) => { m.position.set(A.pos.x, 0.03, A.pos.z); const s = 1.1 + Math.sin(me.t * 6) * 0.05; m.scale.set(s, s, s); m.visible = !A.down; });
  }
  hud(e);
  await wait(show ? (REDUCE ? 600 : 1100) : 500);
  if (show) { go(A.stance(260)); A.hold = false; }
}
function dropSimple(ids) { for (const id of ids || Object.keys(simpleRings)) if (simpleRings[id]) { simpleRings[id].t = simpleRings[id].life; delete simpleRings[id]; } }
// who took a domain's hit: 대하율 stands in front of 익배
const hitBody = h => (h.sub ? shikiBody(h.sub) : null) || F[h.d];
function domainShot(D, A, k) {
  const d = dirFrom(D, A);
  shotFit(D.chestPos(), d.clone().multiplyScalar(0.9).addScaledVector(sideOf(d), k || 0.4), 0.15, [{ x: D.pos.x, z: D.pos.z, h: D.height || 2 }], { k: 3.5, fov: 42 });
}
function ignoredTags(e) { for (const id of e.ignored || []) if (F[id]) tag(F[id], '도둑 체질 · 영역을 빠져나갔다', CSSC.toji, 26); }
async function doVoid(e) {
  const A = F[e.a];
  if (envName !== 'void') setEnv('void', 400); // (V66) the second blow of a clash plays in its own world
  ignoredTags(e);
  for (const h of e.hits || []) {
    const D = hitBody(h); if (!D) continue;
    domainShot(D, A);
    // 모루 지옥: small anvils hem the target in, then a big one lands on it and flattens it
    const held = D.hold; D.hold = true; D.dazed = true; go(D.to(P.daze, 260));
    const H = D.height || 2, k = Math.max(0.9, H * 0.5);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; go(wait(i * 70).then(() => anvilDrop(D.pos.clone().add(new V3(Math.cos(a) * 1.25 * k, 0, Math.sin(a) * 1.25 * k)), 0.5 * k, { stay: 1500 }))); }
    await wait(420);
    await anvilDrop(D.pos.clone(), k, { y: H * 0.32, stay: 1000, ry: rnd(0, TAU) });
    // squashed flat under it
    const R = D.root.scale; R.set(1.35, 0.32, 1.35);
    snd('boom'); camShake(0.6); hitstop(80);
    impact({ at: D.pos.clone().setY(0.5), blur: 0.35, chroma: 0.02, vig: 0.5, ms: 600 });
    await wait(200);
    D.flash(0xcff4ff, 1); num(D.chestPos(), '−' + h.dmg, '');
    if (h.stun) tag(D, '모루에 깔림 · 행동 불가 ' + h.stun + '턴', '#dfe3ea', 26);
    if (h.sub) tag(D, '최홍림이 대신 깔렸다', CSSC.maho, 52);
    if (h.simple) tag(D, '간이영역으로 버틴다', '#dfefff', 52);
    hitstop(60); camShake(0.3);
    hud(e);
    await wait(450);
    // the anvil goes, and it pops back up into shape
    await tween(260, p => { const b = Math.sin(p * Math.PI * 2.5) * (1 - p) * 0.25; R.set(1.35 + (1 - 1.35) * p - b, 0.32 + (1 - 0.32) * EASE.back(p) + b, 1.35 + (1 - 1.35) * p - b); });
    R.set(1, 1, 1);
    D.dazed = false; D.hold = held;
  }
  await splashFx(e);
  camFree(); hud(e);
}
// 쓰레기장 · 소인국 · 밤샘 피시방 · 헬스장: a flurry on every enemy
async function doDomainHits(e) {
  const A = F[e.a], kind = e.t;
  if (envName !== kind) setEnv(kind, 400); // (V66) the second blow of a clash plays in its own world
  ignoredTags(e);
  for (const h of e.hits || []) {
    const D = hitBody(h); if (!D) continue;
    domainShot(D, A, kind === 'shrine' ? -0.5 : 0.4);
    const held = D.hold; D.hold = true; D.noWalk = true;
    const list = h.hits || [h.dmg];
    for (const x of list) {
      const at = D.chestPos();
      if (kind === 'shrine') {
        // 쓰레기장: garbage rains on them — bags, cans, boxes — and the smell comes with it
        const junk = Math.random() < 0.4 ? blockMesh('wood', 0.35) : outlined(SPH, gagMat(Math.random() < 0.5 ? 0x1c1c22 : 0x3a5a2a), 1.08);
        if (!junk.isGroup) junk.scale.set(0.3, 0.26, 0.3);
        const top = at.clone().add(new V3(rnd(-0.6, 0.6), 5, rnd(-0.6, 0.6)));
        await throwMesh(junk, top, at.clone().add(new V3(rnd(-0.2, 0.2), 0, 0)), 200, 0, 12);
        junk.visible = false;
        stink(at, 10, 0.9, 0.3); emit(DUST, { at, n: 8, speed: [1, 3], color: [0x3a3a30, 0x6a6a50, 0x8a7a50], size: [0.08, 0.16], life: [0.3, 0.6], grav: 6, kind: 1 });
        impact({ at, blur: 0.2, chroma: 0.016, ms: 220 });
        snd('heavy'); D.flash(0xc8d860, 0.8);
      } else if (kind === 'volcano') {
        // 헬스장: dumbbells and plates fly in from every side
        const db = Math.random() < 0.5 ? dumbbellMesh(1.3) : barbellMesh(0.18);
        const from = D.pos.clone().add(new V3(rnd(-4, 4), rnd(1.5, 3.5), rnd(-4, 4)));
        await throwMesh(db, from, at.clone(), 200, 0.4, 14);
        db.visible = false;
        shock(at, 0xffc06a, 0.9, 240); sparks(at, 0xffffff, 10, 0.8);
        snd('heavy'); D.flash(0xffa060, 0.8);
        impact({ at, blur: 0.25, chroma: 0.016, ms: 220 });
      } else if (kind === 'court') {
        // 농구 코트: balls fly in from the hoops all round the court
        await courtBall(D, at);
      } else if (kind === 'toilet') {
        // (V66) 오줌받아라: a flood of it comes down on them from above
        for (let i = 0; i < 14; i++) go(wait(i * 14).then(() => { const m = new THREE.Mesh(SPH, addMat(0xf2d43a, 0.85)); m.scale.setScalar(0.09); const a0 = at.clone().add(new V3(rnd(-0.5, 0.5), 4, rnd(-0.5, 0.5))); addFx(m, 260, p => { m.position.lerpVectors(a0, at, p); }); }));
        await wait(260);
        emit(ADD, { at, n: 40, speed: [1, 4], color: [0xf2d43a, 0xfff1a0], size: [0.06, 0.14], life: [0.3, 0.6], drag: 2, grav: 4 });
        snd('heavy'); D.flash(0xf2d43a, 0.8);
        impact({ at, blur: 0.2, chroma: 0.014, ms: 220 });
      } else if (kind === 'hell') {
        // (V66) 광대지옥: a giant pointy cheekbone juts out of the floor under them
        spikeUp(D.pos.clone().add(new V3(rnd(-0.3, 0.3), 0, rnd(-0.3, 0.3))), 2.6, 520); await wait(120);
        shock(at, 0xff3b2e, 0.9, 240); sparks(at, 0xffffff, 10, 0.8);
        snd('heavy'); D.flash(0xff6a5a, 0.8);
        impact({ at, blur: 0.25, chroma: 0.016, ms: 220 });
      } else if (kind === 'swords') {
        // 소인국: the giant's shoe comes down on them
        await giantStomp(D.pos.clone(), 0.9, 0x23202a);
        D.flash(0xd8c4ff, 0.8);
        impact({ at, blur: 0.2, chroma: 0.012, ms: 200 });
      } else {
        // 밤샘 피시방: keyboards, energy drinks and cups of ramen fly at them from the rows of desks
        const r = Math.random(), m = r < 0.4 ? keyboardMesh(1.3) : r < 0.7 ? canMesh(1.5) : ramenMesh(1.4);
        const from = D.pos.clone().add(new V3(rnd(-4, 4), rnd(1.5, 3), rnd(-4, 4)));
        await throwMesh(m, from, at.clone(), 210, 0.5, 14);
        m.visible = false;
        sparks(at, 0x9be8ee, 10, 0.6); snd('heavy'); D.flash(0x9be8ee, 0.8);
        impact({ at, blur: 0.2, chroma: 0.014, ms: 200 });
      }
      D.jit = 0.3; sparks(at, 0xffd6dc, 10, 0.7);
      if (h.simple) ring(new V3(D.pos.x, 0.05, D.pos.z), 0xdfefff, 0.8, 1.4, 260);
      num(at, '−' + x, h.simple ? 'dim' : '', rnd(-20, 20));
      hitstop(35); camShake(0.18);
      await wait(kind === 'swords' ? 60 : 120);
    }
    if (h.dmg !== undefined) num(D.chestPos(), '합계 −' + h.dmg, 'big', -50);
    if (h.sub) tag(D, '최홍림이 대신 맞았다', CSSC.maho, 52);
    if (h.burn) { tag(D, '밤샘 · 다음 행동 ' + h.burn + '번은 기본 공격만', '#9be8ee', 52); sayBubble(() => D.headPos(), 'zzZ', 0.36, 1000); }
    // (V66) what the domain does to them for as long as it stays open
    { const fx = { swords: ['소인국 · 홍림 공격력 +' + Math.round(TUNE.swordSelfAtk * 100) + '% · 방어력 +' + Math.round(TUNE.swordSelfDef * 100) + '%', '#d8c4ff'], garden: ['밤샘 피시방 · 주력 ' + TUNE.gardenCost + '배', '#9be8ee'], toilet: ['오줌받아라 · 맞을 때마다 젖음이 쌓인다 · 회복 불가', '#f2d43a'], hell: ['광대지옥 · 준 피해의 ' + Math.round(TUNE.hellBack * 100) + '% 반사', '#ff8a7a'] }[kind];
      if (fx && D.id !== 'maho' && !h.sub && e.turns) tag(D, fx[0] + ' (' + e.turns + '턴)', fx[1], 78); }
    D.noWalk = false; D.hold = held;
    hud(e);
    await wait(320);
  }
  await splashFx(e);
  camFree(); hud(e);
}
// 대하율 caught by a domain
async function splashFx(e) {
  for (const x of e.sh || []) {
    const b = shikiBody(x.k); if (!b) continue;
    b.flash(0xffffff, 0.8); b.jit = 0.4; num(b.chestPos(), '−' + x.dmg, 'dim');
    if (x.broke) { tag(b, SH_NAME[x.k].kr + ' 쓰러짐', '#ff9aa6', 26); go(shikiGone(x.k, true)); }
  }
  if (e.sh && e.sh.length) await wait(300);
}
// (V66) the world of a domain still open in this snapshot (the other side of a clash), or else the arena
const openEnv = (e, except) => { const id = e.s ? Object.keys(e.s).find(k => k !== except && e.s[k].hp > 0 && e.s[k].dom > 0 && DOMAIN[k]) : null; return id ? DOMAIN[id] : envBase; };
async function doDomEnd(e) {
  shards(new V3(0, 3, 0), DOMAIN_COL[envName] || 0xffffff, 70);
  screenFlash('w'); snd('cut');
  setEnv(openEnv(e, e.a), 700);
  dropSimple(e.simple);
  hud(e);
  await wait(600);
}
async function doRest(e) {
  const A = F[e.a];
  A.hold = true; A.to(P.kneel, 420);
  tag(A, '숨을 고른다 · 다음 차례에 회복', '#7dffb2', 20);
  hud(e);
  await wait(650);
}
async function doRestHeal(e) {
  const A = F[e.a];
  healFx(A, 0x7dffb2); snd('heal');
  num(A.chestPos(), '+' + e.heal, 'heal');
  hud(e);
  await wait(450); go(A.stance(320)); A.hold = false;
}
async function doRegen(e) {
  const A = F[e.a];
  emit(ADD, { at: A.chestPos(), n: 20, speed: [0.4, 1.4], dir: new V3(0, 1, 0), cone: 0.8, color: e.why === 'monster' ? [0xff5fa2, 0xffd0e0] : [0xff8a96, 0x7dffb2], size: [0.06, 0.14], life: [0.4, 0.8], drag: 1 });
  num(A.chestPos(), '+' + e.heal, 'heal');
  if (e.why === 'monster') tag(A, '여장괴물 재생 +' + e.heal, '#ffd0e0', 52);
  hud(e);
  await wait(260);
}
async function doEyesOff(e) {
  const A = F[e.a];
  go(tween(500, p => { A.glowEyes = 0.5 * (1 - p); A.eyeMat.color.setRGB(lerp(0.5, 0.15, p), lerp(0.9, 0.2, p), lerp(1, 0.3, p)); }));
  tag(A, '서바이벌 모드 · 재료가 원래대로 든다', '#9fa8c0', 20); snd('zap');
  hud(e);
  await wait(600);
}
async function doKo(e) {
  const A = F[e.a];
  if (!A || A.down) { hud(e); return; }
  slowmo(0.4, 1300);
  const foe = nearestFoe(e.a);
  const d = foe ? dirFrom(foe, A) : A.forward().negate();
  let sd = sideOf(d); if (sd.dot(A.pos) > 0) sd.negate();
  const rest = A.pos.clone().addScaledVector(d, 0.9);
  shotFit(rest.clone().add(new V3(0, 0.4, 0)), sd.clone().multiplyScalar(0.9).addScaledVector(d, -0.4), 0.45, [A.pos, A.pos.clone().addScaledVector(d, 1.9)], { k: 3, fov: 44 });
  A.down = true; A.hold = true; A.noWalk = true; A.aura = null; A.ringOn = 0; A.trance = false; A.koDue = false;
  A.koFace();
  callout('戦闘不能', '전투 불능', CSSC[A.id]);
  // V50.1: the knees go first (the feet stay on the floor while they do), then the body tips over onto its back
  const r0 = A.body.rotation.x;
  if (!REDUCE && A.kind !== 'spirit') {
    A.plantKO = true; A.to(P.buckle, 250, EASE.out2);
    await wait(270);
    A.plantKO = false; A.plantKeep = 1;
    // the fall, played by hand: the trunk straightens as it goes, the bent legs only as the back meets the floor
    const from = fullPose(A.pose), to = fullPose(P.lie); A.anim = null;
    await tween(480, p => {
      const up = EASE.out2(p) * 0.35 + p * 0.65, lo = EASE.in(p);
      for (const j of JOINTS) { const k = LEG_J.has(j) ? lo : up, a = from[j], b = to[j], o = A.pose[j]; o[0] = a[0] + (b[0] - a[0]) * k; o[1] = a[1] + (b[1] - a[1]) * k; o[2] = a[2] + (b[2] - a[2]) * k; }
      A.body.rotation.x = lerp(r0, -Math.PI / 2, EASE.in2(p)); A.body.position.y = 0.13 * p; A.plantKeep = 1 - lo;
    }, EASE.lin);
    A.plantKeep = 0;
  } else {
    A.to(P.lie, 520);
    await tween(560, p => { A.body.rotation.x = lerp(r0, -Math.PI / 2, EASE.in2(p)); A.body.position.y = 0.13 * p; }, EASE.lin);
  }
  snd('land'); dust(A.pos, 24, 1.3); camShake(0.5);
  if (!REDUCE) { // the floor gives it back once
    ring(new V3(A.pos.x, 0.04, A.pos.z), 0xffffff, 0.3, 2.3, 440);
    await tween(200, p => { const b = Math.sin(p * Math.PI); A.body.rotation.x = -Math.PI / 2 + b * 0.11; A.body.position.y = 0.13 + b * 0.08; }, EASE.lin);
    A.body.rotation.x = -Math.PI / 2; A.body.position.y = 0.13; dust(A.pos, 8, 0.7);
  }
  dropSimple(e.simple);
  if (DOMAIN[e.a] && envName === DOMAIN[e.a]) setEnv(openEnv(e, e.a), 700); // (V65) a fallen owner's domain closes with him (V66: to the other side's, in a clash)
  if (e.a === 'yuta') A.setGiant(false);
  if (e.a === 'megumi') { A.base = P[A.s.stance]; A.setProp(null); for (const k of Object.keys(SHK)) go(shikiGone(k, false)); }
  hud(e);
  await wait(REDUCE ? 500 : 320);
  camFree();
}
async function doEnd(e, mine) {
  const W = ST.L[e.w].map(id => F[id]), Lo = ST.L[1 - e.w].map(id => F[id]);
  for (const L of Lo) if (!L.down) layDown(L);
  for (const f of W) if (!f.down && f.koDue) layDown(f); // (one felled on the winning side whose fall never came)
  const standing = W.filter(f => !f.down);
  { const b = duoBenchBody(); if (b && b.on && !b.down && ST.L[e.w].includes('jaegyu')) standing.push(b); } // (V77) 재규: both halves celebrate, each his own way
  for (const f of standing) { f.hold = true; f.to(P[SPEC[f.id].win], 600).then(() => startCheer(f)); if (f.id === 'sukuna' || f.id === 'nobara') f.expr('shout', 2500); }
  { const b = duoBenchBody(); if (b && b.on && !b.down && ST.L[1 - e.w].includes('jaegyu')) layDown(b); }
  const lead = standing[0] || W[0];
  const foe = Lo[0];
  const d = foe ? dirFrom(lead, foe) : lead.forward();
  shotFit(lead.chestPos(), d.clone().multiplyScalar(0.8).addScaledVector(sideOf(d), 0.6), 0.12, standing.length ? standing.map(f => f.pos) : [lead.pos], { k: 2.2, fov: 40 });
  snd(mine === undefined || mine === e.w ? 'win' : 'lose');
  hud(e);
  if (standing.length) { const c = new V3(); for (const f of standing) c.add(f.pos); paperFall(c.multiplyScalar(1 / standing.length), 54, 7000, 2.6); for (const f of standing) pressure(f, FXC(f.id), 0.8); }
  await wait(1500);
  // a slow swing round the winners while the result is up (any new shot, or leaving, ends it)
  if (!REDUCE && cam.shot) { const q = toPolar(cam.shot.pos, cam.shot.look); cam.orbit = { look: cam.shot.look.clone(), r: q.r, el: q.el, fov: cam.shot.fov || 40, speed: 0.32, az0: q.az, swing: 0.2 }; }
}
// VS: each side's lead slashes in with the team's names, 対 stamps between them, and the arena's name below
async function vsSplash() {
  const el0 = $('vs');
  ['l', 'r'].forEach((k, t) => {
    const side = el0.querySelector('.vs-side.' + k), team = ST.L[t], lead = team[0];
    side.style.setProperty('--c', CSSC[lead]);
    side.querySelector('.vs-pic').dataset.c = lead;
    side.querySelector('b').textContent = team.map(shortOf).join(' · ');
    side.querySelector('small').textContent = team.length > 1 ? team.length + '인 팀' : FX[lead].name === names[lead] ? FX[lead].jp : names[lead];
  });
  el0.querySelector('.vs-where').textContent = battle && battle.arena ? envOf(battle.arena).name : '';
  el0.hidden = false;
  for (const x of el0.querySelectorAll('.vs-side, .vs-k, .vs-where')) { x.style.animation = 'none'; void x.offsetWidth; x.style.animation = ''; }
  snd('cut');
  try { await wait(REDUCE ? 300 : 1500); } finally { el0.hidden = true; }
}
async function doIntro() {
  const list = ST.on.map(id => F[id]);
  for (const f of list) { f.pos.y = 7; f.hold = true; }
  await vsSplash();
  for (const f of list) f.to(P.float, 1);
  const fr = framePose({ pos: new V3(), look: new V3() });
  camCut(fr.pos.clone().add(new V3(0, 5, 0)).multiplyScalar(1.15), new V3(0, 3.5, 0));
  camFree(2.2);
  for (const f of list) {
    await tween(list.length > 2 ? 330 : 420, p => { f.pos.y = 7 * (1 - p); }, EASE.in2);
    f.pos.y = 0; f.to(P.land, 60);
    snd('land'); dust(f.pos, 20, 1.2); ring(new V3(f.pos.x, 0.05, f.pos.z), FXC(f.id), 0.3, 2.6, 520); camShake(0.45);
    debris(f.pos, 5, 0.55); lightPulse(f.chestPos(), FXC(f.id), 1.4, 320);
    await wait(120); go(f.stance(320));
  }
  callout('開戦', '싸움 시작', '#ffffff', true);
  await wait(600);
  for (const f of list) f.hold = false;
}

/* ---------- 가스라이팅 (대하율 coming in, 익배 stepping back, 대하율 leaving): moves/megumi.js ---------- */
/* ---------- 홍림's 우유 원샷 (engine: 리카 완전현현): a carton of milk in one go, and he shoots up into a giant ---------- */
function milkCarton() {
  const g = new THREE.Group();
  g.add(outlined(GAG_BOX, gagMat(0xf4f4f8), 1.06)); g.children[0].scale.set(0.16, 0.26, 0.16);
  const band = new THREE.Mesh(GAG_BOX, gagMat(0x3d7bff)); band.scale.set(0.165, 0.08, 0.165); g.add(band);
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.1, 4), gagMat(0xf4f4f8)); top.position.y = 0.18; top.rotation.y = Math.PI / 4; g.add(top);
  return g;
}
async function doRikaOn(e) {
  const A = F[e.a], fw = A.forward();
  A.hold = true; A.to(P.drink, 300);
  callout('牛乳', '우유 원샷 · 거인', CSSC.yuta);
  const carton = milkCarton();
  addFx(carton, 1300, () => { carton.position.copy(A.handPos('r')); carton.rotation.set(-1.9, A.yaw, 0); });
  shotFit(A.chestPos().add(new V3(0, 0.4, 0)), fw.clone().multiplyScalar(0.8).addScaledVector(sideOf(fw), 0.6), 0.1, [A.pos, { x: A.pos.x, z: A.pos.z, h: 2.2 * GIANT_SIZE }], { k: 3, fov: 46 });
  snd('charge', 0.6);
  // gulp, gulp, gulp
  for (let i = 0; i < 3; i++) { emit(ADD, { at: A.headPos(), n: 10, speed: [0.3, 1.2], color: [0xffffff, 0xeef4ff], size: [0.05, 0.12], life: [0.3, 0.5], drag: 2 }); A.jit = 0.25; snd('tick'); await wait(240); }
  // he grows
  A.setGiant(true);
  A.to(P.roar, 300); A.expr('shout', 1200); snd('domain'); snd('heavy');
  ring(new V3(A.pos.x, 0.05, A.pos.z), 0xd8c4ff, 0.4, 4.4, 900); shock(A.chestPos(), 0xffffff, 3, 700);
  emit(ADD, { at: A.pos.clone().add(new V3(0, 0.5, 0)), n: 120, speed: [1, 5], dir: UPV, cone: 1, color: [0xffffff, 0xd8c4ff, 0xa66cff], size: [0.08, 0.22], life: [0.5, 1.0], drag: 1.5, grav: -0.5 });
  dust(A.pos, 26, 2); camShake(0.9); impact({ at: A.chestPos(), blur: 0.6, chroma: 0.03, ms: 700 });
  num(A.headPos().add(new V3(0, 0.8, 0)), '쑥쑥!', 'big');
  hud(e);
  await wait(900);
  A.hold = false; go(A.stance(300)); camFree();
}
async function doRikaEnd(e) {
  const A = F[e.a];
  tag(A, '우유 효과 끝 · 원래 키로', '#d8c4ff', 26);
  emit(ADD, { at: A.chestPos(), n: 40, speed: [0.5, 2], color: [0xd8c4ff, 0xffffff], size: [0.06, 0.14], life: [0.5, 0.9], drag: 1 });
  A.setGiant(false); snd('whoosh');
  hud(e);
  await wait(600);
}
/* ---------- 예성's 사춘기 대폭발 (engine: 환수호박), 동연's 꿀꺽 ---------- */
async function doAmber(e) {
  const A = F[e.a], fw = A.forward(), sd = sideOf(fw), home = A.pos.clone();
  const far = view.w < 600 ? 1.7 : 1;
  A.hold = true; letterbox(true); hudTurn(e.a);
  // 1. it builds up: spots pop all over him faster and faster, steam rises, the floor shakes
  A.to(P.crouchPower, 260); snd('charge', 1.4);
  impact({ vig: 0.75, ms: 2400, hold: 0.7 });
  shotFit(A.chestPos(), fw.clone().multiplyScalar(0.8).addScaledVector(sd, 0.6), 0.05, [A.pos], { k: 4, fov: 44, min: 2.4 });
  liftRocks(A.pos, 12, 2.6, 2200);
  for (let i = 0; i < 10; i++) {
    const c = A.chestPos();
    acneBurst(A, 2 + i); A.jit = 0.2 + i * 0.03;
    emit(DUST, { at: c, n: 8, speed: [0.5, 2], dir: UPV, cone: 0.8, spread: 0.3, color: [0xffd0c0, 0xff9aa6, 0xfff1b0], size: [0.3, 0.7], life: [0.6, 1.1], drag: 1.5, grav: -1, kind: 1 });
    snd(i % 2 ? 'tick' : 'claw');
    camShake(0.1 + i * 0.06); await wait(Math.max(45, 130 - i * 9));
  }
  // 2. the moment it all goes: the picture stops
  hitstop(160); screenFlash('w'); impact({ inv: 1, ms: 280 }); ghost(A, 0xffffff, 420); snd('cut');
  await wait(200);
  // 3. the picture
  await cutin('kashimo', '사춘기', '사춘기 대폭발', 'kashimo', teamOfFighter('kashimo') === 1);
  // 4. the burst: every spot at once, pink steam pouring up, cream everywhere
  camShot(A.pos.clone().addScaledVector(fw, 4.4 * far).addScaledVector(sd, 1.5 * far).setY(0.45), A.pos.clone().setY(1.6), 30, 54);
  amberLook(A, true);
  A.to(P.winK, 140); A.expr('shout', 1600);
  slowmo(0.3, 1200);
  pillar(A.pos, KC, 20, 1.9, 1100); pillar(A.pos, 0xffd0c0, 20, 0.7, 800);
  screenFlash('w'); speedLines(); snd('world'); snd('boom'); snd('heavy');
  impact({ at: A.chestPos(), blur: 1, chroma: 0.06, ms: 1000 });
  for (let k = 0; k < 5; k++) ring(new V3(A.pos.x, 0.05 + k * 0.3, A.pos.z), k % 2 ? KC : KW, 0.3, 5 + k * 2.2, 700 + k * 180);
  shock(A.chestPos(), KC, 3.6, 700); shock(A.chestPos(), KW, 5.5, 1000);
  acneBurst(A, 30);
  emit(DUST, { at: A.chestPos(), n: 120, speed: [3, 10], color: [KW, 0xffe27a, 0xffd0c0, KC], size: [0.12, 0.3], life: [0.5, 1.1], drag: 1.6, grav: 4, kind: 1 });
  emit(DUST, { at: A.pos.clone().add(new V3(0, 0.5, 0)), n: 40, speed: [1, 4], dir: UPV, cone: 0.9, color: [0xffd0c0, 0xff9aa6], size: [0.6, 1.3], life: [1, 1.8], drag: 1.2, grav: -1, kind: 1 });
  swirl(A.chestPos(), [KC, KW, 0xffd0c0], 120, 1.6, 1.3, 2);
  debris(A.pos, 24, 2); dust(A.pos, 22, 2.8); camShake(1.5); lightPulse(A.chestPos(), KC, 7, 1100);
  if (e.heal) num(A.chestPos(), '+' + e.heal, 'heal');
  await wait(750);
  // 5. as fast as light: three flash steps round the arena, a streak of steam where he was, then back where he stood
  camShot(home.clone().addScaledVector(fw, -1).addScaledVector(sd, 6.5 * far).setY(3.2), home.clone().setY(0.9), 30, 52);
  const pts = [home.clone().addScaledVector(sd, 2.4).addScaledVector(fw, 0.6), home.clone().addScaledVector(fw, -1.8), home.clone().addScaledVector(sd, -2.4).addScaledVector(fw, 0.6), home];
  let from = A.chestPos();
  for (const pt of pts) {
    ghost(A, KC, 520);
    await moveTo(A, pt, 70, { ghosts: true, ghostColor: KC, ease: EASE.out2 });
    const to = A.chestPos(); beam(from, to, KW, 0.1, 420); from = to;
    emit(DUST, { at: to, n: 14, speed: [1, 3], color: [KW, 0xffd0c0], size: [0.1, 0.2], life: [0.3, 0.5], grav: 5, kind: 1 });
    ring(new V3(A.pos.x, 0.05, A.pos.z), KC, 0.2, 1.6, 360);
    acneBurst(A, 2); snd('zap'); camShake(0.35);
    await wait(90);
  }
  ring(new V3(home.x, 0.06, home.z), KW, 0.3, 4.5, 650); shock(A.chestPos(), KC, 2.4, 500); snd('boom'); camShake(0.8);
  // 6. a slow turn round him
  const c0 = A.pos.clone().setY(1.25), a0 = Math.atan2(cam.pos.x - c0.x, cam.pos.z - c0.z);
  callout('思春期', '사춘기 대폭발', '#ffaaa8');
  await sweepCam(c0, 4.6 * far, 0.5, a0, a0 + 1.3, 1300, 48);
  tag(A, (TUNE.amberTurns + 1) + '턴 · 한 턴에 ' + TUNE.amberActs + '번 행동 · 주력 −' + Math.round((1 - TUNE.amberRate) * 100) + '%', '#ffaaa8', 30);
  hud(e);
  await wait(300); letterbox(false); go(A.stance(260)); A.hold = false; camFree();
}
async function doAmberEnd(e) {
  const A = F[e.a];
  A.hold = true; A.glowEyes = 0;
  shotFit(A.chestPos(), A.forward().multiplyScalar(0.9).addScaledVector(sideOf(A.forward()), 0.5), 0.1, [A.pos], { k: 3.5, fov: 44, min: 2.6 });
  for (let i = 0; i < 3; i++) { acneBurst(A, 3); await wait(120); }
  amberLook(A, false); A.flash(0xffffff, 1); snd('cut');
  emit(DUST, { at: A.chestPos(), n: 40, speed: [0.5, 2.5], dir: UPV, cone: 1, color: [0xffd0c0, 0xff9aa6, KW], size: [0.3, 0.7], life: [0.8, 1.4], drag: 1.2, grav: -0.6, kind: 1 });
  tag(A, '몸이 버티지 못한다', '#ffaaa8', 26);
  hud(e);
  await wait(500);
}
async function doShrug(e) {
  const A = F[e.a];
  acneBurst(A, 4); snd('zap');
  tag(A, '호르몬 폭주 · 묶임을 털어 냈다', '#ffaaa8', 26);
  hud(e); await wait(380);
}
// 사춘기 대폭발's second action in the same turn: a few spots pop and a flash step, then the next move plays
async function doAgain(e) {
  const A = F[e.a];
  acneBurst(A, 3); snd('zap');
  A.flash(0xffd0c0, 0.5);
  emit(ADD, { at: A.pos.clone().add(new V3(0, 0.9, 0)), n: 26, speed: [1, 3.2], color: [KC, KW], size: [0.04, 0.1], life: [0.2, 0.45], drag: 2.5 });
  tag(A, '한 번 더!', '#ffaaa8', 30);
  hud(e); await wait(REDUCE ? 120 : 360);
}
async function doSpirit(e) {
  const A = F[e.a];
  A.to(P.drink, 200); goo(A.headPos(), 6, 0.4); snd('tick');
  emit(DUST, { at: A.pos.clone().add(new V3(0, 1.4, 0)), n: 10, speed: [0.2, 0.8], color: GOO, size: [0.12, 0.24], life: [0.4, 0.7], drag: 2, attract: Object.assign(A.headPos(), { k: 6 }), kind: 1 });
  go(wait(260).then(() => { if (!A.down) go(A.stance(240)); }));
  tag(A, '꿀꺽 · 뱃속 ' + e.stock, '#ecb886', 26);
  if (e.heal) num(A.chestPos(), '+' + e.heal, 'heal');
  hud(e); await wait(220);
}
/* ---------- 조바오's cores ---------- */
async function doCore(e) {
  const A = F[e.a];
  A.hold = true;
  A.to(P.drink, 220); snd('charge', 0.5);
  num(A.headPos().add(new V3(0, 0.5, 0)), '냠냠', 'big');
  const fw = A.forward();
  shotFit(A.chestPos(), fw.clone().multiplyScalar(0.85).addScaledVector(sideOf(fw), 0.5), 0.06, [A.pos], { k: 4, fov: 44, min: 2.4 });
  for (let i = 0; i < 4; i++) { emit(DUST, { at: A.headPos(), n: 10, speed: [0.5, 2], color: [0xd8a050, 0xf2d27a, 0x8a5a30], size: [0.06, 0.14], life: [0.4, 0.7], grav: 6, kind: 1 }); snd('tick'); await wait(90); }
  await cutin(A.id, '暴食', '폭식 모드');
  A.setForm('gorilla');
  A.to(P.roar, 180); A.expr('shout', 900); snd('heavy');
  ring(new V3(A.pos.x, 0.05, A.pos.z), 0xff5fa2, 0.3, 3.0, 650); shock(A.chestPos(), 0xff5fa2, 2.0, 500);
  emit(ADD, { at: A.pos.clone().add(new V3(0, 0.8, 0)), n: 70, speed: [1, 4], dir: new V3(0, 1, 0), cone: 0.9, color: [0xff5fa2, 0xffb3d1, 0x3a0018], size: [0.1, 0.24], life: [0.5, 1.0], drag: 1.5, grav: -1, kind: 2 });
  camShake(0.5); lightPulse(A.chestPos(), 0xff5fa2, 4, 600);
  callout('暴食', '폭식 모드', '#ff5fa2', true);
  tag(A, '주는 피해 ×' + TUNE.gorillaDmg + ' · 드럼통 폭탄 해방', '#ffb3d1', 30);
  hud(e);
  await wait(520); go(A.stance(260)); A.hold = false; camFree();
}
async function doCoreBack(e) {
  const A = F[e.a];
  emit(DUST, { at: A.pos.clone().add(new V3(0, 1.0, 0)), n: 24, speed: [0.4, 1.5], dir: new V3(0, 1, 0), cone: 1.0, color: [0xdcd6e0, 0xbab4c4], size: [0.4, 0.8], life: [0.8, 1.3], drag: 1.5, grav: -0.4, kind: 1 });
  A.setForm('panda'); snd('whoosh');
  tag(A, '소화 완료 · 원래대로', '#ffffff', 26);
  hud(e);
  await wait(500);
}
async function doSpare(e) {
  const A = F[e.a];
  A.hold = true; A.setForm('panda');
  A.to(P.kneel, 200); await wait(300);
  // the broken core cracks out of his chest, the spare one lights up
  const c = A.chestPos();
  shards(c, 0xffb3d1, 18); snd('cut'); screenFlash('w');
  await wait(260);
  callout('夜食', '야식 부활', '#ff5fa2');
  const o = orb(c, 0xff5fa2, 0.14, 900); go(tween(600, p => { o.scale = 1 + p * 2.2; }));
  A.to(P.roar, 220); A.expr('shout', 900); snd('heavy');
  healFx(A, 0xff9ccf); ring(new V3(A.pos.x, 0.05, A.pos.z), 0xff5fa2, 0.3, 2.8, 650);
  num(c, 'HP ' + e.hp, 'heal'); tag(A, '야식 냄새에 벌떡 일어선다', '#ffb3d1', 30);
  hud(e);
  await wait(650); A.hold = false; go(A.stance(300));
}

/* ---------- the small things ---------- */
async function doLucky(e) {
  const A = F[e.a];
  callout('顴骨', '광대 리바운드 · 한 번 더', '#ffb98a', true);
  emit(ADD, { at: A.headPos(), n: 30, speed: [0.5, 2], color: [0xffe27a, 0xffffff, 0xffb98a], size: [0.05, 0.12], life: [0.4, 0.8], drag: 2 });
  tag(A, '리바운드! ' + e.p + '%', '#ffe27a', 26); snd('tick');
  hud(e);
  await wait(420);
}
async function doGuts(e) {
  const A = F[e.a];
  A.hold = true; A.to(P.kneel, 200); await wait(260);
  callout('顴骨', '단단한 광대', '#ff7a2f');
  A.to(P.roar, 220); A.expr('shout', 900); snd('heavy');
  ring(new V3(A.pos.x, 0.05, A.pos.z), 0xff7a2f, 0.3, 2.6, 600); A.flash(0xff7a2f, 1);
  emit(ADD, { at: A.pos.clone().add(new V3(0, 0.5, 0)), n: 60, speed: [1, 4], dir: new V3(0, 1, 0), cone: 0.8, color: [0xff7a2f, 0xffb98a], size: [0.08, 0.2], life: [0.5, 0.9], grav: -1, kind: 2 });
  tag(A, '광대로 버틴다 · 체력 1 · 주력 +' + e.ce, '#ffb98a', 26);
  hud(e);
  await wait(600); A.hold = false; go(A.stance(300));
}
async function doCombo(e) {
  const A = F[e.a];
  callout('連撃', '도둑 체질 · 연타', '#a4efbf', true);
  ghost(A, 0xa4efbf, 300); tag(A, '연타!', '#a4efbf', 26);
  hud(e);
  await wait(250);
}
// 예성이 리즈시절: his prime comes back for a turn — a flurry of punches on the target before the real blow (which hits ×2)
async function doLiz(e) {
  const A = F[e.a], D = e.d ? F[e.d] : null;
  callout('全盛期', '예성이 리즈시절', '#ffaaa8', true); snd('zap');
  A.flash(0xffd0c0, 0.5); tag(A, '리즈시절 · 이번 턴 공격 ×' + TUNE.lizMult, '#ffaaa8', 30);
  if (D && D.on && !D.down && !REDUCE) {
    A.face = D.pos; D.face = A.pos;
    await approach(A, D, 1.0, 160, { ghost: 0xffaaa8 });
    for (let i = 0; i < 6; i++) {
      ghost(A, 0xffaaa8, 180);
      A.to(i % 2 ? P.jabL : P.jabR, 60); snd(i === 5 ? 'heavy' : 'tap');
      const at = D.chestPos().add(new V3((i % 3 - 1) * 0.25, (i % 2) * 0.3 - 0.1, 0));
      emit(ADD, { at, n: 10, speed: [1, 3], color: [0xffd0c0, 0xffffff, 0xffaaa8], size: [0.05, 0.12], life: [0.15, 0.35], drag: 3 });
      D.jit = 0.2;
      await wait(85);
    }
    go(A.stance(220));
  }
  hud(e); await wait(220);
}
// 익배's PC방: stopped, burned out or bound, he bolts for the PC방 — he takes less for a couple of turns
async function doPcroom(e) {
  const A = F[e.a];
  callout('PC房', 'PC방 도피', CSSC.megumi, true); snd('tick');
  emit(ADD, { at: A.headPos(), n: 18, speed: [0.4, 1.4], dir: new V3(0, 1, 0), cone: 0.9, color: [0x6ad0ff, 0xb48cff, 0xffffff], size: [0.05, 0.11], life: [0.4, 0.8], drag: 1 });
  tag(A, 'PC방 · 받는 피해 −' + Math.round(TUNE.pcroomCut * 100) + '% · ' + e.turns + '턴', '#8fd3ff', 26);
  hud(e); await wait(420);
}
async function doTired(e) {
  const A = F[e.a];
  tag(A, '체력 바닥 · 매 턴 체력 −' + TUNE.tiredDmg, '#9fa8c0', 20);
  emit(ADD, { at: A.headPos(), n: 12, speed: [0.3, 1], dir: new V3(0, -1, 0), cone: 0.6, color: [0xcfe9ff, 0xffffff], size: [0.03, 0.06], life: [0.4, 0.7], grav: 3 });
  hud(e);
  await wait(450);
}
// 화상: the fire still burning on someone
async function doScald(e) {
  const A = F[e.a];
  emit(ADD, { at: A.chestPos(), n: 24, speed: [0.5, 2], dir: UPV, cone: 0.6, color: [0xffc06a, 0xff6a1f, 0xff3d00], size: [0.1, 0.24], life: [0.4, 0.8], grav: -1.5, drag: 1, kind: 2 });
  A.flash(0xff6a1f, 0.6); A.jit = 0.25; num(A.chestPos(), '−' + e.dmg, 'self');
  tag(A, e.left ? '근육통 · 남은 ' + e.left + '턴' : '근육통', '#ffa060', 20);
  snd('fire'); hud(e);
  await wait(380);
}
async function doBleed(e) {
  const A = F[e.a];
  emit(DUST, { at: A.chestPos(), n: 12, speed: [0.5, 1.5], color: [0x8a0010, 0xb0102a], size: [0.06, 0.12], life: [0.5, 0.9], grav: 6, drag: 1 });
  A.flash(0xff3048, 0.5); num(A.chestPos(), '−' + e.dmg, 'self');
  tag(A, '체력 바닥', '#ff6070', 20);
  hud(e);
  await wait(380);
}
// (야동's 풀메이크업 변신, doOvertime, is in moves/nanami.js; 형진's doStudy, 홍찬's doMirror and doMirrorEnd in their own files)
async function perform(e, mine) {
  { const x = e.s && e.a && e.s[e.a]; if (x && x.clashWith && x.dom > 0 && DOMAIN[e.a] && envName !== DOMAIN[e.a] && (e.t === 'act' || e.t === 'aoe' || e.t === 'stun' || e.t === 'pee')) setEnv(DOMAIN[e.a], 500); } // (V66) 영역 대결: the acting owner's world
  if (e.n) { const t = $('turn'), v = e.n + '턴'; if (t.textContent !== v) { t.textContent = v; t.classList.remove('tick'); void t.offsetWidth; t.classList.add('tick'); } }
  capEvent(e);
  switch (e.t) {
    case 'intro': await doIntro(); break;
    case 'act': await doAct(e); break;
    case 'aoe': await doAoe(e); break;
    case 'rct': await doRct(e); break;
    case 'stun': await doStun(e); break;
    case 'evolve': await doEvolve(e); break;
    case 'domain': await doDomain(e); break;
    case 'clash': await doClash(e); break;
    case 'simple': await doSimple(e); break;
    case 'void': await doVoid(e); break;
    case 'shrine': case 'swords': case 'garden': case 'volcano': case 'court': case 'toilet': case 'hell': await doDomainHits(e); break;
    case 'clashPush': await doClashPush(e); break;
    case 'clashWin': await doClashWin(e); break;
    case 'dress': await doDress(e); break;
    case 'pee': await doPee(e); break;
    case 'study': await doStudy(e); break;
    case 'mirror': await doMirror(e); break;
    case 'mirrorEnd': await doMirrorEnd(e); break;
    case 'filter': await doFilter(e); break;
    case 'scald': await doScald(e); break;
    case 'domEnd': await doDomEnd(e); break;
    case 'rest': await doRest(e); break;
    case 'restHeal': await doRestHeal(e); break;
    case 'regen': await doRegen(e); break;
    case 'eyesOff': await doEyesOff(e); break;
    case 'ko': await doKo(e); break;
    case 'end': await doEnd(e, mine); break;
    case 'summon': await doSummon(e); break;
    case 'trance': await doTrance(e); break;
    case 'gaslightEnd': await doGaslightEnd(e); break;
    case 'wake': await doWake(e); break;
    case 'rika': await doRikaOn(e); break;
    case 'rikaEnd': await doRikaEnd(e); break;
    case 'lucky': await doLucky(e); break;
    case 'guts': await doGuts(e); break;
    case 'combo': await doCombo(e); break;
    case 'tired': await doTired(e); break;
    case 'liz': await doLiz(e); break;
    case 'pcroom': await doPcroom(e); break;
    case 'bleed': await doBleed(e); break;
    case 'overtime': await doOvertime(e); break;
    case 'core': await doCore(e); break;
    case 'amber': await doAmber(e); break;
    case 'amberEnd': await doAmberEnd(e); break;
    case 'shrug': await doShrug(e); break;
    case 'again': await doAgain(e); break;
    case 'spirit': await doSpirit(e); break;
    case 'coreBack': await doCoreBack(e); break;
    case 'spare': await doSpare(e); break;
    case 'brain': await doBrain(e); break; // (V77) moves/koyun.js
    case 'poison': await doPoisonTick(e); break;
    case 'aura': await doAura(e); break; // (V77) moves/jaegyu.js
    case 'auraInf': await doAuraInf(e); break;
    case 'hype': await doHype(e); break;
    case 'swap': await doSwap(e); break;
    case 'duoDown': await doDuoDown(e); break;
    default: hud(e); await wait(80);
  }
  if (e.t !== 'end') syncWorld(e.s);
  hud(e);
}
