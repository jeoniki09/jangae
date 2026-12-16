'use strict';
/* ---------- V50.1 motion: how a body moves between its poses (fighter.js applies all of this) ----------
   · a pose change runs down the body: the hips and legs get there first, then the trunk, the arms, the hands last (LEAD)
   · the head and hands ride springs behind the pose, so a fast move carries through a little past its end (FOLLOW)
   · standing about in a fight, each one now and then does a little thing of their own (FIDGET); any real move ends it
   · the winners keep celebrating, each in their own way (CHEER)
   None of it runs with reduced motion. */
// a share of the move's time: + gets there that much early, − sets off that much late (every joint still ends on time)
const LEAD = { hips: 0.3, lHip: 0.22, rHip: 0.22, lKn: 0.22, rKn: 0.22, lAn: 0.22, rAn: 0.22, spine: 0.2, chest: 0.12, neck: 0.1, head: 0.1,
  lSh: 0.04, rSh: 0.04, lEl: -0.04, rEl: -0.04, lHa: -0.14, rHa: -0.14 };
// [stiffness (rad/s), damping ratio, how much of it shows, the most it may trail by (rad)]
const FOLLOW = { head: [22, 0.45, 0.4, 0.3], lHa: [20, 0.38, 1, 0.6], rHa: [20, 0.38, 1, 0.6] };
const LEG_J = new Set(['lHip', 'rHip', 'lKn', 'rKn', 'lAn', 'rAn']);
// the knees go first when a fighter is finished (events.js doKo), before the body tips over onto its back
P.buckle = { hips: [0, 0.05, 0], spine: [0.45, 0, 0.06], chest: [0.22, 0, 0.04], neck: [0.25, 0, 0], head: [0.42, 0.15, 0.14],
  lSh: [0.12, 0, 0.14], lEl: [-0.25, 0, 0], lHa: [0.25, 0, 0], rSh: [0.2, 0, -0.1], rEl: [-0.3, 0, 0], rHa: [0.25, 0, 0],
  lHip: [-0.85, 0, 0.12], lKn: [1.4, 0, 0], lAn: [-0.5, 0, 0], rHip: [-0.6, 0, -0.1], rKn: [1.25, 0, 0], rAn: [-0.6, 0, 0] };

/* Little things of their own. d: [in, hold, out] seconds; pose: the joints it takes over; osc: [joint, axis, size, rad/s, phase]
   wobbles on top while it lasts; fx: something else at the start (a face, the cheekbones) */
