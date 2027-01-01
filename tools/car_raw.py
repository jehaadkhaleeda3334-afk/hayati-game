# المرحلة ١: يفتح موديل سيارة (glb) بـBlender ويطلّع مثلثاته خام بمحاور اللعبة (يمين س، قدام ص، فوق ع) على مقاس محاور كفراتنا
# <bv>/bin/python -I tools/car_raw.py m.glb out.npz wbF wbR tyreMat[,tyreMat]      ثم tools/car_bake.py
import bpy, sys, numpy as np, os
src, out, wf, wr, ty = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5].split(',')
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=src); bpy.context.view_layer.update()
P, N, U, M, O, mats, objs = [], [], [], [], [], [], []
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    me = o.data; me.calc_loop_triangles(); nl, nt = len(me.loops), len(me.loop_triangles)
    if not nt: continue
    co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); W = np.array(o.matrix_world); co = co.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]
    vi = np.zeros(nl, np.int32); me.loops.foreach_get('vertex_index', vi); nr = np.zeros(nl * 3); me.corner_normals.foreach_get('vector', nr); nr = nr.reshape(-1, 3) @ np.linalg.inv(W[:3, :3]); nr /= np.maximum(1e-12, np.linalg.norm(nr, axis=1))[:, None]
    t = np.zeros(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', t); mi = np.zeros(nt, np.int32); me.loop_triangles.foreach_get('material_index', mi)
    uv = np.zeros(nl * 2); me.uv_layers[0].data.foreach_get('uv', uv) if me.uv_layers else None
    names = [m.name if m else '-' for m in me.materials] or ['-']
    for n in names:
        if n not in mats: mats.append(n)
    L = np.array([mats.index(n) for n in names]); P.append(co[vi[t]].reshape(-1, 3, 3)); N.append(nr[t].reshape(-1, 3, 3)); U.append(uv.reshape(-1, 2)[t].reshape(-1, 3, 2)); M.append(L[np.minimum(mi, len(L) - 1)]); O.append(np.full(nt, len(objs))); objs.append(o.name)
P, N, U, M, O = map(np.concatenate, (P, N, U, M, O))
P = P * (-1, -1, 1); N = N * (-1, -1, 1)
sel = np.isin(O, [objs.index(x[1:]) for x in ty]) if ty[0][0] == '@' else np.isin(M, [mats.index(x) for x in ty]); T = P[sel].reshape(-1, 3); xm = (T[:, 0].min() + T[:, 0].max()) / 2; T = T[abs(T[:, 0] - xm) > (T[:, 0].max() - xm) * .6]; T = T[T[:, 2] < T[:, 2].min() + np.ptp(P[..., 2]) * .3]; mid = (T[:, 1].min() + T[:, 1].max()) / 2
f, r = T[T[:, 1] > mid], T[T[:, 1] < mid]; c = lambda a, i: (a[:, i].min() + a[:, i].max()) / 2
s = (wf - wr) / (c(f, 1) - c(r, 1)); off = np.array([-(T[:, 0].min() + T[:, 0].max()) / 2 * s, wr - c(r, 1) * s, -T[:, 2].min() * s]); P = P * s + off
W = [[(a[:, 0].min() + a[:, 0].max()) / 2 * s + off[0], c(a, 1) * s + off[1], (a[:, 1].max() - a[:, 1].min()) / 2 * s, (a[:, 1].max() - a[:, 1].min()) / 2 * s, (a[:, 0].max() - a[:, 0].min()) * s] for a in (f[f[:, 0] * s + off[0] > 0], f[f[:, 0] * s + off[0] < 0], r[r[:, 0] * s + off[0] > 0], r[r[:, 0] * s + off[0] < 0])]
print(src, 'scale', round(s, 4), 'tris', len(P), 'lo', P.min((0, 1)).round(3), 'hi', P.max((0, 1)).round(3)); print('wheels', np.round(W, 3).tolist())
d = os.path.dirname(out); tex = {}
for m in bpy.data.materials:
    if m.node_tree:
        for l in m.node_tree.links:
            if l.to_node.type == 'BSDF_PRINCIPLED' and l.to_socket.name == 'Base Color' and l.from_node.type == 'TEX_IMAGE' and l.from_node.image: tex[m.name] = l.from_node.image.name
            if l.to_node.type == 'BSDF_PRINCIPLED' and l.to_socket.name == 'Base Color' and l.from_node.type == 'MIX':
                for q in m.node_tree.links:
                    if q.to_node == l.from_node and q.from_node.type == 'TEX_IMAGE': tex[m.name] = q.from_node.image.name
for i in set(tex.values()): im = bpy.data.images[i]; im.filepath_raw = f'{d}/{i}.png'; im.file_format = 'PNG'; im.save()
base = {m.name: [*[q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'][0].inputs['Base Color'].default_value][:3] for m in bpy.data.materials if m.node_tree and any(q.type == 'BSDF_PRINCIPLED' for q in m.node_tree.nodes)}
np.savez(out, P=P.astype(np.float32), N=N.astype(np.float32), U=U.astype(np.float32), M=M.astype(np.int16), O=O.astype(np.int32), mats=np.array(mats), objs=np.array(objs), W=np.array(W), tex=np.array(list(tex.items())), base=np.array(list(base.values())), baseK=np.array(list(base)))
