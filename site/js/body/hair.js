'use strict';
/* ---------- hair: tapered locks around a cap ---------- */
const LOCK = (() => { const g = new THREE.ConeGeometry(1, 1, 8, 1); g.translate(0, 0.5, 0); g.userData.keep = true; return g; })();
const UPV = new V3(0, 1, 0);
const FRINGE_MIN = 0.05; // fringe tips stop at the brow line so the portrait's eyes stay clear
function lock(parent, mat, base, dir, len, w, roll, fringe) {
  const d = dir.clone().normalize();
  if (fringe && base.y + d.y * len < FRINGE_MIN && d.y < 0) len = Math.max(0.035, (base.y - FRINGE_MIN) / -d.y);
  const m = new THREE.Mesh(LOCK, mat);
  m.position.copy(base);
  m.quaternion.setFromUnitVectors(UPV, d);
  if (roll) m.rotateY(roll);
  m.scale.set(w, len, w * 0.45);
  parent.add(m);
  m.add(new THREE.Mesh(shellGeo(LOCK, 0.11), OUTM));
  return m;
}
const V = (x, y, z) => new V3(x, y, z);
// [x, y, z, dx, dy, dz, length, width] for each lock
// bangs: a curved curtain over the forehead whose lower edge is cut into points
// o: { phi (half width, rad), top, bot (y of the longest tips), teeth, notch (0..1: how high the gaps between tips sit),
//      sweep (tips lean sideways), lens (per-tip length), r (distance off the skull) }
function fringeGeo(R, o) {
  const n = o.teeth * 2, rows = [[0, 1.1], [0.55, (o.r || 1.075) + 0.01], [1, o.r || 1.075]], pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, tip = i % 2 === 1, k = Math.floor(i / 2);
    const len = tip ? (o.lens ? o.lens[k % o.lens.length] : 1) : (o.notch === undefined ? 0.45 : o.notch);
    const ph = -o.phi + 2 * o.phi * u + (tip ? (o.sweep || 0) : 0);
    for (const [f, rr] of rows) {
      const yb = o.top - (o.top - o.bot) * len;
      const y = lerp(o.top, yb, f);
      const rad = Math.sqrt(Math.max(1e-4, (R * rr) * (R * rr) - y * y * 0.6));
      pos.push(Math.sin(ph) * rad * 0.95, y, Math.cos(ph) * rad);
    }
  }
  for (let i = 0; i < n; i++) for (let r = 0; r < 2; r++) {
    const a = i * 3 + r, b = (i + 1) * 3 + r;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.userData.keep = true;
  return g;
}
const FRINGE = {
  gojo: { phi: 1.15, top: 0.13, bot: 0.03, teeth: 7, notch: 0.38, sweep: 0.1, lens: [0.8, 1, 0.92, 1, 0.85, 0.95, 0.75] },
  messy: { phi: 1.1, top: 0.125, bot: 0.034, teeth: 7, notch: 0.4, sweep: -0.06, lens: [0.75, 0.95, 0.85, 1, 0.9, 0.8, 0.7] },
  spiky: { phi: 1.1, top: 0.125, bot: 0.036, teeth: 6, notch: 0.32, sweep: 0.05, lens: [0.8, 1, 0.9, 1, 0.85, 0.75] },
  spikyMessy: { phi: 1.15, top: 0.13, bot: 0.03, teeth: 8, notch: 0.36, sweep: 0.04, lens: [0.7, 0.95, 0.8, 1, 0.92, 1, 0.8, 0.7] },
  neat: { phi: 1.05, top: 0.125, bot: 0.04, teeth: 5, notch: 0.5, sweep: 0.16, lens: [1, 0.9, 0.8, 0.65, 0.5] },
  crop: { phi: 1.15, top: 0.12, bot: 0.044, teeth: 9, notch: 0.7, sweep: 0, lens: [0.95, 1, 1, 1, 1, 1, 1, 1, 0.95] },
  bob: { phi: 0.95, top: 0.12, bot: 0.038, teeth: 10, notch: 0.65, sweep: 0, lens: [0.9, 1, 1, 0.95, 1, 1, 0.95, 1, 0.9] }
};
const HAIR = {
  gojo: {
    fringe: [[0, 0.118, 0.13, 0.12, -1, 0.5, 0.15, 0.06], [0.07, 0.11, 0.122, 0.42, -1, 0.42, 0.15, 0.054], [-0.07, 0.11, 0.122, -0.2, -1, 0.5, 0.15, 0.054], [0.125, 0.075, 0.088, 0.6, -1, 0.15, 0.16, 0.05],
      [-0.125, 0.075, 0.088, -0.55, -1, 0.15, 0.16, 0.05], [0.035, 0.125, 0.12, 0.3, -1, 0.6, 0.13, 0.05], [-0.035, 0.125, 0.12, -0.05, -1, 0.65, 0.13, 0.05]],
    tufts: [[0.02, 0.18, 0.03, 0.35, 1, 0.75, 0.11, 0.075], [-0.07, 0.17, 0.0, -0.6, 1, 0.3, 0.11, 0.072], [0.08, 0.16, -0.04, 0.8, 0.85, -0.2, 0.11, 0.07], [0, 0.15, -0.11, 0.1, 0.5, -1, 0.12, 0.075],
      [0.13, 0.07, -0.07, 0.85, -0.3, -0.5, 0.13, 0.065], [-0.13, 0.07, -0.07, -0.85, -0.3, -0.5, 0.13, 0.065], [0, 0.03, -0.16, 0, -0.65, -0.8, 0.13, 0.07],
      [0.06, 0.19, -0.05, 0.5, 1, -0.2, 0.1, 0.06], [-0.04, 0.19, 0.05, -0.3, 1, 0.6, 0.1, 0.06], [0.15, 0.12, 0.02, 1, 0.4, 0.3, 0.09, 0.055], [-0.15, 0.12, 0.02, -1, 0.4, 0.3, 0.09, 0.055]] },
  messy: {
    fringe: [[0, 0.11, 0.135, -0.05, -1, 0.42, 0.155, 0.055], [0.065, 0.105, 0.125, 0.3, -1, 0.4, 0.15, 0.05], [-0.065, 0.105, 0.125, -0.35, -1, 0.42, 0.15, 0.05], [0.12, 0.07, 0.09, 0.55, -1, 0.15, 0.15, 0.046],
      [-0.12, 0.07, 0.09, -0.55, -1, 0.15, 0.15, 0.046], [0.03, 0.12, 0.12, 0.15, -1, 0.55, 0.12, 0.047], [-0.035, 0.12, 0.12, -0.2, -1, 0.6, 0.12, 0.047]],
    tufts: [[0.02, 0.17, 0.03, 0.2, 1, 0.85, 0.09, 0.068], [-0.06, 0.16, 0, -0.55, 1, 0.35, 0.09, 0.065], [0.07, 0.15, -0.04, 0.7, 0.8, -0.2, 0.09, 0.065], [0, 0.13, -0.12, 0.05, 0.3, -1, 0.1, 0.068],
      [0.12, 0.06, -0.08, 0.8, -0.2, -0.5, 0.1, 0.06], [-0.12, 0.06, -0.08, -0.8, -0.2, -0.5, 0.1, 0.06], [0, 0.03, -0.16, 0, -0.6, -0.8, 0.1, 0.065]] },
  spiky: {
    fringe: [[0, 0.11, 0.13, 0.1, -1, 0.55, 0.13, 0.052], [0.06, 0.105, 0.125, 0.35, -1, 0.5, 0.12, 0.047], [-0.06, 0.105, 0.125, -0.35, -1, 0.5, 0.12, 0.047], [0.115, 0.07, 0.09, 0.7, -1, 0.25, 0.12, 0.044], [-0.115, 0.07, 0.09, -0.7, -1, 0.25, 0.12, 0.044], [0.03, 0.12, 0.12, 0.2, -1, 0.7, 0.1, 0.042]],
    tufts: [[0.02, 0.175, 0.03, 0.3, 1, 0.8, 0.11, 0.068], [-0.07, 0.165, 0, -0.7, 1, 0.4, 0.11, 0.065], [0.08, 0.155, -0.04, 0.8, 0.9, -0.1, 0.11, 0.065], [0, 0.15, -0.1, 0.05, 0.7, -1, 0.12, 0.068],
      [0.12, 0.08, -0.08, 0.9, 0.1, -0.5, 0.12, 0.06], [-0.12, 0.08, -0.08, -0.9, 0.1, -0.5, 0.12, 0.06], [0, 0.05, -0.16, 0, -0.5, -0.9, 0.12, 0.065], [0.06, 0.18, -0.06, 0.4, 1, -0.3, 0.1, 0.058]] },
  spikyMessy: {
    fringe: [[0, 0.115, 0.13, 0.05, -1, 0.5, 0.14, 0.052], [0.065, 0.105, 0.125, 0.4, -1, 0.45, 0.13, 0.048], [-0.065, 0.105, 0.125, -0.4, -1, 0.45, 0.13, 0.048], [0.12, 0.07, 0.09, 0.7, -1, 0.2, 0.13, 0.046], [-0.12, 0.07, 0.09, -0.7, -1, 0.2, 0.13, 0.046]],
    tufts: [[0.02, 0.18, 0.02, 0.2, 1, 0.5, 0.13, 0.064], [-0.07, 0.17, 0, -0.6, 1, 0.2, 0.13, 0.06], [0.08, 0.16, -0.04, 0.7, 1, -0.2, 0.13, 0.06], [0, 0.16, -0.1, 0, 0.9, -0.8, 0.13, 0.064], [-0.05, 0.18, -0.05, -0.3, 1, -0.4, 0.13, 0.058],
      [0.12, 0.09, -0.08, 0.9, 0.3, -0.5, 0.13, 0.058], [-0.12, 0.09, -0.08, -0.9, 0.3, -0.5, 0.13, 0.058], [0, 0.05, -0.16, 0, -0.4, -0.9, 0.12, 0.064], [0.09, 0.13, 0.06, 0.8, 0.8, 0.4, 0.11, 0.052], [-0.09, 0.14, 0.06, -0.8, 0.8, 0.4, 0.1, 0.05]] },
  neat: {
    fringe: [[0.02, 0.115, 0.13, 0.55, -1, 0.35, 0.15, 0.062], [0.08, 0.1, 0.115, 0.8, -1, 0.2, 0.13, 0.052], [-0.05, 0.12, 0.12, 0.6, -0.9, 0.4, 0.15, 0.057], [-0.12, 0.07, 0.09, -0.6, -1, 0.1, 0.11, 0.046], [0.12, 0.07, 0.09, 0.6, -1, 0.05, 0.11, 0.046]],
    tufts: [[0, 0.165, 0.02, 0.4, 1, 0.5, 0.07, 0.062], [-0.06, 0.15, -0.04, -0.6, 0.8, -0.2, 0.08, 0.062], [0, 0.12, -0.13, 0, 0.2, -1, 0.09, 0.066], [0.12, 0.06, -0.08, 0.8, -0.3, -0.5, 0.08, 0.057], [-0.12, 0.06, -0.08, -0.8, -0.3, -0.5, 0.08, 0.057]] },
  crop: {
    fringe: [[0, 0.11, 0.13, 0, -1, 0.3, 0.1, 0.075], [0.07, 0.105, 0.12, 0.2, -1, 0.3, 0.09, 0.065], [-0.07, 0.105, 0.12, -0.2, -1, 0.3, 0.09, 0.065], [0.035, 0.11, 0.128, 0.1, -1, 0.3, 0.1, 0.06], [-0.035, 0.11, 0.128, -0.1, -1, 0.3, 0.1, 0.06]],
    tufts: [[0, 0.165, 0, 0.1, 1, 0.2, 0.05, 0.072], [0.07, 0.15, -0.05, 0.6, 0.8, -0.3, 0.05, 0.068], [-0.07, 0.15, -0.05, -0.6, 0.8, -0.3, 0.05, 0.068]] },
  buzz: { fringe: [], tufts: [] }
};
const HAND = {
  palm: (() => { const g = new THREE.BoxGeometry(0.072, 0.075, 0.03, 3, 3, 2); const P = g.attributes.position, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = 1 - 0.18 * Math.pow(Math.abs(v.y) / 0.0375, 2); P.setXYZ(i, v.x * k, v.y, v.z * (1 - 0.3 * Math.pow(Math.abs(v.x) / 0.036, 2))); } g.computeVertexNormals(); g.translate(0, -0.037, 0); g.userData.keep = true; return g; })(),
  fing: (() => { const g = new THREE.BoxGeometry(0.068, 0.06, 0.026, 3, 3, 2); const P = g.attributes.position, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const t2 = (v.y + 0.03) / 0.06; P.setXYZ(i, v.x * (1 - 0.25 * (1 - t2) * Math.abs(v.x) / 0.034), v.y - (1 - t2) * 0.004 * (1 - Math.abs(v.x) / 0.034), v.z * (1 - 0.35 * Math.pow(Math.abs(v.x) / 0.034, 2))); } g.computeVertexNormals(); g.translate(0, -0.03, 0); g.userData.keep = true; return g; })(),
  thumb: capsule(0.0125, 0.011, 0.034, 10),
  nail: (() => { const g = new THREE.SphereGeometry(1, 8, 6); g.scale(0.036, 0.008, 0.016); g.userData.keep = true; return g; })()
};
// a little panda face for 조바오's sleeves (drawn here, not a logo)
const PANDA_BADGE = canvasTex(128, 128, (g, w) => {
  g.clearRect(0, 0, w, w);
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(64, 68, 40, 0, TAU); g.fill();
  g.fillStyle = '#16161a'; for (const x of [34, 94]) { g.beginPath(); g.arc(x, 34, 16, 0, TAU); g.fill(); }
  for (const x of [48, 80]) { g.save(); g.translate(x, 64); g.rotate(x < 64 ? -0.5 : 0.5); g.beginPath(); g.ellipse(0, 0, 10, 14, 0, 0, TAU); g.fill(); g.restore(); }
  g.fillStyle = '#ffffff'; for (const x of [50, 78]) { g.beginPath(); g.arc(x, 62, 3.5, 0, TAU); g.fill(); }
  g.fillStyle = '#16161a'; g.beginPath(); g.ellipse(64, 80, 6, 4.5, 0, 0, TAU); g.fill();
  g.strokeStyle = '#16161a'; g.lineWidth = 3; g.beginPath(); g.arc(58, 86, 6, 0.2, 2.6); g.stroke(); g.beginPath(); g.arc(70, 86, 6, 0.5, 2.9); g.stroke();
});
