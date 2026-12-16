'use strict';
/* ======================= the app: screens, menus and modes ======================= */
// portraits: img/<id>.jpg (the cut-in, the VS screen, every round avatar)
const IMG = {}; for (const id of ['gojo', 'sukuna', 'yuta', 'nanami', 'nobara', 'toji', 'megumi', 'panda', 'kashimo', 'geto', 'jogo', 'hyungjin', 'hochang', 'hongchan', 'chaeho', 'koyun', 'jaegyu', 'jaegyuJ', 'jahom']) IMG[id] = 'img/' + id + '.jpg';
IMG.maho = IMG.yuta; // (V77) 홍씨 가문의 최홍림 wears 홍림's face
// one stylesheet rule per face: every avatar shares one picture
(() => {
  const st = document.createElement('style');
  st.textContent = Object.keys(IMG).map(id => '.av[data-c="' + id + '"],.pic[data-c="' + id + '"]{background-image:url("' + IMG[id] + '")}' +
    (FX[id] ? '.av[data-c="' + id + '"]{background-position:' + FX[id].face + ';--fc:' + FX[id].col + '}' : '')).join('\n') +
    '';
  document.head.append(st);
})();
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem('jjk3d:' + k) || 'null'); return v === null ? d : v; } catch (err) { return d; } },
  set(k, v) { try { localStorage.setItem('jjk3d:' + k, JSON.stringify(v)); } catch (err) { /* storage unavailable */ } }
};
const pct = v => (Math.round(v * 10) / 10).toFixed(1) + '%';
// the version on the home screen, kept with every fight and highlight saved (a replay runs under today's rules)
const GAME_VER = ($('homeVer') || {}).textContent || '';
// (V58) a fair shuffle (Fisher–Yates). `sort(() => Math.random() - 0.5)` is not: it put the first fighter (한길) first about twice as often
const shuffled = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const when = t => { const d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
// every fighter's grade label: 특급, then 1급–4급 by strength (core.js)
const GRADE = GRADE_NAME;
const TAGLINE = {
  gojo: '최강. 막을 수도 피할 수도 없는 공격에 방패와 크리에이티브 모드, 다이아 검. 블록 게임 하나로 세상에서 제일 센 애.',
  yuta: '우유 원샷으로 거인이 되는 특급. 163의 분노와 따라 하기, 싸울수록 넓어지는 미세한 틈새.',
  nanami: '여자가 되고 싶어 시작한 여장이 ' + TUNE.dressEvery + '턴마다 점점 진해져, ' + TUNE.dressEvery * TUNE.dressMax + '턴에는 완전한 여장괴물이 돼요. 영역 「오줌받아라」.',
  nobara: '뾰족한 광대. 때리면 찔리고, 드릴과 미사일로 파고들어요. 영역 「광대지옥」에서는 때린 만큼 자기가 아파요.',
  toji: '주력이 없는 몸. 도둑의 빠른 발과 도구로 뭐든 털어 가요.',
  megumi: '“아으.” 안궁금해와 스카ㄱㄱ로 상대를 휘두르고, 가스라이팅으로 홍씨 가문의 최홍림을 불러 대신 싸우게 해요.',
  panda: '뱃살로 버티고 폭식 모드로 부숴요. 팀전에서는 체력이 절반 넘게 남았을 때 동료 대신 맞고, 때릴 때마다 먹어서 회복해요.',
  kashimo: '기름 손으로 여드름을 옮기고 짜서 터뜨려요. 체력이 ' + Math.round(TUNE.amberAt * 100) + '% 아래로 떨어지면 사춘기 대폭발이 저절로 터져, 목숨과 맞바꾼 ' + TUNE.amberTurns + '턴 동안 폭주해요.',
  geto: '조바오 상위 호환. 아무거나 삼켜 뒀다가 토해 내 싸워요. 「역류」로 한꺼번에 뿜어요.',
  jogo: '근육으로 다 해결해요. 드롭킥과 바닥 내려찍기로 근육통을 남기고, 바벨 낙하로 끝내요.',
  hyungjin: '싸우면서도 공부해요. 공부 단계가 쌓일수록 공격과 방어가 같이 올라, 뒤로 갈수록 무서워져요.',
  hochang: '드리블과 크로스오버로 흔들고 3점슛과 덩크로 끝내요. 블록슛으로 막아요.',
  hongchan: '셀카에 진심. 플래시로 눈을 멀게 하고, 거울로 공격을 되돌리고, 인생샷 한 장으로 끝내요.',
  chaeho: '노력 없이 뭐든 잘하는 재능충. 공격도 방어도 가끔 재능이 터져요.',
  koyun: '왼손 하나로 싸우는 좌파. 독을 쌓고 재산을 몰수하고, 날아오는 기술을 읽어서 취소한 뒤 왼손으로 받아쳐요.',
  jaegyu: '안경 쓴 축구부 규언. AURA가 오르락내리락해서 잘 풀리면 무섭고, 안 풀리면 삑사리가 나요. 재원과 같은 팀이면 완벽한 패스를 받아요.',
  jahom: '짜파게티 같은 머리의 자홈. 람자홈자홈자홈을 부르며 흥을 올리고, 흥이 오르면 제로투 한 번에 크게 때려요.',
  jaegyuJ: '그냥 다 잘하는 축구부 재원. 슈슈슉 드리블과 콜파머 슛으로 싸우고, 자주 신나서 더 세져요.',
};
const LAB_RULES = [
  { k: 'ceInf', name: '주력 무한', sub: '모두 주력이 바닥나지 않아요.', i: '∞' },
  { k: 'bf', name: '크리티컬 폭주', sub: '크리티컬이 4배 잘 터져요.', i: '크' },
  { k: 'giant', name: '거인의 싸움', sub: '모두 체력 3배.', i: '거' },
  { k: 'glass', name: '유리 대포', sub: '공격력 2배, 체력 절반.', i: '유' },
  { k: 'seal', name: '영역 봉인', sub: '아무도 영역을 펼칠 수 없어요.', i: '봉' },
  { k: 'noheal', name: '회복 금지', sub: '반전술식도 자연회복도 없어요.', i: '금' }
];
const AWAKE = {
  gojo: ['영원한 크리에이티브', '크리에이티브 모드가 끝까지 남고, 방패가 1.5배 잘 막아요.'],
  yuta: ['우유 무한 리필', '거인이 된 채로 돌아오지 않아요.'],
  nanami: ['처음부터 여장괴물', '완전한 여장괴물(여장 ' + TUNE.dressMax + '단계)로 시작해요.'],
  nobara: ['더 뾰족한 광대', '뾰족한 광대 반사가 ' + Math.round(TUNE.thorns * 300) + '%가 돼요.'],
  toji: ['극한의 속도', '회피가 70%까지 올라가요.'],
  megumi: ['가스라이팅 완료', '최홍림이 정신을 차리지 않고 끝까지 대신 싸워요.'],
  panda: ['끝나지 않는 폭식', '폭식 모드가 끝나지 않아요.'],
  kashimo: ['영원한 사춘기', '사춘기 대폭발 상태로 시작하고, 끝나도 무너지지 않아요.'],
  geto: ['뱃속 창고', '덩어리 ' + (TUNE.getoMax + 4) + '개를 품고 시작해요.'],
  jogo: ['무한 펌핑', '바벨 낙하를 쉬지 않고 연달아 쓸 수 있어요.'],
  hyungjin: ['공부 완료', '공부 ' + TUNE.studyMax + '단계로 시작해요.'],
  hochang: ['NBA 드래프트', '덩크를 쉬지 않고 연달아 쓸 수 있어요.'],
  hongchan: ['거울의 방', '거울이 깨지지 않아요. 몇 번이고 되돌려요.'],
  chaeho: ['진짜 천재', '재능이 두 배로 자주 터져요.'],
  koyun: ['다 읽히는 상대', '브레인 악셀이 매번 바로 다시 차서, 날아오는 기술을 거의 다 읽어요.'],
  jaegyu: ['처음부터 AURA +무한', '규언이 AURA +무한으로 시작해요.'],
  jaegyuJ: ['끝없는 신남', '재원이 처음부터 끝까지 신나 있어요.'],
  jahom: ['흥 폭발', '흥이 늘 가득하고, 제로투를 쉬지 않고 출 수 있어요.']
};
const mahoOpts = o => o; // (the old 익배 giant switch is gone; callers pass options through)

/* ---------- screens ---------- */
const VIEWS = { home: 'vHome', play: 'vPlay', ai: 'vAi', tour: 'vTour', dex: 'vDex', upd: 'vUpd' };
let curView = 'home';
measureInsets = () => {
  view.top = view.bottom = view.left = view.right = 0;
  if (curView === 'battle') {
    view.top = hudEl.hidden ? 0 : hudEl.getBoundingClientRect().height * 0.78;
    const res = !resultEl.hidden ? resultEl.querySelector('.rs-in').getBoundingClientRect().height + 12 : 0;
    view.bottom = Math.max(dockEl.hidden ? 0 : dockEl.getBoundingClientRect().height * 0.88, res);
    return;
  }
  const v = VIEWS[curView] && $(VIEWS[curView]);
  const hole = v && v.querySelector('.hole');
  if (!hole) return;
  const r = hole.getBoundingClientRect();
  if (r.width < 20 || r.height < 20) return;
  view.top = Math.max(0, r.top); view.left = Math.max(0, r.left);
  view.bottom = Math.max(0, view.h - r.bottom); view.right = Math.max(0, view.w - r.right);
  // the model viewer's buttons sit at the bottom of the window: keep the model above them
  const ctl = hole.querySelector('.model-ctl');
  if (ctl && ctl.childElementCount) view.bottom += ctl.getBoundingClientRect().height + 10;
};
function showScreen(name) {
  const was = curView;
  curView = name;
  for (const [k, id] of Object.entries(VIEWS)) $(id).hidden = k !== name;
  const fight = name === 'battle';
  hudEl.hidden = !fight; dockEl.hidden = !fight;
  if (!fight) { resultEl.hidden = true; skillsEl.hidden = true; }
  document.body.classList.toggle('fighting', fight);
  if (RENDER[name]) RENDER[name]();
  if (!fight) { measureInsets(); applyView(); menuScene(name, was !== name); }
  else { cam.orbit = null; requestAnimationFrame(resize); }
  const sc = VIEWS[name] && $(VIEWS[name]).querySelector('.scroll');
  if (sc && was !== name) sc.scrollTop = 0;
  if (was !== name && VIEWS[name] && !REDUCE) { // the entrance plays once, then the class comes off (a finished animation would still hold its transform's stacking)
    const v = $(VIEWS[name]); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter');
    clearTimeout(showScreen.enterT); showScreen.enterT = setTimeout(() => v.classList.remove('enter'), 1100);
  }
}
// back: the tournament returns to AI 매칭, everything else to the start
document.querySelectorAll('.view .back').forEach(b => b.addEventListener('click', () => showScreen(curView === 'tour' ? 'ai' : 'home')));
document.querySelectorAll('#vHome [data-go]').forEach(b => b.addEventListener('click', () => showScreen(b.dataset.go)));
window.addEventListener('resize', () => { if (curView !== 'battle') requestAnimationFrame(() => { measureInsets(); applyView(); refitMenu(); }); });

/* ---------- the 3D stage behind the menus ---------- */
let menuFit = null, flourishT = 3, turntable = null;
function hideCast() {
  amberLook(F.kashimo, false); if (F.sukuna) F.sukuna.setFour(false, true); // (V67: 하율 is gone from the roster) F.nanami.setMakeover(false); mirrorStand(null, false);
  setCurses(0);
  duoReset();
  for (const id of CAST) F[id].hide();
  RIKA.hide(); RIKA.busy = false; RIKA.want = undefined; clearShiki();
  clearFx(); clearDecals(); dropSimple(); letterbox(false);
  numsEl.textContent = ''; turntable = null;
}
// a camera that circles slowly, close enough that everyone fills the window
function orbitFit(bodies, o) {
  o = o || {};
  menuFit = { bodies, o };
  const look = o.look || (() => { const c = new V3(); for (const b of bodies) c.add(new V3(b.x, 0, b.z)); c.multiplyScalar(1 / Math.max(1, bodies.length)); let hm = 0; for (const b of bodies) hm = Math.max(hm, b.h || 2); c.y = hm * 0.5; return c; })();
  const az0 = o.az0 || 0, el = o.el === undefined ? 0.1 : o.el, fov = o.fov || 38;
  const dir = new V3(Math.sin(az0), 0, Math.cos(az0)), side = new V3(dir.z, 0, -dir.x);
  const pts = boxPts(bodies, side, []);
  let r = 2.2;
  const pos = new V3();
  for (; r < 40; r += 0.2) {
    pos.set(look.x + Math.sin(az0) * Math.cos(el) * r, look.y + Math.sin(el) * r, look.z + Math.cos(az0) * Math.cos(el) * r);
    if (fits(pos, look, 0.88, fov, pts)) break;
  }
  cam.orbit = { look, r: r * (o.margin || 1.08), el, fov, speed: o.speed || 0.22, swing: o.swing === undefined ? 0.32 : o.swing, az0, t: o.keepT && cam.orbit ? cam.orbit.t : 0 };
  cam.shot = null; cam.k = o.k || 3;
}
function refitMenu() { if (menuFit && curView !== 'battle') orbitFit(menuFit.bodies, Object.assign({}, menuFit.o, { keepT: true })); }
const bodyBox = f => ({ x: f.pos.x, z: f.pos.z, h: f.height || 2, w: 0.5 });
// (V82) 관리자 모드's 16 all on the home stage nearly doubled what each frame draws (about 930 draw calls and 460k triangles
// against 500 and 250k), enough to stall a phone: eight of them stand there, drawn again each time it is turned on
let rosterPick = null;
function rosterIds() {
  const R = PLAY();
  if (R.length <= 8) { rosterPick = null; return R; }
  if (!rosterPick || rosterPick.some(id => !R.includes(id))) { const pick = new Set(shuffled(R).slice(0, 8)); rosterPick = R.filter(id => pick.has(id)); }
  return rosterPick;
}
function rosterScene() {
  // two staggered rows on a tall window, one row on a wide one. (V81) 관리자 모드's 16 stand in four rows of four on a tall window,
  // seen a little from above: in two rows of eight the camera had to back out past the arena's walls to fit them
  const wide = (view.w - view.left - view.right) / Math.max(1, view.h - view.top - view.bottom) > 1.6;
  const R = rosterIds(), n = R.length, rows = wide ? 1 : Math.max(2, Math.ceil(n / 4));
  R.forEach((id, i) => {
    let at;
    if (wide) { const a = (i - (n - 1) / 2) * 0.15, R = 7.5; at = new V3(Math.sin(a) * R, 0, R - Math.cos(a) * R); }
    else { const row = i % rows, k = Math.floor(i / rows), cnt = Math.ceil((n - row) / rows); at = new V3((k - (cnt - 1) / 2) * 1.15 + (row % 2 ? 0.55 : 0), 0, 0.2 - row * 1.3); }
    standAt(id, at, -at.x * 0.12);
  });
  orbitFit(R.map(id => bodyBox(F[id])), { el: rows > 2 ? 0.3 : 0.1, swing: 0.28, speed: 0.18, fov: 36 });
}
function pairScene(a, b) {
  if (a && b) {
    standAt(a, new V3(-1.35, 0, 0), Math.PI / 2 - 0.35); standAt(b, new V3(1.35, 0, 0), -Math.PI / 2 + 0.35);
    orbitFit([bodyBox(F[a]), bodyBox(F[b])], { el: 0.1, swing: 0.4, speed: 0.2, fov: 38 });
  } else if (a || b) {
    const id = a || b; standAt(id, new V3(0, 0, 0), 0.15);
    orbitFit([bodyBox(F[id])], { el: 0.06, swing: 0.45, speed: 0.25, fov: 34 });
  } else rosterScene();
}
function teamScene(L) {
  if (!L[0].length && !L[1].length) return rosterScene();
  const pts = [];
  L.forEach((t, ti) => t.forEach((id, i) => {
    const x = (ti ? 1 : -1) * (t.length > 2 ? (i ? 2.3 : 1.7) : t.length > 1 ? 1.9 : 1.5), z = t.length > 2 ? [0, 1.5, -1.5][i] : t.length > 1 ? (i ? -1.0 : 1.0) : 0;
    standAt(id, new V3(x, 0, z), ti ? -Math.PI / 2 + 0.3 : Math.PI / 2 - 0.3); pts.push(bodyBox(F[id]));
  }));
  orbitFit(pts, { el: 0.14, swing: 0.35, speed: 0.2, fov: 40 });
}
function modelScene(id) {
  const f = standAt(id, new V3(0, 0, 0), 0);
  turntable = { f, yaw: 0.2, spin: 0.35 };
  const bodies = [bodyBox(f)];
  if (chComp === 'rika' && id === 'yuta') { RIKA.show(new V3(-0.8, 0, -0.95), 0); RIKA.hold = true; RIKA.aura = { color: [0xff5ce0, 0xb04cff, 0xffffff], rate: 18 }; bodies.push({ x: -0.8, z: -0.95, h: 4.2, w: 0.9 }); }
  if (chComp && id === 'megumi' && SHIKI_BODIES[chComp]) { // 대하율 beside him
    const b = bodyOf(SHIKI_BODIES[chComp][0]), at = new V3(1.5, 0, -1.2);
    b.show(at, -0.5); b.hold = true;
    bodies.push({ x: at.x, z: at.z, h: b.height || 2, w: 0.7 });
  }
  orbitFit(bodies, { el: 0.08, swing: 0, speed: 0, fov: 34, look: new V3(bodies.length > 1 ? 0.3 : 0, Math.max(...bodies.map(b => b.h)) * 0.5, 0) });
}
function menuScene(name, fresh) {
  ST.live = false;
  hideCast();
  setTheme(name === 'play' ? previewEnv(playEnv) : name === 'ai' ? previewEnv(ai.env) : name === 'tour' ? 'shinjuku' : name === 'dex' ? 'torii' : 'school');
  if (name === 'home') rosterScene();
  else if (name === 'play') teamScene(play.lineup());
  else if (name === 'ai') teamScene(aiTeams.lineup());
  else if (name === 'dex') dexScene();
  else if (name === 'upd') rosterScene(); // (V86) the roster stands behind the update list
  else if (name === 'tour') { const m = tour && nextMatch(); const ch = tour && tour.rounds[2][0].w; if (ch) { pairScene(ch, null); F[ch].to(P[WIN_POSE[ch]], 500); } else if (m) pairScene(m.a, m.b); else rosterScene(); }
  if (fresh) { cam.k = 30; }
}
const WIN_POSE = { gojo: 'winG', sukuna: 'winS', yuta: 'winY', nanami: 'winN', nobara: 'winB', toji: 'winT', megumi: 'winM', panda: 'winP', kashimo: 'winK', geto: 'winGe' , jogo: 'winJ',
  hyungjin: 'winHj', hochang: 'winHc', hongchan: 'winHn', chaeho: 'winC', koyun: 'winKy', jaegyu: 'auraFeel', jaegyuJ: 'coldCeleb', jahom: 'zeroTwoL' };
const SHOW_POSE = { gojo: 'swordUp', sukuna: 'bendOver', yuta: 'stompUp', nanami: 'kissBlow', nobara: 'headButt', toji: 'dash', megumi: 'summon', panda: 'beatL', kashimo: 'pinch', geto: 'vomit', jogo: 'flex',
  hyungjin: 'bookUp', hochang: 'dunkUp', hongchan: 'selfie', chaeho: 'yawn', koyun: 'jabL', jaegyu: 'juggle', jaegyuJ: 'kickR', jahom: 'singFist' };
const AURA_COL = { gojo: [0x8fe3ff, 0x4d8bff], sukuna: [0x8fa31e, 0xc8d860], yuta: [0xc49bff, 0xa66cff], nanami: [0xf5c518, 0xffe27a], nobara: [0xffb98a, 0xff7a2f], toji: [0xa4efbf, 0x35c46a], megumi: [0x19b8c4, 0x9be8ee], panda: [0xff5fa2, 0xffb3d1], kashimo: [0xff6b7a, 0xfff1b0], geto: [0xc27a32, 0xb9c46a], jogo: [0xff6a1f, 0xffc06a],
  hyungjin: [0x4f9dde, 0xb4d8f5], hochang: [0x7ac943, 0xff9d3a], hongchan: [0xe05ad8, 0xffffff], chaeho: [0x1fbf9f, 0xffe27a], koyun: [0xc2185b, 0x9b4dff], jaegyu: [0x2457d6, 0xa8c0ff], jaegyuJ: [0x2457d6, 0xa8c0ff], jahom: [0xb8742a, 0xecc890] };
// on the menus someone strikes a pose now and then
function flourish(f) {
  f.to(P[SHOW_POSE[f.id]], 380); f.expr('shout', 900);
  f.aura = { color: AURA_COL[f.id], rate: 60 };
  ring(new V3(f.pos.x, 0.05, f.pos.z), FXC(f.id), 0.3, 1.8, 700);
  setTimeout(() => { if (f.on) { f.aura = null; f.stance(500); } }, 1300);
}
function menuTick(dt) {
  if (turntable) { turntable.yaw += dt * turntable.spin; turntable.f.yaw = turntable.yaw; }
  flourishT -= dt;
  if (flourishT <= 0) {
    flourishT = rnd(2.6, 4.2);
    const on = CAST.filter(id => F[id].on && !F[id].down);
    if (on.length && !turntable) flourish(F[pick(on)]);
  }
}
