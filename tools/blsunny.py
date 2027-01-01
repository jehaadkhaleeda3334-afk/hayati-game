# الصني من الموديل الأصلي بـBlender: بودي، وداخلية كمبيوتر، وداخلية جوال. ظلال مخبوزة بكل نقطة، والنورمال منقول من النسخة الكاملة
# <bv>/bin/python -I tools/blsunny.py <model.glb> <مجلد الناتج>   ثم انسخ *_z.json للمستودع
# محاور اللعبة = (-س، -ص، ع) من Blender
import bpy, bmesh, sys, json, gzip, base64, math, struct, numpy as np
from mathutils import Vector
SRC, OUT = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC); sc = bpy.context.scene
OB = [o for o in bpy.data.objects if o.type == 'MESH']
# لون، خشونة بالمجموعة
COL = {'interior_second': ('in', .062, .06, .059), 'interior_fourth': ('fab', .085, .083, .084), 'interior_fifth': ('fab', .24, .232, .222), 'interior_third': ('fab', .42, .40, .37), 'interior_seventh': ('fab', .075, .072, .07), 'interior_sixth': ('met', .5, .51, .53), 'sews': ('fab', .5, .49, .47), 'black': ('in', .026, .026, .027), 'chrome': ('met', .6, .61, .63), 'mattemetal': ('met', .5, .5, .5), 'white': ('glow', .85, .87, .9), 'red': ('glow', .9, .05, .03), 'orange': ('glow', 1, .42, .05), 'mirror': ('met', .2, .22, .23), 'texture_lcd01a': ('scr', 0, 0, 0), 'texture_lcd02a': ('lcd', 0, 0, 0)}
EXT = {'carpaint': 'Paint_Color', 'black': 'black', 'chrome': 'chrome', 'mirror': 'refl', 'mattemetal': 'refl', 'windowglass': 'glass', 'clearglass': 'lens', 'redglass': 'red', 'red': 'red', 'orange': 'orange', 'orangeglass': 'orange', 'white': 'chrome', 'blue': 'black'}
def near(a, b): return all(abs(x - y) < .012 for x, y in zip(a, b))
def info(o):
    b = [o.matrix_world @ Vector(c) for c in o.bound_box]; return [min(v[i] for v in b) for i in range(3)], [max(v[i] for v in b) for i in range(3)]
# قطع تتحرك: [اسم، المادة، أصغر نقطة تقريبًا]
MOV = [('wh', 'interior_sixth', (.21, -.61, .86)), ('wh', 'interior_second', (.15, -.67, .78)), ('wh', 'black', (.23, -.56, .90)), ('wh', 'black', (.32, -.54, .96)), ('wh', 'chrome', (.31, -.55, .93)), ('wh', 'chrome', (.31, -.54, .95)), ('wh', 'chrome', (.33, -.54, .96)),
  ('ns', 'red', (.28, -.82, .93)), ('nr', 'red', (.43, -.82, .93)), ('hz', 'red', (-.01, -.76, .99)), ('hz', 'black', (-.01, -.79, .98)), ('stk', 'black', (.15, -.69, .92)), ('stk', 'white', (.16, -.67, .94)), ('gr', 'black', (0, -.60, .49)), ('gr', 'interior_sixth', (-.02, -.60, .59))]
SKIN = {(-.70, -.97, .33), (-.58, .09, .23), (-.40, .08, 1.0)}
R = []
for o in OB:
    m = o.data.materials[0].name.split('2015')[-1].rstrip('0123456789'); a, b = info(o); n = len(o.data.polygons); r = None
    if m in ('tire', 'rim', 'brakedisk') or (m in ('chrome', 'black') and min(abs(a[0]), abs(b[0])) > .7 and b[2] < .42 and b[1] - a[1] < .6 and (.9 < a[1] < 1.5 or -1.7 < a[1] < -1.0)): r = ('wheel', {'tire': 'tyre', 'rim': 'rim', 'brakedisk': 'disk', 'black': 'disk', 'chrome': 'chrome'}[m])
    elif m.startswith('interior') or m.startswith('sews') or 'lcd' in m: r = ('int', m)
    elif m in COL and a[0] > -.72 and b[0] < .72 and a[1] > -.98 and b[1] < 1.27 and b[2] < 1.38 and a[2] > .24 and not any(near(a, s) for s in SKIN) and not (n == 4): r = ('int', m)
    elif m == 'clearglass' and a[0] > -.5 and b[0] < .5 and a[1] > -.95 and b[1] < 0: continue
    elif m in EXT: r = ('ext', EXT[m])
    if not r: continue
    mv = ''
    if r[0] == 'int':
        for nm, mm, p in MOV:
            if mm == m and near(a, p): mv = nm
    R.append((o, *r, mv, n, a, b))
