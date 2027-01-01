// الداخلية الكاملة من الموديل الأصلي (tools/blsunny.py): تنحمّل لحالها لما تركب السيارة، وما تنرسم إلا والكاميرا داخل
// أجزاؤها: in بلاستيك، fab قماش، met فضي، glow كتابات تنوّر، scr الشاشة، lcd شاشة العدادات. و mv القطعة اللي تتحرك
const Inside = (() => {
  const T = THREE, D = {}, wait = {}, night = { value: 0 };
  // الأزرار: [الأمر، س ص ع، نصف الحجم]
  const HIT = { sunny: [['haz', 0, .76, .405, .03, .03, .022], ['eng', -.19, .725, .3, .035, .03, .035], ['l', -.49, .665, .345, .045, .035, .022], ['r', -.49, .665, .39, .045, .035, .022], ['lt', -.435, .655, .366, .018, .035, .04], ['wip', -.2, .655, .366, .045, .035, .035], ['win', -.645, .615, .15, .035, .1, .03], ['belt', -.085, .245, -.045, .035, .04, .035], ['ac', 0, .66, .19, .085, .03, .06], ['gear', 0, .575, .045, .04, .05, .07], ['door', -.655, .54, .262, .03, .06, .045]] };
  const file = m => m + (Dev.pc ? '_in' : '_im'), has = m => m in HIT, ready = m => !!D[m];
  const load = m => D[m] ? Promise.resolve(D[m]) : wait[m] ??= loadBin(file(m)).then(J => D[m] = { piv: J.piv, parts: J.parts.map(p => ({ mv: p.mv, ...unGeo(p) })) }).catch(e => { delete wait[m]; Doctor.add('الداخلية', e.message); throw e; });
  const NOISE = 'float iH(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}float iN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(iH(i),iH(i+vec3(1,0,0)),f.x),mix(iH(i+vec3(0,1,0)),iH(i+vec3(1,1,0)),f.x),f.y),mix(mix(iH(i+vec3(0,0,1)),iH(i+vec3(1,0,1)),f.x),mix(iH(i+vec3(0,1,1)),iH(i+vec3(1,1,1)),f.x),f.y),f.z);}';
  function mat(k, env) {
    const P = { in: [.62, 0, .55], fab: [.94, 0, .3], met: [.34, .72, .8], glow: [.6, 0, .3] }[k], m = new T.MeshStandardMaterial({ vertexColors: true, roughness: P[0], metalness: P[1], envMap: env, envMapIntensity: P[2], side: T.DoubleSide });
    m.onBeforeCompile = s => { s.uniforms.uNt = night; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float oc;varying float vO;varying vec3 vI;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=oc;vI=position;');
      // حبيبات البلاستيك ونسيج القماش: تختفي إذا بعدت عشان ما ترمش
      const tex = k === 'in' ? 'float a=smoothstep(.0016,.0003,w);vec3 p=vI*850.;vec3 g=vec3(iN(p)-iN(p+vec3(.6,0,0)),iN(p)-iN(p+vec3(0,.6,0)),iN(p)-iN(p+vec3(0,0,.6)));normal=normalize(normal+normalMatrix*g*.3*a);' : k === 'fab' ? 'float a=smoothstep(.0022,.0004,w);vec3 p=vI*vec3(900.);vec3 g=vec3(sin(p.x+sin(p.y*.5)*1.2),sin(p.y+p.x*.5),sin(p.z+p.y*.3));normal=normalize(normal+normalMatrix*g*.16*a);' : '';
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vO;varying vec3 vI;uniform float uNt;uniform mat3 normalMatrix;' + NOISE).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{float w=length(fwidth(vI));' + tex + '}')
        .replace('#include <color_fragment>', '#include <color_fragment>' + (k === 'in' || k === 'fab' ? '\ndiffuseColor.rgb*=.9+.2*iN(vI*' + (k === 'fab' ? '420.' : '60.') + ');' : ''))
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>' + (k === 'in' ? '\nroughnessFactor+=(iN(vI*34.)-.5)*.16;' : ''))
        .replace('#include <emissivemap_fragment>', k === 'glow' ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*(.12+uNt*.95);' : '#include <emissivemap_fragment>')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{float q=1.-vO*.92;q*=q*.35+.65;reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*q*1.25+diffuseColor.rgb*q*(.012+.03*uNt);reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular*q*q,vec3(1.1));reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.7));reflectedLight.directDiffuse*=mix(1.,q,.35);}'); };
    m.customProgramCacheKey = () => 'inside' + k; return m;
  }
  // نص الشاشة على القطعة: من مكانها نفسه، لأنها مايلة
  function flat(g) { const P = g.attributes.position, N = g.attributes.normal, n = new T.Vector3(); for (let i = 0; i < N.count; i++) n.add(new T.Vector3().fromBufferAttribute(N, i)); n.normalize(); if (n.y > 0) n.negate(); const r = new T.Vector3(1, 0, 0), u = new T.Vector3().crossVectors(n, r).normalize(), v = new T.Vector3(), A = [1e9, 1e9, -1e9, -1e9], L = []; if (u.z < 0) u.negate(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const a = v.dot(r), b = v.dot(u); L.push(a, b); A[0] = Math.min(A[0], a); A[1] = Math.min(A[1], b); A[2] = Math.max(A[2], a); A[3] = Math.max(A[3], b); } const U = new Float32Array(L.length); for (let i = 0; i < L.length; i += 2) { U[i] = (L[i] - A[0]) / (A[2] - A[0]); U[i + 1] = (L[i + 1] - A[1]) / (A[3] - A[1]); } g.setAttribute('uv', new T.BufferAttribute(U, 2)); return g; }
  function build(C, env, K, scT, lcT) {
    const J = D[C.model], g = new T.Group(), M = {}, mv = {}, z0 = C.z0, V = a => new T.Vector3(a[0], a[1], a[2] + z0), [cx, cy, cz, th] = K.w, tilt = (90 - th) * Math.PI / 180, H = new T.Group(), R = new T.Group(); H.position.set(cx, cy, cz); H.rotation.x = tilt; H.add(R); H.userData.R = R; g.add(H); let sc, cl;
    const piece = k => mv[k] ??= (() => { const q = new T.Group(), L = J.parts.filter(p => p.mv === k), b = new T.Box3(); for (const p of L) { p.g.computeBoundingBox(); b.union(p.g.boundingBox); } const c = J.piv[k] ? V(J.piv[k].c) : b.getCenter(new T.Vector3()).setZ((b.min.z + b.max.z) / 2 + z0); if (k === 'sl') c.x = b.max.x; if (k === 'sr') c.x = b.min.x; if (k === 'gr') c.z = b.min.z + z0; q.position.copy(c); q.userData.c = c; g.add(q); return q; })();
    for (const p of J.parts) {
      if (p.m === 'scr' || p.m === 'lcd') { const o = new T.Mesh(flat(p.g.clone().translate(0, 0, z0)), new T.MeshBasicMaterial({ map: p.m === 'scr' ? scT : lcT, side: T.DoubleSide })); o.userData.own = 1; g.add(o); p.m === 'scr' ? sc = o : cl = o; continue; }
      const m = M[p.m] ??= mat(p.m, env), e = p.g.clone().translate(0, 0, z0); let at = g; if (p.mv === 'wh') { e.translate(-cx, -cy, -cz).rotateX(-tilt); at = R; } else if (p.mv) { at = piece(p.mv); const c = at.userData.c; e.translate(-c.x, -c.y, -c.z); }
      const o = new T.Mesh(e, m); o.receiveShadow = true; at.add(o);
    }
    // الإبرة تلف حول محور وجه العداد: من وقفتها لين نفسها بالجهة الثانية
    const need = k => { const q = J.piv[k], n = new T.Vector3(...q.n).normalize(), d = new T.Vector3(...q.d), r = new T.Vector3(1, 0, 0), u = new T.Vector3().crossVectors(n, r).normalize(); if (u.z < 0) u.negate(); let a = Math.atan2(d.dot(u), d.dot(r)); if (a < 0) a += Math.PI * 2; const o = piece(k), sw = 2 * (a - Math.PI / 2); return f => o.quaternion.setFromAxisAngle(n, -sw * clamp(f, 0, 1.03)); };
    const hm = new T.MeshBasicMaterial({ visible: false }), hits = HIT[C.model].map(([k, x, y, z, a, b, c]) => { const o = new T.Mesh(new T.BoxGeometry(a * 2, b * 2, c * 2), hm); o.position.set(x, y, z); o.userData.k = k; g.add(o); return o; }); const push = {};
    return { g, H, sc, cl, hits, mv, ns: need('ns'), nr: need('nr'), press(k) { push[k] = 1; },
      tick(dt, sig, rev) { const e = (q, v, s = 12) => q + (v - q) * Math.min(1, dt * s); if (mv.hz) { push.haz = Math.max(0, (push.haz || 0) - dt * 5); mv.hz.position.y = mv.hz.userData.c.y + push.haz * .005; } if (mv.sl) mv.sl.rotation.y = e(mv.sl.rotation.y, sig * .09); if (mv.sr) { push.wip = Math.max(0, (push.wip || 0) - dt * 3); mv.sr.rotation.y = push.wip * .09; } if (mv.gr) mv.gr.rotation.x = e(mv.gr.rotation.x, rev ? -.1 : .06, 7); } };
  }
  return { has, ready, load, build, night, HIT };
})();
