// فحص السواقة بالأرقام مقابل الواقع: node tools/bot/physics.js <مجلد three-0.160.0/package> [--json ملف]
// أي رقم برا المدى = خطأ. الأرقام الحقيقية من مواصفات المصانع وتجارب المجلات لنفس الفئة، والمدى يسمح بفرق معقول
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), THREE = global.THREE = require(path.resolve(process.argv[2], 'build/three.cjs'));
const src = fs.readFileSync(R + '/car.js', 'utf8'), drv = fs.readFileSync(R + '/drive.js', 'utf8'), i0 = src.indexOf('const CARS'), body = src.slice(src.indexOf('class Body {'));
let SURF = 0, SL = 0; const H = x => -x * Math.tan(SL / 57.3), W = { surface: () => SURF, height: H, normal: (x, y, n) => n.set(Math.tan(SL / 57.3), 0, 1).normalize(), near: () => [], bound: p => [p.x, p.y] };
const { CARS, Body, Drive, TRK } = new Function('THREE', 'const clamp=(v,a,b)=>v<a?a:v>b?b:v;const TRK=new Map(),rough=()=>0;\n' + src.slice(i0, src.indexOf('\n];', i0)) + '\n];\n' + src.match(/^const GRP = .*;$/m)[0] + '\n' + src.match(/^const BAR = .*;$/m)[0] + '\n' + src.match(/^const SUS = .*;$/m)[0] + '\n' + body.slice(0, body.indexOf('\n}\n') + 3) + '\n' + drv + '\nreturn {CARS,Body,Drive,TRK};')(THREE);
const DT = 1 / 180, G = 9.81, V3 = (x, y, z) => new THREE.Vector3(x, y, z), fw = b => V3(0, 1, 0).applyQuaternion(b.q), rt = b => V3(1, 0, 0).applyQuaternion(b.q);
const drift = b => { const f = fw(b); return b.v.length() < 2.5 ? 0 : Math.abs(Math.atan2(f.x * b.v.y - f.y * b.v.x, f.x * b.v.x + f.y * b.v.y)) * 57.3; };
const tilt = b => { const n = W.normal(0, 0, V3(0, 0, 0)); return Math.acos(Math.min(1, V3(0, 0, 1).applyQuaternion(b.q).dot(n))) * 57.3; };
function mk(i, v, s = 0, psi = 35) { SURF = s; TRK.clear(); const b = new Body({ ...CARS[i] }); b.psi = psi; if (s === 2 && CARS[i].x4) b.dr = 1; b.p.set(0, 0, .72); b.lastPen.fill(0); for (let k = 0; k < 270; k++) { b.v.x = b.v.y = 0; b.step(DT, W); } b.v.set(0, v, 0); for (const k in b.omega) b.omega[k] = v / CARS[i].R; return b; }
const M = {
  acc(i) { const b = mk(i, 0); let t = 0; while (b.v.length() * 3.6 < 100 && t < 40) { Drive.gas(b, 1, DT); b.step(DT, W); t += DT; } return t; },
  top(i) { const b = mk(i, 30); for (let t = 0; t < 90; t += DT) { Drive.gas(b, 1, DT); b.step(DT, W); } return b.v.length() * 3.6; },
  stop(i) { const b = mk(i, 100 / 3.6); let t = 0; while (b.v.length() > .3 && t < 9) { Drive.brake(b, 1, DT); b.norev = 1; b.step(DT, W); t += DT; } return b.p.y; },
  lat(i) { const b = mk(i, 70 / 3.6); let m = 0, a = 0, x = b.v.x, y = b.v.y; for (let t = 0; t < 14; t += DT) { b.steer = Math.min(.5, t * .03); b.thr = Math.max(0, Math.min(1, .15 + (70 / 3.6 - b.v.length()) * .5)); b.step(DT, W); const l = b.v.length(); a += (((b.v.x - x) * b.v.y - (b.v.y - y) * b.v.x) / DT / G / l - a) * DT * 3; x = b.v.x; y = b.v.y; if (t > 1) m = Math.max(m, Math.abs(a)); } return m; },
  // الميلان لكل g: درجات ميل البودي بلفة ثابتة ~٠٫٤ g
  roll(i) { const b = mk(i, 60 / 3.6), L = CARS[i].wb[0] - CARS[i].wb[1], v = 60 / 3.6; b.steer = Math.atan(L * .4 * G / v / v) * 1.45; let q = 0, a = 0; for (let t = 0; t < 5; t += DT) { b.thr = Math.max(0, Math.min(1, .15 + (v - b.v.length()) * .5)); b.step(DT, W); if (t > 3) { q += Math.abs(Math.asin(rt(b).z)) * 57.3; a += Math.abs(b.w.z) * b.v.length() / G; } } return q / a; },
  dive(i) { const b = mk(i, 90 / 3.6); let m = 0, f0 = Math.asin(fw(b).z); for (let t = 0; t < 1.5; t += DT) { Drive.brake(b, 1, DT); b.norev = 1; b.step(DT, W); m = Math.max(m, (f0 - Math.asin(fw(b).z)) * 57.3); } return m; },
  flick(i) { const b = mk(i, 90 / 3.6); let m = 0; for (let t = 0; t < 4; t += DT) { Drive.steer(b, t < .2 ? 0 : t < 1.2 ? 1 : t < 2.2 ? -1 : 0, DT); b.thr = .3; b.step(DT, W); m = Math.max(m, drift(b)); } return m; },
  sacc(i) { const b = mk(i, 0, 2, 15); let t = 0; while (b.v.length() * 3.6 < 50 && t < 30) { Drive.gas(b, 1, DT); b.step(DT, W); t += DT; } return t; },
  slat(i) { const b = mk(i, 60 / 3.6, 2, 15); let m = 0, a = 0, x = b.v.x, y = b.v.y; for (let t = 0; t < 5; t += DT) { Drive.steer(b, t > .2 ? 1 : 0, DT); b.thr = .6; b.step(DT, W); const l = Math.max(1, b.v.length()); a += (((b.v.x - x) * b.v.y - (b.v.y - y) * b.v.x) / DT / G / l - a) * DT * 4; x = b.v.x; y = b.v.y; m = Math.max(m, Math.abs(a)); } return m; },
  sroll(i) { let m = 0; for (const v of [40, 60, 80]) { const b = mk(i, v / 3.6, 2, 15); for (let t = 0; t < 5; t += DT) { Drive.steer(b, t < .2 ? 0 : t < 1.6 ? 1 : -1, DT); b.thr = .6; b.step(DT, W); m = Math.max(m, tilt(b)); } } return m; },
  coast(i) { const b = mk(i, 60 / 3.6, 2, 15); let t = 0; while (b.v.length() > 1 && t < 30) { b.step(DT, W); t += DT; } return b.p.y; }
};
const NAME = { acc: ['٠ إلى ١٠٠', 'ث'], top: ['السرعة القصوى', 'كم'], stop: ['توقف من ١٠٠', 'م'], lat: ['تماسك اللفة', 'g'], roll: ['ميلان لكل g', '°'], dive: ['نزول المقدمة بالفرامل', '°'], flick: ['انحراف يسار يمين ٩٠', '°'], sacc: ['رمل: ٠ إلى ٥٠', 'ث'], slat: ['رمل: تماسك الجنب', 'g'], sroll: ['رمل: أقصى ميلان', '°'], coast: ['رمل: يوقف من ٦٠ بدون فرامل', 'م'] };
// السيدان تغرز بالرمل وهي واقفة مثل الحقيقة، فما نحاسبها على التسارع فيه
const all = { stop: [36, 44], flick: [0, 12], slat: [.42, .62], sroll: [0, 25] }, REAL = {
  lc300: { acc: [6.3, 7.8], top: [200, 215], lat: [.72, .9], roll: [5, 8], dive: [1, 3.5], sacc: [2.5, 6], coast: [25, 90] },
  camry: { acc: [7.8, 9.3], top: [200, 220], lat: [.8, .92], roll: [3, 5.5], dive: [.8, 2.6], sacc: [3.5, 30.1], coast: [20, 80] },
  lexus: { slat: [.32, .62], acc: [5, 6.6], top: [235, 260], lat: [.85, .97], roll: [2.3, 4.5], dive: [.5, 2], sacc: [2.5, 30.1], coast: [20, 80] },
  hilux: { acc: [9.5, 12.5], top: [170, 185], lat: [.7, .87], roll: [4, 7], dive: [1, 3.5], sacc: [3, 8], coast: [25, 90] },
  sunny: { acc: [10.5, 13], top: [165, 185], lat: [.76, .9], roll: [3.5, 6], dive: [.8, 2.8], sacc: [4, 30.1], coast: [20, 80] },
  almera: { acc: [10.5, 13], top: [170, 190], lat: [.76, .9], roll: [3.5, 6], dive: [.8, 2.8], sacc: [4, 30.1], coast: [20, 80] } };
const out = [], bad = []; CARS.forEach((C, i) => { const r = { ...all, ...REAL[C.model] }, L = []; for (const k in M) { const v = M[k](i), [a, z] = r[k], ok = v >= a && v <= z; L.push((ok ? '✅ ' : '❌ ') + NAME[k][0] + ' ' + +v.toFixed(2) + ' ' + NAME[k][1] + (ok ? '' : ' (الواقع ' + a + '–' + z + ')')); out.push({ car: C.name, k, v: +v.toFixed(3), a, z, ok }); if (!ok) bad.push(C.name + ': ' + NAME[k][0]); } console.log(C.name + '\n   ' + L.join('\n   ')); });
console.log('\nبرا الواقع: ' + bad.length + ' من ' + out.length); const j = process.argv.indexOf('--json'); if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify(out)); process.exitCode = bad.length ? 1 : 0;