const HALF = Math.PI / 2;
const HAND_FACE_R = { rSh: [-1.85, 0, -0.45], rEl: [-2.45, 0, 0] }, HAND_FACE_L = { lSh: [-1.85, 0, 0.45], lEl: [-2.45, 0, 0] };
const SCRATCH = { d: [0.35, 1.2, 0.45], pose: { rSh: [-2.6, 0, -0.4], rEl: [-2.3, 0, 0], rHa: [0.3, 0, 0], head: [0.06, 0.2, 0.25] }, osc: [['rEl', 0, 0.2, 22], ['rHa', 0, 0.2, 22, 1]] };
const FIDGET = {
  // 한길: rolls his neck; tugs his mask straight
  gojo: [
    { d: [0.35, 1.3, 0.45], pose: { head: [0.08, 0, 0], neck: [0.04, 0, 0] }, osc: [['head', 2, 0.28, 4.6], ['head', 0, 0.14, 4.6, HALF], ['neck', 2, 0.1, 4.6]] },
    { d: [0.3, 0.75, 0.4], pose: Object.assign({ rHa: [0.25, 0, 0], head: [0.1, 0.08, 0] }, HAND_FACE_R), osc: [['rHa', 0, 0.16, 13]] }],
  // 하율: scratches his head; lifts an arm and sniffs his own armpit (and regrets it)
  sukuna: [SCRATCH,
    { d: [0.4, 1.1, 0.45], pose: { lSh: [-0.45, 0, 1.45], lEl: [-2.0, 0, 0], neck: [0.15, 0.25, 0], head: [0.35, 0.6, -0.2] }, fx: f => f.expr('hurt', 1500) }],
  // 홍림: up on his toes to look taller; a little stamp of the foot
  yuta: [
    { d: [0.4, 1.3, 0.45], pose: { lAn: [0.5, 0, 0], rAn: [0.5, 0, 0], lHip: [-0.08, 0, 0.05], lKn: [0.08, 0, 0], rHip: [0.04, 0, -0.05], rKn: [0.06, 0, 0],
      spine: [-0.06, 0, 0], chest: [-0.06, 0, 0], head: [-0.3, 0, 0], lSh: [-0.1, 0, 0.1], rSh: [-0.1, 0, -0.1], lEl: [-0.15, 0, 0], rEl: [-0.15, 0, 0] },
      osc: [['lAn', 0, 0.1, 9], ['rAn', 0, 0.1, 9]] },
    { d: [0.25, 0.9, 0.35], pose: { rHip: [-0.4, 0, -0.08], rKn: [0.6, 0, 0], lSh: [-0.2, 0, 0.3], rSh: [-0.2, 0, -0.3], lEl: [-1.2, 0, 0], rEl: [-1.2, 0, 0], head: [0.1, 0, 0] },
      osc: [['rHip', 0, 0.35, 11], ['rKn', 0, 0.45, 11, Math.PI]], fx: f => f.expr('shout', 900) }],
  // 야동: dabs on lipstick; fixes the strand of hair that sticks up
  nanami: [
    { d: [0.35, 1.1, 0.45], pose: { rSh: [-1.55, 0, -0.95], rEl: [-2.3, 0, 0], rHa: [0.4, 0, 0], lSh: [-0.8, 0, 0.5], lEl: [-1.8, 0, 0], lHa: [0, 0, 0.6], head: [-0.15, -0.1, 0] },
      osc: [['rHa', 1, 0.25, 12]] },
    { d: [0.3, 0.8, 0.4], pose: { lSh: [-2.7, 0, 0.3], lEl: [-1.9, 0, 0], head: [0.05, 0, -0.1] }, osc: [['lHa', 0, 0.2, 14]] }],
  // 제웅: rubs his cheekbone, and they swell up a little with pride
  nobara: [
    { d: [0.3, 1.0, 0.4], pose: { rSh: [-1.8, 0, -0.55], rEl: [-2.4, 0, 0], rHa: [0.2, 0, 0], head: [0.05, -0.25, -0.12] }, osc: [['rEl', 0, 0.12, 15]] },
    { d: [0.3, 0.7, 0.4], pose: { head: [-0.12, 0, 0], chest: [-0.08, 0, 0] }, fx: f => { if (f.cheekPop) f.cheekPop(900, 0.45); } }],
  // 대도: shifty glances left and right; cracks his knuckles
  toji: [
    { d: [0.35, 1.4, 0.45], pose: { spine: [0.42, 0, 0], chest: [0.15, 0, 0], head: [-0.1, 0, 0] }, osc: [['head', 1, 0.55, 3.6], ['neck', 1, 0.2, 3.6]] },
    { d: [0.3, 0.9, 0.4], pose: { lSh: [-1.25, 0.2, 0.15], lEl: [-1.45, 0, 0], rSh: [-1.25, -0.2, -0.15], rEl: [-1.45, 0, 0], head: [0.15, 0, 0] },
      osc: [['lHa', 0, 0.3, 16], ['rHa', 0, 0.3, 16, Math.PI]] }],
  // 익배: slow circles of the hand (가스라이팅); palms up, "I never said that"
  megumi: [
    { d: [0.4, 1.4, 0.45], pose: { rSh: [-1.5, 0, -0.1], rEl: [-0.45, 0, 0], rHa: [-0.5, 0, 0], head: [0.02, 0, 0] }, osc: [['rHa', 0, 0.25, 7], ['rHa', 2, 0.25, 7, HALF], ['rEl', 0, 0.12, 7]] },
    { d: [0.3, 0.9, 0.4], pose: { lSh: [-0.55, 0, 0.55], lEl: [-1.25, 0, 0], lHa: [0, 0, -0.5], rSh: [-0.55, 0, -0.55], rEl: [-1.25, 0, 0], rHa: [0, 0, 0.5], head: [-0.05, 0, 0.22], neck: [0, 0, 0.08] } }],
  // 조바오: pats his belly
  panda: [
    { d: [0.35, 1.2, 0.45], pose: { lSh: [-0.9, 0, 0.5], lEl: [-0.85, 0, 0], rSh: [-0.9, 0, -0.5], rEl: [-0.85, 0, 0], spine: [-0.1, 0, 0], head: [0.1, 0, 0] },
      osc: [['lEl', 0, 0.22, 13], ['rEl', 0, 0.22, 13, Math.PI]] }],
  // 예성: both hands at his face, at a spot
  kashimo: [
    { d: [0.35, 1.1, 0.45], pose: Object.assign({ head: [0.12, 0, 0] }, HAND_FACE_R, HAND_FACE_L), osc: [['rHa', 2, 0.15, 18], ['lHa', 2, 0.15, 18, Math.PI]] }],
  // 동연: straightens his crown; a queasy moment, a hand over his mouth
  geto: [
    { d: [0.35, 0.9, 0.45], pose: { lSh: [-2.75, 0, 0.3], lEl: [-1.35, 0, 0], rSh: [-2.75, 0, -0.3], rEl: [-1.35, 0, 0], head: [0.12, 0, 0] }, osc: [['lHa', 2, 0.1, 8]] },
    { d: [0.3, 1.0, 0.45], pose: Object.assign({ spine: [0.3, 0, 0], chest: [0.15, 0, 0], head: [0.15, 0, 0], lSh: [-0.6, 0, 0.3], lEl: [-1.5, 0, 0] }, HAND_FACE_R),
      osc: [['spine', 0, 0.06, 9]], fx: f => f.expr('hurt', 1300) }],
  // 주환: a quick double biceps; a curl with one arm
  jogo: [
    { d: [0.3, 1.0, 0.4], pose: { lSh: [-0.15, 0, 1.45], lEl: [-2.2, 0, 0], lHa: [0, 0, 0.3], rSh: [-0.15, 0, -1.45], rEl: [-2.2, 0, 0], rHa: [0, 0, -0.3], chest: [-0.16, 0, 0], head: [-0.08, 0, 0] },
      osc: [['lEl', 0, 0.12, 9], ['rEl', 0, 0.12, 9]], fx: f => f.expr('shout', 800) },
    { d: [0.35, 1.3, 0.45], pose: { rSh: [-0.35, 0, -0.25], rEl: [-1.3, 0, 0], head: [0.15, -0.35, 0] }, osc: [['rEl', 0, 0.85, 6]] }],
  // 형진: pushes his glasses up; taps his chin with the pencil, thinking
  hyungjin: [
    { d: [0.25, 0.5, 0.35], pose: { rSh: [-1.85, 0, -0.3], rEl: [-2.5, 0, 0], rHa: [0.3, 0, 0], head: [0.08, 0, 0] } },
    { d: [0.35, 1.2, 0.45], pose: { rSh: [-1.6, 0, -0.35], rEl: [-2.3, 0, 0], head: [-0.15, 0.1, 0.1] }, osc: [['rHa', 0, 0.15, 10]] }],
  // 호창: bounces the ball; wipes the sweat off his forehead
  hochang: [
    { d: [0.3, 1.2, 0.4], pose: { rSh: [-0.5, 0, -0.3], rEl: [-0.55, 0, 0], rHa: [0.8, 0, 0] }, osc: [['rSh', 0, 0.15, 11], ['rHa', 0, 0.35, 11, 0.6]] },
    { d: [0.3, 0.8, 0.4], pose: { lSh: [-2.0, 0, 0.5], lEl: [-2.4, 0, 0], head: [-0.1, 0, 0] }, osc: [['lSh', 1, 0.25, 6]] }],
  // 홍찬: a selfie, trying a few angles
  hongchan: [
    { d: [0.35, 1.3, 0.45], pose: { rSh: [-2.4, 0, -0.6], rEl: [-0.2, 0, 0], rHa: [0.6, 0, 0], lSh: [-0.3, 0, 0.5], lEl: [-1.9, 0, 0], head: [-0.1, 0.35, 0.15], chest: [-0.1, 0.25, 0] },
      osc: [['head', 2, 0.12, 5]] }],
  // 채호: a big yawn and a stretch; nodding off on his feet
  chaeho: [
    { d: [0.45, 1.0, 0.5], pose: { rSh: [-2.9, 0, -0.35], rEl: [-0.9, 0, 0], lSh: [-2.9, 0, 0.35], lEl: [-0.9, 0, 0], spine: [-0.15, 0, 0], chest: [-0.25, 0, 0], neck: [-0.1, 0, 0], head: [-0.4, 0, 0] },
      fx: f => f.expr('shout', 1300) },
    { d: [0.5, 1.2, 0.3], pose: { head: [0.35, 0, 0.1], neck: [0.15, 0, 0] }, osc: [['head', 0, 0.12, 5]] }],
  // 최홍림: scratches his head
  maho: [SCRATCH]
};
// nobody is in the middle of something (stage.js formation): only then does anyone start a little thing of their own
let FIDGET_OK = true;

