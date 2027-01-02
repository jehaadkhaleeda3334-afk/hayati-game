// كاشف الأخطاء: يسجل أي خلل يصير باللعبة على جهازك، ويعطيك تقرير تنسخه وترسله
const Doctor = (() => {
  const VER = window.VER ? window.VER.n + ' (' + window.VER.t + ')' : '', E = [], P = {}, $ = i => document.getElementById(i); let f0 = 0, l0 = 0, c0 = 0, low = 999, lost = 0, old = [], box;
  try { old = JSON.parse(localStorage.getItem('hy-err') || '[]').slice(-12); } catch { }
  const add = (k, m, at = '') => { m = String(m).slice(0, 260); if (/ResizeObserver|Script error\.?$/.test(m)) return; const q = E.find(e => e.m === m); if (q) { q.n++; return; } if (E.length > 29) return; E.push({ k, m, at: String(at).slice(0, 200), n: 1, t: new Date().toLocaleTimeString('en-GB') }); try { localStorage.setItem('hy-err', JSON.stringify([...old, ...E].slice(-12))); } catch { } mark(); };
  // الطريق لمكان الخطأ: ملف:سطر < اللي ناداه
  const way = e => (String(e?.stack || '').match(/[\w.-]+\.js[^\s:)]*:\d+:\d+/g) || []).slice(0, 4).map(x => x.replace(/\?[^:]*/, '')).join(' < ');
  // الحماية: كل قسم باللعبة يشتغل لحاله. خرب؟ يوقف ٥ ثواني ويجرب، ثم ١٥، والثالثة يوقف لين تبدأ من جديد
  const OFF = {}, bad = (n, e) => add('خطأ في ' + n, e?.message || e, way(e)), off = n => OFF[n] && performance.now() < OFF[n].t, fail = (n, e) => { const o = OFF[n] ??= { n: 0, t: 0 }; o.n++; o.t = o.n > 2 ? Infinity : performance.now() + (o.n > 1 ? 15000 : 5000); bad(n, e); }, run = (n, f) => { try { return f(); } catch (e) { bad(n, e); return null; } };
  addEventListener('error', e => { if (e.target && e.target !== window && (e.target.src || e.target.href)) add('ملف ما تحمّل', (e.target.src || e.target.href).split('/').pop()); else add('خطأ', e.message, e.error?.stack ? way(e.error) : (e.filename || '').split('/').pop() + ':' + e.lineno); }, true);
  addEventListener('unhandledrejection', e => add('خطأ', e.reason?.message || e.reason, (e.reason?.stack || '').split('\n')[1]));
  const ce = console.error; console.error = (...a) => { add('تنبيه', a.map(x => x?.message || x).join(' ')); ce.apply(console, a); };
  document.addEventListener('webglcontextlost', () => { lost++; add('الرسم طفى', 'الجوال وقّف كرت الشاشة، غالبًا الذاكرة امتلت'); }, true);
  const mark = () => { const b = $('bDoc'); if (b) b.textContent = 'كاشف الأخطاء' + (E.length ? ' (' + E.length + ')' : ''); };
  function text() {
    const n = ['خارقة', 'عالية', 'متوسطة', 'خفيفة', 'خفيفة جدًا'], G = window.__g, b = G?.body, L = ['تقرير حياتي ' + VER, 'الجهاز: ' + navigator.userAgent.replace(/Mozilla\/5.0 /, '').slice(0, 120), 'الشاشة: ' + innerWidth + '×' + innerHeight + ' ×' + devicePixelRatio, 'الفريمات: ' + (f0 ? Math.round(f0) + ' (أقل شي ' + Math.round(low) + ')' : 'ما لعبت للحين') + (f0 ? '، الجودة ' + n[l0] : '') + (c0 ? '، الجوال مقفل على ٣٠ (توفير الطاقة)' : '')];
    for (const k in P) L.push('  ' + n[k] + ': ' + Math.round(P[k][0] / P[k][1]) + ' فريم'); if (G) { const i = G.R.info; L.push('الرسم: ' + i.memory.geometries + ' شكل، ' + i.memory.textures + ' صورة، ' + (GFX.ok === undefined ? 'المؤثرات ما اشتغلت' : 'المؤثرات ' + GFX.ok)); } if (b) L.push('المكان: ' + [b.p.x, b.p.y, b.p.z].map(v => Math.round(v)).join(', ') + '، ' + b.C.name); try { L.push('أونلاين: ' + Net.P.size + ' لاعب'); } catch { }
    L.push(...state()); { const s = Object.keys(OFF); if (s.length) L.push('أقسام وقفت: ' + s.map(k => k + ' ×' + OFF[k].n).join('، ')); }
    L.push(E.length ? 'الأخطاء:' : 'ما فيه أخطاء ✅'); for (const e of E) L.push('- [' + e.t + '] ' + e.k + ': ' + e.m + (e.at ? ' @ ' + e.at : '') + (e.n > 1 ? ' ×' + e.n : '')); if (old.length) { L.push('من المرات اللي قبل:'); for (const e of old.slice(-6)) L.push('- ' + e.k + ': ' + e.m); } return L.join('\n');
  }
  // حالة الحفظ: كل سطر لحاله عشان لو واحد خربان يطلع الباقي
  function state() {
    const L = [], t = (n, f) => { let v; try { v = f(); } catch (e) { v = 'خربان: ' + e.message; } if (v || v === 0) L.push('  ' + n + ': ' + v); }; let s = null, live = 0;
    try { live = Life.active; s = live ? Life.S : JSON.parse(localStorage.getItem('aja-life')); } catch { } if (!s) return ['الحفظ: ما فيه']; L.push('الحفظ: ' + (s.free ? 'سواقة حرة' : live ? 'حياته' : 'من الذاكرة، ما بدأ'));
    t('اليوم والساعة', () => 'يوم ' + s.day + '، ' + (s.h | 0) + ':' + String(s.h % 1 * 60 | 0).padStart(2, '0')); t('السيارة', () => (CARS[s.car]?.name || 'رقم ' + s.car) + '، عنده ' + (s.cars || []).join('/') + '، بنزين ' + Math.round(s.fuel)); t('الفلوس', () => Math.round(s.money)); t('الشغل', () => (s.job || 'بدون') + (s.shift ? '، مداوم ' + JSON.stringify(s.shift).slice(0, 80) : ''));
    t('الطلب', () => s.gig && JSON.stringify(s.gig, (k, v) => typeof v === 'number' ? Math.round(v * 10) / 10 : v).slice(0, 220)); t('الوجهة', () => s.nav); t('القصة', () => s.zl && 'مرحلة ' + s.zl.st + '، شبهة ' + Math.round(s.zl.sus || 0) + (s.zl.bag ? '، الشنطة ' + s.zl.bag : '')); t('المحلات', () => s.dk?.L?.map(q => q.s + ' ' + (q.ty || '-') + ' م' + q.st).join('، ') || s.shop && 'محل قديم');
    if (live) { t('وين هو', () => (Life.on ? 'يمشي ' + Math.round(Life.P.x) + ', ' + Math.round(Life.P.y) : 'بالسيارة') + (Arena.on ? '، بالساحة' : '') + (Cfg.open ? '، الإعدادات مفتوحة' : '')); t('المهمة', () => Jobs.goal()?.[0]); t('شغل باليد', () => Mini.on && Mini.step?.t); } return L;
  }
  const copy = async (c, p) => { try { await navigator.clipboard.writeText(p.textContent); c.textContent = 'انتسخ ✅'; } catch { const r = document.createRange(); r.selectNodeContents(p); const s = getSelection(); s.removeAllRanges(); s.addRange(r); c.textContent = document.execCommand?.('copy') ? 'انتسخ ✅' : 'ظلّلته لك، انسخه'; } setTimeout(() => c.textContent = 'انسخ التقرير', 2500); };
  // الحارس: الرسم واقف ٣ ثواني والصفحة شغالة؟ نطلع له مخرج. (التحميل الثقيل يوقف العداد معه فما ينحسب)
  let on = () => false, beat = 1, still = 0, err = 0, lastT = performance.now(), sos = null; const LIM = 3000, hide = () => { if (sos) sos.hidden = true; };
  setInterval(() => { const n = performance.now(), d = Math.min(700, n - lastT); lastT = n; if (beat || document.hidden || !on()) { still = err = 0; if (beat) hide(); beat = 0; return; } still += d; /* المتصفح ما ينادينا أصلًا (الكرت مزحوم)؟ نصبر أكثر */ if (still >= (err ? LIM : LIM * 3) && (!sos || sos.hidden)) stop(); }, 500);
  function stop() {
    add('الرسم واقف', 'ما انرسم شي ٣ ثواني'); if (!sos) {
      sos = document.createElement('div'); sos.className = 'party'; sos.id = 'sos'; sos.style.zIndex = 60; sos.innerHTML = '<div><h2>صار خلل</h2><p>اللعبة وقفت ترسم. حفظك موجود وما ضاع.</p><pre hidden dir="rtl" style="white-space:pre-wrap;word-break:break-word;max-height:30vh;overflow:auto;background:#1b1009;border-radius:12px;padding:12px;font:13px/1.6 system-ui;margin:0 0 12px;user-select:text;-webkit-user-select:text"></pre><button class="go">كمّل من بيتك</button><p style="font-size:13px;margin:8px 0 0">فلوسك وسياراتك ومحلك مثل ما هي. بس الطلب أو الدوام اللي بيدك والوجهة تتلغى.</p><button data-c style="margin-top:12px;width:100%;height:46px;border:0;border-radius:12px;background:#ffffff1f;color:#fff;font:700 16px system-ui">انسخ التقرير</button></div>'; document.body.append(sos);
      sos.querySelector('.go').onclick = goHome; sos.querySelector('[data-c]').onclick = e => { const p = sos.querySelector('pre'); p.textContent = text(); p.hidden = false; copy(e.target, p); };
    } sos.hidden = false; try { Dev.release(); } catch { }
  }
  // يحفظ اللي عنده، يشيل اللي ممكن يعلّقه بس (الطلب، الدوام، الوجهة)، ياخذ نسخة احتياط، ويفتح اللعبة من جديد ببيته
  const mend = s => { s.gig = s.shift = s.nav = null; s.hold = Array.isArray(s.hold) ? s.hold : undefined; return s; };
  function goHome() { const k = 'aja-life'; try { const free = Life.active && Life.S.free; if (!free) { try { Life.store(); } catch { } const o = localStorage.getItem(k); if (o) { localStorage.setItem('aja-life-bak', o); localStorage.setItem(k, JSON.stringify(mend(JSON.parse(o)))); } sessionStorage.setItem('hy-home', 1); } Life.dead = 1; } catch (e) { add('كمّل من بيتك', e.message); } location.reload(); }
  const home = begin => { let v = 0; try { v = sessionStorage.getItem('hy-home'); sessionStorage.removeItem('hy-home'); } catch { } if (v && Life.has()) setTimeout(() => begin(2), 300); };
  function open() {
    if (!box) { box = document.createElement('div'); box.className = 'party'; box.innerHTML = '<div><h2>كاشف الأخطاء</h2><p>إذا علّقت أو صار شي غريب، انسخ التقرير وأرسله.</p><pre dir="rtl" style="white-space:pre-wrap;word-break:break-word;max-height:44vh;overflow:auto;background:#1b1009;border-radius:12px;padding:12px;font:13px/1.6 system-ui;margin:0 0 12px;user-select:text;-webkit-user-select:text"></pre><button class="go">انسخ التقرير</button><button data-x style="margin-top:10px;width:100%;height:46px;border:0;border-radius:12px;background:#ffffff1f;color:#fff;font:700 16px system-ui">رجوع</button></div>'; document.body.append(box);
      const [c, x] = box.querySelectorAll('button'); x.onclick = () => box.hidden = true; c.onclick = () => copy(c, box.querySelector('pre')); }
    box.hidden = false; box.querySelector('pre').textContent = text();
  }
  addEventListener('DOMContentLoaded', () => { const b = $('bDoc'); if (b) b.onclick = open; mark(); });
  return { add, bad, fail, off, run, mend, goHome, home, open, text, E, OFF, reset() { for (const k in OFF) delete OFF[k]; }, beat() { beat = 1; }, miss() { err = 1; }, watch(f) { on = f; }, get stuck() { return !!sos && !sos.hidden; }, fps(f, l, c) { f0 = f0 ? f0 * .7 + f * .3 : f; l0 = l; c0 = c; low = Math.min(low, f); const q = P[l] ??= [0, 0]; q[0] += f; q[1]++; } };
})();
