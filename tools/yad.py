# اليد بعظامها: نفس موديل hands.py (sketchfab 59698516a8914898aa33221c1ff76a37، Quopsie، CC BY) بس مفتوحة ومعها أوزان كل مفصل، واللعبة تسكّر الأصابع لحالها لين تلمس الغرض (yad.js)
# <bv>/bin/python -I tools/yad.py m.glb مجلد_الناتج   يطلع yad_z.json (كمبيوتر) و yad_m_z.json (جوال)
import bpy,sys,numpy as np,io,json,gzip,struct,base64
from PIL import Image
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from mathutils import Vector
OUT=sys.argv[2];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=sys.argv[1])
a=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];o=bpy.data.objects['Object_106'];me=o.data;me.calc_loop_triangles()
m2=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();P=np.array([list(o.matrix_world@v.co) for v in m2.vertices])
bn=[b.name for b in a.data.bones];gn=[g.name for g in o.vertex_groups];W=np.zeros((len(P),len(bn)),np.float32)
for i,v in enumerate(me.vertices):
    for g in v.groups:W[i,bn.index(gn[g.group])]=g.weight
W/=W.sum(1,keepdims=True);H=np.array([list(a.matrix_world@b.head) for b in a.pose.bones]);ix=lambda s:[i for i,x in enumerate(bn) if x.startswith(s)][0]
T=np.array([list(t.vertices) for t in me.loop_triangles]);uv=np.array([list(d.uv) for d in me.uv_layers[0].data]);U=uv[np.array([list(t.loops) for t in me.loop_triangles])]
nz=lambda v:v/np.linalg.norm(v);F=['Thumb','Index','Middle','Ring','Little'];J={f:[H[ix(f+'.0%d.R'%k)] for k in(1,2,3)] for f in F}
u=nz(J['Index'][0]-J['Little'][0]);hand=H[ix('Hand.R')];mid=sum(J[f][0] for f in F[1:])/4;f=mid-hand;f=nz(f-u*(f@u));n=np.cross(u,f);c=sum(J[x][2]-J[x][0] for x in F[1:]);n=n*(1 if c@n>0 else -1);B=mid+n*.030+f*.006
fr=np.stack([-n,u,-np.cross(u,-n)]);to=lambda p:(p-B)@fr.T;fa=nz(H[ix('Forearm.R')]-hand) # نفس محاور hands.py: س ظهر الكف، ص ناحية السبابة، ع ناحية الرسغ
# كل مفصل ووزنه: صفر الكف، وبعده ٣ لكل إصبع. عظام الثني (Bend) نصها للي قبله ونصها له
w2=np.zeros((len(P),16),np.float32);w2[:,0]=1
for i,name in enumerate(bn):
    for q,x in enumerate(F):
        if not name.startswith(x+'.') or '.R' not in name and 'Bend' not in name:continue
        k=name[len(x)+1:]
        if k.startswith('0'):j=int(k[1]);w2[:,q*3+j]+=W[:,i];w2[:,0]-=W[:,i]
        elif k.startswith('Bend'):
            j=int(k[4]);w2[:,q*3+j]+=W[:,i]*.5;w2[:,0]-=W[:,i]
            w2[:,q*3+j-1 if j>1 else 0]+=W[:,i]*.5
print([b for b in bn if any(b.startswith(x) for x in F)][:40]);w2=np.maximum(w2,0);w2/=w2.sum(1,keepdims=True)
s=(P-hand)@fa;k=(s[T]<.085).all(1);T=T[k];U=U[k];Q=to(P);JJ=[[to(p).round(5).tolist() for p in J[x]] for x in F]
tips=[]
for q,x in enumerate(F):
    v=Q[w2[:,q*3+3]>.9];d=nz(np.array(JJ[q][2])-np.array(JJ[q][1]));t=(v-JJ[q][2])@d;tp=v[t>t.max()-.004].mean(0);L=np.linalg.norm(tp-JJ[q][2]);rad=[]
    for j in(1,2,3):
        vv=Q[w2[:,q*3+j]>.8];e=np.array(JJ[q][j] if j<3 else tp);b=np.array(JJ[q][j-1]);ax=nz(e-b);h=(vv-b)@ax;m=(h>.2*np.linalg.norm(e-b))&(h<.8*np.linalg.norm(e-b));r=np.linalg.norm(np.cross(vv[m]-b,ax),axis=1);rad.append(round(float(np.median(r)),4) if m.any() else .009)
    tips.append(dict(tip=tp.round(5).tolist(),r=rad));print(x,JJ[q],tips[-1])
