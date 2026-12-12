'use strict';
/* ---------- shared pieces for the gag concepts: blocks, the shield and anvils (한길), stink (하율), goo (동연), gym gear (주환), speech bubbles and the PC방 (익배) ---------- */
const GAG_BOX = new THREE.BoxGeometry(1, 1, 1); GAG_BOX.userData.keep = true; OUTL.userData.keep = true;
const GAG_MAT = {};
const gagMat = c => { if (!GAG_MAT[c]) { GAG_MAT[c] = toon(c); GAG_MAT[c].userData.keep = true; } return GAG_MAT[c]; };
const outlined = (geo, mat, k) => { const m = new THREE.Mesh(geo, mat); const o = new THREE.Mesh(geo, OUTL); o.scale.setScalar(k || 1.06); m.add(o); return m; };
// block palettes: [side, top]
const BLOCK = { grass: [0x8a5a34, 0x5fb03a], dirt: [0x8a5a34, 0x7a4e2c], stone: [0x6a6d75, 0x80838c], wood: [0xb8874a, 0xc99a58], diamond: [0x5ff0e6, 0x9ff8f0], lava: [0xff6a1a, 0xffb040], tnt: [0xd8322a, 0xd8322a], gold: [0xf2c230, 0xffe070] };
// one voxel block: a cube with a coloured top slab (and a white band for the bomb)
function blockMesh(kind, size) {
  const [side, top] = BLOCK[kind] || BLOCK.stone;
  const g = new THREE.Group();
  g.add(outlined(GAG_BOX, gagMat(side), 1.05));
  const t = new THREE.Mesh(GAG_BOX, gagMat(top)); t.scale.set(1.01, 0.22, 1.01); t.position.y = 0.4; g.add(t);
  if (kind === 'tnt') { const b = new THREE.Mesh(GAG_BOX, gagMat(0xf4f0e6)); b.scale.set(1.02, 0.3, 1.02); g.add(b); }
  if (kind === 'diamond' || kind === 'gold') for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(GAG_BOX, gagMat(0xffffff)); s.scale.setScalar(0.12); s.position.set(rnd(-0.35, 0.35), rnd(-0.3, 0.3), 0.51); g.add(s); }
  g.scale.setScalar(size || 0.5);
  return g;
}
// a block that pops in, waits and drops away (or flies with a velocity, bouncing on the floor)
function block(at, kind, size, life, o) {
  o = o || {};
  const g = blockMesh(kind, size); g.position.copy(at);
  const v = o.vel ? o.vel.clone() : null, spin = o.spin || 0, s0 = size || 0.5;
  g.rotation.set(o.rx || 0, o.ry || 0, 0);
  return addFx(g, life, (p, dt) => {
    if (v) {
      v.y -= 14 * dt; g.position.addScaledVector(v, dt);
      if (g.position.y < s0 / 2) { g.position.y = s0 / 2; v.y = Math.abs(v.y) * 0.3; v.x *= 0.6; v.z *= 0.6; }
      g.rotation.x += spin * dt; g.rotation.z += spin * 0.7 * dt;
    }
    const k = o.pop === false ? 1 : Math.min(1, p / 0.08);
    const out = p > 0.82 ? 1 - (p - 0.82) / 0.18 : 1;
    g.scale.setScalar(s0 * k * out);
  });
}
// small cubes bursting out of a point (block-game debris)
function cubeBurst(at, kinds, n, power, size) {
  for (let i = 0; i < n; i++) {
    const d = randDir(new V3()); d.y = Math.abs(d.y) * 0.8 + 0.3;
    block(at.clone(), pick(kinds), (size || 0.12) * rnd(0.7, 1.3), rnd(700, 1100), { vel: d.multiplyScalar(rnd(2, 6) * (power || 1)), spin: rnd(4, 10), pop: false, ry: rnd(0, TAU) });
  }
}
// 방패 (한길's passive): a block-game wooden shield — upright planks in an iron rim, an iron boss in the middle,
// the bottom narrowing in pixel steps. Built on a 12 × 22 pixel grid; the pixels are drawn here (no game's texture is copied).
const SHIELD_PX = { w: 12, h: 22 };
const shieldIn = (x, y) => y >= 3 ? x >= 0 && x < 12 : x >= 3 - y && x < 9 + y; // the stepped bottom
const SHIELD_TEX = (() => {
  const { w, h } = SHIELD_PX;
  let seed = 5; const R = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const t = canvasTex(w, h, g => {
    g.clearRect(0, 0, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!shieldIn(x, y)) continue;
      const rim = !shieldIn(x - 1, y) || !shieldIn(x + 1, y) || !shieldIn(x, y - 1) || y === h - 1;
      const boss = x >= 4 && x <= 7 && y >= 10 && y <= 13;
      let c;
      if (rim) c = (x + y) % 3 ? '#9aa0aa' : '#7c828c';
      else if (boss) c = x === 4 || y === 13 ? '#c4c9d2' : x === 7 || y === 10 ? '#6e737c' : '#a3a9b3';
      else if (x % 4 === 0) c = '#5e3c22'; // the gaps between the planks
      else { const k = R(); c = k < 0.2 ? '#7a4e2c' : k > 0.85 ? '#b07a48' : '#946238'; }
      g.fillStyle = c; g.fillRect(x, h - 1 - y, 1, 1);
    }
  });
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
})();
const SHIELD_GEO = (() => {
  const P = [[3, 0], [9, 0], [9, 1], [10, 1], [10, 2], [11, 2], [11, 3], [12, 3], [12, 22], [0, 22], [0, 3], [1, 3], [1, 2], [2, 2], [2, 1], [3, 1]];
  const s = new THREE.Shape(); s.moveTo(P[0][0], P[0][1]); for (const [x, y] of P.slice(1)) s.lineTo(x, y); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: false });
  // the pixels map straight onto the front and back faces
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 12, pos.getY(i) / 22);
  g.translate(-6, -11, -0.7); g.scale(1 / 17.5, 1 / 17.5, 1 / 17.5); g.computeVertexNormals(); g.userData.keep = true;
  return g;
})();
const SHIELD_MAT = toon(0xffffff, { map: SHIELD_TEX }); SHIELD_MAT.userData.keep = true;
function shieldMesh(k) {
  const g = new THREE.Group();
  g.add(outlined(SHIELD_GEO, SHIELD_MAT, 1.04));
  g.scale.setScalar(k || 1);
  return g;
}
// the shield snaps up between 한길 and what was coming, rings with the blow and drops away
function shieldUp(D, from) {
  const d = flat(from.clone().sub(D.pos)).normalize(), at = D.pos.clone().addScaledVector(d, 0.72); at.y = (D.height || 2) * 0.5;
  const sh = shieldMesh(1); sh.rotation.y = Math.atan2(d.x, d.z); sh.position.copy(at);
  const K = Math.max(0.9, (D.height || 2) * 0.55);
  addFx(sh, 900, p => {
    const k = p < 0.12 ? EASE.back(p / 0.12) : p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1;
    sh.scale.setScalar(K * Math.max(0.001, k)); sh.position.y = at.y - (p > 0.8 ? (p - 0.8) * 2 : 0);
  });
  const hit = at.clone().addScaledVector(d, 0.15);
  go(wait(70).then(() => { sparks(hit, 0xffffff, 14, 0.8); ring(hit, 0x9fc0ff, 0.1, 1.2, 320, d); }));
  snd('block');
}
// an anvil (한길's 모루 지옥): a heavy iron body with a horn
function anvilMesh(k) {
  const g = new THREE.Group(), iron = gagMat(0x4a4e58), dark = gagMat(0x3a3d45), face = gagMat(0x8a909c);
  const base = outlined(GAG_BOX, dark, 1.04); base.scale.set(0.9, 0.22, 0.6); base.position.y = 0.11; g.add(base);
  const waist = outlined(GAG_BOX, iron, 1.05); waist.scale.set(0.45, 0.3, 0.38); waist.position.y = 0.37; g.add(waist);
  const body = outlined(GAG_BOX, iron, 1.04); body.scale.set(1.1, 0.28, 0.55); body.position.y = 0.66; g.add(body);
  const top = new THREE.Mesh(GAG_BOX, face); top.scale.set(1.11, 0.03, 0.56); top.position.y = 0.8; g.add(top);
  const horn = outlined(new THREE.ConeGeometry(0.25, 0.6, 12), iron, 1.05); horn.rotation.z = -Math.PI / 2; horn.position.set(0.85, 0.68, 0); horn.scale.set(1, 1, 0.85); g.add(horn);
  g.scale.setScalar(k || 1);
  return g;
}
// an anvil out of the sky onto a point (o.y: where its base stops; o.stay: how long it sits there); resolves when it lands
function anvilDrop(at, k, o) {
  o = o || {};
  k = k || 1;
  const a = anvilMesh(k), bot = at.clone(); bot.y = o.y || 0;
  const top = bot.clone().setY(bot.y + 10), fall = 380, stay = o.stay || 900, total = fall + stay + 300;
  a.rotation.y = o.ry === undefined ? rnd(0, TAU) : o.ry; a.position.copy(top);
  shadowPool(new V3(at.x, 0, at.z), 0.9 * k, fall + 200);
  return new Promise(res => addFx(a, total, p => {
    const t = p * total;
    if (t < fall) { a.position.lerpVectors(top, bot, EASE.in2(t / fall)); return; }
    if (!a.userData.landed) {
      a.userData.landed = true; a.position.copy(bot);
      const g = new V3(at.x, 0, at.z);
      dust(g, Math.round(14 * k), 1.3 * k); ring(new V3(at.x, 0.05, at.z), 0xc9ccd4, 0.3, 2.2 * k, 420); sparks(bot.clone().setY(bot.y + 0.1), 0xffe0a0, Math.round(10 * k), 0.8);
      camShake(0.3 * k); snd('heavy'); res();
    }
    a.position.y = t > fall + stay ? bot.y - (t - fall - stay) / 300 * 1.3 * k : bot.y;
  }));
}
// stink: slow greenish puffs that swell and drift up (normal blending, so they read as smell, not light)
const STINK = [0x8a9a3a, 0x6f7a2a, 0xa8b45a, 0x5a6420];
function stink(at, n, power, spread) {
  emit(DUST, { at, n: n || 20, speed: [0.3, 1.6 * (power || 1)], dir: UPV, cone: 1.2, spread: spread || 0.2, color: STINK, size: [0.35, 0.9], life: [0.8, 1.6], drag: 1.6, grav: -0.5, kind: 1 });
}
// a few flies circling a point for a while
function flies(at, n, ms) {
  const g = new THREE.Group(); g.position.copy(at);
  const fl = [];
  for (let i = 0; i < (n || 6); i++) { const m = new THREE.Mesh(SPH, gagMat(0x141414)); m.scale.setScalar(0.03); g.add(m); fl.push({ m, a: rnd(0, TAU), r: rnd(0.25, 0.6), y: rnd(-0.2, 0.4), s: rnd(6, 11) }); }
  addFx(g, ms || 1400, (p, dt) => { for (const f of fl) { f.a += dt * f.s; f.m.position.set(Math.cos(f.a) * f.r, f.y + Math.sin(f.a * 3) * 0.08, Math.sin(f.a) * f.r); } });
  return g;
}
// a wavy smell line rising from a point (three of them read as "it stinks")
function stinkLines(at, color, k) {
  for (let j = 0; j < 3; j++) {
    const base = at.clone().add(new V3((j - 1) * 0.18 * (k || 1), 0, 0)), pts = [];
    for (let i = 0; i <= 10; i++) pts.push(new V3(Math.sin(i * 1.3 + j) * 0.06 * (k || 1), i * 0.07 * (k || 1), 0));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.014 * (k || 1), 4, false), new THREE.MeshBasicMaterial({ color: color || 0x9aae3a, transparent: true }));
    tube.position.copy(base); tube.lookAt(cam.pos.x, base.y, cam.pos.z);
    addFx(tube, 900, p => { tube.position.y = base.y + p * 0.5; tube.material.opacity = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4; });
  }
}
// goo: thick blobs that fly and fall (동연's 덩어리)
const GOO = [0xb9c46a, 0xd8cf8a, 0x9aa84a, 0xe6dca2];
function goo(at, n, power) { emit(DUST, { at, n: n || 20, speed: [1, 4 * (power || 1)], dir: UPV, cone: 1.1, color: GOO, size: [0.18, 0.45], life: [0.5, 1.0], drag: 1, grav: 7, kind: 1 }); }
function gooBlob(r) {
  const g = new THREE.Group();
  g.add(outlined(SPH, gagMat(0xb9c46a), 1.08));
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(SPH, gagMat(i % 2 ? 0xd8cf8a : 0x9aa84a)); b.scale.setScalar(rnd(0.35, 0.55)); b.position.set(rnd(-0.6, 0.6), rnd(-0.3, 0.5), rnd(-0.5, 0.5)); g.add(b); }
  for (const sx of [1, -1]) { const e = new THREE.Mesh(SPH, gagMat(0x141414)); e.scale.setScalar(0.12); e.position.set(sx * 0.3, 0.25, 0.85); g.add(e); }
  g.scale.setScalar(r || 0.3);
  return g;
}
// gym gear: a barbell (long bar, stacked plates) and a dumbbell
function barbellMesh(k) {
  const g = new THREE.Group(), steel = gagMat(0xc9ccd4), plate = gagMat(0x1c1c22), rim = gagMat(0xd8322a);
  const bar = outlined(new THREE.CylinderGeometry(0.06, 0.06, 4.2, 10), steel, 1.1); bar.rotation.z = Math.PI / 2; g.add(bar);
  for (const sx of [1, -1]) for (let i = 0; i < 3; i++) {
    const p = outlined(new THREE.CylinderGeometry(0.7 - i * 0.12, 0.7 - i * 0.12, 0.16, 20), i === 0 ? rim : plate, 1.04);
    p.rotation.z = Math.PI / 2; p.position.x = sx * (1.4 + i * 0.18); g.add(p);
  }
  g.scale.setScalar(k || 1);
  return g;
}
function dumbbellMesh(k) {
  const g = new THREE.Group();
  const bar = outlined(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), gagMat(0xc9ccd4), 1.1); bar.rotation.z = Math.PI / 2; g.add(bar);
  for (const sx of [1, -1]) { const p = outlined(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 6), gagMat(0x26262c), 1.06); p.rotation.z = Math.PI / 2; p.position.x = sx * 0.3; g.add(p); }
  g.scale.setScalar(k || 1);
  return g;
}
// a thrown thing flying along an arc and spinning; resolves on arrival
// (V78) each flight keeps its own "landed" flag. Before, the flag sat on the object: kicking the same ball again (재규's
// 콜파머 슛, 완벽한 패스, 삑사리 패스) while the last flight's few extra frames were still running let that old flight take the
// new flight's landing, and the move waited for ever — the game froze (only at the normal speed, where frames are short).
// An object thrown again belongs to the newest flight: the older one stops moving it and doesn't take it off the stage.
function throwMesh(obj, from, to, ms, arc, spin) {
  obj.position.copy(from);
  const prev = obj.userData.flight; if (prev) { prev.noRemove = true; prev.noDispose = true; prev.update = null; }
  return new Promise(res => {
    let done = false;
    const land = () => { if (!done) { done = true; res(); } };
    const f = addFx(obj, ms + 30, p => {
      const q = Math.min(1, p * (ms + 30) / ms);
      obj.position.lerpVectors(from, to, q); obj.position.y += Math.sin(q * Math.PI) * (arc || 0);
      obj.rotation.x += (spin || 0) * 0.016; obj.rotation.z += (spin || 0) * 0.011;
      if (q >= 1) land();
    }, () => { land(); if (obj.userData.flight === f) obj.userData.flight = null; });
    obj.userData.flight = f;
  });
}
// a burning sock (하율's 양말 투척)
function sockMesh() {
  const g = new THREE.Group(), white = gagMat(0xe8e2cc), band = gagMat(0x9a8f6a);
  const leg = outlined(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10), white, 1.08); leg.position.y = 0.12; g.add(leg);
  const foot = outlined(new THREE.CylinderGeometry(0.09, 0.08, 0.26, 10), white, 1.08); foot.rotation.x = Math.PI / 2; foot.position.set(0, -0.06, 0.1); g.add(foot);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 10), band); b.position.y = 0.24; g.add(b);
  return g;
}
// a floor print where a giant foot came down (홍림)
function footprint(at, k, color) {
  const sole = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: color || 0x16121c, transparent: true, opacity: 0.6, depthWrite: false }));
  sole.rotation.x = -Math.PI / 2; sole.position.set(at.x, 0.02, at.z); sole.scale.set(0.55 * k, 1.0 * k, 1);
  addFx(sole, 1800, p => { sole.material.opacity = 0.6 * (p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3); });
}
// a giant shoe coming down out of the sky on a point (소인국)
async function giantStomp(at, k, color) {
  const g = new THREE.Group(), shoe = gagMat(color || 0x23202a), sole = gagMat(0xe8e4ee);
  const up = outlined(new THREE.BoxGeometry(0.9, 0.7, 1.6), shoe, 1.04); up.position.y = 0.45; g.add(up);
  const s = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 1.7), sole); s.position.y = 0.06; g.add(s);
  const leg = outlined(new THREE.CylinderGeometry(0.45, 0.45, 3, 12), gagMat(0x15141a), 1.03); leg.position.set(0, 2.2, -0.35); g.add(leg);
  g.scale.setScalar(k || 1);
  const top = at.clone().setY(9), bot = at.clone().setY(0);
  shadowPool(bot, 1.2 * (k || 1), 700);
  await new Promise(res => addFx(g, 900, p => {
    const q = Math.min(1, p / 0.45);
    g.position.lerpVectors(top, bot, EASE.in2(q));
    if (p > 0.7) g.position.y = (p - 0.7) / 0.3 * 9;
    if (q >= 1 && !g.userData.hit) { g.userData.hit = true; res(); }
  }));
  dust(at, 22, 1.8); ring(new V3(at.x, 0.05, at.z), 0xd8c4ff, 0.3, 3.2 * (k || 1), 500); camShake(0.5); footprint(at, k || 1); snd('heavy');
}
// 조바오's oil drum: a ribbed steel barrel (blue), or the bomb (red, a hazard band and a burning fuse)
function drumMesh(bomb) {
  const g = new THREE.Group(), body = gagMat(bomb ? 0xd8322a : 0x2f6fd0), rib = gagMat(bomb ? 0x9a1c14 : 0x1f4f9a), lid = gagMat(0x9aa0aa);
  g.add(outlined(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 20), body, 1.04));
  for (const y of [-0.3, 0.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.028, 6, 24), rib); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 20), lid); top.position.y = 0.555; g.add(top);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10), lid); cap.position.set(0.2, 0.57, 0.05); g.add(cap);
  if (bomb) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.408, 0.408, 0.22, 20, 1, true), gagMat(0xf2c230)); g.add(band);
    for (let i = 0; i < 8; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.02), gagMat(0x141414)); const a = i / 8 * TAU; st.position.set(Math.sin(a) * 0.41, 0, Math.cos(a) * 0.41); st.rotation.set(0, a, 0.6); g.add(st); }
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), gagMat(0x2a2a2a)); fuse.position.set(-0.12, 0.66, 0); fuse.rotation.z = 0.4; g.add(fuse);
    const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xffc040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    spark.position.set(-0.17, 0.77, 0); spark.scale.setScalar(0.35); g.add(spark); g.userData.spark = spark;
  }
  return g;
}
// coins and notes spilling out of a pocket (대도's 돈 훔치기): they fly in an arc into his sack
function lootFly(from, to, n) {
  for (let i = 0; i < (n || 10); i++) {
    const bill = i % 3 === 2, m = bill ? new THREE.Mesh(GAG_BOX, gagMat(0x6fc06a)) : new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12), gagMat(0xf2c230));
    if (bill) m.scale.set(0.2, 0.01, 0.1);
    const a = from.clone().add(new V3(rnd(-0.2, 0.2), rnd(-0.2, 0.2), rnd(-0.2, 0.2)));
    go(wait(i * 35).then(() => throwMesh(m, a, to.clone().add(new V3(rnd(-0.1, 0.1), rnd(-0.1, 0.1), 0)), 300 + rnd(0, 120), rnd(0.6, 1.2), rnd(8, 16)).then(() => { m.visible = false; })));
  }
}
// a pair of white earbuds
function earbudMesh() {
  const g = new THREE.Group(), w = gagMat(0xf6f6f8);
  for (const sx of [1, -1]) {
    const b = outlined(new THREE.SphereGeometry(0.06, 10, 8), w, 1.1); b.position.x = sx * 0.09; g.add(b);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 6), w); st.position.set(sx * 0.09, -0.08, 0); g.add(st);
  }
  return g;
}
// a delinquent (대도's 학폭 보내기): black tracksuit with white stripes, a cap on backwards, a scowl (this game's own design)
function thugMesh(k) {
  const g = new THREE.Group(), suit = gagMat(0x1c1d22), skin = gagMat(0xe8c4a8), white = gagMat(0xf2f2f2), ink = gagMat(0x141414);
  const body = outlined(new THREE.CylinderGeometry(0.2, 0.24, 0.62, 12), suit, 1.06); body.position.y = 0.95; g.add(body);
  for (const sx of [1, -1]) { const st = new THREE.Mesh(GAG_BOX, white); st.scale.set(0.02, 0.6, 0.05); st.position.set(sx * 0.225, 0.95, 0); g.add(st); }
  const head = outlined(new THREE.SphereGeometry(0.17, 14, 10), skin, 1.08); head.position.y = 1.42; g.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 8, 0, TAU, 0, Math.PI / 2), ink); cap.position.y = 1.45; g.add(cap);
  const bill = new THREE.Mesh(GAG_BOX, ink); bill.scale.set(0.2, 0.025, 0.16); bill.position.set(0, 1.46, -0.22); g.add(bill);
  for (const sx of [1, -1]) {
    const brow = new THREE.Mesh(GAG_BOX, ink); brow.scale.set(0.07, 0.015, 0.01); brow.position.set(sx * 0.06, 1.47, 0.165); brow.rotation.z = sx * 0.4; g.add(brow);
    const eye = new THREE.Mesh(GAG_BOX, ink); eye.scale.set(0.025, 0.03, 0.01); eye.position.set(sx * 0.06, 1.43, 0.168); g.add(eye);
    const arm = outlined(new THREE.CylinderGeometry(0.06, 0.055, 0.5, 8), suit, 1.08); arm.position.set(sx * 0.29, 0.98, 0.08); arm.rotation.set(-0.9, 0, sx * 0.25); g.add(arm);
    const leg = outlined(new THREE.CylinderGeometry(0.085, 0.075, 0.66, 8), suit, 1.08); leg.position.set(sx * 0.1, 0.33, 0); g.add(leg);
  }
  g.scale.setScalar(k || 1);
  return g;
}
// the brawl cloud: a ball of dust with fists, feet and stars popping out of it
function brawlCloud(at, ms, k) {
  k = k || 1;
  let next = 0;
  return tween(ms, p => {
    if (p < next) return;
    next += 0.07;
    emit(DUST, { at: at.clone().add(new V3(rnd(-0.4, 0.4) * k, rnd(-0.3, 0.4) * k, rnd(-0.4, 0.4) * k)), n: 6, speed: [0.4, 1.4], color: [0xd8d2c4, 0xbab4a6, 0xeee8da], size: [0.6 * k, 1.1 * k], life: [0.5, 0.8], drag: 2, grav: -0.3, kind: 1 });
    if (Math.random() < 0.6) sparks(at.clone().add(new V3(rnd(-0.6, 0.6) * k, rnd(-0.4, 0.5) * k, rnd(-0.2, 0.4) * k)), Math.random() < 0.5 ? 0xffe27a : 0xffffff, 6, 0.5);
  }, EASE.lin);
}

