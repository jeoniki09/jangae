'use strict';
/* ---------- 리카 (kind 'spirit'): this game's own design ---------- */
Object.assign(Fighter.prototype, {
  // 리카: a towering spirit that trails off into smoke below the waist (this game's own design)
  buildSpirit() {
    const s = this.s, G = this.G.bind(this);
    const skin = this.mat(s.skin, { emissive: new THREE.Color(0x5a2c9a) }), dark = this.mat(0x1d1428), wisp = this.mat(0xc9b8f0, { emissive: new THREE.Color(0x3a1a6a) });
    const hips = G('hips', this.body, 0, 0.97, 0);
    const tail = new THREE.ConeGeometry(0.26, 1.0, 14, 1, true); tail.rotateX(Math.PI); tail.translate(0, -0.42, 0);
    part(tail, this.mat(s.skin, { side: THREE.DoubleSide, transparent: true, opacity: 0.55, emissive: new THREE.Color(0x6a2ca0) }), hips, 0, 0, 0, 0);
    part(new THREE.SphereGeometry(0.22, 14, 10), skin, hips, 0, 0, 0, 0.012, [1, 0.8, 0.8]);
    const spine = G('spine', hips, 0, 0.06, 0);
    part(new THREE.CylinderGeometry(0.17, 0.21, 0.32, 14), skin, spine, 0, 0.13, 0, 0.012, [1, 1, 0.78]);
    const chest = G('chest', spine, 0, 0.26, 0);
    part(new THREE.SphereGeometry(0.36, 18, 14), skin, chest, 0, 0.24, 0, 0.013, [1.05, 0.82, 0.72]);
    for (const sx of [1, -1]) part(new THREE.SphereGeometry(0.14, 12, 10), skin, chest, sx * 0.31, 0.36, 0, 0.012);
    const neck = G('neck', chest, 0, 0.44, 0.05);
    part(new THREE.CylinderGeometry(0.075, 0.1, 0.16, 10), skin, neck, 0, 0.05, 0, 0.01);
    const head = G('head', neck, 0, 0.12, 0.02);
    const hc = new THREE.Group(); hc.position.set(0, 0.15, 0.02); head.add(hc);
    part(new THREE.SphereGeometry(0.17, 18, 14), skin, hc, 0, 0, 0, 0.012, [0.86, 1.22, 0.96]);
    // a smooth dark mask with two glowing eyes and nothing else
    part(new THREE.SphereGeometry(0.155, 18, 12, Math.PI / 2 - 0.85, 1.7, Math.PI * 0.26, Math.PI * 0.42), dark, hc, 0, 0.0, 0.03, 0, [0.9, 1.2, 1]);
    this.eyeMat = new THREE.SpriteMaterial({ map: TEX.glow, color: s.eye, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    this.eyeGlows = [0.055, -0.055].map(x => { const sp = new THREE.Sprite(this.eyeMat); sp.position.set(x, 0.035, 0.175); sp.scale.set(0.12, 0.07, 1); hc.add(sp); return sp; });
    // long wisps of hair streaming back
    for (const [x, y, z, dx, dy, dz, l, w] of [[0, 0.17, -0.04, 0, 0.4, -1, 0.5, 0.07], [0.09, 0.14, -0.05, 0.45, 0.2, -1, 0.46, 0.06], [-0.09, 0.14, -0.05, -0.45, 0.2, -1, 0.46, 0.06],
      [0.12, 0.05, -0.06, 0.6, -0.3, -1, 0.55, 0.06], [-0.12, 0.05, -0.06, -0.6, -0.3, -1, 0.55, 0.06], [0, 0.02, -0.14, 0, -0.5, -1, 0.6, 0.07], [0.06, -0.06, -0.12, 0.3, -0.8, -1, 0.5, 0.05], [-0.06, -0.06, -0.12, -0.3, -0.8, -1, 0.5, 0.05]])
      lock(hc, wisp, V(x, y, z), V(dx, dy, dz), l, w, 0);
    this.headC = hc;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xb04cff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.set(1.6, 1.9, 1); glow.position.set(0, 0.2, 0); chest.add(glow); this.spiritGlow = glow;
    for (const side of ['l', 'r']) {
      const sx = side === 'l' ? 1 : -1;
      const shj = G(side + 'Sh', chest, 0.33 * sx, 0.36, 0);
      part(limb(0.09, 0.065, 0.44, 12), skin, shj, 0, 0, 0, 0.012);
      const el = G(side + 'El', shj, 0, -0.44, 0);
      part(new THREE.SphereGeometry(0.075, 10, 8), skin, el, 0, 0, 0, 0.011);
      part(limb(0.068, 0.055, 0.42, 12), skin, el, 0, 0, 0, 0.012);
      const ha = G(side + 'Ha', el, 0, -0.42, 0);
      part(new THREE.SphereGeometry(0.085, 10, 8), skin, ha, 0, -0.04, 0, 0.011, [1.2, 1, 0.75]);
      for (let k = 0; k < 4; k++) {
        const f = part(limb(0.024, 0.016, 0.16, 6), skin, ha, (k - 1.5) * 0.034, -0.09, 0.01, 0.006);
        const c = part(new THREE.ConeGeometry(0.016, 0.09, 5), dark, f, 0, -0.2, 0, 0); c.rotation.x = Math.PI;
      }
      this.hand[side] = new THREE.Object3D(); this.hand[side].position.set(0, -0.14, 0.03); ha.add(this.hand[side]);
    }
    for (const side of ['l', 'r']) { // no legs: empty joints keep the pose code happy
      const hp = G(side + 'Hip', hips, 0, 0, 0); const kn = G(side + 'Kn', hp, 0, 0, 0); G(side + 'An', kn, 0, 0, 0);
    }
  }
});
