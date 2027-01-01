// خويّك أونلاين: نادِه، روحوا سوا، بيع وشراء وتحويل فلوس. كل عرض يبقى معلّق لين يرد، وما ينحفظ شي عند أحد.
const Pals = (() => {
  const $ = i => document.getElementById(i), uid = Math.random().toString(36).slice(2, 10), out = { u: uid }, seen = new Map(); let G, off = null, wait = 0, box = null, t = 0;
  const ar = n => Jobs.ar(n), rial = v => ar(v) + ' ريال', S = () => Life.S, me = () => Life.on ? Life.P : G.body().p, at = o => o.w ? { x: o.w[0], y: o.w[1] } : o.p, dist = o => Math.hypot(at(o).x - me().x, at(o).y - me().y), int = (v, a, b) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : a, str = (v, n) => String(v ?? '').slice(0, n), sheet = (...a) => Jobs.sheet(...a), shut = () => Jobs.shut();
  const list = () => [...Net.P.values()].filter(o => o.raw?.u), isOpen = () => $('sheet').classList.contains('on');
  // السيارة اللي توصل من خويّك تتنظّف قبل ما تدخل حسابك
  const clean = c => c && typeof c === 'object' ? { id: int(c.id, 0, 1e9), m: int(c.m, 0, 2), yr: int(c.yr, 2005, 2026), km: int(c.km, 0, 900), cn: str(c.cn, 14), col: int(c.col, 0, 0xffffff), f: (Array.isArray(c.f) ? c.f : []).filter(k => ['eng', 'gear', 'acc', 'ac', 'tyre', 'body'].includes(k)).slice(0, 3), pol: c.pol ? 1 : 0 } : null, slim = c => ({ id: c.id, m: c.m, yr: c.yr, km: c.km, cn: c.cn, col: c.col, f: c.f, pol: c.pol ? 1 : 0 });
  const PL = [['SOUQ', 'حراج بريدة'], ['LOT2', 'المعرض ببريدة'], ['GAS2', 'محطة القصيم'], ['NAF', 'مخيم النفود'], ['TRK1', 'مضمار البر'], ['TRK2', 'مضمار الحجر'], ['REST', 'مطعم الشاورما'], ['HOME', 'البيت']], spot = k => Life[k] && Life[k].x !== undefined ? Life[k] : Life.ALL.find(b => b.key === k) || Trails.TR.find(b => b.key === k);
  function send(o, d) { off = { i: Math.random().toString(36).slice(2, 8), to: o.raw.u, ...d }; wait = 75; out.o = off; shut(); G.blip(760); G.say('وصل ' + o.n, d.k === 'call' ? 'ناديته لمكانك' : d.k === 'go' ? 'قلت له: ' + d.t : 'ننتظر رده'); }
  // ---- القايمة
  function menu() { const L = list(); if (!L.length) return G.say('ما فيه أحد معك الحين', 'أرسل لخويّك الرابط، ويفتح اللعبة بنفس الوقت'); if (L.length === 1) return one(L[0]); sheet('مين تبي؟', L.map(o => [o.n, () => one(o), far(o)])); }
  const far = o => { const d = dist(o); return d < 40 ? 'جنبك' : d < 1000 ? ar(Math.round(d / 10) * 10) + ' م' : ar((d / 1000).toFixed(1)).replace('.', '٫') + ' كم'; };
  function one(o) {
    const n = dist(o) < 45, life = Life.active && !Life.free, w = n ? '' : 'قرّب منه أول'; if (off) return sheet('تنتظر رد ' + o.n, [['الغِ عرضك', () => { drop(); shut(); }]]);
    sheet(o.n, [['نادِه عندك', () => send(o, { k: 'call', x: Math.round(me().x), y: Math.round(me().y) }), 'يطلع له مكانك والطريق'], ['نروح مكان سوا', () => sheet('وين نروح؟', PL.map(([k, t]) => [t, () => { if (Life.active) S().nav = k; send(o, { k: 'go', p: k, t }); }])), ''], ['روح له', () => { shut(); follow(o); }, far(o)], ['انقلني عنده', () => jump(o), 'على طول'],
      ...(life ? [['بع عليه سيارة', n ? () => cars(o) : null, w], ['اشتر سيارته', n ? () => price(o, 'buy') : null, w || 'تعرض عليه سعر'], ['عطه فلوس', n && S().money >= 10 ? () => sheet('كم تعطيه؟', [50, 100, 500, 1000, 5000].map(v => [rial(v), S().money >= v ? () => send(o, { k: 'cash', v }) : null]), 'معك ' + rial(S().money)) : null, w]] : [])], 'أونلاين معك');
  }
  let fol = null; function follow(o) { fol = o; if (Life.active) S().nav = null; G.say('الطريق لـ' + o.n, 'مكانه على الخريطة'); }
  function jump(o) { shut(); const p = at(o), k = Math.random() * 6.28; if (Life.on) { Life._t.out(p.x + Math.cos(k) * 2.2, p.y + Math.sin(k) * 2.2, k + Math.PI); } let bx = p.x, by = p.y; for (let r = 6; r < 40; r += 3) { let ok = 0; for (let q = 0; q < 12; q++) { const x = p.x + Math.cos(q * .524) * r, y = p.y + Math.sin(q * .524) * r; if (curbAt(x, y) < .05 && !G.World.near(x, y).some(s => Math.hypot(s.x - x, s.y - y) < s.r + 2.6)) { bx = x; by = y; ok = 1; break; } } if (ok) break; } G.place(bx, by, Math.atan2(p.y - by, p.x - bx) - Math.PI / 2); G.camReset(); G.say('وصلت عند ' + o.n); }
  // ---- البيع
  function mine() { const s = S(), L = [], m = s.meta?.[s.car]; if (m) L.push([m, 'سيارتك', () => { delete s.meta[s.car]; Jobs._.drive(s.car); }]); else if (s.car === 2) L.push([{ id: 0, m: 2, yr: 2025, km: 12, cn: 'عنابية', col: 0x8f1420, f: [] }, 'سيارتك', () => { s.cars = s.cars.filter(k => k !== 2); delete s.meta?.[2]; Jobs._.drive(1); }]); for (const c of s.sq?.stk || []) L.push([c, 'بمعرضك', () => { s.sq.stk = s.sq.stk.filter(q => q.id !== c.id); }]); return L; }
  function cars(o) { const L = mine(); if (!L.length) return G.say('سيارتك هدية أبوك، ما تنباع', 'اشتر وحدة من الحراج وبعها'); sheet('وش تبيع عليه؟', L.map(([c, w, rm]) => [Souq.nm(c), () => { rmv = rm; price(o, 'sell', c); }, w])); }
  let rmv = null; function price(o, k, c) { const v = c ? Souq.val(c) : 3000, five = q => Math.max(5, Math.round(q / 5) * 5), P = c ? [0, .7, .85, 1, 1.15, 1.35].map(q => q ? five(v * q) : 0) : [1000, 2000, 3000, 4500, 6000, 8000]; sheet(c ? 'بكم تبيع ' + Souq.nm(c) + '؟' : 'كم تعطيه بسيارته؟', P.map(q => [q ? rial(q) : 'هدية ببلاش', k === 'buy' && S().money < q ? null : () => send(o, k === 'sell' ? { k, c: slim(c), v: q } : { k, v: q })]), c ? 'تسوى بالسوق ' + rial(v) : 'معك ' + rial(S().money)); }
  function drop() { off = null; delete out.o; wait = 0; }
  // رده على عرضك
  function settle(o, a) { const f = off; drop(); if (!a.r) return G.say(o.n + ' ما وافق', a.r === 0 && f.k !== 'call' ? 'جرّب سعر ثاني' : ''); const s = S(); G.blip(990); if (f.k === 'call') return G.say(o.n + ': «جايك»'); if (f.k === 'go') return G.say(o.n + ': «يلا»', f.t); if (f.k === 'cash') { s.money = Math.max(0, s.money - f.v); G.say('وصلت الفلوس لـ' + o.n, '-' + rial(f.v)); } if (f.k === 'sell') { rmv?.(); rmv = null; Souq.sync(); s.money += f.v; G.say(o.n + ' اشترى ' + Souq.nm(f.c), f.v ? '+' + rial(f.v) : 'هدية منك'); } if (f.k === 'buy') { const c = clean(a.c); if (!c) return; s.money = Math.max(0, s.money - f.v); get(c, f.v); } Life.hud(1); Life.store(); }
  const get = (c, v) => { c.cost = v; c.id = ++S().sq.id; if (S().sq.hold) return Souq.own(c, Souq.trade(c.m)); S().sq.hold = c; Souq._.take(); };
  const answer = (f, r, x = {}) => { out.a = { i: f.i, r, ...x }; box = null; shut(); };
  function ask(o, f) {
    const no = ['لا، مشكور', () => answer(f, 0)], v = int(f.v, 0, 200000), life = Life.active && !Life.free; box = f; box.o = o; box.t = 60; G.blip(880);
    if (f.k === 'call') return sheet(o.n + ' يناديك', [['سق له', () => { answer(f, 1); follow(o); }, far(o)], ['انقلني عنده', () => { answer(f, 1); jump(o); }, 'على طول'], no]);
    if (f.k === 'go') { const q = PL.find(p => p[0] === f.p); if (!q) return answer(f, 0); return sheet(o.n + ': «نروح ' + q[1] + '؟»', [['يلا', () => { answer(f, 1); if (Life.active) S().nav = q[0]; G.say('وجهتكم: ' + q[1]); }], ['انقلني عنده أول', () => { answer(f, 1); if (Life.active) S().nav = q[0]; jump(o); }], no]); }
    if (!life) return answer(f, 0); const s = S();
    if (f.k === 'cash') return sheet(o.n + ' يعطيك ' + rial(v), [['خذها', () => { s.money += v; answer(f, 1); G.blip(990); G.say('+' + rial(v), 'من ' + o.n); Life.hud(1); Life.store(); }], no]);
    if (f.k === 'sell') { const c = clean(f.c); if (!c) return answer(f, 0); return sheet(o.n + ' يبيع عليك ' + Souq.nm(c), [[v ? 'اشترها بـ' + rial(v) : 'خذها هدية', s.money >= v ? () => { s.money -= v; answer(f, 1); G.blip(990); get(c, v); Life.hud(1); Life.store(); } : null, s.money < v ? 'فلوسك ما تكفي' : ''], no], Souq.info(c) + (c.f.length ? '، وفيها عيوب' : '، ونظيفة') + '، تسوى ' + rial(Souq.val(c))); }
    if (f.k === 'buy') { const L = mine(); return sheet(o.n + ' يشتري سيارتك بـ' + rial(v), [...(L.length ? L.map(([c, w, rm]) => ['بع ' + Souq.nm(c), () => { rm(); Souq.sync(); s.money += v; answer(f, 1, { c: slim(c) }); G.blip(990); G.say('+' + rial(v), 'بعتها على ' + o.n); Life.hud(1); Life.store(); }, w + '، تسوى ' + rial(Souq.val(c))]) : [['ما عندك سيارة تنباع', null, 'هدية أبوك ما تنباع']]), no]); }
    answer(f, 0);
  }
  function tick(dt, playing) {
    const b = $('bPal'); if ((t += dt) < .25) return; const d = t; t = 0; const L = list(); b.hidden = !playing || !L.length; if (!b.hidden) b.textContent = L.length === 1 ? L[0].n : 'ربعك (' + ar(L.length) + ')'; if (!playing) return;
    if (off) { const o = L.find(q => q.raw.u === off.to), a = o?.raw.a; if (!o) { drop(); G.say('خويّك طلع'); } else if (a && a.i === off.i) settle(o, a); else if ((wait -= d) < 0) { drop(); G.say('ما رد عليك ' + o.n); } }
    if (box) { const f = box.o.raw.o; if (!Net.P.has(box.o.id) || !f || f.i !== box.i) { box = null; shut(); G.say('انسحب العرض'); } else if (!isOpen()) answer(box, 0); else if ((box.t -= d) < 0) answer(box, 0); }
    else if (!isOpen() && !Life.busy) for (const o of L) { const f = o.raw.o; if (!f || f.to !== uid || typeof f.i !== 'string' || seen.get(o.id) === f.i) continue; seen.set(o.id, f.i); ask(o, { ...f }); break; }
    if (fol) { if (!Net.P.has(fol.id) || dist(fol) < 14) fol = null; }
  }
  return { init(g) { G = g; $('bPal').onclick = () => isOpen() ? shut() : menu(); }, tick, menu, out, get fol() { return fol && { t: fol.n, x: at(fol).x, y: at(fol).y }; }, get off() { return off; }, uid };
})();
