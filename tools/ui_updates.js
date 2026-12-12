// node upd2.js <site> <outDir> : the redesigned 업데이트 screen; errors, overflow, months, dates, filter, back
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const [ROOT, OUT] = process.argv.slice(2), NPM = require('path').join(__dirname, '..', 'lib', 'three') + '/';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  if (OUT) require('fs').mkdirSync(OUT, { recursive: true }); // (handoff copy) the output folder is made if missing
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [w, h] of [[360, 640], [390, 844], [844, 390], [1280, 800]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w === 390 ? 2 : 1 });
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_FAILED|404/.test(m.text())) errs.push('CON ' + m.text()); });
    await p.route(/three(\.js\/r128|@0\.128\.0)/, r => { const u = r.request().url(); r.fulfill({ path: u.includes('three.min') ? NPM + 'build/three.min.js' : NPM + 'examples/js/' + u.split('/examples/js/')[1], contentType: 'text/javascript' }); });
    await p.route(/fonts\.g/, r => r.abort());
    await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' }); await p.waitForTimeout(2000);
    await p.click('[data-go="upd"]'); await p.waitForTimeout(1300);
    const st = await p.evaluate(() => { const sc = document.querySelector('#vUpd .scroll'); const over = [...document.querySelectorAll('#vUpd .upd, #vUpd .upd-h, #vUpd .upd-meta, #vUpd .upd-stat')].filter(e => e.scrollWidth > e.clientWidth + 1).length;
      return { months: [...$('uList').children].map(m => m.querySelector('.upd-mh').textContent), cards: $('uList').querySelectorAll('.upd').length, first: $('uList').querySelector('.upd').innerText.split('\n').slice(0, 4).join(' | '), stats: $('uStats').innerText.replace(/\n/g, ' '), hOver: sc.scrollWidth - sc.clientWidth, docOver: document.documentElement.scrollWidth - innerWidth, innerOver: over, sub: $('updSub').textContent }; });
    await p.screenshot({ path: OUT + '/u2_' + w + 'x' + h + '.png' });
    if (w === 390) { await p.evaluate(() => document.querySelector('#vUpd .scroll').scrollTop = 900); await p.waitForTimeout(150); await p.screenshot({ path: OUT + '/u2_mid_390.png' }); await p.evaluate(() => document.querySelector('#vUpd .scroll').scrollTop = 0); }
    await p.click('#uKeys button[data-k="qol"]'); await p.waitForTimeout(500);
    const f1 = await p.evaluate(() => ({ shown: [...$('uList').querySelectorAll('.upd')].filter(li => !li.hidden).map(li => li.querySelector('.upd-v').textContent).join(' '), months: [...$('uList').children].map(m => (m.hidden ? 'H:' : '') + m.querySelector('.upd-mh').textContent).join(' / '), desc: $('uDesc').textContent }));
    if (w === 390) await p.screenshot({ path: OUT + '/u2_qol_390.png' });
    await p.click('#uKeys button[data-k="qol"]'); await p.waitForTimeout(200);
    const g1 = await p.evaluate(() => [...$("uList").querySelectorAll(".upd:not([hidden]) .upd-g:not([hidden])")].map(g => g.dataset.k).join(""));
    const f2 = await p.evaluate(() => [...$('uList').querySelectorAll('.upd')].filter(li => !li.hidden).length);
    await p.click('#vUpd .back'); await p.waitForTimeout(700);
    console.log(w + 'x' + h, JSON.stringify({ st, f1, g1, f2, back: await p.evaluate(() => curView) }), 'errors', errs.length ? errs : 'none');
    await p.close();
  }
  await b.close(); srv.close();
});
