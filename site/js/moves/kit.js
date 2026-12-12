'use strict';
/* ---------- choreography toolkit: moving in, landing blows, reactions ---------- */
const dirFrom = (a, b) => { const d = flat(b.pos.clone().sub(a.pos)); return d.lengthSq() < 1e-6 ? new V3(1, 0, 0) : d.normalize(); };
const isBeast = b => b && b.kind && b.kind !== 'human' && !(b instanceof Fighter);
async function moveTo(f, to, ms, o) {
  o = o || {};
  const from = f.pos.clone(), dest = inArena(to.clone()), y0 = f.hover || 0;
  let gt = 0;
  await tween(ms, (e, p) => {
    f.pos.x = lerp(from.x, dest.x, e); f.pos.z = lerp(from.z, dest.z, e);
    f.pos.y = y0 + (o.arc ? Math.sin(p * Math.PI) * o.arc : 0);
    if (o.ghosts && p - gt > 0.3) { gt = p; ghost(f, o.ghostColor); }
  }, o.ease || EASE.out);
  f.pos.y = y0;
}
// a close shot from the side for an exchange of blows (pulled back on a narrow screen until both fit)
function meleeCam(A, D, k) {
  const d = dirFrom(A, D), mid = D.pos.clone().addScaledVector(d, -0.6);
  const s = sideOf(d).multiplyScalar(cam.side > 0 ? 1 : -1);
  const hA = A.height || 2, hD = D.height || 2;
  const look = mid.clone(); look.y = clamp(Math.max(hA, hD) * 0.5, 0.8, 1.7);
  const pts = boxPts([{ x: mid.x - d.x * 0.6, z: mid.z - d.z * 0.6, h: hA }, { x: mid.x + d.x * 0.7, z: mid.z + d.z * 0.7, h: hD }], d, []);
  const pos = new V3();
  const place = () => { for (let r = 3; r < 16; r += 0.3) { pos.copy(mid).addScaledVector(s, r).addScaledVector(d, 0.12 * r).add(new V3(0, 1.1 + r * 0.06, 0)); if (fits(pos, look, 0.66, 44, pts)) break; } };
  place();
  // (V65) somebody else in front of the lens: the same shot from the other side
  const subj = [{ x: A.pos.x, z: A.pos.z }, { x: D.pos.x, z: D.pos.z }];
  if (blockedView(pos, look, subj)) { const keep = pos.clone(); s.negate(); place(); if (blockedView(pos, look, subj)) pos.copy(keep); }
  camShot(pos, look, k || 5, 44);
}
// a two-shot for a ranged technique: from behind and beside the one acting, both in the picture
const boxOf = b => ({ x: b.pos.x, z: b.pos.z, h: b.height || 2 });
function rangedCam(A, D, k) {
  const d = dirFrom(A, D), look = A.pos.clone().lerp(D.pos, 0.55); look.y = 1.1;
  const s = sideOf(d); if (s.dot(tmpV.subVectors(cam.pos, look)) < 0) s.negate();
  shotFit(look, d.clone().multiplyScalar(-0.7).addScaledVector(s, 0.95), 0.13, [boxOf(A), boxOf(D)], { k: k || 3.5, fov: 46 });
}
// the camera swings round a point on an arc (domain openings, the big charges)
function sweepCam(center, r, y, a0, a1, ms, fov) {
  return tween(ms, p => {
    const a = lerp(a0, a1, p);
    camShot(new V3(center.x + Math.sin(a) * r, center.y + y, center.z + Math.cos(a) * r), center, 14, fov || 46, true);
  }, EASE.inOut);
}
// a step through space: gone in a flicker, there in the next frame
async function blink(A, to, ms) {
  ghost(A, FXC(A.id), 260); emit(ADD, { at: A.chestPos(), n: 24, speed: [1, 4], color: [FXC(A.id), 0xffffff], size: [0.05, 0.12], life: [0.2, 0.4], drag: 4 });
  snd('whoosh');
  await moveTo(A, to, ms || 90, { ghosts: true, ghostColor: FXC(A.id), ease: EASE.out2 });
  emit(ADD, { at: A.chestPos(), n: 18, speed: [0.5, 2.5], color: [FXC(A.id), 0xffffff], size: [0.05, 0.1], life: [0.2, 0.35], drag: 4 });
}
async function approach(A, D, gap, ms, o) {
  const d = dirFrom(A, D);
  A.hold = true; A.face = D.pos;
  if (!o || o.cam !== false) meleeCam(A, D);
  const loud = !REDUCE && !(o && o.quiet);
  // the coil before the burst: a beat of sinking into the legs, dust under the back foot
  if (loud) { A.squash(-1.3); dust(A.pos.clone().addScaledVector(d, -0.3), 3, 0.5); await wait(50); }
  snd('whoosh'); if (!o || !o.quiet) speedLines();
  const big = f => (f.B ? Math.max(0, f.B.h - 1.2) * 0.9 : 0); // 대하율 and the giant 홍림 need more room
  const g = (gap || 1.05) + big(A) + big(D);
  const to = D.pos.clone().addScaledVector(d, -g);
  if (loud) dashTrail(A.pos, inArena(to.clone()), (o && o.ghost) || FXC(A.id));
  await moveTo(A, to, ms || 230, { ghosts: !isBeast(A), ease: EASE.out2, ghostColor: o && o.ghost });
  if (loud) dust(A.pos.clone().addScaledVector(d, 0.25), 3, 0.8); // the brake
}
async function hopBack(A, D, dist, ms) {
  const d = dirFrom(D, A);
  if (isBeast(A)) { await moveTo(A, A.pos.clone().addScaledVector(d, (dist || 3) * 0.6), ms || 380, { ease: EASE.inOut }); return; }
  A.to(P.float, 120);
  await moveTo(A, A.pos.clone().addScaledVector(d, Math.max(1.4, (dist || 4.6) - A.pos.distanceTo(D.pos) + 1.2)), ms || 380, { arc: 0.55, ease: EASE.inOut });
  A.to(P.land, 70); dust(A.pos, 5, 0.5);
  await wait(90);
  go(A.stance(260));
}
async function knock(D, dir, dist, lift, ms, spin) {
  const m = D.mass || 1;
  dist /= m; lift /= m;
  const from = D.pos.clone(), to = inArena(from.clone().addScaledVector(dir, dist)), y0 = D.hover || 0;
  D.noWalk = true; const held = D.hold; D.hold = true;
  go(D.to(lift > 0.35 ? P.fly : P.hitBack, 90));
  await tween(ms, (e, p) => {
    D.pos.x = lerp(from.x, to.x, e); D.pos.z = lerp(from.z, to.z, e);
    D.pos.y = y0 + Math.sin(p * Math.PI) * lift;
    if (!isBeast(D) && !D.down && !D.trance) D.body.rotation.x = -(spin || 0) * Math.sin(p * Math.PI);
    if (p > 0.3 && Math.random() < 0.25) dust(D.pos, 1, 0.4);
  }, EASE.out2);
  D.pos.y = y0; if (!isBeast(D) && !D.down) D.body.rotation.x = 0;
  if (lift > 0.35) {
    snd('land'); dust(D.pos, 16, 1.1); camShake(0.25);
    if (!REDUCE && !D.down && !D.trance) { // one skip off the floor before it settles
      const a = D.pos.clone(), b = inArena(a.clone().addScaledVector(dir, dist * 0.14));
      await tween(140, (e2, p) => { D.pos.x = lerp(a.x, b.x, e2); D.pos.z = lerp(a.z, b.z, e2); D.pos.y = y0 + Math.sin(p * Math.PI) * lift * 0.2; }, EASE.out2);
      D.pos.y = y0; dust(D.pos, 6, 0.7); go(D.to(P.land, 80)); await wait(50);
    } else { go(D.to(P.land, 80)); await wait(170); }
  } else dust(D.pos, 5, 0.6);
  // (V58) a knock-back often outlives the move that started it, and the move lets go of the body when it ends: keep that
  // letting-go (D.hold already false), or the body stays frozen until its own next action — several events in a team fight
  D.noWalk = false; D.hold = held && D.hold && !D.down ? held : false;
  if (!D.down && !D.trance) go(D.stance(300));
}
// a light contact before the final blow of a combo
function tap(A, D, e, color) {
  const at = D.chestPos();
  if (e.blocked) { barrier(D, A.chestPos()); snd('block'); return; }
  if (e.evaded) return;
  D.flash(0xffffff, 0.6); D.jit = 0.2; D.expr('hurt', 300);
  const d = dirFrom(A, D);
  D.hitReact(d, 0.3); streaks(at, color || 0xffffff, 4, 0.55, d); flare(at, color || 0xffffff, 0.7, 150);
  sparks(at, color || 0xffffff, 10, 0.6); snd('hit'); hitstop(35); camShake(0.08);
}
// 토우지 slips the blow: a blur to the side
function evade(D, A) {
  const s = sideOf(dirFrom(A, D)).multiplyScalar(Math.random() < 0.5 ? 1.3 : -1.3);
  go(moveTo(D, D.pos.clone().add(s), 150, { ghosts: true, ghostColor: 0xa4efbf }));
  snd('whoosh'); tag(D, '회피 · 도둑의 빠른 발', CSSC.toji, 26); num(D.chestPos(), '회피', 'dim');
}
// the blow lands: 무하한, 육안, 크리티컬, damage, knock-back, status tags
// (V66) 제웅's pointy cheekbones (a single blow on him) and 광대지옥 send part of a blow back into whoever threw it — never its last HP
function backFx(A, back, s, by) {
  if (!A || !back) return;
  const me = s && s[A.id], hell = !!me && Object.values(s).some(x => x.id === 'nobara' && x.dom > 0 && x.team !== me.team);
  const why = by === 'nobara' ? (hell ? '뾰족한 광대 · 광대지옥' : '뾰족한 광대') : '광대지옥';
  A.flash(0xff8a7a, 0.8); A.jit = 0.25; sparks(A.chestPos(), 0xff8a7a, 8, 0.5);
  num(A.chestPos(), '−' + back, 'self'); tag(A, why + ' 반사 −' + back, '#ff8a7a', 78);
}
async function landHit(A, D, e, o) {
  o = o || {};
  const at = o.at || D.chestPos();
  const d = dirFrom(A, D);
  if (e.blocked) {
    barrier(D, A.chestPos()); snd('block'); camShake(0.15); hitstop(60);
    { const bp = D.chestPos().addScaledVector(d, -0.85), back = d.clone().negate(); streaks(bp, 0xaac1ff, 9, 0.9, back); flare(bp, 0xcfe0ff, 1.5, 220); if (A.hitReact) A.hitReact(back, 0.45); }
    num(at, '盾 무효', 'blk'); tag(D, '방패가 막았다', CSSC.gojo, 26);
    if (o.melee) go(moveTo(A, A.pos.clone().addScaledVector(d, -0.7), 220));
    if (e.ampOff) tag(A, '전연 해제', '#8fe3ff', 52);
    hud(e); return;
  }
  if (e.evaded) { evade(D, A); hud(e); return; }
  const dmg = e.dmg || 0, power = clamp(dmg / 110, 0.35, 3.2);
  if (e.crit) await blackFlash(A, D, at);
  if (e.dodged) {
    const s = sideOf(d).multiplyScalar(Math.random() < 0.5 ? 0.8 : -0.8);
    go(moveTo(D, D.pos.clone().add(s), 170, { ghosts: true, ghostColor: 0x8fe3ff }));
    sparks(at, 0x8fe3ff, 12, 0.6); snd('whoosh'); D.flash(0x8fe3ff, 0.5);
    num(at, '−' + dmg, 'dim'); tag(D, '◇ 크리에이티브로 미리 봄', CSSC.gojo, 26);
  } else {
    D.flash(o.flash || 0xffffff, 1); D.jit = 0.4; D.expr('hurt', 700);
    D.hitReact(d, power);
    streaks(at, o.color || 0xffffff, Math.round(5 + power * 5), 0.7 + power * 0.3, d);
    flare(at, o.color || 0xffffff, 1.0 + power * 0.75, 190 + power * 45);
    if (dmg >= 150) impact({ at, blur: 0.14 + power * 0.07, chroma: 0.005 + power * 0.004, ms: 230 + power * 40 });
    if (power > 1.3) ring(new V3(D.pos.x, 0.04, D.pos.z), 0xffffff, 0.3, 1.1 + power * 0.5, 380);
    // the blow that ends a fighter: the world holds its breath for it
    if (!e.finShown && !e.sub && e.s && e.s[D.id] && e.s[D.id].hp <= 0 && D.id !== 'maho') {
      e.finShown = true;
      hitstop(200); slowmo(0.4, 620); camKick(0.5);
      impact({ at, blur: 0.5, chroma: 0.028, vig: 0.42, ms: 600 });
      streaks(at, 0xffffff, 20, 1.9, d); flare(at, 0xffffff, 3.2, 360); ring(at, 0xffffff, 0.2, 2.8, 460, cam.pos.clone().sub(at).normalize());
    }
    sparks(at, o.color || 0xffffff, 16 + power * 12, 0.7 + power * 0.3);
    ring(at, o.color || 0xffffff, 0.2, 0.7 + power * 0.5, 320, d.clone().negate());
    lightPulse(at, o.color || 0xffffff, 1.6 + power, 260);
    snd(dmg >= 200 ? 'heavy' : 'hit');
    hitstop(clamp(45 + power * 32, 45, 150)); camShake(0.12 + power * 0.14); camKick(0.15 + power * 0.1);
    num(at, '−' + dmg, e.crit ? 'crit' : dmg >= 250 ? 'huge' : dmg >= 150 ? 'big' : '');
    const kd = o.kd === undefined ? 0.4 + power * 0.6 : o.kd, lift = o.lift === undefined ? (power > 1.6 ? 0.7 : 0) : o.lift;
    if (kd > 0) { const k = knock(D, d, kd, lift, 240 + kd * 80, lift > 0.6 ? 0.5 : 0); if (o.waitKnock) await k; else go(k); }
    if (dmg >= 180) scorch(D.pos, 0.9 + power * 0.3, o.scorch);
  }
  let dy = 26;
  const t = (txt, c) => { tag(D, txt, c, dy); dy += 26; };
  if (e.burn) t(e.mv === 'spear' ? '이어폰을 도둑맞음 · 다음 행동은 기본 공격만' : e.mv === 'nocare' ? '김빠짐 · 다음 행동은 기본 공격만' : '허둥지둥 · 다음 행동은 기본 공격만', '#ffd36b');
  if (e.stunned) { t(e.mv === 'pcbang' ? 'PC방에 붙잡힘 · 행동 불가 1턴' : '행동 불가 1턴', '#ffe27a'); if (e.mv !== 'pcbang') { D.dazed = true; setTimeout(() => { D.dazed = false; }, 700); } }
  if (e.grazed) t('스침 · 절반만', '#c49bff');
  if (e.sure && A.id !== 'gojo') t('필중', '#ffffff'); // (한길's 최강 makes every blow sure: no tag for it)
  if (e.weak) t('급소 적중', '#ffe27a');
  if (e.fixed) t('고정 ' + e.dmg + ' · 막을 수 없음', '#e8c25a'); // (V66) 하율
  else if (e.gap) t('미세한 틈새 · 모든 방어 무시', CSSC.yuta);
  else if (e.pierceAll && e.mv !== 'world') t('모든 방어 무시', '#ffffff');
  if (e.pierceDef) t('피해 경감 무시', '#a4efbf');
  { // how much bigger or smaller every boost and defence made it (the log names each one)
    const up = (e.up || []).reduce((m, [, v]) => m * (1 + v), 1), dn = (e.dn || []).reduce((m, [, v]) => m * (1 - v), 1);
    const a = Math.round((up - 1) * 100), b = Math.round((1 - dn) * 100);
    if (a || b) t([a ? '공격력 ' + (a > 0 ? '+' : '−') + Math.abs(a) + '%' : '', b ? '방어력 +' + b + '%' : ''].filter(Boolean).join(' · '), a > 0 ? '#ffd36b' : '#cfe9ff');
  }
  if (e.swish) t('클린슛 ×' + TUNE.threeMult, '#c4eb9f');
  if (e.swat) { t('블록슛 · 피해 −' + Math.round(TUNE.swatCut * 100) + '%', CSSC.hochang); emit(ADD, { at: at.clone().addScaledVector(d, -0.5), n: 16, speed: [1, 3], color: [0xffb070, 0xffffff], size: [0.05, 0.12], life: [0.2, 0.4], drag: 3 }); }
  if (e.natural) t('대충 막음 · 피해 −' + Math.round(TUNE.talentDefCut * 100) + '%', CSSC.chaeho);
  if (e.talent) { tag(A, '才 재능 발휘 ×' + TUNE.talentMult, '#ffe27a', 52); const s = starMesh(0.35); s.position.copy(A.headPos()).add(new V3(0, 0.5, 0)); addFx(s, 700, p => { s.position.y += 0.01; s.rotation.y += 0.2; s.scale.setScalar(0.35 * (p < 0.2 ? p / 0.2 : 1 - (p - 0.2) * 0.8)); }); }
  if (e.study) tag(A, '工夫 공부 +' + e.study, '#b4d8f5', 52);
  if (e.drain) { num(A.chestPos(), '+' + e.drain, 'heal'); tag(A, (e.mv === 'kiss' ? '뽀뽀 흡수 +' : A.id === 'panda' ? '먹방 +' : '훔친 간식 +') + e.drain, e.mv === 'kiss' ? '#ff9ac8' : CSSC[A.id] || CSSC.toji, 52); }
  if (e.wound) t('광대 드릴 상처 · ' + e.wound + '턴 동안 받는 피해 +' + Math.round(TUNE.drillCut * 100) + '%', '#ff8a7a');
  if (e.back) backFx(A, e.back, e.s, e.sub ? null : e.d);
  if (e.ceGain) tag(A, '속공 · 주력 +' + e.ceGain, CSSC.hochang, 52);
  if (e.mirror) { // 거울 셀카: part of the blow flies back at whoever threw it
    const back = e.mirrorSub ? shikiBody(e.mirrorSub) || A : A;
    beam(at, back.chestPos(), 0xf5b3f0, 0.08, 320); camFlash(at, 0.8);
    back.flash(0xf5b3f0, 1); back.jit = 0.35; num(back.chestPos(), '−' + e.mirror, 'self');
    t((e.mirrorBy ? shortOf(e.mirrorBy) + '의 거울' : '거울') + ' · 피해 −' + Math.round(TUNE.mirrorCut * (e.mirrorK || 1) * 100) + '%', CSSC.hongchan); tag(back, '거울에 반사됨 −' + e.mirror, '#f5b3f0', 26);
    // V50.5: a teammate's mirror — a line of light from 홍찬 to whoever it stood in for
    if (e.mirrorBy && F[e.mirrorBy] && F[e.mirrorBy].on) { const M = F[e.mirrorBy]; beam(M.chestPos(), at, 0xf5b3f0, 0.05, 260); M.flash(0xf5b3f0, 0.7); }
    mirrorStand(null, false);
  }
  if (e.unInf === 'spear') t('방패까지 훔쳤다', '#a4efbf');
  else if (e.unInf === 'weapon') t('도구가 방패를 뚫었다', '#a4efbf');
  else if (e.unInf === 'breach') t('방패가 없어진 틈', '#a4efbf');
  if (e.ampBroken) t('영역전연이 찢겼다', '#8fe3ff');
  if (e.nailAdd) { t('광대 자국 +' + e.nailAdd + ' · 자국 ' + e.nailed, '#ffb98a'); D.setNails(e.nailed); }
  if (e.shield !== undefined) { emit(ADD, { at: at.clone().addScaledVector(d, -0.4), n: 26, speed: [0.5, 2], color: [0x8a3ad0, 0xc89cff], size: [0.15, 0.3], life: [0.4, 0.7], drag: 2 }); t('뱃속 덩어리가 대신 막았다 · 남은 ' + e.shield, '#ecb886'); }
  if (e.ampOff) tag(A, '전연 해제', '#8fe3ff', 52);
  if (e.broke) tag(A, META[e.mv].ko + (A.id === 'toji' ? ' 들통' : ' 고장'), '#ffd36b', 52);
  if (e.rikaCe) tag(A, '우유 기운 · 주력 +' + e.rikaCe, '#d8c4ff', 52);
  if (e.selfDmg) { A.flash(0xd8c4ff, 1); num(A.chestPos(), '−' + e.selfDmg, 'self'); tag(A, e.mv === 'speech' ? '목이 상했다' : '폭탄에 휘말림', '#c49bff', 26); if (e.mv === 'selfPurple') go(knock(A, d.clone().negate(), 1.4, 0.4, 420)); }
  if (e.sub && e.subBroke) { tag(D, SH_NAME[e.sub].kr + ' 쓰러짐', '#ff9aa6', dy); go(shikiGone(e.sub, true)); }
  hud(e);
}
async function blackFlash(A, D, at) {
  hitstop(240); screenFlash('inv'); snd('bf');
  callout('黒閃', '크리티컬', '#ff3048');
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + rnd(-0.3, 0.3);
    const tip = at.clone().add(new V3(Math.cos(a) * rnd(1.2, 2.2), Math.sin(a) * rnd(0.8, 1.6), rnd(-0.6, 0.6)));
    bolt(at, tip, i % 2 ? 0xff1030 : 0x220005, 420, 0.035);
  }
  shock(at, 0x18000a, 2.4, 420); ring(at, 0xff3048, 0.2, 2.6, 420, cam.pos.clone().sub(at).normalize());
  streaks(at, 0xff3048, 18, 1.7); flare(at, 0xff3048, 3.4, 380);
  impact({ at, blur: 0.55, chroma: 0.032, vig: 0.5, ms: 460 });
  camShake(0.9); camKick(0.5);
  await wait(60);
}
function amped(A, e) {
  if (!e.amp) return;
  A.aura = { color: [0x8fe3ff, 0xd9f6ff], rate: 70 }; A.actAura = true;
  if (e.ampOn) { callout('領域展延', '영역전연', '#8fe3ff', true); tag(A, '영역전연 · 방어 무시', '#8fe3ff', 52); }
}
function unAmp(A) { if (A.actAura) { A.aura = null; A.actAura = false; } }
// 특급의 기세: cursed energy pours off a special grade while a technique runs (doAct clears it when the move ends)
function sgAura(A, colors, rate) { A.aura = { color: colors, rate: rate || 70 }; A.actAura = true; }
// the weight of it: a ring and a gust out from his feet, dust thrown up, the camera shudders
function pressure(A, color, k) {
  k = k || 1;
  const p = A.pos;
  ring(new V3(p.x, 0.04, p.z), color, 0.3, 2.6 * k, 520); ring(new V3(p.x, 0.06, p.z), 0xffffff, 0.2, 1.5 * k, 380);
  emit(ADD, { at: new V3(p.x, 0.1, p.z), n: Math.round(40 * k), speed: [1.5, 4.5], dir: UPV, cone: 0.35, color: [color, 0xffffff], size: [0.06, 0.16], life: [0.3, 0.7], drag: 1.5 });
  dust(p, Math.round(10 * k), 1.4); camShake(0.15 * k);
}
const gojoBlock = (D, A, e) => (e.blocked ? D.chestPos().addScaledVector(dirFrom(D, A), 0.95) : D.chestPos());
// 한길 swings a pickaxe and knocks blocks loose; 하율's swings come with a cloud of stink
const SG_MELEE = {
  gojo: {
    start(A) { A.setProp('pickaxe'); },
    tap(A, D) { const at = D.chestPos(); cubeBurst(at, ['stone', 'dirt'], 3, 0.7, 0.09); snd('block'); },
    hit(A, D) {
      const at = D.chestPos(), d = dirFrom(A, D);
      cubeBurst(at, ['stone', 'dirt', 'grass'], 8, 1.1, 0.11); ring(at, 0xffffff, 0.1, 1.2, 260, d.clone().negate());
      shock(at, 0x9fa1a8, 1.4, 320); impact({ at, blur: 0.4, chroma: 0.015, ms: 320 }); camKick(0.3);
    },
    end(A) { A.setProp(null); }
  },
  sukuna: {
    start(A) { stink(A.chestPos(), 10, 0.6); },
    tap(A, D) { const at = D.chestPos(); stink(at, 8, 0.8); stinkLines(D.headPos().add(new V3(0, 0.2, 0))); },
    hit(A, D) {
      const at = D.chestPos();
      stink(at, 26, 1.4, 0.3); flies(D.headPos().add(new V3(0, 0.3, 0)), 6, 1300); stinkLines(D.headPos().add(new V3(0, 0.25, 0)), 0x9aae3a, 1.3);
      D.expr('hurt', 900); impact({ at, blur: 0.3, chroma: 0.015, ms: 320 }); camKick(0.25);
    }
  }
};

