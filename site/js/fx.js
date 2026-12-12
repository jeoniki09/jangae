'use strict';
/* ---------- particles: two pools (glowing additive, and plain dust/smoke) updated on the CPU ---------- */
class Pool {
  constructor(max, blending, tex) {
    this.max = max; this.n = 0;
    const g = new THREE.BufferGeometry();
    this.p = new Float32Array(max * 3); this.c = new Float32Array(max * 3); this.sz = new Float32Array(max); this.al = new Float32Array(max);
    this.v = new Float32Array(max * 3); this.life = new Float32Array(max); this.age = new Float32Array(max); this.s0 = new Float32Array(max);
    this.grav = new Float32Array(max); this.drag = new Float32Array(max); this.kind = new Uint8Array(max); this.att = new Float32Array(max * 4);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.c, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.sz, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.al, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g; this.attrs = ['position', 'aColor', 'aSize', 'aAlpha'].map(k => g.attributes[k]);
    const m = new THREE.ShaderMaterial({
      uniforms: { map: { value: tex }, scale: { value: 800 } },
      vertexShader: 'attribute vec3 aColor; attribute float aSize; attribute float aAlpha; uniform float scale; varying vec3 vC; varying float vA;' +
        'void main(){ vC = aColor; vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = aSize * scale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vC * t.rgb, t.a * vA); }',
      transparent: true, depthWrite: false, blending
    });
    this.mat = m;
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; scene.add(this.pts);
    g.setDrawRange(0, 0);
  }
  add(x, y, z, vx, vy, vz, col, size, life, grav, drag, kind, att) {
    let i = this.n < this.max ? this.n++ : Math.floor(Math.random() * this.max);
    this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z;
    this.v[i * 3] = vx; this.v[i * 3 + 1] = vy; this.v[i * 3 + 2] = vz;
    this.c[i * 3] = col.r; this.c[i * 3 + 1] = col.g; this.c[i * 3 + 2] = col.b;
    this.s0[i] = size; this.sz[i] = size; this.life[i] = life; this.age[i] = 0; this.grav[i] = grav; this.drag[i] = drag; this.kind[i] = kind; this.al[i] = 0;
    if (att) { this.att[i * 4] = att.x; this.att[i * 4 + 1] = att.y; this.att[i * 4 + 2] = att.z; this.att[i * 4 + 3] = att.k; } else this.att[i * 4 + 3] = 0;
  }
  kill(i) {
    const j = --this.n;
    if (i === j) return;
    for (const [a, k] of [[this.p, 3], [this.v, 3], [this.c, 3], [this.att, 4]]) for (let q = 0; q < k; q++) a[i * k + q] = a[j * k + q];
    for (const a of [this.sz, this.al, this.life, this.age, this.s0, this.grav, this.drag, this.kind]) a[i] = a[j];
  }
  update(dt) {
    if (dt <= 0) { this.geo.setDrawRange(0, this.n); return; }
    for (let i = 0; i < this.n; i++) {
      this.age[i] += dt;
      const t = this.age[i] / this.life[i];
      if (t >= 1) { this.kill(i); i--; continue; }
      const i3 = i * 3, i4 = i * 4;
      if (this.att[i4 + 3]) { // pulled toward a point (「창」's suction)
        const dx = this.att[i4] - this.p[i3], dy = this.att[i4 + 1] - this.p[i3 + 1], dz = this.att[i4 + 2] - this.p[i3 + 2];
        const k = this.att[i4 + 3] * dt;
        this.v[i3] += dx * k; this.v[i3 + 1] += dy * k; this.v[i3 + 2] += dz * k;
      }
      const dr = Math.exp(-this.drag[i] * dt);
      this.v[i3] *= dr; this.v[i3 + 1] = this.v[i3 + 1] * dr - this.grav[i] * dt; this.v[i3 + 2] *= dr;
      this.p[i3] += this.v[i3] * dt; this.p[i3 + 1] += this.v[i3 + 1] * dt; this.p[i3 + 2] += this.v[i3 + 2] * dt;
      if (this.p[i3 + 1] < 0.02 && this.grav[i] > 0) { this.p[i3 + 1] = 0.02; this.v[i3 + 1] *= -0.3; this.v[i3] *= 0.6; this.v[i3 + 2] *= 0.6; }
      const k = this.kind[i];
      if (k === 1) { this.sz[i] = this.s0[i] * (1 + t * 1.8); this.al[i] = Math.sin(Math.PI * Math.min(1, t * 1.2)) * 0.8; } // smoke: grows, fades in and out
      else if (k === 2) { this.sz[i] = this.s0[i] * (1 - t * 0.5); this.al[i] = (1 - t) * (0.6 + Math.random() * 0.4); } // ember: flickers
      else { this.sz[i] = this.s0[i] * (1 - t * 0.7); this.al[i] = t < 0.08 ? t / 0.08 : 1 - (t - 0.08) / 0.92; }
    }
    // (V85) send the GPU only the live particles (none when the pool is empty), not the whole pool every frame
    const g = this.geo, n = this.n;
    if (n) for (const a of this.attrs) { a.updateRange.count = n * a.itemSize; a.needsUpdate = true; }
    g.setDrawRange(0, n);
  }
  clear() { this.n = 0; this.geo.setDrawRange(0, 0); }
}
const ADD = new Pool(5000, THREE.AdditiveBlending, TEX.dot);
const DUST = new Pool(1600, THREE.NormalBlending, TEX.smoke);
// a particle of world size s at distance z covers s * scale / z pixels of the drawing buffer
function poolScale() { const k = renderer.getPixelRatio() * view.h / (2 * Math.tan(camera.fov * Math.PI / 360)); ADD.mat.uniforms.scale.value = k; DUST.mat.uniforms.scale.value = k; }
const colTmp = new THREE.Color();
const dirTmp = new V3();
// (V83) one vertex shader for the rim-lit glow materials (fx.js twice, events.js once)
const RIM_VS = 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';
function randDir(out) { const u = rnd(-1, 1), a = rnd(0, TAU), s = Math.sqrt(1 - u * u); return out.set(s * Math.cos(a), u, s * Math.sin(a)); }
function coneDir(out, dir, cone) {
  randDir(out);
  return out.multiplyScalar(Math.sin(cone)).add(tmpV2.copy(dir).normalize().multiplyScalar(1)).normalize();
}
// o: { at, n, speed:[a,b], dir, cone, spread, color (hex or [hex]), size:[a,b], life:[a,b], grav, drag, kind, attract:{x,y,z,k} }
function emit(pool, o) {
  const cols = Array.isArray(o.color) ? o.color : [o.color === undefined ? 0xffffff : o.color];
  const n = LITE ? Math.max(1, Math.round((o.n || 10) * 0.35)) : o.n || 10; // 최적화 모드: about a third of the particles
  for (let i = 0; i < n; i++) {
    const d = o.dir ? coneDir(dirTmp, o.dir, o.cone === undefined ? 0.5 : o.cone) : randDir(dirTmp);
    const sp = rnd(o.speed ? o.speed[0] : 1, o.speed ? o.speed[1] : 3);
    const sr = o.spread || 0;
    colTmp.set(pick(cols));
    pool.add(o.at.x + rnd(-sr, sr), o.at.y + rnd(-sr, sr), o.at.z + rnd(-sr, sr), d.x * sp, d.y * sp, d.z * sp, colTmp,
      rnd(o.size ? o.size[0] : 0.1, o.size ? o.size[1] : 0.25), rnd(o.life ? o.life[0] : 0.4, o.life ? o.life[1] : 0.8),
      o.grav || 0, o.drag === undefined ? 1.5 : o.drag, o.kind || 0, o.attract);
  }
}
const sparks = (at, color, n, power) => emit(ADD, { at, n: n || 26, speed: [3 * (power || 1), 9 * (power || 1)], color, size: [0.06, 0.16], life: [0.2, 0.5], drag: 4, grav: 4 });
const dust = (at, n, power) => emit(DUST, { at: new V3(at.x, 0.12, at.z), n: n || 14, speed: [1, 3.5 * (power || 1)], dir: new V3(0, 0.25, 0), cone: 1.45, color: [0x6e6a78, 0x8a8494, 0x55505e], size: [0.35, 0.8], life: [0.6, 1.3], drag: 3, grav: 0.2, kind: 1 });
const embers = (at, color, n) => emit(ADD, { at, n: n || 30, speed: [1, 4], dir: new V3(0, 1, 0), cone: 0.9, color, size: [0.06, 0.14], life: [0.6, 1.4], drag: 1.5, grav: -0.8, kind: 2, spread: 0.3 });

