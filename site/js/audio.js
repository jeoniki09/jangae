'use strict';
/* ---------- sound: everything is synthesised, nothing is downloaded ---------- */
const AU = { on: true, ctx: null, master: null, noise: null, bgm: null };
try { if (localStorage.getItem('jjk3d:sound') === '0') AU.on = false; } catch (err) { /* storage unavailable */ }
function au() {
  if (!AU.on) return null;
  if (!AU.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      AU.ctx = new AC();
      const comp = AU.ctx.createDynamicsCompressor();
      AU.master = AU.ctx.createGain(); AU.master.gain.value = 0.55;
      AU.master.connect(comp); comp.connect(AU.ctx.destination);
      const len = AU.ctx.sampleRate, buf = AU.ctx.createBuffer(1, len, AU.ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      AU.noise = buf;
    } catch (err) { AU.ctx = null; return null; }
  }
  if (AU.ctx.state === 'suspended') AU.ctx.resume();
  return AU.ctx;
}
function envGain(a, t, peak, dur) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.006 + dur);
  g.connect(AU.master); return g;
}
function tone(type, f0, f1, dur, vol, delay) {
  const a = au(); if (!a) return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  o.connect(envGain(a, t, vol, dur)); o.start(t); o.stop(t + dur + 0.05);
}
function hiss(dur, vol, type, f0, f1, delay, q) {
  const a = au(); if (!a) return;
  const t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter();
  s.buffer = AU.noise; s.loop = true; f.type = type; f.Q.value = q || 0.8;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  s.connect(f); f.connect(envGain(a, t, vol, dur)); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
const SND = {
  hit() { hiss(0.12, 0.55, 'lowpass', 1800, 300); tone('sine', 150, 45, 0.16, 0.7); },
  heavy() { hiss(0.35, 0.75, 'lowpass', 2400, 120); tone('sine', 95, 30, 0.4, 0.95); },
  whoosh() { hiss(0.22, 0.32, 'bandpass', 400, 3800, 0, 1.2); },
  slash() { hiss(0.13, 0.5, 'highpass', 2600, 7600); tone('sine', 3200, 1800, 0.08, 0.06); },
  claw() { hiss(0.09, 0.42, 'bandpass', 3000, 1200, 0, 3); hiss(0.09, 0.36, 'bandpass', 3300, 1300, 0.05, 3); },
  charge(d) { tone('sawtooth', 160, 900, d || 0.5, 0.1); tone('sine', 320, 1700, d || 0.5, 0.1); },
  boom() { hiss(1.1, 0.95, 'lowpass', 1300, 60); tone('sine', 72, 24, 1.0, 1.0); },
  bf() { tone('square', 1900, 600, 0.05, 0.35); hiss(0.07, 0.65, 'highpass', 4000, 9000); tone('sine', 120, 32, 0.32, 0.95); },
  block() { tone('sine', 1400, 1350, 0.35, 0.22); tone('sine', 2110, 2050, 0.3, 0.14); },
  heal() { tone('sine', 660, 990, 0.5, 0.18); tone('sine', 990, 1480, 0.6, 0.13, 0.08); },
  domain() { tone('sawtooth', 55, 52, 2.6, 0.16); tone('sawtooth', 82.5, 80, 2.6, 0.1); hiss(2.4, 0.15, 'bandpass', 300, 2000, 0, 0.7); },
  fire() { hiss(1.0, 0.75, 'lowpass', 900, 200); hiss(0.5, 0.28, 'highpass', 3000, 1500); },
  world() { tone('sine', 2400, 2300, 0.45, 0.12); hiss(0.25, 0.65, 'highpass', 6000, 1500, 0.3); tone('sine', 80, 25, 0.9, 0.95, 0.3); },
  zap() { tone('square', 900, 120, 0.18, 0.12); hiss(0.18, 0.4, 'highpass', 3000, 6000); },
  land() { tone('sine', 110, 40, 0.18, 0.6); hiss(0.18, 0.3, 'lowpass', 900, 200); },
  cut() { hiss(0.3, 0.3, 'bandpass', 600, 5000, 0, 1.5); tone('triangle', 220, 880, 0.18, 0.12); },
  tick() { tone('triangle', 880, 1320, 0.08, 0.2); },
  turn() { tone('sine', 523, 523, 0.22, 0.16); tone('sine', 784, 784, 0.34, 0.14, 0.09); },
  win() { tone('triangle', 523, 523, 0.6, 0.22); tone('triangle', 659, 659, 0.6, 0.18, 0.08); tone('triangle', 784, 784, 0.9, 0.18, 0.16); },
  lose() { tone('triangle', 392, 370, 0.5, 0.2); tone('triangle', 311, 290, 0.9, 0.18, 0.2); }
};
function snd(k, arg) { if (!AU.on) return; try { SND[k](arg); } catch (err) { /* audio unavailable */ } }
// a low drone under the fight
function bgm(on) {
  const a = AU.on ? au() : null;
  if (!on || !a) {
    if (AU.bgm) {
      const n = AU.bgm; AU.bgm = null;
      try { n.g.gain.setTargetAtTime(0.0001, AU.ctx.currentTime, 0.4); } catch (err) { /* ignore */ }
      setTimeout(() => n.o.forEach(o => { try { o.stop(); } catch (err) { /* ignore */ } }), 1800);
    }
    return;
  }
  if (AU.bgm) return;
  const g = a.createGain(), lp = a.createBiquadFilter(), t = a.currentTime;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 2.5);
  lp.type = 'lowpass'; lp.frequency.value = 460; lp.Q.value = 0.7;
  const o = [[55, 'sawtooth'], [55.45, 'sawtooth'], [82.4, 'triangle'], [110.5, 'triangle'], [130.8, 'sine']].map(([f, ty]) => { const x = a.createOscillator(); x.type = ty; x.frequency.value = f; x.connect(lp); x.start(); return x; });
  const lfo = a.createOscillator(), lg = a.createGain();
  lfo.frequency.value = 0.11; lg.gain.value = 190; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); o.push(lfo);
  lp.connect(g); g.connect(AU.master);
  AU.bgm = { g, o };
}