/* ---------- basic strikes: each fighter's own rhythm ---------- */
// [pose, ms, what happens at the end of the step: 'tap' | 'hit' | sound]
const MELEE = {
  strike: { seq: [['swordUp', 110], ['swordDown', 70, 'tap', 'heavy'], ['swordSide', 95], ['swordSweep', 70, 'hit', 'heavy']], color: 0xcfd2da },
  claw: { seq: [['clawUp', 105], ['clawDown', 70, 'tap'], ['clawUpL', 95], ['clawDownL', 70, 'hit']], color: 0xc8d860 },
  slash: { seq: [['windR', 90], ['lowKick', 65, 'tap'], ['windL', 80], ['lowKickL', 65, 'tap'], ['windR', 80], ['lowKick', 70, 'hit']], color: 0xd8c4ff, low: true },
  blunt: { seq: [['lipstick', 170], ['windR', 90], ['palm', 70, 'hit']], color: 0xff7aa8, lips: true }, // 야동: lipstick on, then a slap
  hammer: { seq: [['cheekWind', 150], ['cheekHit', 75, 'hit', 'heavy']], color: 0xffb98a, cheek: true },
  fist: { seq: [['jabR', 45, 'tap'], ['jabL', 45, 'tap'], ['roundR', 75, 'hit']], color: 0xa4efbf, fast: true },
  mstrike: { seq: [['jabR', 55, 'tap'], ['windR', 90], ['palm', 70, 'hit']], color: 0x9be8ee }, // 아으: a jab, then a slap
  paw: { seq: [['jabR', 65, 'tap'], ['jabL', 65, 'tap'], ['windR', 90], ['jabR', 70, 'hit']], color: 0xffb3d1 },
  rod: { seq: [['jabR', 60, 'tap'], ['jabL', 60, 'tap'], ['windR', 85], ['palm', 70, 'hit']], color: 0xfff1b0, oily: true },
  gfist: { seq: [['jabR', 55, 'tap'], ['jabL', 55, 'tap'], ['roundR', 75, 'hit']], color: 0xecb886 },
  jfist: { seq: [['flex', 140], ['jabR', 60, 'tap'], ['jabL', 60, 'tap'], ['windR', 80], ['jabR', 75, 'hit', 'heavy']], color: 0xffc06a, muscle: true },
  pen: { seq: [['jabR', 50, 'tap'], ['windR', 70], ['jabR', 50, 'tap'], ['thrust', 70, 'hit']], color: 0xb4d8f5 },         // 형진: jabs with the pencil
  dribble: { seq: [['dribbleLow', 110, 'tap'], ['jabL', 60, 'tap'], ['roundR', 75, 'hit', 'heavy']], color: 0xffb070, ball: true }, // 호창
  stick: { seq: [['swordSide', 100], ['swordSweep', 70, 'tap', 'whoosh'], ['twoUp', 110], ['twoDown', 75, 'hit']], color: 0xf5b3f0 }, // 홍찬: the selfie stick
  tap: { seq: [['yawn', 180], ['palm', 70, 'hit']], color: 0xa0ecdc, lazy: true },                                  // 채호: a yawn, then a lazy slap
  // (V77) 코윤: only ever the left hand; 브레인 악셀's answer is one fast left
  jab: { seq: [['jabL', 55, 'tap'], ['stanceN', 60], ['jabL', 55, 'tap'], ['jabL', 70, 'hit']], color: 0xf48fb1 },
  counter: { seq: [['windL', 60], ['jabL', 60, 'hit', 'heavy']], color: 0xff7ab0, fast: true, ghost: 0xff7ab0 },
  // (V77) 재규: the ball kept up on the knee, then kicked at the target (규언 drops it after a couple; 재원 never does)
  liftG: { seq: [['juggle', 150, 'tap'], ['stanceHc', 120], ['kickR', 80, 'hit']], color: 0xa8c0ff, soccer: 1 },
  liftJ: { seq: [['juggle', 80, 'tap'], ['stanceHc', 70], ['juggle', 80, 'tap'], ['stanceHc', 70], ['juggle', 80, 'tap'], ['kickR', 75, 'hit']], color: 0xa8c0ff, soccer: 2 }
};
async function doMelee(A, D, e) {
  await doMeleeNoHop(A, D, e);
  await wait(200);
  camFree(4.5);
  await hopBack(A, D, 4.6, 360);
}
// the exchange itself, without stepping back (for moves that add something after);
// o.mv / o.sg: someone else's basic and flourishes (대하율 strikes with 하율's 겨드랑이 펀치)
async function doMeleeNoHop(A, D, e, o) {
  const M = MELEE[(o && o.mv) || e.mv] || MELEE.strike;
  // 한길's and 하율's own basics get their own flourishes (SG_MELEE)
  const X = o && o.sg ? SG_MELEE[o.sg] : (A.id === 'gojo' && e.mv === 'strike') || (A.id === 'sukuna' && e.mv === 'claw') ? SG_MELEE[A.id] : null;
  amped(A, e);
  if (A.id === 'toji') A.setProp(null);
  if (X) X.start(A, D, e);
  await approach(A, D, e.blocked ? 1.35 : 1.0, M.fast ? 150 : 220, { ghost: M.fast ? M.ghost || 0xa4efbf : undefined });
  for (const [pose, ms, what, sound] of M.seq) {
    // V50.1: a wind-up coils in slow-fast-slow, a blow snaps out, the last one carries a little past and settles back
    A.to(P[pose], ms, what === 'hit' ? EASE.back : what ? EASE.out : EASE.inOut);
    if (M.cheek && what === 'hit' && A.cheekPop) A.cheekPop(ms + 320, 1.4); // 제웅: the cheekbone swells as it swings in
    if (sound) snd(sound); else if (what) snd('whoosh');
    await wait(ms * 0.85);
    if (X && X[what] && !e.blocked && !e.evaded) X[what](A, D, e);
    if (M.muscle && what && !e.blocked && !e.evaded) emit(ADD, { at: D.chestPos(), n: what === 'hit' ? 26 : 10, speed: [1, 4], color: [0xffffff, 0xffe0a0], size: [0.05, 0.12], life: [0.2, 0.4], drag: 3 }); // 주환: sweat flies off every punch
    if (M.oily && what && !e.blocked && !e.evaded) emit(DUST, { at: D.chestPos(), n: what === 'hit' ? 10 : 4, speed: [0.5, 2], color: [0xfff1b0, 0xffe27a], size: [0.08, 0.18], life: [0.3, 0.6], grav: 4, kind: 1 }); // 예성: oil drips
    if (M.lips && pose === 'lipstick') { emit(ADD, { at: A.headPos(), n: 10, speed: [0.3, 1], color: [0xff7aa8, 0xffffff], size: [0.04, 0.09], life: [0.3, 0.5], drag: 2 }); num(A.headPos().add(new V3(0, 0.45, 0)), '음파', 'dim'); } // 야동
    if (M.lazy && pose === 'yawn') sayBubble(() => A.headPos(), '하암', 0.36, 500); // 채호
    if (M.soccer && what === 'tap') { const b = soccerMesh(0.13), at = A.pos.clone().addScaledVector(A.forward(), 0.35); go(throwMesh(b, at.clone().setY(0.55), at.clone().setY(0.55), 140, 0.7, 5).then(() => { b.visible = false; })); snd('tick'); } // 재규
    if (M.ball && what === 'tap' && !e.blocked) { const b = ballMesh(0.15), at = A.pos.clone().addScaledVector(A.forward(), 0.4); go(throwMesh(b, at.clone().setY(0.9), at.clone().setY(0.15), 90, 0, 6).then(() => { b.visible = false; })); snd('tick'); } // 호창: a bounce
    if (what && !e.evaded) { // the arc of the swing, between the two of them
      const dd = dirFrom(A, D), at = M.low ? D.pos.clone().setY(0.42 * (D.B ? D.B.h : 1)) : D.chestPos();
      smear(at.addScaledVector(dd, e.blocked ? -0.85 : -0.38), dd, M.color, what === 'hit' ? 0.62 : 0.4, what === 'hit' ? 240 : 180);
    }
    if (what === 'tap') {
      tap(A, D, e, M.color);
      if (M.marks && !e.blocked) clawMarks(D, M.marks);
      if (M.slash && !e.blocked) slash(D.chestPos(), M.slash, 0.75, 300, rnd(-1, 1));
    }
    if (what === 'hit') {
      if (M.marks && !e.blocked) clawMarks(D, M.marks);
      if (M.slash && !e.blocked && !e.evaded) slash(D.chestPos(), M.slash, 0.9, 340, rnd(-0.6, 0.6));
      if (M.cheek && !e.blocked && !e.evaded) { const c = A.cheekPos ? A.cheekPos(D) : A.headPos(); shock(c, 0xffb98a, 0.55, 240); sparks(c, 0xffffff, 10, 0.5); ring(D.chestPos(), 0xffb98a, 0.1, 1.1, 260, dirFrom(D, A)); }
      await landHit(A, D, e, { melee: true, color: M.color });
    }
  }
  if (X && X.end) X.end(A);
  unAmp(A);
}
function clawMarks(D, color) {
  const at = D.chestPos(), r = rnd(-0.5, 0.5) - 0.9;
  for (let i = 0; i < 3; i++) slash(at.clone().add(new V3(0, (i - 1) * 0.16, 0)), color || 0xff3048, 0.5, 320, r);
}
