// إحساس السواقة: ثقل الدركسون ورجوعه، ودعسة البنزين، ودعسة الفرامل. نفسها للجوال والكيبورد واليد
const Drive = (() => {
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  return {
    // الدركسون: له ثقل (يبدأ بشويش ويسرع)، يثقل مع السرعة، ويرجع لحاله إذا السيارة ماشية
    steer(b, tx, dt, sK = 1) {
      const C = b.C, sp = b.v.length(), w = b.S?.[3] || 1, g = C.grip || .85, L = C.wb[0] - C.wb[1];
      // أقصى لفة على قد المسكة، فاللفة العادية تلف وما تزحلق. وإذا السيارة منحرفة يعطيك زيادة تلحقها فيها
      b.iq.copy(b.q).conjugate(); const vl = b.a.copy(b.v).applyQuaternion(b.iq), side = sp > 4 && vl.y > 1 ? Math.atan2(-vl.x, vl.y) : 0, lim = cl(Math.atan(L * 9.4 * g / Math.max(9, sp * sp)) + .115, .1, .64);
      const road = b.surf === 0 || b.sf0 === 0, max = road ? lim : Math.max(lim, .64 + (.075 - .64) * cl(sp / 36, 0, 1) ** .62), slide = Math.abs(side) > .09 ? side : 0;
      const to = tx ? cl(tx * max + (tx * slide > 0 ? slide : 0), -.64, .64) : slide * .6, free = !tx, back = .25 + 2.1 * cl(sp / 7, 0, 1), rate = (free ? back : (tx * b.steer < 0 ? 2.3 : 1.75) * (road ? 1 / (1 + (sp / 15) ** 2) : 1 - .5 * cl(sp / 30, 0, 1))) * sK * w;
      const want = cl((to - b.steer) * 9, -rate, rate); b.sv += (want - b.sv) * Math.min(1, dt * (free ? 9 : 11) * w); b.steer = cl(b.steer + b.sv * dt, -.66, .66); if (free && Math.abs(b.steer - to) < .002 && Math.abs(b.sv) < .05) { b.steer = to; b.sv = 0; }
    },
    gas(b, g, dt) { const q = b.S?.[4] || 3; b.thr += (g - b.thr) * Math.min(1, dt * (g < b.thr ? 7 : q * (1 + .5 * cl(1 - b.v.length() / 6, 0, 1)))); },
    // الدعسة السريعة فرملة عادية، وإذا ثبّت رجلك توصل لآخرها وتقفل الكفرات
    brake(b, g, dt) { b.brk = g ? (g < b.brk ? g : Math.min(g, b.brk + dt * (b.sf0 === 0 && !b.eoff ? 5 : b.brk < .55 ? 3 : .62))) : Math.max(0, b.brk - dt * 7); }
  };
})();
