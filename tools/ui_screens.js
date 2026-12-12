// node ui80.js <site> <out> [WxH] : click through every screen and button; report page errors, stuck states and layout overflow
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const [ROOT, OUT, VPs] = process.argv.slice(2), NPM = require('path').join(__dirname, '..', 'lib', 'three') + '/';
const VP = (VPs || '390x844').split('x').map(Number); fs.mkdirSync(OUT, { recursive: true });
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: VP[0], height: VP[1] }, hasTouch: true });
  await p.route(/three(\.js\/r128|@0\.128\.0)/, r => { const u = r.request().url(); r.fulfill({ path: u.includes('three.min') ? NPM + 'build/three.min.js' : NPM + 'examples/js/' + u.split('/examples/js/')[1], contentType: 'text/javascript' }); });
  await p.route(/fonts\.g/, r => r.abort());
  p.on('dialog', d => d.accept());
  const errs = []; let step = 'load';
  p.on('pageerror', e => errs.push('[' + step + '] ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push('[' + step + '] ' + m.text().slice(0, 300)));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' }); await p.waitForTimeout(1500);
  await p.evaluate(() => { renderer.render = () => {}; });
  const W = ms => p.waitForTimeout(ms);
  const vis = sel => p.evaluate(s => { const e = document.querySelector(s); return !!e && !e.hidden && e.offsetParent !== null && !e.disabled; }, sel);
  const click = async (sel, label) => { step = label || sel; if (!(await vis(sel))) { console.log('  (not visible) ' + sel); return false; } await p.click(sel, { timeout: 4000 }).catch(e => console.log('  click fail ' + sel + ' ' + e.message.split('\n')[0])); await W(250); return true; };
  const shot = n => p.screenshot({ path: OUT + '/' + n + '.png' });
  const overflow = async label => { const o = await p.evaluate(() => { const out = []; const vw = innerWidth; for (const e of document.querySelectorAll('button, .card, .plate, .sk, h1, h2, h3, p, .chip, .num')) { if (e.offsetParent === null) continue; const r = e.getBoundingClientRect(); if (r.width && (r.right > vw + 1 || r.left < -1)) out.push((e.id || e.className || e.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } return [document.documentElement.scrollWidth > vw + 1 ? 'PAGE SCROLLS ' + document.documentElement.scrollWidth : null].concat(out.slice(0, 6)).filter(Boolean); }); if (o.length) console.log('  overflow @' + label, JSON.stringify(o)); };
  const view = () => p.evaluate(() => curView);
  const home = async () => { for (let i = 0; i < 4 && (await view()) !== 'home'; i++) { await p.evaluate(() => { const d = document.querySelector('.view:not([hidden]) .back'); if (d) d.click(); }); await W(500); } };
  // a fight: pick talismans until the result or a cap, then the result screen
  async function fight(label, manual, skipAfter) {
    step = label; await p.evaluate(() => { clock.speed = 4; });
    let last = -1, same = 0;
    for (let i = 0; i < 900; i++) {
      await W(120);
      const st = await p.evaluate(() => {
        const res = !document.getElementById('result').hidden; let clicked = null;
        if (typeof skillsEl !== 'undefined' && !skillsEl.classList.contains('wait') && !skillsEl.classList.contains('picked')) {
          const bs = [...document.querySelectorAll('#skRow button.pk:not([disabled]), #skUt button:not([disabled])')].filter(x => x._o && x.offsetParent !== null);
          if (bs.length) { const pb = bs[Math.floor(Math.random() * bs.length)]; clicked = pb._o.mv; pb.click(); }
        }
        return { res, at: (battle && battle.at) || 0, view: curView, clicked };
      });
      if (st.res) return 'result';
      if (st.view !== 'battle') return 'left:' + st.view;
      if (skipAfter && i === skipAfter) { await click('#bSkip', label + ' skip'); }
      if (st.at === last && !st.clicked) { if (++same > 120) return 'STUCK at ' + st.at; } else { same = 0; last = st.at; }
    }
    return 'cap';
  }
  // ---- home
  console.log('home', await p.evaluate(() => $('homeSub').textContent + ' / ' + $('homeVer').textContent));
  await overflow('home'); await shot('home');
  await click('#sndHome'); await click('#sndHome');
  await click('#liteHome', 'lite on'); await W(400); await click('#liteHome', 'lite off'); await W(400);
  await click('#admHome'); await click('#admCancel'); await click('#admHome'); await p.keyboard.press('Escape'); await W(200);
  console.log('adm sheet hidden after esc', await p.evaluate(() => $('adm').hidden));
  // ---- dex
  await click('[data-go="dex"]', 'dex'); await W(800); await overflow('dex');
  const tabs = await p.evaluate(() => [...$('chTabs').children].map(b => b.textContent.trim()));
  console.log('dex tabs', tabs.join(','));
  for (const t of tabs) {
    step = 'dex ' + t; await p.evaluate(t => [...$('chTabs').children].find(x => x.textContent.trim() === t).click(), t); await W(300);
    for (const k of await p.evaluate(() => [...document.querySelectorAll('#mCtl button')].map((b, i) => i))) { await p.evaluate(i => document.querySelectorAll('#mCtl button')[i].click(), k); await W(150); }
  }
  for (const s of await p.evaluate(() => [...document.querySelectorAll('#vDex .tabs [role=tab]')].map(b => b.textContent.trim()))) {
    step = 'dex seg ' + s; await p.evaluate(s => [...document.querySelectorAll('#vDex .tabs [role=tab]')].find(b => b.textContent.trim() === s).click(), s); await W(500); await overflow('dex ' + s); await shot('dex_' + s);
  }
  // 승률 tab: compare and watch
  await p.evaluate(() => [...document.querySelectorAll('#vDex .tabs [role=tab]')][1].click()); await W(400);
  await p.evaluate(() => { const a = $('cmpA'), bb = $('cmpB'); if (a && a.options && a.options.length > 2) { a.selectedIndex = 1; a.dispatchEvent(new Event('change')); } if (bb && bb.options && bb.options.length > 3) { bb.selectedIndex = 3; bb.dispatchEvent(new Event('change')); } });
  if (await click('#cmpSim', 'cmpSim')) { for (let i = 0; i < 120 && !(await p.evaluate(() => /\d+판/.test($('simTitle').textContent) && !$('simAgain').disabled)); i++) await W(250); await shot('sim_cmp'); await overflow('sim'); await click('#simClose'); }
  if (await click('#cmpGo', 'cmpGo')) { await W(1500); console.log('cmpGo fight', await fight('cmpGo watch', false, 8)); await shot('result_watch'); await overflow('result'); await click('#bBack', 'result back'); await W(800); console.log('  back to', await view()); }
  await p.evaluate(() => { const d = document.querySelector('#vDex .back'); if (d && d.offsetParent) d.click(); }); await W(600);
  // ---- play
  await click('[data-go="play"]', 'play'); await W(700); await overflow('play');
  await click('#pRandom'); await click('#pRandom');
  for (const v of ['easy', 'hard', 'normal']) await click('#pDiff [data-v="' + v + '"]');
  await p.evaluate(() => { const e = document.querySelectorAll('#pEnv button'); if (e[2]) e[2].click(); });
  console.log('play lineup', await p.evaluate(() => JSON.stringify(play.lineup())));
  await click('#pGo', 'pGo'); await W(1500);
  await click('#bSpeed'); await click('#bSpeed'); await click('#bSpeed'); await click('#bPause'); await W(400); await click('#bPause');
  await shot('battle'); await overflow('battle');
  console.log('play fight', await fight('play fight', true, 0)); await shot('result_play'); await overflow('result play');
  await click('#bSave', 'save scene'); await W(400);
  if (await click('#bSim', 'result sim')) { for (let i = 0; i < 120 && !(await p.evaluate(() => !$('simAgain').disabled)); i++) await W(250); await click('#simAgain'); for (let i = 0; i < 120 && !(await p.evaluate(() => !$('simAgain').disabled)); i++) await W(250); await click('#simClose'); }
  await click('#bAgain', 'again'); await W(1500); console.log('again fight', await fight('again fight', true, 6));
  await click('#bBack', 'back'); await W(800); console.log('  view', await view());
  // exit mid-fight
  if ((await view()) !== 'play') await p.evaluate(() => { const d = document.querySelector('[data-go="play"]'); if (d && d.offsetParent) d.click(); });
  await W(500); await click('#pGo', 'pGo 2'); await W(2500); await click('#bMenu', 'exit mid'); await W(1000); console.log('  after exit', await view());
  // ---- ai
  await p.evaluate(() => { const d = document.querySelector('#vPlay .back'); if (d && d.offsetParent) d.click(); }); await W(500);
  await click('[data-go="ai"]', 'ai'); await W(700); await overflow('ai'); await shot('ai');
  for (const s of await p.evaluate(() => [...document.querySelectorAll('#aSize button')].map(b => b.dataset.v))) { await click('#aSize [data-v="' + s + '"]', 'size ' + s); }
  await p.evaluate(() => { const m = $('aMore'); if (m && m.tagName === 'DETAILS') m.open = true; else if (m) m.click(); }); await W(300);
  for (const sel of ['#aMuts button', '#aFirst button', '#aAwake button', '#aRules button']) { const n = await p.evaluate(s => document.querySelectorAll(s).length, sel); for (let i = 0; i < n; i++) { step = sel + i; await p.evaluate(([s, i]) => document.querySelectorAll(s)[i].click(), [sel, i]); await W(80); } }
  await shot('ai_more'); await overflow('ai more');
  for (const sel of ['#aMuts button', '#aAwake button']) { const n = await p.evaluate(s => document.querySelectorAll(s).length, sel); for (let i = 0; i < n; i++) await p.evaluate(([s, i]) => document.querySelectorAll(s)[i].click(), [sel, i]); }
  await click('#aSize [data-v="1:1"]');
  if (await click('#aSim', 'ai sim')) { for (let i = 0; i < 160 && !(await p.evaluate(() => !$('simAgain').disabled)); i++) await W(250); await shot('sim_ai'); if (await click('#simFight', 'simFight')) { await W(1500); console.log('simFight', await fight('simFight', false, 5)); await click('#bBack'); await W(800); } else await click('#simClose'); }
  if ((await view()) !== 'ai') { await p.evaluate(() => { const d = document.querySelector('[data-go="ai"]'); if (d && d.offsetParent) d.click(); }); await W(500); }
  await click('#aGo', 'aGo'); await W(1500); console.log('ai fight', await fight('ai watch', false, 10));
  if (await click('#bTour', 'to tour')) { await W(800); } else { await click('#bBack'); await W(600); await click('#aTour', 'aTour'); await W(800); }
  console.log('  tour view', await view()); await overflow('tour'); await shot('tour');
  await click('#tFast', 'tour fast'); await W(1500); await shot('tour_fast');
  await click('#tNew', 'tour new'); await W(500);
  if (await click('#tWatch', 'tour watch')) { await W(1500); console.log('tour fight', await fight('tour watch', false, 6)); await click('#bBack'); await W(800); console.log('  after tour fight', await view()); }
  // ---- records, then lite mode battle
  await home();
  await click('#liteHome', 'lite on 2'); await W(500);
  await click('[data-go="play"]'); await W(500); await click('#pGo', 'lite fight'); await W(1500); console.log('lite fight', await fight('lite fight', true, 0));
  await click('#bBack'); await W(600);
  await home(); await click('#liteHome', 'lite off 2');
  await click('[data-go="dex"]'); await W(500); await p.evaluate(() => [...document.querySelectorAll('#vDex .tabs [role=tab]')][2].click()); await W(400); await click('#recClear', 'rec clear'); await W(400); await shot('records');
  console.log('ERRORS', errs.length ? '\n' + errs.slice(0, 25).join('\n') : 'none');
  await b.close(); srv.close();
});
