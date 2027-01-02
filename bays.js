// المواقف: جيوب داخلة بالرصيف ومايلة مع السير، مثل الرياض. نسخة لكل شارع: H نص عرضه، وonly المدى [الجهة، س٠، س١] للشوارع الفرعية
// إحداثيات محلية لكل جهة: s مع اتجاه السير، t عمق داخل الرصيف من حافة الشارع. d=١ الرصيف اللي تحت الشارع، و-١ اللي فوقه
const mkBays = (MY, B, MJ, LOTS, DW, H = 9, only) => {
  const TH = 55 * Math.PI / 180, CO = 1 / Math.tan(TH), D = 6, PW = 2.6 / Math.sin(TH), GAP = 4.4, TC = 2.86, sm = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
  const len = n => .35 + n * PW + D * CO + 2, L = [], ST = [], W = (d, s, t) => [d * s, MY - d * (H + t)], loc = (d, x, y) => [d * x, d * (MY - y) - H];
  for (const b of B) {
    if (b.yd || b.j !== MJ - 1 && b.j !== MJ) continue; const d = b.j === MJ - 1 ? 1 : -1, e = MY - d * H;
    // الممنوع: مداخل السيارات، وأرض المواقف الخاصة، والتقاطعات
    const no = [...DW.filter(w => w.d === d && Math.abs(w.y - e) < 1).map(w => [w.x0 - 2.8, w.x1 + 2.8]), ...LOTS.filter(l => l[4] === d).map(l => [l[0] - 2.5, l[2] + 2.5])].map(([a, c]) => d > 0 ? [a, c] : [-c, -a]);
    for (const o of only ? only.filter(o => o[0] === d && o[1] >= b.x0 && o[2] <= b.x1) : [[d, b.x0 + (d > 0 ? 15 : 19), b.x1 - (d > 0 ? 19 : 15)]]) {
    let s = d > 0 ? o[1] : -o[2]; const end = d > 0 ? o[2] : -o[1], R = [...no, [end, 1e9]].sort((a, c) => a[0] - c[0]);
    for (const [a, c] of R) { while (Math.min(a, end) - s >= len(3)) { let n = 6; while (len(n) > Math.min(a, end) - s) n--; const s1 = s + len(n), q = { b, d, n, s0: s, s1 }; outline(q); L.push(q); for (let i = 0; i < n; i++) { const sc = s + .35 + (i + .5) * PW + TC * CO, [x, y] = W(d, sc, TC); ST.push({ d, x, y, sc, h: d > 0 ? -TH : Math.PI - TH, a: (d > 0 ? -TH : Math.PI - TH) - Math.PI / 2, q, i, c: null }); } s = s1 + GAP; } s = Math.max(s, c); } }
  }
  // حافة الجيب بزوايا ناعمة
  function outline(q) {
    const V = [[q.s0 - 2, 0, 0], [q.s0, 0, 1], [q.s0 + D * CO, D, 1.1], [q.s1 - 1.6, D, 1.2], [q.s1, 0, 1], [q.s1 + 2, 0, 0]], P = [];
    V.forEach((v, i) => { if (!v[2]) return P.push([v[0], v[1]]); const A = V[i - 1], C = V[i + 1], u = [A[0] - v[0], A[1] - v[1]], w = [C[0] - v[0], C[1] - v[1]], lu = Math.hypot(...u), lw = Math.hypot(...w), r = v[2]; for (const k of [0, 1]) { u[k] /= lu; w[k] /= lw; } for (let k = 0; k <= 7; k++) { const t = k / 7, m = 1 - t; P.push([v[0] + u[0] * r * m * m + w[0] * r * t * t, v[1] + u[1] * r * m * m + w[1] * r * t * t]); } });
    q.P = P;
  }
  // المسافة عن حافة الجيب: موجب فوق الرصيف، سالب داخل الموقف
  function dist(q, s, t) { let m = 1e9, ins = 0; const P = q.P; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], x = c - a, y = e - b, k = Math.max(0, Math.min(1, ((s - a) * x + (t - b) * y) / (x * x + y * y))), h = (s - a - x * k) ** 2 + (t - b - y * k) ** 2; if (h < m) m = h; if ((a > s) !== (c > s) && t < b + (s - a) / x * y) ins ^= 1; } return (ins ? -1 : 1) * Math.sqrt(m); }
  // الجيب اللي حول النقطة
  const at = (x, y, pad = 0) => { const a = Math.abs(y - MY) - H; if (a < -pad - .4 || a > D + pad + .4) return null; const d = y < MY ? 1 : -1, s = d * x; for (const q of L) if (q.d === d && s > q.s0 - pad - .4 && s < q.s1 + pad + .4) return [q, s, a]; return null; };
  // ارتفاع المصد الإسمنتي قدام الكفر
  const STOP = 2.05, stopAt = (q, s, t) => { const i = Math.floor((s - t * CO - q.s0 - .35) / PW); if (i < 0 || i >= q.n) return 0; const sc = q.s0 + .35 + (i + .5) * PW + TC * CO, a = (s - sc) * Math.cos(TH) + (t - TC) * Math.sin(TH) - STOP, c = -(s - sc) * Math.sin(TH) + (t - TC) * Math.cos(TH); return Math.abs(c) > .86 ? 0 : .11 * Math.max(0, Math.min(1, (.17 - Math.abs(a)) / .09)); };
  return {
    L, ST, D, H, Y: MY, J: MJ, W, loc, TH, CO, TC, STOP, dist, at, stopAt, PW,
    // ارتفاع الأرض قريب الجيب، أو null إذا بعيد
    h(x, y, other) { const k = at(x, y); if (!k) return null; const [q, s, t] = k; if (t < -.4) return 0; const e = Math.min(other, t < .5 && (s < q.s0 - 1.9 || s > q.s1 + 1.9) ? t : dist(q, s, t)); return e > -.35 ? .15 * Math.min(1, (e + .35) / .35) : stopAt(q, s, t); },
    // الماشي يلف ورا الموقف مو بنص السيارات
    walk(d, s, t) { let k = 0; for (const q of L) if (q.d === d && s > q.s0 - 5 && s < q.s1 + 5) k = Math.max(k, sm((s - q.s0 + 4.8) / 4.2) * sm((q.s1 + 4.8 - s) / 4.2)); return k * (D + 1.15 + (t - 1.4) * .6 - t); },
    // مكان فاضي من المواقف قريب من مكان غرض بعرض w. يزيحه على جنب
    slide(x, y, w = 1) { const d = y < MY ? 1 : -1, t = Math.abs(y - MY) - H; if (t > D + 1 || t < -1) return x; const bad = s => L.some(q => q.d === d && s > q.s0 - w && s < q.s1 + w); let s = d * x; if (!bad(s)) return x; for (let k = .5; k < 60; k += .5) for (const g of [k, -k]) if (!bad(s + g)) return d * (s + g); return null; },
    near(x, y, free = 1) { let m = null, r = 1e9; for (const s of ST) { if (free && s.c) continue; const e = Math.hypot(s.x - x, s.y - y); if (e < r) { r = e; m = s; } } return m && [m, r]; }
  };
};
