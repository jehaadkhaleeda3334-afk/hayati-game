// قبل كل نزلة: node tools/stamp.js  يزيد رقم النسخة ويحط الوقت، ويغيّر ?v= عشان المتصفح ما يخلط ملفات قديمة بجديدة
const fs = require('fs'), p = require('path'), f = n => p.join(__dirname, '..', n); let n = 0; try { n = +JSON.parse(fs.readFileSync(f('version.json'), 'utf8')).n || 0; } catch { }
const v = { n: n + 1, t: new Date().toISOString().slice(0, 16) + 'Z' }; fs.writeFileSync(f('version.json'), JSON.stringify(v) + '\n');
let h = fs.readFileSync(f('index.html'), 'utf8'), k = 0; h = h.replace(/window\.VER = \{[^}]*\}/, () => { k++; return `window.VER = { n: ${v.n}, t: '${v.t}' }`; }).replace(/<script src="([\w-]+\.js)(\?v=\d+)?">/g, (_, a) => { k++; return `<script src="${a}?v=${v.n}">`; });
if (k < 30) throw Error('index.html تغيّر شكله، ما انحط الرقم'); fs.writeFileSync(f('index.html'), h); console.log('النسخة', v.n, v.t);
