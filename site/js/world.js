'use strict';
/* ---------- the world around every fight: sky, lights, the floor disc, motes, rain, the domains ----------
   The arenas themselves (palettes, floors, dressing) are in arenas.js. */
const GRAD = (() => {
  const t = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 225, 225, 225, 255, 255, 255, 255, 255]), 4, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
})();
// Every cel-shaded surface (bodies, scenery) is scaled to stay under the bloom threshold (0.9):
// only effects glow, never a model. The scale keeps the hue (no grey clipping on bright skin or white cloth).
const CAP_GLSL = 'float capM = max(max(gl_FragColor.r, gl_FragColor.g), gl_FragColor.b); if (capM > 0.86) gl_FragColor.rgb *= 0.86 / capM;\n#include <tonemapping_fragment>';
function capLight(m) {
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', CAP_GLSL); };
  m.customProgramCacheKey = () => 'cap';
  return m;
}
const toon = (color, extra) => capLight(new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: GRAD }, extra || {})));
// (V5.3) the fighters' own surfaces: a thin cool edge light where they turn away from the camera (a cel-shaded rim), so a body
// reads against any floor — added before the cap, so it never lifts a model into the glow
const RIM_GLSL = 'float rimF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); gl_FragColor.rgb += vec3(0.42, 0.48, 0.66) * (smoothstep(0.62, 0.8, rimF) * 0.3);\n';
function capRim(m) {
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', RIM_GLSL + CAP_GLSL); };
  m.customProgramCacheKey = () => 'caprim';
  return m;
}
const toonRim = (color, extra) => capRim(new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: GRAD }, extra || {})));
const OUTL = new THREE.MeshBasicMaterial({ color: 0x05060a, side: THREE.BackSide });

// sky: a gradient dome
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x070a18) }, mid: { value: new THREE.Color(0x1a1733) }, bot: { value: new THREE.Color(0x2b1d33) } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.05 ? mix(mid, top, smoothstep(0.05, 0.6, h)) : mix(bot, mid, smoothstep(-0.2, 0.05, h)); gl_FragColor = vec4(c, 1.); }'
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), skyMat);
scene.add(sky);
scene.fog = new THREE.Fog(0x14121f, 28, 120);
// (V83) a geometry made of just these positions (the stars, the rain)
function posGeo(p) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); return g; }
const stars = (() => {
  const n = 1400, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random(), v = rnd(0.05, 1), th = u * TAU, r = 260, ph = Math.acos(v);
    p[i * 3] = r * Math.sin(ph) * Math.cos(th); p[i * 3 + 1] = r * Math.cos(ph); p[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const g = posGeo(p);
  const m = new THREE.PointsMaterial({ color: 0xdfe6ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.7, fog: false, depthWrite: false });
  const pts = new THREE.Points(g, m); scene.add(pts); return pts;
})();
const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xdfe4ff, fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
moon.scale.set(60, 60, 1); moon.position.set(-120, 120, -200); scene.add(moon);

// lights
const hemi = new THREE.HemisphereLight(0x9aa6d8, 0x1e1c2a, 0.66); scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff1e0, 0.68); key.position.set(-6, 12, 8); scene.add(key);
const flashLight = new THREE.PointLight(0xffffff, 0, 22, 2); scene.add(flashLight);
// coloured light that follows whoever is powering up (one per side is enough)
const rims = [new THREE.PointLight(0xffffff, 0, 14, 2), new THREE.PointLight(0xffffff, 0, 14, 2)];
for (const r of rims) scene.add(r);

/* ---------- the floor: one disc, one painted texture per arena ---------- */
const groundMat = toon(0xffffff); // setTheme() paints it
const ground = new THREE.Mesh(new THREE.CircleGeometry(18, 64), groundMat);
ground.rotation.x = -Math.PI / 2; scene.add(ground);
const outerMat = toon(0x161925);
const outer = new THREE.Mesh(new THREE.RingGeometry(18, 220, 64, 1), outerMat);
outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; scene.add(outer);
const step = new THREE.Mesh(new THREE.CylinderGeometry(18.6, 18.9, 0.35, 64, 1, true), toon(0x3a3f50));
step.position.y = -0.1; scene.add(step);

const themeObj = {};
function themeGroup(id) {
  if (!themeObj[id]) { themeObj[id] = THEMES[id](); themeObj[id].visible = false; scene.add(themeObj[id]); }
  return themeObj[id];
}

