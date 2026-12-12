'use strict';
/* ---------- sound and flashing ---------- */
function renderToggles() {
  for (const b of document.querySelectorAll('.snd')) { b.textContent = AU.on ? '소리 켬' : '소리 끔'; b.setAttribute('aria-pressed', String(AU.on)); }
  const ad = $('admHome'); ad.textContent = ADMIN ? '관리자 모드 켬' : '관리자 모드'; ad.setAttribute('aria-pressed', String(ADMIN));
  const lt = $('liteHome'); lt.textContent = LITE ? '최적화 모드 켬' : '최적화 모드 끔'; lt.setAttribute('aria-pressed', String(LITE));
}
for (const b of document.querySelectorAll('.snd')) b.addEventListener('click', () => {
  AU.on = !AU.on;
  try { localStorage.setItem('jjk3d:sound', AU.on ? '1' : '0'); } catch (err) { /* storage unavailable */ }
  if (AU.on) { au(); if (curView === 'battle') bgm(true); snd('tick'); } else bgm(false);
  renderToggles();
});
// (V77) 관리자 모드: the code is HONG163 (V81; letters any case); tapping the switch again locks the unreleased fighters away
const ADMIN_CODE = 'HONG163';
const admIn = $('admIn');
function setAdmin(on) {
  ADMIN = !!on;
  document.body.classList.toggle('admin', ADMIN); // (V77) the codex's mentions of unreleased fighters (.ur)
  renderToggles(); homeCount();
  if (!ADMIN) admPrune();
  rosterPick = null; // (main.js: a fresh eight on the home stage)
  if (curView !== 'home' && curView !== 'battle' && RENDER[curView]) RENDER[curView]();
  if (curView === 'home') { hideCast(); rosterScene(); }
}
// (V81) locking them away again leaves nothing of theirs behind: the 대전 teams, the AI 매칭 teams, the bracket and the compare picks
function admPrune() {
  const part = f => { try { f(); } catch (err) { console.error(err); } };
  part(() => { if (!validLineup(lineup)) { lineup = [['gojo'], ['yuta']]; try { localStorage.setItem(LINEUP_KEY, JSON.stringify(lineup)); } catch (err) { /* storage unavailable */ } } });
  part(() => { if (typeof admPruneViews === 'function') admPruneViews(); });
}
function openAdmin() {
  admIn.value = ''; admMsg('');
  $('adm').hidden = false; admIn.focus(); // (in the tap itself: a phone opens its keyboard only then)
}
const closeAdmin = () => { admIn.blur(); $('adm').hidden = true; $('admHome').focus(); };
$('admHome').addEventListener('click', () => { if (ADMIN) setAdmin(false); else openAdmin(); });
// (V81) The code is checked only when 확인 or Enter is pressed, and the page never writes into the box (only empties it when the
// sheet opens). V79 still checked by itself as letters came in and emptied the box after a wrong code: a phone keyboard that was
// composing put its letters back, the check ran again, failed, emptied, round and round, and the page hung. With nothing written
// back there is nothing for the keyboard to answer. A wrong code stays in the box to be fixed.
// A phone left on the Korean keyboard types ㅗㅐㅜㅎ for HONG and joins them (ㅙ, syllables): each jamo reads as the key it sits on.
const ADM_KEYS = { 'ㅂ': 'q', 'ㅈ': 'w', 'ㄷ': 'e', 'ㄱ': 'r', 'ㅅ': 't', 'ㅛ': 'y', 'ㅕ': 'u', 'ㅑ': 'i', 'ㅐ': 'o', 'ㅔ': 'p', 'ㅁ': 'a', 'ㄴ': 's', 'ㅇ': 'd', 'ㄹ': 'f', 'ㅎ': 'g', 'ㅗ': 'h', 'ㅓ': 'j', 'ㅏ': 'k', 'ㅣ': 'l', 'ㅋ': 'z', 'ㅌ': 'x', 'ㅊ': 'c', 'ㅍ': 'v', 'ㅠ': 'b', 'ㅜ': 'n', 'ㅡ': 'm', 'ㅃ': 'Q', 'ㅉ': 'W', 'ㄸ': 'E', 'ㄲ': 'R', 'ㅆ': 'T', 'ㅒ': 'O', 'ㅖ': 'P',
  'ㅘ': 'hk', 'ㅙ': 'ho', 'ㅚ': 'hl', 'ㅝ': 'nj', 'ㅞ': 'np', 'ㅟ': 'nl', 'ㅢ': 'ml', 'ㄳ': 'rt', 'ㄵ': 'sw', 'ㄶ': 'sg', 'ㄺ': 'fr', 'ㄻ': 'fa', 'ㄼ': 'fq', 'ㄽ': 'ft', 'ㄾ': 'fx', 'ㄿ': 'fv', 'ㅀ': 'fg', 'ㅄ': 'qt' };
