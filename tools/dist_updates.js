const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.route(/^https?:/, r => r.abort()); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + encodeURI(require('path').resolve(process.argv[2])), { waitUntil: 'load' }); await p.waitForTimeout(3000);
  await p.click('[data-go="upd"]'); await p.waitForTimeout(800);
  console.log(JSON.stringify(await p.evaluate(() => ({ view: curView, cards: $("uList").querySelectorAll(".upd").length, months: $("uList").children.length, dates: $("uList").querySelectorAll("time").length, stats: $("uStats").innerText.replace(/\n/g, " "), vs: [...$("uList").querySelectorAll(".upd-v")].map(x => x.textContent).join(" "), sub: $('updSub').textContent, ver: $("homeVer").textContent, fixChip: $("uKeys").querySelector("[data-k=fix]").textContent, hot: document.body.textContent.includes("핫픽스") }))), 'errors', errs.length ? errs : 'none');
  await b.close();
})();
