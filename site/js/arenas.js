'use strict';
/* ---------- the arenas: everything about the eight places a fight can happen ----------
   To add or change an arena, edit only this file:
     ENVS        the menu card (name, line, brush glyph, card colours)
     ARENA_ENV   the palette: sky, fog, floor tint, lights, moon
     ARENA_MOTE  how the floating motes move (petals, snow, fireflies, embers)
     groundTexFor  the painted floor
     THEMES      the 3D dressing around the floor, built the first time the arena is used */
// arenas: the colours paint the menu card, k is the brush glyph on it
const ENVS = [
  { id: 'school', name: '주술고전', sub: '밤의 안뜰', k: '주', e1: '#2a2c48', e2: '#0d0e1a' },
  { id: 'shibuya', name: '시부야', sub: '10월 31일 밤', k: '시', e1: '#4a1a52', e2: '#140a1e' },
  { id: 'colony', name: '사멸회유', sub: '결계 속 콜로니', k: '사', e1: '#1c4a3a', e2: '#08130f' },
  { id: 'shinjuku', name: '신주쿠', sub: '최후의 결전', k: '신', e1: '#5a2c12', e2: '#160a05' },
  { id: 'torii', name: '천 개의 도리이', sub: '노을 진 참배길', k: '천', e1: '#a8401c', e2: '#2a0d10' },
  { id: 'rooftop', name: '빌딩 옥상', sub: '네온 아래 한밤', k: '빌', e1: '#173a5a', e2: '#0a0c1e' },
  { id: 'bamboo', name: '대나무 숲', sub: '달빛과 반딧불', k: '대', e1: '#20482c', e2: '#070f0b' },
  { id: 'snow', name: '설원', sub: '눈보라 치는 산', k: '설', e1: '#5a6c88', e2: '#1a2234' }
];
const RANDOM_ENV = { id: 'random', name: '무작위', sub: '싸울 때마다 골라요', k: '?' };
// (V62) 최적화 모드's own stage: a floor, its edge and a plain sky, nothing else (not offered in the pickers: 최적화 모드 always uses it)
const LITE_ENV = { id: 'lite', name: '최적화 무대', sub: '장식 없는 가벼운 무대', k: '최' };
const envOf = id => (id === 'random' || id === 'cycle' ? RANDOM_ENV : id === 'lite' ? LITE_ENV : ENVS.find(x => x.id === id) || ENVS[0]);
const fixEnv = id => (id === 'cycle' ? 'random' : id); // saves from the version that switched arenas mid-fight

const ARENA_ENV = {
  school: { top: 0x070a18, mid: 0x1a1733, bot: 0x2b1d33, fog: 0x14121f, ground: 0x9a9eb2, outer: 0x161925, hs: 0x9aa6d8, hg: 0x2a2636, hi: 0.74, key: 0.9, stars: 0.7, near: 28, far: 120, moon: 1, mote: 0xbfc8ff },
  shibuya: { top: 0x0b0614, mid: 0x2a0f3a, bot: 0x4a1a4a, fog: 0x1d0b26, ground: 0x9a96b0, outer: 0x120c18, hs: 0xc8b0ff, hg: 0x1a0f22, hi: 0.64, key: 0.58, stars: 0.25, near: 26, far: 110, moon: 0.3, mote: 0xff9ff0 },
  colony: { top: 0x03100c, mid: 0x0c2a22, bot: 0x1a4034, fog: 0x0b1f1a, ground: 0x9fb5ac, outer: 0x0d1613, hs: 0xa8e8d0, hg: 0x0f1a16, hi: 0.64, key: 0.62, stars: 0.45, near: 26, far: 115, moon: 0.8, mote: 0x9fffd0 },
  shinjuku: { top: 0x120604, mid: 0x3a1408, bot: 0x8a3a12, fog: 0x2a1208, ground: 0xb09a88, outer: 0x1a0e08, hs: 0xffc8a0, hg: 0x1f1008, hi: 0.64, key: 0.64, stars: 0.1, near: 22, far: 100, moon: 0.5, mote: 0xffa040 },
  torii: { top: 0x24123a, mid: 0xc8582a, bot: 0xf0b45a, fog: 0x8a4228, ground: 0xd8cbb8, outer: 0x3a2418, hs: 0xffd2a0, hg: 0x40201a, hi: 0.74, key: 0.92, kc: 0xffc890, stars: 0, near: 30, far: 130, moon: 0.9, mc: 0xffa850, mpos: [-150, 26, -170], ms: 90, mote: 0xe8602a },
  rooftop: { top: 0x04060f, mid: 0x14183a, bot: 0x5a2458, fog: 0x161a36, ground: 0xa4a8b8, outer: 0x0a0c16, hs: 0xa8b8ff, hg: 0x16101e, hi: 0.72, key: 0.62, kc: 0xc8d8ff, stars: 0.35, near: 34, far: 170, moon: 1, mc: 0xeaf0ff, mpos: [110, 90, -160], ms: 42, mote: 0x9fb4ff, noOuter: true },
  bamboo: { top: 0x030a0e, mid: 0x0c2a2a, bot: 0x1c4434, fog: 0x0d2420, ground: 0xb6b6a0, outer: 0x0a140e, hs: 0xa8f0d8, hg: 0x0a1410, hi: 0.72, key: 0.66, kc: 0xd8f0ff, stars: 0.6, near: 16, far: 72, moon: 1, mc: 0xf4fff0, mpos: [-60, 110, -150], ms: 96, mote: 0xd8ff7a },
  lite: { top: 0x0c0f1c, mid: 0x1b1f30, bot: 0x2a2f42, fog: 0x161a28, ground: 0xa4aabb, outer: 0x171b28, hs: 0xb0bce0, hg: 0x2a2c38, hi: 0.82, key: 0.9, stars: 0, near: 40, far: 140, moon: 0, mote: 0xffffff },
  snow: { top: 0x2c3a56, mid: 0x6a7a96, bot: 0x9aa8c0, fog: 0x7a88a2, ground: 0xb4bfd2, outer: 0x8a96ac, hs: 0xc8d4f0, hg: 0x3a4458, hi: 0.68, key: 0.62, kc: 0xdce6ff, stars: 0, near: 16, far: 82, moon: 0.35, mc: 0xffffff, mpos: [-90, 70, -180], ms: 70, mote: 0xe8eeff }
};
const ARENA_MOTE = {
  lite: { up: 0, size: 0.05, op: 0, add: true, sway: 0 }, // (none drawn: updateWorld)
  shinjuku: { up: 0.9, size: 0.07, op: 0.7, add: true, sway: 0.1 },
  torii: { up: -0.55, size: 0.15, op: 0.95, add: false, sway: 0.7 },
  snow: { up: -1.1, size: 0.11, op: 0.95, add: false, sway: 0.45, wind: 0.9 },
  bamboo: { up: 0.04, size: 0.12, op: 0.9, add: true, sway: 0.35, blink: true },
  rooftop: { up: 0.1, size: 0.05, op: 0.4, add: true, sway: 0.05 }
};

