# المرحلة ٢: من الخام إلى ملفات اللعبة: يفرز برا وداخل بالأشعة (اللي ما يبان من مكان السواق أو من برا ينشال)، يخفف بحد خطأ، ويخبز الظل
# <bv>/bin/python -I tools/car_bake.py <cars.json> <سيارة> <مجلد الخام> <مجلد الناتج> <node_modules> [mats.json] [--only pc,ph,ext,extm]
import numpy as np, json, sys, struct, gzip, base64, subprocess, io, os, time
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; from PIL import Image
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
CF, CAR, SRC, OUT, NM = sys.argv[1:6]; C = json.load(open(CF))[CAR]; only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else ['pc', 'ph', 'ext', 'extm']; T0 = time.time(); HERE = os.path.dirname(os.path.abspath(sys.argv[0]))
log = lambda *a: print(f'{time.time() - T0:5.1f}', *a, flush=True)
def raw(n):
    z = np.load(f'{SRC}/{n}/raw.npz'); return {k: z[k] for k in z.files}
def islands(P, O): # القطع المتصلة داخل كل جسم
    k = np.concatenate([np.round(P.reshape(-1, 3) * 4000).astype(np.int64), np.repeat(O, 3)[:, None].astype(np.int64)], 1); _, v = np.unique(k, axis=0, return_inverse=True); v = v.reshape(-1, 3); n = v.max() + 1; g = coo_matrix((np.ones(len(v) * 2), (np.r_[v[:, 0], v[:, 0]], np.r_[v[:, 1], v[:, 2]])), (n, n)); return connected_components(g, False)[1][v[:, 0]]
def boxes(P, L): # صندوق كل قطعة
    n = L.max() + 1; lo = np.full((n, 3), 1e9); hi = -lo; a, b = P.min(1), P.max(1); [np.minimum.at(lo[:, i], L, a[:, i]) for i in range(3)]; [np.maximum.at(hi[:, i], L, b[:, i]) for i in range(3)]; return lo, hi
KEEP = []
def scene(P): s = rs.EmbreeScene(); KEEP.append((P, TriangleMesh(s, P.astype(np.float32)))); return s
def hit(s, o, d, far): # صح إذا فيه شي يحجب قبل المسافة
    t = s.run(o.astype(np.float32), d.astype(np.float32), dists=np.full(len(o), 1e6, np.float32) if far is None else far.astype(np.float32), query='DISTANCE'); return t
E_ = raw(C['src']); P, N, U, M, O = (E_[k] for k in 'PNUMO'); U = U * (1, -1) + (0, 1); mats = [str(m) for m in E_['mats']]; role = C['mats']; tex = {str(a): str(b) for a, b in E_['tex']} if len(E_['tex']) else {}; base = {str(k): v for k, v in zip(E_['baseK'], E_['base'])}
for n in mats: assert n in role, ('ناقصة مادة', n)
ER = np.array([role[m][0] or '' for m in mats])[M]; IR = [role[m][1] if len(role[m]) > 1 else None for m in mats]
W = np.array(C.get('W') or E_['W'].tolist()); R0 = W[:, 3].mean(); L = islands(P, O); lo, hi = boxes(P, L); cen = P.mean(1); log('tris', len(P), 'islands', len(lo))
fn = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ar = np.linalg.norm(fn, axis=1); fn /= np.maximum(ar, 1e-12)[:, None]; drop = (ar < 1e-10) | (ER == 'skip')
for b in C.get('drop', []): drop |= ((lo > b[:3]) & (hi < b[3:6])).all(1)[L] & (np.isin(M, [mats.index(x) for x in b[6]]) if len(b) > 6 else True)
# الكفرات: كل قطعة جوا أسطوانة الكفر
WH = np.full(len(lo), -1)
for i, w in enumerate(W):
    rad = np.sqrt(np.maximum(abs(lo[:, 1] - w[1]), abs(hi[:, 1] - w[1])) ** 2 + 0); z = np.maximum(abs(lo[:, 2] - w[2]), abs(hi[:, 2] - w[2])); q = (rad < w[3] + .012) & (z < w[3] + .012) & (np.maximum(abs(lo[:, 0] - w[0]), abs(hi[:, 0] - w[0])) < w[4] / 2 + C.get('wx', .03)); WH[q] = i
