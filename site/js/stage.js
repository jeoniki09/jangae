'use strict';
/* ---------- the stage: who is on the field, where they stand, what they called, and the HUD over them ---------- */
const F = {};            // the fighters' bodies, built once and reused
const CAST = [];         // (V84) the ids whose bodies are built, in IDS order: loops over every body go over these
let RIKA = null;         // 리카's body
const SHK = {};          // what 익배 has on the field (only 대하율 now, kind mahoraga): kind → { k, bodies, main }
const ST = { L: [['gojo'], ['yuta']], team: {}, on: [], orbit: 0, live: false, shOrder: [] };
function teamOfFighter(id) {
  if (ST.team[id] !== undefined) return ST.team[id];
  if (id === 'rika') return ST.team.yuta || 0;
  if (id === 'maho' || SHIKI_BODIES[id]) return ST.team.megumi || 0;
  return 0;
}
function buildCast() {
  for (const id of IDS) if (UNRELEASED.includes(id)) lazyBody(id); else { F[id] = new Fighter(id); F[id].hide(); CAST.push(id); }
  RIKA = new Fighter('rika'); RIKA.hide();
  if (F.jaegyu) { DUO.g = F.jaegyu; DUO.j = new Fighter('jaegyuJ'); DUO.j.hide(); }
}
// (V84) an unreleased fighter's body (about 15 ms to build) is made the first time something asks for F[id]
function lazyBody(id) {
  const keep = f => {
    Object.defineProperty(F, id, { value: f, writable: true, enumerable: true, configurable: true });
    if (!CAST.includes(id)) { CAST.push(id); CAST.sort((a, b) => IDS.indexOf(a) - IDS.indexOf(b)); }
  };
  Object.defineProperty(F, id, { enumerable: true, configurable: true, set: keep, get() { const f = new Fighter(id); f.hide(); keep(f); return f; } });
}
/* (V77) 재규 is two people: 규언 (DUO.g, F.jaegyu at the start) and 재원 (DUO.j). F.jaegyu always points at whoever is in front;
   the other stands just behind him (or lies there once he is down). syncWorld swaps them as the engine's snapshot says (x.body). */
const DUO = { g: null, j: null };
const duoBenchBody = () => (DUO.g && F.jaegyu ? (F.jaegyu === DUO.g ? DUO.j : DUO.g) : null);
function duoReset() {
  if (!DUO.g) return;
  F.jaegyu = DUO.g;
  DUO.j.hide(); DUO.j.hold = false; DUO.g.hold = false;
}
function duoShowBench(at, yaw) { const b = duoBenchBody(); if (b) { b.show(at, yaw); b.face = null; b.hold = false; } return b; }
const alive = id => F[id] && F[id].on && !F[id].down;
const foesOf = id => ST.L[1 - teamOfFighter(id)].filter(alive);
const flat = v => { v.y = 0; return v; };
const sideOf = d => new V3(-d.z, 0, d.x);
const ARENA_R = 11;
function inArena(v) { const l = Math.hypot(v.x, v.z); if (l > ARENA_R) { v.x *= ARENA_R / l; v.z *= ARENA_R / l; } return v; }