/* ---------- mesh effects: each one ages with game time and removes itself ---------- */
const FXL = [];
function addFx(obj, life, update, onEnd, noDispose) {
  scene.add(obj);
  const f = { obj, life: life / 1000, t: 0, update, onEnd, noDispose };
  FXL.push(f);
  return f;
}
function disposeObj(o) {
  o.traverse(x => {
    if (x.geometry && !x.geometry.userData.keep) x.geometry.dispose();
    if (x.material) { const ms = Array.isArray(x.material) ? x.material : [x.material]; for (const m of ms) if (!m.userData.keep) m.dispose(); }
  });
}
function updateFx(dt) {
  for (let i = FXL.length - 1; i >= 0; i--) {
    const f = FXL[i];
    f.t += dt;
    const p = Math.min(1, f.t / f.life);
    let keep = true;
    try { keep = f.update ? f.update(p, dt, f) !== false : true; } catch (err) { keep = false; console.error(err); }
    if (p >= 1 || !keep) { if (!f.noRemove) scene.remove(f.obj); if (f.onEnd) f.onEnd(); if (!f.noDispose) disposeObj(f.obj); FXL.splice(i, 1); }
  }
}
function clearFx() { for (const f of FXL.splice(0)) { scene.remove(f.obj); if (f.onEnd) f.onEnd(); if (!f.noDispose) disposeObj(f.obj); } ADD.clear(); DUST.clear(); clearImpacts(); }
const addMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity === undefined ? 1 : opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const SPH = new THREE.IcosahedronGeometry(1, 3); SPH.userData.keep = true;
const RING = new THREE.RingGeometry(0.86, 1, 64); RING.userData.keep = true;
const PLANE = new THREE.PlaneGeometry(1, 1); PLANE.userData.keep = true;