/* ---------- 익배: words he says out loud, and the PC방 ---------- */
// a spiral (익배's medallion)
const SPIRAL_TEX = canvasTex(128, 128, (g, w) => {
  g.clearRect(0, 0, w, w); g.translate(w / 2, w / 2);
  g.lineWidth = 7; g.strokeStyle = '#141414'; g.beginPath();
  for (let a = 0; a < Math.PI * 8; a += 0.08) { const r = a * 2.3; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.stroke();
});
// a text texture redrawn once the display font has loaded (draw(g, w, h) paints it)
function fontTex(w, h, draw) {
  const t = canvasTex(w, h, draw);
  if (document.fonts && document.fonts.load) document.fonts.load('100px "Black Han Sans"').then(() => { const c = t.image; draw(c.getContext('2d'), c.width, c.height); t.needsUpdate = true; }).catch(() => {});
  return t;
}
function fitText(g, text, maxW, size) {
  g.font = '400 ' + size + 'px "Black Han Sans", "Noto Sans KR", sans-serif';
  while (g.measureText(text).width > maxW && size > 30) { size -= 4; g.font = '400 ' + size + 'px "Black Han Sans", "Noto Sans KR", sans-serif'; }
}
// a comic speech bubble with a word in it (안궁금해, 아으, 스카 ㄱㄱ …): white, an ink outline, a tail at the bottom
const BUBBLE_TEX = {};
function bubbleTex(text, ink) {
  const key = text + '|' + (ink || '');
  if (!BUBBLE_TEX[key]) BUBBLE_TEX[key] = fontTex(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = 56, x0 = 12, y0 = 10, x1 = w - 12, y1 = h - 58;
    g.beginPath(); g.moveTo(x0 + r, y0); g.arcTo(x1, y0, x1, y1, r); g.arcTo(x1, y1, x0, y1, r);
    g.lineTo(w * 0.4, y1); g.lineTo(w * 0.27, h - 8); g.lineTo(w * 0.28, y1);
    g.arcTo(x0, y1, x0, y0, r); g.arcTo(x0, y0, x1, y0, r); g.closePath();
    g.fillStyle = '#f6f6f2'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#15151a'; g.stroke();
    g.fillStyle = ink || '#15151a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fitText(g, text, x1 - x0 - 60, 132);
    g.fillText(text, w / 2, (y0 + y1) / 2 + 8);
  });
  return BUBBLE_TEX[key];
}
// a bubble that always faces the camera (size: its height in the world); kept under the bloom line so it never glows
function wordBubble(text, size, ink) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(text, ink), color: 0xd4d4d4, transparent: true, depthWrite: false, depthTest: false }));
  s.scale.set(size * 2, size, 1); s.renderOrder = 6;
  return s;
}
// a bubble that pops up over a point (at: a point, or a function giving it, e.g. someone's head) and goes after ms;
// side > 0 puts it beside the point instead (to the right on screen), for heads near the top of the picture
const _bR = new V3();
function sayBubble(at, text, size, ms, ink, side) {
  const b = wordBubble(text, size || 0.6, ink), base = new V3(), fn = typeof at === 'function' ? at : () => at;
  addFx(b, ms || 900, p => {
    base.copy(fn());
    if (side) { _bR.setFromMatrixColumn(camera.matrixWorld, 0); b.position.copy(base).addScaledVector(_bR, side + (size || 0.6)).add(new V3(0, -0.15, 0)); }
    else b.position.copy(base).add(new V3(0, 0.2 + (size || 0.6) * 0.6, 0));
    const k = p < 0.12 ? EASE.back(p / 0.12) : p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1;
    b.scale.set((size || 0.6) * 2 * Math.max(0.01, k), (size || 0.6) * Math.max(0.01, k), 1);
  });
  return b;
}
// a made-up game on the monitors: a night field, a hero and slimes, HP and MP bars, a minimap (this game's own picture)
const PC_SCREEN_MAT = new THREE.MeshBasicMaterial({ map: PC_SCREEN_TEX, color: 0xc4c4c4 }); PC_SCREEN_MAT.userData.keep = true;
// one PC방 seat: a desk with a monitor (its screen on the chair side), keyboard and mouse, and a gaming chair.
// The chair is at local z +0.62 and faces −z (the monitor). This game's own design.
function pcSeatMesh(k) {
  const g = new THREE.Group(), desk = gagMat(0x34343c), black = gagMat(0x141418), chair = gagMat(0xc8322a), chairD = gagMat(0x1c1c22), grey = gagMat(0x8a8e98);
  const box = (sx, sy, sz, m, x, y, z, ol) => { const b = ol === false ? new THREE.Mesh(GAG_BOX, m) : outlined(GAG_BOX, m, 1.04); b.scale.set(sx, sy, sz); b.position.set(x, y, z); g.add(b); return b; };
  box(1.3, 0.06, 0.62, desk, 0, 0.76, 0);
  for (const sx of [-0.62, 0.62]) box(0.05, 0.74, 0.58, desk, sx, 0.37, 0);
  box(0.06, 0.22, 0.06, black, 0, 0.9, -0.18); box(0.26, 0.02, 0.16, black, 0, 0.8, -0.18, false);
  box(0.74, 0.46, 0.05, black, 0, 1.12, -0.2);
  const scr = new THREE.Mesh(PLANE, PC_SCREEN_MAT); scr.scale.set(0.68, 0.4, 1); scr.position.set(0, 1.12, -0.172); g.add(scr);
  box(0.52, 0.025, 0.16, chairD, 0, 0.8, 0.08); box(0.48, 0.008, 0.12, grey, 0, 0.815, 0.08, false);
  box(0.07, 0.03, 0.1, black, 0.38, 0.8, 0.1);
  // the chair: a seat, a tall back with a red stripe, a post and a star of feet
  box(0.56, 0.1, 0.52, chairD, 0, 0.5, 0.62); box(0.58, 0.82, 0.09, chairD, 0, 0.98, 0.9); box(0.22, 0.8, 0.095, chair, 0, 0.98, 0.9, false);
  box(0.06, 0.4, 0.06, black, 0, 0.25, 0.62, false);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, f = box(0.36, 0.04, 0.05, black, Math.cos(a) * 0.16, 0.03, 0.62 + Math.sin(a) * 0.16, false); f.rotation.y = -a; }
  g.scale.setScalar(k || 1);
  return g;
}
// a sign board that flips over: 스터디카페 on the front, 24시 PC방 on the back (스카ㄱㄱ: it was a PC방 all along)
function signTex(text, bg, ink, edge) {
  return fontTex(512, 192, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = edge; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, text, w - 70, 112); g.fillText(text, w / 2, h / 2 + 6);
  });
}
const SIGN_STUDY = signTex('스터디카페', '#f2efe6', '#2c4a7a', '#2c4a7a'), SIGN_PC = signTex('24시 PC방', '#15121e', '#ffd36b', '#ff5fa2');
function flipSign() {
  const g = new THREE.Group(), frame = outlined(GAG_BOX, gagMat(0x2a2a30), 1.03); frame.scale.set(1.62, 0.64, 0.06); g.add(frame);
  for (const [tex, ry] of [[SIGN_STUDY, 0], [SIGN_PC, Math.PI]]) {
    const m = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: tex, color: 0xd0d0d0 })); m.scale.set(1.5, 0.56, 1); m.rotation.y = ry; m.position.z = ry ? -0.035 : 0.035; g.add(m);
  }
  return g;
}
// a keyboard, an energy drink and a cup of ramen (what flies round 「밤샘 피시방」)
function keyboardMesh(k) {
  const g = new THREE.Group();
  const b = outlined(GAG_BOX, gagMat(0x1c1c22), 1.05); b.scale.set(0.6, 0.04, 0.2); g.add(b);
  for (let r = 0; r < 3; r++) { const row = new THREE.Mesh(GAG_BOX, gagMat(0x8a8e98)); row.scale.set(0.54, 0.012, 0.035); row.position.set(0, 0.025, -0.06 + r * 0.06); g.add(row); }
  g.scale.setScalar(k || 1);
  return g;
}
function canMesh(k) {
  const g = new THREE.Group();
  g.add(outlined(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 14), gagMat(0x2a7a3a), 1.08));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.08, 14), gagMat(0xd8e040)); g.add(band);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 14), gagMat(0xb8bcc6)); top.position.y = 0.125; g.add(top);
  g.scale.setScalar(k || 1);
  return g;
}
function ramenMesh(k) {
  const g = new THREE.Group();
  g.add(outlined(new THREE.CylinderGeometry(0.13, 0.09, 0.16, 16), gagMat(0xf2ece0), 1.07));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.11, 0.06, 16, 1, true), gagMat(0xd8322a)); g.add(band);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.012, 16), gagMat(0xe8dcc0)); lid.position.y = 0.085; g.add(lid);
  g.scale.setScalar(k || 1);
  return g;
}
// a phone in 익배's hand while he stands back and lets 대하율 fight
function phoneMesh() {
  const g = new THREE.Group();
  const b = outlined(GAG_BOX, gagMat(0x1a1a20), 1.06); b.scale.set(0.07, 0.13, 0.012); g.add(b);
  const s = new THREE.Mesh(PLANE, PC_SCREEN_MAT); s.scale.set(0.06, 0.115, 1); s.position.z = 0.007; g.add(s);
  return g;
}