/* ---------- formation: the two sides face each other across the middle and slowly circle ---------- */
const _fa = new V3(), _fp = new V3(), _ft = new V3(), _fd = new V3();
function axisNow() { return _fa.set(Math.cos(ST.orbit), 0, Math.sin(ST.orbit)); }
function slotOf(id, out) {
  const t = teamOfFighter(id), list = ST.L[t], i = Math.max(0, list.indexOf(id)), n = list.length;
  const ax = axisNow(), perp = _fp.set(-ax.z, 0, ax.x);
  const wide = ST.L[0].length + ST.L[1].length > 2, three = Math.max(ST.L[0].length, ST.L[1].length) > 2;
  const sep = three ? 7.0 : wide ? 6.2 : 4.9;
  out = (out || new V3()).copy(ax).multiplyScalar((t ? 1 : -1) * sep / 2);
  if (n === 2) { out.addScaledVector(perp, (i ? -1 : 1) * 1.7); out.addScaledVector(ax, (t ? -1 : 1) * (i ? -0.2 : 0.35)); }
  if (n === 3) { const S = [[0, 0.45], [2.4, -0.3], [-2.4, -0.3]][i]; out.addScaledVector(perp, S[0]); out.addScaledVector(ax, (t ? -1 : 1) * S[1]); } // a trio: the lead in front, one on each side
  return out;
}
function stepToward(b, to, dt, vmax) {
  const d = _fd.subVectors(to, b.pos); d.y = 0;
  const L = d.length(); if (L < 0.03) return;
  const v = Math.min(vmax || 3.2, L * 2.2);
  b.pos.addScaledVector(d, Math.min(1, (v * dt) / L));
}
function nearestFoe(id) {
  const me = bodyById(id); if (!me) return null;
  let best = null, bd = 1e9;
  for (const o of foesOf(id)) { const d = F[o].pos.distanceToSquared(me.pos); if (d < bd) { bd = d; best = F[o]; } }
  return best;
}
const _shkFace = new V3();
function foesCenter(id, out) {
  out = out || new V3();
  const fs = foesOf(id);
  if (!fs.length) return out.set(0, 0, 0);
  out.set(0, 0, 0); for (const o of fs) out.add(F[o].pos); return out.multiplyScalar(1 / fs.length).setY(0);
}
const bodyById = id => F[id] || (id === 'rika' ? RIKA : null);
// direction from a body toward its foes, and the side away from its teammate
function frontOf(id) {
  const me = F[id], c = foesCenter(id, new V3());
  const d = c.sub(me.pos); d.y = 0;
  if (d.lengthSq() < 0.01) d.copy(axisNow()).multiplyScalar(teamOfFighter(id) ? -1 : 1);
  return d.normalize();
}
function outwardOf(id) {
  const t = teamOfFighter(id), list = ST.L[t];
  if (list.length < 2) return 1;
  return list.indexOf(id) ? -1 : 1;
}
// 대하율 stands in 익배's place, a little forward; 익배 steps back behind it (backSpot) while it fights
function shikiSlot(k, out) {
  out = out || new V3();
  if (!F.megumi) return out;
  return inArena(slotOf('megumi', out).addScaledVector(frontOf('megumi'), 0.5));
}
function backSpot(out) { return inArena(slotOf('megumi', out).addScaledVector(frontOf('megumi'), -2.1)); }
// (V77) where 재규's other half waits: behind the one in front, a little to the outside
function duoSpot(out) { const fw = frontOf('jaegyu'); return inArena(slotOf('jaegyu', out).addScaledVector(fw, -1.55).addScaledVector(sideOf(fw), 0.75 * outwardOf('jaegyu'))); }
// where 리카 stands: just behind 홍림 on his far side from the camera
const _rs = new V3(), _rk = new V3();
function rikaSpot(out) {
  const y = F.yuta;
  _rs.subVectors(y.pos, camera.position); _rs.y = 0;
  if (_rs.lengthSq() < 1e-4) _rs.copy(y.forward()).negate();
  _rs.normalize();
  // a little toward the foes as well, so she stays inside the picture on a narrow screen
  const sd = sideOf(_rs); if (sd.dot(_rk.subVectors(foesCenter('yuta', _rk), y.pos)) < 0) sd.negate();
  return inArena(out.copy(y.pos).addScaledVector(_rs, 1.45).addScaledVector(sd, 0.6));
}
function formation(dt) {
  if (dt <= 0) return;
  let held = false;
  for (const id of ST.on) if (F[id].hold) held = true;
  if (ST.live && !held) ST.orbit += dt * 0.045;
  FIDGET_OK = !held; // nobody in the middle of something: a little thing of their own may start (motion.js)
  for (const id of ST.on) {
    const f = F[id];
    if (!f.on || f.down) continue;
    // (V50.2: not while a blow still has it in the air: the move lets go of it before the flight is over)
    if (!f.hold && f.pos.y <= (f.hover || 0) + 0.05) { if (f.trance) backSpot(_ft); else slotOf(id, _ft); stepToward(f, _ft, dt, 3.2); f.face = (nearestFoe(id) || {}).pos || null; }
  }
  for (const id of ST.on) stateSigns(F[id], dt, clock.real);
  // 리카 looms behind 홍림: always on his far side from the camera, so she is never hidden or cut off
  if (RIKA.on && !RIKA.hold && F.yuta && F.yuta.on) { stepToward(RIKA, rikaSpot(_ft), dt, 7); RIKA.face = F.yuta.face; }
  // (V77) 재규's other half waits just behind the one in front
  { const b = duoBenchBody(); if (b && b.on && !b.hold && !b.down && F.jaegyu.on && ST.on.includes('jaegyu')) { stepToward(b, duoSpot(_ft), dt, 3.2); b.face = foesCenter('jaegyu', b.faceV || (b.faceV = new V3())); } } // (V83) each body's own vector, no new one a frame
  // 대하율 keeps to its place in front of 익배
  for (const k of Object.keys(SHK)) {
    const sh = SHK[k];
    if (sh.leaving) continue;
    shikiSlot(k, _ft);
    const face = foesCenter('megumi', _shkFace);
    for (const b of sh.bodies) { if (b.hold || b.down) continue; stepToward(b, _ft, dt, 3.2); b.face = (b.faceV || (b.faceV = new V3())).copy(face); }
  }
}
// everyone the camera has to keep in view: { x, z, y, y0, h, w, team }
function stageBodies() {
  const out = [];
  const add = (b, team, o) => { if (!b || !b.on) return; out.push(Object.assign({ x: b.pos.x, z: b.pos.z, y: b.pos.y, h: b.height || 2, w: 0.45, team }, o || {})); };
  for (const id of ST.on) {
    const f = F[id];
    if (!f.on || f.down) continue;
    add(f, ST.team[id]);
  }
  if (RIKA.on && RIKA.alpha > 0.3) add(RIKA, teamOfFighter('yuta'), { w: 0.9, y: 0 });
  { const b = duoBenchBody(); if (b && b.on && !b.down && ST.on.includes('jaegyu')) add(b, teamOfFighter('jaegyu'), { w: 0.4 }); }
  for (const k of Object.keys(SHK)) for (const b of SHK[k].bodies) {
    if (!b.on || b.down || b.alpha < 0.3) continue;
    add(b, teamOfFighter('megumi'), { y: 0, h: b.height, w: 0.7 });
  }
  if (!out.length) for (const id of ST.on) if (F[id].on) add(F[id], ST.team[id], { h: 0.8 });
  return out;
}