mid = (lo + hi) / 2; off = np.zeros(len(lo)); q = WH >= 0; off[q] = np.hypot(mid[q, 1] - W[WH[q], 1], mid[q, 2] - W[WH[q], 2]); size = (hi - lo).max(1); cal = q & (off > .07) & (size > .09) & (hi[:, 1] - lo[:, 1] < .3) & (abs(off) + size / 2 < R0 * .78) & np.array([False] * len(lo) if C.get('nocal') else [True] * len(lo))
if C.get('cal'): cm = np.zeros(len(lo), bool); cm[np.unique(L[np.isin(M, [mats.index(x) for x in C['cal']])])] = True; cal = q & cm
wheel = (WH[L] >= 0) & ~cal[L] & ~drop
CLEAR = np.isin(ER, ['glass', 'lens', 'red', 'orange']) & ~wheel; GL = (ER == 'glass') & ~wheel
# داخل: حلقة الدركسون ومحورها
ins = ((cen[:, 0] > -1) & (cen[:, 0] < 1) & (cen[:, 1] < C['cow']) & (cen[:, 1] > C['back'])); flip = -1 if C.get('mirror') else 1; sw = C['sw'] # [س ص ع نق] تقريبي بمكانه بعد العكس
def rimfit(): # طوق من كم قطعة: نطابق عليه دائرة
    c = cen * (flip, 1, 1); d = np.linalg.norm(c - sw[:3], axis=1); q = np.isin(M, [mats.index(x) for x in C['rim']]) & (d < sw[3] * 1.18) & (d > sw[3] * .8); V = P[q].reshape(-1, 3) * (flip, 1, 1)
    for _ in range(6):
        a = V.mean(0); _, s, vt = np.linalg.svd(V - a, full_matrices=False); n = vt[2] * (1 if vt[2][2] > 0 else -1); x = (V - a) @ vt[0]; y = (V - a) @ vt[1]; A = np.stack([x, y, np.ones(len(x))], 1); k = np.linalg.lstsq(A, x * x + y * y, rcond=None)[0]; o = a + vt[0] * k[0] / 2 + vt[1] * k[1] / 2; r = np.sqrt(k[2] + (k[0] ** 2 + k[1] ** 2) / 4); R = np.linalg.norm(V - o - np.outer((V - o) @ n, n), axis=1); g = (abs((V - o) @ n) < .03) & (abs(R - r) < .03); V = V[g]
    return o, n, C.get('wr', r + .016)
def ring():
    sz = hi - lo; c = mid * (flip, 1, 1); k = np.where((np.linalg.norm(c - sw[:3], axis=1) < .12) & (sz[:, 0] > sw[3] * 1.7) & (sz[:, 0] < sw[3] * 2.3))[0]; best = None
    for i in k:
        V = P[L == i].reshape(-1, 3) * (flip, 1, 1); a = V.mean(0); _, s, vt = np.linalg.svd(V - a, full_matrices=False); n = vt[2] * (1 if vt[2][2] > 0 else -1); d = V - a; r = np.linalg.norm(d - np.outer(d @ n, n), axis=1)
        if best is None or np.quantile(r, .1) > best[0]: best = (np.quantile(r, .1), a, n, r.max(), i)
    return best