/* ---------- V35: 형진 (공부), 호창 (농구), 홍찬 (거울 셀카), 채호 (재능충), 야동 (화장) ---------- */
// a basketball: orange with the black seams painted on (this game's own ball, no brand)
const BALL_TEX = canvasTex(128, 64, (g, w, h) => {
  g.fillStyle = '#e8702a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1a1210'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  for (const x of [w / 4, w * 3 / 4]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (const x of [0, w / 2]) { g.beginPath(); g.ellipse(x + w / 4, h / 2, w / 7, h / 2, 0, 0, TAU); g.stroke(); }
});
const BALL_MAT = toon(0xffffff, { map: BALL_TEX }); BALL_MAT.userData.keep = true;
function ballMesh(r) { return outlined(new THREE.SphereGeometry(r || 0.16, 18, 12), BALL_MAT, 1.07); }
// (V77) 재규's football: white with black patches (this game's own ball, no brand)
const SOCCER_TEX = canvasTex(128, 64, (g, w, h) => {
  g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#18181c';
  const pent = (x, y, r) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); };
  for (const [x, y] of [[16, 14], [48, 34], [80, 14], [112, 34], [16, 54], [80, 54], [48, 2], [112, 2]]) pent(x, y, 8);
  g.strokeStyle = '#9a9aa2'; g.lineWidth = 1;
  for (const [x, y] of [[16, 14], [48, 34], [80, 14], [112, 34]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 32, y + 20); g.stroke(); }
});
const SOCCER_MAT = toon(0xffffff, { map: SOCCER_TEX }); SOCCER_MAT.userData.keep = true;
function soccerMesh(r) { return outlined(new THREE.SphereGeometry(r || 0.15, 18, 12), SOCCER_MAT, 1.07); }
// a hoop: a backboard, an orange rim and a net of white strings, on a pole
function hoopMesh(k) {
  const g = new THREE.Group(), white = gagMat(0xf2f2f2), red = gagMat(0xd8322a), grey = gagMat(0x5a5e68), net = gagMat(0xe8e8ee);
  const pole = outlined(new THREE.CylinderGeometry(0.09, 0.09, 3.05, 10), grey, 1.06); pole.position.set(0, 1.52, -0.7); g.add(pole);
  const arm = outlined(GAG_BOX, grey, 1.05); arm.scale.set(0.12, 0.12, 0.7); arm.position.set(0, 3.0, -0.38); g.add(arm);
  const board = outlined(GAG_BOX, white, 1.03); board.scale.set(1.8, 1.05, 0.05); board.position.set(0, 3.25, 0); g.add(board);
  const sq = new THREE.Mesh(GAG_BOX, red); sq.scale.set(0.6, 0.45, 0.06); sq.position.set(0, 3.05, 0.005); g.add(sq);
  const sq2 = new THREE.Mesh(GAG_BOX, white); sq2.scale.set(0.5, 0.36, 0.07); sq2.position.set(0, 3.07, 0.006); g.add(sq2);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.02, 6, 20), gagMat(0xff7a1a)); rim.rotation.x = Math.PI / 2; rim.position.set(0, 2.85, 0.3); g.add(rim);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, s = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.36, 4), net); s.position.set(Math.cos(a) * 0.18, 2.68, 0.3 + Math.sin(a) * 0.18); s.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); g.add(s); }
  g.scale.setScalar(k || 1);
  return g;
}
// a mirror on a little stand (홍찬's 거울 셀카): a light frame round a pale blue glass
const MIRROR_GLASS = new THREE.MeshBasicMaterial({ color: 0xa8c4d8 }); MIRROR_GLASS.userData.keep = true;
function mirrorMesh(k) {
  const g = new THREE.Group(), frame = gagMat(0xf4eee6), leg = gagMat(0x8a8e98);
  const f = outlined(GAG_BOX, frame, 1.04); f.scale.set(0.9, 1.6, 0.06); f.position.y = 1.15; g.add(f);
  const glass = new THREE.Mesh(PLANE, MIRROR_GLASS); glass.scale.set(0.76, 1.44, 1); glass.position.set(0, 1.15, 0.035); g.add(glass);
  const shine = new THREE.Mesh(PLANE, gagMat(0xe8f4ff)); shine.scale.set(0.08, 0.9, 1); shine.position.set(-0.2, 1.3, 0.036); shine.rotation.z = -0.5; g.add(shine);
  for (const sx of [-0.3, 0.3]) { const l = outlined(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), leg, 1.1); l.position.set(sx, 0.22, -0.1); l.rotation.x = 0.25; g.add(l); }
  g.scale.setScalar(k || 1);
  return g;
}
// a thick workbook (형진's 문제집) and a sheet of paper (쪽지 시험 · 답안지)
function bookMesh(k, col) {
  const g = new THREE.Group();
  const cover = outlined(GAG_BOX, gagMat(col || 0x2c5aa0), 1.04); cover.scale.set(0.5, 0.14, 0.7); g.add(cover);
  const pages = new THREE.Mesh(GAG_BOX, gagMat(0xf4f2ea)); pages.scale.set(0.47, 0.11, 0.68); pages.position.x = 0.02; g.add(pages);
  const label = new THREE.Mesh(GAG_BOX, gagMat(0xf2c230)); label.scale.set(0.3, 0.145, 0.12); label.position.z = 0.15; g.add(label);
  g.scale.setScalar(k || 1);
  return g;
}
const PAPER_TEX = canvasTex(96, 128, (g, w, h) => {
  g.fillStyle = '#f6f4ec'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c83030'; g.font = 'bold 26px sans-serif'; g.fillText('100', 52, 30);
  g.strokeStyle = '#8a8e98'; g.lineWidth = 2; for (let y = 44; y < h - 8; y += 12) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); }
  g.strokeStyle = '#c83030'; g.lineWidth = 4; g.beginPath(); g.arc(28, 22, 12, 0, TAU); g.stroke();
});
const PAPER_MAT = new THREE.MeshBasicMaterial({ map: PAPER_TEX, color: 0xd8d8d8, side: THREE.DoubleSide }); PAPER_MAT.userData.keep = true;
function paperMesh(k) { const m = new THREE.Mesh(PLANE, PAPER_MAT); m.scale.set(0.36 * (k || 1), 0.48 * (k || 1), 1); return m; }
// a heart (야동's 손키스) and a star (채호's 재능)
const HEART_GEO = (() => {
  const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.15, -0.3, -0.6, -0.05, -0.5, 0.25); s.bezierCurveTo(-0.42, 0.52, -0.1, 0.55, 0, 0.3);
  s.bezierCurveTo(0.1, 0.55, 0.42, 0.52, 0.5, 0.25); s.bezierCurveTo(0.6, -0.05, 0.15, -0.3, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: false }); g.translate(0, 0, -0.09); g.userData.keep = true; return g;
})();
function heartMesh(k, col) { const m = outlined(HEART_GEO, gagMat(col || 0xff4f8a), 1.08); m.scale.setScalar(k || 0.3); return m; }
const STAR_GEO = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.22 : 0.5; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false }); g.translate(0, 0, -0.07); g.userData.keep = true; return g;
})();
function starMesh(k, col) { const m = outlined(STAR_GEO, gagMat(col || 0xffd84a), 1.08); m.scale.setScalar(k || 0.3); return m; }
// 러시아 형 (야동's 러시아형 부르기): a very big friend in a fur hat and a striped vest (this game's own design)
function bigBroMesh(k) {
  const g = new THREE.Group(), skin = gagMat(0xf0d0b8), vest = gagMat(0xf2f2f2), stripe = gagMat(0x2a4aa0), fur = gagMat(0x6a4a30), pants = gagMat(0x2a2d36), ink = gagMat(0x141414);
  const body = outlined(new THREE.CylinderGeometry(0.42, 0.5, 0.95, 16), vest, 1.04); body.position.y = 1.35; g.add(body);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.43 + i * 0.02, 0.43 + i * 0.02, 0.06, 16, 1, true), stripe); r.position.y = 1.1 + i * 0.2; g.add(r); }
  const head = outlined(new THREE.SphereGeometry(0.26, 16, 12), skin, 1.06); head.position.y = 2.05; g.add(head);
  const hat = outlined(new THREE.CylinderGeometry(0.29, 0.3, 0.26, 16), fur, 1.05); hat.position.y = 2.28; g.add(hat);
  for (const sx of [1, -1]) {
    const flap = new THREE.Mesh(GAG_BOX, fur); flap.scale.set(0.08, 0.2, 0.22); flap.position.set(sx * 0.28, 2.08, 0); g.add(flap);
    const brow = new THREE.Mesh(GAG_BOX, ink); brow.scale.set(0.1, 0.025, 0.01); brow.position.set(sx * 0.09, 2.12, 0.25); g.add(brow);
    const eye = new THREE.Mesh(GAG_BOX, ink); eye.scale.set(0.035, 0.04, 0.01); eye.position.set(sx * 0.09, 2.07, 0.255); g.add(eye);
    const arm = outlined(new THREE.CylinderGeometry(0.13, 0.11, 0.8, 10), skin, 1.06); arm.position.set(sx * 0.6, 1.5, 0.05); arm.rotation.z = sx * 0.35; g.add(arm); g.userData[sx > 0 ? 'armL' : 'armR'] = arm;
    const leg = outlined(new THREE.CylinderGeometry(0.16, 0.14, 0.9, 10), pants, 1.06); leg.position.set(sx * 0.2, 0.45, 0); g.add(leg);
  }
  const smile = new THREE.Mesh(GAG_BOX, ink); smile.scale.set(0.12, 0.02, 0.01); smile.position.set(0, 1.97, 0.255); g.add(smile);
  g.scale.setScalar(k || 1);
  return g;
}
// a flash going off (홍찬): a white burst and a ring
function camFlash(at, k) {
  k = k || 1;
  const o = orb(at, 0xffffff, 0.3 * k, 380); go(tween(380, p => { o.scale = 1 + p * 4; }));
  ring(at, 0xffffff, 0.1, 1.6 * k, 300, cam.pos.clone().sub(at).normalize());
  emit(ADD, { at, n: 24, speed: [2, 6], color: [0xffffff, 0xfff6d8], size: [0.05, 0.12], life: [0.15, 0.35], drag: 4 });
  snd('zap');
}