for L in ('wheel', 'int', 'ext'): print(L, sum(1 for r in R if r[1] == L), sum(r[4] for r in R if r[1] == L), [r[3] for r in R if r[1] == L and r[3]])
TXT = ('white', 'orange')
def simp(o, ratio, text, weld=.0002):
    if ratio >= .99 and not text: me = o.data.copy(); me.transform(o.matrix_world); return me   # الصبغ والقزاز مثل الأصل بالضبط
    me = o.data.copy(); me.transform(o.matrix_world); q = bpy.data.objects.new('q', me); sc.collection.objects.link(q)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=weld if not text else .00002)
    if text: bmesh.ops.dissolve_limit(bm, angle_limit=.03, verts=bm.verts, edges=bm.edges)
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.attributes.remove(me.attributes['custom_normal']) if 'custom_normal' in me.attributes else None
    for p in me.polygons: p.use_smooth = True
    if ratio < .99 and len(me.polygons) > 60:
        d = q.modifiers.new('d', 'DECIMATE'); d.ratio = ratio; d.use_collapse_triangulate = True
    if not text:
        t = q.modifiers.new('t', 'DATA_TRANSFER'); t.object = o; t.use_loop_data = True; t.data_types_loops = {'CUSTOM_NORMAL'}; t.loop_mapping = 'NEAREST_POLYNOR'
    dg = bpy.context.evaluated_depsgraph_get(); ev = q.evaluated_get(dg); m2 = bpy.data.meshes.new_from_object(ev); bpy.data.objects.remove(q); return m2
def ratio(kind, key, n, k):
    # الصغير المزحوم ينزل أكثر من الكبير
    if kind == 'int': base = .75 if n == 13105 else .62 if n < 1500 else .42 if n < 6000 else .3
    else: base = {'Paint_Color': 1, 'chrome': .24, 'black': .4, 'refl': .2, 'lens': .5, 'red': .55, 'glass': 1, 'orange': .25}.get(key, .5)
    return min(1, base * k)
def cut(me, key): # خط مستقيم مكان فصل الصدامات
    if key not in ('Paint_Color', 'black', 'chrome', 'glass', 'lens'): return
    bm = bmesh.new(); bm.from_mesh(me)
    for s, y, z in ((1, -1.68, .68), (-1, 1.72, .72)):
        f = [f for f in bm.faces if (f.calc_center_median().y * -s) > abs(y) - .25]; bmesh.ops.bisect_plane(bm, geom=list({v for q in f for v in q.verts}) + list({e for q in f for e in q.edges}) + f, plane_co=(0, 0, z), plane_no=(0, 0, 1), dist=1e-5)
        f = [f for f in bm.faces if f.calc_center_median().z < z + .02 and (f.calc_center_median().y * -s) > abs(y) - .25]; bmesh.ops.bisect_plane(bm, geom=list({v for q in f for v in q.verts}) + list({e for q in f for e in q.edges}) + f, plane_co=(0, y, 0), plane_no=(0, 1, 0), dist=1e-5)
    bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
# ---- الخبز: كل الأصل يحجب، وكل نقطة ترمي أشعة
from mathutils.bvhtree import BVHTree
def bvh(rs):
    V, F = [], []
    for o, *_ in rs:
        me = o.data; me.calc_loop_triangles(); k = len(V); M = o.matrix_world; V.extend(M @ v.co for v in me.vertices); F.extend(tuple(i + k for i in t.vertices) for t in me.loop_triangles)
    return BVHTree.FromPolygons(V, F)
solid = [r for r in R if r[2] not in ('glass', 'lens') and not (r[1] == 'wheel')]; TREE = bvh(solid); print('bvh')
rng = np.random.default_rng(4); u = (np.arange(96) + .5) / 96; ph = np.pi * (1 + 5 ** .5) * np.arange(96); DIR = [Vector((math.sqrt(x) * math.cos(p), math.sqrt(x) * math.sin(p), math.sqrt(1 - x))) for x, p in zip(u, ph)]
def occ(P, N, dist, two=False):
    memo = {}; out = np.zeros(len(P), np.uint8)
    for i in range(len(P)):
        k = (round(P[i][0] * 250), round(P[i][1] * 250), round(P[i][2] * 250), round(N[i][0] * 2), round(N[i][1] * 2), round(N[i][2] * 2)); v = memo.get(k)
        if v is None:
            n = Vector(N[i]); n.normalize(); q = n.to_track_quat('Z', 'Y'); p = Vector(P[i]) + n * .004; h = 0
            for d in DIR:
                r = TREE.ray_cast(p, q @ d, dist)
                if r[0] is not None: h += 1 - .75 * (r[3] / dist)
            memo[k] = v = int(255 * min(1, h / len(DIR)))
        out[i] = v
    return out