/* ---------- small signs of a fighter's state (V47), read from the engine's snapshot (f.st, set in syncWorld):
   stars circling a stopped head, steam off a burned-out one, Z's while resting, a bead of sweat when nearly done ---------- */
const Z_TEX = canvasTex(64, 64, (g, w) => {
  g.font = '900 50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 9; g.strokeStyle = '#0a0814'; g.strokeText('Z', w / 2, w / 2 + 2); g.fillStyle = '#cdd6ee'; g.fillText('Z', w / 2, w / 2 + 2);
});
function zzz(f) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: Z_TEX, transparent: true, depthWrite: false, opacity: 0 }));
  const p0 = f.headPos().add(new V3(rnd(0.12, 0.28), 0.28, 0)), k = rnd(0.17, 0.25);
  sp.position.copy(p0);
  addFx(sp, 1250, p => { sp.position.set(p0.x + Math.sin(p * 5) * 0.07 + p * 0.22, p0.y + p * 0.7, p0.z); const s = k * (0.6 + p * 0.7); sp.scale.set(s, s, 1); sp.material.opacity = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85; });
}
function stateSigns(f, dt, rt) {
  const st = f.st, up = f.on && !f.down && !f.trance;
  const stun = !!(st && st.stun) && up && !f.noWalk; // not while the body is being thrown about
  if (stun && !f.dizzy) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) g.add(starMesh(0.15)); f.root.add(g); f.dizzy = g; }
  if (f.dizzy) {
    f.dizzy.visible = stun;
    if (stun) {
      f.dizzy.position.set(0, f.height + 0.2, 0);
      f.dizzy.children.forEach((s, i) => { const a = rt * 3.4 + i * TAU / 3; s.position.set(Math.cos(a) * 0.42, Math.sin(rt * 5 + i * 2) * 0.05, Math.sin(a) * 0.42); s.rotation.set(0, -a, rt * 2.2 + i); });
    }
  }
  if (!st || !up || dt <= 0 || REDUCE) return;
  f.signT = (f.signT || 0) + dt;
  if (st.rest) { if (f.signT > 0.8) { f.signT = 0; zzz(f); } }
  else if (st.burn) { if (f.signT > 0.24) { f.signT = 0; emit(DUST, { at: f.headPos().add(new V3(0, 0.22, 0)), n: 1, speed: [0.3, 0.7], dir: UPV, cone: 0.35, color: [0x9a96a8, 0x7c7888], size: [0.14, 0.24], life: [0.6, 1.0], drag: 1, grav: -0.3, kind: 1 }); } }
  else if (st.weary && !f.hold) { if (f.signT > 1.1) { f.signT = 0; emit(ADD, { at: f.headPos().add(new V3(rnd(-0.12, 0.12), 0.05, rnd(-0.12, 0.12))), n: 1, speed: [0.3, 0.8], color: [0xbfe2ff, 0xffffff], size: [0.05, 0.075], life: [0.45, 0.7], drag: 0.6, grav: 5 }); } }
}