// drifting motes in the air (dust, embers, maple leaves, snow, fireflies: coloured and moved by the arena)
const motes = (() => {
  const n = 320, p = new Float32Array(n * 3), c = new Float32Array(n * 3).fill(1);
  for (let i = 0; i < n; i++) { p[i * 3] = rnd(-16, 16); p[i * 3 + 1] = rnd(0.2, 7); p[i * 3 + 2] = rnd(-16, 16); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const m = new THREE.PointsMaterial({ color: 0xbfc8ff, size: 0.06, map: TEX.dot, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true });
  const pts = new THREE.Points(g, m); scene.add(pts); return pts;
})();
// how the motes move per arena: up is the drift (negative falls), sway sideways, blink for fireflies
const MOTE = Object.assign({
  base: { up: 0.25, size: 0.06, op: 0.55, add: true, sway: 0.08 },
  swords: { up: -0.18, size: 0.06, op: 0.55, add: true, sway: 0.08 },
  volcano: { up: 0.15, size: 0.05, op: 0.4, add: true, sway: 0.12 }
}, ARENA_MOTE);
let moteNow = MOTE.base;
function moteStyle(id) {
  moteNow = MOTE[id] || MOTE.base;
  const m = motes.material;
  m.size = moteNow.size; m.opacity = moteNow.op;
  const b = moteNow.add ? THREE.AdditiveBlending : THREE.NormalBlending;
  if (m.blending !== b) { m.blending = b; m.needsUpdate = true; }
  if (!moteNow.blink) { motes.geometry.attributes.color.array.fill(1); motes.geometry.attributes.color.needsUpdate = true; }
}
const rain = (() => {
  const n = 420, p = new Float32Array(n * 6);
  const g = posGeo(p);
  const m = new THREE.LineBasicMaterial({ color: 0xaab8e8, transparent: true, opacity: 0.32, depthWrite: false });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.visible = false; scene.add(l);
  l.userData.seed = Array.from({ length: n }, () => ({ x: rnd(-22, 22), y: rnd(0, 16), z: rnd(-22, 22), v: rnd(16, 24) }));
  return l;
})();

/* ---------- domains: the world itself changes ---------- */
const domMesh = (geo, mat, parent, x, y, z, ry, o) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; parent.add(m); if (o !== false) { const ol = new THREE.Mesh(geo, OUTL); ol.scale.setScalar(1.03); m.add(ol); } return m; };
// 쓰레기장 (하율): a heap of rubbish rises behind its owner — bags, bins, boxes, a skip
const shrine = new THREE.Group(); shrine.visible = false; scene.add(shrine);
(() => {
  const bag = toon(0x1c1e22), bag2 = toon(0x2a4a24), bin = toon(0x4a6a3a), lid = toon(0x3a5a2e), box = toon(0x9a7448), skip = toon(0x2f6a3e), rust = toon(0x6a4a2a);
  const sph = new THREE.SphereGeometry(1, 12, 10);
  // the skip in the middle, overflowing
  domMesh(new THREE.BoxGeometry(7, 3, 4), skip, shrine, 0, 1.5, 0);
  domMesh(new THREE.BoxGeometry(7.4, 0.3, 4.4), rust, shrine, 0, 3.05, 0);
  for (let i = 0; i < 26; i++) {
    const a = rnd(0, TAU), r = rnd(0, 6.5), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.7;
    const h = Math.max(0, 3.4 - r * 0.45);
    const m = domMesh(sph, i % 3 ? bag : bag2, shrine, x, h + rnd(0.4, 1), z, rnd(0, TAU)); m.scale.set(rnd(0.7, 1.2), rnd(0.6, 0.9), rnd(0.7, 1.1));
  }
  for (let i = 0; i < 10; i++) { const a = rnd(0, TAU), r = rnd(3, 7); domMesh(new THREE.BoxGeometry(rnd(0.8, 1.5), rnd(0.6, 1.2), rnd(0.8, 1.4)), box, shrine, Math.cos(a) * r, rnd(0.4, 2.4), Math.sin(a) * r * 0.7, rnd(0, TAU)); }
  for (const [x, z] of [[-5.2, 2.6], [5.4, 2.2], [-3, 3.2], [4, -2.6]]) { domMesh(new THREE.CylinderGeometry(0.7, 0.6, 1.8, 12), bin, shrine, x, 0.9, z); domMesh(new THREE.CylinderGeometry(0.78, 0.78, 0.2, 12), lid, shrine, x + 0.2, 1.95, z, 0.3).rotation.z = 0.25; }
  // a haze of smell over it
  const eye = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.smoke || TEX.glow, color: 0x9aae3a, transparent: true, opacity: 0.5, depthWrite: false }));
  eye.scale.set(16, 9, 1); eye.position.set(0, 5, 0); shrine.add(eye); shrine.userData.eye = eye;
})();
// 모루 지옥 (한길): anvils stand all round the fight and more hang over it on chains
const voidRings = (() => {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const spots = []; // [x, y, z, turn, size]
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; spots.push([Math.cos(a) * 15.2, 0, Math.sin(a) * 15.2, -a + Math.PI / 2, 1.7]); }
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd(-0.1, 0.1), r = 4 + (i % 3) * 3.5; spots.push([Math.cos(a) * r, 9 + (i % 4) * 1.5, Math.sin(a) * r, rnd(0, TAU), 1.1 + (i % 2) * 0.3]); }
  const horn = new THREE.ConeGeometry(0.25, 0.6, 10); horn.rotateZ(-Math.PI / 2); horn.translate(0.85, 0, 0);
  const parts = [[new THREE.BoxGeometry(0.9, 0.22, 0.6), 0x3a3d45, 0.11], [new THREE.BoxGeometry(0.45, 0.3, 0.38), 0x4a4e58, 0.37], [new THREE.BoxGeometry(1.1, 0.28, 0.55), 0x4a4e58, 0.66], [horn, 0x4a4e58, 0.68], [new THREE.BoxGeometry(1.11, 0.03, 0.56), 0x8a909c, 0.8]];
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new V3(), pp = new V3();
  for (const [geo, col, y] of parts) {
    geo.translate(0, y, 0);
    const im = new THREE.InstancedMesh(geo, toon(col), spots.length);
    spots.forEach(([x, yy, z, ry, s], i) => { e.set(0, ry, 0); q.setFromEuler(e); sc.setScalar(s); pp.set(x, yy, z); M.compose(pp, q, sc); im.setMatrixAt(i, M); });
    G.add(im);
  }
  // the chains the high ones hang from
  const hung = spots.filter(p => p[1] > 0), chain = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 20, 5), toon(0x2a2c32), hung.length);
  hung.forEach(([x, yy, z, , s], i) => { q.identity(); sc.set(1, 1, 1); pp.set(x, yy + 0.82 * s + 10, z); M.compose(pp, q, sc); chain.setMatrixAt(i, M); });
  G.add(chain);
  return G;
})();
// 소인국 (홍림): a toy town springs up out of the ground — little houses with red roofs everywhere
const swordField = (() => {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const list = [];
  for (let i = 0; i < 70; i++) { const a = rnd(0, TAU), r = Math.sqrt(rnd(0.08, 1)) * 16.5; list.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, rx: 0, rz: 0, ry: rnd(0, TAU), s: rnd(0.6, 1.1) }); }
  const wall = (() => { const g = new THREE.BoxGeometry(0.7, 0.55, 0.6); g.translate(0, 0.275, 0); return g; })();
  const roof = (() => { const g = new THREE.ConeGeometry(0.58, 0.45, 4); g.rotateY(Math.PI / 4); g.translate(0, 0.77, 0); return g; })();
  const door = (() => { const g = new THREE.BoxGeometry(0.16, 0.26, 0.02); g.translate(0, 0.13, 0.31); return g; })();
  const mk = (geo, mat) => { const m = new THREE.InstancedMesh(geo, mat, list.length); G.add(m); return m; };
  const meshes = [mk(wall, toon(0xf4ecd8)), mk(roof, toon(0xd84a3a)), mk(door, toon(0x6a4a2a))];
  G.userData = { list, meshes, M: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), s: new V3(), p: new V3() };
  return G;
})();
function placeSwords(rise) {
  const U = swordField.userData;
  U.list.forEach((o, i) => {
    U.e.set(o.rx, o.ry, o.rz); U.q.setFromEuler(U.e); U.s.setScalar(o.s * Math.max(0.001, rise)); U.p.set(o.x, 0, o.z);
    U.M.compose(U.p, U.q, U.s);
    for (const m of U.meshes) m.setMatrixAt(i, U.M);
  });
  for (const m of U.meshes) m.instanceMatrix.needsUpdate = true;
}
placeSwords(0);
// what the PC방 monitors show: a made-up game — a night field, a little hero facing two slimes, bars and a minimap
const PC_SCREEN_TEX = canvasTex(256, 160, (g, w, h) => {
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#16224a'); sky.addColorStop(1, '#30508a'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e8e4c8'; g.beginPath(); g.arc(200, 34, 12, 0, TAU); g.fill();
  g.fillStyle = '#2c6a3a'; g.fillRect(0, h * 0.64, w, h * 0.36); g.fillStyle = '#245a30'; for (let x = 0; x < w; x += 22) g.fillRect(x, h * 0.64, 11, 4);
  // the hero: a blocky little knight with a sword
  g.fillStyle = '#3a5ad8'; g.fillRect(64, 82, 18, 22); g.fillStyle = '#f0cdb4'; g.fillRect(66, 70, 14, 12); g.fillStyle = '#d8d8e0'; g.fillRect(84, 66, 4, 30);
  // two slimes
  for (const [x, c] of [[150, '#d84a8a'], [184, '#e0a030']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 98, 16, 12, 0, Math.PI, 0); g.fill(); g.fillRect(x - 16, 98, 32, 6); g.fillStyle = '#141414'; g.fillRect(x - 6, 92, 3, 4); g.fillRect(x + 3, 92, 3, 4); }
  g.fillStyle = '#ffe27a'; g.font = 'bold 15px sans-serif'; g.fillText('-999', 140, 70);
  // bars, a minimap, the chat box
  g.fillStyle = '#101018'; g.fillRect(8, 8, 96, 22); g.fillStyle = '#d84040'; g.fillRect(11, 11, 70, 7); g.fillStyle = '#4080e0'; g.fillRect(11, 21, 50, 6);
  g.fillStyle = 'rgba(10,12,20,.85)'; g.fillRect(w - 62, h - 54, 54, 46); g.fillStyle = '#5fd06a'; g.fillRect(w - 50, h - 30, 4, 4); g.fillStyle = '#ff5050'; g.fillRect(w - 30, h - 44, 4, 4); g.fillRect(w - 22, h - 20, 4, 4);
  g.fillStyle = 'rgba(10,12,20,.7)'; g.fillRect(8, h - 34, 120, 26); g.fillStyle = '#c8d0e0'; g.font = '10px sans-serif'; g.fillText('한 판만 더', 14, h - 23); g.fillText('ㄱㄱ', 14, h - 12);
});
// 「밤샘 피시방」 (익배): an all-night PC방 rises round the fight — rows of desks with monitors and gaming chairs,
// a wall with the shop's sign, lamps hanging low. Nothing in it glows (the screens are kept under the bloom line).
const garden = (() => {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const spots = []; // [x, z, turn]: each seat faces the middle of the fight (its chair on the inner side)
  for (const [r, n, off] of [[13.6, 22, 0], [16.4, 26, 0.12]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + off; spots.push([Math.cos(a) * r, Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a))]); }
  const part = (sx, sy, sz, x, y, z) => { const g = new THREE.BoxGeometry(sx, sy, sz); g.translate(x, y, z); return g; };
  const desk = toon(0x34343c), black = toon(0x141418), red = toon(0xc8322a), dark = toon(0x1c1c22);
  const pieces = [
    [part(1.3, 0.06, 0.62, 0, 0.76, 0), desk], [part(0.05, 0.74, 0.58, -0.62, 0.37, 0), desk], [part(0.05, 0.74, 0.58, 0.62, 0.37, 0), desk],
    [part(0.74, 0.46, 0.05, 0, 1.12, -0.2), black], [part(0.06, 0.22, 0.06, 0, 0.9, -0.18), black], [part(0.52, 0.025, 0.16, 0, 0.8, 0.08), dark],
    [part(0.56, 0.1, 0.52, 0, 0.5, 0.62), dark], [part(0.58, 0.82, 0.09, 0, 0.98, 0.9), dark], [part(0.22, 0.8, 0.1, 0, 0.98, 0.9), red], [part(0.06, 0.45, 0.06, 0, 0.23, 0.62), black]
  ];
  const scr = new THREE.PlaneGeometry(0.68, 0.4); scr.translate(0, 1.12, -0.172);
  pieces.push([scr, new THREE.MeshBasicMaterial({ map: PC_SCREEN_TEX, color: 0xc4c4c4 })]);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new V3(1.25, 1.25, 1.25), pp = new V3();
  for (const [geo, mat] of pieces) {
    const im = new THREE.InstancedMesh(geo, mat, spots.length);
    spots.forEach(([x, z, ry], i) => { e.set(0, ry, 0); q.setFromEuler(e); pp.set(x, 0, z); M.compose(pp, q, sc); im.setMatrixAt(i, M); });
    G.add(im);
  }
  // the walls round it and the shop's sign on them, three times
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(19.5, 19.5, 9, 48, 1, true), toon(0x24242e, { side: THREE.BackSide })); wall.position.y = 4.5; G.add(wall);
  const drawSign = (g2, w2, h2) => {
    g2.fillStyle = '#100e18'; g2.fillRect(0, 0, w2, h2); g2.strokeStyle = '#ff5fa2'; g2.lineWidth = 10; g2.strokeRect(10, 10, w2 - 20, h2 - 20);
    g2.font = '400 112px "Black Han Sans", sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#ffd36b'; g2.fillText('밤샘 PC방', w2 / 2, h2 * 0.44);
    g2.font = '400 40px "Black Han Sans", sans-serif'; g2.fillStyle = '#9be8ee'; g2.fillText('24시간 · 야간 정액', w2 / 2, h2 * 0.8);
  };
  const signTex = canvasTex(640, 240, drawSign);
  if (document.fonts && document.fonts.load) document.fonts.load('112px "Black Han Sans"').then(() => { drawSign(signTex.image.getContext('2d'), 640, 240); signTex.needsUpdate = true; }).catch(() => {});
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + 0.5, m = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshBasicMaterial({ map: signTex, color: 0xc8c8c8 }));
    m.position.set(Math.cos(a) * 19.3, 5.6, Math.sin(a) * 19.3); m.lookAt(0, 5.6, 0); G.add(m);
  }
  // lamps hanging over the rows
  const lamp = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.7, 0.3, 12), new THREE.MeshBasicMaterial({ color: 0xb8b0a0 }), 14);
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = i % 2 ? 15 : 11; q.identity(); pp.set(Math.cos(a) * r, 6.4, Math.sin(a) * r); sc.set(1, 1, 1); M.compose(pp, q, sc); lamp.setMatrixAt(i, M); }
  G.add(lamp);
  return G;
})();
// 헬스장 (주환): a gym rises round the fight — racks of dumbbells, squat racks, mirrors on the walls
const ironMount = (() => {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const steel = toon(0xb8bcc6), black = toon(0x1c1c22), red = toon(0xc8322a), mirror = toon(0x9fb4c8), wallM = toon(0x3a3a44);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, r = 16.5, x = Math.cos(a) * r, z = Math.sin(a) * r, ry = -a + Math.PI / 2;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
    domMesh(new THREE.BoxGeometry(4, 6, 0.4), wallM, g, 0, 3, -0.6);
    domMesh(new THREE.BoxGeometry(3.4, 3.2, 0.08), mirror, g, 0, 3.2, -0.38, 0, false);
    if (i % 2) {
      // a squat rack with a loaded bar
      for (const sx of [-1.1, 1.1]) domMesh(new THREE.BoxGeometry(0.16, 3.2, 0.16), steel, g, sx, 1.6, 0.6);
      domMesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), steel, g, 0, 2.2, 0.6).rotation.z = Math.PI / 2;
      for (const sx of [-1.35, 1.35]) domMesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 16), i % 4 === 1 ? red : black, g, sx, 2.2, 0.6).rotation.z = Math.PI / 2;
    } else {
      // a dumbbell rack
      domMesh(new THREE.BoxGeometry(3, 0.8, 0.8), black, g, 0, 0.4, 0.4);
      for (let k = 0; k < 5; k++) { const db = new THREE.Group(); db.position.set(-1.2 + k * 0.6, 0.95, 0.4); g.add(db); domMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), steel, db, 0, 0, 0).rotation.x = Math.PI / 2; for (const sz of [-0.22, 0.22]) domMesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 6), black, db, 0, 0, sz).rotation.x = Math.PI / 2; }
    }
  }
  // a ring of yellow floor tape round the lifting area
  const lava = new THREE.Mesh(new THREE.RingGeometry(12.6, 13.0, 64), new THREE.MeshBasicMaterial({ color: 0xf2c230, transparent: true, opacity: 0, depthWrite: false }));
  lava.rotation.x = -Math.PI / 2; lava.position.y = 0.04; G.add(lava); G.userData.lava = lava;
  return G;
})();