function glowSprite(color, size, opacity) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color, transparent: true, opacity: opacity === undefined ? 1 : opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(size, size, 1);
  return s;
}
// a glowing orb with a white-hot core; f.scale grows it, f.follow (a function) keeps it on a hand
function orb(at, color, r, life, follow) {
  const g = new THREE.Group(); g.position.copy(at);
  const core = new THREE.Mesh(SPH, addMat(0xffffff, 0.95)); g.add(core);
  const shell = new THREE.Mesh(SPH, addMat(color, 0.55)); g.add(shell);
  const halo = glowSprite(color, r * 5, 0.9); g.add(halo);
  const f = addFx(g, life, (p, dt, me) => {
    const k = me.scale, pul = 1 + Math.sin(me.t * 40) * 0.06;
    core.scale.setScalar(r * 0.55 * k * pul); shell.scale.setScalar(r * k * pul); halo.scale.set(r * 5 * k, r * 5 * k, 1);
    if (me.follow) g.position.copy(me.follow());
    const a = p > 0.85 ? (1 - p) / 0.15 : 1;
    core.material.opacity = 0.95 * a; shell.material.opacity = 0.55 * a; halo.material.opacity = 0.9 * a;
  });
  f.scale = 1; f.group = g; f.follow = follow || null;
  core.scale.setScalar(r * 0.55); shell.scale.setScalar(r);
  return f;
}
// let an effect fade out from now
function endFx(f) { if (f && f.t < f.life * 0.86) f.t = f.life * 0.86; }
// an expanding ring, flat on the floor or facing a direction
function ring(at, color, r0, r1, life, normal, width) {
  const m = new THREE.Mesh(RING, addMat(color, 0.9));
  m.position.copy(at);
  if (normal) m.lookAt(tmpV.copy(at).add(normal)); else m.rotation.x = -Math.PI / 2;
  addFx(m, life, p => { const e = EASE.out(p); const r = lerp(r0, r1, e); m.scale.set(r, r, r); m.material.opacity = (1 - p) * 0.9; });
  void width;
  return m;
}
function shock(at, color, r1, life) {
  const m = new THREE.Mesh(SPH, addMat(color, 0.5));
  m.position.copy(at);
  addFx(m, life, p => { const r = lerp(0.2, r1, EASE.out(p)); m.scale.setScalar(r); m.material.opacity = (1 - p) * 0.55; });
}
function lightPulse(at, color, power, life) {
  flashLight.position.copy(at); flashLight.color.set(color); flashLight.intensity = power;
  go(tween(life || 300, p => { flashLight.intensity = power * (1 - p); }, EASE.out));
}
// a crescent slash, drawn in quickly then fading
const CRESCENT = (() => {
  const s = new THREE.Shape(), N = 28, A = 1.25;
  for (let i = 0; i <= N; i++) { const a = -A + (i / N) * 2 * A; s[i ? 'lineTo' : 'moveTo'](Math.cos(a), Math.sin(a)); }
  for (let i = N; i >= 0; i--) { const a = -A + (i / N) * 2 * A, w = Math.cos(a / A * Math.PI / 2) * 0.16; s.lineTo(Math.cos(a) * (1 - w) - 0.02, Math.sin(a) * (1 - w)); }
  const g = new THREE.ShapeGeometry(s); g.userData.keep = true; return g;
})();
function slash(at, color, size, life, rot, face) {
  const g = new THREE.Group(); g.position.copy(at);
  if (face) g.lookAt(face); else g.lookAt(camera.position);
  const inner = new THREE.Group(); inner.rotation.z = rot === undefined ? rnd(0, TAU) : rot; g.add(inner);
  const a = new THREE.Mesh(CRESCENT, addMat(color, 1)); a.scale.setScalar(size); inner.add(a);
  const b = new THREE.Mesh(CRESCENT, addMat(0xffffff, 1)); b.scale.setScalar(size * 0.97); b.position.z = 0.01; inner.add(b);
  addFx(g, life, p => {
    const d = Math.min(1, p / 0.18);
    inner.scale.set(0.3 + 0.7 * EASE.out(d), 1, 1);
    const o = p < 0.18 ? 1 : 1 - (p - 0.18) / 0.82;
    a.material.opacity = o; b.material.opacity = o * 0.9;
    inner.rotation.z += 0.004;
  });
}
// beam: a glowing cylinder between two points
function beam(a, b, color, w, life) {
  const g = new THREE.Group();
  const len = a.distanceTo(b);
  const geo = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true); geo.rotateX(Math.PI / 2);
  const outer = new THREE.Mesh(geo, addMat(color, 0.6)), core = new THREE.Mesh(geo, addMat(0xffffff, 0.95));
  g.add(outer); g.add(core);
  g.position.copy(a).add(b).multiplyScalar(0.5); g.lookAt(b);
  outer.scale.set(w, w, len); core.scale.set(w * 0.4, w * 0.4, len);
  addFx(g, life, p => { const k = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8; outer.scale.set(w * k, w * k, len); core.scale.set(w * 0.4 * k, w * 0.4 * k, len); });
}
// lightning: a jagged tube that re-forms a few times
function bolt(a, b, color, life, thick) {
  const make = () => {
    const path = new THREE.CurvePath(); const n = 9; let prev = a.clone();
    for (let i = 1; i <= n; i++) {
      const t = i / n, pt = a.clone().lerp(b, t);
      if (i < n) pt.add(new V3(rnd(-0.28, 0.28), rnd(-0.28, 0.28), rnd(-0.28, 0.28)));
      path.add(new THREE.LineCurve3(prev, pt)); prev = pt;
    }
    return new THREE.TubeGeometry(path, 36, thick || 0.025, 4, false);
  };
  const g = new THREE.Group();
  const outer = new THREE.Mesh(make(), addMat(color, 0.85)), core = new THREE.Mesh(outer.geometry, addMat(0xffffff, 1));
  core.scale.setScalar(1); g.add(outer);
  const hl = glowSprite(color, 1.2, 0.8); hl.position.copy(b); g.add(hl);
  let next = 0.25;
  addFx(g, life, (p, dt, me) => {
    if (me.t > next * me.life) { next += 0.25; outer.geometry.dispose(); outer.geometry = make(); }
    outer.material.opacity = (1 - p) * (0.6 + Math.random() * 0.4);
    hl.material.opacity = (1 - p) * 0.8;
  });
  void core;
}
// 무하한: the attack meets a shell of nothing around the target
function barrier(D, from, color) {
  if (D.id === 'gojo' && typeof shieldUp === 'function') { shieldUp(D, from); return; } // 한길's 방패
  const at = D.chestPos();
  const m = new THREE.Mesh(SPH, new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color || 0x8fe3ff) }, a: { value: 1 } },
    vertexShader: RIM_VS,
    fragmentShader: 'uniform vec3 c; uniform float a; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - abs(dot(vN, vV)), 2.2); gl_FragColor = vec4(c * (0.4 + f), (0.08 + f) * a); }',
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  }));
  m.position.copy(at); m.scale.set(0.95, 1.25, 0.95);
  addFx(m, 650, p => { m.material.uniforms.a.value = 1 - p; const s = 1 + Math.sin(p * 30) * 0.03 * (1 - p); m.scale.set(0.95 * s, 1.25 * s, 0.95 * s); });
  const dir = from.clone().sub(at).normalize();
  const hit = at.clone().addScaledVector(dir, 0.95);
  ring(hit, color || 0x8fe3ff, 0.1, 0.9, 500, dir);
  ring(hit, 0xffffff, 0.05, 0.5, 350, dir);
  emit(ADD, { at: hit, n: 18, speed: [1, 4], dir, cone: 1.2, color: [0x8fe3ff, 0xffffff], size: [0.05, 0.12], life: [0.2, 0.45], drag: 5 });
}
// scorch marks stay on the floor for the rest of the fight
const decals = [];
function scorch(at, r, color) {
  const m = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: TEX.scorch, transparent: true, depthWrite: false, opacity: 0, color: color || 0xffffff }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = rnd(0, TAU); m.position.set(at.x, 0.012 + decals.length * 0.0005, at.z); m.scale.set(r * 2, r * 2, 1);
  scene.add(m); decals.push(m);
  go(tween(250, p => { m.material.opacity = p * 0.9; }));
  capDecals();
}
function capDecals() { if (decals.length > 14) { const o = decals.shift(); scene.remove(o); o.material.dispose(); } } // (V83) the oldest goes past 14
function clearDecals() { for (const d of decals.splice(0)) { scene.remove(d); d.material.dispose(); } }
// rubble thrown up from the floor
const ROCK = new THREE.TetrahedronGeometry(0.12, 0); ROCK.userData.keep = true;
const rockMat = toon(0x5f6578); rockMat.userData.keep = true;
function debris(at, n, power) {
  if (LITE) n = Math.ceil(n * 0.35);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(ROCK, rockMat); m.position.set(at.x + rnd(-0.4, 0.4), 0.1, at.z + rnd(-0.4, 0.4));
    const s = rnd(0.5, 1.6); m.scale.setScalar(s);
    const v = new V3(rnd(-1, 1), rnd(1.2, 2.2), rnd(-1, 1)).multiplyScalar((power || 1) * rnd(2, 4.5)), spin = new V3(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9));
    addFx(m, rnd(1400, 2200), (p, dt) => {
      v.y -= 14 * dt; m.position.addScaledVector(v, dt);
      if (m.position.y < 0.06 * s) { m.position.y = 0.06 * s; v.y *= -0.35; v.x *= 0.6; v.z *= 0.6; spin.multiplyScalar(0.6); }
      m.rotation.x += spin.x * dt; m.rotation.y += spin.y * dt;
      if (p > 0.8) m.scale.setScalar(s * (1 - p) / 0.2);
    });
  }
}
// glass-like shards for a domain breaking apart
function shards(center, color, n) {
  if (LITE) n = Math.ceil(n * 0.35);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(PLANE, addMat(pick([color, 0xffffff]), 0.8));
    const d = randDir(new V3()); d.y = Math.abs(d.y) * 0.8 + 0.1;
    m.position.copy(center).addScaledVector(d, rnd(2, 9)); m.scale.set(rnd(0.3, 1.2), rnd(0.3, 1.4), 1);
    m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3));
    const v = d.multiplyScalar(rnd(4, 12)), spin = rnd(-6, 6);
    addFx(m, rnd(900, 1500), (p, dt) => { v.y -= 6 * dt; m.position.addScaledVector(v, dt); m.rotation.x += spin * dt; m.rotation.y += spin * 0.7 * dt; m.material.opacity = 0.8 * (1 - p); });
  }
}
// after-images while dashing
function ghost(f, color, life) {
  if (!f.body || LITE) return; // (a whole copy of the body each time: not in 최적화 모드)
  const c = f.body.clone(true);
  const mat = new THREE.MeshBasicMaterial({ color: color || FXC(f.id), transparent: true, opacity: 0.26, blending: THREE.AdditiveBlending, depthWrite: false });
  const drop = [];
  c.traverse(x => { if ((x.isMesh && x.material && x.material.userData.outline) || x.isSprite || (x.isMesh && x.material && x.material.transparent)) drop.push(x); else if (x.isMesh) x.material = mat; });
  for (const x of drop) if (x.parent) x.parent.remove(x);
  f.body.updateMatrixWorld(true);
  c.matrixAutoUpdate = false; c.matrix.copy(f.body.matrixWorld);
  addFx(c, life || 200, p => { mat.opacity = 0.26 * (1 - p); }, () => mat.dispose(), true); // shares the body's geometry: never dispose it
}

