// إشارة اللف: خانتها بالاصطب تنوّر كاملة. مضلّع (س، ع) لكل سيارة، قدام ثم ورا، ونقص عليه سطح الاصطب نفسه
const Turn = (() => {
  const T = THREE, Z = {
    lc300: [[[.875, .345], [.8, .335], [.585, .318], [.58, .288], [.87, .29]], [[.44, .44], [.847, .44], [.847, .375], [.49, .375], [.455, .4]]],
    camry: [[[.855, .175], [.8, .165], [.77, .14], [.8, .085], [.86, .1]], [[.605, .272], [.72, .278], [.8, .25], [.822, .2], [.8, .17], [.755, .185], [.735, .215], [.68, .24], [.605, .245]]],
    lexus: [[[.745, -.03], [.66, -.005], [.6, .005], [.575, -.005], [.62, -.025], [.72, -.045]], [[.425, .228], [.71, .236], [.7, .183], [.43, .2]]],
    hilux: [[[.645, .385], [.55, .37], [.51, .365], [.53, .32], [.64, .33]], [[.69, .3], [.79, .303], [.785, .197], [.695, .197]]],
    sunny: [[[.55, .128], [.465, .052], [.6, .035], [.685, .058], [.62, .09]], [[.61, .283], [.672, .287], [.667, .203], [.552, .197]]],
    almera: [[[.55, .14], [.5, .13], [.485, .068], [.545, .068]], [[.585, .288], [.777, .302], [.765, .225], [.71, .207], [.64, .225], [.585, .228]]]
  };
  const mat = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  // نقص المثلث على المضلع المحدّب أو المقسّم: نقسم المضلع مثلثات ونقص على كل واحد
  function clip(P, A, B) { const o = [], n = P.length, f = q => (B[0] - A[0]) * (q[2] - A[1]) - (B[1] - A[1]) * (q[0] - A[0]); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], u = f(a), v = f(b); if (u >= 0) o.push(a); if (u >= 0 !== v >= 0) { const t = u / (u - v); o.push(a.map((x, k) => x + (b[k] - x) * t)); } } return o; }
  function dist(Q, x, z) { let d = 1; for (let i = 0; i < Q.length; i++) { const [ax, az] = Q[i], [bx, bz] = Q[(i + 1) % Q.length], ux = bx - ax, uz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - ax - ux * t, z - az - uz * t)); } return d; }
  // body: [{g, m}] بمحاور السيارة بدون z0. يرجع هندسة يمين (١) ويسار (٠)
  function geo(body, name, z0) {
    const P = [[], []], C = [[], []]; Z[name]?.forEach((Q, back) => {
      const tri = T.ShapeUtils.triangulateShape(Q.map(q => new T.Vector2(...q)), []).map(t => { const a = t.map(i => Q[i]), s = (a[1][0] - a[0][0]) * (a[2][1] - a[0][1]) - (a[1][1] - a[0][1]) * (a[2][0] - a[0][0]); return s < 0 ? [a[0], a[2], a[1]] : a; }), X = Q.map(q => q[0]), V = Q.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), v0 = Math.min(...V), v1 = Math.max(...V), step = .012, top = new Map();
      for (const s of [0, 1]) { const sg = s ? 1 : -1, L = []; let far = 0; for (const { g } of body) { const p = g.attributes.position.array, I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = [0, 1, 2].map(k => { const o = I[i + k] * 3; return [p[o] * sg, p[o + 1], p[o + 2] + z0]; }); if ((back ? -1 : 1) * t[0][1] < 1.4 || Math.max(t[0][0], t[1][0], t[2][0]) < x0 || Math.min(t[0][0], t[1][0], t[2][0]) > x1 || Math.max(t[0][2], t[1][2], t[2][2]) < v0 || Math.min(t[0][2], t[1][2], t[2][2]) > v1) continue; L.push(t); } }
        // أقرب سطح لبرا بكل خانة: اللي وراه ما نحتاجه
        const D = new Map(), key = (x, z) => Math.floor(x / step) * 999 + Math.floor(z / step), all = []; for (const t of L) for (const f of tri) { let q = t; for (let k = 0; k < 3 && q.length > 2; k++) q = clip(q, f[k], f[(k + 1) % 3]); if (q.length > 2) all.push(q); }
        for (const q of all) for (const a of q) { const k = key(a[0], a[2]), y = back ? -a[1] : a[1]; if (!(D.get(k) > y)) D.set(k, y); } const mid = [(x0 + x1) / 2, (v0 + v1) / 2];
        for (const q of all) { const c = q.reduce((a, b) => a.map((x, k) => x + b[k] / q.length), [0, 0, 0]), y = back ? -c[1] : c[1]; if (D.get(key(c[0], c[2])) > y + .03) continue; for (let i = 1; i < q.length - 1; i++) for (const a of [q[0], q[i], q[i + 1]]) { P[s].push(a[0] * sg, a[1] + (back ? -.0015 : .0015), a[2]); const d = Math.min(1, dist(Q, a[0], a[2]) / .022), hot = Math.exp(-(((a[0] - mid[0]) / .05) ** 2 + ((a[2] - mid[1]) / .035) ** 2)), v = .55 + .45 * d + hot * .7; C[s].push(3.4 * v, (.92 + hot * .5) * v, .03 + hot * .12); } } } });
    return P.map((p, i) => { if (!p.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C[i]), 3)); g.computeVertexNormals(); return g; });
  }
  // الكشاف الأمامي: النور من العدسات نفسها (س، ع، نص القطر)، وباقي القزاز يضوي خفيف
  const H = { lc300: [[.811, .375, .021], [.734, .375, .021], [.659, .375, .021]], camry: [[.715, .1, .03], [.62, .093, .018], [.56, .075, .014]], lexus: [[.783, .055, .016], [.777, .018, .016], [.712, .035, .016]], hilux: [[.718, .37, .036], [.77, .335, .016]], sunny: [[.663, .158, .05], [.68, .2, .03]], almera: [[.667, .105, .052], [.673, .18, .03]] };
  function head(m, name, low) { const L = H[name]; if (!L) return m; const f = m.onBeforeCompile, k0 = m.customProgramCacheKey.bind(m), u = { value: [0, 1, 2].map(i => new T.Vector3(...(L[i] || [0, 0, .001]))) }, ul = { value: low }; m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.uniforms.uHL = u; s.uniforms.uHZ = ul; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uHL[3];uniform float uHZ;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float h=0.,w=0.;for(int i=0;i<3;i++){vec2 d=vec2(abs(vDp.x),vDp.z)-uHL[i].xy;float q=dot(d,d)/(uHL[i].z*uHL[i].z);h+=exp(-q*1.1);w+=exp(-q*.13);}float e=min(1.,dot(totalEmissiveRadiance,vec3(.4)));float g=vDp.z<uHZ?.8:.035+h*3.2+w*.22;totalEmissiveRadiance*=g;diffuseColor.a=mix(diffuseColor.a,clamp(.25+g*.5,.3,1.),e);}'); }; m.customProgramCacheKey = () => k0() + 'hl'; return m; }
  mat.vertexColors = true; mat.toneMapped = true;
  return { Z, mat, geo, head };
})();