if C.get('axis'): wc, wn, wr = np.array(C['axis'][:3]), np.array(C['axis'][3:6]), C['axis'][6]
elif C.get('rim'): wc, wn, wr = rimfit()
else: b = ring(); _, wc, wn, wr, wi = b; V = P[L == wi].reshape(-1, 3) * (flip, 1, 1); wc = wc * 0 + (V.min(0) + V.max(0)) / 2; wn = wn / np.linalg.norm(wn)
tilt = float(np.degrees(np.arctan2(wn[2], -wn[1]))) ; wn = np.array([0, -np.cos(np.radians(tilt)), np.sin(np.radians(tilt))]); log('WHEEL', wc.round(4).tolist(), 'tilt', round(tilt, 2), 'r', round(float(wr), 4))
V = P.reshape(-1, 3) * (flip, 1, 1) - wc; ax = V @ wn; rr = np.linalg.norm(V - np.outer(ax, wn), axis=1); ax, rr = ax.reshape(-1, 3), rr.reshape(-1, 3); amin = np.full(len(lo), 9.); amax = -amin; rmax = np.zeros(len(lo)); np.minimum.at(amin, L, ax.min(1)); np.maximum.at(amax, L, ax.max(1)); np.maximum.at(rmax, L, rr.max(1)); sa = C.get('swax', [-.075, .12]); sww = (amin > sa[0]) & (amax < sa[1]) & (rmax < wr + .012); isw = sww[L] & ins & ~drop
for b in C.get('notw', []): isw &= ~((lo * 1 > b[:3]) & (hi < b[3:6])).all(1)[L]
MV = np.full(len(P), '', '<U4'); MV[isw] = 'wh'
for nm, *b in C.get('mv', []):
    a, c = np.array(b[:3]), np.array(b[3:6]); x = mid * (flip, 1, 1); h2 = (hi - lo) / 2; s = ((x - h2 > a) & (x + h2 < c)).all(1)[L] & ~isw; MV[s] = nm
MV[np.isin(MV, ['dn', 'ds', 'dm', 'dc']) & ~np.array([bool(r) and r[0] in ('scr', 'tx', 'ta', 'ts') for r in IR])[M]] = ''; isd = np.isin(MV, ['dn', 'ds', 'dm', 'dc'])
log('steer tris', isw.sum(), {k: int((MV == k).sum()) for k in np.unique(MV) if k})
# ---- وش يبان من برا ووش يبان من مكان السواق
def sph(n, z0=-1.):
    i = np.arange(n) + .5; z = z0 + (1 - z0) * i / n; p = np.pi * (1 + 5 ** .5) * i; r = np.sqrt(1 - z * z); return np.stack([r * np.cos(p), r * np.sin(p), z], 1)
def samples(idx): # وسط المثلث وقريب من زواياه
    c = cen[idx]; return [c] + [c * .25 + P[idx, k] * .75 for k in range(3)]
def see_dir(idx, sc, dirs):
    ok = np.zeros(len(idx), bool); S = samples(idx)
    for p in S:
        for d in dirs:
            q = np.where(~ok)[0]
            if not len(q): break
            D = np.tile(d, (len(q), 1)); o = p[q] + D * .0015; t = hit(sc, o, D, None); ok[q[t > 9e5]] = True
    return ok
def see_eye(idx, sc, eyes):
    ok = np.zeros(len(idx), bool)
    for p in samples(idx):
        for e in eyes:
            q = np.where(~ok)[0]
            if not len(q): break
            d = p[q] - e; l = np.linalg.norm(d, axis=1); d /= l[:, None]; t = hit(sc, np.tile(e, (len(q), 1)), d, None); ok[q[t > l - .0025]] = True
    return ok
from multiprocessing import get_context
def par(f, idx, *a): # على كل الأنوية
    global _J; ch = np.array_split(np.arange(len(idx)), 16); _J = (f, [idx[c] for c in ch], a)
    with get_context('fork').Pool(os.cpu_count()) as p: R = p.map(_run, range(16))
    return np.concatenate(R)