/* ---------- the fine grain of a blow (V47): flares, streaks, swing arcs, dash trails, falling paper ---------- */
// a four-point glint, for the instant a blow lands
TEX.flare = canvasTex(128, 128, (g, w) => {
  g.translate(w / 2, w / 2);
  for (const a of [0, Math.PI / 2]) {
    g.save(); g.rotate(a);
    const r = g.createLinearGradient(-w / 2, 0, w / 2, 0);
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(0, -w * 0.05, w / 2, 0); g.quadraticCurveTo(0, w * 0.05, -w / 2, 0); g.fill();
    g.restore();
  }
  const c = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.2);
  c.addColorStop(0, 'rgba(255,255,255,1)'); c.addColorStop(0.4, 'rgba(255,255,255,.5)'); c.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = c; g.fillRect(-w / 2, -w / 2, w, w);
});
function flare(at, color, size, life) {
  if (REDUCE) return;
  const g = new THREE.Group(); g.position.copy(at);
  const mk = (c, k, rot) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.flare, color: c, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, rotation: rot })); sp.userData.k = k; g.add(sp); return sp; };
  const r0 = rnd(-0.3, 0.3), parts = [mk(color, 1, r0), mk(0xffffff, 0.55, r0 + Math.PI / 4)];
  addFx(g, life || 220, p => {
    const k = p < 0.25 ? EASE.out(p / 0.25) : 1 - (p - 0.25) / 0.75 * 0.55, o = p < 0.25 ? 1 : 1 - (p - 0.25) / 0.75;
    for (const sp of parts) { const z = size * sp.userData.k * (0.25 + 0.75 * k); sp.scale.set(z, z, 1); sp.material.opacity = o; sp.material.rotation += 0.012; }
  });
}
// short bright lines thrown out of a blow: each flies straight out, stretches, then thins away (dir leans them along the blow)
const _stM = new THREE.Matrix4();
function streaks(at, color, n, power, dir) {
  if (REDUCE) return;
  const g = new THREE.Group(); g.position.copy(at);
  const toCam = camera.position.clone().sub(at).normalize(), items = [];
  power = power || 1;
  for (let i = 0; i < n; i++) {
    const v = randDir(new V3());
    if (dir) v.addScaledVector(dir, 0.8);
    v.addScaledVector(toCam, -v.dot(toCam) * 0.75); // mostly across the picture, so each line reads long
    if (v.lengthSq() < 1e-4) v.set(1, 0, 0);
    v.normalize();
    const m = new THREE.Mesh(PLANE, addMat(i % 3 ? color : 0xffffff, 0));
    const y = new V3().crossVectors(toCam, v).normalize(), z = new V3().crossVectors(v, y);
    m.quaternion.setFromRotationMatrix(_stM.makeBasis(v, y, z));
    items.push({ m, v, len: rnd(0.3, 0.8) * power, far: rnd(0.5, 1.25) * power, w: rnd(0.02, 0.045), d: rnd(0, 0.12) });
    g.add(m);
  }
  addFx(g, 260 + power * 40, p => {
    for (const it of items) {
      const q = clamp((p - it.d) / (1 - it.d), 0, 1), e = EASE.out(q);
      it.m.position.copy(it.v).multiplyScalar(0.12 + e * it.far);
      it.m.scale.set(Math.max(0.01, it.len * (q < 0.25 ? q / 0.25 : 1 - (q - 0.25) / 0.75 * 0.7)), it.w * (1 - q * 0.8), 1);
      it.m.material.opacity = q <= 0 ? 0 : 1 - q * q;
    }
  });
}
// the arc a swing leaves in the air: one thin crescent, bulging the way the blow travels (seen on the screen), gone in a blink
function smear(at, dirv, color, size, life) {
  if (REDUCE) return;
  const a = tmpV.copy(at).project(camera), ax = a.x, ay = a.y;
  const b = tmpV.copy(at).addScaledVector(dirv, 0.5).project(camera);
  const rot = Math.atan2((b.y - ay) * view.h, (b.x - ax) * view.w) + rnd(-0.45, 0.45);
  const g = new THREE.Group(); g.position.copy(at); g.lookAt(camera.position);
  const inner = new THREE.Group(); inner.rotation.z = rot; g.add(inner);
  const m = new THREE.Mesh(CRESCENT, addMat(color, 0.7)); inner.add(m);
  const w = new THREE.Mesh(CRESCENT, addMat(0xffffff, 0.5)); w.position.z = 0.01; inner.add(w);
  const flip = Math.random() < 0.5 ? 1 : -1;
  addFx(g, life || 210, p => {
    const d = Math.min(1, p / 0.3), e = EASE.out(d);
    m.scale.set(size * (0.55 + 0.45 * e), size * flip * (0.35 + 0.65 * e), 1); w.scale.set(size * 0.93 * (0.55 + 0.45 * e), size * flip * 0.93 * (0.35 + 0.65 * e), 1);
    inner.rotation.z = rot + flip * (1 - e) * 0.7;
    const o = p < 0.3 ? 1 : 1 - (p - 0.3) / 0.7;
    m.material.opacity = 0.7 * o; w.material.opacity = 0.5 * o * o;
  });
}
// the line a dash leaves on the floor, in the fighter's colour
function dashTrail(a, b, color) {
  if (REDUCE) return;
  const len = Math.hypot(b.x - a.x, b.z - a.z); if (len < 0.5) return;
  const ang = Math.atan2(b.x - a.x, b.z - a.z);
  const m = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: TEX.glow, color, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.rotation.z = ang + Math.PI / 2; m.position.set((a.x + b.x) / 2, 0.035, (a.z + b.z) / 2);
  addFx(m, 420, p => { const k = Math.min(1, p / 0.2); m.scale.set(len * 1.5 * (0.4 + 0.6 * EASE.out(k)), 0.85 * (1 - p * 0.5), 1); m.material.opacity = 0.4 * (1 - p) * (1 - p); });
}
// paper talismans drifting down around a point (the end of a fight); plain paper: it doesn't glow
const paperMats = [0xe8c158, 0xf0e7d2, 0xc4291d].map(c => { const m = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, transparent: true }); m.userData.keep = true; return m; });
function paperFall(center, n, ms, r) {
  if (REDUCE) return;
  for (let i = 0; i < n; i++) {
    const mat = paperMats[i % 5 === 4 ? 2 : i % 2].clone(); mat.userData = {}; // its own copy: it fades by itself and is disposed with the mesh
    const m = new THREE.Mesh(PLANE, mat);
    const a = rnd(0, TAU), rr = rnd(0.3, r || 3.2), x = center.x + Math.cos(a) * rr, z = center.z + Math.sin(a) * rr;
    const top = rnd(2.4, 5.2), d0 = rnd(0, 0.5), sway = rnd(0.2, 0.55), ph = rnd(0, TAU), sp = new V3(rnd(-4, 4), rnd(-3, 3), rnd(-4, 4));
    m.scale.set(0.11, 0.25, 1); m.position.set(x, top, z); m.material.opacity = 0;
    addFx(m, ms || 5200, (p, dt) => {
      const q = clamp((p - d0) / (1 - d0), 0, 1);
      m.position.set(x + Math.sin(q * 9 + ph) * sway, Math.max(0.03, top * (1 - q * 1.05)), z + Math.cos(q * 7 + ph) * sway * 0.6);
      if (m.position.y > 0.04) { m.rotation.x += sp.x * dt; m.rotation.y += sp.y * dt; m.rotation.z += sp.z * dt; } else m.rotation.set(-Math.PI / 2, 0, m.rotation.z);
      m.material.opacity = q <= 0 ? 0 : Math.min(1, q * 8) * (p > 0.9 ? (1 - p) / 0.1 : 1);
    });
  }
}

