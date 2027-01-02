// قراج البيت: باب سكشنال ينفتح لحاله إذا قربت، سيارتين جوا وموقف مظلل على الجنب، وسياراتك واقفة فيه وتبدّل بينها منه
const Karaj = (() => {
  const T = THREE, PI = Math.PI, $ = i => document.getElementById(i), K = { x: 338.6, y: -687, a: 0, hx: 4, hy: 3.95, key: 'KRJ', t: 'قراجك' };
  // مكان كل سيارة (س، ص)، وكلها وجهها للشارع. المكان الأول آخر ما ينملي، عشان يبقى لك مكان جوا
  const SLOT = [[360.3, -687.2], [340.35, -687], [360.3, -693.4], [336.85, -687]], show = {}, doors = []; let G, busy = 0, last = -1, lastP = null, wait = 0;
  const S = () => Life.S, color = i => Souq.color(i), me = () => Life.on ? Life.P : G.body().p, far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  // ---- الباب: خمس قطع تطلع على سكة وتنسدح تحت السقف
  function door(x, y, z, w, h, d, near, inside) {
    const n = 5, ph = h / n, e = new T.BoxGeometry(w * 2, .045, ph - .008), c = document.createElement('canvas'); c.width = 512; c.height = 64; { const q = c.getContext('2d'); q.fillStyle = '#e4dfd2'; q.fillRect(0, 0, 512, 64); for (let i = 0; i < 4; i++) { const a = 10 + i * 126; q.strokeStyle = 'rgba(60,50,40,.55)'; q.lineWidth = 2; q.strokeRect(a, 12, 114, 40); q.strokeStyle = 'rgba(255,255,255,.8)'; q.strokeRect(a + 2, 14, 110, 36); } q.fillStyle = 'rgba(40,32,24,.5)'; q.fillRect(0, 62, 512, 2); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const o = new T.InstancedMesh(e, GFX.std({ map: t, roughness: .5, metalness: .15 }, null, { e: .5 }), n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.scene.add(o);
    const so = { x, y, box: 1, hx: w, hy: .1, c: 1, s: 0, r: w, top: z + h }; G.World.add(so); const D = { o, so, x, y, z, w, h, d, n, ph, k: 0, v: -1, near, inside, hold: 0 }; doors.push(D); lay(D); return D;
  }
  const M4 = new T.Matrix4(), M5 = new T.Matrix4(); function lay(D) {
    if (Math.abs(D.k - D.v) < 1e-4) return; D.v = D.k; const r = .28, top = D.h - .1, arc = r * PI / 2;
    for (let i = 0; i < D.n; i++) { const s = (i + .5) * D.ph + D.k * (D.h + .35); let y = 0, z = s, a = 0; if (s > top) { const u = Math.min(1, (s - top) / arc); a = u * PI / 2; y = r * (1 - Math.cos(a)); z = top + r * Math.sin(a); if (s > top + arc) y += s - top - arc; } M4.makeTranslation(D.x, D.y - D.d * y, D.z + z); M4.multiply(M5.makeRotationX(D.d < 0 ? -a : a)); D.o.setMatrixAt(i, M4); }
    D.o.instanceMatrix.needsUpdate = true; D.so.top = D.k > .72 ? -99 : D.z + D.h;
  }
  let hum = null; function motor(on, d) {
    const a = G.audio?.(); if (!a) return; if (on && !hum && d < 30) { const g = a.createGain(), o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 62; o2.type = 'square'; o2.frequency.value = 124.7; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(G.fx()); o.start(); o2.start(); hum = { a, g, o, o2 }; }
    if (hum && on) hum.g.gain.setTargetAtTime(.05 / (1 + d * .18), hum.a.currentTime, .05); if (hum && !on) { const h = hum; hum = null; h.g.gain.setTargetAtTime(0, h.a.currentTime, .05); setTimeout(() => { h.o.stop(); h.o2.stop(); }, 400); }
  }

  function build() {
    const b = Life.building(K), H = 2.95, { box, wall } = b, hx = 4, hy = 3.95;
    wall('y', [-hy, hy], -hx, H, [], -1); wall('y', [-hy, hy], hx, H, [], 1); wall('x', [-hx, hx], hy, H, [[-1.5, 1.5, 1.9, 2.4, 1]], 1); wall('x', [-hx, hx], -hy, H, [[-3.35, 3.35, 0, 2.5]], -1);
    box('ceil', -hx, -hy, H, hx, hy, H + .05, 0); box('out', -hx - .15, -hy - .15, H + .05, hx + .15, hy + .15, H + .38, 0);
    // رف عدة، وكفرات، وطاولة
    for (const z of [.5, 1.1, 1.7]) box('steel', -1.9, hy - .5, z, 1.9, hy - .12, z + .04, 0); for (const x of [-1.9, 0, 1.86]) box('steel', x, hy - .5, 0, x + .04, hy - .12, 1.8, x === 0); [[-1.7, .54, 'red', .4, .3], [-1.1, .54, 'box', .5, .34], [-.4, .54, 'green', .3, .36], [.3, .54, 'box', .6, .4], [1.2, .54, 'dark', .5, .25], [-1.6, 1.14, 'box', .45, .35], [-.9, 1.14, 'white', .25, .3], [-.5, 1.14, 'red', .2, .28], [.4, 1.14, 'dark', .7, .2], [1.3, 1.14, 'box', .4, .36], [-1.5, 1.74, 'box', .6, .3], [.5, 1.74, 'box', .7, .34]].forEach(([x, z, m, w, h]) => box(m, x, hy - .46, z, x + w, hy - .18, z + h, 0));
    for (const x of [-2.2, 2.2]) box('glow', x - .7, -.06, H - .05, x + .7, .06, H - .01, 0);
    b.done();
    const z = K.z, Q = new T.Group(), flo = new T.Mesh(new T.PlaneGeometry(hx * 2 - .2, hy * 2), GFX.std({ color: 0x77756f, roughness: .4, map: tex(512, 512, (x, W, Y) => { x.fillStyle = '#fff'; x.fillRect(0, 0, W, Y); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '60,65,70' : '255,255,255'},${Math.random() * .25})`; x.fillRect(Math.random() * W, Math.random() * Y, 2, 2); } for (const c of [145, 367]) { const g = x.createRadialGradient(c, 190, 4, c, 190, 40); g.addColorStop(0, 'rgba(20,16,12,.55)'); g.addColorStop(1, 'rgba(20,16,12,0)'); x.fillStyle = g; x.fillRect(c - 50, 140, 100, 100); } x.fillStyle = '#e3b52c'; x.fillRect(253, 30, 6, 420); }) }, null, { e: .7 })); flo.position.set(K.x, K.y, z + .022); flo.receiveShadow = true; Q.add(flo);
    // الكفرات المرصوصة بالزاوية
    { const o = new T.InstancedMesh(new T.TorusGeometry(.25, .1, 10, 22), GFX.std({ color: 0x17181a, roughness: .9 }, null, { e: .3 }), 4); for (let i = 0; i < 4; i++) o.setMatrixAt(i, M4.makeTranslation(K.x + 3.45, K.y + 3.4, z + .12 + i * .2)); o.castShadow = true; Q.add(o); G.World.add({ x: K.x + 3.45, y: K.y + 3.4, r: .36, top: z + .9 }); }
    // مظلة الموقف الثاني
    { const x0 = 358.1, x1 = 362.5, y0 = -696, y1 = -684.6, N = 12, p = [], n = [], u = [], I = [], steel = GFX.std({ color: 0xd9d4c8, roughness: .5, metalness: .3 }, null, { e: .6 }); for (let j = 0; j <= 4; j++) for (let i = 0; i <= N; i++) { const a = i / N, yy = y0 + (y1 - y0) * j / 4, h = 2.5 + Math.sin(a * PI) * .62; p.push(x0 - .15 + (x1 - x0 + .3) * a, yy, z + h); n.push(-Math.cos(a * PI) * .4, 0, .92); u.push(a * 4, j); if (j < 4 && i < N) { const q = j * (N + 1) + i; I.push(q, q + 1, q + N + 2, q, q + N + 2, q + N + 1); } }
      const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); e.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); e.setIndex(I); const o = new T.Mesh(e, new T.MeshLambertMaterial({ color: 0xd8c9a6, side: T.DoubleSide, emissive: 0x6b5c3c, emissiveIntensity: .25 })); o.castShadow = true; Q.add(o);
      const post = new T.InstancedMesh(new T.CylinderGeometry(.05, .05, 2.52, 10).rotateX(PI / 2).translate(0, 0, 1.26), steel, 6), rib = new T.InstancedMesh(new T.TorusGeometry(1, .028, 6, 18, PI), steel, 3); let k = 0; for (const y of [y0 + .1, (y0 + y1) / 2, y1 - .1]) { for (const x of [x0, x1]) { post.setMatrixAt(k++, M4.makeTranslation(x, y, z)); G.World.add({ x, y, r: .1, top: z + 2.5 }); } rib.setMatrixAt(k / 2 - 1, M4.makeRotationX(PI / 2).premultiply(M5.makeScale((x1 - x0) / 2, 1, .62)).premultiply(new T.Matrix4().makeTranslation((x0 + x1) / 2, y, z + 2.47))); } post.castShadow = true; Q.add(post, rib); }
    G.scene.add(Q); Q.traverse(o => { if (!o.isInstancedMesh) o.updateMatrix(); });
    door(K.x, K.y - hy + .16, z, 3.35, 2.5, -1, 10.5, (p, m = 0) => Math.abs(p.x - K.x) < 4.2 && p.y > K.y - 7.2 && p.y < K.y + 4);
    // قراج فهد: يفتح لك ولسيارته، ووراه صورة جوا القراج
    const F = City.fahd; if (F) { const im = new T.Mesh(new T.PlaneGeometry(F.w * 2, 2.5).rotateX(PI / 2), new T.MeshBasicMaterial({ map: tex(512, 232, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b2722'); g.addColorStop(.6, '#4a4238'); g.addColorStop(1, '#5d564c'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#37322b'; x.fillRect(90, 30, W - 180, 120); x.fillStyle = '#6a6156'; x.beginPath(); x.moveTo(0, H); x.lineTo(90, 150); x.lineTo(W - 90, 150); x.lineTo(W, H); x.fill(); x.strokeStyle = '#1f1b17'; x.lineWidth = 2; for (const a of [70, 100]) { x.beginPath(); x.moveTo(110, a); x.lineTo(W - 110, a); x.stroke(); } const C = ['#7d2f26', '#8a6b3c', '#3c5a48', '#77706a', '#8a6b3c']; for (let i = 0; i < 14; i++) { x.fillStyle = C[i % 5]; const h = 10 + i * 7 % 12; x.fillRect(118 + i % 7 * 40, (i < 7 ? 70 : 100) - h, 26, h); } x.fillStyle = '#d9cfae'; x.fillRect(W / 2 - 50, 8, 100, 5); }) })); im.rotation.z = F.d > 0 ? PI : 0; im.position.set(F.x, F.y - F.d * .035, F.z + 1.25); G.scene.add(im); im.updateMatrix(); const D = door(F.x, F.y, F.z, F.w, 2.5, F.d, 9, () => 0); D.flat = 1; D.so.top = F.z + 3; }
  }
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

  // ---- السيارات الواقفة
  function spot(i) { const k = S().kr ??= {}; if (k[i]) return k[i]; const used = Object.entries(k).filter(([j]) => +j !== i && S().cars.includes(+j)).map(e => e[1]), b = G.body().p, f = SLOT.find(q => !used.some(u => Math.hypot(u[0] - q[0], u[1] - q[1]) < 3) && Math.hypot(b.x - q[0], b.y - q[1]) > 3.2); return f ? k[i] = [f[0], f[1], PI] : null; }
  function gone(i) { const o = show[i]; if (!o) return; G.scene.remove(o.g); o.g.traverse(q => { if (q.geometry && q.userData.o) q.geometry.dispose(); }); const L = G.World.dyn, n = L.indexOf(o.so); if (n >= 0) L.splice(n, 1); delete show[i]; }
  async function put(i, p) { if (busy) return; busy = 1; try { await G.need(i); await Garage.need(Garage.of(i)).catch(() => { }); } catch { busy = 0; return; } busy = 0; if (!S()?.cars.includes(i) || S().car === i || show[i]) return;
    const C = { ...Garage.spec(i), color: color(i) }, c = buildCar(C, G.env), a = p[2], z = G.World.height(p[0], p[1]); c.wheels.forEach((w, j) => w.h.position.set((j % 2 ? -1 : 1) * C.track, C.wb[j < 2 ? 0 : 1], -.29)); c.g.position.set(p[0], p[1], z + C.R + .31); c.g.rotation.z = a; if (c.dU) c.dU.value = .12; G.scene.add(c.g); const so = { box: 1, hx: .96, hy: 2.42, r: 2.65, x: p[0], y: p[1], c: Math.cos(a), s: Math.sin(a), top: z + 1.6, dyn: 1 }; G.World.dyn.push(so); show[i] = { g: c.g, so, p }; }
  // يركب سيارة ثانية من مكانها، والأولى تبقى وين ما وقفها
  async function take(i) {
    const s = S(), old = s.car, b = G.body(), p = (s.kr ??= {})[i] || spot(i); if (i === old || !p) return; if (b.v.length() > 1.5) return G.say('وقّف أول'); const at = [b.p.x, b.p.y, Math.atan2(-2 * (b.q.x * b.q.y - b.q.w * b.q.z), 1 - 2 * (b.q.x ** 2 + b.q.z ** 2))], home = Math.hypot(at[0] - 350, at[1] + 691) < 30;
    G.blip(520); await G.need(i); gone(i); delete s.kr[i]; if (home) s.kr[old] = at; else delete s.kr[old]; last = i; await Jobs._.drive(i); G.place(p[0], p[1], p[2]); if (!home) spot(old); if (Life.on) Life.getIn(); G.say('ركبت ' + Jobs._.CAR[i][0]); Life.store();
  }
  function menu() { const s = S(), N = Jobs._.CAR; Jobs.sheet('قراجك', s.cars.map(i => [N[i][0], i === s.car ? null : () => { $('sheet').classList.remove('on'); take(i); }, i === s.car ? 'معك الحين' : 'واقفة بالقراج']), 'السيارة اللي معك تبقى وين ما وقفتها'); }

  function tick(dt) {
    if (!G) return; const q = me(), bp = G.body().p; let mv = 0, md = 99;
    for (const D of doors) { const dc = Math.hypot(q.x - D.x, q.y - D.y), c = Khawi.carAt?.(), n = D.flat ? dc < 7 || c && Math.hypot(c.x - D.x, c.y - D.y) < 6.5 && c.v > .3 : dc < (Life.on ? 4.5 : D.near) || D.inside(q) || D.inside(bp) && Math.abs(bp.y - D.y) < 3.1; if (n) D.hold = 1.6; else D.hold -= dt; const to = D.hold > 0 ? 1 : 0; if (D.k !== to) { D.k = to > D.k ? Math.min(1, D.k + dt / 2.1) : Math.max(0, D.k - dt / 2.6); lay(D); if (D.flat) D.so.top = D.z + 3; mv = 1; md = Math.min(md, dc); } } motor(mv, md);
    const s = S(); if (!Life.active || !s?.cars) return; const d = Math.hypot(q.x - 350, q.y + 691); if (last >= 0 && last !== s.car && s.cars.includes(last) && lastP) { s.kr ??= {}; if (!s.kr[last]) { if (Math.hypot(lastP[0] - 350, lastP[1] + 691) < 22 && Math.hypot(bp.x - lastP[0], bp.y - lastP[1]) > 3) s.kr[last] = lastP; } } if (last !== s.car) { gone(s.car); if (s.kr) delete s.kr[s.car]; last = s.car; }
    if ((wait -= dt) > 0) return; wait = .5; { const b = G.body(); lastP = [b.p.x, b.p.y, Math.atan2(-2 * (b.q.x * b.q.y - b.q.w * b.q.z), 1 - 2 * (b.q.x ** 2 + b.q.z ** 2))]; }
    for (const i in show) if (!s.cars.includes(+i) || d > 130) { gone(i); if (!s.cars.includes(+i) && s.kr) delete s.kr[i]; } else show[i].g.visible = d < 80; if (d < 75) for (const i of s.cars) if (i !== s.car && !show[i] && !busy) { const p = spot(i); if (p) { put(i, p); break; } }
  }
  function init(g) { G = g; build(); for (let i = 0; i < 6; i++) Life.acts.push({ get x() { return show[i]?.p[0] ?? 1e6; }, get y() { return show[i]?.p[1] ?? 1e6; }, r: 3.5, label: () => 'اركب ' + Jobs._.CAR[i][0], fn: () => take(i), when: () => !!show[i], B: K }); }
  return { init, tick, menu, take, K, show, doors, near: () => Math.hypot(me().x - 350, me().y + 691) < 24 };
})();