def soft(P, N, oc, ix, it=3): # ننعّم الظل بين الجيران (نفس المكان والاتجاه نقطة وحدة)
    _, inv = np.unique(np.concatenate([np.round(P * 5000), np.round(N * 2)], 1), axis=0, return_inverse=True); inv = inv.reshape(-1); n = inv.max() + 1; v = np.bincount(inv, oc.astype(float), n) / np.bincount(inv, minlength=n); T = inv[ix.reshape(-1, 3)]; A = np.concatenate([T[:, 0], T[:, 1], T[:, 2], T[:, 1], T[:, 2], T[:, 0]]); B = np.concatenate([T[:, 1], T[:, 2], T[:, 0], T[:, 0], T[:, 1], T[:, 2]]); d = np.maximum(1, np.bincount(A, minlength=n))
    for _ in range(it): v = v * .4 + .6 * np.bincount(A, v[B], n) / d
    return np.clip(v[inv], 0, 255).astype(np.uint8)
def arrays(me):
    me.calc_loop_triangles(); nl = len(me.loops); co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.zeros(nl, np.int32); me.loops.foreach_get('vertex_index', vi); nr = np.zeros(nl * 3, np.float32); me.corner_normals.foreach_get('vector', nr); nr = nr.reshape(-1, 3)
    t = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', t); return co[vi[t]], nr[t]
def weld(P, N, C):
    k = np.concatenate([np.round(P * 20000).astype(np.int64), np.round(N * 24).astype(np.int64), (C * 255).astype(np.int64)], 1); _, f, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    order = np.full(len(f), -1); seq = []; ix = np.empty(len(inv), np.uint32); c = 0   # ترتيب أول استعمال: أسرع بالرسم وأصغر بالضغط
    for i, v in enumerate(inv):
        if order[v] < 0: order[v] = c; seq.append(f[v]); c += 1
        ix[i] = order[v]
    return P[seq], N[seq], C[seq], ix