/* ---------- 대하율 and 리카 on the field ---------- */
const SHADOW_GEO = new THREE.CircleGeometry(1, 40); SHADOW_GEO.userData.keep = true;
// a pool of shadow on the floor (under a falling anvil, 대하율 coming down)
function shadowPool(at, r, life, color) {
  const m = new THREE.Mesh(SHADOW_GEO, new THREE.MeshBasicMaterial({ map: SHADOW_TEX, transparent: true, depthWrite: false, opacity: 0 }));
  m.rotation.x = -Math.PI / 2; m.position.set(at.x, 0.022, at.z);
  addFx(m, life || 1200, p => { const k = p < 0.25 ? EASE.out(p / 0.25) : p > 0.75 ? 1 - EASE.in2((p - 0.75) / 0.25) : 1; m.scale.setScalar(r * Math.max(0.05, k)); m.material.opacity = k; });
  emit(ADD, { at: new V3(at.x, 0.05, at.z), n: 26, speed: [0.3, 1.4], dir: new V3(0, 1, 0), cone: 0.5, spread: r * 0.6, color: color ? [color, 0x0b3a3a] : [0x19d8c4, 0x0b3a3a, 0x9be8ee], size: [0.06, 0.16], life: [0.4, 0.9], drag: 1.2 });
  return m;
}
function addShiki(k, instant) {
  if (SHK[k]) return SHK[k];
  if (!ST.shOrder.includes(k)) ST.shOrder.push(k);
  const bodies = SHIKI_BODIES[k].map(bodyOf);
  const at = shikiSlot(k, new V3()), fw = frontOf('megumi');
  for (const b of bodies) { b.show(at, Math.atan2(fw.x, fw.z)); b.face = foesCenter('megumi', new V3()); b.hold = false; }
  void instant;
  SHK[k] = { k, bodies, main: bodies[0] };
  return SHK[k];
}
function removeShiki(k) {
  const sh = SHK[k]; if (!sh) return;
  for (const b of sh.bodies) b.hide();
  delete SHK[k];
  ST.shOrder = ST.shOrder.filter(x => x !== k);
}
function clearShiki() { for (const k of Object.keys(SHK)) removeShiki(k); for (const k of Object.keys(BODY_CACHE)) BODY_CACHE[k].hide(); }
// 대하율 leaves: it wanders off and fades (its time is up), or it falls over and fades (it went down)
async function shikiGone(k, broke) {
  const sh = SHK[k]; if (!sh || sh.leaving) return;
  sh.leaving = true;
  const b = sh.main;
  b.hold = true;
  if (broke) {
    b.flash(0xffffff, 1); b.koFace(); go(b.to(P.lie, 500));
    await tween(520, p => { b.body.rotation.x = -Math.PI / 2 * EASE.in2(p); b.body.position.y = 0.13 * p * b.B.h; });
    dust(b.pos, 18, 1.4); snd('land'); camShake(0.4);
    await wait(380);
    await tween(600, p => b.setAlpha(1 - p));
  } else {
    // it turns and walks off toward the edge, fading as it goes
    const away = flat(b.pos.clone().sub(foesCenter('megumi', new V3()))); if (away.lengthSq() < 0.01) away.set(1, 0, 0); away.normalize();
    const from = b.pos.clone(), to = from.clone().addScaledVector(away, 3.2);
    b.face = to.clone().addScaledVector(away, 3);
    await tween(900, p => { b.pos.lerpVectors(from, to, p); b.setAlpha(1 - Math.max(0, p - 0.35) / 0.65); }, EASE.lin);
  }
  b.body.rotation.x = 0; b.body.position.y = 0;
  removeShiki(k);
}
const shikiBody = k => (SHK[k] ? SHK[k].main : null);
/* 리카's visibility follows one flag, RIKA.want, and the fade toward it runs every frame (rikaAlpha).
   Calls to show and hide can overlap freely (a one-off strike right before 완전현현, say): the last one wins,
   and she can never be left hidden while she should be out. RIKA.want undefined (the model viewer) means shown. */
function rikaAlpha(dt) {
  if (!RIKA.on) return;
  const target = RIKA.want === false ? 0 : 1, f = RIKA.fadeA === undefined ? 1 : RIKA.fadeA;
  RIKA.fadeA = target > f ? Math.min(1, f + dt * 2.2) : Math.max(0, f - dt * 2.4);
  if (target === 0 && RIKA.fadeA <= 0.01) { RIKA.hide(); return; }
  RIKA.setAlpha(Math.max(0.01, RIKA.fadeA));
}

/* ---------- placing a fight on the stage ---------- */
function stageLineup(L, theme) {
  ST.L = L.map(t => t.slice()); ST.team = {}; ST.on = []; ST.orbit = rnd(-0.3, 0.3); ST.shOrder = [];
  L.forEach((t, ti) => t.forEach(id => { ST.team[id] = ti; ST.on.push(id); }));
  lineup = ST.L; // the word list names teams from this
  duoReset();
  for (const id of CAST) F[id].hide();
  RIKA.hide(); RIKA.hold = false; RIKA.want = undefined; clearShiki();
  for (const id of ST.on) {
    const f = F[id], p = slotOf(id, new V3());
    f.show(p, Math.atan2(-p.x, -p.z));
    f.trance = false; f.base = P[f.s.stance]; f.face = null; f.ringOn = 0; f.glowEyes = 0; f.root.scale.set(1, 1, 1);
    if (f.setGiant) f.setGiant(false, true);
    if (f.setMakeover) f.setMakeover(false);
    if (f.setDress) { f.setDress(0, true); f.eyeBase = 0; }
    f.eyeMat.color.set(f.s.eye);
  }
  mirrorStand(null, false);
  if (ST.on.includes('jaegyu')) { const fw = frontOf('jaegyu'); duoShowBench(duoSpot(new V3()), Math.atan2(fw.x, fw.z)); }
  if (theme) setTheme(theme);
}
// ready poses for the menus: anyone, anywhere
function standAt(id, at, yaw) {
  const f = F[id]; f.show(at, yaw); f.hold = true; f.face = null; f.trance = false;
  if (id === 'jaegyu' && DUO.j && f === DUO.g) { const b = DUO.j; b.show(at.clone().add(new V3(Math.cos(yaw) * 0.8, 0, -Math.sin(yaw) * 0.8 - 0.55)), yaw); b.hold = true; b.face = null; } // (V77) 재원 beside 규언
  return f;
}

