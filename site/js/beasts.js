'use strict';
/* ---------- what 익배 brings into the fight: 대하율 (engine id mahoraga), a Fighter of its own (SPEC.maho) ---------- */
// a pool of shadow on the floor (shadowPool in stage.js: anvils' shadows, the PC방 opening)
const SHADOW_TEX = canvasTex(128, 128, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.62, 'rgba(2,4,8,.95)'); r.addColorStop(0.8, 'rgba(10,40,48,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});
const SHIKI_BODIES = { mahoraga: ['maho'] };
const BODY_CACHE = {};
function bodyOf(kind) {
  if (!BODY_CACHE[kind]) BODY_CACHE[kind] = new Fighter(kind);
  return BODY_CACHE[kind];
}