/* ---------- screen layer (DOM) ---------- */
const numsEl = $('nums');
function screenOf(p) {
  const v = tmpV.copy(p).project(camera);
  return { x: (v.x + 1) / 2 * view.w, y: (1 - v.y) / 2 * view.h + 0, behind: v.z > 1 };
}
// camera.setViewOffset shifts the picture; project() already includes it, so screen positions line up
// (V79) no kanji or kana anywhere but the title screen: whatever still carries some shows the Korean only
const HAN_T = /[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff\uf900-\ufaff]/, HAN_G = /[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff\uf900-\ufaff]+\s*/g;
const noHan = s => (typeof s === 'string' && HAN_T.test(s) ? s.replace(HAN_G, '').trim() : s);
function num(p, text, cls, dy) {
  text = noHan(text);
  const s = screenOf(p);
  if (s.behind) return;
  const d = document.createElement('span');
  d.className = 'num ' + (cls || '');
  d.textContent = text;
  d.style.setProperty('--r', rnd(-6, 6).toFixed(1) + 'deg');
  d.style.left = clamp(s.x + rnd(-14, 14), 30, view.w - 30) + 'px';
  d.style.top = clamp(s.y + (dy || 0), 70, view.h - 120) + 'px';
  numsEl.appendChild(d);
  setTimeout(() => d.remove(), 1700 / Math.max(0.3, clock.speed));
}
const liveTags = [];
function tag(f, text, color, dy) {
  if (!f) return;
  text = noHan(text);
  const s = screenOf(f.headPos().add(new V3(0, 0.35, 0)));
  if (s.behind) return;
  const d = document.createElement('span');
  d.className = 'num tag'; d.textContent = text; d.style.setProperty('--tc', color || '#fff');
  numsEl.appendChild(d);
  // (V77) a tag never lands on another one still showing: it steps up (or down, at the top) until it is clear
  for (let i = liveTags.length - 1; i >= 0; i--) if (!liveTags[i].el.isConnected) liveTags.splice(i, 1);
  const w = d.offsetWidth || 120, h = (d.offsetHeight || 24) + 4, x = clamp(s.x, Math.min(60, w / 2 + 6), view.w - Math.min(60, w / 2 + 6));
  let y = clamp(s.y - (dy || 0), 80, view.h - 140), dir = -1;
  for (let k = 0; k < 10; k++) {
    const hit = liveTags.find(t => Math.abs(t.x - x) < (t.w + w) / 2 + 4 && Math.abs(t.y - y) < h);
    if (!hit) break;
    y = hit.y + dir * h;
    if (y < 80) { dir = 1; y = Math.max(...liveTags.map(t => (Math.abs(t.x - x) < (t.w + w) / 2 + 4 ? t.y : 0))) + h; }
  }
  y = clamp(y, 80, view.h - 120);
  d.style.left = x + 'px'; d.style.top = y + 'px';
  liveTags.push({ el: d, x, y, w });
  setTimeout(() => d.remove(), 1900 / Math.max(0.3, clock.speed));
}
const calloutEl = $('callout');
function callout(kanji, kr, color, small) {
  const big = !kanji || HAN_T.test(kanji) ? kr : kanji, ck = calloutEl.querySelector('.ck'), ckr = calloutEl.querySelector('.ckr');
  ck.textContent = big; ck.style.setProperty('--n', Math.max(2, [...String(big)].length));
  ckr.textContent = big === kr ? '' : kr; ckr.hidden = !ckr.textContent;
  calloutEl.style.setProperty('--cc', color || '#fff');
  calloutEl.classList.toggle('small', !!small);
  calloutEl.classList.remove('on'); void calloutEl.offsetWidth; calloutEl.classList.add('on');
}
const cutEl = $('cutin');
// the portrait band: the fighter's illustration slides across with the technique's name
async function cutin(id, kanji, kr, colorId, right) {
  const pic = cutEl.querySelector('.cimg');
  pic.dataset.c = id;
  const big = !kanji || HAN_T.test(kanji) ? kr : kanji, cj = cutEl.querySelector('.cj');
  const who = id === 'jaegyuJ' ? DUO_NAME.j : id === 'maho' ? SH_NAME.mahoraga.kr : id === 'jaegyu' ? DUO_NAME.g : names[id] || (FX[id] && FX[id].name) || '';
  cj.textContent = big; cj.style.setProperty('--n', Math.max(3, [...String(big)].length));
  cutEl.querySelector('.ckr').textContent = big === kr ? who : kr;
  cutEl.style.setProperty('--cc', CSSC[colorId || id] || '#fff');
  cutEl.classList.toggle('r', right === undefined ? teamOfFighter(id) === 1 : !!right);
  cutEl.hidden = false;
  for (const el of cutEl.querySelectorAll('.band, .cimg, .ctext')) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
  snd('cut');
  try { await wait(1150); } finally { cutEl.hidden = true; }
}
const flashEl = $('flash');
const SET = { flash: true };
// (V77) the 번쩍임 switch is gone: flashes are always on (reduced motion still softens them)
function screenFlash(kind) { if ((REDUCE || !SET.flash) && kind !== 'v') return; flashEl.className = ''; void flashEl.offsetWidth; flashEl.className = (SET.flash ? '' : 'soft ') + kind; }
const linesEl = $('lines');
function speedLines() { if (REDUCE) return; linesEl.classList.remove('on'); void linesEl.offsetWidth; linesEl.classList.add('on'); }
function letterbox(on) { $('lbTop').classList.toggle('on', on); $('lbBot').classList.toggle('on', on); }
// ink over the whole picture, then drawn off at a slant: the cut between the menus and a fight
function inkWipe() { const w = $('wipe'); if (!w || REDUCE) return; w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); }
// (V64) the one-shot overlays drop their class once they have played, so nothing that changes their animation afterwards can
// freeze or replay them: switching 최적화 모드 on at home took the wipe's animation away and left its ink over the whole screen
// (after 나가기), and the last move name or the speed lines could flash up again on the menu
function endOneShots() { for (const el of [calloutEl, linesEl, $('wipe')]) if (el) el.classList.remove('on'); }
for (const el of [calloutEl, linesEl, $('wipe')]) if (el) el.addEventListener('animationend', e => { if (e.target === el && !e.pseudoElement) el.classList.remove('on'); });

