// دهان الشوارع لكل المدن: كل خط مستطيل يعرف عرضه، ومن بعيد يعرض لين بكسل ويخف لونه بنفس النسبة، فما ينقّط ولا يرمش.
// المقاسات بـ docs/real.md
const RoadPaint = (() => {
  const T = THREE, W = [.86, .85, .8], Y = [.83, .5, .05], ST = 4.9, SW = .5, NEAR = 18, NP = 13, LANE = 4.6;
  const U = { px: { value: .003 }, n: { value: 0 }, p: { value: new T.Vector3() }, f: { value: new T.Vector3(0, 1, 0) } }; let mat, eyeM;
  const mats = () => {
    mat = GFX.std({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, roughness: .7 }, 'm_asph', { s: 3.2, a: .22, big: .1, n: .5, x: 'float gw=texture2D(gD,gW.xy*.21).g/.0492;diffuseColor.a*=vA*(1.-.78*smoothstep(1.05,1.7,gw*(.55+.45*g2.r)));' });
    const was = mat.onBeforeCompile; mat.onBeforeCompile = s => {
      was(s); s.uniforms.uPx = U.px; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;');
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 rc;attribute vec2 cn;varying float vA;uniform float uPx;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vA=1.;if(rc.x>0.){vec3 e=position-cameraPosition;float D=max(length(e),.5),la=D*uPx/projectionMatrix[1][1],lo=la*D/max(abs(e.z),.6);vec2 d=normalize(e.xy+vec2(1e-4));
        vec2 ft=sqrt(d*d*lo*lo+d.yx*d.yx*la*la)*.6,h=max(rc.xy,min(ft,max(rc.zw,rc.xy)));transformed.xy+=cn*h;vA=rc.x/h.x*rc.y/h.y;}`);
    }; mat.customProgramCacheKey = () => 'rpaint'; GFX.lit(mat);
    // عيون القطط: ترجّع نور كشافات سيارتك بس، فما تلمع إلا قدامك
    eyeM = new T.MeshLambertMaterial({ color: 0xffffff }); eyeM.onBeforeCompile = s => { s.uniforms.uN = U.n; s.uniforms.uP = U.p; s.uniforms.uF = U.f; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vL;uniform vec3 uP,uF;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec3 e=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz-uP;float d=length(e);vL=smoothstep(.86,.97,dot(e/max(d,.1),uF))*smoothstep(95.,25.,d)*smoothstep(2.,6.,d);transformed*=1.+.018*d*vL;}'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL;uniform float uN;').replace('#include <opaque_fragment>', 'outgoingLight+=vColor*(vL*uN*3.2);\n#include <opaque_fragment>'); };
  };
  function make(z) {
    const P = [], C = [], R = [], K = [], I = [], E = [];
    const vt = (x, y, c, r, k) => { P.push(x, y, z); C.push(...c); R.push(...r); K.push(...k); };
    // مستطيل: (kx، ky) أقصى نص عرض يوصله من بعيد = نص المسافة بين التكرار
    const rect = (x0, y0, x1, y1, c = W, kx = .6, ky = .6) => { const X = (x0 + x1) / 2, Yc = (y0 + y1) / 2, r = [Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, kx, ky], b = P.length / 3; if (r[0] < .01 || r[1] < .01) return; for (const k of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) vt(X, Yc, c, r, k); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const poly = L => { const b = P.length / 3, v = L.map(p => new T.Vector2(...p)); if (T.ShapeUtils.isClockWise(v)) { v.reverse(); } for (const p of v) vt(p.x, p.y, W, [0, 0, 0, 0], [0, 0]); for (const t of T.ShapeUtils.triangulateShape(v, [])) I.push(...t.map(i => b + i)); };
    const along = (v, o, w, a, b, c, k = .6) => v ? rect(o - w, a, o + w, b, c, .6, k) : rect(a, o - w, b, o + w, c, k, .6), eye = (v, o, a, c) => E.push([v ? o : a, v ? a : o, c]);
    const dash = (v, o, a, b, c) => { const n = Math.max(1, Math.floor((b - a + 6) / 9)), s = (b - a - (n * 9 - 6)) / 2; for (let i = 0; i < n; i++) { const q = a + s + i * 9; along(v, o, .075, q, q + 3, c, 4.5); if (i < n - 1) eye(v, o, q + 6, c); } };
    const solid = (v, o, a, b, c) => { along(v, o, .075, a, b, c); for (let q = a + 3; q < b - 1; q += 6) eye(v, o + (v ? .16 : 0), q + .01, c); };
    // طريق بين تقاطعين. v: عمودي، o: نصه، main: مسارين كل جهة، med: فيه جزيرة
    function road(v, o, a, b, main, med) {
      const s = ST + SW, A = a + s, D = b - s, L = Math.min(NEAR, (D - A) / 3);
      if (!med) { if (main) for (const q of [-.14, .14]) along(v, o + q, .06, A, D, Y); else { solid(v, o, A, A + L, Y); solid(v, o, D - L, D, Y); dash(v, o, A + L + 3, D - L - 3, Y); } if (main) for (let q = A + 6; q < D; q += 12) eye(v, o, q, Y); }
      if (main) for (const k of [-1, 1]) { const fwd = v ? k > 0 : k < 0, q = o + k * LANE; if (fwd) { dash(v, q, A - 1, D - L - 3, W); solid(v, q, D - L, D, W); } else { dash(v, q, A + L + 3, D + 1, W); solid(v, q, A, A + L, W); } }
    }
    // سهم: محلي (يمين، قدام)، الطول ٣ متر
    const HEAD = (x, y, a, w = .36, l = .95) => { const c = Math.cos(a), s = Math.sin(a), r = (u, t) => [x + u * c + t * s, y - u * s + t * c]; return [r(-w, 0), r(w, 0), r(0, l)]; }, SH = .085;
    function arrow(go, put) { const [st, rt, lf] = go; poly([[-SH, 0], [SH, 0], [SH, st ? 2.9 : 2.1], [-SH, st ? 2.9 : 2.1]].map(put)); if (st) poly(HEAD(0, 2.9, 0).map(put));
      for (const [ok, k] of [[rt, 1], [lf, -1]]) if (ok) { const y = st ? 1.25 : 2.1, L = [], M = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2, x = k * .5 * (1 - Math.cos(a)), q = y + .5 * Math.sin(a), nx = Math.cos(a) * SH, ny = Math.sin(a) * SH; L.push([x - k * nx, q + ny]); M.unshift([x + k * nx, q - ny]); } poly([...L, ...M].map(put)); poly(HEAD(k * .5, y + .5, k * Math.PI / 2, .34, .75).map(put)); } }
    // ذراع تقاطع: o بعد حافة التقاطع، w نص عرض الشارع، وgo = سيدا، يمين، يسار للي داخل
    function arm(X, Yc, dx, dy, o, w, { med, main, go }) {
      const v = dy !== 0, rx = dy, ry = -dx, at = (r, d) => [X + dx * d - rx * r, Yc + dy * d - ry * r], box = (r0, r1, d0, d1, k = .6) => { const [a, b] = at(r0, o + d0), [c, e] = at(r1, o + d1); rect(Math.min(a, c), Math.min(b, e), Math.max(a, c), Math.max(b, e), W, v ? k : .6, v ? .6 : k); };
      const sp = w - .45, n = Math.round(2 * sp - .5) + 1, pt = (2 * sp - .5) / (n - 1); for (let i = 0; i < n; i++) { const a = -sp + i * pt; box(a, a + .5, .9, 3.7, pt / 2); } // ممشى المشاة: من الرصيف للرصيف، كلها نفس العرض
      box(med || (main ? .3 : .16), w - .5, ST, ST + SW); const L = main ? [[((med || .2) + LANE) / 2, [go[0], 0, go[2]]], [(LANE + w - .45) / 2, [go[0], go[1], 0]]] : [[(w - .45) / 2, go]];
      for (const [r, g] of L) { const q = g.some(Boolean) ? g : go; for (const d of [ST + 6.2, ST + 20]) arrow(q, ([a, b]) => at(r + a, o + d - b)); }
    }
    const edge = (x0, y0, x1, y1, no) => { const v = y1 - y0 > x1 - x0, o = v ? (x0 + x1) / 2 : (y0 + y1) / 2, a = v ? y0 : x0, b = v ? y1 : x1; if (b - a < .3) return; const l = no ? 0 : Math.min(NP - 6, (b - a) / 2); if (no) return along(v, o, .06, a, b, Y); along(v, o, .06, a, a + l, Y); along(v, o, .06, b - l, b, Y); along(v, o, .05, a + l, b - l, W); };
    function done(G) {
      if (!mat) mats(); const e = new T.BufferGeometry(), N = new Float32Array(P.length); for (let i = 2; i < N.length; i += 3) N[i] = 1; for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['rc', R, 4], ['cn', K, 2]]) e.setAttribute(k, new T.Float32BufferAttribute(a, n)); e.setIndex(I);
      const m = new T.Mesh(e, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 1; G.scene.add(m);
      const g = new T.CylinderGeometry(.04, .06, .02, 4, 1).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).translate(0, 0, .01), q = new T.InstancedMesh(g, eyeM, E.length), x = new T.Matrix4(), c = new T.Color(); E.forEach(([a, b, k], i) => { q.setMatrixAt(i, x.makeTranslation(a, b, z)); q.setColorAt(i, c.setRGB(...k)); }); q.computeBoundingSphere(); q.matrixAutoUpdate = false; G.scene.add(q); return { m, q, n: E.length, R, P, C };
    }
    return { road, arm, edge, done };
  }
  const v2 = new T.Vector2(); function tick(G, n) { U.px.value = 2 / Math.max(200, GFX.px ? GFX.px[1] : G.R.getDrawingBufferSize(v2).y); U.n.value = n; const b = G.body(); U.p.value.copy(b.p); U.f.value.set(0, 1, 0).applyQuaternion(b.q); }
  return { make, tick };
})();
