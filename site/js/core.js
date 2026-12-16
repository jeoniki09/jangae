'use strict';
/* ============================================================
   장애대전 3D: the seeded engine decides every blow; this script stages those events as a 3D fight,
   and wraps it in the game's menus (quick, custom, lab, tournament, analysis, saves, codex).
   Globals from the earlier scripts: three.js, the engine (simulate, MOVES, TUNE, CHAR, SHIKI, …) and the
   word list (IDS, FX, names, describe, …).
   ============================================================ */
const $ = id => document.getElementById(id);
// every fighter list (1:1 roster, AI 매칭, 캐릭터 소개 tabs, the menu line-up) reads strongest first:
// the average 1:1 win rate in the balance data, so the order follows the balance by itself
{
  const avg = id => { const v = Object.values((PRE.m && PRE.m[id]) || {}); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0; };
  // (V89) the unreleased come after the released, the higher grade first (then the stronger)
  const un = id => (UNRELEASED.includes(id) ? 1 : 0), gr = id => (un(id) ? GRADE_N[id] : 0);
  IDS.sort((a, b) => un(a) - un(b) || gr(a) - gr(b) || avg(b) - avg(a) || CHAR_IDS.indexOf(a) - CHAR_IDS.indexOf(b));
  // (V66) 하율 (67급) always comes last on the character lists, strongest as he is
}
// 등급 (labels; V77): 특급 한길·홍림·야동, 1급 대도·예성, 2급 익배·조바오·제웅 (V89), 3급 형진·호창, 4급 코윤·채호·주환·홍찬·동연·규언·재원 (V5.7)
// (each grade's average 1:1 win rate sits in its own band — check after a balance change)
const GRADE_OF = { sukuna: -1, gojo: 0, yuta: 0, nanami: 0, kashimo: 1, toji: 1, panda: 2, nobara: 2,
  megumi: 2, jaegyu: 4, jaegyuJ: 4, jahom: 4, hochang: 3, koyun: 4, hyungjin: 3, jogo: 4, geto: 4, chaeho: 4, hongchan: 4 }; // (V77)
const GRADE_NAME = {}, GRADE_SEAL = {};
for (const id of IDS) { const g = GRADE_OF[id] === undefined ? 4 : GRADE_OF[id]; GRADE_NAME[id] = g < 0 ? '67급' : g ? g + '급' : '특급'; GRADE_SEAL[id] = g < 0 ? '67' : ['특', '1', '2', '3', '4'][g]; } // (V79) no kanji
// the game runs a little slower than its timings say (at 1×); the speed button multiplies on top
const PACE = 0.816; // (V77) 0.8× the old pace (0.85): 0.68; (V5.7) 1.2× that (the user)
const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const EASE = {
  lin: t => t,
  out: t => 1 - Math.pow(1 - t, 3),
  out2: t => 1 - (1 - t) * (1 - t),
  in: t => t * t * t,
  in2: t => t * t,
  inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  expo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))
};
// (V58.2) 최적화 모드, for slow devices: saved like the home screen's other switches, and read before the renderer is made (its
// antialiasing is fixed at creation; everything else follows the switch at once: app/boot.js setLite)
const LITE_SAVED = (() => { try { return localStorage.getItem('jjk3d:lite') === '1'; } catch (err) { return false; } })();
let LITE = LITE_SAVED;
const REDUCE_OS = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
// 최적화 모드 takes the reduced-motion path too: no fidgets, joint springs, cheers, hit-stop, impacts, shakes, trails or confetti
let REDUCE = REDUCE_OS || LITE;
// short names for tight spots (the HUD, the caption chip)
const SHORT = { gojo: '한길', sukuna: '하율', yuta: '홍림', nanami: '야동', nobara: '제웅', toji: '대도', megumi: '익배', panda: '조바오', kashimo: '예성', geto: '동연', jogo: '주환',
  hyungjin: '형진', hochang: '호창', hongchan: '홍찬', chaeho: '채호', koyun: '코윤', jaegyu: '규언', jaegyuJ: '재원', jahom: '자홈' };
const shortOf = id => (names[id] && names[id] !== FX[id].name ? names[id].split(' ').pop() : SHORT[id] || id);
const CSSC = {}, HEX = {};
for (const id of IDS) { CSSC[id] = FX[id].col; HEX[id] = parseInt(FX[id].col.slice(1), 16); }
CSSC.rika = '#ff5ce0'; HEX.rika = 0xff5ce0; CSSC.maho = '#c49bff'; HEX.maho = 0xc49bff; // 최홍림 (V77: was 대하율)
const FXC = id => (HEX[id] !== undefined ? HEX[id] : 0xffffff);
const DOMAIN = { gojo: 'void', yuta: 'swords', megumi: 'garden', nanami: 'toilet', nobara: 'hell', koyun: 'social' }; // (V66: these five; V5.7 코윤 too)
const DOMAIN_COL = { void: 0xc9ccd4, shrine: 0x8fa31e, swords: 0xc49bff, garden: 0x19d8c4, volcano: 0xffc06a, court: 0xff9d3a, toilet: 0xf2d43a, hell: 0xff3b2e, social: 0xe0303a };