def enc(key, P, N, C, ix, dist, **x):
    oc = occ(P, N, dist) if dist else np.zeros(len(P), np.uint8); oc = soft(P, N, oc, ix) if dist else oc; P = P * (-1, -1, 1); N = N * (-1, -1, 1); lo = P.min(0); s = np.maximum(1e-5, (P.max(0) - lo) / 65535); big = len(P) > 65535
    print('  ', key, x.get('mv', ''), len(ix) // 3, len(P)); return dict(m=key, n=len(P), p=np.round((P - lo) / s).astype('<u2').tobytes(), lo=lo.tolist(), sc=s.tolist(), nn=np.clip(np.round(N * 127), -127, 127).astype(np.int8).tobytes(), i=ix.astype('<u4' if big else '<u2').tobytes(), big=big, oc=oc.tobytes(), **({'co': np.round(np.clip(C, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8).tobytes()} if C.any() else {}), **x)
def dump(J, name):
    B = bytearray()
    def w(v):
        if isinstance(v, bytes): o = len(B); B.extend(v); return {'@': [o, len(v)]}
        if isinstance(v, dict): return {k: w(q) for k, q in v.items()}
        if isinstance(v, (list, tuple)): return [w(q) for q in v]
        return v
    h = json.dumps(w(J), separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); z = gzip.compress(struct.pack('<I', len(h)) + h + bytes(B), 9, mtime=0); open(f'{OUT}/{name}_z.json', 'w').write(json.dumps({'z': base64.b64encode(z).decode()})); print(name, round(len(z) * 1.333 / 1e6, 2), 'MB')
def gather(rows, kind, k, keyf):
    G = {}
    for o, _, key, mv, n, a, b in rows:
        me = simp(o, ratio(kind, key, n, k), key in TXT and kind == 'int')
        if kind == 'ext': cut(me, key)
        P, N = arrays(me); bpy.data.meshes.remove(me); g, c = keyf(key)
        for sub, sel in ([(mv, slice(None))] if mv != 'stk' else [('sr', None), ('sl', None)]):
            if sel is None: x = P[:, 0].reshape(-1, 3).mean(1) > .34; t = np.repeat(x if sub == 'sl' else ~x, 3); p, q = P[t], N[t]
            else: p, q = P, N
            if len(p): G.setdefault((g, sub), []).append((p, q, np.tile(np.array(c, np.float32), (len(p), 1))))
    return {k: [np.concatenate([x[i] for x in v]) for i in range(3)] for k, v in G.items()}
ck = lambda key: (COL[key][0], COL[key][1:]); I = [r for r in R if r[1] == 'int']
# مراكز القطع: الإبر من أصل ذيلها، ووجه العدادات
PIV = {}
for nm, hub in (('ns', .275), ('nr', .425)):
    o = [r for r in R if r[3] == nm][0][0]; V = np.array([o.matrix_world @ v.co for v in o.data.vertices]); h = [r for r in R if r[2] == 'black' and r[4] == 196 and abs(r[5][0] - hub) < .02][0][0]; H = np.array([h.matrix_world @ v.co for v in h.data.vertices]); c = H.mean(0); w = [r for r in R if r[2] == 'white' and r[4] == 7739][0][0]; A = np.array([w.matrix_world @ v.co for v in w.data.vertices]); _, _, vt = np.linalg.svd(A - A.mean(0), full_matrices=False); nn = vt[2] * (1 if vt[2][1] > 0 else -1); far = V[np.argmax(((V - c) ** 2).sum(1))] - c
    PIV[nm] = dict(c=(c * (-1, -1, 1)).tolist(), n=(nn * (-1, -1, 1)).tolist(), d=(far * (-1, -1, 1)).tolist())
print('PIV', PIV)
which = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else 'all'
def interior(name, k):
    G = gather(I, 'int', k, ck); dump(dict(piv=PIV, parts=[enc(g, *weld(*v), .45, mv=mv) for (g, mv), v in sorted(G.items())]), name)
if which in ('all', 'pc'): interior('sunny_in', 1)
if which in ('all', 'ph'): interior('sunny_im', .42)
if which in ('all', 'ext'):
    K = json.load(open(sys.argv[sys.argv.index('--mats') + 1])) if '--mats' in sys.argv else {}
    body = []; G = gather([r for r in R if r[1] == 'ext'], 'ext', 1, lambda q: (q, (0, 0, 0))); order = ['Paint_Color', 'black', 'chrome', 'refl', 'orange', 'glass', 'lens', 'red']
    for (g, _), v in sorted(G.items(), key=lambda q: order.index(q[0][0])): body.append(enc(g, *weld(*v), 0 if g in ('glass', 'lens') else .3))
    L = gather([r for r in I if r[4] > 250 and r[2] not in ('white', 'orange', 'red', 'sews')], 'int', .1, ck); v = [np.concatenate([x[i] for (g, m), x in L.items() if g in ('in', 'fab', 'met')]) for i in range(3)]; body.append(enc('cabin', *weld(*v), .45))
    wh = []
    for s, t in ((1, -1), (-1, -1), (1, 1), (-1, 1)):   # يمين قدام، يسار قدام، يمين ورا، يسار ورا (باللعبة)
        rows = [r for r in R if r[1] == 'wheel' and (r[5][0] + r[6][0]) * -s > 0 and (r[5][1] + r[6][1]) * t > 0]; ty = [r for r in rows if r[2] == 'tyre'][0]; c = np.array([(ty[5][i] + ty[6][i]) / 2 for i in range(3)]); G = {}
        for o, _, key, _, n, a, b in rows:
            me = simp(o, {'tyre': .5, 'rim': .55, 'disk': .05 if n > 9000 else .6, 'chrome': .12}[key], 0); P, N = arrays(me); G.setdefault(key, []).append((P - c, N))
        parts = []
        for key, v in G.items(): P, N = np.concatenate([x[0] for x in v]), np.concatenate([x[1] for x in v]); parts.append(enc(key, *weld(P, N, np.zeros_like(P)), 0))
        wh.append(dict(c=(c * (-1, -1, 1)).tolist(), R=(ty[6][2] - ty[5][2]) / 2, parts=parts))
    K.pop('inside', 0); K.pop('seat', 0); K['cabin'] = dict(c=[1, 1, 1, 1], me=0, ro=.8, bl=False, t=0, o=0, e=0); dump(dict(mats=K, body=body, wheels=wh, credit=dict(author='Ddiaz Design (https://sketchfab.com/ddiaz-design)', license='CC-BY-NC-SA-4.0 (http://creativecommons.org/licenses/by-nc-sa/4.0/)', source='https://sketchfab.com/3d-models/2015-nissan-versa-sedan-16-18af87c9490e4acb80a46b70ca8d86ed', title='2015 Nissan Versa Sedan 1.6')), 'sunny')