const ADM_L = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', ADM_V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', ADM_T = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
const admJamo = c => { const n = c.charCodeAt(0) - 0xac00; if (n < 0 || n > 11171) return c; const t = ADM_T[n % 28].trim(); return ADM_L[Math.floor(n / 588)] + ADM_V[Math.floor(n / 28) % 21] + t; };
// letters and digits only (full-width ones from some keyboards too; not NFKC, which would turn the keyboard's jamo into other code points)
const admLatin = s => [...String(s).replace(/[\uff01-\uff5e]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0))].map(admJamo).join('').split('').map(c => ADM_KEYS[c] || c).join('').replace(/[^a-z0-9]/gi, '').toUpperCase();
function admMsg(text, bad) {
  const msg = $('admMsg');
  msg.textContent = text; msg.className = 'adm-msg' + (bad ? ' bad' : '');
  if (bad && !REDUCE) { void msg.offsetWidth; msg.classList.add('shake'); }
}
function admCheck() {
  if ($('adm').hidden) return;
  const code = admLatin(admIn.value);
  if (code === ADMIN_CODE) { closeAdmin(); setAdmin(true); snd('tick'); return; }
  admMsg(code ? '코드가 맞지 않아요. 고쳐서 다시 확인을 눌러 주세요.' : '코드를 넣어 주세요.', true);
}
admIn.addEventListener('input', () => { if ($('admMsg').classList.contains('bad')) admMsg(''); }); // (only the message changes)
admIn.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.isComposing && ev.keyCode !== 229) { ev.preventDefault(); admCheck(); } });
$('admOk').addEventListener('click', admCheck);
$('admClose').addEventListener('click', closeAdmin);
$('admCancel').addEventListener('click', closeAdmin);
$('adm').addEventListener('click', ev => { if (ev.target === $('adm')) closeAdmin(); });
$('adm').addEventListener('keydown', ev => { if (ev.key === 'Escape') closeAdmin(); });
// (V58.2) 최적화 모드: its own stage with nothing around the floor (V62), no ink outlines on the bodies (V63), one pixel per CSS pixel,
// no glow or impact pass, a third of the particles, the motes and the rain, no after-images, and the reduced-motion path (no fidgets,
// joint springs, cheers, hit-stop, shakes, trails or confetti); 1000판 becomes 100판. It takes effect at once; only the antialiasing
// waits for the next load (core.js).
// (V63) Turning it on also lets go of what it no longer draws: the glow pass and its buffers, and every arena built so far with
// its floor picture (on a slow phone that played a while, the memory they held could close the page). Each part is done on its
// own, so one that fails cannot leave the switch half done.
const perf = { ema: 1 / 60, t: 0, step: 0 }; // (the automatic step-down below, for slow devices that never asked)
function setLite(on) {
  on = !!on;
  LITE = on; REDUCE = REDUCE_OS || on;
  try { localStorage.setItem('jjk3d:lite', on ? '1' : '0'); } catch (err) { /* storage unavailable */ }
  const part = f => { try { f(); } catch (err) { console.error(err); } };
  part(() => setInk(!on));
  part(clearImpacts);
  part(endOneShots); // (V64) the wipe left over from 나가기 would otherwise stay over the whole screen
  if (GL_OK) {
    part(() => { if (on) dropBloom(); else if (!composer && perf.step < 1) setupBloom(); });
    part(() => { renderer.setPixelRatio(on || perf.step >= 2 ? 1 : PR); resize(); });
  }
  if (curView !== 'battle') part(() => setTheme(themeWanted)); // the menu's stage follows at once (최적화 무대 or the arena it had)
  if (on && GL_OK) part(dropArenas);
  document.body.classList.toggle('lite', on); // (style.css: no backdrop blur, short animations; the arena cards' note)
  perf.t = 0; perf.ema = 1 / 60; // measured afresh
  part(renderToggles); part(renderSimLabels);
}
$('liteHome').addEventListener('click', () => setLite(!LITE));

