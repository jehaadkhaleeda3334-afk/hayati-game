// العب مع خويّك: كل واحد يكتب نفس الكلمة، يطلع لكم إنكم مع بعض، واللي يضغط ابدأ يدخّل الكل جنب بعض
const Party = (() => {
  const $ = i => document.getElementById(i), PI = Math.PI; let room = null, word = '', st = '', dead = 0, going = 0, seen = [], open = false, shown = '';
  const norm = s => s.toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu, '').slice(0, 24);
  const nm = p => String(p.presence?.n || 'خويّك').slice(0, 16), mates = () => word && room ? room.peers().filter(p => !p.sameTab && p.kind === 'viewer' && p.presence?.g === word) : [], inGame = p => Array.isArray(p.presence?.p);
  const say = (t, k = '') => { const e = $('ptS'); if (shown !== t) { shown = t; e.textContent = t; } e.className = k; };
  const NO = 'الرابط لحاله ما يكفي. عط صاحب اللعبة إيميل حسابك، يضيفك من «ادعُ خويّك»، وبعدها افتح الدعوة وحدّث الصفحة. وتقدر تلعب لحالك الحين.';
  function draw() {
    if (!open) return; const b = $('ptGo'), ready = !$('go').disabled, M = mates(); $('ptIn').hidden = !!word || dead; $('ptW').hidden = !word || dead; b.hidden = !word || dead; if (dead) return say(NO, 'bad'); if (!word) return say(room ? '' : 'يتصل…'); if (!room) return say('يتصل…');
    $('ptC').textContent = $('ptWord').value.trim(); if (!M.length) { room.bad ? say('ما وصلنا للسيرفر، نحاول مرة ثانية… شيّك على النت', 'bad') : room.fails > 0 ? say('لقينا خويّك بس شبكة واحد منكم تمنع الاتصال المباشر. جرّبوا واي فاي بدل البيانات، أو واحد يفتح نقطة اتصال للثاني. ما زلنا نحاول (' + room.fails + ')', 'bad') : room.step === 'sig' ? say('١ من ٣: نتصل بالسيرفر…') : room.step === 'found' ? say('٢ من ٣: لقينا الغرفة، نوصلكم ببعض…') : room.step === 'in' ? say('٣ من ٣: اتصلتوا، ننتظر بياناته…') : say(room.p2p ? 'الغرفة جاهزة. ننتظر خويّك: خله يفتح نفس الرابط ويكتب نفس الكلمة بالضبط' : 'ننتظر خويّك… خله يفتح نفس الرابط ويكتب نفس الكلمة'); b.textContent = 'ابدأ وهو يلحقني'; } else { say('✓ معك الحين: ' + M.map(nm).join('، '), 'ok'); b.textContent = M.some(inGame) ? 'ادخل معه' : 'ابدأ سوا'; } b.disabled = !ready || !!going; if (!ready) b.textContent = 'يحمّل الماب…'; if (going) b.textContent = 'يلا…';
  }
  const tell = () => room && room.presence({ n: $('nick').value.trim().slice(0, 16) || 'لاعب', g: word || null, st: st || null }).catch(() => { });
  function set(w) { word = norm(w); st = ''; Net.group = word; tell(); room?.word?.(word); draw(); check(); }
  // إذا واحد ضغط ابدأ، الباقين يدخلون معه لحالهم
  function check() { if (!open || !word || going || $('go').disabled || $('menu').hidden) return; const p = mates().find(p => p.presence.st && !seen.includes(p.presence.st)); if (p && !inGame(p)) { seen.push(p.presence.st); start(); } }
  function spot(p) { const W = __g.World, cb = typeof curbAt === 'function' ? curbAt : City.curb; for (let r = 7; r < 45; r += 3) for (let k = 0; k < 14; k++) { const a = k * PI / 7, x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r; if (cb(x, y) < .05 && !W.near(x, y).some(s => Math.hypot(s.x - x, s.y - y) < s.r + 2.7)) return [x, y]; } return [p[0] + 7, p[1]]; }
  function start() {
    if (going) return; going = 1; st = Math.random().toString(36).slice(2, 9); seen.push(st); tell(); draw(); const M = mates(), pl = M.find(inGame), me = room?.peers().find(p => p.sameTab)?.peer || '', rank = M.filter(p => p.peer < me).length;
    setTimeout(async () => { shut(); $('go').click(); await new Promise(r => setTimeout(r, 60)); Life.getIn(); if (pl) { const q = mates().find(p => p.peer === pl.peer)?.presence.p || pl.presence.p, [x, y] = spot(q); __g.place(x, y, Math.atan2(q[1] - y, q[0] - x) - PI / 2); } else { const h = Life.HOME.car; __g.place(h[0] + rank * 8, h[1], PI / 2); } going = 0; }, 900);
  }
  const shut = () => { open = false; $('party').hidden = true; };
  function show() { open = true; $('party').hidden = false; if (!$('ptN').value) $('ptN').value = $('nick').value; draw(); if (!word) ($('ptN').value ? $('ptWord') : $('ptN')).focus(); }
  function init() {
    $('bParty').onclick = show; $('ptX').onclick = () => { if (word) set(''); shut(); }; $('ptCh').onclick = () => { set(''); $('ptWord').focus(); }; $('ptGo').onclick = start; if (!window.claude?.use) document.querySelector('claude-share button').onclick = async () => { const u = location.href.split('#')[0]; try { if (navigator.share) await navigator.share({ title: 'حياتي', url: u }); else { await navigator.clipboard.writeText(u); $('online').textContent = 'انتسخ الرابط'; } } catch { } };
    $('ptIn').onsubmit = e => { e.preventDefault(); $('nick').value = $('ptN').value.trim(); if (norm($('ptWord').value).length < 2) return say('اكتب كلمة من حرفين أو أكثر', 'bad'); document.activeElement?.blur(); set($('ptWord').value); };
    setInterval(() => { draw(); check(); if (!$('hud').hidden) { const w = $('withm'), n = [...Net.P.values()].map(o => o.n); w.hidden = !n.length || !!$('bPal'); if (n.length) w.textContent = '● معك: ' + n.join('، '); } }, 500);
  }
  init(); return { join(r) { room = r; if (word) tell(); draw(); }, lost() { dead = 1; draw(); }, peers() { draw(); check(); } };
})();