/* ---------- the special grades' extra layer: trenches, lenses, swirls, pillars, levitating rubble ---------- */
// a glowing strip carved along the floor, leaving a dark scar
function groundCut(from, to, color, width, life) {
  const a = new V3(from.x, 0, from.z), b = new V3(to.x, 0, to.z), len = a.distanceTo(b);
  if (len < 0.05) return;
  const mid = a.clone().add(b).multiplyScalar(0.5), ang = Math.atan2(b.x - a.x, b.z - a.z);
  const glow = new THREE.Mesh(PLANE, addMat(color, 1));
  glow.rotation.x = -Math.PI / 2; glow.rotation.z = ang + Math.PI / 2; glow.position.set(mid.x, 0.03, mid.z);
  addFx(glow, life || 900, p => { const k = Math.min(1, p / 0.15); glow.scale.set(len * EASE.out(k), width * (1 - p * 0.6), 1); glow.material.opacity = 1 - p; });
  const scar = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ color: 0x050307, transparent: true, opacity: 0, depthWrite: false }));
  scar.rotation.x = -Math.PI / 2; scar.rotation.z = ang + Math.PI / 2; scar.position.set(mid.x, 0.016 + decals.length * 0.0005, mid.z); scar.scale.set(len, width * 0.45, 1);
  scene.add(scar); decals.push(scar);
  go(tween(300, p => { scar.material.opacity = p * 0.8; }));
  capDecals();
  for (let i = 0; i < 6; i++) dust(a.clone().lerp(b, i / 5), 3, 0.8);
}
// a sphere of bent space: dark inside, a bright rim (「창」's pull)
function lens(at, color, r0, r1, life) {
  const m = new THREE.Mesh(SPH, new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color(color) }, a: { value: 0 } },
    vertexShader: RIM_VS,
    fragmentShader: 'uniform vec3 c; uniform float a; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - abs(dot(vN, vV)), 2.); vec3 col = mix(vec3(0.), c * 1.6, f); gl_FragColor = vec4(col, (0.75 + f * 0.25) * a); }',
    transparent: true, depthWrite: false
  }));
  m.position.copy(at);
  return addFx(m, life, p => { const e = p < 0.8 ? EASE.out(p / 0.8) : 1 - EASE.in2((p - 0.8) / 0.2); m.scale.setScalar(Math.max(0.01, lerp(r0, r1, e))); m.material.uniforms.a.value = Math.min(1, p * 6) * (p > 0.85 ? (1 - p) / 0.15 : 1); m.rotation.y += 0.05; });
}
// particles on a ring that spin inward to a point
function swirl(at, colors, n, r, life, up) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU), rr = r * rnd(0.6, 1.1), y = rnd(-r * 0.4, r * 0.4) * (up === undefined ? 1 : up);
    const p = new V3(at.x + Math.cos(a) * rr, at.y + y, at.z + Math.sin(a) * rr);
    const sp = rnd(3, 6), tx = -Math.sin(a) * sp, tz = Math.cos(a) * sp;
    colTmp.set(pick(colors));
    ADD.add(p.x, p.y, p.z, tx, 0, tz, colTmp, rnd(0.06, 0.16), rnd(life * 0.6, life), 0, 0.6, 0, { x: at.x, y: at.y, z: at.z, k: 9 });
  }
}
// a column of light standing on the floor
function pillar(at, color, h, w, life) {
  const g = new THREE.Group(); g.position.set(at.x, 0, at.z);
  const geo = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true); geo.translate(0, 0.5, 0);
  const outer = new THREE.Mesh(geo, addMat(color, 0.5)), core = new THREE.Mesh(geo, addMat(0xffffff, 0.8));
  g.add(outer, core);
  addFx(g, life, p => {
    const k = p < 0.15 ? EASE.out(p / 0.15) : 1 - EASE.in2((p - 0.15) / 0.85);
    outer.scale.set(w * k, h * Math.min(1, p * 5), w * k); core.scale.set(w * 0.35 * k, h * Math.min(1, p * 5), w * 0.35 * k);
    outer.material.opacity = 0.5 * k; core.material.opacity = 0.8 * k;
  });
}
// rubble lifting off the floor around a point, hanging, then dropping
function liftRocks(at, n, r, life) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(ROCK, rockMat), a = rnd(0, TAU), rr = rnd(0.6, r);
    const s = rnd(0.6, 1.8); m.scale.setScalar(s);
    const x = at.x + Math.cos(a) * rr, z = at.z + Math.sin(a) * rr, top = rnd(0.6, 2.4), spin = new V3(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3));
    m.position.set(x, 0.05, z);
    addFx(m, life || 1600, (p, dt) => {
      const up = p < 0.7 ? EASE.out(p / 0.7) : 1 - EASE.in2((p - 0.7) / 0.3);
      m.position.y = 0.05 + top * up + Math.sin(p * 20 + i) * 0.03;
      m.rotation.x += spin.x * dt; m.rotation.y += spin.y * dt;
    });
  }
}
// rubble torn from the floor and pulled into a point
function pullRocks(at, n, r, life) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(ROCK, rockMat), a = rnd(0, TAU), rr = rnd(1, r);
    const s = rnd(0.6, 1.6); m.scale.setScalar(s);
    const from = new V3(at.x + Math.cos(a) * rr, 0.05, at.z + Math.sin(a) * rr), d0 = rnd(0, 0.35);
    m.position.copy(from);
    addFx(m, life || 900, (p, dt) => {
      const q = clamp((p - d0) / (1 - d0), 0, 1), e = EASE.in2(q);
      m.position.lerpVectors(from, at, e);
      m.position.y += Math.sin(q * Math.PI) * 0.5;
      m.rotation.x += 8 * dt; m.rotation.z += 6 * dt;
      m.scale.setScalar(s * (1 - e * 0.8));
    });
  }
}