/* ---------- the snapshot after every event: make the stage agree with the engine ---------- */
function layDown(f, instant) {
  f.down = true; f.hold = true; f.noWalk = true; f.aura = null; f.ringOn = 0; f.plantKO = false; f.plantKeep = 0; f.cheer = null; f.koDue = false;
  f.to(P.lie, instant ? 1 : 400);
  f.body.rotation.x = -Math.PI / 2; f.body.position.y = 0.13;
  f.koFace();
}
// 가스라이팅: 익배 steps back behind 대하율 and looks at his phone (formation walks him to backSpot); he comes back when it leaves
function enterTrance(f) {
  f.trance = true; f.hold = false; f.noWalk = false; f.aura = null;
  f.base = P.phone; f.setProp('phone'); go(f.to(P.phone, 400));
}
function leaveTrance(f) {
  f.trance = false; f.base = P[f.s.stance]; f.setProp(null);
  if (!f.down) go(f.stance(300));
}
function syncWorld(s, instant) {
  if (!s) return;
  for (const id of ST.on) {
    if (id === 'jaegyu' && s[id] && s[id].body && DUO[s[id].body] && DUO[s[id].body] !== F.jaegyu) duoFlip(s[id], instant);
    const f = F[id], x = s[id];
    if (!x || !f.on) continue;
    if (id === 'jaegyu' && x.duo && instant) { const b = duoBenchBody(), o = x.duo[x.body === 'g' ? 'j' : 'g']; if (b && b.on && o && o.hp <= 0 && !b.down) layDown(b, true); }
    f.setNails(x.nails);
    f.st = { stun: x.stun > 0, burn: x.burnout > 0 || x.bind > 0, rest: !!x.resting, weary: x.hp > 0 && x.hp / x.maxHp < 0.25 };
    if (x.hp <= 0 && !f.down) {
      // V50.1: felled by this event, a fighter stays on its feet (held) until its own 'ko' event plays the fall (events.js doKo).
      // Laid down here, the body used to snap flat and the fall never played. A jump (skipping to the result) lays it down at once.
      if (instant) layDown(f, true); else if (!f.koDue) { f.koDue = true; f.hold = true; f.aura = null; f.ringOn = 0; }
    }
    if (id === 'megumi' && x.hp > 0) { if (x.trance && !f.trance) enterTrance(f); else if (!x.trance && f.trance) leaveTrance(f); }
    if (x.hp > 0 && !f.actAura) f.aura = id === 'nanami' && x.dress >= 4 ? { color: [0xff5fa2, 0x7a1040, 0xffd0e0], rate: (x.dress - 3) * 5 + SP_AURA_RATE } : SP_AURA[id] && GRADE_N[id] === 0 ? { color: SP_AURA[id], rate: SP_AURA_RATE } : null; // (V66) the 여장괴물's aura; (V70) every 특급 wears one
    if (id === 'jaegyu' && x.hp > 0 && x.auraInf && x.body === 'g' && !f.actAura) f.aura = { color: [0xa8c0ff, 0x2457d6, 0xffffff], rate: 22 }; // (V77) AURA +무한 (particles round him)
    if (id === 'yuta') f.setGiant(x.rika > 0 && x.hp > 0, instant); // 우유 원샷: 홍림 himself grows (the growing plays in doRikaOn)
    if (id === 'kashimo') amberLook(f, x.amber > 0 && x.hp > 0); // 사춘기 대폭발's look, face and portrait: moves/kashimo.js
    if (id === 'geto') setCurses(x.hp > 0 ? x.out : 0);
    if (id === 'nanami') f.setDress(x.dress || 0, instant); // (V66) 여장 stages (the change itself plays in doDress)
    if (id === 'hongchan') mirrorStand(f, x.mirror > 0 && x.hp > 0); // 거울 셀카's mirror in front of him
    if (id === 'panda' && x.hp > 0) { const g = x.gorilla > 0; if (g !== (f.form === 'gorilla')) f.setForm(g ? 'gorilla' : 'panda'); if (g && !f.actAura) f.aura = { color: [0xff5fa2, 0x3a0018, 0xffb3d1], rate: 10 }; }
  }
  const m = s.megumi;
  const want = m && m.hp > 0 ? m.summons || [] : [];
  ST.shOrder = want.map(x => x.k);
  for (const k of Object.keys(SHK)) if (!want.some(x => x.k === k) && !SHK[k].leaving) { if (instant) removeShiki(k); else go(shikiGone(k, false)); }
  for (const x of want) {
    const sh = SHK[x.k] || addShiki(x.k, true);
    if (sh.leaving) continue;
    for (const b of sh.bodies) b.setNails(x.nails || 0);
  }
}

// (V77) 재규: the other half steps in front (after each of his turns, or when the one in front goes down)
function duoFlip(x, instant) {
  const old = F.jaegyu, nw = DUO[x.body];
  F.jaegyu = nw;
  if (!nw.on) nw.show(duoSpot(new V3()), old.yaw);
  nw.hold = false; nw.koDue = false;
  if (old.koDue && !old.down) layDown(old, true); // felled in front: he stays where he lies
  if (!old.down) { old.hold = false; old.face = null; }
  if (instant) { nw.pos.copy(slotOf('jaegyu', new V3())); if (!old.down) old.pos.copy(duoSpot(new V3())); }
}