/* ---------- renderer ---------- */
const canvas = $('stage');
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !LITE_SAVED, powerPreference: 'high-performance' });
} catch (err) { renderer = null; }
const GL_OK = !!renderer;
const PR = Math.min(window.devicePixelRatio || 1, 1.75);
if (GL_OK) {
  renderer.setPixelRatio(LITE ? 1 : PR); // 최적화 모드: one pixel per CSS pixel
  renderer.setClearColor(0x05060b, 1);
  // (V85) keep every shader program once it is compiled. Effects throw their materials away after each move, and three.js
  // deleted a program with the last material using it, so the next move compiled the same program again (a hitch).
  const progs = renderer.info.programs, push = progs.push;
  progs.push = function (pr) { pr.usedTimes++; return push.apply(this, arguments); };
}
const scene = new THREE.Scene();
// (V83) Before each frame three.js works out where every object in the scene is (updateMatrixWorld), hidden or not. Most of the
// scene is hidden at any time (the fighters not in the fight, summons, arenas seen before, domain sets: about 4,400 of 5,300
// objects), so in that one per-frame pass a hidden branch is skipped and marked to be worked out in full the moment it shows
// again (the same as if it had never been skipped). Every other call (building a body, an explicit update) works as before.
let skipHidden = false;
const _updateMW = THREE.Object3D.prototype.updateMatrixWorld;
THREE.Object3D.prototype.updateMatrixWorld = function (force) {
  if (skipHidden && !this.visible) { this.matrixWorldNeedsUpdate = true; return; }
  return _updateMW.call(this, force);
};
scene.updateMatrixWorld = function (force) { skipHidden = true; try { return _updateMW.call(this, force); } finally { skipHidden = false; } };
const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 500);
camera.position.set(0, 3, 11);

let composer = null, bloom = null, impactPass = null, gradePass = null;
/* (V5.3) the grade: the last touch on every frame (after the glow, so it lights nothing up) — a little more colour and contrast,
   shadows leaning cool and highlights warm, and the corners settling into the dark */