/* The winners keep it up while the result is on: a fist pumped, little hops, a roar, a flex, or (the cool ones) a slow sway */
const CHEER = { gojo: 'cool', sukuna: 'roar', yuta: 'hop', nanami: 'cool', nobara: 'pump', toji: 'cool', megumi: 'cool', panda: 'pump', kashimo: 'pump',
  geto: 'cool', jogo: 'flex', hyungjin: 'pump', hochang: 'hop', hongchan: 'cool', chaeho: 'cool', koyun: 'pump', jaegyu: 'cool', jaegyuJ: 'cool', jahom: 'hop' };
function startCheer(f) {
  if (REDUCE || !f.on || f.down || !f.hold) return;
  const w = P[SPEC[f.id] && SPEC[f.id].win] || {};
  const up = s => (w[s + 'Sh'] ? w[s + 'Sh'][0] < -2 : false);
  f.cheer = { s: CHEER[f.id] || 'cool', t: 0, arm: up('r') ? 'r' : up('l') ? 'l' : null, upL: up('l'), upR: up('r'), off: {} };
}
// this frame's offsets on top of the winning pose (joint → [x, y, z]); 'hop' also lifts the body off the floor
function cheerPose(f, dt) {
  const c = f.cheer; c.t += dt;
  const t = c.t, o = c.off;
  for (const k in o) { o[k][0] = 0; o[k][1] = 0; o[k][2] = 0; }
  const add = (j, x, y, z) => { const v = o[j] || (o[j] = [0, 0, 0]); v[0] += x; v[1] += y || 0; v[2] += z || 0; };
  if (c.s === 'pump') {
    const q = Math.pow(Math.max(0, Math.sin(t * TAU / 0.85)), 2), a = c.arm || 'r';
    add(a + 'Sh', 0.45 * q); add(a + 'El', -0.75 * q); add('lKn', 0.16 * q); add('rKn', 0.16 * q); add('lHip', -0.08 * q); add('rHip', -0.08 * q);
    add('head', -0.1 * q); add('chest', -0.06 * q);
    if (f.id === 'panda') add('spine', -0.08 * q);
  } else if (c.s === 'hop') {
    const s = Math.sin(t * TAU / 0.62), air = Math.max(0, s), low = Math.max(0, -s);
    f.root.position.y = f.hover + air * 0.2 * f.B.h;
    add('lKn', 0.4 * low); add('rKn', 0.4 * low); add('lHip', -0.22 * low); add('rHip', -0.22 * low); add('lAn', -0.18 * low + 0.25 * air); add('rAn', -0.18 * low + 0.25 * air);
    add('spine', 0.12 * low);
    if (!c.upL) add('lSh', -1.7 * air, 0, 0.25 * air); else add('lSh', 0, 0, 0.12 * Math.sin(t * 9));
    if (!c.upR) add('rSh', -1.7 * air, 0, -0.25 * air); else add('rSh', 0, 0, -0.12 * Math.sin(t * 9 + 1));
    add('head', -0.12 * air);
  } else if (c.s === 'roar') {
    const s = Math.sin(t * TAU / 1.6);
    add('chest', -0.08 * s); add('spine', -0.04 * s); add('head', -0.1 * s, 0, 0.05 * Math.sin(t * 7));
    add('lSh', 0, 0, 0.05 * Math.sin(t * 23)); add('rSh', 0, 0, -0.05 * Math.sin(t * 23 + 0.5));
    if (Math.floor(t / 1.6) !== Math.floor((t - dt) / 1.6)) f.spr.whv -= 1.4;
  } else if (c.s === 'flex') {
    const q = Math.pow(Math.max(0, Math.sin(t * TAU / 1.0)), 2);
    add('lEl', -0.35 * q); add('rEl', -0.35 * q); add('lSh', 0, 0, 0.12 * q); add('rSh', 0, 0, -0.12 * q); add('chest', -0.08 * q); add('lKn', 0.1 * q); add('rKn', 0.1 * q);
  } else { // cool: the weight shifts slowly from foot to foot, the head tilts with it
    const s = Math.sin(t * 2.2), h = Math.sin(t * 1.1 + 1);
    add('hips', 0, 0.06 * s); add('spine', 0, -0.03 * s); add('head', 0, 0.08 * Math.sin(t * 0.7), 0.05 * h);
    add('lKn', 0.06 * Math.max(0, s)); add('rKn', 0.06 * Math.max(0, -s));
  }
  return o;
}
