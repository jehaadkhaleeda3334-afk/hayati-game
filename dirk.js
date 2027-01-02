// دركسون الشاشة، ومسك دركسون السيارة نفسه من داخل، وإمالة الجوال. كلها تطلع رقم واحد: Dirk.x (+يسار مثل الأسهم)
// الزاوية a بالراديان، مع عقارب الساعة موجب. تنحسب من لفة الإصبع حول المركز، فتكمل لو طلع الإصبع برا الدركسون
const Dirk = (() => {
  const $ = i => document.getElementById(i), PI = Math.PI, cl = (v, a, b) => v < a ? a : v > b ? b : v; let G, e, a = 0, id = null, last = 0, in3 = null, free = 1, lockB = 0, tilt = 0, tiltOn = 0, drawn = 9;
  const V = () => Cfg.V, max = () => V().dt * PI / 180, buzz = ms => { if (V().dv) navigator.vibrate?.(ms); }, wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
  const turn = d => { const m = max(); a = cl(a + d, -m, m); if (Math.abs(a) >= m) { if (!lockB) buzz(14); lockB = 1; } else lockB = 0; };
  // ---- دركسون الشاشة
  const ang = ev => { const r = e.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2; return Math.hypot(x, y) < r.width * .09 ? null : Math.atan2(y, x); };
  const down = ev => { ev.preventDefault(); if (id !== null) return; id = ev.pointerId; in3 = null; free = 0; last = ang(ev); e.classList.add('on'); try { e.setPointerCapture(id); } catch { } };
  const move = ev => { if (ev.pointerId !== id || in3) return; const q = ang(ev); if (q !== null && last !== null) turn(wrap(q - last)); last = q; };
  const up = ev => { if (ev.pointerId !== id) return; id = null; in3 = null; free = 1; e.classList.remove('on'); };
  // ---- دركسون السيارة من داخل: نحوّل مكان الإصبع لسطح الدركسون نفسه
  const o = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), R0 = .185;
  const onRim = ev => { const W = Cabin.wheel; if (!W) return null; W.updateWorldMatrix(true, false); const c = G.cam, [x, y] = Dev.xy(ev), w = Dev.W(), h = Dev.H(), s = p => { p.applyMatrix4(W.matrixWorld).project(c); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h, p.z]; }, O = s(o.set(0, 0, 0)), U = s(u.set(R0, 0, 0)), N = s(v.set(0, R0, 0)); if (O[2] > 1) return null;
    const ax = U[0] - O[0], ay = U[1] - O[1], bx = N[0] - O[0], by = N[1] - O[1], D = ax * by - ay * bx; if (Math.abs(D) < 1) return null; const px = x - O[0], py = y - O[1], i = (px * by - py * bx) / D, j = (ax * py - ay * px) / D; return { r: Math.hypot(i, j), t: Math.atan2(j, i) }; };
  const grab = ev => { if (id !== null || Dev.pc || V().din === 0) return false; const q = onRim(ev); if (!q || q.r < .62 || q.r > 1.4) return false; id = ev.pointerId; in3 = q.t; free = 0; buzz(8); return true; };
  addEventListener('pointermove', ev => { if (in3 === null || ev.pointerId !== id) return; const q = onRim(ev); if (!q) return; if (q.r > .15) turn(-wrap(q.t - in3)); in3 = q.t; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, up);
  // ---- الإمالة: من اتجاه الجاذبية، فتشتغل والجوال مايل لقدام أو واقف
  const ori = ev => { if (ev.beta === null) return; const b = ev.beta * PI / 180, g = ev.gamma * PI / 180, x = -Math.cos(b) * Math.sin(g), y = Math.sin(b), s = Dev.rot ? PI / 2 : (screen.orientation?.angle ?? window.orientation ?? 0) * PI / 180; tilt = -Math.asin(cl(x * Math.cos(s) - y * Math.sin(s), -1, 1)); tiltOn = 1; };
  let lis = 0; async function ask() { try { const D = window.DeviceOrientationEvent; if (D?.requestPermission && await D.requestPermission() !== 'granted') { G?.say('الإمالة تحتاج إذن الحركة', 'اختر «إمالة الجوال» مرة ثانية ووافق'); return; } if (!lis) { lis = 1; addEventListener('deviceorientation', ori); } } catch { } }
  // آيفون يطلب الإذن من ضغطة كل مرة تنفتح اللعبة
  addEventListener('click', () => { if (!lis && Cfg.V.dk === 3 && !Dev.pc) ask(); });
  function init(g) { G = g; e = $('W'); e.addEventListener('pointerdown', down); e.addEventListener('pointermove', move); e.addEventListener('lostpointercapture', up); e.addEventListener('contextmenu', ev => ev.preventDefault()); }
  // يرجع لحاله: شوي شوي وأنت واقف، وأسرع مع السرعة
  function tick(dt, sp) {
    if (Life.on || Dev.pc) { a = 0; id = null; in3 = null; free = 1; }
    if (V().dk === 3 && tiltOn && id === null && !Dev.pc) { const q = Math.abs(tilt) < .035 ? 0 : (tilt - Math.sign(tilt) * .035) / .52, to = cl(q, -1, 1) * max(); a += (to - a) * Math.min(1, dt * 12); }
    else if (free && a) { const k = 1.1 + 5.5 * cl(sp / 16, 0, 1), s = Math.min(Math.abs(a) * (1.2 + k), 2 + k * 1.6) * dt; a = Math.abs(a) <= s + .002 ? 0 : a - Math.sign(a) * s; }
    if (e && Math.abs(a - drawn) > .002) { drawn = a; e.firstElementChild.style.transform = `rotate(${(a * 180 / PI).toFixed(1)}deg)`; }
  }
  const x = () => { const r = a / max() * V().ds / 100, k = cl(Math.abs(r), 0, 1); return -Math.sign(r) * Math.pow(k, 1.15); };
  return { init, tick, grab, ask, get x() { return a ? x() : 0; }, get a() { return a; }, get on() { return a !== 0 || id !== null; }, get held() { return id !== null; }, set a(v) { a = v; } };
})();