def _run(i): f, c, a = _J; return f(c[i], *a)
live = ~drop
eye = wc + np.array(C.get('eye', [0, -.58, .31])); log('EYE', eye.round(3).tolist()); eyes = (eye + np.array([[0, 0, 0], [.12, .03, 0], [-.1, .03, 0], [0, .1, .05], [0, .12, -.06], [.06, -.05, .05], [0, -.1, 0], [.2, .05, .02]])) * (flip, 1, 1)
solidE = live & ~CLEAR & ~wheel | live & GL; solidI = live & ~CLEAR & ~wheel & ~isw & (MV == '')
cache = f'{SRC}/{C["src"]}/vis_{CAR}.npz'; key = 'v3' + json.dumps([C.get(k) for k in ('mats', 'drop', 'eye', 'sw', 'W', 'mirror', 'cow', 'back', 'axis', 'swax', 'mv', 'notw')]) + str(len(P))
if os.path.exists(cache) and str(np.load(cache)['key']) == key: z = np.load(cache); ext, inn, cab = z['ext'], z['inn'], z['cab']
else:
    sE, sI = scene(P[solidE]), scene(P[solidI]); sG = scene(P[live & ~CLEAR & ~wheel]); d = sph(70, -.45); rng = np.random.default_rng(2); rng.shuffle(d); idx = np.where(live & ~wheel)[0]; ext = np.zeros(len(P), bool); ext[idx] = par(see_dir, idx, sE, d); ext |= live & ~wheel & GL; log('ext', ext.sum())
    idx = np.where(live & ~wheel & ins)[0]; inn = np.zeros(len(P), bool); inn[idx] = par(see_eye, idx, sI, eyes); inn |= isw
    # قطعة أكثرها يبان من داخل: كلها داخلية حتى لو لمحها شعاع من برا
    irm = np.array([r is not None for r in IR])[M]; n = L.max() + 1; aI, aE = np.bincount(L, ar * inn, n), np.bincount(L, ar * ext, n); own = (aE < aI * C.get('ownk', .5))[L] & irm; ext &= ~own | GL; inn &= ~ext
    k = np.round(P.reshape(-1, 3) * 4000).astype(np.int64); _, v = np.unique(k, axis=0, return_inverse=True); v = v.reshape(-1, 3); tch = np.zeros(v.max() + 1, bool); tch[v[inn]] = True; inn |= (tch[v].sum(1) > 1) & irm & live & ~wheel & ~ext & ins;  log('int', inn.sum()); idx = np.where(live & ~wheel & ins & ~ext)[0]; cab = np.zeros(len(P), bool); cab[idx] = par(see_dir, idx, sG, d[:40]); log('cab', cab.sum()); np.savez(cache, ext=ext, inn=inn, cab=cab, key=key)
if C.get('intsrc'): inn[:] = False; cab[:] = False
inn &= np.array([r is not None for r in IR])[M]; cab &= np.array([r is not None and (r[0] not in ('tx', 'ta', 'ts') or r[0] == 'tx' and bool(C.get('cabtx'))) for r in IR])[M]
# ---- تخفيف وخبز
def weldv(P, N, X, nq=40):
    k = np.concatenate([np.round(P * 20000).astype(np.int64), np.round(N * nq).astype(np.int64), np.round(X * 2000).astype(np.int64)], 1); _, f, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); return P[f], N[f], X[f], inv.reshape(-1).astype(np.uint32)
def simplify(G): # [(P,N,X,ix,err,target)]
    a, b = f'{OUT}/_{os.getpid()}a.bin', f'{OUT}/_{os.getpid()}b.bin'; f = open(a, 'wb'); f.write(struct.pack('<I', len(G)))
    for p, n, x, ix, e, t in G: A = np.concatenate([n, x], 1).astype('<f4'); f.write(struct.pack('<IIIff', len(p), len(ix), A.shape[1], e, t)); f.write(p.astype('<f4').tobytes()); f.write(A.tobytes()); f.write(ix.astype('<u4').tobytes())
    f.close(); subprocess.run(['node', HERE + '/car_simp.mjs', NM, a, b], check=True); d = open(b, 'rb').read(); o = 0; R = []
    for p, n, x, ix, e, t in G:
        k = struct.unpack_from('<I', d, o)[0]; i = np.frombuffer(d, '<u4', k, o + 4); o += 4 + k * 4; m = np.full(len(p), -1); _, first = np.unique(i, return_index=True); order = i[np.sort(first)]; m[order] = np.arange(len(order)); R.append((p[order], n[order], x[order], m[i].astype(np.uint32)))
    os.remove(a); os.remove(b); return R
