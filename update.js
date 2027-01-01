// رقم النسخة بالقائمة، وزر «فيه تحديث جديد» إذا نزلت نسخة وهو يلعب. الرقم والوقت يحطهم tools/stamp.js قبل كل نزلة
const Upd = (() => {
  const V = window.VER || { n: 0, t: '' }, $ = i => document.getElementById(i), ar = x => String(x).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]); let next = null, busy = 0, last = 0, later = 0;
  const when = t => { try { return new Date(t).toLocaleString('ar-SA-u-ca-gregory-nu-arab', { timeZone: 'Asia/Riyadh', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }); } catch { return ''; } };
  const text = () => 'النسخة ' + ar(V.n) + (V.t ? ' · ' + when(V.t) : '');
  async function check() { if (next || document.hidden || Date.now() - last < 45000) return; last = Date.now(); try { const r = await fetch('version.json?' + last, { cache: 'no-store' }); if (!r.ok) return; const j = await r.json(); if (+j.n > +V.n) { next = j; show(); } } catch { } }
  function show() { const b = $('upd'); b.hidden = !next || Date.now() < later; if (!busy) b.textContent = 'فيه تحديث جديد'; }
  const note = (b, t, ms) => { b.textContent = t; setTimeout(() => { busy = 0; show(); }, ms); };
  // نحفظ أول، ثم نتأكد إن النسخة الجديدة وصلت فعلًا، وبعدها نعيد الفتح
  async function go() {
    const b = $('upd'); if (busy) return; busy = 1; if (Garage.on) return note(b, 'اطلع من الورشة أول', 2500);
    b.textContent = 'يحفظ ويحدّث…'; try { Life.store(); } catch (e) { Doctor.add('تحديث', e.message); return note(b, 'ما قدر يحفظ، جرّب مرة ثانية', 4000); }
    try { const t = await (await fetch('index.html', { cache: 'reload' })).text(), m = /VER *= *\{ *n: *(\d+)/.exec(t); if (!m || +m[1] <= +V.n) { later = Date.now() + 20000; setTimeout(show, 20500); return note(b, 'باقي ثواني وينزل، اضغط بعد شوي', 3500); }
      // الموديلات والصور: نسأل السيرفر بس عن اللي تغيّر
      const L = [...new Set(performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin) && /\.(json|webp)$/.test(u)))]; await Promise.race([Promise.allSettled(L.map(u => fetch(u, { cache: 'no-cache' }))), new Promise(q => setTimeout(q, 15000))]); } catch { return note(b, 'النت مقطوع، لعبك محفوظ', 4000); }
    try { Life.store(); } catch { } location.reload();
  }
  $('ver').textContent = text(); $('upd').onclick = go; setInterval(check, 120000); setTimeout(check, 20000); document.addEventListener('visibilitychange', () => document.hidden || check());
  return { text, check(f) { if (f) last = 0; return check(); }, go, get next() { return next; } };
})();