/* ---------- HUD: one plate per fighter, the side's colour on the ring and the bars ---------- */
const hudEl = $('hud'), hudL = $('hudL'), hudR = $('hudR');
const plates = {}, lastChips = {};
// (V70) 특급: a steady aura round the body (particles: an effect, the model itself doesn't glow)
const SP_AURA = { gojo: [0x8fe3ff, 0x4d8bff, 0xffffff], yuta: [0xc49bff, 0xa66cff, 0xffffff], nanami: [0xff7aa8, 0xffd0e0, 0xffffff] }, SP_AURA_RATE = 26;
const GRADE_K = GRADE_SEAL; // every plate wears its grade: 특, 1, 2, 3, 4 (core.js; V79 no kanji)
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
function avatar(id, cls) { const a = el('span', 'av' + (cls ? ' ' + cls : '')); a.dataset.c = id; return a; }
function buildHud(L) {
  if (typeof closeChipPop === 'function' && chipPopFor) closeChipPop();
  hudL.textContent = ''; hudR.textContent = '';
  for (const k of Object.keys(plates)) delete plates[k];
  for (const k of Object.keys(lastChips)) delete lastChips[k];
  const duo = L[0].length > 1 || L[1].length > 1;
  hudEl.classList.toggle('duo', duo);
  hudEl.classList.toggle('trio', L[0].length > 2 || L[1].length > 2); // three a side: smaller plates
  L.forEach((t, ti) => t.forEach(id => {
    const pl = el('div', 'plate' + (ti ? ' r' : ''));
    pl.style.setProperty('--c', CSSC[id]); pl.style.setProperty('--hi', FX[id].hi);
    const face = avatar(id, 'face');
    const gs = GRADE_K[id] ? el('span', 'seal gs' + (GRADE_K[id] === '특' ? '' : GRADE_K[id] === '67' ? ' g67' : ' low'), GRADE_K[id]) : null; if (gs) { gs.setAttribute('aria-hidden', 'true'); }
    const info = el('div', 'pinfo');
    const nm = el('b', 'pname');
    if (duo) nm.textContent = shortOf(id); else nm.append(el('span', 'full', names[id]), el('span', 'short', shortOf(id)));
    const hp = el('div', 'bar hp'); hp.append(el('i', 'ghost'), el('i', 'fill'));
    hp.style.setProperty('--seg', (25000 / CHAR[id].hp).toFixed(3) + '%'); // a notch every 250 HP
    const ce = el('div', 'bar ce'); ce.append(el('i', 'fill'));
    const num = el('div', 'pnum');
    const s1 = el('span'), s2 = el('span');
    s1.append('HP ', el('b', 'vhp', String(CHAR[id].hp))); s2.append('주력 ', el('b', 'vce', String(CHAR[id].ceStart)));
    num.append(s1, s2);
    if (!CHAR[id].ceMax) { ce.classList.add('none'); s2.textContent = '주력 없음'; }
    info.append(nm, hp, ce, num);
    const chips = el('div', 'chips'), shk = el('div', 'shk');
    pl.append(...[face, gs, info, chips, shk].filter(Boolean));
    (ti ? hudR : hudL).append(pl);
    plates[id] = { id, pl, hp, ce, vhp: num.querySelector('.vhp'), vce: num.querySelector('.vce'), chips, shk };
  }));
}
// a one-shot class on a plate (hit, heal): restarted if it is already running, taken off when it has played
function platePulse(P0, cls, ms) {
  const pl = P0.pl;
  pl.classList.remove('hit', 'heal'); void pl.offsetWidth; pl.classList.add(cls);
  clearTimeout(P0.pulseT); P0.pulseT = setTimeout(() => pl.classList.remove(cls), ms);
}
function hudSet(s, n) {
  if (!s) return;
  for (const id of Object.keys(plates)) {
    const f = s[id]; if (!f) continue;
    const P0 = plates[id];
    const hp = clamp(f.hp / f.maxHp, 0, 1), ce = f.maxCe ? clamp(f.ce / f.maxCe, 0, 1) : 0;
    if (P0.lastHp !== undefined && !REDUCE) { if (f.hp < P0.lastHp - 0.5) platePulse(P0, 'hit', 460); else if (f.hp > P0.lastHp + 0.5) platePulse(P0, 'heal', 760); }
    P0.lastHp = f.hp;
    P0.hp.querySelector('.fill').style.width = (hp * 100).toFixed(1) + '%';
    P0.hp.querySelector('.ghost').style.width = (hp * 100).toFixed(1) + '%';
    P0.hp.classList.toggle('low', hp > 0 && hp < 0.25);
    P0.ce.querySelector('.fill').style.width = (ce * 100).toFixed(1) + '%';
    P0.vhp.textContent = Math.max(0, Math.round(f.hp));
    if (P0.vce) P0.vce.textContent = Math.round(f.ce);
    P0.pl.classList.toggle('ko', f.hp <= 0 && !(f.duo && f.duo[f.body === 'g' ? 'j' : 'g'].hp > 0));
    const list = chipsFor(id, f, s), key = JSON.stringify(list);
    if (lastChips[id] !== key || P0.refit) {
      lastChips[id] = key; P0.list = list;
      fillChips(P0);
    }
    if (f.duo) { // (V77) 재규: the face of whoever is in front, and the other half's HP under the plate
      const fc = P0.pl.querySelector('.av.face'), want = f.body === 'j' ? 'jaegyuJ' : 'jaegyu';
      if (fc && fc.dataset.c !== want) fc.dataset.c = want;
      const nm = P0.pl.querySelector('.pname'), nmT = DUO_NAME[f.body];
      if (nm && nm.dataset.duo !== nmT) { nm.dataset.duo = nmT; const sh = nm.querySelector('.short'), fu = nm.querySelector('.full'); if (fu) fu.textContent = names.jaegyu + ' · ' + nmT; if (sh) sh.textContent = nmT; if (!sh && !fu) nm.textContent = nmT; }
      const ob = f.body === 'g' ? 'j' : 'g', o = f.duo[ob], box = P0.shk, sk = ob + ':' + Math.round(o.hp);
      if (box.dataset.k !== sk) {
        box.dataset.k = sk; box.textContent = '';
        const p = el('span', 'spill big');
        p.append(el('b', '', DUO_NAME[ob] + (o.hp <= 0 ? ' · 쓰러짐' : ' · 대기')));
        const b = el('i'); const fill = el('i'); fill.style.width = clamp(o.hp / o.maxHp * 100, 0, 100).toFixed(0) + '%'; b.append(fill); p.append(b, el('em', '', String(Math.max(0, Math.round(o.hp)))));
        box.append(p);
      }
    }
    if (id === 'megumi') {
      const box = P0.shk, sm = f.hp > 0 ? f.summons || [] : [];
      const sk = JSON.stringify(sm.map(x => [x.k, x.hp, x.left]));
      if (box.dataset.k !== sk) {
        box.dataset.k = sk; box.textContent = '';
        for (const x of sm) {
          const p = el('span', 'spill big');
          p.append(el('b', '', SH_NAME[x.k].kr + (x.left < 99 ? ' · ' + x.left + '턴' : '')));
          const b = el('i'); const fill = el('i'); fill.style.width = clamp(x.hp / x.max * 100, 0, 100).toFixed(0) + '%'; b.append(fill); p.append(b, el('em', '', String(x.hp)));
          box.append(p);
        }
      }
    }
  }
  if (n !== undefined) $('turn').textContent = Math.max(1, n) + '턴';
  clashBarSet(s);
  // the picture's edge goes red while one of my own fighters is nearly done (only when I am playing a side)
  const mine = typeof battle !== 'undefined' && battle && battle.side !== null && !battle.done ? battle.L[battle.side] : null;
  $('game').classList.toggle('danger', !!mine && mine.some(id => s[id] && s[id].hp > 0 && s[id].hp / s[id].maxHp < 0.25));
}
// V50.2: only whole chips are shown; whatever doesn't fit in the plate's rows folds into one "+N" (the box used to cut a row in half,
// and a long chip ran off the edge). Measured again when the window changes size.
function fillChips(P0) {
  const box = P0.chips, list = P0.list || [];
  box.textContent = '';
  const chips = list.map(([t, c]) => { const x = el('span', 'chip ' + (c || ''), t); x.title = t; box.append(x); return x; });
  P0.refit = false;
  if (!chips.length) { if (chipPopFor === P0) closeChipPop(); return; }
  if (!box.offsetParent) { P0.refit = true; return; } // not on screen yet: fitted at the next update
  const lim = box.clientHeight + 0.5; // (layout boxes, not the drawn ones: the chips scale in as they appear)
  const fits = x => x.offsetTop + x.offsetHeight <= lim;
  if (fits(chips[chips.length - 1])) { if (chipPopFor === P0) closeChipPop(); return; } // (everything fits now: nothing left to open)
  let shown = chips.length;
  const more = el('span', 'chip more');
  more.setAttribute('role', 'button'); more.tabIndex = 0;
  while (shown > 0) {
    shown--; chips[shown].remove();
    const hid = list.slice(shown).map(x => x[0]);
    more.textContent = '+' + hid.length; more.title = hid.join(' · ');
    more.setAttribute('aria-label', '상태 ' + list.length + '개 모두 보기');
    if (!more.parentNode) box.append(more);
    if (fits(more)) break;
  }
  // V50.4: tap it to see every chip of that fighter
  const open = ev => { ev.preventDefault(); ev.stopPropagation(); if (chipPopFor === P0) closeChipPop(); else openChipPop(P0, more); };
  more.addEventListener('click', open);
  more.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') open(ev); });
  if (chipPopFor === P0) openChipPop(P0, more); // (open while the list changed: it shows the new one)
}
// V50.4: the box that opens under a "+N": that fighter's name and all of its chips. A tap anywhere else, Esc,
// a new fight or a change of window size closes it.
const chipPop = el('div', 'chip-pop'); chipPop.hidden = true; chipPop.setAttribute('role', 'dialog'); $('game').append(chipPop);
let chipPopFor = null;
function openChipPop(P0, anchor) {
  chipPop.textContent = '';
  chipPop.style.setProperty('--c', P0.pl.style.getPropertyValue('--c')); chipPop.style.setProperty('--hi', P0.pl.style.getPropertyValue('--hi'));
  chipPop.setAttribute('aria-label', names[P0.id] + '의 상태');
  const head = el('div', 'cp-h'); head.append(avatar(P0.id), el('b', '', names[P0.id]), el('small', '', '상태 ' + (P0.list || []).length + '개'));
  const box = el('div', 'cp-chips');
  for (const [t, c] of P0.list || []) box.append(el('span', 'chip ' + (c || ''), t));
  chipPop.append(head, box);
  chipPop.hidden = false; chipPopFor = P0;
  // under the "+N", inside the screen
  const r = anchor.getBoundingClientRect(), w = chipPop.offsetWidth, h = chipPop.offsetHeight;
  const x = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8);
  const y = r.bottom + 6 + h <= innerHeight - 8 ? r.bottom + 6 : Math.max(8, r.top - 6 - h);
  chipPop.style.left = x + 'px'; chipPop.style.top = y + 'px';
}
function closeChipPop() { chipPop.hidden = true; chipPopFor = null; }
document.addEventListener('pointerdown', ev => { if (chipPopFor && !chipPop.contains(ev.target) && !(ev.target.closest && ev.target.closest('.chip.more'))) closeChipPop(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && chipPopFor) closeChipPop(); });
addEventListener('resize', () => { if (chipPopFor) closeChipPop(); for (const k of Object.keys(plates)) { plates[k].refit = true; if (plates[k].list) fillChips(plates[k]); } });
// (V77) 영역 대결 stays on screen while it lasts: both domains, and how many turns each has left
function clashBarSet(s) {
  const bar = $('clashBar'); if (!bar) return;
  const a = Object.keys(s).find(k => s[k] && s[k].clashWith && s[k].dom > 0 && s[k].hp > 0), A = a && s[a], B = A && s[A.clashWith];
  const on = !!(B && B.dom > 0 && B.hp > 0 && DOMAIN[a] && DOMAIN[A.clashWith]);
  bar.hidden = !on; if (!on) return;
  const L = teamOfFighter(a) === 0 ? [a, A] : [A.clashWith, B], R = L[0] === a ? [A.clashWith, B] : [a, A];
  const g = L[1].clashG || 0, left = L[1].dom; // (V87) 영역 줄다리기: the bar from the left owner's side (−goal … +goal), turns left
  const key = [L[0], R[0], g, left].join(':'); if (bar.dataset.k === key) return; bar.dataset.k = key;
  const side = (box, id, v) => { box.style.setProperty('--fc', CSSC[id]); box.textContent = ''; box.append(el('b', '', shortOf(id) + ' ' + DOMAIN_NAME[DOMAIN[id]][1]), el('small', '', v > 0 ? '앞서는 중' : v < 0 ? '밀리는 중' : '팽팽')); };
  side(bar.querySelector('.cb-s.a'), L[0], g); side(bar.querySelector('.cb-s.b'), R[0], -g);
  bar.style.setProperty('--ca', CSSC[L[0]]); bar.style.setProperty('--cb', CSSC[R[0]]); // (V78) each half in its owner's colour
  bar.style.setProperty('--p', (50 + 50 * g / TUNE.clashGoal) + '%'); // where the two domains meet
  bar.querySelector('.cb-k small').textContent = left + '턴 남음';
}
function hudTurn(id) { for (const k of Object.keys(plates)) plates[k].pl.classList.toggle('on', k === id); }
const hud = e => hudSet(e.s, e.n);

/* ---------- caption: who, what, and the line from the word list ---------- */
const capEl = $('cap');
function setCap(who, title, line) {
  const w = capEl.querySelector('.who');
  const lead = typeof who === 'string' && /^T[01]$/.test(who) ? ST.L[+who[1]][0] : who;
  w.textContent = who ? (typeof who === 'string' && /^T[01]$/.test(who) ? ST.L[+who[1]].map(shortOf).join('·') : shortOf(who)) : '';
  w.style.setProperty('--wc', lead && CSSC[lead] ? CSSC[lead] : '#2a2f45');
  capEl.style.setProperty('--wc', lead && CSSC[lead] ? CSSC[lead] : '#3a3f5c'); // the band's edge takes the speaker's colour
  capEl.querySelector('.ttl').textContent = title || '';
  capEl.querySelector('.txt').textContent = line || '';
  capEl.classList.remove('in'); void capEl.offsetWidth; capEl.classList.add('in');
}
function capEvent(e) {
  let d;
  try { d = describe(e); } catch (err) { d = { who: e.a, title: '', line: '' }; }
  if (d && (d.title || d.line)) setCap(d.who, d.title, d.line);
}
