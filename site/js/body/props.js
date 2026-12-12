'use strict';
/* ---------- weapons: each one hangs from the right hand ---------- */
function buildProps(f, mats) {
  const P2 = {};
  const steel = f.mat(0xd9dee8), dark = f.mat(0x1a1a20), gold = f.mat(0xc9a24a), wood = f.mat(0xd8bf8e), wrap = f.mat(0xefe8d8), red = f.mat(0xa8202a), brown = f.mat(0x6a3e1e);
  const mk = (name, build) => { const g = new THREE.Group(); g.visible = false; g.userData.sep = true; f.j.rHa.add(g); g.position.set(0, -0.06, 0.01); build(g); P2[name] = g; };
  mk('katana', g => {
    part(new THREE.CylinderGeometry(0.017, 0.017, 0.22, 8), dark, g, 0, 0, 0.0, 0.006).rotation.x = Math.PI / 2;
    const gd = part(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 14), gold, g, 0, 0, 0.115, 0.004); gd.rotation.x = Math.PI / 2;
    const b = part(new THREE.BoxGeometry(0.01, 0.034, 0.78), steel, g, 0, 0.004, 0.51, 0.005); b.rotation.x = -0.04;
    g.rotation.x = -0.15;
  });
  mk('blunt', g => {
    // 야동's stick: whatever he picked up on the way, a knot and a twig still on it
    const bark = f.mat(0x8a5f36);
    part(new THREE.CylinderGeometry(0.028, 0.022, 0.9, 7), bark, g, 0, 0, 0.32, 0.007).rotation.x = Math.PI / 2;
    part(new THREE.SphereGeometry(0.036, 6, 5), bark, g, 0, 0.01, 0.5, 0.005);
    const tw = part(new THREE.CylinderGeometry(0.008, 0.012, 0.16, 5), bark, g, 0, 0.05, 0.62, 0.004); tw.rotation.x = 0.7;
    g.rotation.x = -0.1;
  });
  // 한길's tools: a pickaxe, a lava bucket, a diamond sword (all boxy, like the blocks)
  mk('pickaxe', g => {
    part(new THREE.BoxGeometry(0.04, 0.04, 0.62), wood, g, 0, 0, 0.22, 0.006);
    const hd = f.mat(0x9fa3ad);
    part(new THREE.BoxGeometry(0.05, 0.42, 0.06), hd, g, 0, 0.02, 0.52, 0.006);
    for (const sy of [1, -1]) part(new THREE.BoxGeometry(0.05, 0.08, 0.06), hd, g, 0, sy * 0.23, 0.47, 0.005);
  });
  mk('bucket', g => {
    const tin = f.mat(0xb8bcc6), lavaM = new THREE.MeshBasicMaterial({ color: 0xff7a1a });
    part(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 10, 1, true), f.mat(0xb8bcc6, { side: THREE.DoubleSide }), g, 0, -0.16, 0.04, 0.006);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), lavaM); l.rotation.x = -Math.PI / 2; l.position.set(0, -0.07, 0.04); g.add(l);
    const h = part(new THREE.TorusGeometry(0.13, 0.008, 4, 12, Math.PI), tin, g, 0, -0.05, 0.04, 0); void h;
    g.rotation.x = 0;
  });
  mk('dsword', g => {
    const dia = f.mat(0x5ff0e6), dia2 = f.mat(0x2fc4bc);
    part(new THREE.BoxGeometry(0.04, 0.04, 0.2), wood, g, 0, 0, 0, 0.006);
    part(new THREE.BoxGeometry(0.2, 0.05, 0.05), dia2, g, 0, 0, 0.12, 0.005);
    for (let i = 0; i < 5; i++) part(new THREE.BoxGeometry(0.03, 0.09 - i * 0.008, 0.17), i % 2 ? dia : dia2, g, 0, 0, 0.22 + i * 0.16, 0.005);
    g.rotation.x = -0.15;
  });
  // 대도's thief tools: a crowbar and a grappling hook
  mk('crowbar', g => {
    const iron = f.mat(0xc8322a);
    part(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), iron, g, 0, 0, 0.3, 0.006).rotation.x = Math.PI / 2;
    const k = part(new THREE.TorusGeometry(0.07, 0.018, 6, 10, Math.PI), iron, g, 0, 0.07, 0.75, 0.005); k.rotation.y = Math.PI / 2;
  });
  mk('hook', g => {
    const iron = f.mat(0x5a5e68), rope = f.mat(0xc9b07a);
    part(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), rope, g, 0, 0, 0.05, 0.004).rotation.x = Math.PI / 2;
    part(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), iron, g, 0, 0, 0.27, 0.005).rotation.x = Math.PI / 2;
    for (const a of [0, 2.1, 4.2]) { const c = part(new THREE.TorusGeometry(0.06, 0.012, 4, 8, Math.PI), iron, g, Math.cos(a) * 0.03, Math.sin(a) * 0.03, 0.38, 0.004); c.rotation.set(0, Math.PI / 2, a); }
  });
  mk('hammer', g => {
    part(new THREE.CylinderGeometry(0.016, 0.019, 0.34, 8), brown, g, 0, 0, 0.1, 0.006).rotation.x = Math.PI / 2;
    const h = part(new THREE.BoxGeometry(0.05, 0.16, 0.055), dark, g, 0, 0.03, 0.26, 0.007); void h;
    part(new THREE.BoxGeometry(0.04, 0.05, 0.05), dark, g, 0, -0.07, 0.26, 0.006).rotation.x = 0.4;
  });
  mk('sword', g => {
    part(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 8), dark, g, 0, 0, 0.0, 0.006).rotation.x = Math.PI / 2;
    const gd = part(new THREE.BoxGeometry(0.12, 0.03, 0.02), gold, g, 0, 0, 0.13, 0.004); void gd;
    part(new THREE.BoxGeometry(0.012, 0.06, 1.02), steel, g, 0, 0, 0.66, 0.006);
    const tas = part(new THREE.ConeGeometry(0.035, 0.16, 6), wrap, g, 0, 0, -0.19, 0.005); tas.rotation.x = -Math.PI / 2;
  });
  mk('staff', g => {
    // 유운: three linked rods; the outer two swing like a flail while it is used
    const seg = (parent, z) => { const s = new THREE.Group(); s.position.z = z; parent.add(s); part(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), red, s, 0, 0, 0.17, 0.006).rotation.x = Math.PI / 2; for (const zz of [0.02, 0.32]) part(new THREE.CylinderGeometry(0.024, 0.024, 0.025, 8), gold, s, 0, 0, zz, 0).rotation.x = Math.PI / 2; return s; };
    const a = seg(g, -0.08), b = seg(a, 0.36), c = seg(b, 0.36);
    g.userData.links = [b, c];
  });
  mk('dagger', g => {
    part(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 8), dark, g, 0, 0, 0, 0.006).rotation.x = Math.PI / 2;
    part(new THREE.BoxGeometry(0.01, 0.04, 0.32), steel, g, 0, 0, 0.24, 0.005);
    const pr = part(new THREE.BoxGeometry(0.01, 0.02, 0.12), steel, g, 0, 0.03, 0.34, 0.004); pr.rotation.x = 0.35;
    const pr2 = part(new THREE.BoxGeometry(0.01, 0.02, 0.12), steel, g, 0, -0.03, 0.34, 0.004); pr2.rotation.x = -0.35;
  });
  mk('pole', g => {
    // 하예성's staff: a long rod held near its middle, gold caps and grip bands at both ends
    const rod = f.mat(0x5a2a1c);
    part(new THREE.CylinderGeometry(0.022, 0.022, 1.7, 10), rod, g, 0, 0, 0.2, 0.006).rotation.x = Math.PI / 2;
    for (const z of [-0.65, 1.05]) {
      part(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), gold, g, 0, 0, z + (z < 0 ? -0.0 : 0.0), 0.005).rotation.x = Math.PI / 2;
      part(new THREE.SphereGeometry(0.032, 10, 8), gold, g, 0, 0, z + (z < 0 ? -0.04 : 0.04), 0.005);
      part(new THREE.CylinderGeometry(0.026, 0.026, 0.1, 10), dark, g, 0, 0, z + (z < 0 ? 0.09 : -0.09), 0.004).rotation.x = Math.PI / 2;
    }
    g.rotation.x = -0.1;
  });
  // 익배's phone (he looks at it while 대하율 fights)
  mk('phone', g => { const ph = phoneMesh(); ph.rotation.x = -0.5; ph.position.set(0, -0.02, 0.06); g.add(ph); });
  // 야동's lipstick: a gold tube with a red tip
  mk('lipstick', g => {
    part(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 10), gold, g, 0, 0, 0.02, 0.005).rotation.x = Math.PI / 2;
    part(new THREE.CylinderGeometry(0.017, 0.019, 0.05, 10), f.mat(0xd81e4a), g, 0, 0, 0.09, 0.004).rotation.x = Math.PI / 2;
  });
  // 홍찬's selfie stick with his phone on the end
  mk('selfie', g => {
    part(new THREE.CylinderGeometry(0.012, 0.016, 0.9, 8), f.mat(0x2a2a30), g, 0, 0, 0.42, 0.005).rotation.x = Math.PI / 2;
    const ph = new THREE.Group(); ph.position.set(0, 0.02, 0.88); ph.rotation.x = -0.2; g.add(ph);
    part(new THREE.BoxGeometry(0.08, 0.15, 0.014), f.mat(0xe8e2d4), ph, 0, 0, 0, 0.005);
    part(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 10), dark, ph, 0.02, 0.05, -0.01, 0).rotation.x = Math.PI / 2;
  });
  // 호창's basketball, in his hand
  mk('ball', g => { const b = ballMesh(0.15); b.position.set(0, -0.03, 0.1); g.add(b); });
  // (V77) 재규's football
  mk('soccer', g => { const b = soccerMesh(0.14); b.position.set(0, -0.03, 0.1); g.add(b); });
  // 형진's mechanical pencil
  mk('pencil', g => {
    part(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), f.mat(0x3a7ad8), g, 0, 0, 0.06, 0.004).rotation.x = Math.PI / 2;
    part(new THREE.ConeGeometry(0.012, 0.04, 8), steel, g, 0, 0, 0.19, 0).rotation.x = Math.PI / 2;
  });
  // a straw doll for 「공명」, held in the left hand
  const doll = new THREE.Group(); doll.visible = false; doll.userData.sep = true; f.j.lHa.add(doll); doll.position.set(0, -0.08, 0.04);
  const straw = f.mat(0xd8c07a);
  part(new THREE.CylinderGeometry(0.03, 0.04, 0.14, 7), straw, doll, 0, 0, 0, 0.005);
  part(new THREE.SphereGeometry(0.035, 8, 6), straw, doll, 0, 0.1, 0, 0.005);
  const arm = part(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), straw, doll, 0, 0.04, 0, 0.004); arm.rotation.z = Math.PI / 2;
  P2.doll = doll;
  void mats;
  return P2;
}