const RENDER = { play: renderPlay, ai: renderAi, tour: renderTour, dex: renderDex, upd: renderUpd, home: heroSub };

/* ---------- boot ---------- */
function boot() {
  document.body.classList.toggle('lite', LITE);
  renderToggles(); renderSimLabels(); heroSub();
  for (const id of IDS) { const cn = $('codexName-' + id); if (cn) cn.textContent = names[id]; }
  const sp = store.get('speed', 1); if (SPEEDS.includes(sp)) { clock.speed = sp; $('bSpeed').textContent = sp + '×'; }
  if (!GL_OK) { $('nogl').hidden = false; return; }
  buildCast();
  setTheme('school');
  resize();
  showScreen('home');
  camCut(new V3(0, 6, 18), new V3(0, 1.2, 0));
  let last = performance.now();
  // quality steps down on a slow device: first the glow pass, then the pixel density (perf, above)
  const rimBodies = [];
  const loop = now => {
    requestAnimationFrame(loop);
    // (V62) every frame the screen gives, in either mode: no frame cap (V61 had 120, and 60 in 최적화 모드)
    const raw = Math.max(0, (now - last) / 1000);
    const rdt = Math.min(0.05, raw); last = now;
    if (typeof SIM_BUSY !== 'undefined' && SIM_BUSY) return; // 1000판 is running under its sheet: nothing behind it moves (app/sim.js)
    // (V82) frames of half a second or more count too (capped), or the slowest devices never stepped down; only a real pause
    // (a hidden tab, over 2 s) is skipped. (in 최적화 모드 there is nothing left to step down)
    if (!LITE && raw < 2 && !document.hidden) { const c = Math.min(raw, 0.25); perf.ema = perf.ema * 0.95 + c * 0.05; perf.t += c; }
    if (!LITE && perf.t > 3 && perf.step < 2 && perf.ema > 1 / 38) {
      perf.step++; perf.t = 0; perf.ema = 1 / 60;
      if (perf.step === 1) dropBloom();
      else { renderer.setPixelRatio(1); resize(); }
    }
    const gdt = stepTime(rdt);
    const fight = curView === 'battle';
    const dt = fight ? gdt : rdt;
    if (fight) formation(gdt); else menuTick(rdt);
    for (const id of CAST) F[id].update(dt, clock.real);
    RIKA.update(dt, clock.real);
    { const b = duoBenchBody(); if (b) b.update(dt, clock.real); } // (V77) 재규's other half
    for (const k in BODY_CACHE) BODY_CACHE[k].update(dt, clock.real);
    updateFx(dt); ADD.update(dt); DUST.update(dt); updateWorld(dt, clock.real); updateCurses(clock.real); updateAmber(dt); updateImpact(dt);
    // coloured light only on whoever is powering up
    rimBodies.length = 0;
    for (const id of CAST) { const f = F[id]; if (f.on && (f.glowEyes > 0 || f.aura) && !f.amberOn) rimBodies.push(f); } // 환수호박's light is all in its arcs, not on the body
    if (RIKA.on) rimBodies.push(RIKA);
    for (let i = 0; i < 2; i++) {
      const r = rims[i], f = rimBodies[i];
      if (f) { r.position.copy(f.pos); r.position.y += 2.2; r.color.set(FXC(f.id)); r.intensity = Math.min(0.9, f.glowEyes * 0.6 + (f.aura ? 0.3 : 0)); } else r.intensity = 0;
    }
    updateCam(rdt, gdt);
    rikaAlpha(rdt);
    poolScale();
    if (composer && !LITE) composer.render(); else renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);
  window.addEventListener('pointerdown', () => { if (AU.on) au(); }, { once: true });
  // (V63) if the browser takes the 3D context away (memory, a GPU reset) and gives it back, three.js uploads everything again;
  // the sizes are set afresh here
  canvas.addEventListener('webglcontextrestored', () => { try { resize(); } catch (err) { console.error(err); } });
}
boot();
// the start screen's line counts the roster itself
function homeCount() { const hs = $('homeSub'); if (hs) hs.textContent = hs.textContent.replace(/\d+명$/, PLAY().length + '명'); }
homeCount();
