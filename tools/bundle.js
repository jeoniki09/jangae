// node bundle.js <siteDir> <out.html> — one self-contained HTML: styles, every script, three.js r128 (npm copy) and the portraits inlined
// (stands in for tools/build.js while the repository is out of reach). Fonts stay a link: offline they fall back to the system fonts.
const fs = require('fs'), path = require('path');
const SITE = process.argv[2], OUT = process.argv[3], NPM = require('path').join(__dirname, '..', 'lib', 'three') + '/';
let html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
const js = s => s.replace(/<\/script/gi, '<\\/script');
// styles
html = html.replace('<link rel="stylesheet" href="css/style.css">', () => '<style>\n' + fs.readFileSync(path.join(SITE, 'css/style.css'), 'utf8') + '\n</style>');
// three.js and its addons
html = html.replace(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/r128\/three\.min\.js"><\/script>/, () => '<script>\n' + js(fs.readFileSync(NPM + 'build/three.min.js', 'utf8')) + '\n</script>');
html = html.replace(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.128\.0\/examples\/js\/([^"]+)"><\/script>/g, (_, f) => '<script>\n' + js(fs.readFileSync(NPM + 'examples/js/' + f, 'utf8')) + '\n</script>');
// the portraits as data URIs (main.js reads them from __IMG instead of img/<id>.jpg)
const img = {};
for (const f of fs.readdirSync(path.join(SITE, 'img'))) if (f.endsWith('.jpg')) img[f.slice(0, -4)] = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(SITE, 'img', f)).toString('base64');
// the game's own scripts
let n = 0;
html = html.replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => {
  let s = fs.readFileSync(path.join(SITE, f), 'utf8');
  if (f === 'js/app/main.js') {
    const a = "IMG[id] = 'img/' + id + '.jpg';";
    if (!s.includes(a)) throw new Error('main.js image line moved');
    s = s.replace(a, "IMG[id] = __IMG[id] || 'img/' + id + '.jpg';");
    s = 'const __IMG = ' + JSON.stringify(img) + ';\n' + s;
  }
  n++;
  return '<script>\n' + js(s) + '\n</script>';
});
if (/<script src=/.test(html) || /href="css\//.test(html)) throw new Error('something was left as a link');
const doc = '<!doctype html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>\n' + html + '\n</body></html>\n';
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, doc);
console.log(Math.round(doc.length / 1024) + ' KB -> ' + OUT + ' (' + n + ' scripts, ' + Object.keys(img).length + ' portraits)');