AOd = sph(56, .02); AOd = AOd[:, :]
def occl(sc, p, n, dist):
    u = np.where(abs(n[:, 2:3]) < .9, [[0, 0, 1.]], [[1., 0, 0]]); t = np.cross(u, n); t /= np.maximum(np.linalg.norm(t, axis=1), 1e-9)[:, None]; b = np.cross(n, t); h = np.zeros(len(p)); w = 0; o = p + n * .004
    for d in AOd: c = d[2]; D = t * d[0] + b * d[1] + n * c; r = hit(sc, o, D, None); h += c * np.where(r < dist, 1 - .75 * r / dist, 0); w += c
    return np.clip(h / w * 255, 0, 255)
def soft(p, n, oc, ix, it=2):
    _, inv = np.unique(np.concatenate([np.round(p * 5000), np.round(n * 2)], 1), axis=0, return_inverse=True); inv = inv.reshape(-1); k = inv.max() + 1; v = np.bincount(inv, oc, k) / np.bincount(inv, minlength=k); T = inv[ix.reshape(-1, 3)]; A = T[:, [0, 1, 2, 1, 2, 0]].T.ravel(); B = T[:, [1, 2, 0, 0, 1, 2]].T.ravel(); d = np.maximum(1, np.bincount(A, minlength=k))
    for _ in range(it): v = v * .5 + .5 * np.bincount(A, v[B], k) / d
    return v[inv]
