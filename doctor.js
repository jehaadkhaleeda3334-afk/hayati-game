// كاشف الأخطاء: يسجل أي خلل يصير باللعبة على جهازك، ويعطيك تقرير تنسخه وترسله
const Doctor = (() => {
  const VER = window.VER ? window.VER.n + ' (' + window.VER.t + ')' : '', E = [], P = {}, $ = i => document.getElementById(i); let f0 = 0, l0 = 0, c0 = 0, low = 999, lost = 0, old = [], box;
  try { old = JSON.parse(localStorage.getItem('hy-err') || '[]').slice(-12); } catch { }
  const add = (k, m, at = '') => { m = String(m).slice(0, 260); if (/ResizeObserver|Script error\.?$/.test(m)) return; const q = E.find(e => e.m === m); if (q) { q.n++; return; } if (E.length > 29) return; E.push({ k, m, at: String(at).slice(0, 200), n: 1, t: new Date().toLocaleTimeString('en-GB') }); try { localStorage.setItem('hy-err', JSON.stringify([...old, ...E].slice(-12))); } catch { } mark(); };
  addEventListener('error', e => { if (e.target && e.target !== window && (e.target.src || e.target.href)) add('ملف ما تحمّل', (e.target.src || e.target.href).split('/').pop()); else add('خطأ', e.message, (e.filename || '').split('/').pop() + ':' + e.lineno); }, true);
  addEventListener('unhandledrejection', e => add('خطأ', e.reason?.message || e.reason, (e.reason?.stack || '').split('\n')[1]));
  const ce = console.error; console.error = (...a) => { add('تنبيه', a.map(x => x?.message || x).join(' ')); ce.apply(console, a); };
  document.addEventListener('webglcontextlost', () => { lost++; add('الرسم طفى', 'الجوال وقّف كرت الشاشة، غالبًا الذاكرة امتلت'); }, true);
  const mark = () => { const b = $('bDoc'); if (b) b.textContent = 'كاشف الأخطاء' + (E.length ? ' (' + E.length + ')' : ''); };
  function text() {
    const n = ['خارقة', 'عالية', 'متوسطة', 'خفيفة', 'خفيفة جدًا'], G = window.__g, b = G?.body, L = ['تقرير حياتي ' + VER, 'الجهاز: ' + navigator.userAgent.replace(/Mozilla\/5.0 /, '').slice(0, 120), 'الشاشة: ' + innerWidth + '×' + innerHeight + ' ×' + devicePixelRatio, 'الفريمات: ' + (f0 ? Math.round(f0) + ' (أقل شي ' + Math.round(low) + ')' : 'ما لعبت للحين') + (f0 ? '، الجودة ' + n[l0] : '') + (c0 ? '، الجوال مقفل على ٣٠ (توفير الطاقة)' : '')];
    for (const k in P) L.push('  ' + n[k] + ': ' + Math.round(P[k][0] / P[k][1]) + ' فريم'); if (G) { const i = G.R.info; L.push('الرسم: ' + i.memory.geometries + ' شكل، ' + i.memory.textures + ' صورة، ' + (GFX.ok === undefined ? 'المؤثرات ما اشتغلت' : 'المؤثرات ' + GFX.ok)); } if (b) L.push('المكان: ' + [b.p.x, b.p.y, b.p.z].map(v => Math.round(v)).join(', ') + '، ' + b.C.name); try { L.push('أونلاين: ' + Net.P.size + ' لاعب'); } catch { }
    L.push(E.length ? 'الأخطاء:' : 'ما فيه أخطاء ✅'); for (const e of E) L.push('- [' + e.t + '] ' + e.k + ': ' + e.m + (e.at ? ' @ ' + e.at : '') + (e.n > 1 ? ' ×' + e.n : '')); if (old.length) { L.push('من المرات اللي قبل:'); for (const e of old.slice(-6)) L.push('- ' + e.k + ': ' + e.m); } return L.join('\n');
  }
  function open() {
    if (!box) { box = document.createElement('div'); box.className = 'party'; box.innerHTML = '<div><h2>كاشف الأخطاء</h2><p>إذا علّقت أو صار شي غريب، انسخ التقرير وأرسله.</p><pre dir="rtl" style="white-space:pre-wrap;word-break:break-word;max-height:44vh;overflow:auto;background:#1b1009;border-radius:12px;padding:12px;font:13px/1.6 system-ui;margin:0 0 12px;user-select:text;-webkit-user-select:text"></pre><button class="go">انسخ التقرير</button><button data-x style="margin-top:10px;width:100%;height:46px;border:0;border-radius:12px;background:#ffffff1f;color:#fff;font:700 16px system-ui">رجوع</button></div>'; document.body.append(box);
      const [c, x] = box.querySelectorAll('button'); x.onclick = () => box.hidden = true; c.onclick = async () => { const p = box.querySelector('pre'); try { await navigator.clipboard.writeText(p.textContent); c.textContent = 'انتسخ ✅'; } catch { const r = document.createRange(); r.selectNodeContents(p); const s = getSelection(); s.removeAllRanges(); s.addRange(r); c.textContent = document.execCommand?.('copy') ? 'انتسخ ✅' : 'ظلّلته لك، انسخه'; } setTimeout(() => c.textContent = 'انسخ التقرير', 2500); }; }
    box.hidden = false; box.querySelector('pre').textContent = text();
  }
  addEventListener('DOMContentLoaded', () => { const b = $('bDoc'); if (b) b.onclick = open; mark(); });
  return { add, open, text, E, fps(f, l, c) { f0 = f0 ? f0 * .7 + f * .3 : f; l0 = l; c0 = c; low = Math.min(low, f); const q = P[l] ??= [0, 0]; q[0] += f; q[1]++; } };
})();
