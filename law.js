// النظام: حد السرعة لكل شارع، كاميرات ساهر وكاميرات الحزام، ربط الحزام، والرصيف قدام الشرطة
const Law = (() => {
  const T = THREE, PI = Math.PI, $ = i => document.getElementById(i), ar = n => Jobs.ar(n); let G, belt = false, was = false, chT = 0, drv = 0, curbT = 0, warn = 0, last = -1, fl;
  const RD = y => y < -7700 ? Nafud.road2(y) : Nafud.road(y);
  // س، ص، اتجاه السير اللي تصوره، حزام؟
  const CAM = [], SIGN = [];
  function limit(x, y) {
    if (Arena.paved(x, y)) return 0; { const q = Nuqta.limit(x, y); if (q) return q; } if (inTown(x, y)) { const C = Town({ x, y }); return Math.abs(x - C.MX) < 11 || Math.abs(y - C.MY) < 11 ? 80 : 50; }
    if (G.World.surface(x, y) !== 0) return 0; if (y < -1040) { const d = y < -7300 && y > -7860 ? 0 : 1; return d ? 120 : 80; } return 80;
  }
  function build() {
    const hw = (y, s, belt) => { const x = RD(y), dx = RD(y - 1) - x, a = Math.atan2(-1, dx), rx = Math.sin(a), ry = -Math.cos(a); return [x + rx * s * 6.6, y + ry * s * 6.6, s > 0 ? a : a + PI, belt]; };
    for (const [y, s, b] of [[-1750, 1, 0], [-3350, -1, 0], [-5300, 1, 1], [-6650, -1, 0], [-9300, 1, 0]]) CAM.push(hw(y, s, b)); for (const [C, L] of [[City, 1], [City2, 0]]) { const m = (a, b) => (a + b) / 2; CAM.push([C.MX + 10.6, m(C.CY[1], C.CY[2]), PI / 2, 1], [m(C.CX[1], C.CX[2]) + 30, C.MY - 10.6, 0, 0], [m(C.CX[L ? 2 : 1], C.CX[L ? 3 : 2]) - 30, C.MY + 10.6, PI, 1]); for (const c of CAM.slice(-2)) c[0] = C.bay?.slide(c[0], c[1], 1) ?? c[0]; }
    for (const y of [-1120, -2150, -3050, -3900, -5000, -6000, -6900, -8300, -9800, -11500]) for (const s of [1, -1]) SIGN.push([...hw(y + s * 25, s).slice(0, 3), 120]); for (const y of [-7380]) SIGN.push([...hw(y, 1).slice(0, 3), 80]); for (const C of [City, City2]) SIGN.push([C.MX - 10.7, C.CY[C.NY - 1] - 40, -PI / 2, 80], [C.MX + 10.7, C.CY[0] + 40, PI / 2, 80], [C.CX[0] + 7.2, (C.CY[1] + C.CY[2]) / 2, PI / 2, 50], [C.CX[C.NX - 1] - 7.2, (C.CY[1] + C.CY[2]) / 2, -PI / 2, 50]);
    const box = (w, d, h, x, y, z) => new T.BoxGeometry(w, d, h).translate(x, y, z), cyl = (r, h, z) => new T.CylinderGeometry(r, r, h, 10).rotateX(PI / 2).translate(0, 0, z), z = (x, y) => G.World.height(x, y) + curbAt(x, y), m4 = new T.Matrix4(), put = (g, mat, L) => { const o = new T.InstancedMesh(g, mat, L.length); L.forEach(([x, y, a], i) => { m4.makeRotationZ(a - PI / 2); m4.setPosition(x, y, z(x, y)); o.setMatrixAt(i, m4); }); o.castShadow = true; o.frustumCulled = false; o.matrixAutoUpdate = false; G.scene.add(o); };
    const steel = GFX.std({ color: 0x9aa0a4, roughness: .45, metalness: .6 }, null, { e: .5 }), grey = GFX.std({ color: 0xd9dbd8, roughness: .5 }, null, { e: .3 }), dark = GFX.std({ color: 0x0b0d10, roughness: .12, metalness: .3 }, null, { e: .7 });
    put(cyl(.07, 3.4, 1.7), steel, CAM); put(box(.62, .5, .78, 0, 0, 3.5), grey, CAM); put(box(.3, .03, .26, -.12, -.26, 3.62), dark, CAM); put(box(.46, .03, .2, 0, -.26, 3.28), dark, CAM); for (const c of CAM) G.World.add({ x: c[0], y: c[1], r: .18, top: z(c[0], c[1]) + 3.8 });
    put(cyl(.035, 2.5, 1.25), steel, SIGN); for (const v of [50, 80, 120]) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#cf1f1a'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 98, 0, 7); x.fill(); x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${v > 99 ? 92 : 112}px system-ui,sans-serif`; x.fillText(v, 128, 134); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; put(new T.CircleGeometry(.42, 28).rotateX(PI / 2).translate(0, -.045, 2.5), new T.MeshLambertMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .12 }), SIGN.filter(s => s[3] === v)); } put(new T.CircleGeometry(.42, 28).rotateX(-PI / 2).translate(0, -.03, 2.5), steel, SIGN);
  }
  const flash = () => { fl.style.transition = 'none'; fl.style.opacity = .75; G.blip(1500); requestAnimationFrame(() => requestAnimationFrame(() => { fl.style.transition = ''; fl.style.opacity = 0; })); };
  function buckle(v) { belt = v; $('bBelt').hidden = v || !drv; if (v) { G.blip(520); setTimeout(() => G.blip(760), 90); } }
  const gateway = (x, y) => { const C = y < -4200 ? City2 : City; if (C.inDW(x, y, 1.6)) return true; for (const l of C.LOTS) if (x > l[0] - 2 && x < l[2] + 2 && y > l[1] - 4 && y < l[3] + 4) return true; for (const q of [Life.GAS, Life.GAS2]) if (Math.hypot(x - q.x, y - q.y) < 30) return true; return Life.ALL.some(q => Math.abs(x - q.x) < q.hx + 9 && Math.abs(y - q.y) < q.hy + 11); };
  function tick(dt, playing) {
    if (!G) return; const on = playing && !Life.on; if (on !== was) { was = on; drv = on; buckle(false); chT = 0; curbT = 0; } const L = $('lim'); if (!on) { L.hidden = true; $('bBelt').hidden = true; return; } const arena = Arena.on; $('bBelt').hidden = belt || arena;
    const b = G.body(), v = b.v.length(), k = v * 3.6, x = b.p.x, y = b.p.y, f = new T.Vector3(0, 1, 0).applyQuaternion(b.q), now = performance.now();
    if ((warn += dt) > .25) { warn = 0; const l = limit(x, y); L.hidden = !l || arena; if (l !== last) { last = l; L.textContent = l; } L.classList.toggle('over', l && k > l + 5); tick.l = l; }
    if (arena) return; const l = tick.l;
    // تنبيه الحزام: ثلاث رنات كل شوي لين تربطه
    if (!belt && k > 15 && (chT += dt) > 0) { chT = -4; for (let i = 0; i < 3; i++) setTimeout(() => G.blip(1180), i * 220); }
    for (const c of CAM) { const dx = x - c[0], dy = y - c[1]; if (dx * dx + dy * dy > 500 || v < 4 || now - (c.t || -1e9) < 25000 || f.x * Math.cos(c[2]) + f.y * Math.sin(c[2]) < .5) continue; const over = l ? k - l : 0; if (over > 7) { c.t = now; flash(); Street.violate('ساهر: سرعتك ' + ar(Math.round(k)) + ' والحد ' + ar(l), over > 40 ? 800 : over > 20 ? 300 : 150, 1); } else if (c[3] && !belt) { c.t = now; flash(); Street.violate('كاميرا الحزام: ما ربطت الحزام', 150, 1); } }
    // الرصيف: بس إذا مشى عليه بسرعة قدام الدورية. الداخل والطالع من مدخل بيت أو موقف أو محطة أو محل، واللي يلبّق بهدوء، ما عليه شي. وأول مرة تنبيه
    if (inTown(x, y) && v > 5.5 && curbAt(x, y) > .1 && b.grounded && !gateway(x, y)) { if ((curbT += dt) > .5 && curbT < 90) for (const c of City.cars) if (c.k === 2 && !c.chase) { const d = Math.hypot(c.solid.x - x, c.solid.y - y); if (d < 60 && Street.clear(c.solid.x, c.solid.y, x, y, c.solid)) { curbT = 100; if (!Life.S.cw) { Life.S.cw = 1; G.say('انزل من الرصيف!', 'الدورية نبّهتك، المرة الجاية ٥٠٠ ريال'); G.blip(300); } else Street.violate('ماشي على الرصيف قدام الدورية', 500); break; } } } else if (curbT > 90) { curbT -= dt; if (curbT < 92) curbT = 0; } else curbT = 0;
  }
  return { init(g) { G = g; fl = document.createElement('div'); fl.id = 'flash'; document.body.append(fl); $('bBelt').onclick = () => buckle(true); build(); }, tick, limit, CAM, SIGN, buckle, get belt() { return belt; } };
})();