def enc(key, p, n, x, ix, sc, dist, uv=False, col=False, **kw):
    n = n / np.maximum(1e-9, np.linalg.norm(n, axis=1))[:, None]; oc = soft(p, n, occl(sc, p, n, dist), ix).astype(np.uint8) if dist else np.zeros(len(p), np.uint8); l = p.min(0).astype(float); s = np.maximum(1e-5, (p.max(0) - l) / 65535); big = len(p) > 65535; log('   ', key, kw.get('mv', ''), len(ix) // 3, len(p))
    return dict(m=key, n=len(p), p=np.round((p - l) / s).astype('<u2').tobytes(), lo=l.tolist(), sc=s.tolist(), nn=np.clip(np.round(n * 127), -127, 127).astype(np.int8).tobytes(), i=ix.astype('<u4' if big else '<u2').tobytes(), big=big, oc=oc.tobytes(), **({'uf': x[:, :2].astype('<f4').tobytes()} if uv else {}), **({'co': np.round(np.clip(x[:, :3], 0, 1) ** (1 / 2.2) * 255).astype(np.uint8).tobytes()} if col else {}), **kw)
def dump(J, name):
    B = bytearray()
    def w(v):
        if isinstance(v, bytes): o = len(B); B.extend(v); return {'@': [o, len(v)]}
        if isinstance(v, dict): return {k: w(q) for k, q in v.items()}
        if isinstance(v, (list, tuple)): return [w(q) for q in v]
        return v
    h = json.dumps(w(J), separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); z = gzip.compress(struct.pack('<I', len(h)) + h + bytes(B), 9, mtime=0); open(f'{OUT}/{name}_z.json', 'w').write(json.dumps({'z': base64.b64encode(z).decode()})); log(name, round(len(z) * 1.3334 / 1e6, 2), 'MB')
def img(n, px, src=None, q=84, al=False): im = Image.open(f'{SRC}/{src or C["src"]}/{n}.png').convert('RGBA' if al else 'RGB'); im.thumbnail((px, px)); f = io.BytesIO(); im.save(f, 'WEBP' if al else 'JPEG', quality=q); return f'data:image/{"webp" if al else "jpeg"};base64,' + base64.b64encode(f.getvalue()).decode()
def take(sel, X, nq=40): return weldv(P[sel].reshape(-1, 3), N[sel].reshape(-1, 3), X, nq)
# ---- الداخلية
INT = dict(P=P, N=N, U=U, M=M, MV=MV, inn=inn, IR=IR, mats=mats, tex=tex, src=C['src'], L=L, solid=solidI)
if C.get('intsrc'):
    import runpy; INT = json  # الألميرا: شف car_graft.py
def interior(name, k):
    G, K = [], []; I = INT; Pi, Ni, Ui = I['P'].copy(), I['N'].copy(), I['U'].copy(); nz = (I['N'] * 1); sel0 = I['inn'] | np.isin(I['MV'], ['dn', 'ds', 'dm', 'dc']); IRt = I['IR']
    if flip < 0: # المقود يمين بالأصل: نعكس الداخلية، ونرجّع الكتابات تنقرا
        Pi[..., 0] *= -1; Ni[..., 0] *= -1; Pi, Ni, Ui = Pi[:, ::-1], Ni[:, ::-1], Ui[:, ::-1]; l2 = I['L']; n = l2.max() + 1; a = np.full(n, 1e9); b = -a; np.minimum.at(a, l2, Ui[..., 0].min(1)); np.maximum.at(b, l2, Ui[..., 0].max(1)); Ui = Ui.copy(); Ui[..., 0] = (a + b)[l2][:, None] - Ui[..., 0]
    tx = []; isd = np.isin(I['MV'], ['dn', 'ds', 'dm', 'dc'])
    gid = lambda m, r: r[0] + ':' + I['tex'].get(m, '') if r[0] in ('tx', 'ta', 'ts') else 'tx:' + I['tex'].get(m, '') if r[0] == 'scr' else r[0]; names = [gid(m, r) if r else '' for m, r in zip(I['mats'], I['IR'])]; GT = np.array(names, dtype='<U64')[I['M']]; GT[isd] = 'scr'
    for g in np.unique(GT[sel0]):
        for mv in np.unique(I['MV'][sel0]):
            s = sel0 & (GT == g) & (I['MV'] == mv)
            if not g or g in ('tx:', 'ta:', 'ts:') or not s.any(): continue
            if g[:3] in ('tx:', 'ta:', 'ts:'): X = Ui[s].reshape(-1, 2)
            else: X = np.array([r[1:4] if r and len(r) > 3 else (0, 0, 0) for r in I['IR']], np.float32)[np.repeat(I['M'][s], 3)]
            p, n, x, ix = weldv(Pi[s].reshape(-1, 3), Ni[s].reshape(-1, 3), X); e = 0 if g == 'scr' else k * (.55 if g[:3] in ('tx:', 'ta:', 'ts:') or g == 'glow' else .7 if mv == 'wh' else 1); G.append((p, n, x, ix, e, .02)); K.append((g, str(mv)))
    sc = scene(Pi[I['solid']]); parts = []
    for (g, mv), (p, n, x, ix) in zip(K, simplify(G)):
        t = g[:3] in ('tx:', 'ta:', 'ts:')
        if t and g not in tx: tx.append(g)
        parts.append(enc('tx%d' % tx.index(g) if t else g, p, n, x, ix, sc, 0 if g in ('scr', 'clu') else .4, uv=t, col=not t and g not in ('scr', 'clu'), mv=mv))
    log(name, 'tris', sum(len(p['i']) // (12 if p['big'] else 6) for p in parts)); dump(dict(piv={}, w=[*wc.round(4).tolist(), round(tilt, 2), round(float(wr), 4)], tex=[img(t[3:], C.get('tpx', 1024) if k < .001 else 512, I['src'], al=t[:2] != 'tx') for t in tx], al=[{'tx': 0, 'ta': 1, 'ts': 2}[t[:2]] for t in tx], parts=parts), name)
if 'pc' in only: interior(CAR + '_in', C.get('ek', [.0005, .0026])[0])
if 'ph' in only: interior(CAR + '_im', C.get('ek', [.0005, .0026])[1])
# ---- البودي
order = ['Paint_Color', 'black', 'chrome', 'refl', 'orange', 'glass', 'lens', 'red']
def body(name, e, ew, ec):
    G, K = [], []; tk = [r for r in dict.fromkeys(ER[ext]) if r.startswith('tx')]
    for g in order + tk:
        s = ext & (ER == g)
        if s.any(): G.append((*take(s, U[s].reshape(-1, 2) if g in tk else np.zeros((s.sum() * 3, 1), np.float32), 40 if e < .001 or g in ('Paint_Color', 'glass') else 4), e * {'Paint_Color': .8, 'glass': .8, 'black': 1.3 if e < .001 else 2, 'chrome': 1.3 if e < .001 else 3.5, 'refl': 1.6 if e < .001 else 2.6, 'lens': 1 if e < .001 else 2.4, 'red': 1 if e < .001 else 2.4}.get(g, 1), .01)); K.append(g)
    s = cab; col = np.array([r[1:4] if r and len(r) > 3 else C.get('cabtx', (.03, .03, .03)) for r in IR], np.float32)[np.repeat(M[s], 3)]
    if s.any(): G.append((*take(s, col), ec, .01)); K.append('cabin')
    nb = len(G); WK = []
    for w in range(4):
        q = wheel & (WH[L] == w); ro = np.array([(C['wheel'].get(m) or 'rim') for m in mats])[M]
        for g in dict.fromkeys(ro[q]):
            s = q & (ro == g)
            if g == 'skip' or not s.any(): continue
            # اللي ما يبان من برا الكفر ينشال
            p = P[s] - W[w, :3]; G.append((*weldv(p.reshape(-1, 3), N[s].reshape(-1, 3), np.zeros((s.sum() * 3, 1), np.float32), 40 if e < .001 else 5), ew * {'tyre': 1, 'disk': 2}.get(g, 1), .01)); WK.append((w, g))
    R = simplify(G); sB = scene(P[live & ~CLEAR & ~wheel]); parts = [enc(g, *r, sB, 0 if g in ('glass', 'lens') else .3 if g != 'cabin' else .45, uv=g in tk, col=g == 'cabin') for g, r in zip(K, R)]; wh = [dict(c=W[i, :3].round(4).tolist(), R=round(float(W[i, 3]), 4), parts=[]) for i in range(4)]
    for (w, g), r in zip(WK, R[nb:]): wh[w]['parts'].append(enc(g, *r, None, 0))
    MT = dict(json.load(open(sys.argv[6]))); MT['cabin'] = dict(c=[1, 1, 1, 1], me=0, ro=.8, bl=False, t=0, o=0, e=0); MT.update(C.get('M', {}))
    for g in tk: m = [x for x in mats if role[x][0] == g][0]; MT[g] = dict(c=[1, 1, 1, 1], me=.3, ro=.35, bl=False, t=img(tex[m], 512), o=0, e=0)
    log(name, 'tris', sum(len(p['i']) // (12 if p['big'] else 6) for p in parts), 'wheels', sum(len(p['i']) // (12 if p['big'] else 6) for w in wh for p in w['parts'])); dump(dict(mats={k: v for k, v in MT.items() if k in {p['m'] for p in parts} | {p['m'] for w in wh for p in w['parts']}}, body=parts, wheels=wh, credit=C['credit']), name)
ee = C.get('ee', [[.0006, .0006, .006], [.0035, .003, .014]])
if 'ext' in only: body(CAR, *ee[0])
if 'extm' in only: body(CAR + '_m', *ee[1])
