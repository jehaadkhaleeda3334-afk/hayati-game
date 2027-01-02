// اليد بعظامها: ذراع لحالها تمسك أي شي. الأصابع تسكّر مفصل مفصل لين تلمس سطح الغرض الحقيقي وتوقف، والرسغ له حد والكوع يكمّل بداله
// الطلب: [مكان المسكة، اتجاه، وضعية، خيار]. الوضعية: فاضية = تلتف على الغرض (الاتجاه محور العصا أو العلبة)، pinch قرصة (الخيار السماكة)، palm كف تحت صحن (الاتجاه لفوق)، press ضغط زر (الاتجاه ناحية الزر)، rest مرتاحة
const Yad = (() => {
  const T = THREE, { min, max, abs, sin, cos, sqrt, hypot, atan2, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), ease = u => u * u * (3 - 2 * u);
  let D = null, wait = null, G = null, PAL = [];
  const load = () => D ? Promise.resolve(D) : wait ??= loadBin(Dev.pc ? 'yad' : 'yad_m').then(J => {
    const t = new T.TextureLoader().load(J.tex); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const { g } = unGeo({ m: 'hand', ...J.part }), un = b => new Uint8Array(b.slice().buffer), bi = un(J.bi), bw = Float32Array.from(un(J.bw), v => v / 255), F = J.J.map((j, q) => { const p = [...j, J.T[q].tip].map(a => V(...a)), a = V().subVectors(p[1], p[0]), b = V().subVectors(p[2], p[1]), x = a.cross(b).normalize(); return { p, r: J.T[q].r, x }; });
    { const P = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < P.count; i++) if (bi[i * 4] === 0 && bw[i * 4] > .8 && N.getX(i) < -.6 && P.getZ(i) < .07 && i % 9 === 0) PAL.push(V(P.getX(i), P.getY(i), P.getZ(i))); }
    return D = { t, g, bi, bw, F, w: J.wrist, fo: V(...J.fore).normalize() };
  }).catch(e => { wait = null; Doctor.add('اليد', e.message); throw e; });
  // زوايا كل إصبع [مفصل الكف، الوسط، الطرف] زيادة على وضع الموديل المرتاح. الإبهام أولها لفة قدام الكف
  const OPEN = [[-.25, -.2, -.15, -.1], [-.32, -.42, -.3], [-.3, -.45, -.3], [-.3, -.45, -.3], [-.28, -.42, -.3]], REST = [[0, 0, 0, 0], [0, -.1, 0], [.06, -.02, 0], [.12, .06, .04], [.18, .12, .08]], FIST = [[.35, .35, .5, .45], [.95, 1.05, .6], [1, 1.1, .6], [1.02, 1.1, .6], [1.05, 1.05, .6]], FLAT = [[-.3, -.25, -.1, -.1], [-.34, -.5, -.3], [-.32, -.5, -.3], [-.32, -.5, -.3], [-.3, -.48, -.3]], LIM = [1.2, 1.25, .75];
  const cp = A => A.map(a => a.slice()), mix = (A, B, k) => A.map((a, q) => a.map((v, j) => v + (B[q][j] - v) * k));
  const M = Array.from({ length: 16 }, () => new T.Matrix4()), m0 = new T.Matrix4(), q0 = new T.Quaternion(), ZN = V(0, 0, 1);
  const about = (o, p, x, a) => { q0.setFromAxisAngle(x, a); o.makeRotationFromQuaternion(q0); const v = p.clone().applyQuaternion(q0); o.setPosition(p.x - v.x, p.y - v.y, p.z - v.z); return o; };
  function bones(q, a) { // مصفوفات مفاصل إصبع واحد
    const f = D.F[q], th = q === 0, b = q * 3 + 1, k = th ? 1 : 0; about(M[b], f.p[0], f.x, a[k]); if (th) { about(m0, f.p[0], ZN, a[0]); M[b].premultiply(m0); } about(m0, f.p[1], f.x, a[k + 1]); M[b + 1].multiplyMatrices(M[b], m0); about(m0, f.p[2], f.x, a[k + 2]); M[b + 2].multiplyMatrices(M[b + 1], m0); return b;
  }
  const seg = (q, a) => { const b = bones(q, a), p = D.F[q].p; return [p[0].clone(), p[1].clone().applyMatrix4(M[b]), p[2].clone().applyMatrix4(M[b + 1]), p[3].clone().applyMatrix4(M[b + 2])]; };
  function skin(o, A) { // تشكيل الجلد على وحدة المعالجة: مرة وحدة كل ما تغيّرت الزوايا
    M[0].identity(); for (let q = 0; q < 5; q++) bones(q, A[q]); const P0 = D.g.attributes.position.array, N0 = D.g.attributes.normal.array, P = o.geometry.attributes.position, N = o.geometry.attributes.normal, p = P.array, n = N.array, { bi, bw } = D;
    for (let i = 0, c = P.count; i < c; i++) { const x = P0[i * 3], y = P0[i * 3 + 1], z = P0[i * 3 + 2], u = N0[i * 3], v = N0[i * 3 + 1], w = N0[i * 3 + 2]; let a = 0, b = 0, d = 0, e = 0, f = 0, g = 0; for (let j = i * 4; j < i * 4 + 4; j++) { const k = bw[j]; if (k < .004) continue; const m = M[bi[j]].elements; a += k * (m[0] * x + m[4] * y + m[8] * z + m[12]); b += k * (m[1] * x + m[5] * y + m[9] * z + m[13]); d += k * (m[2] * x + m[6] * y + m[10] * z + m[14]); e += k * (m[0] * u + m[4] * v + m[8] * w); f += k * (m[1] * u + m[5] * v + m[9] * w); g += k * (m[2] * u + m[6] * v + m[10] * w); } p[i * 3] = a; p[i * 3 + 1] = b; p[i * 3 + 2] = d; n[i * 3] = e; n[i * 3 + 1] = f; n[i * 3 + 2] = g; }
    P.needsUpdate = N.needsUpdate = true;
  }
  // ---- المثلثات الحقيقية حول المسكة، بمحاور اليد
  const a3 = V(), b3 = V(), c3 = V(), tri = new T.Triangle(), cl = V();
  function around(P, R, inv, skip) {
    const L = [], S = new T.Sphere(), lp = V(), wm = new T.Matrix4(), im = new T.Matrix4(), one = (o, w) => { const g = o.geometry, A = g.attributes.position.array, I = g.index?.array, n = I ? I.length : A.length / 3, st = g.attributes.position.itemSize, sc = w.getMaxScaleOnAxis(), r = R / sc; lp.copy(P).applyMatrix4(im.copy(w).invert()); m0.multiplyMatrices(inv, w); for (let i = 0; i < n && L.length < 2600; i += 3) { const a = (I ? I[i] : i) * st, b = (I ? I[i + 1] : i + 1) * st, c = (I ? I[i + 2] : i + 2) * st; if (min(A[a], A[b], A[c]) > lp.x + r || max(A[a], A[b], A[c]) < lp.x - r || min(A[a + 1], A[b + 1], A[c + 1]) > lp.y + r || max(A[a + 1], A[b + 1], A[c + 1]) < lp.y - r || min(A[a + 2], A[b + 2], A[c + 2]) > lp.z + r || max(A[a + 2], A[b + 2], A[c + 2]) < lp.z - r) continue; const t = [V(A[a], A[a + 1], A[a + 2]).applyMatrix4(m0), V(A[b], A[b + 1], A[b + 2]).applyMatrix4(m0), V(A[c], A[c + 1], A[c + 2]).applyMatrix4(m0)], N = b3.subVectors(t[1], t[0]).cross(c3.subVectors(t[2], t[0])).clone(); if (N.lengthSq() < 1e-16) continue; L.push({ t, n: N.normalize(), c: V().add(t[0]).add(t[1]).add(t[2]).divideScalar(3), r: max(...t.map(p => p.distanceTo(a3.copy(t[0]).add(t[1]).add(t[2]).divideScalar(3)))) }); } };
    const go = o => { if (!o.visible || o === skip || o.userData.yad) return; if (o.isMesh && o.geometry?.attributes.position && !o.isSkinnedMesh && !(o.material.transparent && o.material.opacity < .08)) { const g = o.geometry; if (o.isInstancedMesh) { if (o.count < 800) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, wm); wm.premultiply(o.matrixWorld); g.boundingSphere || g.computeBoundingSphere(); S.copy(g.boundingSphere).applyMatrix4(wm); if (S.center.distanceTo(P) < S.radius + R) one(o, wm.clone()); } } else { g.boundingSphere || g.computeBoundingSphere(); S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (S.radius < 40 && S.center.distanceTo(P) < S.radius + R) one(o, o.matrixWorld); } } for (const c of o.children) go(c); };
    G.scene.updateMatrixWorld(); go(G.scene); return L;
  }
  const near = (L, p, r) => { let d = r; for (const q of L) { if (q.c.distanceTo(p) > q.r + d) continue; tri.set(q.t[0], q.t[1], q.t[2]); tri.closestPointToPoint(p, cl); const e = cl.distanceTo(p); if (e < d) d = e; } return d; };
  const touch = (L, s, r, from = 0) => { for (let j = 2; j >= from; j--) for (const k of j === 2 ? [.3, .65, 1] : [.35, .75]) { a3.lerpVectors(s[j], s[j + 1], k); if (near(L, a3.clone(), r[j]) < r[j] * .97) return j; } return -1; };
  function close(L, q, a0, lim = LIM) { // يسكّر إصبع: اللي لمس يوقف واللي بعده يكمل يلف
    const a = a0.slice(), k = q ? 0 : 1, lock = [0, 0, 0], r = D.F[q].r; let hit = 0; if (touch(L, seg(q, a), r) >= 0) return [a, 1]; for (let n = 0; n < 46 && !(lock[0] && lock[1] && lock[2]); n++) for (let j = 0; j < 3; j++) { if (lock[j]) continue; const was = a[k + j]; a[k + j] += j === 2 ? .035 : .05; if (a[k + j] > lim[j]) { a[k + j] = was; lock[j] = 1; continue; } const h = touch(L, seg(q, a), r, j); if (h >= 0) { a[k + j] = was; hit = 1; for (let m = 0; m <= j; m++) lock[m] = 1; if (h === 2 && j < 2) lock[2] ||= 0; } } return [a, hit];
  }
  function grip(L, pose, opt) { // يرجع الزوايا وكم تبعد اليد عن نقطة المسكة (بمحاور اليد)
    let A = cp(OPEN); const off = V(), sh = d => L.map(q => ({ t: q.t.map(p => p.clone().sub(d)), n: q.n, c: q.c.clone().sub(d), r: q.r }));
    if (pose === 'rest') return { A: cp(REST), off, hit: 0 };
    if (pose === 'press') { A = cp(FIST); A[1] = [-.2, -.35, -.25]; A[0] = [.3, .3, .4, .3]; const t = seg(1, A[1])[3]; return { A, off: V(-t.x - .004, -t.y, -t.z + .004), hit: 1 }; }
    if (pose === 'pinch') { A = cp(REST); A[1] = [.42, .42, .2]; A[2] = [.5, .5, .25]; A[3] = [.62, .6, .3]; A[4] = [.7, .62, .3]; const i = seg(1, A[1]), want = (opt || .008) + D.F[1].r[2] + D.F[0].r[2] - .002; let best = 9; for (let o = -.6; o <= 1; o += .08) for (let f = -.3; f <= .7; f += .08) for (const e of [0, .25, .5]) { const a = [o, f, e, e * .7], t = seg(0, a), d = abs(t[3].distanceTo(i[3]) - want) + .25 * abs(a3.subVectors(t[3], t[2]).normalize().dot(b3.subVectors(i[3], i[2]).normalize()) - .55) * .05; if (d < best) { best = d; A[0] = a; } } const m = seg(0, A[0])[3].add(i[3]).multiplyScalar(-.5); return { A, off: m, hit: 1 }; }
    if (pose === 'palm') A = cp(FLAT);
    // يقرّب الكف لين يلمس، ثم يسكّر
    let x = .075, hit = 0; const S0 = [0, 1, 2, 3, 4].map(q => seg(q, A[q])); for (; x > -.05; x -= .003) { const d = V(x, 0, 0); let h = PAL.some(p => near(L, a3.copy(p).add(d).clone(), .004) < .003); if (!h && pose !== 'palm') h = S0.some((s, q) => q && touch(L, s.map(p => p.clone().add(d)), D.F[q].r) >= 0); if (h) { hit = 1; break; } } if (!hit) x = 0; else x += .002; off.set(x, 0, 0); if (pose === 'palm') return { A, off, hit };
    const Q = sh(off); let n = 0; for (let q = 0; q < 5; q++) { const s0 = A[q].slice(); if (!q) { let b = null; for (const o of [.5, .25, 0, -.25, -.5]) { s0[0] = o; if (touch(Q, seg(0, s0), D.F[0].r) >= 0) continue; const [a, h] = close(Q, 0, s0, [.8, .8, .8]); if (!b || h > b[1]) b = [a, h]; if (h) break; } if (b) { A[0] = b[0]; n += b[1]; } continue; } const [a, h] = close(Q, q, s0); A[q] = a; n += h; } return { A, off, hit: n };
  }
  const X = V(), Y = V(), Z = V(), W = V(), E = V(), v = V(), Qf = new T.Quaternion(), Mf = new T.Matrix4(), inv = new T.Matrix4();
  function arm(env, i, col) {
    const s = i ? -1 : 1, { skin: mk, sleeve, tube } = DHands.kit, m = mk(env, D.t, D.w), h = new T.Mesh(D.g.clone(), m), sl = sleeve(env, i), g = new T.Group(), f = new T.Group(); g.userData.yad = 1; h.frustumCulled = false; h.scale.x = s; f.add(h); g.add(f, sl); if (col !== undefined) sl.material.color.setHex(col); let A = cp(REST), key = null, gr = null, t = 0, from = null, out = 1, last = V(), busy = 0, shown = 0; skin(h, A); g.visible = false;
    // محاور اليد بالعالم من الاتجاه والوضعية
    function frame(P, d, pose, S, cam) {
      Z.subVectors(S, P).normalize(); const e = cam.matrixWorld.elements, pr = v.set(e[0] * s, e[1] * s, e[2] * s).addScaledVector(Y.set(e[4], e[5], e[6]), .55); if (pose === 'palm') { X.copy(d).normalize().negate(); Z.addScaledVector(X, -Z.dot(X)); if (Z.lengthSq() < .01) Z.set(-e[4], -e[5], -e[6]).addScaledVector(X, -Z.dot(X)); Z.normalize(); Y.crossVectors(Z, X); if (s < 0) { X.negate(); Y.crossVectors(Z, X); X.negate(); } }
      else if (pose === 'press') { Z.copy(d).normalize().negate(); X.copy(pr).addScaledVector(Z, -pr.dot(Z)).normalize(); }
      else { Y.copy(d).normalize(); const al = abs(Z.dot(Y)); Z.addScaledVector(Y, -Z.dot(Y)); if (al > .96) { X.copy(pr).addScaledVector(Y, -pr.dot(Y)).normalize(); } else { Z.normalize(); X.crossVectors(Y, Z); if (X.dot(pr) < 0) { X.negate(); } } }
      // X ظهر الكف. لليمين: ص = ع × س، ولليسار الموديل معكوس
      if (pose !== 'press' && pose !== 'palm') { const y = Y.clone(); Z.crossVectors(X, y).multiplyScalar(s); if (Z.dot(v.subVectors(S, P)) < 0) { Z.negate(); } Y.crossVectors(Z, X).multiplyScalar(s); } else Y.crossVectors(Z, X).multiplyScalar(s);
      Mf.makeBasis(X.clone().multiplyScalar(s), Y, Z); return Qf.setFromRotationMatrix(Mf);
    }
    function place(P, S) { // الساعد: من الرسغ ناحية الكتف، بس ما يتعدى حد الرسغ، والكوع يتحرك بداله
      f.position.copy(P); f.updateMatrix(); W.set(D.w[0] * s, D.w[1], D.w[2]).applyMatrix4(f.matrix); v.subVectors(S, W).normalize().applyQuaternion(q0.copy(f.quaternion).invert()); v.x *= s; const fx0 = atan2(D.fo.x, D.fo.z), dv0 = atan2(D.fo.y, D.fo.z), fx = clamp(v.z > .02 ? atan2(v.x, v.z) - fx0 : Math.sign(v.x) * 2, -.78, .78), dv = clamp(v.z > .02 ? atan2(v.y, v.z) - dv0 : Math.sign(v.y) * 2, -.35, .35), dir = V(Math.tan(fx0 + fx), Math.tan(dv0 + dv), 1).normalize();
      m.userData.u.uB.value.setFromMatrix4(Mf.makeRotationFromQuaternion(q0.setFromUnitVectors(D.fo, dir))); dir.x *= s; dir.applyQuaternion(f.quaternion); E.copy(W).addScaledVector(dir, .255); tube(sl, S.clone(), E.clone(), W.clone().addScaledVector(dir, .014)); g.userData.wr = [fx, dv];
    }
    return { g, get info() { return { hit: gr?.hit, t, key }; }, hide() { g.visible = false; key = null; out = 1; shown = 0; },
      // d الطلب أو null، k مفتاح المسكة (يتغير = يد تمتد من جديد)، S الكتف
      set(d, k, S, dt) {
        if (!d) { if (!shown) return; out = min(1, out + dt / .26); if (out >= 1) { g.visible = false; shown = 0; key = null; return; } A = mix(A, REST, min(1, dt * 14)); skin(h, A); place(v.lerpVectors(last, S, ease(out)).clone(), S); return; }
        const pose = d[2] || '', P = d[0]; if (k !== key) { key = k; gr = null; t = 0; from = shown ? f.position.clone() : V().lerpVectors(P, S, .8); if (!shown) { A = cp(REST); } shown = 1; out = 0; busy = 1; } g.visible = true; t += dt;
        const q = frame(P, d[1], pose, S, G.cam).clone(); if (t < .05) f.quaternion.copy(q); else f.quaternion.slerp(q, min(1, dt * 22 + (t > .5 ? 1 : 0)));
        if (!gr && t >= .2) { Mf.compose(P, q, V(s, 1, 1)); gr = grip(['rest', 'press', 'pinch'].includes(pose) ? [] : around(P, .15, inv.copy(Mf).invert(), g), pose, d[3]); gr.w = V(gr.off.x * s, gr.off.y, gr.off.z); }
        const u = ease(min(1, t / .26)), c = ease(clamp((t - .26) / .16, 0, 1)), goal = v.copy(gr ? gr.w : a3.set(.02 * s, 0, 0)).applyQuaternion(f.quaternion).add(P).clone(); if (u < 1) { goal.lerpVectors(from, goal, u); }
        if (busy) { const op = pose === 'pinch' || pose === 'press' || pose === 'rest' ? gr ? gr.A : REST : pose === 'palm' ? FLAT : OPEN; A = c > 0 && gr ? mix(op, gr.A, c) : mix(A, op, min(1, dt * 16)); skin(h, A); if (c >= 1 && gr) busy = 0; } last.copy(goal); place(goal, S);
      },
      // للفحص: أعمق نقطة من اليد داخل غرض، وكم إصبع لامس
      test() { g.updateMatrixWorld(true); const P = h.geometry.attributes.position, w = h.matrixWorld, L = around(f.position, .17, new T.Matrix4(), g); let deep = 0; for (let j = 0; j < P.count; j += 3) { if (P.getZ(j) > .09) continue; v.fromBufferAttribute(P, j).applyMatrix4(w); let b = .03, e = 0; for (const q of L) { if (q.c.distanceTo(v) > q.r + b) continue; tri.set(q.t[0], q.t[1], q.t[2]); tri.closestPointToPoint(v, cl); const d = cl.distanceTo(v); if (d < b) { b = d; e = a3.subVectors(v, cl).dot(q.n) < 0 ? d : 0; } } deep = max(deep, e); } return { deep, hit: gr?.hit ?? 0, wr: g.userData.wr }; }
    };
  }
  return { load, init(g) { G = g; }, arm, get ready() { return !!D; }, _: { around, grip, skin, seg, OPEN, REST, FIST, FLAT, get D() { return D; } } };
})();
