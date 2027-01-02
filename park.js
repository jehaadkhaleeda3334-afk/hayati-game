// المواقف: وين توقف لكل مكان (الملاحة تودّيك لها)، ومخالفة الوقوف الغلط بعد ما تنزل
const Park = (() => {
  const hypot = Math.hypot, town = y => y < -4200 ? City2 : City; let G, was = 0, st = null, memo = null, mt = 0;
  // مدخل سيارة المكان، أو أقرب موقف فاضي له من نفس جهة الشارع
  function of(q) {
    if (!q) return null; const now = performance.now(); if (memo?.q === q && now - mt < 2500) return memo.r; mt = now; let r = null; const T = town(q.y);
    if (T.BYS && T.inside(q.x, q.y)) {
      const me = G.body().p, W = T.DW.filter(w => w.biz && w.biz === q.key).sort((a, b) => Math.abs(a.x0 - me.x) - Math.abs(b.x0 - me.x))[0];
      if (W) { const x = (W.x0 + W.x1) / 2; r = { x, y: W.y - W.d * 2.5, lx: x, ly: W.y + W.d * 3, biz: 1 }; }
      else { let b = 1e9, t = null; for (const s of T.bays) { if (s.dis || s.c || (s.y > s.I.Y) !== (q.y > s.I.Y) || Math.abs(q.y - s.y) > 40) continue; const d = hypot(s.x - q.x, s.y - q.y) - (s.keep ? 9 : 0); if (d < b && d < 48) { b = d; t = s; } } if (t) { const [lx, ly] = t.I.W(t.d, t.sc - 8, -3); r = { x: t.x, y: t.y, lx, ly, s: t }; } }
    }
    memo = { q, r }; return r;
  }
  // وين واقفة السيارة: في موقف، أو تسد مدخل، أو بالشارع قدام محل
  function where(x, y) {
    const T = town(y); if (!T.BYS || !T.inside(x, y)) return null;
    for (const I of T.BYS) { const k = I.at(x, y); if (k && k[2] > .8) { const s = I.ST.find(s => hypot(s.x - x, s.y - y) < 1.7); return s?.dis ? 'dis' : 'ok'; } }
    for (const w of T.DW) { const q = (w.y - y) * w.d; if (x > w.x0 - .4 && x < w.x1 + .4 && q > -4.2 && q < 2.4) return hypot(x - Life.HOME.x, y - Life.HOME.y) < 26 ? 'ok' : 'dw'; }
    for (const I of T.BYS) { if (Math.abs(y - I.Y) > I.H) continue; for (const p of Life.ALL) if (p.hx && p !== Life.HOME && Math.abs(x - p.x) < p.hx + 7 && Math.abs(y - p.y) < p.hy + 8.7 + I.H && (y > I.Y) === (p.y > I.Y)) return 'st'; }
    return 'ok';
  }
  const TX = { dis: ['هذا موقف ذوي الإعاقة', 'انقلها قبل ما تجيك مخالفة', 'وقفت بموقف ذوي الإعاقة', 300], dw: ['سيارتك تسد المدخل', 'المواقف جنبه، انقلها لا تنخالف', 'وقفت على مدخل سيارات', 150], st: ['سيارتك بنص الشارع', 'فيه مواقف قدام المحل، انقلها لا تنخالف', 'وقفت بالشارع قدام المحل', 150] };
  function tick(dt, playing) {
    if (!playing || !Life.active || Arena.on) { was = Life.on; st = null; return; }
    const b = G.body(); if (Life.on && !was) { const k = where(b.p.x, b.p.y); st = TX[k] ? { k, t: 0, x: b.p.x, y: b.p.y } : null; if (st) G.say(TX[k][0], TX[k][1]); } was = Life.on; if (!Life.on) st = null;
    if (!st) return; if (hypot(b.p.x - st.x, b.p.y - st.y) > 2 || Crew.on || Mini.on) { st = null; return; }
    if ((st.t += dt) > 50) { const q = TX[st.k]; st = null; Street.violate(q[2], q[3], 1); }
  }
  return { init(g) { G = g; }, of, where, tick, get st() { return st; } };
})();