const GROUND = {};
function groundTexFor(id) {
  if (GROUND[id]) return GROUND[id];
  if (id === 'lite') { // a small plain floor with three faint rings
    GROUND.lite = canvasTex(256, 256, (g, w) => { g.fillStyle = '#2a2e3a'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 2; for (const r of [0.2, 0.36, 0.48]) { g.beginPath(); g.arc(w / 2, w / 2, w * r, 0, TAU); g.stroke(); } });
    return GROUND.lite;
  }
  const t = canvasTex(1024, 1024, (g, w) => {
    const c = w / 2;
    const grime = (n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * w, rnd(2, 10), rnd(2, 10)); } };
    const cracks = (n, col, len) => {
      g.strokeStyle = col; g.lineWidth = 2;
      for (let i = 0; i < n; i++) {
        let x = Math.random() * w, y = Math.random() * w, a = Math.random() * TAU;
        g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 7; s++) { a += rnd(-0.6, 0.6); x += Math.cos(a) * (len || 18); y += Math.sin(a) * (len || 18); g.lineTo(x, y); }
        g.stroke();
      }
    };
    if (id === 'school') {
      g.fillStyle = '#2b2f3c'; g.fillRect(0, 0, w, w);
      for (let ring = 0; ring < 9; ring++) {
        const r0 = ring * w * 0.055, r1 = (ring + 1) * w * 0.055, n = 8 + ring * 6;
        for (let k = 0; k < n; k++) {
          const a0 = (k / n) * TAU + ring * 0.3, a1 = ((k + 1) / n) * TAU + ring * 0.3, l = 36 + Math.random() * 14;
          g.fillStyle = `hsl(232, 9%, ${l * 0.55}%)`;
          g.beginPath(); g.arc(c, c, r1, a0, a1); g.arc(c, c, r0, a1, a0, true); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(8,9,14,.75)'; g.lineWidth = 3; g.stroke();
        }
      }
      g.strokeStyle = 'rgba(220,226,255,.18)'; g.lineWidth = 6; g.beginPath(); g.arc(c, c, w * 0.33, 0, TAU); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.arc(c, c, w * 0.345, 0, TAU); g.stroke();
      grime(900, 0.12); cracks(26, 'rgba(5,6,10,.6)');
    } else if (id === 'shibuya') {
      // asphalt, lane lines and a scramble crossing
      g.fillStyle = '#2a2a33'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 4000; i++) { const l = rnd(10, 26); g.fillStyle = `rgba(${l * 4},${l * 4},${l * 4.6},.18)`; g.fillRect(Math.random() * w, Math.random() * w, 2, 2); }
      g.fillStyle = 'rgba(236,236,244,.78)';
      const zebra = (cx, cy, rot, n) => { g.save(); g.translate(cx, cy); g.rotate(rot); for (let i = 0; i < n; i++) g.fillRect(-w * 0.2, -n * 13 + i * 26, w * 0.4, 13); g.restore(); };
      zebra(c, c - w * 0.3, 0, 5); zebra(c, c + w * 0.3, 0, 5); zebra(c - w * 0.3, c, Math.PI / 2, 5); zebra(c + w * 0.3, c, Math.PI / 2, 5);
      g.save(); g.translate(c, c); g.rotate(Math.PI / 4); for (let i = -6; i <= 6; i++) g.fillRect(-w * 0.17, i * 24, w * 0.34, 11); g.restore();
      g.strokeStyle = 'rgba(255,214,90,.55)'; g.lineWidth = 5; g.setLineDash([30, 26]);
      for (const y of [0.08, 0.92]) { g.beginPath(); g.moveTo(0, y * w); g.lineTo(w, y * w); g.stroke(); g.beginPath(); g.moveTo(y * w, 0); g.lineTo(y * w, w); g.stroke(); }
      g.setLineDash([]);
      grime(700, 0.18); cracks(14, 'rgba(0,0,0,.55)');
    } else if (id === 'colony') {
      g.fillStyle = '#3a423f'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * w, r = rnd(30, 110); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(60,96,62,.45)'); gr.addColorStop(1, 'rgba(60,96,62,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let y = 0; y < w; y += 128) for (let x = 0; x < w; x += 128) { g.strokeStyle = 'rgba(10,14,12,.5)'; g.lineWidth = 3; g.strokeRect(x + rnd(-3, 3), y + rnd(-3, 3), 128, 128); }
      grime(1200, 0.2); cracks(60, 'rgba(6,10,8,.7)', 24);
    } else if (id === 'torii') {
      // the approach to a shrine: a band of flagstones through raked gravel, maple leaves fallen on both
      g.fillStyle = '#8a8070'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 9000; i++) { const l = rnd(40, 70); g.fillStyle = `hsla(35,12%,${l}%,.35)`; g.fillRect(Math.random() * w, Math.random() * w, 2, 2); }
      g.strokeStyle = 'rgba(60,52,44,.35)'; g.lineWidth = 2;
      for (let r = w * 0.07; r < w * 0.72; r += 11) { g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); }
      const band = w * 0.2;
      g.fillStyle = '#6e675d'; g.fillRect(0, c - band / 2, w, band);
      for (let x = 0; x < w; x += 64) for (let row = 0; row < 3; row++) {
        const y = c - band / 2 + row * band / 3, ox = (row % 2) * 32;
        g.fillStyle = `hsl(30,7%,${rnd(46, 58)}%)`; g.fillRect(x + ox + 2, y + 2, 60, band / 3 - 4);
        g.strokeStyle = 'rgba(30,26,22,.55)'; g.lineWidth = 2; g.strokeRect(x + ox + 2, y + 2, 60, band / 3 - 4);
      }
      for (let i = 0; i < 260; i++) {
        const x = Math.random() * w, y = Math.random() * w, a = Math.random() * TAU, r = rnd(5, 10);
        g.fillStyle = pick(['#c8401c', '#e0702a', '#a82a18', '#e8a03a']);
        g.save(); g.translate(x, y); g.rotate(a); g.beginPath();
        for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r; const aa = (k / 10) * TAU; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
        g.closePath(); g.fill(); g.restore();
      }
      grime(500, 0.1);
    } else if (id === 'rooftop') {
      // a concrete roof: slabs, tar seams, puddles, and the helipad's circle and H
      g.fillStyle = '#4c4f5a'; g.fillRect(0, 0, w, w);
      for (let y = 0; y < w; y += 85) for (let x = 0; x < w; x += 85) { g.fillStyle = `hsl(230,6%,${rnd(27, 33)}%)`; g.fillRect(x + 1, y + 1, 83, 83); }
      g.strokeStyle = 'rgba(12,12,16,.75)'; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) { g.beginPath(); let x = Math.random() * w, y = 0; g.moveTo(x, y); while (y < w) { y += 40; x += rnd(-14, 14); g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 12; i++) { const x = Math.random() * w, y = Math.random() * w, r = rnd(30, 90); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(20,24,40,.6)'); gr.addColorStop(1, 'rgba(20,24,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.strokeStyle = 'rgba(240,196,60,.85)'; g.lineWidth = 16; g.beginPath(); g.arc(c, c, w * 0.3, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(236,236,240,.85)';
      const H = w * 0.16; g.fillRect(c - H * 0.6, c - H, H * 0.28, H * 2); g.fillRect(c + H * 0.32, c - H, H * 0.28, H * 2); g.fillRect(c - H * 0.6, c - H * 0.14, H * 1.2, H * 0.28);
      g.strokeStyle = 'rgba(240,196,60,.6)'; g.lineWidth = 10; g.setLineDash([40, 30]); g.beginPath(); g.arc(c, c, w * 0.46, 0, TAU); g.stroke(); g.setLineDash([]);
      grime(1400, 0.2); cracks(20, 'rgba(0,0,0,.5)');
    } else if (id === 'bamboo') {
      // dark earth under fallen bamboo leaves, moss, and a ring of stepping stones
      g.fillStyle = '#2b2a20'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 30; i++) { const x = Math.random() * w, y = Math.random() * w, r = rnd(40, 130); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(58,84,40,.5)'); gr.addColorStop(1, 'rgba(58,84,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 1600; i++) {
        const x = Math.random() * w, y = Math.random() * w, a = Math.random() * TAU, L = rnd(10, 22);
        g.strokeStyle = pick(['rgba(150,140,70,.55)', 'rgba(110,120,50,.5)', 'rgba(170,150,90,.45)', 'rgba(70,90,40,.5)']); g.lineWidth = rnd(2, 4);
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
      }
      for (let k = 0; k < 22; k++) { const a = (k / 22) * TAU, r = w * 0.36; g.fillStyle = `hsl(60,5%,${rnd(38, 48)}%)`; g.beginPath(); g.ellipse(c + Math.cos(a) * r, c + Math.sin(a) * r, rnd(20, 28), rnd(16, 22), a, 0, TAU); g.fill(); g.strokeStyle = 'rgba(10,10,6,.6)'; g.lineWidth = 3; g.stroke(); }
      grime(1000, 0.18);
    } else if (id === 'snow') {
      // packed snow with blue shadows, drifts and a trail of footprints
      g.fillStyle = '#e8eef6'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 40; i++) { const x = Math.random() * w, y = Math.random() * w, r = rnd(50, 160); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(150,175,215,.35)'); gr.addColorStop(1, 'rgba(150,175,215,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${pick(['255,255,255', '190,205,230'])},.5)`; g.fillRect(Math.random() * w, Math.random() * w, 2, 2); }
      let x = w * 0.1, y = w * 0.8, a = -0.6;
      for (let k = 0; k < 34; k++) { a += rnd(-0.12, 0.12); x += Math.cos(a) * 26; y += Math.sin(a) * 26; const sd = k % 2 ? 7 : -7; g.fillStyle = 'rgba(120,140,180,.4)'; g.beginPath(); g.ellipse(x - Math.sin(a) * sd, y + Math.cos(a) * sd, 7, 4, a, 0, TAU); g.fill(); }
      cracks(10, 'rgba(140,165,205,.35)', 26);
    } else {
      // Shinjuku: scorched, cratered, still glowing in the cracks
      g.fillStyle = '#2e2622'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 18; i++) { const x = Math.random() * w, y = Math.random() * w, r = rnd(40, 140); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(0.6, 'rgba(20,10,6,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      grime(1500, 0.22); cracks(50, 'rgba(255,120,40,.35)', 22); cracks(40, 'rgba(0,0,0,.7)', 20);
    }
  });
  t.anisotropy = 4;
  GROUND[id] = t;
  return t;
}

/* ---------- arena dressing, built the first time an arena is used ---------- */
const inst = (geo, mat, list, outline) => {
  // many copies of one shape in one draw call; list: [{x,y,z, sx,sy,sz, rx,ry,rz}]
  const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new V3(), p = new V3();
  list.forEach((o, i) => { e.set(o.rx || 0, o.ry || 0, o.rz || 0); q.setFromEuler(e); s.set(o.sx || 1, o.sy || 1, o.sz || 1); p.set(o.x, o.y || 0, o.z); M.compose(p, q, s); m.setMatrixAt(i, M); });
  const g = new THREE.Group(); g.add(m);
  if (outline) { const o2 = new THREE.InstancedMesh(shellGeo(geo, outline), OUTL, list.length); for (let i = 0; i < list.length; i++) { m.getMatrixAt(i, M); o2.setMatrixAt(i, M); } g.add(o2); }
  return g;
};
const around = (n, r0, r1, f) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + rnd(-0.08, 0.08), r = rnd(r0, r1); return f(Math.cos(a) * r, Math.sin(a) * r, a, i); });
function windowTex(cols, on, warm) {
  return canvasTex(64, 128, (g, w, h) => {
    g.fillStyle = '#0d1020'; g.fillRect(0, 0, w, h);
    for (let y = 6; y < h - 4; y += 7) for (let x = 5; x < w - 4; x += 8) {
      const lit = Math.random() < on;
      g.fillStyle = lit ? pick(cols) : 'rgba(40,46,70,.6)';
      g.fillRect(x, y, 4, 3);
    }
    void warm;
  });
}
const BOXUP = (() => { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); return g; })();
const THEMES = {
  lite: () => new THREE.Group(), // nothing around the floor
  school: () => {
    const G = new THREE.Group();
    const stone = toon(0x5a6074), stoneD = toon(0x3c4152), cap = toon(0x7a8096);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.12, r = 16.2 + (i % 3) * 0.5, h = [3.6, 1.7, 2.8, 4.4, 1.1, 3.1][i % 6];
      const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, h, 7), i % 2 ? stone : stoneD);
      col.position.y = h / 2; col.rotation.z = (i % 4 === 1 ? 0.12 : 0); g.add(col);
      const o = new THREE.Mesh(col.geometry, OUTL); o.scale.setScalar(1.06); col.add(o);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 1.5), cap); base.position.y = 0.17; g.add(base);
      if (h > 2.5) { const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 1.4), cap); top.position.y = h + 0.12; top.rotation.y = 0.3; g.add(top); }
      G.add(g);
    }
    G.add(inst(new THREE.DodecahedronGeometry(1, 0), stoneD, around(16, 13.5, 17.5, (x, z) => ({ x, z, y: 0.15, sx: rnd(0.25, 0.7), sy: rnd(0.25, 0.7), sz: rnd(0.25, 0.7), rx: rnd(0, 3), ry: rnd(0, 3) }))));
    // halls of the school beyond the courtyard: dark wood under heavy roofs, a few lit windows
    const wood = toon(0x2a2230), roof = toon(0x1a1d26), lit = new THREE.MeshBasicMaterial({ color: 0xffc879 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.5, r = 34 + (i % 2) * 8, wd = rnd(10, 16), dp = rnd(7, 10), ht = rnd(4, 6);
      const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.rotation.y = -a + Math.PI / 2;
      const body = new THREE.Mesh(new THREE.BoxGeometry(wd, ht, dp), wood); body.position.y = ht / 2; g.add(body);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4, 1), roof); rf.rotation.y = Math.PI / 4; rf.scale.set(wd * 0.78, ht * 0.75, dp * 0.78); rf.position.y = ht + ht * 0.37; g.add(rf);
      for (let k = 0; k < 4; k++) { const wnd = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), lit); wnd.position.set(-wd / 2 + 1.6 + k * (wd - 3.2) / 3, ht * 0.55, dp / 2 + 0.02); wnd.visible = Math.random() < 0.6; g.add(wnd); }
      G.add(g);
    }
    // stone lanterns at the edge of the courtyard
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU, r = 15.1;
      const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.9, 6), stone); b1.position.y = 0.45; g.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.5), stoneD); b2.position.y = 1.05; g.add(b2);
      const b3 = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.3, 4), cap); b3.rotation.y = Math.PI / 4; b3.position.y = 1.36; g.add(b3);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xffb05a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); fl.position.y = 1.05; fl.scale.set(1.3, 1.3, 1); g.add(fl);
      G.add(g);
    }
    // a forest of dark cedars, and hills behind
    const tree = toon(0x0e1a16);
    // (V58.2) none in front (+z, within about 35° either way): the home screen's camera stands out there, about 40 away, to fit all 15,
    // and a cedar placed there at random hid the whole roster on most loads
    G.add(inst(new THREE.ConeGeometry(1, 1, 7), tree, around(44, 24, 46, (x, z) => { const h = rnd(7, 15); return { x, z, y: h / 2, sx: h * 0.22, sy: h, sz: h * 0.22 }; })
      .filter(o => !(o.z > 0 && Math.abs(Math.atan2(o.x, o.z)) < 0.62))));
    G.add(inst(new THREE.ConeGeometry(1, 1, 9), toon(0x0a0f14), around(14, 90, 130, (x, z) => { const h = rnd(18, 40); return { x, z, y: h / 2 - 2, sx: h * 1.4, sy: h, sz: h * 1.4 }; })));
    return G;
  },
  shibuya: () => {
    const G = new THREE.Group();
    const mats = [['rgba(255,110,220,.9)', 'rgba(120,220,255,.9)', 'rgba(255,214,150,.9)'], ['rgba(255,214,150,.9)', 'rgba(170,200,255,.85)'], ['rgba(190,120,255,.9)', 'rgba(255,90,150,.9)']]
      .map((cols, s) => new THREE.MeshBasicMaterial({ map: windowTex(cols, [0.32, 0.4, 0.22][s]), fog: true }));
    for (let s = 0; s < 3; s++) G.add(inst(BOXUP, mats[s], around(26, 24, 70, (x, z, a) => ({ x, z, y: -0.5, sx: rnd(6, 12), sy: rnd(16, 60), sz: rnd(6, 11), ry: -a }))));
    // signboards: glowing panels high on the towers
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.3, r = 22.5;
      const t = canvasTex(128, 64, g => {
        const hue = pick([320, 190, 45, 280]);
        g.fillStyle = `hsl(${hue},90%,14%)`; g.fillRect(0, 0, 128, 64);
        g.fillStyle = `hsl(${hue},100%,65%)`;
        for (let k = 0; k < 4; k++) g.fillRect(10 + k * 28, 14 + (k % 2) * 6, 18, 30 - (k % 2) * 8);
        g.strokeStyle = `hsl(${hue},100%,75%)`; g.lineWidth = 3; g.strokeRect(3, 3, 122, 58);
      });
      const b = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ map: t, fog: true }));
      b.position.set(Math.cos(a) * r, rnd(7, 13), Math.sin(a) * r); b.lookAt(0, b.position.y - 2, 0); G.add(b);
    }
    // street lights around the crossing
    const pole = toon(0x2a2c36);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.15, r = 15.6, g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 6), pole); p.position.y = 2.1; g.add(p);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.0), pole); arm.position.set(0, 4.1, 0.45); g.add(arm); g.lookAt(0, 0, 0);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xffd9a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); fl.position.set(0, 4.0, 0.9); fl.scale.set(2.2, 2.2, 1); g.add(fl);
      G.add(g);
    }
    G.add(inst(new THREE.BoxGeometry(1, 1, 1), toon(0x55596a), around(12, 16.5, 17.6, (x, z, a) => ({ x, z, y: 0.35, sx: 1.6, sy: 0.7, sz: 0.5, ry: -a + Math.PI / 2 })), 0.04));
    return G;
  },
  colony: () => {
    const G = new THREE.Group();
    const conc = toon(0x4a5250), conc2 = toon(0x353c3a);
    // ruined blocks: stumps of buildings with their tops broken off
    G.add(inst(BOXUP, conc, around(22, 22, 46, (x, z, a) => ({ x, z, y: 0, sx: rnd(5, 10), sy: rnd(5, 22), sz: rnd(5, 9), ry: -a + rnd(-0.2, 0.2), rz: rnd(-0.06, 0.06) })), 0.05));
    G.add(inst(BOXUP, conc2, around(18, 24, 50, (x, z, a) => ({ x, z, y: rnd(4, 14), sx: rnd(3, 6), sy: rnd(1, 3), sz: rnd(3, 6), ry: -a, rz: rnd(-0.5, 0.5), rx: rnd(-0.3, 0.3) }))));
    G.add(inst(new THREE.DodecahedronGeometry(1, 0), conc2, around(30, 14.5, 19, (x, z) => ({ x, z, y: 0.1, sx: rnd(0.3, 1.1), sy: rnd(0.3, 0.8), sz: rnd(0.3, 1.1), rx: rnd(0, 3), ry: rnd(0, 3) })), 0.05));
    // the colony's barrier: a dome of faint hexagons over everything
    const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24, 0, TAU, 0, Math.PI / 2), new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
      uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec2 vU; varying float vH; void main(){ vU = uv; vH = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform float t; varying vec2 vU; varying float vH; ' +
        'float hex(vec2 p){ p.x *= 1.1547; p.y += mod(floor(p.x), 2.0) * 0.5; p = abs(fract(p) - 0.5); return abs(max(p.x * 1.5 + p.y, p.y * 2.0) - 1.0); }' +
        'void main(){ vec2 p = vec2(vU.x * 90.0, vU.y * 30.0); float h = smoothstep(0.08, 0.0, hex(p)); float wave = 0.5 + 0.5 * sin(vU.y * 20.0 - t * 0.8 + vU.x * 6.0); float a = h * (0.12 + 0.2 * wave) * smoothstep(0.0, 0.25, vH); gl_FragColor = vec4(vec3(0.35, 1.0, 0.7) * a, a); }'
    }));
    G.add(dome); G.userData.dome = dome;
    return G;
  },
  shinjuku: () => {
    const G = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ map: windowTex(['rgba(255,150,70,.85)', 'rgba(255,90,40,.8)'], 0.08), color: 0xb08070, fog: true });
    // broken towers, some leaning
    G.add(inst(BOXUP, mat, around(30, 26, 75, (x, z, a) => ({ x, z, y: -1, sx: rnd(6, 13), sy: rnd(12, 48), sz: rnd(6, 11), ry: -a, rz: rnd(-0.12, 0.12), rx: rnd(-0.08, 0.08) }))));
    const rub = toon(0x3a302a);
    G.add(inst(new THREE.DodecahedronGeometry(1, 0), rub, around(40, 14.5, 26, (x, z) => ({ x, z, y: 0.05, sx: rnd(0.3, 1.6), sy: rnd(0.2, 0.9), sz: rnd(0.3, 1.6), rx: rnd(0, 3), ry: rnd(0, 3) })), 0.05));
    // columns of smoke on the horizon
    for (let i = 0; i < 7; i++) {
      const a = rnd(0, TAU), r = rnd(50, 90);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.smoke, color: 0x2a1610, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
      s.position.set(Math.cos(a) * r, rnd(18, 30), Math.sin(a) * r); s.scale.set(rnd(22, 34), rnd(40, 60), 1); G.add(s);
    }
    return G;
  }
};
// many torii from instanced parts: gates [{x, z, ry, s}]
function toriiRow(gates, red, black) {
  const G = new THREE.Group();
  const parts = [
    { geo: new THREE.CylinderGeometry(0.2, 0.24, 4.2, 10), mat: red, offs: [[-1.55, 2.1, 0], [1.55, 2.1, 0]] },
    { geo: new THREE.CylinderGeometry(0.3, 0.3, 0.5, 10), mat: black, offs: [[-1.55, 0.25, 0], [1.55, 0.25, 0]] },
    { geo: new THREE.BoxGeometry(4.5, 0.3, 0.46), mat: red, offs: [[0, 4.42, 0]] },
    { geo: new THREE.BoxGeometry(5.1, 0.2, 0.62), mat: black, offs: [[0, 4.66, 0]] },
    { geo: new THREE.BoxGeometry(3.9, 0.22, 0.3), mat: red, offs: [[0, 3.55, 0]] },
    { geo: new THREE.BoxGeometry(0.2, 0.7, 0.24), mat: red, offs: [[0, 3.98, 0]] }
  ];
  const M = new THREE.Matrix4(), L = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new V3(), ps = new V3();
  for (const P of parts) {
    const n = gates.length * P.offs.length;
    const m = new THREE.InstancedMesh(P.geo, P.mat, n), o = new THREE.InstancedMesh(shellGeo(P.geo, 0.035), OUTL, n);
    let k = 0;
    for (const g of gates) {
      e.set(0, g.ry || 0, 0); q.setFromEuler(e); sc.setScalar(g.s || 1); ps.set(g.x, 0, g.z); M.compose(ps, q, sc);
      for (const off of P.offs) { L.makeTranslation(off[0], off[1], off[2]); L.premultiply(M); m.setMatrixAt(k, L); o.setMatrixAt(k, L); k++; }
    }
    G.add(m, o);
  }
  return G;
}
Object.assign(THEMES, {
  torii: () => {
    const G = new THREE.Group();
    const red = toon(0xd23c1c, { emissive: new THREE.Color(0x3a0a02) }), black = toon(0x1a1416);
    // the tunnel of gates: two corridors leaving the arena along the path, and a ring of gates round it
    const gates = [];
    for (const sd of [-1, 1]) for (let i = 0; i < 26; i++) gates.push({ x: sd * (18.5 + i * 1.5), z: 0, ry: Math.PI / 2, s: 1 + Math.min(1, i / 10) * 0.12 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + Math.PI / 12; if (Math.abs(Math.cos(a)) > 0.93) continue; gates.push({ x: Math.cos(a) * 17.2, z: Math.sin(a) * 17.2, ry: -a + Math.PI / 2, s: 1.15 }); }
    G.add(toriiRow(gates, red, black));
    // stone lanterns along the ring, lit
    const stone = toon(0x8a8478), stoneD = toon(0x5e5950);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2, r = 15.4; if (Math.abs(Math.cos(a)) > 0.9) continue;
      const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.0, 6), stone); b1.position.y = 0.5; g.add(b1);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.4, 0.56), stoneD); b2.position.y = 1.2; g.add(b2);
      const b3 = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.34, 4), stone); b3.rotation.y = Math.PI / 4; b3.position.y = 1.56; g.add(b3);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xffa040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); fl.position.y = 1.2; fl.scale.set(1.5, 1.5, 1); g.add(fl);
      G.add(g);
    }
    // maple trees in full red, and the hall of the shrine at the end of the path
    const trunk = toon(0x3a2418);
    const trees = around(26, 21, 36, (x, z) => ({ x, z, h: rnd(4, 7) })).filter(t => Math.abs(t.z) > 4);
    G.add(inst(new THREE.CylinderGeometry(0.16, 0.24, 1, 6), trunk, trees.map(t => ({ x: t.x, z: t.z, y: t.h * 0.35, sy: t.h * 0.7 }))));
    const leaf = [toon(0xd8401a), toon(0xe8702a), toon(0xb02814), toon(0xf0a030)];
    leaf.forEach((m, k) => G.add(inst(new THREE.IcosahedronGeometry(1, 0), m, trees.filter((t, i) => i % 4 === k).flatMap(t => [0, 1, 2].map(j => ({ x: t.x + rnd(-1, 1), z: t.z + rnd(-1, 1), y: t.h * 0.75 + j * 0.6, sx: rnd(1.4, 2.1), sy: rnd(1.1, 1.6), sz: rnd(1.4, 2.1), ry: rnd(0, 3) }))))));
    const hall = new THREE.Group(); hall.position.set(-62, 0, 0); hall.rotation.y = Math.PI / 2;
    const wood = toon(0xc23a1c), roofM = toon(0x2a2026), white = toon(0xe8e0d0);
    const hb = new THREE.Mesh(new THREE.BoxGeometry(16, 5, 9), white); hb.position.y = 3.2; hall.add(hb);
    for (const x of [-7, -3.5, 0, 3.5, 7]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 5, 8), wood); c.position.set(x, 3.2, 4.6); hall.add(c); }
    const rf = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4, 1), roofM); rf.rotation.y = Math.PI / 4; rf.scale.set(13.5, 5, 8.5); rf.position.y = 8.1; hall.add(rf);
    const base = new THREE.Mesh(new THREE.BoxGeometry(18, 0.8, 11), toon(0x6e675d)); base.position.y = 0.4; hall.add(base);
    G.add(hall);
    // mountains against the sunset
    G.add(inst(new THREE.ConeGeometry(1, 1, 7), toon(0x3a1a30), around(12, 95, 140, (x, z) => { const h = rnd(22, 46); return { x, z, y: h / 2 - 2, sx: h * 1.5, sy: h, sz: h * 1.5 }; })));
    return G;
  },
  rooftop: () => {
    const G = new THREE.Group();
    // the tower under the roof, its windows lit
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(18.05, 18.4, 90, 48, 1, true), new THREE.MeshBasicMaterial({ map: (() => { const t = windowTex(['rgba(255,220,150,.9)', 'rgba(160,210,255,.85)'], 0.35); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 8); return t; })(), color: 0x9098b0 }));
    tower.position.y = -45.3; G.add(tower);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(18.1, 0.18, 6, 64), toon(0x6a6e7c)); lip.rotation.x = Math.PI / 2; lip.position.y = 0.95; G.add(lip);
    const wallM = toon(0x585c6a);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(18.1, 18.1, 0.95, 64, 1, true), wallM); wall.position.y = 0.47; wall.material.side = THREE.DoubleSide; G.add(wall);
    // railing posts on the parapet
    G.add(inst(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 5), toon(0x9aa0b0), around(64, 17.95, 17.95, (x, z) => ({ x, z, y: 1.5 }))));
    const rail = new THREE.Mesh(new THREE.TorusGeometry(17.95, 0.05, 5, 96), toon(0x9aa0b0)); rail.rotation.x = Math.PI / 2; rail.position.y = 2.05; G.add(rail);
    // water tanks on legs, AC units, an antenna with its red light
    const metal = toon(0x7a7f8e), metalD = toon(0x4a4e5a);
    for (const [a, r] of [[0.7, 15.6], [2.6, 15.2]]) {
      const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const tk = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 16), metal); tk.position.y = 2.6; g.add(tk);
      const o = new THREE.Mesh(tk.geometry, OUTL); o.scale.setScalar(1.04); tk.add(o);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.5, 16), metalD); cap.position.y = 3.95; g.add(cap);
      for (const [lx, lz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.12), metalD); l.position.set(lx, 0.75, lz); g.add(l); }
      G.add(g);
    }
    G.add(inst(new THREE.BoxGeometry(1, 1, 1), toon(0xb8bcc8), around(7, 14.6, 15.6, (x, z, a) => ({ x, z, y: 0.5, sx: 1.6, sy: 1, sz: 1.1, ry: -a })).filter((o, i) => i % 2 === 0), 0.04));
    const ant = new THREE.Group(); ant.position.set(-12, 0, -9.5);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 9, 6), metalD); mast.position.y = 4.5; ant.add(mast);
    const blink = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xff2030, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); blink.position.y = 9.1; blink.scale.set(1.6, 1.6, 1); ant.add(blink);
    G.add(ant); G.userData.blink = blink;
    // a neon sign on a frame over the edge
    const sign = new THREE.Group(); sign.position.set(9, 0, -14.5); sign.lookAt(0, 0, 0);
    const frame = metalD;
    for (const x of [-3, 3]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 6, 0.16), frame); l.position.set(x, 3, -0.3); sign.add(l); }
    const drawNeon = (g2, w2, h2) => {
      g2.fillStyle = '#0a0612'; g2.fillRect(0, 0, w2, h2);
      g2.font = '900 104px "Black Han Sans", sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
      g2.shadowColor = '#ff4fd8'; g2.shadowBlur = 24; g2.fillStyle = '#ffd0f4'; g2.fillText('장애', w2 * 0.33, h2 * 0.54);
      g2.shadowColor = '#4fd8ff'; g2.fillStyle = '#d0f4ff'; g2.fillText('대전', w2 * 0.74, h2 * 0.54);
      g2.strokeStyle = '#ff4fd8'; g2.lineWidth = 5; g2.shadowColor = '#ff4fd8'; g2.strokeRect(8, 8, w2 - 16, h2 - 16);
    };
    const neonTex = canvasTex(512, 160, drawNeon);
    // the sign's letters wait for the display font
    if (document.fonts && document.fonts.load) document.fonts.load('104px "Black Han Sans"').then(() => { const c = neonTex.image; drawNeon(c.getContext('2d'), c.width, c.height); neonTex.needsUpdate = true; }).catch(() => {});
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.3), new THREE.MeshBasicMaterial({ map: neonTex })); panel.position.y = 5.2; sign.add(panel);
    G.add(sign);
    // the city below and around: towers whose tops sit under the roof, a few rising past it
    const mats = [['rgba(255,214,150,.9)', 'rgba(150,200,255,.85)'], ['rgba(255,110,210,.9)', 'rgba(120,230,255,.9)'], ['rgba(255,200,120,.9)']].map((cols, k) => new THREE.MeshBasicMaterial({ map: windowTex(cols, [0.4, 0.3, 0.25][k]), fog: true }));
    for (let k = 0; k < 3; k++) G.add(inst(BOXUP, mats[k], around(34, 30, 120, (x, z, a) => { const top = rnd(-30, k === 1 ? 18 : 6); return { x, z, y: -90, sx: rnd(7, 15), sy: 90 + top, sz: rnd(7, 13), ry: -a }; })));
    // light rain falling past the roof
    return G;
  },
  bamboo: () => {
    const G = new THREE.Group();
    // a grove of tall stalks with their rings, leaning a little; leaves high up
    const stalkM = toon(0x6a8a3a), stalkD = toon(0x3e5a28), nodeM = toon(0x2e4420), leafM = toon(0x234a1e, { side: THREE.DoubleSide }), leafM2 = toon(0x3a6a28, { side: THREE.DoubleSide });
    const list = [];
    for (let i = 0; i < 150; i++) { const a = rnd(0, TAU), r = 14.5 + Math.pow(Math.random(), 0.7) * 26; list.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, h: rnd(11, 19), rr: rnd(0.07, 0.13), rx: rnd(-0.06, 0.06), rz: rnd(-0.06, 0.06) }); }
    const stalk = new THREE.CylinderGeometry(1, 1, 1, 7); stalk.translate(0, 0.5, 0);
    [stalkM, stalkD].forEach((m, k) => G.add(inst(stalk, m, list.filter((o, i) => i % 2 === k).map(o => ({ x: o.x, z: o.z, y: 0, sx: o.rr, sy: o.h, sz: o.rr, rx: o.rx, rz: o.rz })))));
    const nodes = [];
    for (const o of list) for (let y = 1.2; y < o.h; y += rnd(1.1, 1.6)) nodes.push({ x: o.x + o.rz * -y, z: o.z + o.rx * y, y, sx: o.rr * 1.25, sy: 0.06, sz: o.rr * 1.25 });
    G.add(inst(new THREE.CylinderGeometry(1, 1, 1, 7), nodeM, nodes));
    const leaves = [];
    for (const o of list) for (let k = 0; k < 4; k++) leaves.push({ x: o.x + o.rz * -o.h + rnd(-1.2, 1.2), z: o.z + o.rx * o.h + rnd(-1.2, 1.2), y: o.h * rnd(0.7, 1.0), sx: rnd(1.2, 2.2), sy: rnd(0.5, 0.9), sz: rnd(1.2, 2.2), rx: rnd(-0.6, 0.6), ry: rnd(0, 3), rz: rnd(-0.6, 0.6) });
    [leafM, leafM2].forEach((m, k) => G.add(inst(new THREE.ConeGeometry(1, 1, 5), m, leaves.filter((o, i) => i % 2 === k))));
    // lanterns of paper on low posts, and boulders with moss
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.4, r = 15.2, g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.1, 5), toon(0x2a2018)); post.position.y = 0.55; g.add(post);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.42, 8), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); lamp.position.y = 1.25; g.add(lamp);
      const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: 0xffc070, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); fl.position.y = 1.25; fl.scale.set(1.8, 1.8, 1); g.add(fl);
      G.add(g);
    }
    G.add(inst(new THREE.DodecahedronGeometry(1, 0), toon(0x4a5040), around(14, 13.6, 18, (x, z) => ({ x, z, y: 0.2, sx: rnd(0.4, 1.0), sy: rnd(0.3, 0.7), sz: rnd(0.4, 1.0), rx: rnd(0, 3), ry: rnd(0, 3) })), 0.05));
    G.add(inst(new THREE.ConeGeometry(1, 1, 9), toon(0x081410), around(14, 80, 120, (x, z) => { const h = rnd(18, 34); return { x, z, y: h / 2 - 2, sx: h * 1.4, sy: h, sz: h * 1.4 }; })));
    return G;
  },
  snow: () => {
    const G = new THREE.Group();
    // pines under snow, rocks with white caps, white peaks behind
    const pine = toon(0x1e3a32), snowM = toon(0xf2f6ff), rock = toon(0x5a6070);
    const trees = around(40, 19, 44, (x, z) => ({ x, z, h: rnd(5, 11) }));
    G.add(inst(new THREE.ConeGeometry(1, 1, 8), pine, trees.flatMap(t => [0, 1, 2].map(k => ({ x: t.x, z: t.z, y: t.h * (0.35 + k * 0.22), sx: t.h * (0.28 - k * 0.06), sy: t.h * 0.42, sz: t.h * (0.28 - k * 0.06) })))));
    G.add(inst(new THREE.ConeGeometry(1, 1, 8), snowM, trees.flatMap(t => [0, 1, 2].map(k => ({ x: t.x, z: t.z, y: t.h * (0.46 + k * 0.22), sx: t.h * (0.2 - k * 0.045), sy: t.h * 0.22, sz: t.h * (0.2 - k * 0.045) })))));
    G.add(inst(new THREE.CylinderGeometry(0.12, 0.16, 1, 5), toon(0x3a2a20), trees.map(t => ({ x: t.x, z: t.z, y: t.h * 0.08, sy: t.h * 0.16 }))));
    const rocks = around(16, 14, 19, (x, z) => ({ x, z, s: rnd(0.4, 1.2) }));
    G.add(inst(new THREE.DodecahedronGeometry(1, 0), rock, rocks.map(o => ({ x: o.x, z: o.z, y: o.s * 0.35, sx: o.s, sy: o.s * 0.75, sz: o.s, ry: rnd(0, 3) })), 0.05));
    G.add(inst(new THREE.DodecahedronGeometry(1, 0), snowM, rocks.map(o => ({ x: o.x, z: o.z, y: o.s * 0.72, sx: o.s * 0.85, sy: o.s * 0.3, sz: o.s * 0.85 }))));
    const peaks = around(12, 90, 140, (x, z) => { const h = rnd(30, 60); return { x, z, h }; });
    G.add(inst(new THREE.ConeGeometry(1, 1, 7), toon(0x6a7890), peaks.map(p => ({ x: p.x, z: p.z, y: p.h / 2 - 2, sx: p.h * 1.3, sy: p.h, sz: p.h * 1.3 }))));
    G.add(inst(new THREE.ConeGeometry(1, 1, 7), toon(0xf4f8ff), peaks.map(p => ({ x: p.x, z: p.z, y: p.h * 0.78 - 2, sx: p.h * 0.58, sy: p.h * 0.44, sz: p.h * 0.58 }))));
    // a weathered shrine gate half under snow, for a landmark
    G.add(toriiRow([{ x: 0, z: -19, ry: 0, s: 1.25 }], toon(0x9a3a2a), toon(0x2a2224)));
    return G;
  }
});