const GRADE_SHADER = {
  uniforms: { tDiffuse: { value: null }, aspect: { value: 1 }, sat: { value: 1.1 }, con: { value: 1.06 }, vig: { value: 0.22 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: [
    'uniform sampler2D tDiffuse; uniform float aspect, sat, con, vig; varying vec2 vUv;',
    'void main(){',
    '  vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb;',
    '  float l = dot(c, vec3(.299, .587, .114));',
    '  c = mix(vec3(l), c, sat);',
    '  c = (c - .5) * con + .5;',
    '  c += vec3(-.010, .002, .022) * (1. - smoothstep(0., .45, l)) + vec3(.018, .010, -.012) * smoothstep(.55, 1., l);',
    '  float r = length((vUv - .5) * vec2(aspect, 1.)); c *= 1. - vig * smoothstep(.42, 1.05, r);',
    '  gl_FragColor = vec4(clamp(c, 0., 1.), t.a);',
    '}'].join('\n')
};
/* the impact pass: for the big moments only (it switches itself off the rest of the time)
   blur pulls the picture toward a point (negative: away), chroma splits the colours along the same rays,
   inv turns the frame to a negative, cut slides one side of a line along it: the world being cut */
const IMPACT_SHADER = {
  uniforms: { tDiffuse: { value: null }, center: { value: new THREE.Vector2(0.5, 0.5) }, blur: { value: 0 }, chroma: { value: 0 }, inv: { value: 0 }, vig: { value: 0 },
    cutN: { value: new THREE.Vector2(0, 1) }, cutC: { value: 0 }, cutK: { value: 0 }, aspect: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: [
    'uniform sampler2D tDiffuse; uniform vec2 center; uniform float blur, chroma, inv, vig, cutC, cutK, aspect; uniform vec2 cutN; varying vec2 vUv;',
    'void main(){',
    '  vec2 uv = vUv; float edge = 0.;',
    '  if (cutK != 0.) { vec2 p = (uv - .5) * vec2(aspect, 1.); float s = dot(p, cutN) - cutC; vec2 t = vec2(-cutN.y, cutN.x) / vec2(aspect, 1.);',
    '    uv += t * (s > 0. ? cutK : -cutK * .45); edge = smoothstep(.006, 0., abs(s)) * clamp(abs(cutK) * 30., 0., 1.); }',
    '  vec2 d = uv - center; vec3 c = vec3(0.); float tot = 0.;',
    '  for (int i = 0; i < 9; i++) { float f = float(i) / 9.; float k = 1. - blur * f * .3; float w = 1. - f * .6; vec2 q = center + d * k;',
    '    c.r += texture2D(tDiffuse, q + d * chroma).r * w; c.g += texture2D(tDiffuse, q).g * w; c.b += texture2D(tDiffuse, q - d * chroma).b * w; tot += w; }',
    '  c /= tot;',
    '  c += vec3(1., .92, .92) * edge * 1.6;',
    '  c = mix(c, vec3(1.) - c, inv);',
    '  float r = length((vUv - .5) * vec2(aspect, 1.)); c *= 1. - vig * smoothstep(.25, .9, r);',
    '  gl_FragColor = vec4(c, 1.);',
    '}'].join('\n')
};
function setupBloom() {
  if (!GL_OK || !THREE.EffectComposer || !THREE.RenderPass || !THREE.UnrealBloomPass) return;
  try {
    // (V5.3) the frame is drawn into a multisampled buffer (WebGL2), so edges stay smooth with the glow on: the renderer's own
    // antialiasing only reaches the screen, which the glow pass never draws the scene into (V85 found the edges jagged)
    let rt;
    if (renderer.capabilities.isWebGL2 && THREE.WebGLMultisampleRenderTarget) {
      const sz = renderer.getDrawingBufferSize(new THREE.Vector2());
      rt = new THREE.WebGLMultisampleRenderTarget(Math.max(1, sz.x), Math.max(1, sz.y), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
      rt.samples = 4;
    }
    composer = new THREE.EffectComposer(renderer, rt);
    if (rt) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(window.innerWidth || 1, window.innerHeight || 1); }
    composer.addPass(new THREE.RenderPass(scene, camera));
    bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), 0.8, 0.4, 0.9);
    composer.addPass(bloom);
    if (THREE.ShaderPass) {
      gradePass = new THREE.ShaderPass(GRADE_SHADER); gradePass.uniforms.aspect.value = (window.innerWidth || 1) / (window.innerHeight || 1); composer.addPass(gradePass);
      impactPass = new THREE.ShaderPass(IMPACT_SHADER); impactPass.enabled = false; composer.addPass(impactPass);
    }
  } catch (err) { composer = null; bloom = null; impactPass = null; gradePass = null; }
}
// (V63) 최적화 모드 lets go of the glow pass and all its buffers (setupBloom makes them again when it is turned off);
// started in 최적화 모드, they are never made at all
function dropBloom() {
  try {
    if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); }
    if (bloom && bloom.dispose) bloom.dispose();
    if (impactPass && impactPass.material) impactPass.material.dispose();
    if (gradePass && gradePass.material) gradePass.material.dispose();
  } catch (err) { /* already gone with the context */ }
  composer = null; bloom = null; impactPass = null; gradePass = null;
  if (typeof IMPACTS !== 'undefined') IMPACTS.length = 0;
}
if (!LITE) setupBloom();
// impacts in flight: each fades over its own time; they add up
const IMPACTS = [];
function impact(o) {
  if (REDUCE || !impactPass) return;
  let cx = 0.5, cy = 0.5;
  const at = o.at && o.at.isVector3 ? o.at.clone().project(camera) : null;
  if (at && at.z < 1) { cx = clamp((at.x + 1) / 2, 0.05, 0.95); cy = clamp((at.y + 1) / 2, 0.05, 0.95); }
  const x = { t: 0, d: (o.ms || 500) / 1000, blur: o.blur || 0, chroma: o.chroma || 0, inv: SET.flash ? o.inv || 0 : 0, vig: o.vig || 0, cutK: o.cutK || 0, cx, cy, hold: o.hold || 0 };
  if (o.cutK) {
    // the cut runs through `at` at screen angle cutA
    const a = o.cutA || 0, n = new THREE.Vector2(-Math.sin(a), Math.cos(a)), asp = view.w / view.h;
    x.cutN = n; x.cutC = ((cx - 0.5) * asp) * n.x + (cy - 0.5) * n.y;
  }
  IMPACTS.push(x);
}
function updateImpact(dt) {
  if (!impactPass) return;
  const U = impactPass.uniforms;
  let blur = 0, chroma = 0, inv = 0, vig = 0, cut = 0, cx = 0, cy = 0, wsum = 0;
  for (let i = IMPACTS.length - 1; i >= 0; i--) {
    const x = IMPACTS[i];
    x.t += dt;
    const p = Math.min(1, Math.max(0, x.t - x.hold) / x.d);
    if (x.t >= x.d + x.hold) { IMPACTS.splice(i, 1); continue; }
    const k = (1 - p) * (1 - p);
    blur += x.blur * k; chroma += x.chroma * k; inv = Math.max(inv, x.inv * (p < 0.35 ? 1 : 0)); vig = Math.max(vig, x.vig * k);
    if (x.cutK) { cut += x.cutK * (p < 0.12 ? p / 0.12 : 1 - (p - 0.12) / 0.88); U.cutN.value.copy(x.cutN); U.cutC.value = x.cutC; }
    const w = Math.abs(x.blur) + x.chroma * 20 + 0.001; cx += x.cx * w; cy += x.cy * w; wsum += w;
  }
  const on = IMPACTS.length > 0;
  impactPass.enabled = on;
  if (!on) return;
  U.blur.value = blur; U.chroma.value = chroma; U.inv.value = inv; U.vig.value = vig; U.cutK.value = cut;
  U.center.value.set(cx / wsum, cy / wsum); U.aspect.value = view.w / view.h;
}
function clearImpacts() { IMPACTS.length = 0; if (impactPass) impactPass.enabled = false; }

