const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const ROOT = process.argv[2], OUT = process.argv[4], NPM = require('path').join(__dirname, '..', 'lib', 'three') + '/';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  if (OUT) require('fs').mkdirSync(OUT, { recursive: true }); // (handoff copy) the output folder is made if missing
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: +process.argv[3] ? { width: 1280, height: 720 } : { width: 390, height: 844 } });
  await p.route(/three(\.js\/r128|@0\.128\.0)/, r => { const u = r.request().url(); r.fulfill({ path: u.includes('three.min') ? NPM + 'build/three.min.js' : NPM + 'examples/js/' + u.split('/examples/js/')[1], contentType: 'text/javascript' }); });
  await p.route(/fonts\.g/, r => r.abort());
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text().slice(0, 200)));
  await p.addInitScript(() => { try { localStorage.clear(); } catch (e) {} window.__raf = []; window.__now = 1000; window.requestAnimationFrame = cb => { window.__raf.push(cb); return 1; };
    window.__step = (n, dt) => { for (let i = 0; i < n; i++) { window.__now += dt; const q = window.__raf; window.__raf = []; for (const cb of q) cb(window.__now); } }; performance.now = () => window.__now; });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__step(20, 33));
  await p.evaluate(() => { clock.speed = 4; launch([['gojo'], ['yuta']], null, { kind: 'play', title: '대전', back: 'home', env: 'random', manual: true, tags: [], seed: 1 }); });
  const t0 = Date.now(); let shotReply = false, shotBar = 0, shotUp = false, done = false;
  for (let f = 0; f < 6000 && !done && Date.now() - t0 < 420000; f++) {
    await p.evaluate(() => window.__step(2, 33));
    const st = await p.evaluate(() => { const q = battle && battle.res && battle.res.pending; const up = !!pickResolve && !skillsEl.classList.contains('wait') && !skillsEl.classList.contains('picked');
      return { up, reply: !!(q && q.reply), opts: q ? q.opts.map(o => o.mv + (o.on ? '' : '-')) : [], bar: !$('clashBar').hidden, done: battle && battle.done, who: $('skWho').textContent, sub: $('skSub').textContent, barTx: $('clashBar').innerText.replace(/\n/g, ' / '), p: $('clashBar').style.getPropertyValue('--p') }; });
    if (st.done) { done = true; break; }
    if (st.bar && shotBar < 3 && f % 40 === 0) { shotBar++; console.log('bar', f, st.barTx, st.p); await p.screenshot({ path: OUT + '/bar' + shotBar + '.png' }); }
    if (!st.up) continue;
    await p.evaluate(() => window.__step(12, 33));
    if (st.reply && !shotReply) { shotReply = true; console.log('REPLY', st.who, '|', st.sub, st.opts); await p.screenshot({ path: OUT + '/reply.png' });
      console.log('cards', await p.evaluate(() => [...skillsEl.querySelectorAll('.pk')].map(b => b.innerText.replace(/\n/g, ' ')).join(' || '))); }
    const pick = await p.evaluate(() => { const q = battle.res.pending; let o;
      if (q.reply) o = q.opts.find(o => o.mv === 'domain' && o.on) || q.opts.find(o => o.on);
      else o = q.opts.find(o => o.mv === 'clashUp' && o.on) || q.opts.find(o => o.on && o.mv !== 'domain');
      return o.mv; });
    if (pick === 'clashUp' && !shotUp) { shotUp = true; console.log('clashUp card', await p.evaluate(() => [...skillsEl.querySelectorAll('.pk')].map(b => b.innerText.replace(/\n/g, ' ')).join(' || '))); await p.screenshot({ path: OUT + '/up.png' }); }
    await p.evaluate(mv => { const b = [...skillsEl.querySelectorAll('.pk')].find(x => x._o && x._o.mv === mv); if (b) b.click(); else choose(battle.res.pending.opts.find(o => o.mv === mv), battle.res.pending); }, pick);
  }
  console.log('done', done, Math.round((Date.now() - t0) / 1000) + 's', 'clashEv', await p.evaluate(() => battle.ev.filter(e => /clash/.test(e.t)).map(e => e.t + (e.why ? ':' + e.why : '') + (e.up ? ':up' : '')).join(',')));
  console.log('errors:', errs.slice(0, 5).join(' | ') || 'none');
  await b.close(); srv.close();
});
