'use strict';
/* ---------- 조바오: the panda body and the gorilla form ---------- */
Object.assign(Fighter.prototype, {
  // 조바오: a round panda suit (black limbs, a white belly, sky-blue cuffs with a badge, a yellow armband) and his own head
  buildPanda() {
    const s = this.s, B = this.B, G = this.G.bind(this);
    const skin = this.mat(s.skin, { gradientMap: GRAD_SOFT }), hair = this.mat(s.hair), hairD = this.mat(s.hair, { side: THREE.DoubleSide });
    const fur = this.mat(s.fur), belly = this.mat(s.belly), cuff = this.mat(s.cuff), band = this.mat(s.band), claw = this.mat(s.claw), pad = this.mat(0x2c2d36);
    this.panda = { fur, belly, cuff, furC: new THREE.Color(s.fur), bellyC: new THREE.Color(s.belly) };
    const hips = G('hips', this.body, 0, 0.97, 0);
    part(ell(0.27, 0.2, 0.23, true), fur, hips, 0, -0.07, -0.01, 0.012);
    const spine = G('spine', hips, 0, 0.06, 0);
    // the belly: a great white ball in front, black fur round the back
    part(ell(0.37, 0.35, 0.33, true), belly, spine, 0, 0.11, 0.06, 0.013); // 조바오: rounder than ever
    part(ell(0.32, 0.3, 0.24, true), fur, spine, 0, 0.15, -0.06, 0.012);
    const chest = G('chest', spine, 0, 0.24, 0);
    part(ell(0.33 * B.sh, 0.2, 0.25, true), fur, chest, 0, 0.22, -0.03, 0.013);
    part(ell(0.28, 0.22, 0.21, true), belly, chest, 0, 0.1, 0.1, 0.012);
    const neck = G('neck', chest, 0, 0.37, 0);
    part(capsule(0.06, 0.07, 0.06, 12), skin, neck, 0, 0.07, 0, 0.008);
    part(new THREE.TorusGeometry(0.085, 0.03, 8, 20), fur, neck, 0, 0.0, 0, 0.008).rotation.x = Math.PI / 2;
    const R = 0.18, jaw = 0.18;
    const head = G('head', neck, 0, 0.085, 0);
    const hc = new THREE.Group(); hc.position.set(0, 0.15, 0.01); head.add(hc);
    hc.scale.set(1.06, 1, 1); // a round, full face
    part(shapeHead(new THREE.SphereGeometry(R, 32, 24), R, jaw), skin, hc, 0, 0, 0, 0.012);
    for (const x of [R * 0.92, -R * 0.92]) part(ell(0.024, 0.038, 0.03), skin, hc, x, -0.014, -0.008, 0.006);
    this.headC = hc; this.R = R;
    this.buildFace(hc, R, jaw);
    this.buildHair(hc, R, hair, hairD);
    for (const side of ['l', 'r']) {
      const sx = side === 'l' ? 1 : -1;
      const shj = G(side + 'Sh', chest, 0.27 * sx, 0.28, 0);
      part(ell(0.12, 0.12, 0.12, true), fur, shj, 0, -0.01, 0, 0.012);
      part(capsule(0.11, 0.095, 0.29, 18), fur, shj, 0, 0, 0, 0.012);
      if (side === 'l') { const b = part(new THREE.TorusGeometry(0.104, 0.024, 8, 22), band, shj, 0, -0.08, 0, 0.006); b.rotation.x = Math.PI / 2; }
      const el = G(side + 'El', shj, 0, -0.29, 0);
      part(capsule(0.095, 0.085, 0.25, 18), fur, el, 0, 0, 0, 0.012);
      // the sky-blue cuff with its badge
      part(lathe([[0.099, -0.25], [0.104, -0.17], [0.1, -0.09]], 20), cuff, el, 0, 0, 0, 0.008);
      const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), new THREE.MeshBasicMaterial({ map: PANDA_BADGE, transparent: true, depthWrite: false }));
      badge.position.set(0, -0.17, 0.104); badge.renderOrder = 2; el.add(badge);
      const ha = G(side + 'Ha', el, 0, -0.27, 0);
      part(ell(0.085, 0.08, 0.075, true), fur, ha, 0, -0.04, 0.01, 0.01);
      part(ell(0.05, 0.04, 0.02, true), pad, ha, 0, -0.06, 0.06, 0);
      for (let k = 0; k < 4; k++) { const c = part(new THREE.ConeGeometry(0.012, 0.045, 6), claw, ha, (k - 1.5) * 0.034, -0.11, 0.04, 0); c.rotation.x = Math.PI * 0.85; }
      this.hand[side] = new THREE.Object3D(); this.hand[side].position.set(0, -0.08, 0.04); ha.add(this.hand[side]);
    }
    for (const side of ['l', 'r']) {
      const sx = side === 'l' ? 1 : -1;
      const hp = G(side + 'Hip', hips, 0.13 * sx, -0.08, 0);
      part(capsule(0.135, 0.11, 0.43, 18), fur, hp, 0, 0, 0, 0.012);
      const kn = G(side + 'Kn', hp, 0, -0.45, 0);
      part(capsule(0.11, 0.1, 0.4, 18), fur, kn, 0, 0, 0, 0.012);
      const an = G(side + 'An', kn, 0, -0.43, 0);
      part(ell(0.1, 0.06, 0.15, true), fur, an, 0, -0.035, 0.05, 0.011);
      part(ell(0.075, 0.012, 0.11, true), pad, an, 0, -0.07, 0.06, 0);
      for (let k = 0; k < 4; k++) { const c = part(new THREE.ConeGeometry(0.012, 0.05, 6), claw, an, (k - 1.5) * 0.036, -0.05, 0.19, 0); c.rotation.x = Math.PI / 2; }
      for (const [y, z] of [[-0.085, -0.06], [-0.085, 0.17]]) { const m = new THREE.Object3D(); m.position.set(0, y, z); an.add(m); this.marks.push(m); }
      const km = new THREE.Object3D(); km.position.set(0, 0, 0.1); kn.add(km); this.marks.push(km);
    }
    this.props = buildProps(this);
  },
  // 조바오's cores: 'gorilla' bulks him up and darkens the fur; 'panda' puts him back
  setForm(form) {
    if (!this.panda) return;
    const P = this.panda, g = form === 'gorilla';
    this.form = form;
    P.fur.color.set(g ? 0x0e0d12 : this.s.fur);
    P.belly.color.set(g ? 0x6c6a74 : this.s.belly);
    P.cuff.color.set(g ? 0xff5fa2 : this.s.cuff);
    const k = g ? 1.16 : 1;
    for (const jn of ['chest', 'spine']) for (const c of this.j[jn].children) if (c.userData.baked) c.scale.set(k, g ? 1.06 : 1, k);
    for (const sd of ['lSh', 'rSh']) this.j[sd].scale.setScalar(g ? 1.2 : 1);
    this.eyeMat.color.set(g ? 0xff3048 : this.s.eye);
    this.glowEyes = g ? 0.6 : 0;
  }
});
