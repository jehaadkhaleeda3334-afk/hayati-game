// يفتح اللعبة بمتصفح ويصوّر: node tools/play.mjs خطوات.txt مجلد_الصور [عرض طول] [touch]
// الخطوات سطر سطر: @js:كود  @go:زر  @shot:اسم  @wait:مللي  @click:زر. ويحتاج THREE_JS وFFLATE_JS (من npm pack three@0.160.0 وfflate)
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execSync } from 'child_process';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here), T = fs.readFileSync(here + '/T.js', 'utf8'), [, , file, out, w = 844, h = 390, touch] = process.argv;
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const sv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'content-length': b.length }); r.end(b); }); }).listen(0, '127.0.0.1');
await new Promise(q => sv.on('listening', q)); const P = sv.address().port;
const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const cx = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!touch, isMobile: !!touch, ...(touch ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' } : {}) }), pg = await cx.newPage();
pg.on('console', m => { if (/error|warning/.test(m.type()) && !/GPU stall|Failed to load|deprec/.test(m.text())) console.log('LOG', m.text().slice(0, 400)); }); pg.on('pageerror', e => console.log('ERR', (e.stack || e + '').slice(0, 600)));
await pg.route('**/*', r => { const u = r.request().url(); if (u.includes('fflate')) return r.fulfill({ body: fs.readFileSync(process.env.FFLATE_JS), contentType: 'text/javascript' }); if (u.includes('npm/three')) return r.fulfill({ body: fs.readFileSync(process.env.THREE_JS), contentType: 'text/javascript' }); return u.includes('127.0.0.1') ? r.continue() : r.abort(); });
await pg.goto(`http://127.0.0.1:${P}/index.html`); await pg.waitForFunction('window.__g', null, { timeout: 180000 });
const steps = async file => { for (const l of fs.readFileSync(file, 'utf8').split(/\n?^@/m).slice(1)) { const i = l.indexOf(':'), k = l.slice(0, i), v = l.slice(i + 1).trim();
  try { if (k === 'shot') await pg.screenshot({ path: path.join(out, v + '.png'), timeout: 180000 }); else if (k === 'wait') await pg.waitForTimeout(+v); else if (k === 'click') await pg.evaluate(v => document.getElementById(v).click(), v);
    else if (k === 'go') await pg.evaluate(`document.getElementById('${v}').click();${T};1`); else { const r = await pg.evaluate(`(async()=>{${v}})()`); if (r !== undefined) console.log(JSON.stringify(r)); } } catch (e) { console.log('FAIL', k, v.slice(0, 80), (e.message || '').slice(0, 500)); } } };
// بدل الملف مجلد؟ يبقى المتصفح مفتوح وينفذ كل ملف go.txt ينحط فيه، ويكتب done لما يخلص (أسرع للتجربة المتكررة)
if (fs.statSync(file).isDirectory()) { const g = file + '/go.txt'; console.log('READY'); for (;;) { if (fs.existsSync(g)) { const x = file + '/run.txt'; fs.renameSync(g, x); if (fs.readFileSync(x, 'utf8').startsWith('quit')) break; await steps(x); fs.writeFileSync(file + '/done', ''); console.log('DONE'); } await new Promise(q => setTimeout(q, 100)); } } else await steps(file);
await b.close(); sv.close();
