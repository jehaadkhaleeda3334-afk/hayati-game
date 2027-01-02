// متصفح يبقى مفتوح للتجربة: node tools/drive.js <مجلد فيه three-0.160.0 و fflate-* و fontsource-*> <مجلد الصور> [عرض طول]
// بعدها: curl -s localhost:9001/eval --data-binary 'كود' | curl localhost:9001/shot/اسم | curl localhost:9001/reload | curl localhost:9001/size/844/390 | /key/KeyE زر حقيقي | /click/س/ص ضغطة ماوس
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [dep, out, w = 844, h = 390] = process.argv.slice(2), root = path.join(__dirname, '..'), D = fs.readdirSync(dep).filter(f => !f.endsWith('.tgz')), pk = n => path.join(dep, D.find(f => f.startsWith(n)), 'package');
const CP = +(process.env.P || 9001), WP = CP + 1000;
const MT = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', css: 'text/css' };
http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MT[f.split('.').pop()] || 'application/octet-stream', 'content-length': b.length, 'cache-control': 'no-store' }); r.end(b); }); }).listen(WP);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), cx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !process.env.PC, isMobile: !process.env.PC, deviceScaleFactor: +(process.env.DSF || 1) });
  let log = [], pg; const T = fs.readFileSync(path.join(__dirname, 'T.js'), 'utf8');
  const face = (n, k, wt) => `@font-face{font-family:"${n}";font-weight:${wt};src:url(http://127.0.0.1:${WP}/__f/${k}.woff2)}`, F = { l4: ['fontsource-lal', 'lalezar-arabic-400-normal.woff2'], p5: ['fontsource-ibm', 'ibm-plex-sans-arabic-arabic-500-normal.woff2'], p7: ['fontsource-ibm', 'ibm-plex-sans-arabic-arabic-700-normal.woff2'] };
  const open = async () => { pg = await cx.newPage(); if (process.env.SEED) await pg.addInitScript(k => { let a = k >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, +process.env.SEED); pg.on('console', m => { if (/error|warning/.test(m.type()) && !/GPU stall|Failed to load|deprec/.test(m.text())) log.push(m.type() + ' ' + m.text().slice(0, 600)); }); pg.on('pageerror', e => log.push('ERR ' + e.stack.slice(0, 600)));
    await pg.route('**/*', async r => { const u = r.request().url(); if (u.includes('fflate')) return r.fulfill({ path: pk('fflate') + '/umd/index.js', contentType: MT.js }); if (u.includes('three')) return r.fulfill({ path: pk('three') + '/build/three.min.js', contentType: MT.js }); if (u.includes('fonts.googleapis')) return r.fulfill({ body: face('Lalezar', 'l4', 400) + face('IBM Plex Sans Arabic', 'p5', 500) + face('IBM Plex Sans Arabic', 'p7', 700), contentType: MT.css }); const m = u.match(/__f\/(\w+)/); if (m) return r.fulfill({ path: pk(F[m[1]][0]) + '/files/' + F[m[1]][1], contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' } }); u.includes('127.0.0.1') ? r.continue() : r.abort(); });
    await pg.goto(`http://127.0.0.1:${WP}/index.html`); await pg.waitForFunction('window.__g', null, { timeout: 400000 }); };
  const go = open(); const fl = s => { const l = log; log = []; return s + (l.length ? '\n-- ' + l.join('\n-- ') : '') + '\n'; };
  http.createServer((q, r) => { let d = ''; q.on('data', c => d += c); q.on('end', async () => { try { const p = q.url.split('/'); await go.catch(e => log.push(e.message));
    if (p[1] === 'shot') { const f = path.join(out, p[2] + '.png'); await pg.screenshot({ path: f, timeout: 300000 }); r.end(fl(f)); }
    else if (p[1] === 'reload') { await pg.close(); const t = Date.now(); await open(); r.end(fl('ok ' + (Date.now() - t) / 1000)); }
    else if (p[1] === 'size') { await pg.setViewportSize({ width: +p[2], height: +p[3] }); r.end(fl('ok')); }
    else if (p[1] === 'key') { await pg.keyboard.press(p[2], { delay: 40 }); r.end(fl('ok')); }
    else if (p[1] === 'click') { await pg.mouse.click(+p[2], +p[3], { delay: 30 }); r.end(fl('ok')); }
    else if (p[1] === 'go') { await pg.evaluate(`document.getElementById('${p[2]}').click();${T};1`); r.end(fl('ok')); }
    else { const v = await pg.evaluate('(async()=>{' + d + '})()'); if (typeof v === 'string' && v.startsWith('data:image')) { const f = path.join(out, (p[2] || 'view') + '.jpg'); fs.writeFileSync(f, Buffer.from(v.split(',')[1], 'base64')); r.end(fl(f)); } else r.end(fl(JSON.stringify(v) ?? 'undefined')); }
  } catch (e) { r.end(fl('FAIL ' + e.message.slice(0, 800))); } }); }).listen(CP);
})();
