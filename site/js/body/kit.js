'use strict';
/* ---------- bodies: jointed figures built from simple solids, cel-shaded with an ink outline ---------- */
const OUT = new THREE.MeshBasicMaterial({ color: 0x05060a, side: THREE.BackSide });
OUT.userData.keep = true; OUT.userData.outline = true;
// (V63) every ink outline on the bodies is listed here: 최적화 모드 switches them all off (setInk; bodies made later start that way)
const INK = [OUT];
OUT.visible = !LITE;
function setInk(on) { for (const m of INK) m.visible = on; }
// each body gets its own outline material (so a body can fade out whole); part() and lock() use the current one
let OUTM = OUT;
const outlineMat = () => { const m = new THREE.MeshBasicMaterial({ color: 0x05060a, side: THREE.BackSide }); m.userData.keep = true; m.userData.outline = true; m.visible = !LITE; INK.push(m); return m; };
const shellCache = new Map();
function shellGeo(geo, t) {
  const k = geo.uuid + ':' + t;
  let g = shellCache.get(k);
  if (!g) {
    g = geo.clone();
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
    g.userData.keep = true;
    shellCache.set(k, g);
  }
  return g;
}
function part(geo, mat, parent, x, y, z, o, s) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x || 0, y || 0, z || 0);
  if (s) m.scale.set(s[0], s[1], s[2]);
  parent.add(m);
  geo.userData.keep = true;
  if (o !== 0) m.add(new THREE.Mesh(shellGeo(geo, o === undefined ? 0.011 : o), OUTM));
  return m;
}
/* Baking: every static mesh under a moving joint is merged into one mesh per material, so a body costs a few dozen
   draw calls instead of a few hundred. Anything flagged userData.sep (props, decals, glass) stays as it is. */
const _inv = new THREE.Matrix4(), _nm = new THREE.Matrix3(), _bv = new V3();
function mergeParts(parts) {
  let nv = 0, ni = 0;
  for (const p of parts) { nv += p.geo.attributes.position.count; ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = nv > 65000 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const p of parts) {
    const g = p.geo, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, I = g.index;
    _nm.getNormalMatrix(p.m);
    for (let i = 0; i < P.count; i++) {
      _bv.fromBufferAttribute(P, i).applyMatrix4(p.m); pos[(vo + i) * 3] = _bv.x; pos[(vo + i) * 3 + 1] = _bv.y; pos[(vo + i) * 3 + 2] = _bv.z;
      if (N) { _bv.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize(); nor[(vo + i) * 3] = _bv.x; nor[(vo + i) * 3 + 1] = _bv.y; nor[(vo + i) * 3 + 2] = _bv.z; }
      if (U) { uv[(vo + i) * 2] = U.getX(i); uv[(vo + i) * 2 + 1] = U.getY(i); }
    }
    if (I) for (let i = 0; i < I.count; i++) idx[io + i] = I.getX(i) + vo;
    else for (let i = 0; i < P.count; i++) idx[io + i] = i + vo;
    vo += P.count; io += I ? I.count : P.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere(); g.userData.keep = true;
  return g;
}
function bakeUnit(unit, stops) {
  unit.updateMatrixWorld(true);
  _inv.copy(unit.matrixWorld).invert();
  const groups = new Map(), gone = [];
  const walk = o => {
    for (const c of o.children) {
      if (stops.has(c) || c.userData.sep) continue;
      if (c.isMesh && c.material && !c.material.transparent && !Array.isArray(c.material)) {
        let gr = groups.get(c.material);
        if (!gr) { gr = []; groups.set(c.material, gr); }
        gr.push({ geo: c.geometry, m: new THREE.Matrix4().multiplyMatrices(_inv, c.matrixWorld) });
        gone.push(c);
      }
      walk(c);
    }
  };
  walk(unit);
  for (const c of gone) if (c.parent) c.parent.remove(c);
  for (const [mat, parts] of groups) {
    const m = new THREE.Mesh(mergeParts(parts), mat);
    m.userData.baked = true; unit.add(m);
  }
}
const limb = (r0, r1, len, seg) => { const g = new THREE.CylinderGeometry(r0, r1, len, seg || 9); g.translate(0, -len / 2, 0); return g; };

const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'lSh', 'lEl', 'lHa', 'rSh', 'rEl', 'rHa', 'lHip', 'lKn', 'lAn', 'rHip', 'rKn', 'rAn'];
function fullPose(p) { const o = {}; for (const j of JOINTS) o[j] = p && p[j] ? p[j].slice() : [0, 0, 0]; return o; }
function mirror(p) {
  const o = {};
  for (const j of Object.keys(p)) {
    const v = p[j];
    const m = j === 'lHip' ? 'rHip' : j === 'rHip' ? 'lHip' : j[0] === 'l' ? 'r' + j.slice(1) : j[0] === 'r' ? 'l' + j.slice(1) : j;
    o[m] = [v[0], -v[1], -v[2]];
  }
  return o;
}

/* Poses. Model faces +Z. Arms and legs: x < 0 swings forward. Elbows bend with x < 0, knees with x > 0.
   Spine, chest, head: x > 0 leans forward; y turns. Shoulders: z > 0 lifts the left arm out, z < 0 the right. */
/* ---------- smooth solids (lathed, so the cel shading stays clean) ---------- */
// a rounded, tapered limb hanging from its joint: radius r0 at the joint, r1 at the far end, len between the two
const CAPS = new Map();
function capsule(r0, r1, len, seg) {
  const key = r0.toFixed(4) + ',' + r1.toFixed(4) + ',' + len.toFixed(4) + ',' + (seg || 16);
  let g = CAPS.get(key);
  if (g) return g;
  const pts = [], n = 5;
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, r1 * Math.cos(a)), -len + r1 * Math.sin(a))); }
  for (let i = 1; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, r0 * Math.cos(a)), r0 * Math.sin(a))); }
  g = new THREE.LatheGeometry(pts, seg || 16);
  g.userData.keep = true; CAPS.set(key, g);
  return g;
}
// a solid of revolution from [radius, y] pairs, bottom to top (open ends unless the radius goes to 0)
function lathe(profile, seg, phiStart, phiLength) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(1e-4, r), y)), seg || 20, phiStart || 0, phiLength || TAU);
  g.userData.keep = true;
  return g;
}
// an ellipsoid at its real size (so the ink outline keeps the same thickness everywhere)
const ELL = new Map();
function ell(rx, ry, rz, hi) {
  const key = rx.toFixed(4) + ',' + ry.toFixed(4) + ',' + rz.toFixed(4) + (hi ? 'h' : '');
  let g = ELL.get(key);
  if (!g) {
    g = new THREE.SphereGeometry(1, hi ? 28 : 18, hi ? 20 : 12);
    const P = g.attributes.position, N = g.attributes.normal, n = new V3();
    for (let i = 0; i < P.count; i++) {
      P.setXYZ(i, P.getX(i) * rx, P.getY(i) * ry, P.getZ(i) * rz);
      n.set(N.getX(i) / rx, N.getY(i) / ry, N.getZ(i) / rz).normalize(); N.setXYZ(i, n.x, n.y, n.z);
    }
    g.computeBoundingSphere(); g.userData.keep = true; ELL.set(key, g);
  }
  return g;
}
