'use strict';
/* ---------- building a human fighter: body, clothes, face, hair (the look itself is in looks.js) ---------- */
// small pictures printed on clothes (made once, shared)
const CLOTH_TEX = {};
// a checked collar: thin light lines over the cloth's colour
function plaidTex(col) {
  const k = 'plaid' + col;
  if (!CLOTH_TEX[k]) {
    const t = canvasTex(64, 64, (g, w, h) => {
      g.fillStyle = hexCss(col); g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 3, h); g.fillRect(0, i, w, 3); }
      g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 8; i < 64; i += 16) { g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); CLOTH_TEX[k] = t;
  }
  return CLOTH_TEX[k];
}
// a name tag sewn on the chest
function nameTagTex(name, col) {
  const k = 'tag' + name;
  if (!CLOTH_TEX[k]) CLOTH_TEX[k] = canvasTex(128, 48, (g, w, h) => {
    g.fillStyle = '#f4f3ee'; g.fillRect(0, 0, w, h);
    g.strokeStyle = hexCss(col); g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = hexCss(col); g.font = '700 28px "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(name, w / 2, h / 2 + 1);
  });
  return CLOTH_TEX[k];
}
// 한길's backpack: a block of blue pixels
function pixelTex() {
  if (!CLOTH_TEX.pixel) {
    const P = ['#2a44a8', '#3b5fd6', '#4d7bff', '#6f95ff', '#24366e'];
    let seed = 11; const R = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const t = canvasTex(8, 8, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = P[Math.floor(R() * P.length)]; g.fillRect(x, y, 1, 1); } g.fillStyle = '#1a2a66'; g.fillRect(0, 0, 8, 1); g.fillRect(0, 7, 8, 1); g.fillRect(0, 0, 1, 8); g.fillRect(7, 0, 1, 8); });
    t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; CLOTH_TEX.pixel = t;
  }
  return CLOTH_TEX.pixel;
}
// the mark on a loot sack
function lootTex() {
  if (!CLOTH_TEX.loot) CLOTH_TEX.loot = canvasTex(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(250,228,150,.95)'; g.font = '900 52px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 3);
  });
  return CLOTH_TEX.loot;
}
Object.assign(Fighter.prototype, {
  build() {
    const s = this.s;
    if (s.body === 'panda') { this.buildPanda(); return; }
    const B = this.B, G = this.G.bind(this);
    const skin = this.mat(s.skin, { gradientMap: GRAD_SOFT }), hair = this.mat(s.hair), coat = this.mat(s.coat), coat2 = this.mat(s.coat2), pants = this.mat(s.pants), shoe = this.mat(s.shoe), trim = this.mat(s.trim);
    const coatD = this.mat(s.coat, { side: THREE.DoubleSide }), hairD = this.mat(s.hair, { side: THREE.DoubleSide });
    const ink = this.mat(0x0a0a0e), gold = this.mat(0xc9a24a);
    const sh = B.sh, armK = B.arm, legK = B.leg, fem = !!s.female, buff = sh > 1.1;
    const hoodie = s.top === 'hoodie', polo = s.top === 'polo', jacket = s.top === 'jacket';
    const tee = s.top === 'tshirt' || polo || jacket, shirt = s.top === 'shirt', gi = s.top === 'gi', robe = s.top === 'robe'; // a polo and the open jacket have short sleeves too
    // ---- pelvis, waist, chest: lathed and flattened front to back
    const hips = G('hips', this.body, 0, 0.97, 0);
    const legM = s.skirt ? this.mat(s.pants) : pants;
    const hw = fem ? 1.07 : 1;
    part(lathe([[0.03, -0.18], [0.12, -0.16], [0.166 * hw, -0.09], [0.178 * hw, -0.01], [0.172, 0.07], [0.164, 0.11]], 22), legM, hips, 0, 0, 0, 0.011, [1, 1, 0.7]);
    const beltM = s.belt ? this.mat(s.belt) : s.top === 'hoodjacket' || shirt ? ink : coat2;
    const belt = part(new THREE.TorusGeometry(0.17 * hw, 0.017, 6, 28), beltM, hips, 0, 0.06, 0, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.7, 1);
    if (shirt) part(new THREE.BoxGeometry(0.05, 0.035, 0.012), gold, hips, 0, 0.06, 0.122, 0); // buckle
    const spine = G('spine', hips, 0, 0.06, 0);
    const wz = 0.66 * (buff ? 1.08 : 1);
    part(lathe([[0.168, -0.03], [0.156, 0.05], [0.147 * (fem ? 0.9 : 1), 0.14], [0.156 * (fem ? 0.93 : 1), 0.23], [0.17, 0.3]], 22), coat, spine, 0, 0, 0, 0.011, [1, 1, wz]);
    const chest = G('chest', spine, 0, 0.24, 0);
    const cz = 0.62 * (buff ? 1.14 : 1);
    part(lathe([[0.16, -0.05], [0.178 * (buff ? 1.08 : 1), 0.05], [0.2 * sh, 0.16], [0.214 * sh, 0.25], [0.207 * sh, 0.305], [0.178 * sh, 0.345], [0.122, 0.374], [0.06, 0.392]], 24), coat, chest, 0, 0, 0, 0.012, [1, 1, cz]);
    if (fem) for (const sx of [1, -1]) part(ell(0.07, 0.06, 0.05), coat, chest, sx * 0.068, 0.2, 0.072, 0.008);
    if (s.fat) { part(ell(0.215, 0.2, 0.2), coat, spine, 0, 0.1, 0.07, 0.012); part(ell(0.2, 0.15, 0.17), coat, chest, 0, 0.06, 0.06, 0.011); } // a round belly
    if (buff) {
      // a tight tee over a fighter's build: pecs and the line of the abs
      for (const sx of [1, -1]) part(ell(0.1, 0.075, 0.06), coat, chest, sx * 0.085, 0.23, 0.1, 0.009);
      for (const y of [0.04, 0.1, 0.16]) for (const sx of [1, -1]) part(ell(0.04, 0.03, 0.022), coat, spine, sx * 0.045, y, 0.085, 0.006);
    }
    // ---- what the torso wears
    if (s.top === 'longcoat' || s.top === 'uniform') {
      // the front closure and a few buttons
      const bx = s.buttons === 'side' ? -0.07 : 0;
      part(new THREE.BoxGeometry(0.012, 0.34, 0.008), trim, chest, bx, 0.17, 0.13 * (cz / 0.62) + 0.002, 0);
      if (s.buttons === 'center' || s.buttons === 'side') for (const y of [0.3, 0.21, 0.12, 0.03]) part(ell(0.012, 0.012, 0.007), s.buttons === 'side' ? gold : gold, chest, bx + (s.buttons === 'side' ? -0.025 : 0.016), y, 0.134 * (cz / 0.62), 0);
    }
    if (shirt) {
      // an open collar over the throat, a chest pocket, the placket
      for (const sx of [1, -1]) { const c = part(new THREE.BoxGeometry(0.095, 0.06, 0.012), coat, chest, sx * 0.052, 0.36, 0.105, 0.006); c.rotation.set(-0.55, sx * 0.45, sx * 0.55); }
      part(new THREE.BoxGeometry(0.06, 0.07, 0.006), coat2, chest, 0.085, 0.24, 0.128, 0.004);
      part(new THREE.BoxGeometry(0.01, 0.3, 0.006), coat2, chest, 0, 0.15, 0.131, 0);
      part(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 14), skin, chest, 0, 0.36, 0.06, 0.004, [1, 1, 0.6]);
    }
    if (s.top === 'hoodjacket') {
      // a thick red scarf, the hood behind it, the zip
      const ring = part(new THREE.TorusGeometry(0.135, 0.065, 10, 26), trim, chest, 0, 0.365, -0.006, 0.011); ring.rotation.x = Math.PI / 2; ring.scale.set(1.08, 0.88, 1);
      const tail = part(capsule(0.05, 0.04, 0.2, 12), trim, chest, 0.07, 0.33, 0.11, 0.009, [1, 1, 0.45]); tail.rotation.set(0.25, 0, 0.18);
      const hood = part(new THREE.SphereGeometry(0.2, 18, 12, 0, TAU, 0, Math.PI / 2), this.mat(s.trim, { side: THREE.DoubleSide }), chest, 0, 0.3, -0.15, 0.011); hood.rotation.x = -2.0; hood.scale.set(1, 0.8, 0.8);
      part(new THREE.BoxGeometry(0.012, 0.3, 0.008), this.mat(0x8a8a94), chest, 0, 0.16, 0.13, 0);
      for (const sx of [1, -1]) part(new THREE.BoxGeometry(0.075, 0.05, 0.01), coat2, spine, sx * 0.075, 0.1, 0.1, 0.004);
    }
    // the radius of the chest and the waist at a height (the lathes above), for things that lie on the clothes
    const CP = [[0.16, -0.05], [0.178 * (buff ? 1.08 : 1), 0.05], [0.2 * sh, 0.16], [0.214 * sh, 0.25], [0.207 * sh, 0.305], [0.178 * sh, 0.345], [0.122, 0.374]];
    const WP = [[0.168, -0.03], [0.156, 0.05], [0.147, 0.14], [0.156, 0.23], [0.17, 0.3]];
    const rAt = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][1] || i === P.length - 1) return lerp(P[i - 1][0], P[i][0], (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1])); };
    // something flat lying on the front (or the back) of the chest or the waist, turned to face out
    const onBody = (geo, mat, w, x, y, out, back, o) => {
      const onC = w === chest, zk = onC ? cz : wz, r = rAt(onC ? CP : WP, y) + 0.012 + (out || 0);
      const z = Math.sqrt(Math.max(0, r * r - x * x)) * zk * (back ? -1 : 1);
      const m = part(geo, mat, w, x, y, z, o === undefined ? 0 : o); m.rotation.y = Math.atan2(x, z / (zk * zk)); return m;
    };
    const backZ = y => -(rAt(CP, y) + 0.012) * cz;
    if (hoodie) {
      // a hoodie: the hood lying behind the neck, a ribbed neck, the drawstrings, and a pouch pocket (or a zip)
      const hood = part(new THREE.SphereGeometry(0.2, 18, 12, 0, TAU, 0, Math.PI / 2), coatD, chest, 0, 0.3, -0.15, 0.011); hood.rotation.x = -2.0; hood.scale.set(1, 0.8, 0.8);
      const ring = part(new THREE.TorusGeometry(0.1, 0.028, 8, 24), coat, chest, 0, 0.372, -0.006, 0.009); ring.rotation.x = Math.PI / 2; ring.scale.set(1.08, 0.86, 1);
      const sm = this.mat(s.trim);
      for (const sx of [1, -1]) onBody(capsule(0.007, 0.006, 0.12, 6), sm, chest, sx * 0.04, 0.33, 0.006);
      if (s.zip) { const zm = this.mat(0x8a8a94); onBody(new THREE.BoxGeometry(0.01, 0.34, 0.006), zm, chest, 0, 0.17, 0.001); onBody(new THREE.BoxGeometry(0.01, 0.3, 0.006), zm, spine, 0, 0.13, 0.001); }
      else onBody(new THREE.BoxGeometry(0.22, 0.11, 0.012), coat, spine, 0, 0.09, 0.004, false, 0.006);
    }
    if (polo) {
      // a school polo: a checked collar folded down, a short placket with two buttons
      const pl = this.mat(0xffffff, { map: plaidTex(s.coat2) });
      const band = part(new THREE.TorusGeometry(0.085, 0.02, 6, 22), pl, chest, 0, 0.378, 0.004, 0.006); band.rotation.x = Math.PI / 2; band.scale.set(1.06, 0.9, 1);
      for (const sx of [1, -1]) { const c = part(new THREE.BoxGeometry(0.1, 0.06, 0.012), pl, chest, sx * 0.056, 0.352, 0.1 * (cz / 0.62), 0.006); c.rotation.set(-0.6, sx * 0.4, sx * 0.5); }
      onBody(new THREE.BoxGeometry(0.032, 0.1, 0.006), pl, chest, 0, 0.29, 0.001);
      for (const y of [0.315, 0.265]) onBody(ell(0.008, 0.008, 0.005), this.mat(0xe8e6e0), chest, 0, y, 0.006);
    }
    if (jacket) {
      // an open short-sleeved jacket over a black tee: the tee down the middle, a dark edge and a dark collar
      const inner = this.mat(s.coat2), edge = this.mat(s.trim);
      // the opening: wide at the collar, narrowing to the waist
      const v = new THREE.Shape(); v.moveTo(-0.04, -0.18); v.lineTo(0.04, -0.18); v.lineTo(0.085, 0.18); v.lineTo(-0.085, 0.18); v.closePath();
      onBody(new THREE.ShapeGeometry(v), inner, chest, 0, 0.15, 0.004).rotation.x = 0.085; // leaning out with the chest
      onBody(new THREE.BoxGeometry(0.08, 0.3, 0.006), inner, spine, 0, 0.13, 0.0);
      // the dark collar laid flat over the shoulders
      for (const sx of [1, -1]) { const c = part(new THREE.BoxGeometry(0.09, 0.05, 0.012), edge, chest, sx * 0.07, 0.36, 0.085 * (cz / 0.62), 0.006); c.rotation.set(-0.75, sx * 0.5, sx * 0.62); }
      part(new THREE.TorusGeometry(0.075, 0.014, 6, 20), inner, chest, 0, 0.375, 0.01, 0).rotation.x = Math.PI / 2;
    }
    if (s.stains) {
      // what he spilled and never washed out
      const st = this.mat(s.stain);
      for (const [w, x, y, r] of s.stains) for (const [dx, dy, k] of [[0, 0, 1], [r * 0.7, -r * 0.4, 0.6], [-r * 0.5, r * 0.5, 0.5], [r * 0.2, -r * 1.1, 0.35]]) onBody(ell(r * k, r * k * 0.8, 0.005), st, w === 's' ? spine : chest, x + dx, y + dy, 0.002);
    }
    if (s.nameTag) onBody(new THREE.PlaneGeometry(0.1, 0.0375), this.mat(0xffffff, { map: nameTagTex(s.nameTag, s.coat) }), chest, 0.08, 0.245, 0.004);
    if (s.pendant) {
      // a spiral medallion on a cord (for hypnotising people)
      const cord = this.mat(0x2a2a30);
      for (const sx of [1, -1]) { const c = onBody(new THREE.CylinderGeometry(0.004, 0.004, 0.17, 5), cord, chest, sx * 0.03, 0.28, 0.003); c.rotation.z = -sx * 0.36; }
      const disc = onBody(new THREE.CylinderGeometry(0.036, 0.036, 0.008, 22), this.mat(0xffffff, { map: SPIRAL_TEX }), chest, 0, 0.19, 0.01, false, 0.004); disc.rotation.x = Math.PI / 2;
    }
    if (s.pack || s.blockPack) {
      // a backpack (or a pixel block worn as one), its straps over the shoulders
      const pm = this.mat(s.pack || 0x2a2d36), bz = backZ(0.16);
      if (s.blockPack) part(new THREE.BoxGeometry(0.3, 0.3, 0.3), this.mat(0xffffff, { map: pixelTex() }), chest, 0, 0.16, bz - 0.15, 0.011);
      else { part(ell(0.16, 0.2, 0.08, true), pm, chest, 0, 0.15, bz - 0.06, 0.011); part(ell(0.11, 0.07, 0.04, true), pm, chest, 0, 0.04, bz - 0.13, 0.008); }
      for (const sx of [1, -1]) {
        onBody(new THREE.BoxGeometry(0.038, 0.3, 0.012), pm, chest, sx * 0.105, 0.17, 0.004, false, 0.004);
        part(new THREE.BoxGeometry(0.042, 0.02, 0.26), pm, chest, sx * 0.105, 0.35, 0, 0.004);
      }
      if (s.milk) {
        // a carton of milk in the side pocket
        const cm = this.mat(0xf6f6f2);
        part(new THREE.BoxGeometry(0.05, 0.08, 0.05), cm, chest, 0.17, 0.05, bz - 0.06, 0.006);
        const roof = part(new THREE.CylinderGeometry(0.001, 0.037, 0.03, 4, 1), this.mat(0x3f7fd8), chest, 0.17, 0.105, bz - 0.06, 0.005); roof.rotation.y = Math.PI / 4;
        onBody(new THREE.BoxGeometry(0.03, 0.02, 0.002), this.mat(0x3f7fd8), chest, 0.17, 0.05, 0, true);
      }
    }
    if (s.sack) {
      // a loot sack over his shoulder: knotted at the neck, a patch, a rope across his chest
      const km = this.mat(s.sack), bz = backZ(0.16);
      part(ell(0.2, 0.24, 0.17, true), km, chest, -0.05, 0.14, bz - 0.15, 0.012);
      part(new THREE.ConeGeometry(0.05, 0.1, 10), km, chest, -0.08, 0.41, bz - 0.12, 0.008);
      part(new THREE.TorusGeometry(0.03, 0.01, 6, 14), this.mat(0x6a4a26), chest, -0.08, 0.37, bz - 0.12, 0).rotation.x = Math.PI / 2;
      // (on the chest, not the bag: the bag is merged into the chest's mesh when the body is baked)
      const sign = part(new THREE.PlaneGeometry(0.16, 0.16), this.mat(0xffffff, { map: lootTex(), transparent: true, depthWrite: false }), chest, -0.03, 0.14, bz - 0.15 - 0.176, 0);
      sign.rotation.y = Math.PI; sign.renderOrder = 2;
      const rope = onBody(new THREE.BoxGeometry(0.024, 0.48, 0.012), this.mat(0x6a4a26), chest, 0, 0.17, 0.004, false, 0.004); rope.rotation.z = -0.62;
    }
    if (s.liftBelt) {
      // a wide lifting belt and its buckle
      part(lathe([[0.168, -0.04], [0.176, -0.025], [0.176, 0.055], [0.162, 0.07]], 24), this.mat(s.liftBelt), spine, 0, 0, 0, 0.009, [1.03, 1, wz * 1.05]);
      onBody(new THREE.BoxGeometry(0.06, 0.05, 0.014), gold, spine, 0, 0.015, 0.012, false, 0.004);
    }
    if (tee && s.chains) {
      // a chain slung across the chest
      const link = new THREE.TorusGeometry(0.013, 0.0045, 4, 8), cm = this.mat(0x7c828c);
      const th = Math.atan2(0.02 - 0.34, 0.21 + 0.2);
      for (let i = 0; i < 17; i++) { const t = i / 16; const m = part(link, cm, chest, lerp(-0.2, 0.21, t), lerp(0.34, 0.02, t), lerp(0.23, 0.165, t), 0); m.scale.set(1.5, 1, 1); m.rotation.order = 'ZYX'; m.rotation.set(i % 2 ? Math.PI / 2 : 0, 0, th); }
    }
    if (tee && !polo && !jacket) part(new THREE.TorusGeometry(0.075, 0.014, 6, 20), coat2, chest, 0, 0.375, 0.01, 0).rotation.x = Math.PI / 2; // the tee's neckline
    if (s.sash) {
      // a sash knotted at the hip, its tails hanging
      const sm = this.mat(s.sash, { side: THREE.DoubleSide });
      this.tails = [];
      for (const [x, l] of [[0.07, 0.42], [0.11, 0.36]]) {
        const t = new THREE.Group(); t.position.set(tee ? 0.02 + (x - 0.07) : x, 0.05, 0.12); hips.add(t);
        const g = new THREE.PlaneGeometry(0.07, l); g.translate(0, -l / 2, 0);
        part(g, sm, t, 0, 0, 0, 0); this.tails.push(t);
      }
      part(new THREE.TorusGeometry(0.174, 0.028, 6, 26), sm, hips, 0, 0.06, 0, 0).rotation.x = Math.PI / 2;
      part(ell(0.04, 0.035, 0.025), sm, hips, tee ? 0.03 : 0.08, 0.06, 0.125, 0.006);
    }
    if (s.belt && s.skirt) for (const sx of [1, -1]) part(new THREE.BoxGeometry(0.03, 0.3, 0.01), this.mat(s.belt), chest, sx * 0.07, 0.05, 0.128, 0);
    if (gi || robe) {
      // a wrapped front: the two edges cross into a V at the chest (a white under-collar on the robe)
      const edge = robe ? this.mat(s.coat2) : coat2;
      if (gi) for (const sx of [1, -1]) { const c = part(new THREE.BoxGeometry(0.024, 0.2, 0.008), edge, chest, sx * 0.05, 0.29, 0.122 * (cz / 0.62) + 0.002, 0); c.rotation.set(-0.3, 0, sx * 0.5); }
      part(new THREE.TorusGeometry(0.172, 0.03, 6, 26), robe ? this.mat(0x2a2830) : edge, hips, 0, 0.07, 0, 0, [1, 0.72, 1]).rotation.x = Math.PI / 2; // the waist tie
    }
    if (robe) {
      // the orange sash cloth: across the chest from the left shoulder, a panel hanging down the side
      const km = this.mat(s.trim, { side: THREE.DoubleSide });
      const band = part(new THREE.BoxGeometry(0.075, 0.5, 0.02), km, chest, -0.01, 0.17, 0.122 * (cz / 0.62) + 0.012, 0.005); band.rotation.set(-0.12, 0, -0.62);
      const back = part(new THREE.BoxGeometry(0.075, 0.5, 0.02), km, chest, 0.0, 0.17, -0.122 * (cz / 0.62) - 0.01, 0.005); back.rotation.set(0.12, 0, 0.62);
      const pad = part(new THREE.BoxGeometry(0.1, 0.03, 0.17), km, chest, 0.17 * sh, 0.335, 0, 0.005); pad.rotation.z = -0.35;
      const g = new THREE.PlaneGeometry(0.2, 0.62); g.translate(0, -0.31, 0);
      const hang = part(g, km, hips, -0.17, 0.1, 0.05, 0); hang.rotation.set(0.04, -1.25, 0.04);
      for (const y of [-0.15, -0.32, -0.49]) { const st = part(new THREE.BoxGeometry(0.2, 0.012, 0.004), this.mat(0x7a3a12), hang, 0, y, 0.004, 0); void st; }
    }
    // ---- neck and collar
    const neck = G('neck', chest, 0, 0.37, 0);
    part(capsule(0.052, 0.058, 0.07, 12), skin, neck, 0, 0.075, 0, 0.008);
    if (robe) part(lathe([[0.075, -0.04], [0.08, 0.03], [0.083, 0.07]], 20, 0.25, TAU - 0.5), this.mat(s.coat2, { side: THREE.DoubleSide }), neck, 0, 0, 0.012, 0.006); // the white under-collar
    if (s.collar === 'tall') part(lathe([[0.1, -0.02], [0.103, 0.06], [0.106, 0.13]], 22, 0.32, TAU - 0.64), coatD, neck, 0, 0.0, 0.004, 0.01);
    if (s.collar === 'tall' && s.buttons === 'collar') part(ell(0.012, 0.012, 0.008), this.mat(0x9a96a6), neck, 0.03, 0.08, 0.1, 0);
    if (s.collar === 'flare') {
      // a high collar folded open at the throat
      part(lathe([[0.1, -0.03], [0.108, 0.05], [0.13, 0.13], [0.155, 0.2]], 22, 0.5, TAU - 1.0), coatD, neck, 0, 0, 0.004, 0.01);
      part(lathe([[0.155, 0.2], [0.16, 0.205]], 22, 0.5, TAU - 1.0), this.mat(s.trim, { side: THREE.DoubleSide }), neck, 0, 0, 0.004, 0);
    }
    if (s.ruff) { const r = part(new THREE.TorusGeometry(0.112, 0.062, 10, 26), this.mat(s.ruff), neck, 0, 0.02, 0.004, 0.011); r.rotation.x = Math.PI / 2; r.scale.set(1.18, 1.08, 1); }
    if (s.cape) {
      // a spotted cloth over the shoulders, open a little at the front
      const tex = canvasTex(256, 128, (g, w, h) => {
        g.fillStyle = '#' + new THREE.Color(s.cape).getHexString(); g.fillRect(0, 0, w, h);
        let seed = 7; const R = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
        g.fillStyle = '#' + new THREE.Color(s.capeSpot).getHexString();
        for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, rx = 5 + R() * 11, ry = 4 + R() * 8; g.beginPath(); g.ellipse(x, y, rx, ry, R() * 3, 0, TAU); g.fill(); }
      });
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const cm = this.mat(0xffffff, { map: tex, side: THREE.DoubleSide });
      part(lathe([[0.15, 0.38], [0.25, 0.345], [0.34, 0.27], [0.41, 0.15], [0.45, 0.04]], 26, 0.32, TAU - 0.64), cm, chest, 0, 0, -0.01, 0.011, [1, 1, 0.82]);
    }
    // ---- head
    const R = 0.174, jaw = fem ? 0.4 : 0.34;
    const head = G('head', neck, 0, 0.085, 0);
    const hc = new THREE.Group(); hc.position.set(0, 0.15, 0.006); head.add(hc);
    if (fem) hc.scale.set(0.96, 0.97, 0.97);
    part(shapeHead(new THREE.SphereGeometry(R, 32, 24), R, jaw), skin, hc, 0, 0, 0, 0.012);
    for (const x of [R * 0.9, -R * 0.9]) part(ell(0.022, 0.036, 0.03), skin, hc, x, -0.014, -0.008, 0.006);
    this.headC = hc; this.R = R;
    this.buildFace(hc, R, jaw);
    this.buildHair(hc, R, hair, hairD);
    // a point on the front of the head (shapeHead's shape) at x, y, pushed out a little
    const headPt = (x, y, out) => { const y0 = y < 0 ? y / 1.16 : y, ny = y0 / R, kx = 0.94 * (ny < 0 ? 1 + ny * jaw : 1), kz = ny < 0 ? 1 + ny * 0.12 : 1, x0 = x / kx; return new V3(x, y, Math.sqrt(Math.max(0, R * R - x0 * x0 - y0 * y0)) * kz + (out || 0)); };
    if (s.cheekbones) {
      // big cheekbones, kept apart from the baked head so they can swell for a blow (cheekPop)
      this.cheeks = [1, -1].map(sx => {
        const p = headPt(sx * 0.128, -0.04, -0.03), g = new THREE.Group(); g.position.copy(p); g.userData.sep = true; hc.add(g);
        part(ell(0.05, 0.034, 0.04, true), skin, g, 0, 0, 0, 0.008); g.userData.sx = sx; return g;
      });
    }
    if (s.crown) {
      // a little gold crown (one step above 조바오), tipped to one side
      const gm = this.mat(0xf2c230, { side: THREE.DoubleSide }), cr = new THREE.Group(); cr.position.set(0.035, R * 1.24, -0.01); cr.rotation.set(-0.1, 0, -0.28); hc.add(cr);
      part(new THREE.CylinderGeometry(0.07, 0.064, 0.045, 18, 1, true), gm, cr, 0, 0, 0, 0.007);
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; part(new THREE.ConeGeometry(0.02, 0.05, 6), gm, cr, Math.sin(a) * 0.066, 0.045, Math.cos(a) * 0.066, 0.006); }
      part(ell(0.013, 0.013, 0.008), this.mat(0xd8323c), cr, 0, 0.002, 0.07, 0);
    }
    if (s.pot) {
      // a dark clay pot sitting on the crown, light glaze running down from its lip
      const pm = this.mat(s.pot, { side: THREE.DoubleSide });
      part(lathe([[0.1, 0], [0.15, 0.06], [0.16, 0.12], [0.12, 0.2], [0.085, 0.25], [0.1, 0.285], [0.092, 0.29]], 22), pm, hc, 0, R * 0.82, -0.01, 0.01);
      const dm = this.mat(s.potDrip);
      part(new THREE.TorusGeometry(0.096, 0.012, 6, 22), dm, hc, 0, R * 0.82 + 0.285, -0.01, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; part(capsule(0.012, 0.01, 0.05 + (i % 3) * 0.025, 6), dm, hc, Math.sin(a) * 0.1, R * 0.82 + 0.27, Math.cos(a) * 0.1 - 0.01, 0); }
    }
    // ---- arms
    const fore = s.forearm ? this.mat(s.forearm) : null; // 정죠고: grey-white forearms and hands
    const sleeveUp = tee ? skin : coat, sleeveLow = fore || (s.bands || tee || shirt || s.wraps ? skin : coat), handM = fore || skin;
    const arm = (side, pre, x, y, z) => {
      const sx = side === 'l' ? 1 : -1;
      const shj = G(side + pre + 'Sh', chest, x * sx, y, z);
      part(ell(0.07 * Math.max(1, armK * 0.92), 0.072 * Math.max(1, armK * 0.92), 0.07 * Math.max(1, armK * 0.92)), coat, shj, 0, -0.01, 0, 0.011);
      part(capsule(0.068 * armK, 0.057 * armK, 0.3, 16), sleeveUp, shj, 0, 0, 0, 0.011);
      if (tee && !s.sleeveless) part(capsule(0.078 * armK, 0.074 * armK, 0.11, 16), coat, shj, 0, 0.004, 0, 0.011); // short sleeve
      if (s.stripes) { const sm = this.mat(s.stripes); part(new THREE.BoxGeometry(0.012, 0.26, 0.03), sm, shj, sx * 0.066 * armK, -0.15, 0, 0.003); } // stripes down the sleeve
      if (buff) part(ell(0.06 * armK * 0.9, 0.08, 0.055), sleeveUp, shj, 0, -0.12, 0.03, 0.006); // biceps
      const el = G(side + pre + 'El', shj, 0, -0.3, 0);
      part(capsule(0.056 * armK, 0.046 * armK, 0.265, 16), sleeveLow, el, 0, 0, 0, 0.011);
      if (s.stripes) part(new THREE.BoxGeometry(0.012, 0.22, 0.026), this.mat(s.stripes), el, sx * 0.054 * armK, -0.12, 0, 0.003);
      if (shirt) { const cuff = part(new THREE.TorusGeometry(0.058 * armK, 0.02, 8, 18), coat, el, 0, -0.02, 0, 0.006); cuff.rotation.x = Math.PI / 2; }
      if (s.wristbands) { const b = part(new THREE.TorusGeometry(0.047 * armK, 0.016, 6, 18), this.mat(s.wristbands), el, 0, -0.235, 0, 0.004); b.rotation.x = Math.PI / 2; b.scale.set(1, 1, 2.4); }
      if (jacket) { const e = part(new THREE.TorusGeometry(0.078 * armK, 0.008, 6, 18), this.mat(s.trim), shj, 0, -0.105, 0, 0); e.rotation.x = Math.PI / 2; }
      if (s.bands) for (const y of [-0.08, -0.15, -0.2]) { const b = part(new THREE.TorusGeometry(0.053, 0.01, 6, 18), ink, el, 0, y, 0, 0); b.rotation.x = Math.PI / 2; }
      else if (s.wraps) {
        // a puffed sleeve ending at the elbow, the forearm bound in cloth strips
        part(ell(0.09 * armK, 0.08, 0.09 * armK), coat, el, 0, 0.02, 0, 0.009);
        const wm = this.mat(s.wraps);
        for (let i = 0; i < 6; i++) { const b = part(new THREE.TorusGeometry(0.052 * armK - i * 0.0012, 0.012, 6, 18), wm, el, 0, -0.04 - i * 0.037, 0, 0.004); b.rotation.set(Math.PI / 2 + (i % 2 ? 0.12 : -0.12), 0, 0); }
      }
      else if (robe) part(lathe([[0.062 * armK, -0.02], [0.078 * armK, -0.15], [0.096 * armK, -0.26]], 16), coatD, el, 0, 0, 0, 0.009); // a wide sleeve
      else if (!tee && !shirt) part(lathe([[0.052 * armK, -0.265], [0.055 * armK, -0.215]], 16), coat2, el, 0, 0, 0, 0.008);
      if (s.armband && side === 'l' && !pre) { const b = part(new THREE.TorusGeometry(0.074 * armK, 0.022, 6, 18), this.mat(s.armband), shj, 0, -0.13, 0, 0.004); b.rotation.x = Math.PI / 2; b.scale.set(1, 1, 1.8); } // 코윤's red band on the left arm
      const ha = G(side + pre + 'Ha', el, 0, -0.27, 0);
      ha.scale.setScalar(armK > 1.1 ? 1.12 : 1);
      const hm = s.leftGlove && side === 'l' && !pre ? this.mat(s.leftGlove) : handM; // 코윤: the left hand, gloved in poison
      part(HAND.palm, hm, ha, 0, 0, 0, 0.007);
      const fing = part(HAND.fing, hm, ha, 0, -0.07, 0.004, 0.007); fing.rotation.x = -0.45;
      if (s.claws) part(HAND.nail, ink, fing, 0, -0.058, 0.006, 0);
      const th = part(HAND.thumb, hm, ha, sx * 0.04, -0.022, 0.012, 0.006); th.rotation.z = sx * 0.55; th.rotation.x = -0.3;
      const hd = new THREE.Object3D(); hd.position.set(0, -0.07, 0.03); ha.add(hd); this.hand[side + pre] = hd;
      return shj;
    };
    for (const side of ['l', 'r']) arm(side, '', 0.222 * sh, 0.31, 0);
    // 슥하율's second pair (진화 4단계): lower on the ribs, hidden until he changes (Fighter.setFour)
    if (s.arms4) { this.arms2 = ['l', 'r'].map(side => arm(side, '2', 0.2 * sh, 0.14, -0.015)); for (const g of this.arms2) g.visible = false; }
    // ---- legs
    const baggy = !!s.baggy;
    for (const side of ['l', 'r']) {
      const sx = side === 'l' ? 1 : -1;
      const hp = G(side + 'Hip', hips, 0.098 * sx * (fem ? 1.04 : 1), -0.06, 0);
      part(capsule(0.094 * legK * (baggy ? 1.14 : 1), 0.072 * legK * (baggy ? 1.16 : 1), 0.45, 16), legM, hp, 0, 0, 0, 0.011);
      const kn = G(side + 'Kn', hp, 0, -0.45, 0);
      const bootM = s.boots ? this.mat(s.boots) : null;
      part(capsule(0.072 * legK * (baggy ? 1.2 : 1), 0.056 * legK * (baggy ? 1.3 : 1), 0.42, 16), bootM || (s.shorts ? skin : legM), kn, 0, 0, 0, 0.011);
      if (s.shorts) { // basketball shorts end just over the knee; tall white socks
        part(lathe([[0.1 * legK, 0.06], [0.104 * legK, -0.04]], 16), legM, kn, 0, 0, 0, 0.008);
        part(lathe([[0.06 * legK, -0.3], [0.058 * legK, -0.42]], 16), this.mat(0xf2f2f2), kn, 0, 0, 0, 0.006);
      }
      if (baggy && !s.wraps) part(lathe([[0.085 * legK, -0.43], [0.08 * legK, -0.36], [0.07 * legK, -0.3]], 16), legM, kn, 0, 0, 0, 0.009); // the hem gathered at the ankle
      if (s.wraps) {
        // trousers bloused over bound shins
        part(ell(0.1 * legK, 0.07, 0.1 * legK), legM, kn, 0, -0.17, 0, 0.009);
        const wm = this.mat(s.wraps);
        for (let i = 0; i < 5; i++) { const b = part(new THREE.TorusGeometry(0.06 - i * 0.002, 0.013, 6, 18), wm, kn, 0, -0.24 - i * 0.04, 0, 0.004); b.rotation.set(Math.PI / 2 + (i % 2 ? 0.1 : -0.1), 0, 0); }
      }
      if (bootM) { part(lathe([[0.079, -0.02], [0.081, 0.03]], 16), bootM, kn, 0, -0.03, 0, 0.006); for (let i = 0; i < 4; i++) part(new THREE.BoxGeometry(0.04, 0.006, 0.006), this.mat(0x2a2a30), kn, 0, -0.1 - i * 0.07, 0.068, 0); }
      const an = G(side + 'An', kn, 0, -0.43, 0);
      part(ell(0.056, 0.04, 0.125), bootM || shoe, an, 0, -0.04, 0.045, 0.01);
      part(new THREE.BoxGeometry(0.1, 0.02, 0.24), this.mat(0x1a1a1e), an, 0, -0.07, 0.045, 0.006);
      for (const [y, z] of [[-0.08, -0.06], [-0.08, 0.16]]) { const m = new THREE.Object3D(); m.position.set(0, y, z); an.add(m); this.marks.push(m); }
      const km = new THREE.Object3D(); km.position.set(0, 0, 0.075); kn.add(km); this.marks.push(km);
    }
    // ---- what hangs from the waist
    if (robe) {
      // the robe falls nearly to the ankles
      this.skirt = new THREE.Group(); this.skirt.position.set(0, 0.06, 0); hips.add(this.skirt);
      part(lathe([[0.3, -0.86], [0.26, -0.55], [0.21, -0.2], [0.185, 0]], 22), coatD, this.skirt, 0, 0, 0, 0.011, [1, 1, 0.78]);
    } else if (s.top === 'longcoat') {
      this.skirt = new THREE.Group(); this.skirt.position.set(0, 0.06, 0); hips.add(this.skirt);
      for (const [t0, tl] of [[0.22, Math.PI - 0.22], [Math.PI, Math.PI - 0.22]]) {
        part(lathe([[0.27, -0.6], [0.24, -0.4], [0.2, -0.15], [0.185, 0]], 16, t0 + Math.PI / 2, tl), coatD, this.skirt, 0, 0, 0, 0.011, [1, 1, 0.74]);
      }
    } else if (s.skirt) {
      this.skirt = new THREE.Group(); this.skirt.position.set(0, 0.07, 0); hips.add(this.skirt);
      part(lathe([[0.31, -0.7], [0.27, -0.45], [0.21, -0.15], [0.185, 0]], 24), this.mat(s.skirt, { side: THREE.DoubleSide }), this.skirt, 0, 0, 0, 0.011, [1, 1, 0.8]);
    } else if (s.top === 'uniform' || s.top === 'hoodjacket' || hoodie || polo || jacket) {
      // the jacket's hem over the hips
      part(lathe([[0.205, -0.15], [0.19, -0.06], [0.176, 0.02]], 22), coatD, hips, 0, 0.08, 0, 0.01, [1, 1, 0.72]);
      if (jacket) part(new THREE.BoxGeometry(0.1, 0.15, 0.006), this.mat(s.coat2), hips, 0, 0.0, 0.141, 0).rotation.x = -0.08; // the tee under the open front
    }
    if (s.scabbard) { const sc = part(new THREE.BoxGeometry(0.03, 0.03, 0.78), this.mat(0x111116), hips, 0.19, -0.02, 0.02, 0.006); sc.rotation.set(0.5, 0.2, 0.15); }
    if (s.makeover) {
      // 야동's 풀메이크업 변신: a long wig, a dress over the clothes, a ribbon and blush — built now, shown by setMakeover
      const M = s.makeover, sep = parent => { const g = new THREE.Group(); g.userData.sep = true; g.visible = false; parent.add(g); return g; };
      const wigM = this.mat(M.wig), wigD = this.mat(M.wig, { side: THREE.DoubleSide }), dress = this.mat(M.dress, { side: THREE.DoubleSide }), dress2 = this.mat(M.dress2);
      const wig = sep(hc);
      part(new THREE.SphereGeometry(R * 1.16, 24, 14, 0, TAU, 0, Math.PI * 0.46), wigM, wig, 0, 0.014, -0.004, 0.01, [1.02, 1.06, 1.05]);
      part(fringeGeo(R, { phi: 1.2, top: 0.14, bot: 0.05, teeth: 9, notch: 0.5, sweep: 0.04, lens: [0.9, 1, 0.95, 1, 0.9, 1, 0.95, 1, 0.9], r: 1.13 }), wigD, wig, 0, 0, 0, 0.009);
      for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 3.6; lock(wig, wigM, V(Math.sin(a) * 0.16, 0.05, -Math.cos(a) * 0.12 - 0.02), V(Math.sin(a) * 0.3, -1, -0.35), 0.5 + (i % 3) * 0.06, 0.07, 0); }
      for (const sx of [1, -1]) lock(wig, wigM, V(sx * 0.16, 0.04, 0.05), V(sx * 0.12, -1, 0.08), 0.42, 0.06, 0);
      const bow = sep(hc); bow.position.set(0.1, R * 1.05, 0.02); bow.rotation.z = -0.4;
      for (const sx of [1, -1]) part(ell(0.06, 0.04, 0.025), this.mat(M.ribbon), bow, sx * 0.05, 0, 0, 0.006);
      part(ell(0.02, 0.02, 0.02), this.mat(M.ribbon), bow, 0, 0, 0, 0.005);
      const blush = sep(hc);
      for (const sx of [1, -1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.026, 14), new THREE.MeshBasicMaterial({ color: M.blush, transparent: true, opacity: 0.55, depthWrite: false })); b.position.copy(headPt(sx * 0.09, -0.05, 0.006)); b.rotation.y = sx * 0.55; b.renderOrder = 4; blush.add(b); }
      const lips = new THREE.Mesh(new THREE.CircleGeometry(0.018, 12), new THREE.MeshBasicMaterial({ color: 0xd81e4a, transparent: true, opacity: 0.85, depthWrite: false })); lips.scale.set(1.5, 0.6, 1); lips.position.copy(headPt(0, -0.105, 0.007)); lips.renderOrder = 4; blush.add(lips);
      const top = sep(chest);
      part(lathe(CP.map(([r, y]) => [r * 1.07, y]), 24), dress2, top, 0, 0, 0, 0.011, [1, 1, cz * 1.06]);
      for (const sx of [1, -1]) { const st = part(new THREE.BoxGeometry(0.03, 0.2, 0.012), dress2, top, sx * 0.08, 0.3, 0, 0); st.scale.z = 1; }
      const skirtG = sep(hips); skirtG.position.y = 0.07;
      part(lathe([[0.36, -0.62], [0.33, -0.42], [0.24, -0.15], [0.19, 0]], 26), dress, skirtG, 0, 0, 0, 0.011, [1, 1, 0.85]);
      part(lathe([[0.37, -0.64], [0.365, -0.6]], 26), this.mat(M.ribbon, { side: THREE.DoubleSide }), skirtG, 0, 0, 0, 0, [1, 1, 0.85]);
      // (V66) the 여장괴물's horns (stage 6)
      const horns = sep(hc);
      for (const sx of [1, -1]) { const h = part(new THREE.ConeGeometry(0.035, 0.16, 10), this.mat(0x5a1030), horns, sx * 0.09, R * 1.02, 0.02, 0.008); h.rotation.z = -sx * 0.45; }
      this.makeover = [wig, bow, blush, top, skirtG, horns]; this.makeoverOn = false; this.dressLvl = 0;
    }
    this.props = buildProps(this);
  },
  // 야동's 풀메이크업 변신 on or off (the wig, the dress, the ribbon and the blush; his own hair hides under the wig)
  // (V66) = 여장 stage 3, or none: through setDress, so the size and the eyes go back with it
  setMakeover(on) { this.setDress(on ? 3 : 0, true); },
  // (V66) 야동's 여장, stage by stage: 1 blush and lipstick, 2 the wig and the ribbon, 3 the dress; 4–6 the 여장괴물 grows bigger,
  // its eyes start to glow, and at 6 the horns come through (the change itself plays in doDress)
  setDress(lvl, instant) {
    if (!this.makeover) return;
    lvl = Math.max(0, Math.min(6, lvl | 0));
    if (lvl === this.dressLvl) return;
    this.dressLvl = lvl;
    const [wig, bow, blush, top, skirtG, horns] = this.makeover;
    blush.visible = lvl >= 1; wig.visible = bow.visible = lvl >= 2; top.visible = skirtG.visible = lvl >= 3; horns.visible = lvl >= 6;
    this.makeoverOn = lvl >= 3;
    this.sizeTo = [1, 1, 1, 1, 1.08, 1.16, 1.28][lvl];
    if (instant) this.applySize(this.sizeTo);
    this.eyeBase = lvl >= 5 ? (lvl - 4) * 0.45 : 0;
  },
  // the face: the portrait (default) or the painted cartoon face, with glasses only on the cartoon one
  buildFace(hc, R, jaw) {
    const s = this.s;
    const eyeY = -0.012;
    this.faceTex = { normal: drawFace(s, 'normal'), hurt: drawFace(s, 'hurt'), shout: drawFace(s, 'shout'), ko: drawFace(s, 'ko') };
    for (const t of Object.values(this.faceTex)) t.anisotropy = 4;
    this.faceMat = toon(0xffffff, { map: this.faceTex.normal, transparent: true, depthWrite: false });
    const fg = shapeHead(new THREE.SphereGeometry(R * 1.012, 26, 20, Math.PI / 2 - FACE.phi / 2, FACE.phi, FACE.th0, FACE.th1 - FACE.th0), R * 1.012, jaw);
    this.toonFace = new THREE.Mesh(fg, this.faceMat); this.toonFace.renderOrder = 2; hc.add(this.toonFace);
    const fid = this.faceId || this.id, meta = FACE_META && FACE_META[fid];
    if (meta && FACE_IMG[fid]) {
      this.photoMat = toon(0xffffff, { gradientMap: GRAD_SOFT, map: photoFaceTex(fid), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      this.photoFace = new THREE.Mesh(photoFaceGeo(R, jaw, eyeY), this.photoMat); this.photoFace.renderOrder = 2; hc.add(this.photoFace);
      this.photoEyeX = meta.eyeSep * FACE_K.size / 2;
    }
    if (s.glasses) {
      const gl = new THREE.Group(); gl.userData.sep = true; hc.add(gl); this.glasses = gl;
      const frame = this.mat(s.frame || 0x777777);
      const lens = new THREE.MeshBasicMaterial({ color: 0xdfefff, transparent: true, opacity: 0.05, depthWrite: false });
      for (const x of [0.06, -0.06]) {
        const rim = part(s.glasses === 'rect' ? new THREE.TorusGeometry(0.047, 0.0085, 4, 24) : new THREE.TorusGeometry(0.047, 0.0045, 6, 24), frame, gl, x, 0.004, 0.158, 0);
        rim.rotation.y = x > 0 ? 0.32 : -0.32;
        if (s.glasses === 'rect') rim.scale.set(1.14, 0.84, 1);
        const l = part(new THREE.CircleGeometry(0.045, 20), lens, gl, x, 0.004, 0.157, 0); l.rotation.y = rim.rotation.y; l.renderOrder = 3;
      }
      const br = part(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 5), frame, gl, 0, 0.012, 0.164, 0); br.rotation.z = Math.PI / 2;
      for (const x of [0.104, -0.104]) { const t = part(new THREE.BoxGeometry(0.005, 0.005, 0.14), frame, gl, x * 1.04, 0.01, 0.085, 0); t.rotation.y = x > 0 ? -0.2 : 0.2; }
    }
    this.eyeMat = new THREE.SpriteMaterial({ map: TEX.glow, color: s.eye, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    this.eyeGlows = [1, -1].map(sx => { const sp = new THREE.Sprite(this.eyeMat); sp.position.set(sx * 0.058, eyeY + 0.01, 0.17); sp.scale.set(0.09, 0.09, 1); sp.userData.sx = sx; hc.add(sp); return sp; });
    this.applyFace();
  },
  // 제웅: the cheekbones swell up for a blow and settle back (k: how big at the peak)
  cheekPop(ms, k) {
    if (!this.cheeks) return;
    const c = this.cheeks, top = k || 1.3;
    go(tween(ms || 420, (x, p) => { const s = 1 + Math.sin(Math.min(1, p * 1.5) * Math.PI) * top; for (const m of c) m.scale.setScalar(s); }, EASE.lin));
  },
  // the cheekbone nearer the target (or the head when there are none)
  cheekPos(D, out) {
    out = out || new V3();
    if (!this.cheeks) return this.headPos(out);
    let best = null, bd = Infinity; const t = D ? D.chestPos() : null, w = new V3();
    for (const m of this.cheeks) { m.getWorldPosition(w); const dd = t ? w.distanceToSquared(t) : 0; if (dd < bd) { bd = dd; best = w.clone(); } }
    return out.copy(best);
  },
  applyFace() {
    const photo = FACE_MODE.photo && !!this.photoFace;
    if (this.photoFace) this.photoFace.visible = photo;
    if (this.toonFace) this.toonFace.visible = !photo;
    if (this.glasses) this.glasses.visible = !photo;
    if (this.eyeGlows) for (const sp of this.eyeGlows) sp.position.x = sp.userData.sx * (photo ? this.photoEyeX : 0.058);
  },
  buildHair(hc, R, hair, hairD) {
    const s = this.s;
    if (s.headset) { // 예성 (V77): a gaming headset, its band over the hair and a cup on each ear
      const hm = this.mat(0x16161a), hm2 = this.mat(0x2c2c34);
      const arc = part(new THREE.TorusGeometry(R * 1.24, 0.013, 6, 26, Math.PI), hm, hc, 0, 0.0, -0.012, 0.006); arc.rotation.y = 0;
      for (const sx of [1, -1]) { const c = part(new THREE.CylinderGeometry(0.058, 0.058, 0.04, 18), hm2, hc, sx * R * 1.13, -0.02, -0.005, 0.007); c.rotation.z = Math.PI / 2; }
      const mic = part(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 5), hm, hc, R * 1.0, -0.075, 0.07, 0); mic.rotation.set(1.15, 0, 0.35);
    }
    if (s.beret) { // 코윤 (V77): a red beret, tipped to his left
      const bm = this.mat(s.beret);
      part(new THREE.SphereGeometry(R * 1.16, 26, 12, 0, TAU, 0, Math.PI * 0.32), bm, hc, R * 0.12, R * 0.22, -0.01, 0.01, [1.08, 0.62, 1.04]).rotation.z = 0.2;
      part(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 5), bm, hc, R * 0.05, R * 1.02, 0, 0);
    }
    if (s.hairStyle === 'noodle') {
      // (V5.7) 자홈's 짜파게티 머리: a dark dome under a heap of curly noodle strands, a few wavy ones hanging over the brow
      part(new THREE.SphereGeometry(R * 1.08, 24, 14, 0, TAU, 0, Math.PI * 0.46), hair, hc, 0, 0.01, -0.004, 0.01, [1.03, 1.06, 1.04]);
      let sd = 7; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      const nm = this.mat(s.noodle || 0x6b4423), curl = new THREE.TorusGeometry(R * 0.19, R * 0.05, 5, 12, Math.PI * 1.5);
      for (let i = 0; i < 46; i++) {
        const th = rr() * TAU, ph = 0.1 + rr() * 1.2;
        if (ph > 0.85 && Math.cos(th) > 0.35) continue; // the face stays clear
        const r = R * (1.1 + rr() * 0.06), m = part(curl, nm, hc, Math.sin(ph) * Math.sin(th) * r, 0.012 + Math.cos(ph) * r, -0.004 + Math.sin(ph) * Math.cos(th) * r, 0.004);
        m.rotation.set(rr() * TAU, rr() * TAU, rr() * TAU);
      }
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * R * 0.17, pts = [];
        for (let k = 0; k <= 4; k++) { const t = k / 4; pts.push(new V3(x + Math.sin(t * 9 + i) * R * 0.05, R * (0.62 - t * 0.42), R * (0.86 + t * 0.16))); }
        part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, R * 0.035, 5, false), nm, hc, 0, 0, 0, 0.003);
      }
      return;
    }
    if (s.hairStyle === 'headband') {
      // 한길 (V77, from his photo): short dark hair at the sides, the crown and forehead under a black stretch headband
      part(new THREE.SphereGeometry(R * 1.03, 28, 16, 0, TAU, 0, Math.PI * 0.44), hair, hc, 0, 0.004, -0.006, 0.008, [0.99, 1.04, 1.03]);
      part(new THREE.SphereGeometry(R * 1.025, 22, 12, Math.PI / 2 + 1.0, TAU - 2.0, Math.PI * 0.25, Math.PI * 0.32), hair, hc, 0, -0.002, -0.008, 0.008, [0.99, 1.04, 1.03]);
      part(new THREE.SphereGeometry(R * 1.075, 30, 16, 0, TAU, 0, Math.PI * 0.36), this.mat(s.band || 0x1a1e2c), hc, 0, 0.02, -0.012, 0.01, [1, 1.03, 1.04]);
      return;
    }
    if (s.hairStyle === 'bowl') {
      // a bowl cut: a thick round dome, the sides falling straight (to the ears, or with hairLen 1 to the cheeks), heavy straight bangs
      const k = s.hairLen || 0;
      part(new THREE.SphereGeometry(R * 1.13, 26, 16, 0, TAU, 0, Math.PI * 0.44), hair, hc, 0, 0.012, -0.006, 0.01, s.hairBig ? [1.14, 1.2, 1.14] : [1.03, 1.08, 1.05]); // hairBig: a big fluffy mushroom
      const prof = [[1.1, -0.02 - k * 0.08], [1.15, 0.01 - k * 0.08], [1.16, 0.0], [1.14, 0.06], [1.08, 0.11]].map(([r, y]) => new THREE.Vector2(R * r, y));
      part(new THREE.LatheGeometry(prof, 30, 0.95, TAU - 1.9), hairD, hc, 0, 0, -0.006, 0.01, [1.03, 1, 1.05]);
      part(fringeGeo(R, { phi: 1.05, top: 0.15, bot: 0.055, teeth: 11, notch: 0.82, sweep: 0, lens: [1, 0.96, 1, 1, 0.94], r: 1.11 }), hairD, hc, 0, 0, 0, 0.009);
      if (k) for (const sx of [1, -1]) lock(hc, hair, V(sx * 0.15, 0.03, 0.075), V(sx * 0.08, -1, 0.1), 0.13, 0.05, 0);
      return;
    }
    if (s.hairStyle === 'bob' || s.hairStyle === 'shaggy') {
      const shag = s.hairStyle === 'shaggy'; // 하율: the same fall of hair, never brushed
      part(new THREE.SphereGeometry(R * 1.1, 24, 14, 0, TAU, 0, Math.PI * 0.46), hair, hc, 0, 0.012, -0.004, 0.01, [1, 1.05, 1.04]);
      // the bob: a rounded fall of hair to the jaw that turns in at the ends, open at the face
      const prof = [[1.06, -0.195], [1.2, -0.18], [1.25, -0.14], [1.21, -0.08], [1.15, 0.0], [1.08, 0.07]].map(([r, y]) => new THREE.Vector2(R * r, y));
      const bob = new THREE.LatheGeometry(prof, 30, 0.95, TAU - 1.9);
      part(bob, hairD, hc, 0, 0, -0.004, 0.01, [1, 1, 1.02]);
      for (const sx of [1, -1]) lock(hc, hair, V(sx * 0.152, 0.0, 0.085), V(sx * 0.12, -1, 0.15), 0.15, 0.045, 0);
      part(fringeGeo(R, shag ? { phi: 1.0, top: 0.12, bot: 0.03, teeth: 9, notch: 0.4, sweep: 0.06, lens: [0.8, 1, 0.7, 0.95, 0.85, 1, 0.75, 0.9, 0.8] } : FRINGE.bob), hairD, hc, 0, 0, 0, 0.009);
      if (shag) for (let i = 0; i < 11; i++) { const a = 1.0 + (TAU - 2.0) * i / 10; lock(hc, hair, V(Math.sin(a) * R * 1.16, -0.11 + (i % 3) * 0.035, Math.cos(a) * R * 1.16), V(Math.sin(a) * 0.6, -1, Math.cos(a) * 0.6), 0.08 + (i % 2) * 0.05, 0.045, 0); }
      return;
    }
    if (s.hairStyle === 'longTied') {
      // long hair: heavy bangs, a fall down the back, a knot tied up behind the crown
      part(new THREE.SphereGeometry(R * 1.1, 24, 14, 0, TAU, 0, Math.PI * 0.45), hair, hc, 0, 0.012, -0.004, 0.01, [0.99, 1.05, 1.03]);
      part(new THREE.SphereGeometry(R * 1.09, 20, 14, Math.PI / 2 + 1.0, TAU - 2.0, Math.PI * 0.25, Math.PI * 0.55), hairD, hc, 0, -0.005, -0.006, 0.01, [0.99, 1.05, 1.03]);
      part(fringeGeo(R, { phi: 1.2, top: 0.13, bot: 0.03, teeth: 9, notch: 0.55, sweep: 0, lens: [0.8, 0.95, 1, 0.9, 1, 0.95, 1, 0.9, 0.8] }), hairD, hc, 0, 0, 0, 0.009);
      for (const sx of [1, -1]) { lock(hc, hair, V(sx * 0.152, 0.04, 0.05), V(sx * 0.12, -1, 0.06), 0.24, 0.05, 0); lock(hc, hair, V(sx * 0.16, 0.02, -0.02), V(sx * 0.2, -1, -0.05), 0.3, 0.06, 0); }
      for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.2; lock(hc, hair, V(Math.sin(a) * 0.15, 0.05 + Math.abs(Math.sin(a)) * 0.01, -Math.cos(a) * 0.14), V(Math.sin(a) * 0.35, -1, -0.32), 0.42 + (i % 3) * 0.05, 0.065, 0); }
      part(new THREE.SphereGeometry(0.055, 14, 10), hair, hc, 0, 0.165, -0.1, 0.008, [1, 0.9, 1]);
      part(new THREE.TorusGeometry(0.04, 0.012, 6, 14), this.mat(0x2a2a30), hc, 0, 0.14, -0.085, 0).rotation.x = 1.0;
      for (const [dx, dz] of [[0.6, -0.4], [-0.5, -0.6], [0.1, -1]]) lock(hc, hair, V(0, 0.19, -0.12), V(dx, 0.5, dz), 0.1, 0.04, 0);
      return;
    }
    if (s.ahoge) {
      // one strand that never lies down
      const b1 = V(0.01, R * 1.1, 0.03), d1 = V(0.2, 1, 0.45).normalize();
      lock(hc, hair, b1, d1, 0.09, 0.035, 0); lock(hc, hair, b1.clone().addScaledVector(d1, 0.08), V(1, -0.25, 0.35), 0.07, 0.026, 0);
    }
    if (s.hairStyle === 'buzz') {
      // a close crop: a cap that follows the skull, with a soft hairline
      part(new THREE.SphereGeometry(R * 1.03, 28, 16, 0, TAU, 0, Math.PI * 0.33), hair, hc, 0, 0.006, -0.006, 0.008, [0.99, 1.04, 1.03]);
      part(new THREE.SphereGeometry(R * 1.025, 22, 12, Math.PI / 2 + 1.0, TAU - 2.0, Math.PI * 0.25, Math.PI * 0.3), hair, hc, 0, -0.002, -0.008, 0.008, [0.99, 1.04, 1.03]);
      return;
    }
    const H = HAIR[s.hairStyle] || HAIR.messy;
    const crop = s.hairStyle === 'crop', big = s.hairStyle === 'gojo';
    const capR = crop ? 1.06 : big ? 1.13 : 1.1, capT = crop ? 0.4 : 0.43;
    part(new THREE.SphereGeometry(R * capR, 24, 14, 0, TAU, 0, Math.PI * capT), hair, hc, 0, 0.012, -0.004, 0.01, [0.98, 1.05, 1.02]);
    part(new THREE.SphereGeometry(R * (capR - 0.01), 20, 14, Math.PI / 2 + 1.05, TAU - 2.1, Math.PI * 0.25, Math.PI * (crop ? 0.4 : big ? 0.55 : 0.5)), hairD, hc, 0, -0.005, -0.006, 0.01, [0.98, 1.05, 1.02]);
    const k = big ? 1.06 : 1;
    if (FRINGE[s.hairStyle]) part(fringeGeo(R, FRINGE[s.hairStyle]), hairD, hc, 0, 0, 0, 0.009);
    else for (const [x, y, z, dx, dy, dz, l, w] of H.fringe) lock(hc, hair, V(x * k, y * k, z * k), V(dx, dy, dz), l, w, 0, true);
    const tk = crop || s.hairStyle === 'neat' ? 1.05 : 1.35, wk = crop || s.hairStyle === 'neat' ? 1.1 : 1.25;
    for (const [x, y, z, dx, dy, dz, l, w] of H.tufts) lock(hc, hair, V(x * k, y * k, z * k), V(dx, dy, dz), l * tk, w * wk, 0.3);
    if (!crop && s.hairStyle !== 'neat') for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.32 + i * 0.17) + (i % 2 ? 0.05 : -0.05), ring = R * 1.02;
      const base = V(Math.cos(a) * ring * 0.95, 0.075 + (i % 3) * 0.015, -Math.abs(Math.sin(a)) * ring * 0.2 - Math.sin(a) * ring * 0.75);
      lock(hc, hair, base, V(Math.cos(a) * 0.9, -0.55 + (i % 2) * 0.2, -Math.sin(a) * 0.9), 0.12 * (big ? 1.25 : 1.05), 0.06 * (big ? 1.15 : 1), 0.2);
    }
    if (!crop) for (const sx of [1, -1]) lock(hc, hair, V(sx * 0.152 * k, 0.04, 0.04), V(sx * 0.15, -1, 0.1), big ? 0.14 : 0.11, 0.036, 0);
  }
});