/* ---------- the clear part of the screen ----------
   Menus and the battle HUD cover parts of the canvas. view.top/bottom/left/right say how much is covered on
   each side; the picture is shifted (setViewOffset) so the 3D scene is centred in what is left, and every
   framing check keeps bodies inside it. */
const view = { w: 1, h: 1, top: 0, bottom: 0, left: 0, right: 0 };
let measureInsets = () => {}; // the app replaces this: it knows which screen is up
function applyView() {
  if (!GL_OK) return;
  camera.aspect = view.w / view.h;
  camera.setViewOffset(view.w, view.h, (view.right - view.left) / 2, (view.bottom - view.top) / 2, view.w, view.h);
  camera.updateProjectionMatrix();
}
function resize() {
  const w = window.innerWidth || 1, h = window.innerHeight || 1;
  view.w = w; view.h = h;
  if (!GL_OK) return;
  renderer.setSize(w, h, false);
  measureInsets();
  applyView();
  if (composer) {
    if (composer.setPixelRatio) composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(w, h);
    if (bloom) bloom.setSize(Math.round(w * renderer.getPixelRatio() * 0.5), Math.round(h * renderer.getPixelRatio() * 0.5)); // bloom at half resolution
    if (gradePass) gradePass.uniforms.aspect.value = w / h;
  }
}
window.addEventListener('resize', () => resize());

/* ---------- game clock: speed, pause, slow motion and hit-stop all bend one timeline ---------- */
const clock = { t: 0, real: 0, speed: 1, paused: false, slow: 1, slowUntil: 0, stopUntil: 0 };
let runId = 0;
const ABORT = { abort: true };
const timers = [], tweens = [];
function wait(ms) {
  const id = runId;
  return new Promise((res, rej) => timers.push({ at: clock.t + ms / 1000, id, res, rej }));
}
function tween(ms, fn, ease) {
  const id = runId;
  return new Promise((res, rej) => tweens.push({ t: 0, d: Math.max(0.001, ms / 1000), fn, ease: ease || EASE.inOut, id, res, rej }));
}
const go = p => { if (p && p.catch) p.catch(() => {}); return p; }; // fire and forget
function abortAll() {
  runId++;
  for (const x of timers.splice(0)) x.rej(ABORT);
  for (const x of tweens.splice(0)) x.rej(ABORT);
}
function hitstop(ms) { if (!REDUCE) clock.stopUntil = Math.max(clock.stopUntil, clock.real + ms / 1000 / Math.max(1, clock.speed * 0.7)); }
function slowmo(k, ms) { clock.slow = k; clock.slowUntil = clock.real + ms / 1000 / Math.max(1, clock.speed); }
function stepTime(rdt) {
  clock.real += rdt;
  if (clock.real > clock.slowUntil) clock.slow = 1;
  let k = clock.paused ? 0 : clock.speed * clock.slow * PACE;
  if (clock.real < clock.stopUntil) k *= 0.04;
  const dt = rdt * k;
  clock.t += dt;
  for (let i = 0; i < tweens.length; i++) {
    const x = tweens[i];
    x.t += dt;
    const p = Math.min(1, x.t / x.d);
    try { x.fn(x.ease(p), p); } catch (err) { console.error(err); }
    if (p >= 1) { tweens.splice(i, 1); i--; x.res(); }
  }
  for (let i = 0; i < timers.length; i++) {
    if (timers[i].at <= clock.t) { const x = timers[i]; timers.splice(i, 1); i--; x.res(); }
  }
  document.documentElement.style.setProperty('--spd', String(clamp(clock.speed * clock.slow, 0.3, 3)));
  return dt;
}