// (V66) 「오줌받아라」 (야동): a public restroom rises round the fight — tiled walls, a ring of urinals between stall walls, puddles on the floor
const toiletRoom = (() => {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const tiles = canvasTex(256, 256, (g, w) => { g.fillStyle = '#efe6c2'; g.fillRect(0, 0, w, w); g.strokeStyle = '#b8ab78'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, w); g.stroke(); g.beginPath(); g.moveTo(0, i * w / 8); g.lineTo(w, i * w / 8); g.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(14, 3);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(19.5, 19.5, 8, 48, 1, true), toon(0xffffff, { side: THREE.BackSide, map: tiles })); wall.position.y = 4; G.add(wall);
  const white = toon(0xe8ecef), steel = toon(0xa8b0b8), stallM = toon(0x6a8fb0);
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, r = 18.4, g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.rotation.y = -a - Math.PI / 2; G.add(g);
    if (i % 3 === 2) { domMesh(new THREE.BoxGeometry(0.12, 2.4, 1.6), stallM, g, 0, 1.2, 0.2); continue; } // a stall wall between the urinals
    domMesh(new THREE.CylinderGeometry(0.42, 0.32, 1.2, 14, 1, false, 0, Math.PI), white, g, 0, 1.15, 0.05).rotation.y = Math.PI;
    domMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), steel, g, 0, 2.0, -0.1, 0, false);
  }
  // puddles (kept flat and dull: nothing on the floor glows)
  const pud = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0xc8b02a, transparent: true, opacity: 0.55, depthWrite: false }), 16);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), pp = new V3(), sc = new V3();
  for (let i = 0; i < 16; i++) { const a = rnd(0, TAU), r = rnd(3, 14); pp.set(Math.cos(a) * r, 0.03 + i * 0.001, Math.sin(a) * r); const k = rnd(0.6, 1.6); sc.set(k, k * rnd(0.6, 1), 1); M.compose(pp, q, sc); pud.setMatrixAt(i, M); }
  G.add(pud);
  const drawSign = (g2, w2, h2) => { g2.fillStyle = '#fff6d0'; g2.fillRect(0, 0, w2, h2); g2.strokeStyle = '#c8a020'; g2.lineWidth = 10; g2.strokeRect(10, 10, w2 - 20, h2 - 20); g2.font = '400 104px "Black Han Sans", sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#c88a10'; g2.fillText('오줌받아라', w2 / 2, h2 * 0.46); g2.font = '400 36px "Black Han Sans", sans-serif'; g2.fillStyle = '#7a6a30'; g2.fillText('바닥 미끄러움 주의', w2 / 2, h2 * 0.82); };
  const signTex = canvasTex(640, 240, drawSign);
  if (document.fonts && document.fonts.load) document.fonts.load('104px "Black Han Sans"').then(() => { drawSign(signTex.image.getContext('2d'), 640, 240); signTex.needsUpdate = true; }).catch(() => {});
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.3, m = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.6), new THREE.MeshBasicMaterial({ map: signTex, color: 0xc8c8c8 })); m.position.set(Math.cos(a) * 19.3, 5.4, Math.sin(a) * 19.3); m.lookAt(0, 5.4, 0); G.add(m); }
  return G;
})();
// (V5.7) 「사회주의」 (코윤): a grey square rises round the fight — red banners on tall poles, grey blocks behind them,
// and the same sign three times: 모두 평등 (코윤은 조금 더 평등). Nothing in it glows.
const socialSquare = (() => {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const pole = toon(0x8a8c92), flag = toon(0xc8202a, { side: THREE.DoubleSide }), block = toon(0x7a7a82), win = toon(0x4a4a52);
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * TAU + 0.17, r = 16.2, g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.rotation.y = -a; G.add(g);
    domMesh(new THREE.CylinderGeometry(0.09, 0.11, 7.2, 8), pole, g, 0, 3.6, 0);
    const f = domMesh(new THREE.PlaneGeometry(1.9, 1.15, 6, 1), flag, g, 0.97, 6.4, 0, 0, false);
    const P = f.geometry.attributes.position; for (let k = 0; k < P.count; k++) P.setZ(k, Math.sin(P.getX(k) * 2.4 + i) * 0.12); P.needsUpdate = true; f.geometry.computeVertexNormals();
  }
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, r = rnd(23, 27), h = rnd(7, 13), w = rnd(3.5, 5.5), g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.rotation.y = -a + Math.PI / 2; G.add(g);
    domMesh(new THREE.BoxGeometry(w, h, 2.4), block, g, 0, h / 2, 0);
    for (let y = 1.4; y < h - 0.8; y += 1.6) domMesh(new THREE.BoxGeometry(w * 0.86, 0.36, 2.46), win, g, 0, y, 0, 0, false);
  }
  const drawSign = (g2, w2, h2) => {
    g2.fillStyle = '#9c1820'; g2.fillRect(0, 0, w2, h2); g2.strokeStyle = '#f2c94c'; g2.lineWidth = 10; g2.strokeRect(10, 10, w2 - 20, h2 - 20);
    g2.font = '400 112px "Black Han Sans", sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = '#ffe27a'; g2.fillText('모두 평등', w2 / 2, h2 * 0.44);
    g2.font = '400 38px "Black Han Sans", sans-serif'; g2.fillStyle = '#ffd0cc'; g2.fillText('코윤은 조금 더 평등', w2 / 2, h2 * 0.8);
  };
  const signTex = canvasTex(640, 240, drawSign);
  if (document.fonts && document.fonts.load) document.fonts.load('112px "Black Han Sans"').then(() => { drawSign(signTex.image.getContext('2d'), 640, 240); signTex.needsUpdate = true; }).catch(() => {});
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * TAU + 0.9, m = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 2.8), new THREE.MeshBasicMaterial({ map: signTex, color: 0xc8c8c8 }));
    m.position.set(Math.cos(a) * 19.6, 5.2, Math.sin(a) * 19.6); m.lookAt(0, 5.2, 0); G.add(m);
  }
  return G;
})();
// (V66) 「광대지옥」 (제웅): a red hell rises round the fight — giant pointy cheekbones jut out of the ground on every side, cracks of red in the floor
const hellPit = (() => {
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  const bone = toon(0xe8a888), tip = toon(0x8a1a1a);
  for (const [r, n, h0] of [[16.5, 16, 3], [18.5, 20, 5], [20.5, 24, 7]]) for (let i = 0; i < n; i++) { // (outside where the camera goes)
    const a = i / n * TAU + r * 0.37, h = h0 + rnd(0, 3), g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    g.rotation.set(rnd(-0.25, 0.25), 0, rnd(-0.25, 0.25)); G.add(g);
    domMesh(new THREE.ConeGeometry(h * 0.18, h, 10), bone, g, 0, h / 2, 0);
    domMesh(new THREE.ConeGeometry(h * 0.06, h * 0.25, 8), tip, g, 0, h * 0.92, 0, 0, false);
  }
  const crack = new THREE.MeshBasicMaterial({ color: 0x9a1810, transparent: true, opacity: 0.8, depthWrite: false });
  for (let i = 0; i < 10; i++) {
    const a = rnd(0, TAU), r0 = rnd(4, 9), len = rnd(2, 4), m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.14), crack);
    m.rotation.x = -Math.PI / 2; m.rotation.z = -a; m.position.set(Math.cos(a) * (r0 + len / 2), 0.03 + i * 0.001, Math.sin(a) * (r0 + len / 2)); G.add(m);
  }
  return G;
})();

