// الداخلية: دركسون يلف، عدادات وشاشة شغّالة، مراية، وأزرار تنضغط. الكامري والهايلكس ينبني لهم طبلون كامل.
// الأماكن كلها بإحداثيات السيارة: [س يمين، ص قدام، ع فوق]، والميلان بالدرجات (فوقه لقدام)
const Cabin = (() => {
  const T = THREE, PI = Math.PI, RAD = PI / 180, $ = i => document.getElementById(i);
  // w الدركسون [س ص ع ميل نق] | cl العدادات | sc الشاشة | bt لوحة الأزرار | mr المراية: [س ص ع عرض طول ميل] | cow حد الكبوت | up السقف | drop قطع نشيلها
  const SPEC = {
    lc300: { w: [-.4238, .4392, .5432, 25, .2167], cl: [-.42, .723, .582, .3, .118, 14], sc: [0, .641, .638, .33, .142, 9], bt: [0, .53, .5, .2, .06, 15], mr: [0, .486, .958, .213, .051, 0], sm: [-.993, .536, .653, .19, .145, 23.6], cow: 1.2, up: .98, real: 1 },
    camry: { w: [-.3643, .4452, .2812, 20.86, .1904], cl: [-.358, .75, .28, .3, .11, 20], pad: [.06, .24], sc: [.021, .64, .356, .185, .102, 31], bt: [0, .56, .21, .2, .06, 15], mr: [0, .432, .631, .258, .061, 0], sm: [-.941, .668, .382, .175, .12, 30], cow: 1.16, up: .7, real: 1 },
    lexus: { w: [-.3306, .3734, .1702, 21.71, .205], cl: [-.333, .578, .244, .24, .1, 8], sc: [.03, .559, .191, .313, .142, 2], bt: [0, .49, .03, .2, .06, 15], mr: [0, .114, .505, .193, .059, 0], sm: [-1.003, .32, .334, .19, .125, 14.8], cow: .98, up: .55, real: 1 },
    hilux: { w: [-.3725, .7165, .5443, 23.13, .2034], cl: [-.372, 1, .55, .3, .11, 20], sc: [.023, .811, .532, .174, .103, 19], bt: [0, .83, .38, .2, .06, 15], mr: [0, .681, .909, .252, .056, 0], sm: [-.922, .903, .658, .2, .142, 30], cow: 1.4, up: .98, real: 1 },
    sunny: { w: [-.341, .571, .36, 25, .19], cl: [-.346, .785, .372, .3, .122, 31], sc: [.043, .724, .388, .186, .1, 31], bt: [.03, .678, .3, .17, .06, 25], mr: [.003, .506, .704, .235, .05, 3], sm: [-.888, .752, .467, .176, .124, 13], cow: 1.2, up: .74, real: 1 },
    almera: { w: [-.3863, .4172, .2898, 26.47, .1981], cl: [-.385, .67, .305, .3, .11, 16], sc: [0, .623, .384, .33, .113, 3], bt: [0, .5, .15, .2, .06, 15], mr: [-.004, .444, .664, .22, .055, 0], sm: [-.921, .592, .469, .205, .132, 15], cow: 1.14, up: .74, real: 1 }
  };

  // ---- قص الدركسون من الموديل: القطع المتصلة اللي كلها داخل أسطوانة الدركسون
  function prep(M, C) {
    if (M.cab) return M.cab; const K = SPEC[C.model], W = M.cab = { K, parts: [] }; if (!K) return W;
    const [cx, cy, cz, th, r] = K.w, ny = -Math.cos(th * RAD), nz = Math.sin(th * RAD);
    M.body.forEach((p, pi) => {
      if (/paint/i.test(p.m)) return; const P = p.g.attributes.position.array, I = p.g.index.array, n = P.length / 3, id = new Map(), par = [], w = new Int32Array(n);
      for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 2000) + ',' + Math.round(P[i * 3 + 1] * 2000) + ',' + Math.round(P[i * 3 + 2] * 2000); let j = id.get(k); if (j === undefined) { j = par.length; id.set(k, j); par.push(j); } w[i] = j; }
      const f = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }; for (let t = 0; t < I.length; t += 3) { const a = f(w[I[t]]); par[f(w[I[t + 1]])] = a; par[f(w[I[t + 2]])] = a; }
      const D = (K.drop || []).filter(b => b[6] === pi), G = new Map(); for (let t = 0; t < I.length; t++) { const q = I[t], g = f(w[q]); let s = G.get(g); if (!s) G.set(g, s = { w: !M.mats[p.m].bl, d: D.map(() => 1) }); const x = P[q * 3], y = P[q * 3 + 1], z = P[q * 3 + 2] + C.z0, dx = x - cx, dy = y - cy, dz = z - cz, ax = dy * ny + dz * nz; if (ax < -(K.hub ?? .075) || ax > .14 || Math.hypot(dx, dy - ax * ny, dz - ax * nz) > r + .02) s.w = 0; D.forEach((b, i) => { if (x < b[0] || x > b[1] || y < b[2] || y > b[3] || z < b[4] || z > b[5]) s.d[i] = 0; }); }
      let t = 0, any = 0; const cls = []; for (let q = 0; q < I.length; q += 3) { const s = G.get(f(w[I[q]])), k = s.d.some(v => v) ? 'd' : s.w && !K.dash ? 'w' : 'b'; cls.push(k); if (k !== 'b') any = 1; } if (!any) return;
      const S = splitGeo(p.g, () => cls[t++]); if (S.b) p.g = S.b; if (S.w) { S.w.translate(-cx, -cy, C.z0 - cz).rotateX(-(90 - th) * RAD); W.parts.push({ m: p.m, g: S.w }); }
    });
    return W;
  }
  // الدركسون مجموعة لحالها: R يلف حول عمودها
  function wheelOf(W, C, mat) { const K = W.K; if (!K) return null; const H = new T.Group(), R = new T.Group(); H.position.set(K.w[0], K.w[1], K.w[2]); H.rotation.x = (90 - K.w[3]) * RAD; H.add(R); for (const p of W.parts) { const o = new T.Mesh(p.g, mat(p.m)); R.add(o); } H.userData.R = R; return H; }

  // ---- أدوات بناء
  const rbox = (w, d, h, r = .01, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const S = 5, g = new T.BoxGeometry(1, 1, 1, S, S, S).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), hs = .5 / S; r = Math.min(r, w / 2, d / 2, h / 2); const b = [w / 2 - r, d / 2 - r, h / 2 - r]; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)]; v.set(v.x - s[0] * hs, v.y - s[1] * hs, v.z - s[2] * hs).normalize(); p.setXYZ(i, b[0] * s[0] + v.x * r, b[1] * s[1] + v.y * r, b[2] * s[2] + v.z * r); n.setXYZ(i, v.x, v.y, v.z); } if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
  const loft = (pr, x0, x1, n = 2, bow = 0) => { const c = new T.CatmullRomCurve3(pr.map(q => new T.Vector3(0, q[0], q[1])), false, 'centripetal').getPoints(pr.length * 6), P = [], I = [], m = c.length; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); for (const q of c) P.push(x, q.y + bow * x * x, q.z); } for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; I.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const rr = (w, h, r, S = new T.Shape()) => { const x = -w / 2, y = -h / 2; S.moveTo(x + r, y); S.lineTo(x + w - r, y); S.quadraticCurveTo(x + w, y, x + w, y + r); S.lineTo(x + w, y + h - r); S.quadraticCurveTo(x + w, y + h, x + w - r, y + h); S.lineTo(x + r, y + h); S.quadraticCurveTo(x, y + h, x, y + h - r); S.lineTo(x, y + r); S.quadraticCurveTo(x, y, x + r, y); return S; };
  const ring = (w, h, r, t, d, b = .004) => { const s = rr(w, h, r); s.holes.push(rr(w - t * 2, h - t * 2, Math.max(.002, r - t), new T.Path())); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 8 }); };
  const cyl = (r, h, n = 20, r2 = r) => new T.CylinderGeometry(r, r2, h, n);
  // لوح وجهه للسواق: س يمين، فوقه يميل لقدام
  const face = (g, q) => g.rotateX((90 - q[5]) * RAD).translate(q[0], q[1], q[2]);
  function join(L) { let n = 0; L = L.map(g => g.index ? g.toNonIndexed() : g); for (const g of L) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; for (const g of L) { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; }

  // ---- طبلون كامل
  function dash(C, K, env) {
    const D = K.dash, { yf, zt, zb, xw } = D, B = {}, add = (k, g) => { (B[k] ??= []).push(g); return g; }, mk = (c, r, m = 0, e = .25) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: env, envMapIntensity: e, side: T.DoubleSide, emissive: c, emissiveIntensity: .035 }); const g = new T.Group(), cx = K.w[0];
    const M = { top: mk(D.tone, .82), mid: mk(D.truck ? 0x2a2a2b : 0x3a342d, .7), blk: mk(0x09090a, .35, 0, .4), trim: mk(D.trim, .34, .75, .6), chr: mk(0xb9bcbf, .2, .9, .8), sti: mk(0x8c8272, .9), rub: mk(0x121212, .95), fab: mk(D.truck ? 0x33322f : 0x4a4238, .95) };
    add('top', loft([[D.yw, D.zw], [D.yw - .12, zt - .004], [yf + .12, zt + .006], [yf + .04, zt], [yf + .002, zt - .022], [yf + .006, zt - .055], [yf + .022, zt - .075]], -xw, xw, 20, .09));
    add('trim', loft([[yf + .03, zt - .072], [yf + .006, zt - .078], [yf + .002, zt - .094], [yf + .012, zt - .11], [yf + .03, zt - .114]], -xw, xw, 20, .09));
    add('mid', loft([[yf + .025, zt - .11], [yf + .008, zt - .13], [yf + .004, zt - .2], [yf + .012, zt - .27], [yf + .05, zt - .325], [yf + .16, zt - .36]], -xw, xw, 20, .09));
    add('rub', loft([[yf + .15, zt - .35], [yf + .3, zb + .02], [yf + .42, D.fl]], -xw, xw, 4, .09));
    for (const s of [-1, 1]) add('sti', loft([[yf + .0005, zt - .0295 + s * .0012], [yf - .0005, zt - .0295 + s * .0012 - .001]], -xw, xw, 20, .09));
    // الدرج
    add('mid', rbox(.4, .03, .15, .012, .45, yf + .022, zt - .215)); add('blk', rbox(.09, .012, .016, .005, .45, yf + .003, zt - .155));
    // كبوت العدادات: قوس مفتوح من تحت
    { const q = K.cl, w = q[3] + .05, h = q[4] + .045, e = ring(w, h, .05, .014, .1, .005); add('top', face(e.translate(0, .006, -.012), q)); add('blk', face(new T.ShapeGeometry(rr(w - .02, h - .02, .045)).translate(0, .006, -.006), q)); add('top', rbox(w, .16, .03, .014, q[0], q[1] + .09, q[2] + h * .36)); }
    // المكيفات
    const vent = (x, z, w, h, y = yf) => { const q = [x, y + .09 * x * x - .008, z, w, h, 4]; add('blk', face(new T.PlaneGeometry(w, h).translate(0, 0, -.001), q)); add('trim', face(ring(w + .014, h + .014, .012, .007, .008, .002), q)); for (let i = 1; i < 5; i++) add('mid', face(rbox(w - .004, .0035, .012, .0015, 0, -h / 2 + h * i / 5, .004, .45), q)); add('mid', face(rbox(.006, h - .01, .01, .002, 0, 0, .007), q)); add('chr', face(rbox(.016, .012, .008, .003, 0, 0, .014), q)); };
    vent(-xw + .085, zt - .06, .11, .07); vent(xw - .085, zt - .06, .11, .07);
    // النص: شاشة، مكيفين، لوحة أزرار، مفاتيح المكيف
    const fy = yf - .03; add('mid', loft([[fy + .1, zt + .0], [fy + .012, zt - .012], [fy, zt - .05], [fy, zt - .2], [fy - .005, zt - .33], [fy - .05, zt - .4], [fy - .14, zt - .43]], -.155, .155, 2)); for (const s of [-1, 1]) { const sh = new T.Shape(); [[fy + .14, zt], [fy + .012, zt - .012], [fy, zt - .05], [fy, zt - .2], [fy - .005, zt - .33], [fy - .05, zt - .4], [fy - .05, zb - .1], [fy + .14, zb - .1]].forEach((p, i) => i ? sh.lineTo(...p) : sh.moveTo(...p)); const e = new T.ShapeGeometry(sh), P = e.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, s * .155, P.getX(i), P.getY(i)); e.computeVertexNormals(); add('mid', e); add('trim', rbox(.006, .012, .33, .003, s * .153, fy - .001, zt - .18)); }
    K.sc ??= [0, fy - .03, zt - .006, .262, .142, 9]; K.bt ??= [0, fy - .006, zt - .205, .25, .088, 2]; { const q = K.sc; add('blk', face(rbox(q[3] + .024, q[4] + .022, .018, .008, 0, 0, -.011), q)); add('trim', face(ring(q[3] + .026, q[4] + .024, .012, .003, .003, .001).translate(0, 0, -.004), q)); add('blk', rbox(.1, .07, .05, .01, q[0], q[1] + .04, q[2] - .03)); }
    vent(-.073, zt - .123, .125, .05, fy); vent(.073, zt - .123, .125, .05, fy);
    for (const x of [-.095, .095]) { const c = z => cyl(.022, .022).translate(x, fy - .012, z), z = zt - .29; add('blk', c(z)); add('chr', new T.TorusGeometry(.0225, .002, 6, 28).rotateX(PI / 2).translate(x, fy - .023, z)); add('sti', rbox(.003, .003, .014, .001, x, fy - .024, z + .011)); }
    add('blk', rbox(.12, .012, .034, .006, 0, fy - .003, zt - .29)); for (let i = 0; i < 4; i++) add('sti', rbox(.016, .003, .003, .001, -.042 + i * .028, fy - .0095, zt - .29));
    // الكونسول والقير والأكواب والمسند
    { const ct = zt - .43, y0 = fy - .05, L = .74; add('mid', rbox(.27, L, ct - D.fl, .03, 0, y0 - L / 2 + .06, (ct + D.fl) / 2)); add('trim', rbox(.2, .36, .012, .005, 0, y0 - .2, ct)); add('blk', rbox(.185, .345, .012, .005, 0, y0 - .2, ct + .002)); const gy = y0 - .12; add('rub', cyl(.018, .05, 18, .042).rotateX(PI / 2).translate(-.01, gy, ct + .03)); add('chr', cyl(.008, .07, 12).rotateX(PI / 2).translate(-.01, gy, ct + .075)); add('blk', rbox(.046, .052, .075, .02, -.01, gy, ct + .125)); add('chr', rbox(.03, .004, .03, .002, -.01, gy - .026, ct + .13)); for (const k of [0, 1]) { const y = y0 - .25 - k * .09; add('chr', new T.TorusGeometry(.037, .003, 6, 28).translate(-.0, y, ct + .009)); add('rub', new T.CircleGeometry(.036, 24).translate(0, y, ct + .0088)); } add('fab', rbox(.2, .32, .09, .03, 0, y0 - .55, ct + .055)); }
    // الأبواب: مسند ويد ومفاتيح القزاز
    for (const s of [-1, 1]) { const x = s * (xw - .03), y = yf - .5, z = zt - .24; add('mid', rbox(.075, .62, .05, .02, x, y, z)); add('fab', rbox(.02, .7, .13, .01, s * (xw + .004), y, z + .1)); add('chr', rbox(.012, .11, .022, .006, s * (xw - .02), y + .2, z + .105)); add('blk', rbox(.055, .17, .008, .004, x, y + .16, z + .026)); for (let i = 0; i < (s < 0 ? 4 : 1); i++) add('chr', rbox(.014, .024, .008, .003, x + (i % 2 ? .013 : -.013) * (s < 0 ? 1 : 0), y + .2 - (i >> 1) * .05, z + .033)); }
    // عمود الدركسون والذراعين
    { const q = new T.Vector3(...K.w.slice(0, 3)), th = K.w[3] * RAD, e = rbox(.085, .085, .2, .03).rotateX(PI / 2 - th).translate(q.x, q.y + Math.cos(th) * .16, q.z - Math.sin(th) * .16); add('mid', e); for (const s of [-1, 1]) { add('blk', cyl(.007, .13, 10, .005).rotateZ(PI / 2 - s * .18).translate(q.x + s * .105, q.y + .075, q.z - .01)); add('blk', rbox(.035, .016, .016, .007, q.x + s * .17, q.y + .075, q.z - .01 + .012)); } }
    if (K.mr && C.model === 'hilux') { const q = K.mr; add('blk', face(rbox(q[3] + .018, q[4] + .018, .022, .01, 0, 0, -.013), q)); add('blk', cyl(.007, .09, 10).rotateX(PI / 2 - .7).translate(0, q[1] + .035, q[2] + .05)); }
    for (const k in B) { const o = new T.Mesh(join(B[k]), M[k]); o.receiveShadow = true; g.add(o); }
    // الدركسون: جلد وخياطة وثلاث أذرع وأزرار وشعار سادة
    const H = new T.Group(), R = new T.Group(), r = K.w[4], W = {}, aw = (k, e) => (W[k] ??= []).push(e); H.position.set(...K.w.slice(0, 3)); H.rotation.x = (90 - K.w[3]) * RAD; H.add(R); H.userData.R = R;
    { const e = new T.TorusGeometry(r - .015, .0155, 14, 64), P = e.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getY(i), P.getX(i)), k = 1 + .16 * Math.max(0, 1 - Math.abs(Math.sin(a) - .25) * 3); P.setZ(i, P.getZ(i) * k); } aw('top', e); } for (const a of [.35, PI - .35, -.55, PI + .55]) aw('blk', new T.TorusGeometry(.0158, .0012, 5, 20).rotateX(PI / 2).translate(r - .015, 0, 0).rotateZ(a)); aw('sti', new T.TorusGeometry(r - .03, .0012, 4, 64).translate(0, 0, .003));
    aw('mid', rbox(.15, .125, .06, .028, 0, -.006, .004)); aw('mid', rbox(.11, .07, .05, .022, 0, -.045, .002)); aw('chr', new T.TorusGeometry(.021, .0022, 6, 30).scale(1.25, .85, 1).translate(0, .008, .035)); aw('chr', rbox(.012, .03, .004, .0018, 0, .008, .035));
    for (const s of [-1, 1]) { aw('mid', rbox(.1, .046, .022, .01, s * .112, .004, -.004)); aw('trim', rbox(.095, .006, .006, .002, s * .112, -.019, .008)); aw('blk', rbox(.052, .034, .01, .004, s * .105, .004, .0075)); for (let i = 0; i < 4; i++) aw('sti', rbox(.008, .0025, .002, .0008, s * (.094 + (i % 2) * .022), .012 - (i >> 1) * .016, .013)); aw('trim', rbox(.028, .1, .014, .006, s * .035, -.115, -.003, 0, s * .12)); }
    for (const k in W) R.add(new T.Mesh(join(W[k]), M[k])); g.add(H); return { g, H };
  }

  // ---- الأجهزة: لوحات مشتركة تنتقل للسيارة اللي تسوقها
  let G, HD = null, car = null, C, K, W, cab, cl, sc, bt, mr, bl = [], rt, rt2, mcam, cc, cx, sx, bx, clT, scT, btT, hub, blink = 0, bOn = 0, fr = 0, steer = 0, nd = [0, 0], held = 0, RI = null, scW = 640, lx, lcT, acOn = 0, oldK = '', inside = 0, horn = null, startT = 0, odo = 0, sigA = 0, trip = 0, alt = 0;
  const S = { off: 0, sig: 0, haz: 0, lt: 0, win: 0, w: 0 };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return [c, c.getContext('2d'), t]; };
  const pane = (q, m, o = .002) => { const g = new T.PlaneGeometry(q[3], q[4]).translate(0, 0, o); return new T.Mesh(face(g, q), m); };
  function init(g) {
    G = g; let a; [a, cx, clT] = cv(768, 292); [a, sx, scT] = cv(640, 352); [a, bx, btT] = cv(512, 184); [a, lx, lcT] = cv(256, 220); rt = new T.WebGLRenderTarget(640, 140, { type: T.HalfFloatType }); rt2 = new T.WebGLRenderTarget(364, 200, { type: T.HalfFloatType }); mcam = new T.PerspectiveCamera(13, 4, 2.9, 7000); mcam.up.set(0, 0, 1); fit(G.car());
    try { odo = +localStorage.getItem('aja-odo') || 0; } catch { } addEventListener('keydown', e => { if (Dev.typing(e) || Life.on || e.repeat || $('hud').hidden) return; if (e.code === 'KeyK') honk(1); if (e.code === 'KeyO') act('lt'); if (e.code === 'Comma') act('l'); if (e.code === 'Period') act('r'); }); addEventListener('keyup', e => { if (e.code === 'KeyK') honk(0); }); addEventListener('pointerup', () => honk(0)); addEventListener('blur', () => honk(0));
  }
  function fit(c) {
    if (!G || !c || c === car) return; RI = null; cab?.removeFromParent(); cab?.traverse(o => o.geometry?.dispose()); car = c; C = CARS[G.which()]; K = SPEC[C.model]; W = null; cab = null; S.win = S.w = 0; S.sig = S.haz = 0; S.off = 0; if (!K || !c.steerW) return;
    cab = new T.Group(); W = c.steerW; if (K.real) { if (!Inside.ready(C.model)) { Inside.load(C.model).then(() => { if (car === c) { car = null; fit(c); } }, () => { }); cab = null; return; } RI = Inside.build(C, G.env, K, scT, lcT); W = RI.H; HD = null; { const me = RI; DHands.load().then(() => { if (RI === me) HD = DHands.build(me, C, G.env); }, () => { }); } cab.add(RI.g); cl = RI.cl; sc = RI.sc; bt = null;  } if (!K.sc) return; { const q = Math.round(clamp(352 * K.sc[3] / K.sc[4], 480, 900)); if (K.sc && q !== scW) { scW = q; sx.canvas.width = q; scT.dispose(); } } const B = (t, k = 1) => new T.MeshBasicMaterial({ map: t, color: new T.Color(k, k, k), side: T.DoubleSide }), blk = new T.MeshStandardMaterial({ color: 0x08090a, roughness: .3, envMap: G.env, envMapIntensity: .3 });
    if (!RI) { cl = pane(K.cl, B(clT)); sc = pane(K.sc, B(scT, .92)); bt = pane(K.bt, B(btT, .85)); cab.add(cl, sc, bt); cab.add(new T.Mesh(join([...(K.dash ? [] : [face(rbox(K.sc[3] + .016, K.sc[4] + .014, .016, .006, 0, 0, -.0075), K.sc), face(rbox(K.cl[3] + .01, K.cl[4] + .01, .012, .005, 0, 0, -.0055), K.cl)]), face(rbox(K.bt[3] + .012, K.bt[4] + .012, .014, .006, 0, 0, -.0065), K.bt)]), blk)); }
    // المرايا: الوسط ياخذ نص الصورة، وكل جنب ياخذ طرفها. والصورة معكوسة
    mr = new T.MeshBasicMaterial({ map: rt.texture, side: T.DoubleSide, color: new T.Color(.88, .9, .93) }); const glass = (q, u0, u1, v0, v1, yaw = 0) => { const g = new T.ShapeGeometry(rr(q[3], q[4], Math.min(q[3], q[4]) * .3), 6), P = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < P.count; i++) u.setXY(i, lerp(u1, u0, P.getX(i) / q[3] + .5), lerp(v0, v1, P.getY(i) / q[4] + .5)); g.translate(0, 0, .004); g.rotateX((90 - (yaw ? 0 : q[5])) * RAD).rotateZ(yaw * RAD).translate(q[0], q[1], q[2]); cab.add(new T.Mesh(g, mr)); };
    glass(K.mr, .2, .8, .15, .85); glass(K.sm, .6, 1, 0, 1, K.sm[5]); glass([-K.sm[0], ...K.sm.slice(1)], 0, .4, 0, 1, -K.sm[5]);
    // الفلشرات من برا
    bl = c.turn || [];
    hub = new T.Mesh(new T.SphereGeometry(.075, 10, 8), new T.MeshBasicMaterial({ visible: false })); hub.position.set(K.w[0], K.w[1], K.w[2]); cab.add(hub); c.g.add(cab); cab.visible = false; oldK = '';
  }
  // ---- الأزرار
  const BT = [['eng', 'المحرك'], ['l', 'يسار'], ['haz', 'رباعي'], ['r', 'يمين'], ['lt', 'الأنوار'], ['win', 'القزاز'], ['belt', 'الحزام'], ['map', 'الخريطة']];
  function act(k) {
    G.blip(k === 'eng' ? 240 : 420); navigator.vibrate?.(8);
    if (k === 'eng') { if (S.off) start(); else if (G.body().v.length() > 1.5) G.say('وقّف أول'); else { S.off = 1; startT = 0; } } if (k === 'l') S.sig = S.sig === -1 ? 0 : -1; if (k === 'r') S.sig = S.sig === 1 ? 0 : 1; if (k === 'haz') S.haz = S.haz ? 0 : 1; if (k === 'l' || k === 'r' || k === 'haz') { blink = 0; sigA = 0; }
    if (k === 'lt') { S.lt = (S.lt + 1) % 3; G.say('الأنوار: ' + ['تلقائي', 'شغّالة', 'طافية'][S.lt]); } if (k === 'win') S.win = S.win ? 0 : 1; if (k === 'belt') Law.buckle(!Law.belt); if (k === 'map') Nav.show(true); oldK = '';
  }
  function start() { if (!S.off || startT) return; startT = .9; }
  function menu() { Jobs.sheet('أزرار السيارة', [...BT.map(([k, n]) => [n, () => { act(k); if (k !== 'map') menu(); else $('sheet').classList.remove('on'); }, state(k)]), ...(Garage.lamps() ? [['كشافات البر', () => { $('bAux').click(); menu(); }, Garage.aux ? 'شغّالة' : 'طافية']] : []), ['البوري', () => { honk(1); setTimeout(() => honk(0), 350); }]]); }
  const state = k => ({ eng: S.off ? 'طافي' : 'شغّال', l: S.sig < 0 ? 'شغّال' : '', r: S.sig > 0 ? 'شغّال' : '', haz: S.haz ? 'شغّال' : '', lt: ['تلقائي', 'شغّالة', 'طافية'][S.lt], win: S.win ? 'مفتوح' : 'مسكّر', belt: Law.belt ? 'مربوط' : 'مفتوح', map: '' })[k];
  function honk(on) { if (!on) { if (horn) { const q = horn; horn = null; q.g.gain.setTargetAtTime(0, q.a.currentTime, .02); setTimeout(() => q.L.forEach(o => o.stop()), 200); } return; } const a = G.audio?.(); if (!a || horn) return; const g = a.createGain(), f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = .5; g.gain.value = 0; g.gain.setTargetAtTime(.22, a.currentTime, .012); f.connect(g).connect(G.fx()); const B = { lc300: [349, 440], hilux: [392, 494], lexus: [370, 466] }[C.model] || [415, 523]; horn = { a, g, L: B.map(h => { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(); return o; }) }; }
  // ضغطة على الشاشة (أو نص الشاشة إذا الماوس ممسوك): ترجع true إذا لقت زر
  const ray = new T.Raycaster(), v2 = new T.Vector2(), v3 = new T.Vector3();
  function tap(nx, ny, touch) {
    if (!inside || !cab?.visible) return false; v2.set(nx, ny); G.cam.updateMatrixWorld(); cab.updateWorldMatrix(true, true); ray.setFromCamera(v2, G.cam); if (RI) return tapReal(touch); const h = ray.intersectObjects([bt, sc, hub, cl], false)[0]; if (!h) return false;
    if (h.object === hub) { honk(1); if (touch) setTimeout(() => honk(0), 260); return true; } if (h.object === sc) { G.blip(500); Nav.show(true); return true; } if (h.object === cl) { trip ^= 1; G.blip(360); return true; }
    const px = K.bt[3] / h.distance / (2 * Math.tan(G.cam.fov * RAD / 2)) * Dev.H() / 4; if (touch && px < 34) { menu(); return true; } const k = BT[Math.min(3, h.uv.x * 4 | 0) + (h.uv.y < .5 ? 4 : 0)]; act(k[0]); return true;
  }
  // داخلية حقيقية: كل زر بمكانه بالموديل
  function tapReal(touch) {
    const hs = ray.intersectObjects([...RI.hits, sc, hub, cl], false), off = o => ray.ray.distanceToPoint(o.getWorldPosition(v3)); let h = hs[0]; if (h?.object.userData.k) for (const q of hs) if (q.object.userData.k && off(q.object) < off(h.object)) h = q; /* الأزرار المتداخلة: الأقرب لمكان الضغطة */ if (!h) { if (touch && ray.ray.direction.clone().applyQuaternion(G.body().q.clone().invert()).z < -.28) { menu(); return true; } return false; }
    if (h.object === hub) { honk(1); if (touch) setTimeout(() => honk(0), 260); return true; } if (h.object === sc) { G.blip(500); Nav.show(true); return true; } if (h.object === cl) { trip ^= 1; G.blip(360); return true; }
    const k = h.object.userData.k, px = .05 / h.distance / (2 * Math.tan(G.cam.fov * RAD / 2)) * Dev.H(); if (touch && px < 30) { menu(); return true; } RI.press(k); if (k === 'ac') { acOn = (acOn + 1) % 4; Snd.click?.(); G.blip(300); G.say(acOn ? 'المكيف على ' + acOn : 'المكيف طافي'); return true; } if (k === 'wip' || k === 'gear' || k === 'door') { G.blip(260); G.say({ wip: 'المسّاحات: الجو صحو', gear: 'القير أوتوماتيك', door: 'للنزول اضغط زر النزول' }[k]); return true; } act(k); return true;
  }
  // شاشة العدادات الصغيرة بين الساعتين
  function lcd() {
    const x = lx, b = G.body(), f = clamp((Life.S?.fuel ?? 40) / 60, 0, 1), on = bOn && (S.haz || S.sig), c = '#9fd2ff'; x.fillStyle = '#04070c'; x.fillRect(0, 0, 256, 220); if (S.off && !startT) { lcT.needsUpdate = true; return; }
    if (Inside.DIAL[C.model]?.[6]) { // اللكزس: يسار ويمين العداد
      x.save(); x.scale(1, .84); arrow(x, 30, 34, -1, on && (S.haz || S.sig < 0) ? '#25e06a' : '#101a16', 1.2); arrow(x, 226, 34, 1, on && (S.haz || S.sig > 0) ? '#25e06a' : '#101a16', 1.2); tx(x, G.gear?.() ?? 'D', 30, 96, F(40), '#fff'); tx(x, !Law.belt ? 'الحزام' : b.hb ? 'الجلنط' : beamOn() ? 'النور' : '', 30, 150, F(19), !Law.belt || b.hb ? '#ff5040' : '#46c2ff'); tx(x, Math.floor(trip ? odo - t0 : odo + km0()), 34, 205, F(19), c); tx(x, 'بنزين', 226, 96, F(18), c); for (let i = 0; i < 6; i++) { x.fillStyle = i < Math.ceil(f * 6) ? f < .15 ? '#ff5040' : c : '#15212e'; x.fillRect(204, 220 - i * 18, 40, 12); } x.restore(); lcT.needsUpdate = true; return; }
    arrow(x, 34, 30, -1, on && (S.haz || S.sig < 0) ? '#25e06a' : '#101a16', 1.3); arrow(x, 222, 30, 1, on && (S.haz || S.sig > 0) ? '#25e06a' : '#101a16', 1.3); tx(x, G.gear?.() ?? 'D', 128, 34, F(46), '#fff');
    const w = [[!Law.belt, 'الحزام', '#ff5040'], [b.hb, 'الجلنط', '#ff5040'], [b.dmg > .35, 'المحرك', '#ffb020'], [f < .15, 'بنزين', '#ffb020'], [beamOn(), 'النور', '#46c2ff']].filter(q => q[0]).slice(0, 3); w.forEach((q, i) => tx(x, q[1], 128 + (i - (w.length - 1) / 2) * 78, 86, F(23), q[2])); tx(x, (trip ? (odo - t0).toFixed(1) : Math.floor(odo + km0())) + ' km', 128, 136, F(34), c);
    for (let i = 0; i < 8; i++) { x.fillStyle = i < Math.ceil(f * 8) ? f < .15 ? '#ff5040' : c : '#15212e'; x.fillRect(58 + i * 19, 176, 14, 22); } tx(x, 'E', 36, 188, F(24), c); tx(x, 'F', 224, 188, F(24), c); lcT.needsUpdate = true;
  }
  // ---- الرسم
  const F = (n, b = 700) => `${b} ${n}px "IBM Plex Sans Arabic",system-ui,sans-serif`, tx = (x, s, X, Y, f, c, al = 'center') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.textBaseline = 'middle'; x.fillText(s, X, Y); };
  const arrow = (x, X, Y, d, c, s = 1) => { x.fillStyle = c; x.beginPath(); x.moveTo(X + d * 17 * s, Y); x.lineTo(X, Y - 15 * s); x.lineTo(X, Y - 6 * s); x.lineTo(X - d * 15 * s, Y - 6 * s); x.lineTo(X - d * 15 * s, Y + 6 * s); x.lineTo(X, Y + 6 * s); x.lineTo(X, Y + 15 * s); x.fill(); };
  function dial(x, X, Y, R, v, max, step, sub, unit, red, col) {
    const a0 = PI * .78, a1 = PI * 2.22, A = q => lerp(a0, a1, clamp(q / max, 0, 1.02)); let g = x.createRadialGradient(X, Y, R * .3, X, Y, R); g.addColorStop(0, '#0b0d11'); g.addColorStop(.86, '#12161c'); g.addColorStop(1, '#05060a'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); x.lineWidth = 3; x.strokeStyle = '#8b939c'; x.stroke();
    if (red) { x.lineWidth = 8; x.strokeStyle = '#d2261c'; x.beginPath(); x.arc(X, Y, R - 9, A(red), A(max)); x.stroke(); } x.lineWidth = 7; x.strokeStyle = col + '66'; x.beginPath(); x.arc(X, Y, R - 9, a0, A(v)); x.stroke();
    for (let q = 0; q <= max + .001; q += step / sub) { const big = Math.abs(q / step - Math.round(q / step)) < .01, a = A(q), c = Math.cos(a), s = Math.sin(a), r = R - 5, l = big ? 17 : 9; x.lineWidth = big ? 3.5 : 1.8; x.strokeStyle = red && q >= red - .01 ? '#ff5a48' : '#eef2f5'; x.beginPath(); x.moveTo(X + c * r, Y + s * r); x.lineTo(X + c * (r - l), Y + s * (r - l)); x.stroke(); if (big) tx(x, Math.round(q), X + c * (R - 37), Y + s * (R - 37), F(R > 110 ? 20 : 18), '#f2f5f7'); }
    tx(x, unit, X, Y + R * .42, F(14, 500), '#9aa6b2'); const a = A(v), c = Math.cos(a), s = Math.sin(a); x.strokeStyle = '#ff3b22'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - c * 20, Y - s * 20); x.lineTo(X + c * (R - 22), Y + s * (R - 22)); x.stroke(); x.lineCap = 'butt'; x.fillStyle = '#1b2027'; x.beginPath(); x.arc(X, Y, 17, 0, 7); x.fill(); x.strokeStyle = '#596069'; x.lineWidth = 2; x.stroke();
  }
  function cluster(kmh, rpm, red, top) {
    const x = cx, b = G.body(), L = Life, f = Math.max(0, Math.min(1, (L.S?.fuel ?? 40) / 60)); x.fillStyle = '#020304'; x.fillRect(0, 0, 768, 292); if (S.off && !startT) { tx(x, 'المحرك طافي', 384, 130, F(30), '#5c6670'); tx(x, 'ادعس بنزين أو اضغط زر المحرك', 384, 172, F(18, 500), '#49525b'); clT.needsUpdate = true; return; }
    const col = { lexus: '#ff5a3c', lc300: '#5fc7ff', hilux: '#4fd1a5' }[C.model] || '#4aa8ff'; dial(x, 146, 146, 138, rpm / 1000, Math.ceil(red / 1000) + 1, 1, 4, 'x1000 rpm', red / 1000, col); dial(x, 622, 146, 138, kmh, top, top > 200 ? 40 : 20, 4, 'km/h', 0, col);
    const g = G.gear?.() ?? 'D'; tx(x, g, 384, 62, F(50), '#fff'); tx(x, Math.round(kmh), 384, 126, F(58), '#fff'); tx(x, 'كم/س', 384, 166, F(16, 500), '#9aa6b2'); tx(x, (trip ? 'TRIP ' + (odo - t0).toFixed(1) : 'ODO ' + Math.floor(odo + km0())) + ' km', 384, 196, F(17, 500), '#c9d2da');
    // بنزين وحرارة
    for (const [X, v, n, lo] of [[318, f, '⛽', .15], [450, .48 + (b.dmg || 0) * .5, '🌡', 0]]) { x.fillStyle = '#20262d'; x.fillRect(X - 44, 222, 88, 9); x.fillStyle = (lo ? v < lo : v > .85) ? '#ff4630' : '#dfe6ec'; x.fillRect(X - 44, 222, 88 * v, 9); tx(x, n, X, 248, F(17), '#dfe6ec'); }
    const on = bOn && (S.haz || S.sig); arrow(x, 300, 26, -1, on && (S.haz || S.sig < 0) ? '#25e06a' : '#16211a'); arrow(x, 468, 26, 1, on && (S.haz || S.sig > 0) ? '#25e06a' : '#16211a');
    const I = [[!Law.belt, 'الحزام', '#ff3b28'], [b.hb, 'الجلنط', '#ff3b28'], [b.dmg > .35, 'المحرك', '#ffb020'], [beamOn(), 'النور', '#46c2ff'], [b.dr > 0, b.dr > 1 ? '4L' : '4H', '#35e07c'], [f < .15, 'بنزين', '#ffb020']].filter(q => q[0]); let X = 384 - (I.length - 1) * 31; for (const q of I) { tx(x, q[1], X, 276, F(15), q[2]); X += 62; } clT.needsUpdate = true;
  }
  const km0 = () => { const i = G.which(), m = Life.active && Life.S?.meta?.[i]; return m?.km ? m.km * 1000 : BASE[i]; }, BASE = [41230, 68412, 9120, 187650, 96380, 112040]; let t0 = 0, baseHead = 0; const beamOn = () => S.lt === 1 || !S.lt && baseHead > 1;
  function screen(rev) {
    const x = sx, mw = scW - 190, tx0 = mw + 95; if (S.off && !startT) { x.fillStyle = '#030405'; x.fillRect(0, 0, scW, 352); scT.needsUpdate = true; return; } x.fillStyle = '#10151b'; x.fillRect(0, 0, scW, 352);
    const m = $('mapv'); if (m.width > 2) { const k = Math.max(mw / m.width, 352 / m.height), w = mw / k, h = 352 / k; x.drawImage(m, (m.width - w) / 2, Math.max(0, m.height - h - m.height * .02), w, h, 0, 0, mw, 352); } const e = $('mapeta'); if (!e.hidden) { x.fillStyle = '#0f7a4de8'; x.fillRect(0, 306, mw, 46); tx(x, e.textContent, mw / 2, 330, F(24), '#fff'); }
    x.fillStyle = '#171d25'; x.fillRect(mw, 0, 190, 352); const h = Life.S?.h ?? 12, H = h | 0, t = ((H + 11) % 12 + 1) + ':' + String((h - H) * 60 | 0).padStart(2, '0'); tx(x, t, tx0, 48, F(44), '#fff'); tx(x, H < 12 ? 'صباحًا' : 'مساءً', tx0, 84, F(17, 500), '#9fb0c0'); const tp = Math.round(29 + 10 * Math.sin((h - 9) / 24 * PI * 2)); tx(x, tp + '°', tx0, 132, F(38), '#ffcf6b'); tx(x, 'برا', tx0, 162, F(16, 500), '#9fb0c0');
    const l = Law.tick.l; if (l) { x.fillStyle = '#d3251d'; x.beginPath(); x.arc(tx0, 232, 42, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(tx0, 232, 32, 0, 7); x.fill(); tx(x, l, tx0, 234, F(l > 99 ? 27 : 32), '#111'); } tx(x, 'اضغط للخريطة', tx0, 320, F(17, 500), '#7f93a6'); scT.needsUpdate = true;
  }
  function strip() {
    const k = [S.off, S.sig, S.haz, S.lt, S.win, Law.belt, bOn, startT > 0].join(); if (k === oldK) return; oldK = k; const x = bx; x.fillStyle = '#07080a'; x.fillRect(0, 0, 512, 184);
    BT.forEach(([n, name], i) => { const X = (i % 4) * 128, Y = (i >> 2) * 92, on = { eng: !S.off, l: S.sig < 0 && bOn, r: S.sig > 0 && bOn, haz: S.haz && bOn, lt: S.lt === 1, win: S.win, belt: Law.belt }[n], c = on ? n === 'eng' || n === 'belt' ? '#35e07c' : n === 'haz' ? '#ff4630' : '#ffb640' : '#dfe5ea', g = x.createLinearGradient(0, Y, 0, Y + 92); g.addColorStop(0, '#2b2f35'); g.addColorStop(1, '#15181c'); x.fillStyle = g; x.beginPath(); x.roundRect ? x.roundRect(X + 4, Y + 4, 120, 84, 12) : x.rect(X + 4, Y + 4, 120, 84); x.fill(); x.strokeStyle = on ? c : '#3c424a'; x.lineWidth = 2; x.stroke();
      const cX = X + 64, cY = Y + 34; x.strokeStyle = x.fillStyle = c; x.lineWidth = 4; if (n === 'l' || n === 'r') arrow(x, cX, cY, n === 'l' ? -1 : 1, c, 1.1); else if (n === 'haz') { x.beginPath(); x.moveTo(cX, cY - 19); x.lineTo(cX + 21, cY + 15); x.lineTo(cX - 21, cY + 15); x.closePath(); x.stroke(); } else if (n === 'eng') { x.beginPath(); x.arc(cX, cY + 2, 15, -PI * .3, PI * 1.3); x.stroke(); x.beginPath(); x.moveTo(cX, cY - 18); x.lineTo(cX, cY); x.stroke(); } else if (n === 'lt') { x.beginPath(); x.arc(cX + 2, cY, 14, -PI / 2, PI / 2); x.closePath(); x.fill(); for (const q of [-9, 0, 9]) { x.beginPath(); x.moveTo(cX - 5, cY + q); x.lineTo(cX - 24, cY + q + 4); x.stroke(); } } else if (n === 'win') { x.strokeRect(cX - 20, cY - 16, 40, 32); x.beginPath(); x.moveTo(cX - 20, cY + (S.win ? 9 : -3)); x.lineTo(cX + 20, cY + (S.win ? 9 : -3)); x.stroke(); } else if (n === 'belt') { x.beginPath(); x.arc(cX, cY - 11, 7, 0, 7); x.fill(); x.beginPath(); x.moveTo(cX - 14, cY + 18); x.quadraticCurveTo(cX - 13, cY, cX, cY); x.quadraticCurveTo(cX + 13, cY, cX + 14, cY + 18); x.stroke(); x.beginPath(); x.moveTo(cX + 9, cY + 1); x.lineTo(cX - 9, cY + 18); x.stroke(); } else { x.beginPath(); x.arc(cX, cY - 5, 12, PI * .8, PI * .2); x.lineTo(cX, cY + 18); x.closePath(); x.stroke(); } tx(x, name, cX, Y + 70, F(20), c); }); btT.needsUpdate = true;
  }
  // المراية: نفس الشارع من ورا، وصورة صغيرة كل كم فريم. وبالريوس تصير الشاشة كاميرا خلفية
  function mirror(lv, rev) {
    const m = sc.material, back = rev; if (back !== (m.map === rt2.texture)) { m.map = back ? rt2.texture : scT; m.needsUpdate = true; } if (lv > 2 && !back || fr % (Dev.pc ? [2, 2, 4, 6, 8] : [3, 4, 7, 9, 12])[lv]) return;
    rev = rev && (lv > 2 || (alt ^= 1)); const t2 = rev ? rt2 : rt;
    const b = G.body(), R = G.R, q = rev ? [0, C.L[1] - .12, C.deck - .1] : [0, K.mr[1], K.mr[2]]; mcam.position.set(...q).applyQuaternion(b.q).add(b.p); mcam.up.set(0, 0, 1).applyQuaternion(b.q); const t = new T.Vector3(q[0], q[1] - 10, q[2] - (rev ? 4.5 : .35)).applyQuaternion(b.q).add(b.p); mcam.fov = rev ? 62 : 17; mcam.near = rev ? .05 : -C.L[1] + .2; mcam.aspect = rev ? 1.82 : 4.57; mcam.updateProjectionMatrix(); mcam.lookAt(t);
    const v = car.g.visible, o = R.getRenderTarget(), s = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false; car.g.visible = false; R.setRenderTarget(t2); R.clear(); R.render(G.scene, mcam); R.setRenderTarget(o); car.g.visible = v; R.shadowMap.needsUpdate = s;
  }
  // تنادى قبل الرسم. on: تسوق، inn: الكاميرا داخل
  function tick(dt, on, inn, lv) {
    if (!G) return; if (G.car() !== car) fit(G.car()); const b = G.body(); if (!K || !cab) { inside = 0; return; } fr++; inside = on && inn ? 1 : 0; if (car.dI) car.dI.value = inside; if (!on) { S.off = 0; startT = 0; S.sig = 0; if (horn) honk(0); }
    if (startT > 0 && (startT -= dt) <= 0) { startT = 0; S.off = 0; oldK = ''; }
    // الدركسون: أكثر من لفة بالوقوف، ولمسات بسيطة بالسرعة
    steer += (b.steer - steer) * Math.min(1, dt * 14); if (W) W.userData.R.rotation.z = steer * 7.2;
    const sp = on ? Math.abs(b.v.dot(new T.Vector3(0, 1, 0).applyQuaternion(b.q))) : 0; odo += sp * dt / 1000; t0 ||= odo; if (fr % 1800 === 0) try { localStorage.setItem('aja-odo', odo.toFixed(2)); } catch { }
    // الإشارات ترجع لحالها بعد اللفة
    if (S.sig && !S.haz) { const k = -S.sig * b.steer; if (k > .12) sigA = 1; else if (sigA && k < .03 && sp > 1.5) { S.sig = 0; sigA = 0; oldK = ''; } } if (S.sig || S.haz) { const was = bOn; blink += dt; bOn = blink % .76 < .4 ? 1 : 0; if (bOn !== was && inside) G.tickS?.(bOn); } else bOn = 0; bl.forEach((m, i) => m.visible = !!bOn && (S.haz || S.sig === (i ? 1 : -1)));
    if (Math.abs(S.win - S.w) > .001) { S.w += clamp(S.win - S.w, -dt * .5, dt * .5); for (const o of car.glasses) if (o.userData.k === 'l1') o.position.z = -S.w * .5; }
    cab.visible = !!inside; if (RI) { for (const o of car.cabin) o.visible = !inside; if (car.steerW) car.steerW.visible = !inside; } if (car.dash) car.dash.visible = !!on; if (!inside) return;
    const q = Snd.SET[G.which()], x = clamp((Math.max(b.rpm, (b.rev || 0) * (G.idle?.() ? .7 : 0)) - .17) / .83, 0, 1), rpm = S.off ? startT ? 260 + Math.random() * 90 : 0 : q.lo + x * (q.red - q.lo), top = (b.C.vmax || C.vmax) * 3.6 > 215 ? 280 : 220; nd[0] += (rpm - nd[0]) * Math.min(1, dt * 11); nd[1] += (sp * 3.6 - nd[1]) * Math.min(1, dt * 16);
    const rev = G.gear()[0] === 'R' && !S.off; if (RI) { RI.nr(nd[0]); RI.ns(nd[1]); RI.tick(dt, S.sig, rev, S.off && !startT); HD?.tick(dt, steer * 7.2); Inside.night.value += ((beamOn() && !S.off ? 1 : S.off ? 0 : .12) - Inside.night.value) * Math.min(1, dt * 4); if (fr % 6 === 0) lcd(); } else if (fr % (lv > 2 ? 4 : 2) === 0) cluster(nd[1], nd[0], q.red, top); if (fr % (lv > 2 ? 30 : 10) === 1 && !rev) screen(); if (!RI) strip(); mirror(lv, rev);
  }
  return { prep, wheelOf, dash, init, fit, tick, tap, act, menu, honk, start, SPEC, S, get off() { return S.off; }, get K() { return K; }, beam(v) { baseHead = v; return Life.on || !S.lt ? v : S.lt === 1 ? Math.max(v, 330) : 0; }, _: { get HD() { return HD; }, get cab() { return cab; }, get rt() { return rt; } } };
})();