/* ---------- camera director ----------
   By default it frames everyone on the field from the side the acting team stands on, so the one acting is in
   the foreground and the targets beyond: depth instead of a flat side view. Shots override it for a moment. */
const cam = {
  pos: new V3(0, 3, 11), look: new V3(0, 1.1, 0), side: 1, drift: 0,
  shot: null, k: 4.5, shake: 0, kick: 0, fov: 46, az: 0, el: 0.25, r: 9, orbit: null,
  // (V65) the free camera stays behind one side (home: team 0, the player's) and only leans toward whoever acts;
  // every channel moves on a critically damped spring (v: its speed), and a new shot that would swing it round is a cut
  home: -1, v: { az: 0, el: 0, r: 0, fov: 0, x: 0, y: 0, z: 0 }, retarget: false, fd: 0
};
const tmpV = new V3(), tmpV2 = new V3();
const fitQ = new V3(), fitCam = new THREE.PerspectiveCamera(46, 1, 0.1, 500);
// the clear part of the screen in normalised device coordinates, shrunk by a margin
function clearBox(xm) {
  const x0 = -1 + 2 * (view.left + 6) / view.w, x1 = 1 - 2 * (view.right + 6) / view.w;
  const y1 = 1 - 2 * (view.top + 8) / view.h, y0 = -1 + 2 * (view.bottom + 8) / view.h;
  const cx = (x0 + x1) / 2, hx = (x1 - x0) / 2 * (xm || 0.9);
  return { x0: cx - hx, x1: cx + hx, y0, y1 };
}
// do these points all sit inside the clear part of the screen, seen from pos?
function fits(pos, look, xm, fov, list) {
  fitCam.fov = fov || cam.fov; fitCam.aspect = view.w / view.h;
  fitCam.position.copy(pos); fitCam.lookAt(look); fitCam.updateMatrixWorld(true);
  fitCam.setViewOffset(view.w, view.h, (view.right - view.left) / 2, (view.bottom - view.top) / 2, view.w, view.h); fitCam.updateProjectionMatrix();
  const B = clearBox(xm);
  for (const v of list) { const q = fitQ.copy(v).project(fitCam); if (q.x < B.x0 || q.x > B.x1 || q.y > B.y1 || q.y < B.y0 || q.z > 1) return false; }
  return true;
}
// head-to-toe corner points of a set of bodies, as seen across `side`
function boxPts(bodies, side, out) {
  out = out || [];
  out.length = 0;
  for (const b of bodies) {
    const w = b.w || 0.45, y0 = b.y0 || 0, y1 = (b.y || 0) + (b.h || 2.0);
    for (const [dx, y] of [[w, y0 + 0.04], [-w, y0 + 0.04], [w, y1], [-w, y1]]) out.push(new V3(b.x + side.x * dx, y, b.z + side.z * dx));
  }
  return out;
}
const framePts = [];
function framePose(out) {
  const bodies = stageBodies();
  if (!bodies.length) { out.pos.set(0, 3, 10); out.look.set(0, 1.1, 0); out.fov = 46; return out; }
  // the line between the two sides' centres
  const c = [new V3(), new V3()], n = [0, 0];
  for (const b of bodies) { c[b.team].x += b.x; c[b.team].z += b.z; n[b.team]++; }
  for (let t = 0; t < 2; t++) if (n[t]) c[t].multiplyScalar(1 / n[t]);
  const A = n[0] ? c[0] : new V3(-1, 0, 0), B = n[1] ? c[1] : new V3(1, 0, 0);
  const mid = A.clone().add(B).multiplyScalar(0.5);
  const axis = B.clone().sub(A); axis.y = 0;
  if (axis.lengthSq() < 0.0001) axis.set(1, 0, 0);
  axis.normalize();
  const perp = new V3(-axis.z, 0, axis.x);
  // stay on the side of the line the camera is already on
  if (perp.dot(tmpV.subVectors(cam.pos, mid)) < 0) perp.multiplyScalar(-1);
  // a phone's clear area is near square once the HUD and the hand of talismans are up: still frame it in depth
  const portrait = view.w < 600 || (view.w - view.left - view.right) / (view.h - view.top - view.bottom) < 0.9;
  // on a tall screen the camera stands behind its home side (one near, the others beyond: depth), leaning a little toward
  // the side acting (V65: it used to swing right round to the acting side every turn, 120° back and forth)
  const th = (portrait ? 0.95 : 0.34) * cam.home + (portrait ? 0.15 : 0.12) * cam.side + Math.sin(cam.drift) * 0.07;
  const dir = perp.multiplyScalar(Math.cos(th)).add(axis.clone().multiplyScalar(Math.sin(th)));
  // look a little above the middle of everyone's height
  let ym = 0; for (const b of bodies) ym += (b.y || 0) + (b.h || 2) * 0.5; ym /= bodies.length;
  const look = mid.clone(); look.y = clamp(ym, 0.9, 1.6);
  boxPts(bodies, new V3(dir.z, 0, -dir.x), framePts);
  // the camera stays inside the ring of the arena; when everyone is spread out it widens its lens instead
  const R = 14.2, b = mid.x * dir.x + mid.z * dir.z, cc = mid.x * mid.x + mid.z * mid.z - R * R;
  const dMax = Math.max(4, -b + Math.sqrt(Math.max(0, b * b - cc)));
  // (V65) the nearest distance that keeps everyone in the clear part of the screen, found by halving (no steps to pump between);
  // the lens opens only when the arena's ring stops the camera, and as little as needed
  // where the camera stands at distance d: inside the ring it rises gently; past the ring (when nothing else holds everyone,
  // three a side on a tall screen) it climbs steeply, looking down over the scenery, so nobody is left off the picture or under the HUD
  const placeAt = d => { out.pos.copy(mid).addScaledVector(dir, d); out.pos.y = 1.45 + Math.min(d, dMax) * 0.12 + Math.max(0, d - dMax) * 0.45; };
  const fitAt = (d, fov) => { placeAt(d); return fits(out.pos, look, 0.88, fov, framePts); };
  let d = 4, fov = 46;
  if (!fitAt(4, 46)) {
    if (fitAt(dMax, 46)) { let lo = 4, hi = dMax; for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; if (fitAt(m, 46)) hi = m; else lo = m; } d = hi; }
    else if (fitAt(dMax, 64)) { let lo = 46, hi = 64; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; if (fitAt(dMax, m)) hi = m; else lo = m; } d = dMax; fov = hi; }
    else { fov = 64; let lo = dMax, hi = dMax + 22; if (fitAt(hi, 64)) { for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (fitAt(m, 64)) hi = m; else lo = m; } } d = hi; }
  }
  // small changes are let go: the picture doesn't breathe with every step somebody takes
  if (cam.fd && fov === 46 && Math.abs(d - cam.fd) < cam.fd * 0.05 && fitAt(cam.fd, 46)) d = cam.fd;
  cam.fd = d;
  placeAt(d); out.fov = fov;
  out.look.copy(look);
  return out;
}
const frameOut = { pos: new V3(), look: new V3(), fov: 46 };
// A shot that keeps the given bodies inside the clear part of the screen: the camera looks at `look` from the
// horizontal direction `dirv`, rising `elev` per unit of distance, and backs off until every body fits.
// bodies: vectors (a standing human at that spot) or {x, y, z, h, w}
// (V65) is the view from pos to look blocked near the camera by somebody who isn't in the shot?
function blockedView(pos, look, subjects) {
  if (typeof stageBodies !== 'function') return false;
  const vx = look.x - pos.x, vz = look.z - pos.z, L2 = vx * vx + vz * vz;
  if (L2 < 1e-4) return false;
  for (const b of stageBodies()) {
    if (subjects.some(q => Math.hypot(q.x - b.x, q.z - b.z) < 0.4)) continue;
    const t = ((b.x - pos.x) * vx + (b.z - pos.z) * vz) / L2;
    if (t <= 0 || t >= 0.85) continue;
    const y = pos.y + (look.y - pos.y) * t, R = 0.55 * Math.max(1, (b.h || 2) / 2.1);
    if (Math.hypot(b.x - (pos.x + vx * t), b.z - (pos.z + vz * t)) < R && y < (b.y || 0) + (b.h || 2) + 0.15) return true;
  }
  return false;
}
function shotFit(look, dirv, elev, bodies, o) {
  o = o || {};
  const subj = bodies.map(b => (b.isVector3 ? { x: b.x, z: b.z, y: b.y > 0.3 ? b.y : 0, h: 2.0 } : b));
  const base = dirv.clone().setY(0).normalize();
  const pos = new V3(), first = new V3();
  // (V65) when someone outside the shot stands in front of the lens, turn the shot a little round its subject (either way)
  for (const turn of [0, 0.4, -0.4, 0.8, -0.8]) {
    const dv = base.clone().applyAxisAngle(UP_AXIS, turn), side = new V3(-dv.z, 0, dv.x);
    const pts = boxPts(subj, side, []);
    let d = o.min || 2.6;
    for (; d < 26; d += 0.3) {
      pos.copy(look).addScaledVector(dv, d); pos.y = look.y + (elev || 0.1) * d + (o.lift || 0);
      if (!o.free && Math.hypot(pos.x, pos.z) > 14.2) break;
      if (fits(pos, look, o.xm || 0.82, o.fov || 46, pts)) break;
    }
    if (turn === 0) first.copy(pos);
    if (!blockedView(pos, look, subj)) break;
    if (turn === -0.8) pos.copy(first);
  }
  camShot(pos, look, o.k || 5, o.fov || 46, o.free);
}
const UP_AXIS = new V3(0, 1, 0);
function camShot(pos, look, k, fov, free) {
  const p = pos.clone(), l = Math.hypot(p.x, p.z);
  if (!free && l > 14.2) { p.x *= 14.2 / l; p.z *= 14.2 / l; p.y += (l - 14.2) * 0.5; } // never behind the pillars
  cam.shot = { pos: p, look: look.clone(), fov: fov || null }; cam.k = k || 5; cam.orbit = null; cam.retarget = true;
}
function camFree(k) { cam.shot = null; cam.orbit = null; cam.k = k || 4.5; cam.retarget = true; }
function camStill() { const v = cam.v; v.az = v.el = v.r = v.fov = v.x = v.y = v.z = 0; }
function camCut(pos, look) { cam.pos.copy(pos); cam.look.copy(look); const q = toPolar(pos, look); cam.az = q.az; cam.el = q.el; cam.r = q.r; camStill(); }
function camShake(a) { if (!REDUCE) cam.shake = Math.min(1.4, Math.max(cam.shake, a)); }
function camKick(a) { if (!REDUCE) cam.kick = Math.max(cam.kick, a); }
// the acting side in the foreground (side 0 on the near-left, side 1 on the near-right)
function camSideFor(id) { cam.side = teamOfFighter(id) === 0 ? -1 : 1; }
// The camera moves on a sphere around what it looks at: changing sides swings it round the fight
// instead of cutting straight through the fighters.
function toPolar(pos, look) {
  const dx = pos.x - look.x, dy = pos.y - look.y, dz = pos.z - look.z, r = Math.max(0.5, Math.hypot(dx, dy, dz));
  return { az: Math.atan2(dx, dz), el: Math.asin(clamp(dy / r, -1, 1)), r };
}
// (V65) one step of a critically damped spring from x (speed v) toward T, natural frequency w: exact for any step, no overshoot
function spring(x, v, T, w, dt) {
  if (dt <= 0) return [x, v];
  const y = x - T, a = v + w * y, e = Math.exp(-w * dt);
  return [T + (y + a * dt) * e, (v - w * a * dt) * e];
}
const CAM_CUT = 1.45;  // a change of view wider than this (radians, about 83°) is a cut
const CAM_MAXW = 2.1;  // the most an ordinary shot turns per second (radians, about 120°/s); the fast sweeps (k above 6) are free
const curViewIsFight = () => typeof curView !== 'undefined' && curView === 'battle';
// how far the view direction turns from where the camera looks now to where `want` looks (radians)
const _vt0 = new V3(), _vt1 = new V3();
function viewTurn(want) {
  _vt0.subVectors(cam.look, cam.pos).normalize(); _vt1.subVectors(want.look, want.pos).normalize();
  return Math.acos(clamp(_vt0.dot(_vt1), -1, 1)); // (a long way in the same direction is a dolly, not a cut)
}
// (V65) the camera never stands inside somebody: within reach of a body it is pushed out sideways and a little up
// (a shot from behind one fighter used to put his back or the back of his head over half the picture)
function keepOutOfBodies(p) {
  if (!curViewIsFight() || typeof stageBodies !== 'function') return;
  for (const b of stageBodies()) {
    const h = b.h || 2, R = 0.95 * Math.max(1, h / 2.1), dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz);
    if (d >= R || p.y > (b.y || 0) + h + 0.5) continue;
    const nx = d > 1e-3 ? dx / d : 1, nz = d > 1e-3 ? dz / d : 0;
    p.x += nx * (R - d); p.z += nz * (R - d); p.y += (R - d) / R * 0.7;
  }
}
const orbitShot = { pos: new V3(), look: null, fov: null }; // (V83) the menus' turntable shot, filled in place each frame
function updateCam(rdt, dt) {
  cam.drift += dt * 0.22;
  // a slow turntable shot for the menus: orbit = { look, r, el, fov, speed, az0, swing }
  if (cam.orbit) {
    const o = cam.orbit;
    o.t = (o.t || 0) + rdt;
    const az = o.az0 + (o.swing ? Math.sin(o.t * o.speed) * o.swing : o.t * o.speed);
    const ce = Math.cos(o.el);
    orbitShot.pos.set(o.look.x + Math.sin(az) * ce * o.r, o.look.y + Math.sin(o.el) * o.r, o.look.z + Math.cos(az) * ce * o.r); orbitShot.look = o.look; orbitShot.fov = o.fov;
    cam.shot = orbitShot;
  }
  const want = cam.shot || framePose(frameOut);
  // game time: the camera keeps pace at any speed and holds still in a hit-stop (menus run on real time)
  const step = cam.orbit ? rdt : dt;
  const q = toPolar(want.pos, want.look);
  let da = q.az - cam.az; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
  const fovT = (cam.shot && cam.shot.fov) || want.fov || 46;
  // (V65) a new shot that would swing the view round by more than CAM_CUT is a cut (in a fight): no whip pans
  if (cam.retarget) {
    cam.retarget = false;
    if (!cam.orbit && cam.k >= 2.5 && curViewIsFight() && (cam.k >= 20 || viewTurn(want) > CAM_CUT)) { // (k 20 and up: a shot meant as a cut) // (a slow glide, k under 2.5, is meant: the intro, a sweep's way back)
      cam.look.copy(want.look); cam.az = q.az; cam.el = q.el; cam.r = q.r; cam.fov = fovT; camStill(); da = 0;
    }
  }
  // every channel on a critically damped spring: it sets off and settles smoothly, never jumps to full speed (it used to:
  // an exponential follow starts at its fastest, up to 600°/s on a big change); a turn is held under CAM_MAXW
  const w = Math.max(0.5, cam.k), v = cam.v, cap = cam.k > 6 ? 99 : CAM_MAXW;
  let r;
  r = spring(cam.look.x, v.x, want.look.x, w, step); cam.look.x = r[0]; v.x = r[1];
  r = spring(cam.look.y, v.y, want.look.y, w, step); cam.look.y = r[0]; v.y = r[1];
  r = spring(cam.look.z, v.z, want.look.z, w, step); cam.look.z = r[0]; v.z = r[1];
  r = spring(cam.az, v.az, cam.az + da, w, step); { const lim = cap * step, d0 = clamp(r[0] - cam.az, -lim, lim); cam.az += d0; v.az = clamp(r[1], -cap, cap); }
  r = spring(cam.el, v.el, q.el, w, step); { const lim = cap * step, d0 = clamp(r[0] - cam.el, -lim, lim); cam.el += d0; v.el = clamp(r[1], -cap, cap); }
  r = spring(cam.r, v.r, q.r, w, step); cam.r = r[0]; v.r = r[1];
  r = spring(cam.fov, v.fov, fovT, Math.min(w, 4), step); cam.fov = r[0]; v.fov = r[1];
  const ce = Math.cos(cam.el);
  cam.pos.set(cam.look.x + Math.sin(cam.az) * ce * cam.r, cam.look.y + Math.sin(cam.el) * cam.r, cam.look.z + Math.cos(cam.az) * ce * cam.r);
  camera.position.copy(cam.pos);
  keepOutOfBodies(camera.position);
  if (cam.shake > 0.001) {
    const s = cam.shake * cam.shake * 0.35;
    camera.position.x += rnd(-s, s); camera.position.y += rnd(-s, s) * 0.7; camera.position.z += rnd(-s, s);
    cam.shake *= Math.exp(-rdt * 7);
  }
  camera.lookAt(cam.look);
  if (cam.shake > 0.05) camera.rotation.z += rnd(-1, 1) * cam.shake * 0.015;
  camera.fov = cam.fov - cam.kick * 9;
  cam.kick *= Math.exp(-rdt * 9);
  camera.updateProjectionMatrix();
}

/* ---------- canvas textures ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  return t;
}
const TEX = {
  glow: canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.22, 'rgba(255,255,255,.75)'); r.addColorStop(0.5, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  }),
  dot: canvasTex(64, 64, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.65)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  }),
  smoke: canvasTex(64, 64, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(0.6, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  }),
  shadow: canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(0,0,0,.7)'); r.addColorStop(0.55, 'rgba(0,0,0,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  }),
  scorch: canvasTex(256, 256, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(0.5, 'rgba(10,6,12,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      let a = Math.random() * TAU, x = w / 2, y = w / 2;
      g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 6; s++) { a += rnd(-0.5, 0.5); x += Math.cos(a) * w * 0.07; y += Math.sin(a) * w * 0.07; g.lineTo(x, y); }
      g.stroke();
    }
  }),
  ring: canvasTex(256, 256, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.75, 'rgba(255,255,255,.9)'); r.addColorStop(0.86, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  })
};