print('wrist',to(hand),'fore',fr@fa)
lo,hi=U.reshape(-1,2).min(0)-.006,U.reshape(-1,2).max(0)+.006;im=Image.open(io.BytesIO(bpy.data.images['Image_3'].packed_file.data)).convert('RGB');w,h=im.size;im=im.crop((int(lo[0]*w),int((1-hi[1])*h),int(hi[0]*w),int((1-lo[1])*h)));U=(U-lo)/(hi-lo)
kd=KDTree(len(Q));[kd.insert(Vector(v),i) for i,v in enumerate(Q)];kd.balance()
def bake(tris,px,out):
    me=bpy.data.meshes.new('h');me.from_pydata(Q.tolist(),[],T.tolist());me.uv_layers.new();me.uv_layers[0].data.foreach_set('uv',U.reshape(-1));me.shade_smooth();o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,tris/len(T))
    me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();me.calc_loop_triangles();lt=np.array([list(t.loops) for t in me.loop_triangles]).reshape(-1);lv=np.array([l.vertex_index for l in me.loops]);p=np.array([list(v.co) for v in me.vertices]);N=np.array([list(v.normal) for v in me.vertices]);uv=np.array([list(d.uv) for d in me.uv_layers[0].data])
    V=[Vector(v) for v in p];tr=BVHTree.FromPolygons(V,[list(t.vertices) for t in me.loop_triangles]);rng=np.random.default_rng(3);ao=np.zeros(len(p))
    for i in range(len(p)):
        d=rng.normal(size=(40,3));d/=np.linalg.norm(d,axis=1)[:,None];d+=N[i]*1.02;d/=np.linalg.norm(d,axis=1)[:,None];e=V[i]+Vector(N[i])*.0008;ao[i]=sum(tr.ray_cast(e,Vector(q),.03)[0] is not None for q in d)/40
    ww=np.array([sum(w2[j]/(dd+1e-5) for _,j,dd in kd.find_n(v,3)) for v in V]);ww/=ww.sum(1,keepdims=True);bi=np.argsort(-ww,1)[:,:4];bw=np.take_along_axis(ww,bi,1);bw/=bw.sum(1,keepdims=True)
    key=np.c_[lv[lt],np.round(uv[lt]*8192)];k,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=lv[lt][first];p2=p[vi];l=p2.min(0);s=(p2.max(0)-l)/65535;uvo=uv[lt][first].copy();uvo[:,1]=1-uvo[:,1]
    J=dict(m='hand',n=len(vi),p=np.round((p2-l)/s).astype('<u2').tobytes(),lo=l.tolist(),sc=s.tolist(),nn=np.round(N[vi]*127).astype(np.int8).tobytes(),i=inv.reshape(-1).astype('<u2').tobytes(),big=False,oc=np.round(ao[vi]*255).astype(np.uint8).tobytes(),uf=uvo.astype('<f4').tobytes())
    f=io.BytesIO();t=im.copy();t.thumbnail((px,px));t.save(f,'JPEG',quality=86);X=dict(part=J,bi=bi[vi].astype(np.uint8).tobytes(),bw=np.round(bw[vi]*255).astype(np.uint8).tobytes(),J=JJ,T=tips,tex='data:image/jpeg;base64,'+base64.b64encode(f.getvalue()).decode(),wrist=to(hand).tolist(),fore=(fr@fa).tolist());BB=bytearray()
    def w(v):
        if isinstance(v,bytes):o=len(BB);BB.extend(v);return {'@':[o,len(v)]}
        if isinstance(v,dict):return {k:w(q) for k,q in v.items()}
        return v
    hd=json.dumps(w(X),separators=(',',':')).encode();hd+=b' '*(-len(hd)%4);z=gzip.compress(struct.pack('<I',len(hd))+hd+bytes(BB),9,mtime=0);open(out,'w').write(json.dumps({'z':base64.b64encode(z).decode()}));print(out,len(lt)//3,len(vi),t.size,round(len(z)*1.33/1e3),'KB')
bake(5600,640,OUT+'/yad_z.json');bake(2600,384,OUT+'/yad_m_z.json')
