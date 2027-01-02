// الجهاز: يعرف الجوال من الكمبيوتر لحاله، ويبدّل لو تغيّر التحكم (آيباد بكيبورد، لابتوب بشاشة لمس).
const Dev = (() => {
  const $ = i => document.getElementById(i), mm = q => !!window.matchMedia && matchMedia(q).matches;
  let pc = !(mm('(pointer: coarse)') || (!mm('(pointer: fine)') && navigator.maxTouchPoints > 0)), lastTouch = -1e9, lock = 0;
  const show = () => document.body.classList.toggle('pc', pc), set = v => { if (v === pc) return; pc = v; if (!pc) { release(); lock = 0; } show(); };
  const typing = e => /INPUT|TEXTAREA/.test(e.target?.tagName || ''), GAME = /^(Key[WASDERCMPGVFTN]|Arrow\w+|Space)$/; show();
  // الماوس الوهمي اللي يطلع بعد اللمس ما ينحسب
  const ptr = e => { if (e.pointerType === 'touch') { lastTouch = performance.now(); set(false); } else if (e.pointerType === 'mouse' && performance.now() - lastTouch > 1000) set(true); };
  addEventListener('pointerdown', ptr, true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) ptr(e); }, true);
  addEventListener('keydown', e => { if (GAME.test(e.code) && !typing(e)) set(true); }, true);
  // أي شاشة تحتاج الماوس. شاشة جديدة؟ زدها هنا بس: الماوس ينفك لها ويرجع لحاله إذا تسكّرت
  const open = () => !!(Cfg.open || Mini.on || Garage.on || Chat.on || Edit.on || Arena.rp || Doctor.stuck || $('offer') || !$('party').hidden || ['sheet', 'places', 'bigmap', 'fade'].some(i => $(i).classList.contains('on')));
  const grab = cv => { try { const p = cv.requestPointerLock(); p?.catch?.(() => { }); } catch { } };
  // كل فك للماوس من اللعبة يمر من هنا (ممنوع exitPointerLock بأي ملف ثاني). mine = الفك منا، فالفك اللي بدونها Esc صدق لأن المتصفح ما يعطينا الزر
  let mine = 0, tryT = 0, tries = 0; const release = () => { if (!document.pointerLockElement) return; mine = 1; lock = 1; tries = 0; document.exitPointerLock(); };
  let had = 0; document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { had = 1; mine = 0; return; } const esc = had && !mine; had = mine = 0; if (esc && pc && document.hasFocus() && !document.hidden) { lock = 1; tries = 0; if (!Cfg.open) Cfg.show(); } });
  // التطبيق يحط شريط أسود لما ينقلب الجوال. هنا نقلب اللعبة نفسها والتطبيق يبقى واقف
  let want = 0; try { want = +localStorage.getItem('aja-wide') || 0; } catch { }
  let rot = 0, ready = 0; const fit = () => { const p = innerHeight > innerWidth; rot = !pc && want && p ? 1 : 0; const w = rot ? innerHeight : innerWidth, h = rot ? innerWidth : innerHeight, r = document.documentElement, b = document.body; b.style.cssText = rot ? `position:fixed;width:${w}px;height:${h}px;left:${innerWidth}px;top:0;transform-origin:0 0;transform:rotate(90deg)` : ''; if (ready) Cfg.pads(); r.classList.toggle('nar', w < 600); r.classList.toggle('wid', w >= 600); r.classList.toggle('low', h <= 430); r.classList.toggle('rot', !!rot); for (const i of ['bWide', 'wide']) { const e = $(i); if (e) { e.hidden = pc || !p; e.textContent = rot ? 'رجّع الشاشة' : 'شاشة كاملة بالعرض'; } } };
  fit(); addEventListener('resize', fit); document.addEventListener('DOMContentLoaded', () => { ready = 1; fit(); });
  const wide = () => { want = want ? 0 : 1; try { localStorage.setItem('aja-wide', want); } catch { } fit(); dispatchEvent(new Event('resize')); };
  return {
    wide, get rot() { return rot; }, W: () => rot ? innerHeight : innerWidth, H: () => rot ? innerWidth : innerHeight, xy: e => rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY], d: (x, y) => rot ? [y, -x] : [x, y],
    get pc() { return pc; }, typing, open,
    // الجوال ينزّل الدقة مثل أول. الكمبيوتر شاشته غالبًا 1x، فتنزل بالنسبة عشان الجهاز الضعيف يستفيد
    levels: top => pc ? [[top, 1], [top * .85, 2], [top * .72, 2], [top * .6, 3]] : [[top, 1], [Math.min(top, 1.75), 2], [Math.min(top, 1.5), 2], [Math.min(top, 1.3), 3]],
    click(cv) { if (pc && !open() && !document.pointerLockElement) grab(cv); },
    // القوائم تحتاج الماوس: نفكّه وقتها ونرجّعه إذا تسكّرت (المتصفح يرفض أول ثانية بعد Esc، فنعيد كم مرة)
    release, tick(cv) { const l = document.pointerLockElement === cv, o = open(); if (l) { if (o) release(); else lock = 0; } else if (lock && !o) { const t = performance.now(); if (!pc || tries > 3) lock = 0; else if (t - tryT > (tries ? 700 : 0)) { tryT = t; tries++; grab(cv); } } }
  };
})();
