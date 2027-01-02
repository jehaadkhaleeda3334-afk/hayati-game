// العالم: الأرض، الصخور، الشجر، البيوت، الطرق. المحور z لفوق، و1 وحدة = متر.
const World = (() => {
  const T = THREE, N = 513, bytes = s => s.slice(), u16d = s => { const n = s.length / 2, o = new Uint16Array(n); let v = 0; for (let i = 0; i < n; i++) { const z = s[i] | s[i + n] << 8; v = v + ((z >>> 1) ^ -(z & 1)) & 65535; o[i] = v; } return o; };
  const u16 = s => new Uint16Array(bytes(s).buffer), f32 = s => new Float32Array(bytes(s).buffer);
  const loader = new T.TextureLoader(), cache = {};
  const ALPHA = { bush_leaf: 1, grass: 1, palm_leaf: 1, talh_leaf: 1 };
  let roads = [], H, PH, LY, H2, L2, SC = [], camX = 1e9, camY = 1e9, cells = [], spawn, solids = [], barrels = [], scene, grid = new Map();

  function tex(name, ext, wrap) {
    if (cache[name]) return cache[name];
    const t = loader.load(name + '.' + ext);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    if (wrap !== 0) t.wrapS = t.wrapT = T.RepeatWrapping;
    return cache[name] = t;
  }
  const mats = {};
  function mat(m) {
    if (mats[m]) return mats[m];
    if (m === 'wire') return mats[m] = new T.MeshBasicMaterial({ color: 0x33302c });
    const a = ALPHA[m];
    const o = { map: tex(m, a ? 'webp' : 'webp') };
    if (a) Object.assign(o, { alphaTest: m === 'talh_leaf' ? .16 : .3, side: T.DoubleSide });
    const x = new T.MeshLambertMaterial(o);
    if (m === 'rock_skin') x.color.setRGB(1.12, 1.1, 1.08), x.side = T.DoubleSide;
    if (m.startsWith('far_')) x.color.setScalar(1.75);
    if (a) x.color.setScalar(1.25), x.alphaToCoverage = true;
    if (m === 'bush_leaf') x.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 q=fwidth(vMapUv)*512.;diffuseColor.a*=1.+max(0.,log2(max(q.x,q.y)))*.22;}'); }; // من بعيد الأغصان الرفيعة ما تختفي
    if (m === 'palm_leaf') x.vertexColors = true, x.color.setRGB(1.02, 1.1, 1.08);
    if (m.startsWith('talh') || m.startsWith('nama')) x.color.setRGB(1.55, 1.62, 1.6);
    return mats[m] = x;
  }
  function geo(d) {
    const g = new T.BufferGeometry(), p = u16(d.p), u = u16(d.u), P = new Float32Array(d.n * 3), U = new Float32Array(d.n * 2);
    for (let i = 0; i < d.n; i++) {
      for (let k = 0; k < 3; k++) P[i * 3 + k] = p[i * 3 + k] * d.sc[k] + d.lo[k];
      U[i * 2] = u[i * 2] * d.usc[0] + d.ulo[0]; U[i * 2 + 1] = u[i * 2 + 1] * d.usc[1] + d.ulo[1];
    }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2));
    const ib = bytes(d.i); g.setIndex(new T.BufferAttribute(d.big ? new Uint32Array(ib.buffer) : new Uint16Array(ib.buffer), 1));
    if (d.nn) g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bytes(d.nn).buffer), 3, true)); else g.computeVertexNormals();
    return g;
  }
  // تاج النخلة: سعف طويل ومقوّس على طبقات، تحته السعف اليابس والعذوق. h ارتفاع الجذع
  function crown(h, seed) {
    const P = [], N = [], U = [], C = [], I = [], v = new T.Vector3(), rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, lerp_ = (a, b, t) => a + (b - a) * t;
    const frond = (az, el, L, W, droop, dry, tint, r0 = .12) => { // شريط مطوي على شكل V يمشي مع انحناء الجريدة
      const n = dry ? 5 : 8, c = Math.cos(az), s = Math.sin(az), u0 = dry ? .5 : 0, tw = (rnd() - .5) * .5; let R = r0, z = h - .12 + Math.sin(el) * .1, e = el; const b = P.length / 3;
      for (let i = 0; i <= n; i++) { const t = i / n, w = W * (t < .12 ? .35 + t * 5.4 : 1 - .3 * t * t), fold = (.34 - .2 * t) * w, side = tw * t; for (const k of [-1, 0, 1]) { const lx = k * w * Math.cos(side), lz = Math.abs(k) * fold + k * w * Math.sin(side); const nx = -Math.sin(e), nz = Math.cos(e); P.push(c * (R + nx * lz) - s * lx, s * (R + nx * lz) + c * lx, z + nz * lz); v.set(c * (.55 * Math.cos(e) + nx * .5) - s * k * .35, s * (.55 * Math.cos(e) + nx * .5) + c * k * .35, .35 + nz * .6).normalize(); N.push(v.x, v.y, v.z); U.push(u0 + .25 + k * .24, .02 + t * .97); const d = lerp_(.42, 1, Math.min(1, t * 2.2)); C.push(tint[0] * d, tint[1] * d, tint[2] * d); }
        if (i < n) { const ds = L / n; R += Math.cos(e) * ds; z += Math.sin(e) * ds; e -= droop * (.4 + 1.5 * t) / n; const a = b + i * 3; for (const q of [0, 1]) I.push(a + q, a + q + 1, a + q + 4, a + q, a + q + 4, a + q + 3); } } };
    for (let i = 0; i < 44; i++) { const t = i / 43, g = .8 + rnd() * .3; frond(i * 2.39996 + rnd() * .2, lerp_(1.42, -.28, Math.pow(t, .8)) + (rnd() - .5) * .16, lerp_(2.1, 3.15, Math.min(1, t * 2.5)) * (.9 + rnd() * .2), lerp_(.34, .46, t), lerp_(.75, 1.25, t) + rnd() * .3, 0, [g * lerp_(1.02, .8, t), g * lerp_(1.05, .84, t), g * lerp_(.8, .74, t)]); }
    for (let i = 0; i < 12; i++) frond(i * 2.39996 + 1, -.75 - rnd() * .5, 1.5 + rnd() * .7, .3, .6, 1, [.8, .74, .66], .2); for (let i = 0; i < 6; i++) frond(i * 1.05 + .4, -.15 - rnd() * .3, 1.1, .17, 2.1, 1, [1.25, .72, .34], .2);
    const g = new T.BufferGeometry(); for (const [k, a, z] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, z)); g.setIndex(I); return g;
  }
  // الشجيرة: أغصان خشب طالعة من نقطة وحدة بالأرض، وعليها سعفات ورق تنحني. تاخذ نفس مقاس القديمة
  function shrub(R, H, seed) {
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, A = [[], [], [], []], B = [[], [], []], CN = Dev.pc ? 30 : 18, SG = Dev.pc ? 4 : 3, RG = Dev.pc ? 3 : 2, EV = Dev.pc ? 2 : 3; // ورق: مكان، نورمال، صورة، فهرس — خشب: مكان، نورمال، فهرس
    const path = (az, el, L, bend) => { const o = []; let r = .02 + rnd() * .03, z = -.05, e = el; for (let i = 0; i <= SG; i++) { o.push([Math.cos(az) * r, Math.sin(az) * r, z]); r += Math.cos(e) * L / SG; z += Math.sin(e) * L / SG; e -= bend / SG; } return o; };
    for (let i = 0; i < CN; i++) { const t = i / (CN - 1), az = i * 2.39996 + rnd() * .4, el = 1.35 - t * .95 + (rnd() - .5) * .2, L = Math.min(H * 1.12 / Math.max(.45, Math.sin(el)), Math.hypot(R, H) * 1.05) * (.75 + rnd() * .3), o = path(az, el, L, .35 + rnd() * .5), w = (Dev.pc ? .075 : .1) + rnd() * .045, tw = (rnd() - .5) * 1.2, sx = -Math.sin(az) * Math.cos(tw), sy = Math.cos(az) * Math.cos(tw), sz = Math.sin(tw), u = (rnd() < .78 ? Math.floor(rnd() * 5) : 5 + Math.floor(rnd() * 3)) / 8, b = A[0].length / 3;
      o.forEach((p, k) => { for (const q of [-1, 1]) { A[0].push(p[0] + sx * w * q, p[1] + sy * w * q, p[2] + sz * w * q); const n = new T.Vector3(p[0] * 1.2, p[1] * 1.2, .35 + p[2]).normalize(); A[1].push(n.x, n.y, n.z); A[2].push(u + .0625 + q * .06, .01 + k / SG * .98); } if (k) { const a = b + k * 2; A[3].push(a - 2, a - 1, a + 1, a - 2, a + 1, a); } });
      if (i % EV) continue; const c = B[0].length / 3; for (let k = 0; k < RG; k++) { const p = o[k], rr = [.011, .008, .003][k]; for (let j = 0; j < 3; j++) { const a = j * 2.0944 + az, x = Math.cos(a), y = Math.sin(a); B[0].push(p[0] + x * rr, p[1] + y * rr, p[2]); B[1].push(x, y, .3); if (k) { const v = c + k * 3, h = (j + 1) % 3; B[2].push(v - 3 + j, v - 3 + h, v + h, v - 3 + j, v + h, v + j); } } } }
    const mk = (P, N, U, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); if (U) g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }; return [mk(...A), mk(B[0], B[1], null, B[2])];
  }
  const dec = s => { const a = u16d(s), o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = a[i] / 65535 * 150 - 10; return o; };
  // الكيلوين: شبكة كل مترين، والقطعة الأصلية بالنص كل متر
  const N2 = 1025;
  // ناعم: منحنى يمر على النقاط، فالطعوس الصغيرة ما تصير درج تحت الكفر
  const cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  function at2(x, y) {
    if (x < -1024 || y < -1024) return Nafud.h(x, y);
    x = Math.min(1023.98, Math.max(0, (x + 1024) / 2)); y = Math.min(1023.98, Math.max(0, (y + 1024) / 2));
    const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * N2 + i;
    if (i < 1 || j < 1 || i > 1021 || j > 1021 || Math.abs(x - 512) < 131 && Math.abs(y - 512) < 131) return H2[k] * (1 - u) * (1 - v) + H2[k + 1] * u * (1 - v) + H2[k + N2] * (1 - u) * v + H2[k + N2 + 1] * u * v; const r = q => cr(H2[q - 1], H2[q], H2[q + 1], H2[q + 2], u); return cr(r(k - N2), r(k), r(k + N2), r(k + N2 * 2), v);
  }
  function at(A, x, y) {
    if (x < -256 || y < -256 || x > 256 || y > 256) return at2(x, y);
    x = Math.min(511.98, Math.max(0, x + 256)); y = Math.min(511.98, Math.max(0, y + 256));
    const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * N + i;
    return A[k] * (1 - u) * (1 - v) + A[k + 1] * u * (1 - v) + A[k + N] * (1 - u) * v + A[k + N + 1] * u * v;
  }
  const dyn = [], height = (x, y) => at(PH, x, y) + curbAt(x, y) + Trails.bump(x, y) + Arena.bump(x, y);
  function normal(x, y, o) {
    const e = inTown(x, y) ? .6 : 1; o.set(height(x - e, y) - height(x + e, y), height(x, y - e) - height(x, y + e), 2 * e); return o.normalize();
  }
  // الأسفلت من شكل الطريق نفسه، والباقي من طبقات الأرض
  const rgrid = new Map(), rk = (x, y) => Math.floor(x / 16) * 1000 + Math.floor(y / 16);
  function roadIn(p) { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const k = rk(p[0] + i * 9, p[1] + j * 9), l = rgrid.get(k); if (!l) rgrid.set(k, [p]); else if (l[l.length - 1] !== p) l.push(p); } }
  const l2 = (x, y) => L2[Math.round(Math.min(512, Math.max(0, (y + 1024) / 4))) * 513 + Math.round(Math.min(512, Math.max(0, (x + 1024) / 4)))];
  function surface(x, y) {
    if (inTown(x, y) || Arena.paved(x, y) || y < -7350 && x > 384 && x < 470 && y > -7436 && Souq.paved(x, y)) return 0;
    const R = rgrid.get(rk(x, y)); if (R) for (const p of R) { const dx = x - p[0], dy = y - p[1]; if (dx * dx + dy * dy < 40 && Math.abs(dx * p[2] + dy * p[3]) < p[4]) return 0; }
    if (x < -1024 || y < -1024) return Nafud.sand(x, y) > .4 ? 2 : 1;
    if (Math.abs(x) > 256 || Math.abs(y) > 256) { const l = l2(x, y); return (l & 15) > 7 ? 3 : l >> 4 > 8 ? 2 : 1; }
    const i = Math.round(Math.min(512, Math.max(0, x + 256))), j = Math.round(Math.min(512, Math.max(0, y + 256))), l = LY[j * N + i];
    return l === 2 ? 2 : l === 5 || l === 8 || l === 4 ? 3 : l === 6 || l === 7 ? 4 : l === 3 ? 5 : 1;
  }

  // الأرض مربعات، وكل مربع له خمس درجات تفصيل حسب بعده
  const tiles = [], C = 64, W = C + 3, LV = [];
  let mkT; function terrain() {
    const dp = tex('d_plain', 'webp'), ds = tex('d_sand', 'webp'), rt = tex('rock_skin', 'webp');
    const mk = map => { const g0 = map.isTexture ? map : tex(map, 'webp', 0), m = new T.MeshLambertMaterial({ map: g0 }); g0.anisotropy = 8;
      m.onBeforeCompile = s => {
        s.uniforms.dp = { value: dp }; s.uniforms.ds = { value: ds }; s.uniforms.rk = { value: rt };
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 lay;varying vec2 vS;varying vec3 vW;varying vec3 vN;varying float vD;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvS=lay;vW=position.xyz;vN=normal;vD=-mvPosition.z;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D dp,ds,rk;varying vec2 vS;varying vec3 vW;varying vec3 vN;varying float vD;')
          .replace('#include <map_fragment>', `#include <map_fragment>
          vec3 a=texture2D(dp,vW.xy*.22).rgb/AVGP, a2=texture2D(dp,vW.xy*.047+.3).rgb/AVGP, b=texture2D(ds,vW.xy*.2).rgb/AVGS;
          vec3 dt=mix(a,mix(vec3(1.),b,.3),vS.x); float f=exp(-vD*.012);
          vec3 gr=diffuseColor.rgb*mix(vec3(1.),dt,f)*mix(vec3(1.),a2,.45*(1.-vS.y)*(1.-.8*vS.x))*vec3(2.05,2.0,1.9);
          if(vS.y>.02){ vec3 n=abs(vN); n=pow(n,vec3(3.)); n/=n.x+n.y+n.z;
            vec3 r1=texture2D(rk,vW.xy*.085).rgb*n.z+texture2D(rk,vW.yz*.085).rgb*n.x+texture2D(rk,vW.xz*.085).rgb*n.y;
            float k=dot(diffuseColor.rgb,vec3(.4,.4,.2))/ROCKL; r1*=mix(vec3(1.),texture2D(rk,vW.xy*.0093+vW.z*.004).rgb/.17,.35);
            gr=mix(gr,mix(vec3(dot(r1,vec3(.333)))*vec3(1.22,.98,.86),r1,.6)*vec3(1.02,1.0,.98)*mix(.8,1.,f)*clamp(k,.35,1.5),smoothstep(.25,.75,vS.y+(r1.r-.2)*.5)); }
          if(vS.x>.4){ float ph=dot(vW.xy,vec2(.95,.31))*20.+sin(vW.y*.9+sin(vW.x*.33)*1.7)*1.5+sin(vW.y*.23+vW.x*.11)*3., rp=sin(ph)+.35*sin(ph*2.+.7), k=smoothstep(.4,.9,vS.x)*exp(-vD*.055)*(1.-vS.y)*smoothstep(.72,.9,normalize(vN).z); gr*=1.+rp*.085*k; gr*=mix(1.,.93+.14*texture2D(ds,vW.xy*.013).r/.35,.5*vS.x); }
          diffuseColor.rgb=gr;`.replace(/AVGP/g, window.AVG.p).replace('AVGS', window.AVG.s).replace('ROCKL', window.AVG.r));
      }; return m; };
    const M1 = mk('ground'), M2 = mk('land'); mkT = mk;
    // الحلقة الزايدة حول كل مربع تنزل لتحت، تسد الفراغ بين الدرجات
    for (let s = 1; s <= 16; s *= 2) { const v = [0]; for (let i = 0; i <= C; i += s) v.push(i + 1); v.push(W - 1); const I = []; for (let j = 0; j < v.length - 1; j++) for (let i = 0; i < v.length - 1; i++) { const a = v[j] * W + v[i], b = v[j] * W + v[i + 1], c = v[j + 1] * W + v[i], d = v[j + 1] * W + v[i + 1]; I.push(a, b, d, a, d, c); } LV.push(new T.BufferAttribute(new Uint16Array(I), 1)); }
    const chunk = (x0, y0, st, fn, mt, lay, L) => {
      const n = W * W, P = new Float32Array(n * 3), U = new Float32Array(n * 2), Q = new Int8Array(n * 4), S = new Uint8Array(n * 4); let lo = 1e9, hi = -1e9;
      for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
        const k = j * W + i, a = Math.min(C, Math.max(0, i - 1)), b = Math.min(C, Math.max(0, j - 1)), x = x0 + a * st, y = y0 + b * st, z = fn(x, y), e = st, nx = fn(x - e, y) - fn(x + e, y), ny = fn(x, y - e) - fn(x, y + e), l = Math.hypot(nx, ny, 2 * e), sk = a !== i - 1 || b !== j - 1;
        P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = sk ? z - st * 3 : z; U[k * 2] = (x + L) / (2 * L); U[k * 2 + 1] = (y + L) / (2 * L); Q[k * 4] = nx / l * 127; Q[k * 4 + 1] = ny / l * 127; Q[k * 4 + 2] = 2 * e / l * 127; lay(x, y, S, k * 4); lo = Math.min(lo, z); hi = Math.max(hi, z);
      }
      const at = { position: new T.BufferAttribute(P, 3), normal: new T.BufferAttribute(Q, 4, true), uv: new T.BufferAttribute(U, 2), lay: new T.BufferAttribute(S, 4, true) }, w = C * st, sp = new T.Sphere(new T.Vector3(x0 + w / 2, y0 + w / 2, (lo + hi) / 2), Math.hypot(w * .71, (hi - lo) / 2 + 4));
      const lv = LV.map(I => { const g = new T.BufferGeometry(); for (const k in at) g.setAttribute(k, at[k]); g.setIndex(I); g.boundingSphere = sp; return g; }), o = new T.Mesh(lv[4], mt); o.receiveShadow = true; o.matrixAutoUpdate = false; scene.add(o); tiles.push({ o, lv, st, x: x0, y: y0, w });
    };
    const h1 = (x, y) => H[Math.min(512, Math.max(0, y + 256)) * N + Math.min(512, Math.max(0, x + 256))], h2 = (x, y) => H2[Math.min(1024, Math.max(0, (y + 1024) / 2)) * N2 + Math.min(1024, Math.max(0, (x + 1024) / 2))];
    for (let y = -256; y < 256; y += 64) for (let x = -256; x < 256; x += 64) chunk(x, y, 1, h1, M1, (a, b, S, k) => { S[k] = LY[Math.min(512, b + 256) * N + Math.min(512, a + 256)] === 2 ? 255 : 0; }, 256);
    for (let y = -1024; y < 1024; y += 128) for (let x = -1024; x < 1024; x += 128) { if (x >= -256 && x < 256 && y >= -256 && y < 256) continue; chunk(x, y, 2, h2, M2, (a, b, S, k) => { const l = l2(a, b); S[k] = (l >> 4) * 17; S[k + 1] = (l & 15) * 17; }, 1024); }
  }
  const lod = p => lodT(tiles, p); function lodT(tiles, p) {
    for (const t of tiles) { const d = Math.hypot(Math.max(t.x - p.x, 0, p.x - t.x - t.w), Math.max(t.y - p.y, 0, p.y - t.y - t.w)), c = t.st === 1 && d < 60 ? 1 : Math.max(t.st, d < 150 ? 1 : d < 330 ? 2 : d < 620 ? 4 : d < 950 ? 8 : 16) / t.st, g = t.lv[Math.min(4, Math.log2(c) | 0)]; if (t.o.geometry !== g) t.o.geometry = g; }
  }

  // أسفلت الطريق: صورة الطريق للبقع والشقوق، وفوقها حبيبات أسفلت حقيقية ولمعة، والخطوط تنحسب بالكود فتطلع حادة من قريب
  function roadMat() {
    return GFX.std({ map: tex('road', 'webp'), color: new T.Color(1.28, 1.28, 1.3), transparent: true, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, 'm_asph', { s: 2.6, a: .85, big: .4, n: 1.15, r: 1.05, e: .45, x: `
      {vec2 r=vMapUv;float w=fwidth(r.x)*.75+.0004,mt=r.y*19.2,in_=smoothstep(.125,.15,r.x)*smoothstep(.875,.85,r.x);
      if(abs(r.x-.5)<.02)diffuseColor.rgb=texture2D(map,r+vec2(.045,0.)).rgb*diffuse*mix(vec3(1.),gd*mix(vec3(1.),g2,.4),.85);
      float l=dot(diffuseColor.rgb,vec3(.3,.58,.12)),tk=exp(-pow((abs(abs(r.x-.5)-.18)-.085)/.03,2.));diffuseColor.rgb=mix(diffuseColor.rgb,l*vec3(.97,1.,1.04)*.92,in_*.85);diffuseColor.rgb*=1.-.13*tk*in_;
      float wr=smoothstep(.45,1.05,dot(gd,vec3(.33))*(.5+.5*dot(g2,vec3(.33)))),ed=1.-smoothstep(.0058-w,.0058+w,min(abs(r.x-.143),abs(r.x-.857))),ce=1.-smoothstep(.0062-w,.0062+w,abs(r.x-.5)),ds=smoothstep(.0,.06,mod(mt,9.6))*smoothstep(3.6,3.54,mod(mt,9.6));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.55,.51),ed*mix(.55,.95,wr));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.37,.045),ce*ds*mix(.6,.96,wr));}`, xr: 'roughnessFactor=mix(roughnessFactor,.5,.35*exp(-pow((abs(abs(vMapUv.x-.5)-.18)-.085)/.035,2.)));' });
  }
  // أعمدة عاكسة على جنب الخط السريع
  function posts(R) {
    const L = []; for (const q of R) { if (q.m !== 'road' || !q.big) continue; let nx = 30; for (const v of q.v) if (v[5] >= nx) { nx += 50; for (const s of [-1, 1]) { const x = v[0] + v[2] * s * (v[4] / 2 + .35), y = v[1] + v[3] * s * (v[4] / 2 + .35); if (surface(x, y) !== 0 && !near(x, y).some(o => Math.hypot(o.x - x, o.y - y) < 2)) L.push([x, y, Math.atan2(v[3], v[2])]); } } }
    const g = new T.BoxGeometry(.12, .05, 1.05, 1, 1, 7).translate(0, 0, .5), P = g.attributes.position, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const z = P.getZ(i), c = z > .66 && z < .88 ? [.05, .05, .05] : [.82, .81, .77]; C.set(c, i * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); const re = new T.PlaneGeometry(.07, .12).rotateX(Math.PI / 2), o = new T.InstancedMesh(g, new T.MeshLambertMaterial({ vertexColors: true }), L.length), e = new T.InstancedMesh(new T.BoxGeometry(.07, .062, .11).translate(0, 0, .77), new T.MeshLambertMaterial({ color: 0xffa21a, emissive: 0xff8a10, emissiveIntensity: .35 }), L.length), m = new T.Matrix4(); re.dispose();
    L.forEach(([x, y, a], i) => { m.makeRotationZ(a); m.setPosition(x, y, height(x, y)); o.setMatrixAt(i, m); e.setMatrixAt(i, m); }); for (const q of [o, e]) { q.frustumCulled = false; q.matrixAutoUpdate = false; scene.add(q); } return L.length;
  }

  function ribbons(R) {
    const pr = { road: 1, crack: 2, tyres: 2, skid: 3, drift: 4 };
    for (const q of R) for (let q0 = 0; q0 < (q.big ? q.v.length - 1 : 1); q0 += 40) {
      const r = q.big ? { ...q, v: q.v.slice(q0, q0 + 41) } : q;
      const P = [], U = [], I = [], c = r.c;
      r.v.forEach((v, i) => {
        for (let k = 0; k < c; k++) {
          const t = k / (c - 1) - .5, x = v[0] + v[2] * v[4] * t, y = v[1] + v[3] * v[4] * t;
          P.push(x, y, at(H, x, y) + (r.big ? .05 : .025) + pr[r.m] * .006); U.push(k / (c - 1), v[5] / r.l);
          if (i && k) { const a = i * c + k; I.push(a - c - 1, a - 1, a, a - c - 1, a, a - c); }
        }
        if (r.m === 'road') roadIn([v[0], v[1], v[2], v[3], v[4] / 2 - .1]);
      });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
      const n = g.attributes.normal; if (n.getZ(0) < 0) { for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; }
      const m = mats['r_' + r.m] ||= r.m === 'road' ? roadMat() : new T.MeshLambertMaterial({ map: tex(r.m, 'webp'), transparent: true, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -pr[r.m] * 2, polygonOffsetUnits: -pr[r.m] * 4, color: r.m === 'road' ? new T.Color(1.55, 1.5, 1.42) : 0xffffff });
      const o = new T.Mesh(g, m); o.renderOrder = pr[r.m]; o.receiveShadow = true; o.matrixAutoUpdate = false; scene.add(o); g.computeBoundingSphere(); cells.push([o, g.boundingSphere.center, g.boundingSphere.radius, r.m === 'road' ? 620 : 180]);
    }
  }

  // خصائص كل مجسم: [يرمي ظل، أبعد مسافة يبان، نوع التصادم]
  const KIND = {
    house: [1, 900, 'box', 5.6, 4.9, 4], house2: [1, 900, 'box', 5.6, 4.9, 4], station: [1, 900, 'box', 5.5, 3.6, 4],
    wall: [1, 500, 'box', 2.15, .18, 2.5], wall2: [1, 500, 'box', 2.15, .18, 2.5], barrier: [1, 260, 'box', 1.5, .3, .9], rail: [0, 260, 'box', 2, .12, .8],
    pole: [1, 600, 'cir', .2, 10], sign: [1, 400, 'cir', .5, 4], speed: [1, 260, 'cir', .1, 2.8], curve: [1, 260, 'cir', .1, 2.8],
    palm: [1, 700, 'cir', .3, 8], palm2: [1, 700, 'cir', .3, 7], talh: [1, 420, 'cir', .28, 3], talh2: [1, 420, 'cir', .28, 3], talh3: [1, 420, 'cir', .32, 3],
    boulder_a: [1, 240, 'rock', .85, .8], boulder_b: [1, 260, 'rock', 1.1, 1.5], boulder_c: [1, 200, 'rock', .5, .5], boulder_d: [1, 200, 'rock', .45, .6],
    bush_a: [0, 130], bush_b: [0, 130], bush_c: [0, 130], grass_a: [0, 75], grass_b: [0, 75], grass_c: [0, 75]
  };
  const parts0 = {};
  function props(J) {
    const M = new T.Matrix4();
    for (const k in J.inst) {
      const a = f32(J.inst[k]), n = a.length / 13, parts = J.meshes[k].map(d => [geo(d), mat(d.m)]); if (k.startsWith('palm')) { parts[0][0].computeBoundingBox(); const l = parts.find(q => q[1] === mat('palm_leaf')), t = parts.find(q => q !== l); l[0] = crown(t[0].boundingBox.max.z, k.length * 977 + 3); } if (k.startsWith('bush')) { const e = parts[0][0]; e.computeBoundingBox(); const b = e.boundingBox, [l, w] = shrub(Math.max(b.max.x, b.max.y), b.max.z, k.charCodeAt(5) * 331); parts[0][0] = l; parts.push([w, mats.twig ??= new T.MeshLambertMaterial({ color: 0x6f5a41 })]); } parts0[k] = parts;
      if (k.startsWith('barrel')) { for (let i = 0; i < n; i++) barrels.push({ k, parts, x: a[i * 13], y: a[i * 13 + 1], z: a[i * 13 + 2] }); continue; }
      const K = KIND[k], S = K[1] < 140 ? 32 : K[1] < 450 ? 64 : 512, bins = {};
      for (let i = 0; i < n; i++) (bins[(a[i * 13] / S | 0) + ',' + (a[i * 13 + 1] / S | 0) + (a[i * 13] < 0) + (a[i * 13 + 1] < 0)] ||= []).push(i);
      for (const b in bins) {
        const L = bins[b], ms = parts.map(([g, m]) => new T.InstancedMesh(g, m, L.length)); let cx = 0, cy = 0;
        L.forEach((i, j) => {
          const o = i * 13, s = a[o + 3], r = a.subarray(o + 4, o + 13), x = a[o], y = a[o + 1], z = a[o + 2];
          M.set(r[0] * s, r[1] * s, r[2] * s, x, r[3] * s, r[4] * s, r[5] * s, y, r[6] * s, r[7] * s, r[8] * s, z, 0, 0, 0, 1);
          for (const q of ms) q.setMatrixAt(j, M); cx += x; cy += y;
          if (K[2] === 'cir' && s) solids.push({ x, y, r: K[3] * s, top: z + K[4] * s });
          if (K[2] === 'rock' && K[4] * s > .55) solids.push({ x, y, r: K[3] * s * .85, top: z + K[4] * s * .9 });
          if (K[2] === 'box') solids.push({ x, y, box: 1, hx: K[3] * s, hy: K[4] * s, c: r[0], s: r[3], r: Math.hypot(K[3], K[4]) * s, top: z + K[5] * s });
        });
        for (const q of ms) { q.computeBoundingSphere(); q.matrixAutoUpdate = false; q.castShadow = !!K[0]; q.receiveShadow = K[1] > 400; scene.add(q); cells.push([q, q.boundingSphere.center, q.boundingSphere.radius, K[1]]); }
      }
    }
    scatter(J, parts0);
    for (const s of solids) for (let i = Math.floor((s.x - s.r - 4) / 8); i <= Math.floor((s.x + s.r + 4) / 8); i++) for (let j = Math.floor((s.y - s.r - 4) / 8); j <= Math.floor((s.y + s.r + 4) / 8); j++) { const k = i * 1000 + j; grid.has(k) ? grid.get(k).push(s) : grid.set(k, [s]); }
  }
  // نبات وحجر الأرض الكبيرة: نرسم اللي حولك بس، ويتبدّل وانت تمشي
  function scatter(J, parts) {
    for (const k in J.sc) {
      const a0 = new Int16Array(bytes(J.sc[k]).buffer), ex = Nafud.plants(k), n0 = a0.length / 4, K = KIND[k], R = Math.min(K[1], K[1] > 400 ? 380 : 170), S = R < 90 ? 32 : 64, G = new Map(), n = n0 + ex.length, F = new Float32Array(n * 5);
      for (let i = 0; i < n; i++) { const e = ex[i - n0], x = e ? e[0] : a0[i * 4] / 30, y = e ? e[1] : a0[i * 4 + 1] / 30, s = Trails.on(x, y, 1.5) ? 0 : e ? e[3] : a0[i * 4 + 3] / 1000, w = e ? e[2] : a0[i * 4 + 2] / 32000 * 6.2832, z = at2(x, y) - (K[2] === 'rock' ? .12 * s : .03); F.set([x, y, z, Math.cos(w) * s, Math.sin(w) * s], i * 5); const c = Math.floor(x / S) * 1000 + Math.floor(y / S), l = G.get(c); l ? l.push(i) : G.set(c, [i]);
        if (K[2] === 'cir') solids.push({ x, y, r: K[3] * s, top: z + K[4] * s }); if (K[2] === 'rock' && K[4] * s > .55) solids.push({ x, y, r: K[3] * s * .85, top: z + K[4] * s * .9 }); }
      const cap = R < 90 ? 420 : R < 200 ? 380 : 90, ms = parts[k].map(([g, m]) => { const o = new T.InstancedMesh(g, m, cap); o.frustumCulled = false; o.castShadow = !!K[0]; o.matrixAutoUpdate = false; o.count = 0; scene.add(o); return o; }); SC.push({ F, G, R, S, ms, cap });
    }
  }
  function refill(p) {
    if (Math.hypot(p.x - camX, p.y - camY) < 7) return; camX = p.x; camY = p.y; const tk = World.tk;
    for (const q of SC) { let n = 0; const A = q.ms[0].instanceMatrix.array, r = Math.ceil(q.R / q.S), ci = Math.floor(p.x / q.S), cj = Math.floor(p.y / q.S), R2 = q.R * q.R * (q.R > 90 ? .4 + .6 * tk : tk) * (q.R > 90 ? Math.min(1, World.vk) : 1), F = q.F;
      for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) { const l = q.G.get(i * 1000 + j); if (l) for (const e of l) { const o = e * 5, dx = F[o] - p.x, dy = F[o + 1] - p.y; if (dx * dx + dy * dy > R2 || n >= q.cap) continue; const c = F[o + 3], s = F[o + 4], m = n++ * 16; A.fill(0, m, m + 16); A[m] = A[m + 5] = c; A[m + 1] = s; A[m + 4] = -s; A[m + 10] = Math.hypot(c, s); A[m + 12] = F[o]; A[m + 13] = F[o + 1]; A[m + 14] = F[o + 2]; A[m + 15] = 1; } }
      q.ms.forEach((o, i) => { if (i) o.instanceMatrix.array.set(A); o.count = n; o.instanceMatrix.needsUpdate = true; }); }
  }
  // أسلاك الكهرب
  function wires(L) {
    const P = [], mix = (a, b, t) => a + (b - a) * t; for (const l of L) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i]; for (const [o, h] of [[-.95, 8.6], [0, 8.75], [.95, 8.6]]) { const f = t => [mix(a[0] - a[4] * o, b[0] - b[4] * o, t), mix(a[1] + a[3] * o, b[1] + b[3] * o, t), mix(a[2], b[2], t) + h - 3.2 * t * (1 - t)]; for (let t = 0; t < 8; t++) P.push(...f(t / 8), ...f((t + 1) / 8)); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const o = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x33302c })); o.matrixAutoUpdate = false; scene.add(o);
  }
  const cellOf = s => { for (let i = Math.floor((s.x - s.r - 4) / 8); i <= Math.floor((s.x + s.r + 4) / 8); i++) for (let j = Math.floor((s.y - s.r - 4) / 8); j <= Math.floor((s.y + s.r + 4) / 8); j++) { const k = i * 1000 + j; grid.has(k) ? grid.get(k).push(s) : grid.set(k, [s]); } };
  const none = []; function near(x, y) { const a = grid.get(Math.floor(x / 8) * 1000 + Math.floor(y / 8)) || none; let r = a; for (const s of dyn) if (Math.abs(s.x - x) < 7 && Math.abs(s.y - y) < 7) { if (r === a) r = a.slice(); r.push(s); } return r; }

  async function build(J, sc, step) {
    scene = sc; Nafud.edge = (x, y) => at2(Math.max(-1023.9, x), Math.max(-1023.9, y)); H = dec(J.h); PH = dec(J.ph); LY = bytes(J.ly); L2 = bytes(J.l2); { const a = u16d(J.h2); H2 = new Float32Array(a.length); for (let i = 0; i < a.length; i++) H2[i] = a[i] / 65535 * 500 - 80; } Trails.carve(H2, N2, at2); Nafud.level = at2(300, -505); J.rib.push(Nafud.rib(), Nafud.rib2()); spawn = J.spawn; spawn.empty = [Nafud.road2(-9300) - 2.2, -9300, Nafud.road2(-9340) - 2.2, -9340]; spawn.town2 = [384 - 3, -7290, 384 - 3, -7330]; spawn.souq = [600, -7603, 640, -7603]; spawn.trail1 = Trails.start(0); spawn.trail2 = Trails.start(1); roads = J.rib.filter(r => r.m === 'road').map(r => r.v.map(v => [v[0], v[1]]));
    await step('الأرض'); terrain(); await step('الطرق'); ribbons(J.rib); await step('الشجر والبيوت'); props(J); wires(J.poles); await step('الجبل');
    for (const d of J.rocks) { const o = new T.Mesh(geo(d), mat('rock_skin')); o.castShadow = o.receiveShadow = true; scene.add(o); }
    Nafud.init(sc, LV, tex, mkT); const FM = {}; for (const d of J.far) { if (d.n < 20) continue; const g = geo(d); scene.add(new T.Mesh(g, FM[d.m] ??= Nafud.patch(mat(d.m).clone(), 'fb', d.m))); } posts(J.rib); Nafud.signs(sc, cellOf);
  }
  function cull(p) { Nafud.tick(p); lod(p); for (const m of [Nafud._.near, Nafud._.farT]) lodT(m.values(), p); refill(p); for (const c of cells) c[0].visible = Math.hypot(c[1].x - p.x, c[1].y - p.y) - c[2] < c[3] * World.vk; }
  // المباني الكبيرة اللي تغطي وراها
  const big = () => { const S = new Set(); for (const l of grid.values()) for (const o of l) if (o.box && !o.dyn && o.hx * o.hy > 12 && o.top > height(o.x, o.y) + 5) S.add(o); return [...S]; };
  return { vk: 1, tk: 1, refresh() { camX = 1e9; }, big, get roads() { return roads; }, bound: Nafud.bound, dyn, add: cellOf, parts: parts0, build, cull, height, normal, surface, near, get spawn() { return spawn; }, get barrels() { return barrels; } };
})();