/* ---------- palettes: the arenas' (arenas.js) and the domains' ---------- */
const ENV = Object.assign({}, ARENA_ENV, {
  void: { top: 0x23262e, mid: 0x4a4f5a, bot: 0x8a909c, fog: 0x5e646f, ground: 0x6a6d75, outer: 0x45484f, hs: 0xe6ecff, hg: 0x3a3d45, hi: 0.82, key: 0.85, stars: 0, near: 34, far: 170, moon: 0, mote: 0xffe0a0 },
  shrine: { top: 0x15160c, mid: 0x34361a, bot: 0x5e622a, fog: 0x34361c, ground: 0x5a5a3a, outer: 0x24241a, hs: 0xd4e27a, hg: 0x1a1a10, hi: 0.68, key: 0.45, stars: 0, near: 20, far: 95, moon: 0, mote: 0xa8b45a },
  swords: { top: 0x5a9cff, mid: 0xa8d0ff, bot: 0xffe6f2, fog: 0xd8e8ff, ground: 0x86cc66, outer: 0x5aa848, hs: 0xffffff, hg: 0x4a6a3a, hi: 0.82, key: 0.75, stars: 0, near: 30, far: 150, moon: 0, mote: 0xffd8ec },
  garden: { top: 0x07080f, mid: 0x11131f, bot: 0x1c1e2e, fog: 0x10121c, ground: 0x4a4660, outer: 0x14141a, hs: 0xb4c0f0, hg: 0x1a1a24, hi: 0.84, key: 0.56, stars: 0, near: 22, far: 90, moon: 0, mote: 0x9fc8ff }, // 밤샘 피시방: a dark room lit by the monitors
  volcano: { top: 0x16161a, mid: 0x26262c, bot: 0x3a3a44, fog: 0x222228, ground: 0x34343a, outer: 0x18181c, hs: 0xfff4e0, hg: 0x101014, hi: 0.82, key: 0.75, stars: 0, near: 22, far: 100, moon: 0, mote: 0xffffff },
  // 농구 코트 (호창): an indoor gym under bright lights, a wooden floor (the court itself is built in moves/hochang.js)
  court: { top: 0x1c2030, mid: 0x3a4258, bot: 0x6a6e80, fog: 0x2a2e3c, ground: 0xc8904a, outer: 0x8a6a3a, hs: 0xfff6e8, hg: 0x5a4020, hi: 0.86, key: 0.8, stars: 0, near: 26, far: 110, moon: 0, mote: 0xfff2d0 },
  // (V66) 오줌받아라: a yellowish tiled restroom under flat light; 광대지옥: a red sky over a dark floor
  toilet: { top: 0xf6eab8, mid: 0xe8d890, bot: 0xd8c870, fog: 0xe0d290, ground: 0xd6cc9c, outer: 0xb8a868, hs: 0xfffbe8, hg: 0x8a7a30, hi: 0.86, key: 0.72, stars: 0, near: 24, far: 110, moon: 0, mote: 0xfff1a0 },
  hell: { top: 0x1a0406, mid: 0x4a0a0c, bot: 0x8a1a14, fog: 0x3a0808, ground: 0x2e1010, outer: 0x1a0606, hs: 0xffb0a0, hg: 0x200404, hi: 0.8, key: 0.6, stars: 0, near: 20, far: 95, moon: 0, mote: 0xff6a3a },
  // (V5.7) 사회주의: a grey square under a dull red sky
  social: { top: 0x4a1418, mid: 0x7a3434, bot: 0xb89088, fog: 0x6a4644, ground: 0x6a6468, outer: 0x4a4448, hs: 0xffe4dc, hg: 0x3a2c2c, hi: 0.82, key: 0.7, stars: 0, near: 24, far: 110, moon: 0, mote: 0xffd0b0 }
});
const DOMAIN_ENVS = ['void', 'shrine', 'swords', 'garden', 'volcano', 'court', 'toilet', 'hell', 'social'];
let envBase = 'school', envName = 'school';
const envW = { void: 0, shrine: 0, swords: 0, garden: 0, volcano: 0, court: 0, toilet: 0, hell: 0, social: 0 };
const cA = new THREE.Color(), cB = new THREE.Color();
const KEY_C = 0xfff1e0, MOON_C = 0xdfe4ff;
function applyEnv(from, to, p) {
  const mix = (k, target) => target.copy(cA.set(from[k] === undefined ? (k === 'kc' ? KEY_C : MOON_C) : from[k])).lerp(cB.set(to[k] === undefined ? (k === 'kc' ? KEY_C : MOON_C) : to[k]), p);
  mix('kc', key.color); mix('mc', moon.material.color);
  mix('top', skyMat.uniforms.top.value); mix('mid', skyMat.uniforms.mid.value); mix('bot', skyMat.uniforms.bot.value);
  mix('fog', scene.fog.color); mix('ground', groundMat.color); mix('outer', outerMat.color);
  mix('hs', hemi.color); mix('hg', hemi.groundColor); mix('mote', motes.material.color);
  hemi.intensity = lerp(from.hi, to.hi, p); key.intensity = lerp(from.key, to.key, p);
  scene.fog.near = lerp(from.near, to.near, p); scene.fog.far = lerp(from.far, to.far, p);
  stars.material.opacity = lerp(from.stars, to.stars, p);
  moon.material.opacity = lerp(from.moon, to.moon, p);
}
// arena chosen for the fight (instant)
let themeWanted = 'school'; // the arena asked for, kept while 최적화 모드 shows its own stage instead (V62)
function setTheme(id) {
  if (id !== 'lite') themeWanted = id;
  if (LITE) id = 'lite'; else if (id === 'lite') id = themeWanted;
  if (!ENV[id] || DOMAIN_ENVS.includes(id)) id = 'school';
  for (const k of Object.keys(themeObj)) themeObj[k].visible = false;
  envBase = id; envName = id;
  groundMat.map = groundTexFor(id); groundMat.needsUpdate = true;
  const g = themeGroup(id); g.visible = true; g.position.y = 0;
  keepArena(id);
  const E = ENV[id];
  outer.visible = step.visible = !E.noOuter;
  const mp = E.mpos || [-120, 120, -200]; moon.position.set(mp[0], mp[1], mp[2]); moon.scale.setScalar(E.ms || 60);
  moteStyle(id);
  rain.visible = id === 'rooftop';
  for (const k of DOMAIN_ENVS) envW[k] = 0;
  shrine.visible = false; voidRings.visible = false; swordField.visible = false; garden.visible = false; ironMount.visible = false; court.visible = false; toiletRoom.visible = false; hellPit.visible = false; socialSquare.visible = false;
  applyEnv(ENV[id], ENV[id], 1);
}
// (V63) 최적화 모드 lets go of every arena built so far and of its floor picture (they are made again when next needed):
// nothing but 최적화 무대 is drawn there, and slow devices are the ones short of memory
function dropArena(k) {
  const g = themeObj[k];
  if (g) {
    delete themeObj[k]; scene.remove(g);
    const mats = new Set();
    g.traverse(o => {
      if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose();
      if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!m.userData.keep) mats.add(m);
    });
    for (const m of mats) {
      for (const t of [m.map, m.alphaMap, m.emissiveMap]) if (t && !(t.userData && t.userData.keep) && !Object.values(TEX).includes(t)) t.dispose();
      m.dispose();
    }
  }
  if (GROUND[k]) { GROUND[k].dispose(); delete GROUND[k]; }
}
function dropArenas() {
  for (const k of Object.keys(themeObj)) if (k !== 'lite' && k !== envBase) dropArena(k);
  for (const k of Object.keys(GROUND)) if (k !== 'lite' && k !== envBase && GROUND[k]) { GROUND[k].dispose(); delete GROUND[k]; }
}
// (V82) every arena seen used to stay built for good (its meshes and floor picture held on the GPU): now the four last used
// stay and an older one is let go, made again if it is picked later (the same letting go as 최적화 모드's, above)
const ARENA_KEEP = 4, arenaUse = [];
function keepArena(id) {
  if (id === 'lite') return;
  const i = arenaUse.indexOf(id); if (i >= 0) arenaUse.splice(i, 1);
  arenaUse.push(id);
  while (arenaUse.length > ARENA_KEEP) { const old = arenaUse.shift(); if (old !== envBase) { try { dropArena(old); } catch (err) { console.error(err); } } }
}
// the shrine stands behind its owner, its gate facing the fight
function placeShrine(owner, foe) {
  const d = owner.pos.clone().sub(foe ? foe.pos : new V3()); d.y = 0; if (d.lengthSq() < 0.01) d.set(1, 0, 0); d.normalize();
  const p = d.multiplyScalar(22);
  shrine.position.x = p.x; shrine.position.z = p.z; shrine.scale.setScalar(1.5);
  shrine.rotation.y = Math.atan2(-p.x, -p.z);
}
// a domain opening or closing: the world's palette slides over
function setEnv(name, ms) {
  if (name === 'normal') name = envBase;
  const from = {}; const pal = ENV[envName];
  for (const k of Object.keys(pal)) from[k] = pal[k];
  // carry over whatever is on screen right now (an interrupted fade starts from where it is)
  from.top = skyMat.uniforms.top.value.getHex(); from.mid = skyMat.uniforms.mid.value.getHex(); from.bot = skyMat.uniforms.bot.value.getHex();
  from.fog = scene.fog.color.getHex(); from.ground = groundMat.color.getHex(); from.outer = outerMat.color.getHex();
  from.hs = hemi.color.getHex(); from.hg = hemi.groundColor.getHex(); from.mote = motes.material.color.getHex();
  from.hi = hemi.intensity; from.key = key.intensity; from.near = scene.fog.near; from.far = scene.fog.far; from.stars = stars.material.opacity; from.moon = moon.material.opacity;
  from.kc = key.color.getHex(); from.mc = moon.material.color.getHex();
  const to = ENV[name] || ENV[envBase];
  const prev = envName; envName = name;
  if (name === 'shrine') shrine.visible = true;
  if (name === 'void') voidRings.visible = true;
  if (name === 'swords') swordField.visible = true;
  if (name === 'garden') garden.visible = true;
  if (name === 'volcano') ironMount.visible = true;
  if (name === 'court') court.visible = true;
  if (name === 'toilet') toiletRoom.visible = true;
  if (name === 'hell') hellPit.visible = true;
  if (name === 'social') socialSquare.visible = true;
  const w0 = Object.assign({}, envW);
  const dressed0 = DOMAIN_ENVS.includes(prev) ? 0 : 1, dressed1 = DOMAIN_ENVS.includes(name) ? 0 : 1;
  return go(tween(ms || 700, p => {
    applyEnv(from, to, p);
    for (const k of DOMAIN_ENVS) envW[k] = k === name ? lerp(w0[k], 1, p) : lerp(w0[k], 0, p);
    // the arena's own dressing sinks away while a domain covers it
    const g = themeObj[envBase];
    if (g) { const dv = lerp(dressed0, dressed1, p); g.visible = dv > 0.02; g.position.y = -(1 - dv) * 40; }
  }, EASE.inOut).then(() => {
    if (envName !== 'shrine') shrine.visible = false;
    if (envName !== 'void') voidRings.visible = false;
    if (envName !== 'swords') swordField.visible = false;
    if (envName !== 'garden') garden.visible = false;
    if (envName !== 'volcano') ironMount.visible = false;
    if (envName !== 'court') court.visible = false;
    if (envName !== 'toilet') toiletRoom.visible = false;
    if (envName !== 'hell') hellPit.visible = false;
    if (envName !== 'social') socialSquare.visible = false;
  }));
}
function updateWorld(dt, rt) {
  const p = motes.geometry.attributes.position, M = DOMAIN_ENVS.includes(envName) ? (MOTE[envName] || MOTE.base) : moteNow;
  const up = M.up, sw = M.sway, wind = M.wind || 0;
  const mn = envBase === 'lite' ? 0 : LITE ? Math.ceil(p.count / 3) : p.count; motes.geometry.setDrawRange(0, mn); // 최적화 모드: a third of them (none on its own stage)
  stars.visible = stars.material.opacity > 0.01; moon.visible = moon.material.opacity > 0.01; // (not drawn at all when faded out)
  for (let i = 0; i < mn; i++) {
    let y = p.getY(i) + dt * up * (0.7 + (i % 5) * 0.12);
    if (y > 7) y = 0.2; if (y < 0.05) y = 7;
    let x = p.getX(i) + (Math.sin(rt * 0.7 + i) * sw + wind) * dt, z = p.getZ(i) + Math.cos(rt * 0.6 + i * 1.3) * sw * dt;
    if (x > 16) x -= 32; if (x < -16) x += 32;
    p.setXYZ(i, x, y, z);
  }
  p.needsUpdate = true;
  if (M.blink) {
    const c = motes.geometry.attributes.color;
    for (let i = 0; i < mn; i++) { const k = Math.max(0, Math.sin(rt * (1.2 + (i % 7) * 0.3) + i * 2.1)); c.setXYZ(i, k, k, k); }
    c.needsUpdate = true;
  }
  if (rain.visible) {
    const pos = rain.geometry.attributes.position, S = rain.userData.seed, rn = LITE ? Math.ceil(S.length / 3) : S.length;
    rain.geometry.setDrawRange(0, rn * 2);
    for (let i = 0; i < rn; i++) {
      const s = S[i];
      s.y -= s.v * dt; if (s.y < 0) { s.y = rnd(12, 16); s.x = rnd(-22, 22); s.z = rnd(-22, 22); }
      pos.setXYZ(i * 2, s.x, s.y, s.z); pos.setXYZ(i * 2 + 1, s.x + 0.08, s.y + 0.55, s.z);
    }
    pos.needsUpdate = true;
  }
  const rt0 = themeObj.rooftop;
  if (rt0 && rt0.visible) rt0.userData.blink.material.opacity = Math.sin(rt * 3) > 0.2 ? 1 : 0.15;
  if (shrine.visible) {
    shrine.position.y = -24 * (1 - EASE.out(envW.shrine));
    shrine.userData.eye.material.opacity = (0.35 + Math.sin(rt * 1.5) * 0.12) * envW.shrine;
  }
  if (voidRings.visible) voidRings.position.y = -7 * (1 - EASE.out(envW.void));
  if (swordField.visible) placeSwords(EASE.out(envW.swords));
  if (ironMount.visible) { ironMount.position.y = -18 * (1 - EASE.out(envW.volcano)); ironMount.userData.lava.material.opacity = envW.volcano * 0.9; }
  if (garden.visible) garden.position.y = -16 * (1 - EASE.out(envW.garden)); // the PC방 rises out of the floor
  if (court.visible) court.position.y = -14 * (1 - EASE.out(envW.court)); // the court's hoops and stands rise out of the floor
  if (toiletRoom.visible) toiletRoom.position.y = -12 * (1 - EASE.out(envW.toilet)); // (V66) the restroom rises out of the floor
  if (hellPit.visible) hellPit.position.y = -16 * (1 - EASE.out(envW.hell));      // (V66) the cheekbones jut up out of hell
  if (socialSquare.visible) socialSquare.position.y = -16 * (1 - EASE.out(envW.social)); // (V5.7) the square rises out of the floor
  const col = themeObj.colony;
  if (col && col.visible) col.userData.dome.material.uniforms.t.value = rt;
}
