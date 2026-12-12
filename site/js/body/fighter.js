'use strict';
/* ---------- the fighter ---------- */
// 제웅's 광대 자국 (engine: nails): a sore red bump where a cheekbone landed
const NAIL_GEO = (() => { const g = new THREE.SphereGeometry(0.035, 8, 6); g.scale(1, 1, 0.45); g.translate(0, 0, 0.015); g.userData.keep = true; return g; })();
const nailMat = new THREE.MeshBasicMaterial({ color: 0xd8506a }); nailMat.userData.keep = true;
const FOUR_SIZE = 1.22, FOUR_AT = 4; // 하율: from 숙성 4단계 he has four arms and stands this much bigger
const GIANT_SIZE = 1.75; // 홍림's 우유 원샷: this much bigger than his (small) self
class Fighter {
  constructor(id) {
    this.id = id; this.s = SPEC[id]; this.kind = this.s.kind || 'human';
    const fid = this.s.faceId || id; this.faceId = fid; // 대하율 wears 하율's face
    if (FACE_META && FACE_META[fid] && FACE_META[fid].skin) this.s = Object.assign({}, this.s, { skin: new THREE.Color(FACE_META[fid].skin).getHex() });
    this.root = new THREE.Group(); scene.add(this.root);
    // sway sits between the root and the body: the lean of a dash, the recoil of a blow and the squash of a landing all
    // happen here, so the poses, the knock-back spin and the lying body (which turn `body`) never fight with them
    this.sway = new THREE.Group(); this.root.add(this.sway);
    this.body = new THREE.Group(); this.sway.add(this.body);
    const B = this.s.build || {}; this.B = { h: B.h || 1, sh: B.sh || 1, arm: B.arm || 1, leg: B.leg || 1 };
    this.baseH = this.B.h; this.sizeTo = 1; this.four = false;
    this.body.scale.setScalar(this.B.h);
    this.j = {}; this.mats = []; this.marks = []; this.hand = {}; this.props = {}; this.prop = null; this.nails = []; this.skirt = null; this.links = null; this.tails = null;
    this.outM = outlineMat(); OUTM = this.outM;
    if (this.kind === 'spirit') this.buildSpirit(); else this.build();
    // merge the static pieces of each moving part
    const units = Object.values(this.j).concat(this.skirt ? [this.skirt] : [], this.tails || []);
    const stops = new Set(units);
    for (const u of units) bakeUnit(u, stops);
    OUTM = OUT;
    this.height = (this.kind === 'spirit' ? 2.15 : 2.02) * this.B.h;
    this.mass = this.kind === 'human' ? 1 : 3;
    this.pose = fullPose(P[this.s.stance]); this.anim = null; this.base = P[this.s.stance];
    this.yaw = 0; this.face = null; this.lockYaw = null;
    this.hold = false; this.down = false; this.moveW = 0; this.phase = 0; this.prev = new V3(); this.vel = new V3();
    this.flashV = 0; this.flashC = new THREE.Color(0xffffff); this.jit = 0; this.dazed = false; this.glowEyes = 0;
    this.aura = null; this.auraT = 0; this.exprT = 0; this.hover = this.kind === 'spirit' ? 0.35 : 0; this.alpha = 1;
    // springs (value, speed): lx / lz lean forward and sideways, sq squash (−) and stretch (+), wh the whip of chest and head,
    // tw the twist of the trunk when a blow comes in from the side (V50.1)
    this.spr = { lx: 0, lxv: 0, lz: 0, lzv: 0, sq: 0, sqv: 0, wh: 0, whv: 0, tw: 0, twv: 0 }; this.prevY = 0;
    // V50.1 (motion.js): the head and hands trailing on springs, a little thing of their own now and then, the winners' celebration
    this.fol = null; this.folSnap = true; this.fid = null; this.fidT = rnd(2, 6); this.cheer = null; this.turnW = 0; this.plantOff = 0; this.plantKO = false; this.plantKeep = 0;
    this.seed = [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 628 / 100; // everyone breathes on their own beat
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: TEX.shadow, transparent: true, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.setScalar(this.B.h); scene.add(this.shadow);
    const col = FXC(id);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 48), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.ring.rotation.x = -Math.PI / 2; scene.add(this.ring);
    this.ringOn = 0;
    if (this.s.prop) this.setProp(this.s.prop);
  }
  mat(c, extra) { const m = toonRim(c, extra); this.mats.push(m); return m; } // (V5.3) with the rim light
  G(name, parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); this.j[name] = g; return g; }
  get pos() { return this.root.position; }
  chestPos(out) { return this.j.chest.getWorldPosition(out || new V3()).add(new V3(0, 0.16 * this.B.h, 0)); }
  headPos(out) { return this.headC.getWorldPosition(out || new V3()); }
  handPos(side, out) { return this.hand[side || 'r'].getWorldPosition(out || new V3()); }
  tipPos(out) { // the end of whatever is in the right hand
    const p = this.prop && this.props[this.prop];
    if (!p) return this.handPos('r', out);
    return p.localToWorld((out || new V3()).set(0, 0, this.prop === 'hammer' ? 0.26 : this.prop === 'dagger' ? 0.36 : this.prop === 'staff' ? 1.0 : 0.85));
  }
  forward() { return new V3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  setProp(name) {
    for (const [k, g] of Object.entries(this.props)) if (k !== 'doll') g.visible = k === name;
    this.prop = this.props[name] ? name : null;
    this.links = this.prop === 'staff' ? this.props.staff.userData.links : null;
  }
  showDoll(on) { if (this.props.doll) this.props.doll.visible = !!on; }
  // 슥하율 진화 4단계: the second pair of arms comes out and the body grows (instant: no growing, e.g. a skip or a new fight)
  setFour(on, instant) {
    if (!this.arms2) return;
    on = !!on;
    if (on === this.four && !instant) return;
    this.four = on; this.sizeTo = on ? FOUR_SIZE : 1;
    for (const g of this.arms2) g.visible = on;
    if (instant) this.applySize(this.sizeTo);
  }
  // 홍림's 우유 원샷: he grows into a giant (instant: no growing, e.g. a skip or a new fight)
  setGiant(on, instant) {
    on = !!on;
    if (on === !!this.giant && !instant) return;
    this.giant = on; this.sizeTo = on ? GIANT_SIZE : 1;
    if (instant) this.applySize(this.sizeTo);
  }
  applySize(k) { this.B.h = this.baseH * k; this.body.scale.setScalar(this.B.h); this.height = 2.02 * this.B.h; }
  to(pose, ms, ease) {
    if (this.anim) this.anim.res();
    if (this.fid) this.fid.cut = true; // a real move ends a little thing of their own
    if ((ms || 200) < 40) this.folSnap = true; // a jump straight into a pose: nothing trails behind it
    const full = fullPose(pose);
    return new Promise(res => { this.anim = { from: fullPose(this.pose), to: full, t: 0, d: Math.max(0.001, (ms || 200) / 1000), ease: ease || EASE.out, res }; });
  }
  stance(ms) { return this.to(this.base, ms || 260, EASE.inOut); }
  expr(name, ms) {
    if (!this.faceMat) return;
    this.faceMat.map = this.faceTex[name] || this.faceTex.normal; this.exprT = (ms || 700) / 1000;
    if (this.photoMat) this.photoMat.color.set(name === 'hurt' ? 0xffd2d2 : 0xffffff);
  }
  koFace() { if (this.faceMat) this.faceMat.map = this.faceTex.ko; if (this.photoMat) this.photoMat.color.setRGB(0.62, 0.6, 0.66); }
  flash(c, v) { this.flashC.set(c || 0xffffff); this.flashV = v || 1; }
  // 벡바라's nails, stuck in this body
  setNails(n) {
    n = Math.min(12, n || 0);
    while (this.nails.length < n) {
      const i = this.nails.length, m = new THREE.Mesh(NAIL_GEO, nailMat);
      const host = i % 3 === 2 ? this.j.spine : this.j.chest;
      m.position.set(rnd(-0.14, 0.14), host === this.j.chest ? rnd(0.05, 0.3) : rnd(0.04, 0.2), 0.11);
      m.rotation.set(rnd(-0.4, 0.4), rnd(-0.5, 0.5), 0);
      host.add(m); this.nails.push(m);
    }
    while (this.nails.length > n) { const m = this.nails.pop(); m.parent.remove(m); }
  }
  // fade the whole body (spirits appearing, shikigami sinking back into the shadow)
  setAlpha(a) {
    if (Math.abs(a - this.alpha) < 0.001) return;
    this.alpha = a;
    const fade = a < 0.999;
    for (const m of this.mats.concat([this.outM])) {
      if (m.userData.baseT === undefined) { m.userData.baseT = m.transparent; m.userData.baseO = m.opacity; }
      const t = fade || m.userData.baseT;
      if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      m.opacity = m.userData.baseO * a; m.depthWrite = a > 0.5;
    }
    if (this.faceMat) this.faceMat.opacity = a;
    if (this.photoMat) this.photoMat.opacity = a;
    if (this.extraMats) for (const m of this.extraMats) { if (m.transparent !== fade) { m.transparent = fade; m.needsUpdate = true; } m.opacity = a; }
    this.root.visible = a > 0.01;
  }
  reset(x, z) {
    this.root.position.set(x, this.hover, z); this.body.rotation.set(0, 0, 0); this.body.position.set(0, 0, 0);
    for (const k in this.spr) this.spr[k] = 0;
    this.sway.rotation.set(0, 0, 0); this.sway.scale.set(1, 1, 1); this.prevY = 0;
    this.st = null; this.wearyK = 0; if (this.dizzy) this.dizzy.visible = false;
    this.folSnap = true; this.fid = null; this.fidT = rnd(2, 6); this.cheer = null; this.turnW = 0; this.prevYaw = undefined; this.plantKO = false; this.plantKeep = 0; this.koDue = false;
    this.pose = fullPose(this.base); this.anim = null; this.down = false; this.hold = false; this.dazed = false; this.lockYaw = null;
    this.flashV = 0; this.jit = 0; this.aura = null; this.glowEyes = 0; this.prev.copy(this.root.position); this.moveW = 0; this.noWalk = false;
    if (this.faceMat) this.faceMat.map = this.faceTex.normal;
    if (this.photoMat) this.photoMat.color.set(0xffffff);
    if (this.panda && this.form !== 'panda') this.setForm('panda');
    this.exprT = 0; this.setNails(0); this.showDoll(false);
    if (this.s.prop) this.setProp(this.s.prop); else this.setProp(null);
    if (this.arms2) this.setFour(false, true);
    for (const m of this.mats) m.emissive.setRGB(0, 0, 0);
    this.root.visible = true; this.shadow.visible = true; this.ring.visible = true;
  }
  // a blow lands from `dir` (world, pointing the way the force goes): the body rocks away from it, chest and head whip, a beat of squash
  hitReact(dir, power) {
    if (this.down || REDUCE) return;
    const k = clamp(power === undefined ? 1 : power, 0.15, 2.4) / (this.mass > 1 ? 1.7 : 1);
    const l = tmpV2.copy(dir).setY(0); if (l.lengthSq() < 1e-6) return;
    l.normalize().applyAxisAngle(UPV, -this.yaw);
    const S = this.spr;
    S.lxv += l.z * k * 2.1; S.lzv -= l.x * k * 2.1; S.whv += l.z * k * 4.6; S.sqv -= k * 0.75;
    S.twv += l.x * k * 3.2; // from the side, the trunk turns with it
    if (this.fid) this.fid.cut = true;
  }
  // a push on the squash spring (−: flatter, +: taller), for jumps and wind-ups
  squash(v) { if (!REDUCE) this.spr.sqv += v; }
  hide() { this.root.visible = false; this.shadow.visible = false; this.ring.visible = false; this.ringOn = 0; }
  show(at, yaw) { this.reset(at.x, at.z); this.yaw = yaw || 0; this.root.rotation.y = this.yaw; this.alpha = -1; this.setAlpha(1); }
  get on() { return this.root.visible; }
  mouthPos(out) { return this.headPos(out); }
  // lean follows the body's speed (and overshoots when it stops), the squash answers a landing; all of it settles by itself
  springs(dt) {
    const S = this.spr;
    if (dt <= 0) return;
    if (REDUCE || this.down) { for (const k in S) S[k] = 0; this.prevY = Math.max(0, this.root.position.y - this.hover); return; }
    const y = Math.max(0, this.root.position.y - this.hover), air = y > 0.05;
    if (this.prevY > 0.07 && y <= 0.02 && this.kind !== 'spirit') S.sqv -= clamp((this.prevY / dt) * 0.09, 0.45, 2.3) / (this.mass > 1 ? 1.5 : 1); // touch-down
    this.prevY = y;
    const l = tmpV2.copy(this.vel).applyAxisAngle(UPV, -this.yaw);
    const k = air ? 0.35 : 1, inv = 1 / this.B.h;
    const tx = clamp(l.z * inv * 0.022, -0.17, 0.2) * k, tz = clamp(-l.x * inv * 0.026, -0.17, 0.17) * k;
    const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n;
    for (let i = 0; i < n; i++) {
      S.lxv += (-150 * (S.lx - tx) - 15 * S.lxv) * h; S.lx += S.lxv * h;
      S.lzv += (-150 * (S.lz - tz) - 15 * S.lzv) * h; S.lz += S.lzv * h;
      S.sqv += (-320 * S.sq - 19 * S.sqv) * h; S.sq += S.sqv * h;
      S.whv += (-230 * S.wh - 15 * S.whv) * h; S.wh += S.whv * h;
      S.twv += (-200 * S.tw - 13 * S.twv) * h; S.tw += S.twv * h;
    }
  }
  // V50.1: standing about in a fight, now and then a little thing of their own (motion.js FIDGET). Anything real ends it:
  // a move, a blow, a step, someone else starting something. Returns what is playing (its weight in .w) or null.
  fidget(dt) {
    const list = FIDGET[this.id], st = this.st;
    const free = !!list && !REDUCE && !!st && !st.stun && !st.burn && !st.rest && !st.weary && FIDGET_OK && !this.hold && !this.down && !this.anim
      && !this.dazed && !this.trance && this.moveW < 0.05 && this.turnW < 0.05 && this.alpha > 0.99 && this.root.position.y < this.hover + 0.02;
    let f = this.fid;
    if (!f) {
      if (!free || dt <= 0) return null;
      this.fidT -= dt;
      if (this.fidT > 0) return null;
      f = this.fid = { g: pick(list), t: 0, w: 0, cut: false, cw: 1 };
      if (f.g.fx) f.g.fx(this);
    }
    if (!free) f.cut = true;
    f.t += dt;
    const [a, b, c] = f.g.d;
    let w = f.t < a ? EASE.inOut(f.t / a) : f.t < a + b ? 1 : f.t < a + b + c ? 1 - EASE.inOut((f.t - a - b) / c) : 0;
    if (f.cut) { f.cw = Math.min(f.cw, f.w) * Math.exp(-dt * 16); w = Math.min(w, f.cw); }
    f.w = w;
    if (f.t >= a + b + c || (f.cut && w < 0.01)) { this.fid = null; this.fidT = rnd(5, 10); return null; }
    return f;
  }
  update(dt, rt) {
    if (!this.root.visible) return;
    if (this.anim) {
      const a = this.anim; a.t += dt;
      const p = Math.min(1, a.t / a.d), chain = !REDUCE && a.d > 0.03;
      for (const j of JOINTS) {
        // V50.1: down the body in order (motion.js LEAD): the hips lead, the hands come in last
        const L = chain ? LEAD[j] || 0 : 0;
        const e = a.ease(L > 0 ? Math.min(1, p / (1 - L)) : L < 0 ? Math.max(0, (p + L) / (1 + L)) : p);
        const f0 = a.from[j], t0 = a.to[j], o = this.pose[j];
        o[0] = f0[0] + (t0[0] - f0[0]) * e; o[1] = f0[1] + (t0[1] - f0[1]) * e; o[2] = f0[2] + (t0[2] - f0[2]) * e;
      }
      if (p >= 1) { this.anim = null; a.res(); }
    }
    if (dt > 0) {
      this.vel.subVectors(this.root.position, this.prev).divideScalar(dt); this.vel.y = 0;
      this.prev.copy(this.root.position);
    }
    const spd = this.vel.length() / this.B.h;
    const fwd = this.forward();
    this.springs(dt);
    const along = spd > 0.01 ? this.vel.dot(fwd) / (spd * this.B.h) : 0;
    const legs = this.kind !== 'spirit';
    const wantW = !legs || this.down || this.noWalk || this.root.position.y > this.hover + 0.05 ? 0 : clamp(spd / 2.4, 0, 1);
    this.moveW = lerp(this.moveW, wantW, 1 - Math.exp(-dt * 12));
    this.phase += dt * clamp(spd * 2.6, 0, 22) * (along < -0.3 ? -1 : 1);
    if (this.face && !this.down) {
      const dx = this.face.x - this.root.position.x, dz = this.face.z - this.root.position.z;
      const want = this.lockYaw !== null ? this.lockYaw : Math.atan2(dx, dz);
      let d = want - this.yaw; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      this.yaw += d * (1 - Math.exp(-dt * 10));
    }
    this.root.rotation.y = this.yaw;
    { // V50.1: turning on the spot, the feet step round instead of sliding
      let dy = this.prevYaw === undefined ? 0 : this.yaw - this.prevYaw; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU;
      this.prevYaw = this.yaw;
      const yr = dt > 1e-4 && Math.abs(dy) < 0.6 ? Math.abs(dy) / dt : 0;
      const want = legs && !REDUCE && !this.down && !this.noWalk && this.root.position.y < this.hover + 0.05 ? clamp((yr - 1.5) / 3, 0, 1) * clamp(1 - this.moveW * 2, 0, 1) * 0.6 : 0;
      this.turnW = lerp(this.turnW, want, 1 - Math.exp(-dt * 12));
      if (this.turnW > 0.01) this.phase += dt * clamp(yr * 2.4, 0, 16);
    }
    const w = this.moveW, tW = this.turnW, ph = this.phase, sw = Math.sin(ph), cw = Math.cos(ph);
    const big = spd > 6 ? 1 : spd / 6, amp = w >= tW ? 0.6 + big * 0.5 : 0.42, lean = 0.12 + big * 0.42, cal = 1 - big * 0.5;
    const life = this.down || REDUCE ? 0 : (1 - w) * (this.anim ? 0.45 : 1);
    // a little thing of their own, and the winners' celebration (motion.js)
    const fg = this.fidget(dt), gp = fg ? fg.g.pose : null, gw = fg ? fg.w : 0;
    let osc = null;
    if (fg && fg.g.osc) { osc = {}; for (const [jn, ax, size, fr, phs] of fg.g.osc) { const o = osc[jn] || (osc[jn] = [0, 0, 0]); o[ax] += size * Math.sin(fg.t * fr + (phs || 0)); } }
    if (this.cheer && (REDUCE || this.down || !this.hold)) { if (this.cheer.s === 'hop') this.root.position.y = this.hover; this.cheer = null; }
    const ch = this.cheer ? cheerPose(this, dt) : null;
    const tw = this.down ? 0 : clamp(this.spr.tw, -0.5, 0.5);
    const fol = REDUCE ? null : this.fol || (this.fol = {}), snap = this.folSnap; this.folSnap = false;
    // nearly done (st.weary, from the engine's snapshot): the breath comes faster and deeper and the body sags a little
    this.wearyK = lerp(this.wearyK || 0, this.st && this.st.weary && !this.hold ? 1 : 0, 1 - Math.exp(-dt * 3));
    const wk = this.wearyK;
    this.brT = (this.brT === undefined ? this.seed : this.brT) + dt * (2.1 + 1.7 * wk);
    const br = Math.sin(this.brT) * (1 + 1.4 * wk), drift = Math.sin(rt * 0.63 + this.seed * 1.7), wh = this.down ? 0 : clamp(this.spr.wh, -0.55, 0.55);
    if (this.onStep) { // heavy feet: something happens each time a foot comes down
      const sg = sw >= 0 ? 1 : -1;
      if (this.stepSg && sg !== this.stepSg && w > 0.35 && this.root.position.y < 0.05 && !this.down) this.onStep(this.marks[sg > 0 ? 0 : 2]);
      this.stepSg = sg;
    }
    for (const j of JOINTS) {
      const v = this.pose[j], g = this.j[j];
      if (!g) continue;
      let x = v[0], y = v[1], z = v[2];
      if (gw > 0.001) { const q = gp[j]; if (q) { x = lerp(x, q[0], gw); y = lerp(y, q[1], gw); z = lerp(z, q[2], gw); } }
      if (osc && osc[j]) { const o = osc[j]; x += o[0] * gw; y += o[1] * gw; z += o[2] * gw; }
      const wj = tW > w && LEG_J.has(j) ? tW : w; // turning on the spot moves the legs only
      if (wj > 0.001) {
        // V50.1 walk: the pelvis swings with the stride and the shoulders against it, the head stays level and looks ahead,
        // heels strike and toes push off, the elbows pump
        let rx = x, ry = y * (1 - wj), rz = z;
        switch (j) {
          case 'hips': ry = -0.13 * sw * cal; rz = 0.04 * cw * cal; break;
          case 'spine': rx = lean + Math.abs(cw) * 0.03; ry = 0; break;
          case 'chest': ry = 0.24 * sw * cal; break;
          case 'head': rx = x - lean * 0.55; ry = -0.11 * sw * cal; break;
          case 'lHip': rx = -0.75 * sw * amp; rz = 0.03; break;
          case 'rHip': rx = 0.75 * sw * amp; rz = -0.03; break;
          case 'lKn': rx = 0.25 + Math.max(0, cw) * 1.1 * amp; break;
          case 'rKn': rx = 0.25 + Math.max(0, -cw) * 1.1 * amp; break;
          case 'lAn': rx = -(sw > 0 ? 0.22 : 0.42) * sw * amp; break;
          case 'rAn': rx = (sw < 0 ? 0.22 : 0.42) * sw * amp; break;
          case 'lSh': rx = big > 0.8 ? 1.0 : 0.6 * sw; rz = 0.16; break;
          case 'rSh': rx = this.prop && big <= 0.8 ? v[0] : big > 0.8 ? 1.0 : -0.6 * sw; rz = -0.16; break;
          case 'lEl': rx = big > 0.8 ? -0.4 : -0.55 - 0.4 * Math.max(0, -sw); break;
          case 'rEl': rx = this.prop && big <= 0.8 ? v[0] : big > 0.8 ? -0.4 : -0.55 - 0.4 * Math.max(0, sw); break;
          default: break;
        }
        x = lerp(x, rx, wj); y = lerp(y, ry, wj); z = lerp(z, rz, wj);
      }
      // alive while standing: the chest rises with the breath, the head stays level against it, the weight drifts from foot to foot
      if (life > 0.001) {
        if (j === 'chest') x += br * 0.032 * life;
        else if (j === 'head') { x += (0.09 * wk - br * 0.02) * life; y += drift * 0.03 * life; }
        else if (j === 'neck') x -= br * 0.008 * life;
        else if (j === 'hips') y += drift * 0.035 * life;
        else if (j === 'spine') { y -= drift * 0.03 * life; x += 0.11 * wk * life; }
        else if (j === 'lSh') z += br * 0.018 * life;
        else if (j === 'rSh') z -= br * 0.018 * life;
      }
      if (wh !== 0) { if (j === 'chest') x += wh * 0.5; else if (j === 'head') x += wh; else if (j === 'neck') x += wh * 0.35; }
      if (tw !== 0) { if (j === 'chest') y += tw * 0.5; else if (j === 'spine') y += tw * 0.3; else if (j === 'head') y += tw * 0.3; }
      if (ch && ch[j]) { const o = ch[j]; x += o[0]; y += o[1]; z += o[2]; }
      if (fol) { // the head and hands trail a little behind fast moves and carry through past their end (motion.js FOLLOW)
        const F2 = FOLLOW[j];
        if (F2) {
          const s = fol[j] || (fol[j] = [x, y, z, 0, 0, 0]);
          if (snap || dt <= 0) { if (snap) { s[0] = x; s[1] = y; s[2] = z; s[3] = s[4] = s[5] = 0; } }
          else {
            const om = F2[0], k2 = om * om, c2 = 2 * F2[1] * om, lim = F2[3], n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
            for (let c = 0; c < 3; c++) {
              const tg = c === 0 ? x : c === 1 ? y : z;
              let p = s[c], vv = s[c + 3];
              for (let i = 0; i < n; i++) { vv += (k2 * (tg - p) - c2 * vv) * h; p += vv * h; }
              if (p > tg + lim) { p = tg + lim; vv = Math.min(vv, 0); } else if (p < tg - lim) { p = tg - lim; vv = Math.max(vv, 0); }
              s[c] = p; s[c + 3] = vv;
            }
          }
          const mx = F2[2]; x += (s[0] - x) * mx; y += (s[1] - y) * mx; z += (s[2] - z) * mx;
        }
      }
      if (this.dazed && (j === 'head' || j === 'chest')) { x += Math.sin(rt * 37) * 0.04; z += Math.sin(rt * 29) * 0.05; }
      g.rotation.set(x, y, z);
    }
    { const cur = this.B.h / this.baseH; if (Math.abs(cur - this.sizeTo) > 0.0005) this.applySize(lerp(cur, this.sizeTo, 1 - Math.exp(-dt * 5))); }
    if (this.arms2) {
      if (this.four) {
        // the lower arms follow the upper ones a beat late, spread wider and a little lower
        const f = 1 - Math.exp(-dt * 14);
        for (const [sd, sx] of [['l', 1], ['r', -1]]) {
          const a = this.j[sd + 'Sh'].rotation, b = this.j[sd + '2Sh'].rotation;
          b.set(lerp(b.x, a.x * 0.6 + 0.1, f), lerp(b.y, a.y * 0.5, f), lerp(b.z, a.z + sx * 0.75, f));
          const ea = this.j[sd + 'El'].rotation, eb = this.j[sd + '2El'].rotation;
          eb.set(lerp(eb.x, ea.x * 0.75 - 0.35, f), lerp(eb.y, ea.y, f), lerp(eb.z, ea.z, f));
          const ha = this.j[sd + 'Ha'].rotation, hb = this.j[sd + '2Ha'].rotation;
          hb.set(lerp(hb.x, ha.x, f), lerp(hb.y, ha.y, f), lerp(hb.z, ha.z, f));
        }
      }
    }
    { // the springs' say: lean and squash, on the group above the body
      const S = this.spr, sw2 = this.sway;
      if (this.down) { sw2.rotation.set(0, 0, 0); sw2.scale.set(1, 1, 1); }
      else { const q = clamp(S.sq, -0.22, 0.2); sw2.rotation.x = clamp(S.lx, -0.5, 0.5); sw2.rotation.z = clamp(S.lz, -0.4, 0.4); sw2.scale.set(1 - q * 0.55, 1 + q, 1 - q * 0.55); }
    }
    const H = this.j.hips;
    H.position.y = 0.97 + (w > 0.001 ? Math.abs(Math.sin(ph)) * 0.05 * w : 0);
    if (!legs) {
      H.position.y = 0.97 + Math.sin(rt * 1.6) * 0.04;
    } else if (!this.down || this.plantKO) {
      // the lowest point of the feet (or a knee) is kept on the floor; V50.1: it lets go gradually as the body leaves the floor
      // (and takes hold gradually on the way down) instead of all at once
      const air = this.root.position.y - this.hover, pk = REDUCE ? (air < 0.02 ? 1 : 0) : clamp(1 - air / 0.14, 0, 1);
      if (pk > 0) {
        this.root.updateMatrixWorld(true);
        let min = Infinity;
        for (const m of this.marks) { m.getWorldPosition(tmpV); if (tmpV.y < min) min = tmpV.y; }
        this.plantOff = (this.root.position.y - min) / this.B.h * pk;
        H.position.y += this.plantOff;
      } else this.plantOff = 0;
    } else if (this.plantKeep > 0) H.position.y += this.plantOff * this.plantKeep; // a finished fighter tipping over (events.js doKo)
    if (this.skirt) {
      const local = tmpV2.copy(this.vel).applyAxisAngle(UPV, -this.yaw);
      const tx = clamp(-local.z * 0.07, -0.55, 0.3) + (this.root.position.y > 0.05 ? -0.25 : 0), tz = clamp(local.x * 0.07, -0.4, 0.4);
      this.skirt.rotation.x = lerp(this.skirt.rotation.x, tx - this.pose.lHip[0] * 0.15 - this.pose.rHip[0] * 0.15, 1 - Math.exp(-dt * 8));
      this.skirt.rotation.z = lerp(this.skirt.rotation.z, tz, 1 - Math.exp(-dt * 8));
    }
    if (this.tails) {
      const local = tmpV2.copy(this.vel).applyAxisAngle(UPV, -this.yaw);
      this.tails.forEach((t, i) => { t.rotation.x = lerp(t.rotation.x, clamp(-local.z * 0.09 * (t.userData.trail ? -1 : 1), -0.8, 0.4) + Math.sin(rt * 2 + i) * 0.06, 1 - Math.exp(-dt * 6)); });
    }
    if (this.links) { // 유운's rods trail and swing
      const sw2 = this.prop === 'staff' ? (this.flail || 0) : 0;
      this.links[0].rotation.x = lerp(this.links[0].rotation.x, Math.sin(rt * 9) * 0.6 * sw2 + 0.15, 1 - Math.exp(-dt * 10));
      this.links[1].rotation.x = lerp(this.links[1].rotation.x, Math.sin(rt * 9 + 1) * 0.8 * sw2 + 0.2, 1 - Math.exp(-dt * 10));
    }
    if (this.flashV > 0.01) {
      for (const m of this.mats) m.emissive.copy(this.flashC).multiplyScalar(this.flashV);
      this.flashV *= Math.exp(-dt * 9);
      if (this.flashV <= 0.01) for (const m of this.mats) m.emissive.setRGB(0, 0, 0);
    }
    if (this.jit > 0) { this.body.position.x = rnd(-1, 1) * this.jit * 0.06; this.body.position.z = rnd(-1, 1) * this.jit * 0.06; this.jit = Math.max(0, this.jit - dt * 4); if (!this.jit) this.body.position.set(0, 0, 0); }
    const eg = clamp(this.glowEyes + (this.kind === 'human' ? 0 : 1) + (this.eyeBase || 0), 0, 2);
    this.eyeMat.opacity = eg * 0.45 * (0.85 + Math.sin(rt * 5) * 0.15);
    for (const sp of this.eyeGlows) sp.scale.set((0.07 + eg * 0.05) * (this.kind === 'human' ? 1 : 1.3), (0.07 + eg * 0.05) * (this.kind === 'human' ? 1 : 0.7), 1);
    if (this.exprT > 0) { this.exprT -= dt; if (this.exprT <= 0 && !this.down && this.faceMat) { this.faceMat.map = this.faceTex.normal; if (this.photoMat) this.photoMat.color.set(0xffffff); } }
    const y = Math.max(0, this.root.position.y - this.hover);
    this.shadow.position.set(this.root.position.x, 0.015, this.root.position.z);
    const sc = clamp(1 - y * 0.18, 0.4, 1) * (this.down ? 1.5 : 1) * this.B.h;
    this.shadow.scale.set(sc, sc, sc); this.shadow.material.opacity = clamp(1 - y * 0.25, 0.25, 1) * this.alpha;
    this.ring.position.set(this.root.position.x, 0.02, this.root.position.z);
    this.ring.material.opacity = lerp(this.ring.material.opacity, this.ringOn * (0.55 + Math.sin(rt * 4) * 0.25), 1 - Math.exp(-dt * 8));
    if (this.aura && dt > 0) {
      this.auraT += dt * this.aura.rate;
      while (this.auraT > 1) {
        this.auraT -= 1;
        const p = this.root.position, k = this.B.h;
        emit(ADD, { at: tmpV.set(p.x + rnd(-0.35, 0.35) * k, rnd(0.05, 1.7) * k + p.y, p.z + rnd(-0.35, 0.35) * k), n: 1, speed: [0.4, 1.4], dir: UPV, cone: 0.4, color: this.aura.color, size: [0.12, 0.3], life: [0.5, 1.0], grav: -0.6, drag: 1 });
      }
    }
  }
}
