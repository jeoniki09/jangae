// open the single file straight from disk with every network request blocked
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const blocked = []; await p.route(/^https?:/, r => { blocked.push(r.request().url().slice(0, 60)); r.abort(); });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + encodeURI(require('path').resolve(process.argv[2])), { waitUntil: 'load' }); await p.waitForTimeout(4000);
  const info = await p.evaluate(async () => {
    const av = getComputedStyle(document.querySelector('.av[data-c]') || document.body).backgroundImage.slice(0, 30);
    launch([['yuta'], ['kashimo']], null, { kind: 'ai', title: 't', back: 'home', env: 'random', tags: [] });
    await new Promise(r => setTimeout(r, 400)); skipToEnd(); await new Promise(r => setTimeout(r, 200));
    return { ver: document.getElementById('homeVer').textContent, gl: GL_OK, three: THREE.REVISION, cards: document.querySelectorAll('.fighter-card').length, avatar: av, result: document.getElementById('rsTitle').textContent, hudAvatar: getComputedStyle(document.querySelector('#hud .av[data-c]')).backgroundImage.slice(0, 30), tagline: TAGLINE.yuta.slice(0, 30) };
  });
  await p.screenshot({ path: process.argv[3] });
  console.log(JSON.stringify(info), 'blocked:', JSON.stringify([...new Set(blocked)]), 'errors:', JSON.stringify(errs));
  await b.close();
})();
