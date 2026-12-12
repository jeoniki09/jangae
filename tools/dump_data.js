const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const ROOT = process.argv[2], OUT = process.argv[3], NPM = require('path').join(__dirname, '..', 'lib', 'three') + '/';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.route(/three(\.js\/r128|@0\.128\.0)/, r => { const u = r.request().url(); r.fulfill({ path: u.includes('three.min') ? NPM + 'build/three.min.js' : NPM + 'examples/js/' + u.split('/examples/js/')[1], contentType: 'text/javascript' }); });
  await p.route(/fonts\.g/, r => r.abort());
  const errs = []; p.on('pageerror', e => errs.push('PAGEERROR ' + e.message)); p.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text().slice(0, 200)));
  await p.addInitScript(() => { try { localStorage.clear(); } catch (e) {} window.__raf = []; window.__now = 1000; window.requestAnimationFrame = cb => { window.__raf.push(cb); return 1; };
    window.__step = (n, dt) => { for (let i = 0; i < n; i++) { window.__now += dt; const q = window.__raf; window.__raf = []; for (const cb of q) cb(window.__now); } }; performance.now = () => window.__now; });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => window.__step(20, 33));
  const data = await p.evaluate(() => {
    const ids = CHAR_IDS.concat(['sukuna']);
    const mvInfo = mv => Object.assign({ mv, ko: META[mv] ? (META[mv].ko || META[mv].kr) : null, card: (typeof CARD_NAME !== 'undefined' && CARD_NAME[mv]) || null, hint: (typeof MV_HINT !== 'undefined' && MV_HINT[mv]) || null }, MOVES[mv] || {});
    const fighters = {};
    for (const id of ids) {
      fighters[id] = { id, name: names[id], short: shortOf(id), fxName: FX[id] && FX[id].name, grade: GRADE_NAME[id], gradeN: GRADE_N[id], unreleased: UNRELEASED.includes(id), inRoster: CHAR_IDS.includes(id),
        char: CHAR[id], basic: BASIC[id], rct: rctName(id), domain: CHAR[id].domain, slots: (SLOTS[id] || []).map(mvInfo), slotsAlt: (SLOTS_ALT[id] || []).map(mvInfo), ai: AI[id], tagline: typeof TAGLINE !== 'undefined' ? TAGLINE[id] : null,
        gradeCap: GRADE_CAP[id] };
    }
    const allMoves = {}; for (const mv of Object.keys(MOVES)) allMoves[mv] = mvInfo(mv);
    // codex: each card's sections and entries, with the numbers the page put in
    const txt = el => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
    const entry = li => ({ name: txt(li.querySelector('.ab-head b')), meta: txt(li.querySelector('.ab-meta')), text: [...li.children].filter(c => c.tagName === 'P').map(txt).join(' '), sub: [...li.querySelectorAll(':scope > ul.sub > li')].map(txt), ur: li.classList.contains('ur') });
    const codex = {};
    for (const card of document.querySelectorAll('#chBody .fighter-card')) {
      const secs = []; let cur = null;
      for (const ch of card.children) {
        if (ch.tagName === 'H4') { cur = { h: txt(ch), items: [] }; secs.push(cur); }
        else if (ch.tagName === 'UL' && ch.classList.contains('abil')) { if (!cur) { cur = { h: '', items: [] }; secs.push(cur); } for (const li of ch.querySelectorAll(':scope > li')) cur.items.push(entry(li)); }
        else if (ch.classList && ch.classList.contains('duo-who')) { // (재규) each of the two: name, line, own passives and hand
          cur = { h: txt(ch.querySelector('.dw-h b')) + ' (' + txt(ch.querySelector('.dw-h small')) + ')', items: [] }; secs.push(cur);
          const intro = ch.querySelector(':scope > p'); if (intro) cur.items.push({ name: '(소개)', text: txt(intro) });
          for (const li of ch.querySelectorAll(':scope > ul.abil > li')) cur.items.push(entry(li));
        }
        else if (!['H3'].includes(ch.tagName)) { const t = txt(ch); if (t) (cur ? cur : (secs.pre = secs.pre || [])).items ? cur.items.push({ name: '(' + ch.tagName.toLowerCase() + (ch.className ? '.' + ch.className : '') + ')', text: t }) : null; }
      }
      codex[card.id.replace('card-', '')] = { eyebrow: txt(card.querySelector('.eyebrow')), name: txt(card.querySelector('h3')), sections: secs, raw: txt(card) };
    }
    const common = [...document.querySelectorAll('#chBody .abil li')].filter(li => !li.closest('.fighter-card') && !li.parentElement.closest('ul.sub')).map(entry);
    const out = { ids, released: CHAR_IDS.filter(i => !UNRELEASED.includes(i)), fighters, allMoves, TUNE, DIFF, SLOT_CAP, DOM_CAP, RCT_COST, BLOCK_BY_SLOT, GRADE_N, SHIKI, DOMAIN, DOMAIN_NAME, DOMAIN_COL,
      PACE, ENVS: ENVS.map(e => ({ id: e.id, name: e.name, sub: e.sub })), LITE_ENV, SP_AURA, SP_AURA_RATE, AURA_COL, FEATS: FEATS.map(f => ({ id: f.id, name: f.name || f.t || f.title, d: f.d || f.desc || f.how })),
      ADMIN_CODE, UPDATES_N: UPDATES.length, homeVer: document.getElementById('homeVer').textContent, codex, common };
    return JSON.parse(JSON.stringify(out));
  });
  require('fs').writeFileSync(OUT, JSON.stringify(data, null, 1));
  console.log('ok', Object.keys(data.codex).length, 'cards', data.common.length, 'common', 'errors:', errs.slice(0, 5).join(' | ') || 'none');
  await b.close(); srv.close();
});
