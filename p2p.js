// اللعب الجماعي برا claude.ai: جهاز لجهاز، بدون حساب. الكلمة هي العنوان، وأول واحد يكتبها يصير المضيف
const P2P = () => {
  const me = { peer: 'me', sameTab: true, isMe: true, kind: 'viewer', presence: {} }, O = new Map(), CN = new Map(), F = []; let peer = null, host = false, up = null, word = '', gen = 0, last = 0, bad = '', lib = null, heard = 0, step = '', fails = 0;
  const list = () => [me, ...O.values()], fire = (left = []) => F.forEach(f => f({ peers: list(), joined: [], updated: [], left })), mk = (id, p) => ({ peer: id, sameTab: false, isMe: false, kind: 'viewer', presence: p && typeof p === 'object' ? p : {} });
  const load = () => lib ??= window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'peerjs.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(); }; document.head.append(s); });
  const gone = id => { const o = O.get(id); CN.delete(id); if (o) { O.delete(id); fire([o]); } };
  function push(f) { const n = performance.now(); if (!f && n - last < 60) return; last = n; if (host) { const all = [[me.peer, me.presence], ...[...O.values()].map(o => [o.peer, o.presence])]; for (const c of CN.values()) if (c.open) c.send({ all }); } else if (up?.open) up.send({ p: me.presence }); }
  function close() { gen++; for (const c of CN.values()) c.close(); CN.clear(); up?.close(); up = null; peer?.destroy(); peer = null; host = false; const L = [...O.values()]; O.clear(); if (L.length) fire(L); }
  async function open(w, wait = 0) {
    close(); if (w !== word) fails = 0; word = w; bad = ''; step = 'sig'; if (!w) return fire(); const g = gen; try { await load(); if (wait) await new Promise(r => setTimeout(r, wait)); } catch { bad = 'net'; return fire(); } if (g !== gen) return;
    const id = 'hayati-' + [...new TextEncoder().encode(w)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 56), cfg = window.P2PCFG || {}, again = t => { if (g === gen) open(w, t); };
    peer = new window.Peer(id, cfg); peer.on('open', i => { if (g !== gen) return; host = true; step = 'wait'; me.peer = i; fire(); });
    peer.on('connection', c => { c.on('open', () => { if (CN.size >= 7) return c.close(); CN.set(c.peer, c); push(1); }); c.on('data', d => { if (!CN.has(c.peer)) return; O.set(c.peer, mk(c.peer, d?.p)); fire(); }); c.on('close', () => gone(c.peer)); c.on('error', () => gone(c.peer)); c.peerConnection?.addEventListener?.('connectionstatechange', () => { if (/failed|closed/.test(c.peerConnection.connectionState)) gone(c.peer); }); });
    peer.on('disconnected', () => { if (g === gen && peer && !peer.destroyed) setTimeout(() => { if (g === gen && peer?.disconnected && !peer.destroyed) peer.reconnect(); }, 1500); });
    peer.on('error', e => { if (g !== gen) return; if (e.type === 'unavailable-id') join(id, g, again); else if (!host) { bad = 'net'; fire(); again(5000); } });
  }
  function join(id, g, again) {
    peer.destroy(); const p = peer = new window.Peer(window.P2PCFG || {}); p.on('open', i => { if (g !== gen) return; me.peer = i; step = 'found'; fire(); up = p.connect(id, { reliable: false, serialization: 'json' }); let ok = 0; heard = performance.now(); const back = () => { if (g === gen) again(400 + Math.random() * 1600); }, T = setTimeout(() => { if (!ok) { fails++; back(); } }, 12000);
      up.on('open', () => { ok = 1; fails = 0; step = 'in'; clearTimeout(T); bad = ''; push(1); }); up.on('data', d => { if (g !== gen || !Array.isArray(d?.all)) return; heard = performance.now(); const s = new Set(), left = []; for (const [k, v] of d.all) if (k !== me.peer && typeof k === 'string') { s.add(k); O.set(k, mk(k, v)); } for (const [k, o] of O) if (!s.has(k)) { O.delete(k); left.push(o); } fire(left); }); up.on('close', back); up.peerConnection?.addEventListener?.('connectionstatechange', () => { if (up && /failed/.test(up.peerConnection?.connectionState)) { if (!ok) { fails++; clearTimeout(T); } back(); } }); });
    p.on('error', e => { if (g !== gen) return; if (e.type === 'peer-unavailable') again(300 + Math.random() * 900); else { bad = 'net'; fire(); again(5000); } });
  }
  setInterval(() => push(), 70); setInterval(() => { if (up && O.size && performance.now() - heard > 5000) { const w = word; open(w, Math.random() * 1500); } }, 1000); addEventListener('pagehide', close);
  return { p2p: 1, peers: list, presence: async d => { for (const k in d) if (d[k] === null) delete me.presence[k]; else me.presence[k] = d[k]; push(); }, onPeers(f) { F.push(f); setTimeout(() => f({ peers: list(), joined: [], updated: [], left: [] }), 0); }, word: w => open(w), get bad() { return bad; }, get step() { return step; }, get fails() { return fails; }, get host() { return host; } };
};
