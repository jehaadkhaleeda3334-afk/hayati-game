# يد السواق: يفتح موديل الذراعين (sketchfab 59698516a8914898aa33221c1ff76a37، Quopsie، CC BY) ويلف الأصابع على طوق الدركسون ويقص عند الرسغ ويخفف
# <bv>/bin/python -I tools/hands.py m.glb مجلد_الناتج   يطلع hand_z.json و hand_m_z.json
import bpy,sys,numpy as np,os,io,json,gzip,struct,base64
from scipy.optimize import minimize
from PIL import Image
W0=sys.argv[2];S=W0+'/../'
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=sys.argv[1])
a=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];o=bpy.data.objects['Object_106'];me=o.data;me.calc_loop_triangles()
dg=bpy.context.evaluated_depsgraph_get();ev=o.evaluated_get(dg);m2=ev.to_mesh();co=np.array([list(ev.matrix_world@v.co) for v in m2.vertices]);c0=np.array([list(o.matrix_world@v.co) for v in me.vertices]);print('pose diff',abs(co-c0).max())
bn=[b.name for b in a.data.bones];gn=[g.name for g in o.vertex_groups];W=np.zeros((len(co),len(bn)),np.float32)
for i,v in enumerate(me.vertices):
    for g in v.groups:W[i,bn.index(gn[g.group])]=g.weight
H=np.array([list(a.matrix_world@b.head) for b in a.pose.bones]);par=[bn.index(b.parent.name) if b.parent else -1 for b in a.data.bones]
T=np.array([list(t.vertices) for t in me.loop_triangles]);uv=np.array([list(d.uv) for d in me.uv_layers[0].data]);U=uv[np.array([list(t.loops) for t in me.loop_triangles])]
P=co;W=W/W.sum(1,keepdims=True);ix=lambda s:[i for i,x in enumerate(bn) if x.startswith(s)][0]
RB=.0165;nz=lambda v:v/np.linalg.norm(v)
def rot(a,t):
    a=nz(a);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def about(p,a,t): M=np.eye(4);R=rot(a,t);M[:3,:3]=R;M[:3,3]=p-R@p;return M
F=['Index','Middle','Ring','Little'];J={f:[H[ix(f+'.0%d.R'%k)] for k in(1,2,3)] for f in F}
u=nz(J['Index'][0]-J['Little'][0]);hand=H[ix('Hand.R')];mid=(J['Index'][0]+J['Little'][0]+J['Middle'][0]+J['Ring'][0])/4;f=mid-hand;f=nz(f-u*(f@u));n=np.cross(u,f)
c=sum(J[x][2]-J[x][0] for x in F);n=n*(1 if c@n>0 else -1) # n: جهة بطن الكف
B=mid+n*.030+f*.006;ap=lambda M,p:M[:3,:3]@p+M[:3,3]
dist=lambda p:np.linalg.norm(np.cross(p-B,u))
ax=np.cross(f,n) # يلف f لناحية n
G=np.stack([np.eye(4)]*len(bn));lens=.022
def fing(x,a):
    j=J[x];tip=j[2]+nz(j[2]-j[1])*lens;M1=about(j[0],ax,a[0]);M2=M1@about(j[1],ax,a[1]);M3=M2@about(j[2],ax,a[2]);return M1,M2,M3,tip
for x,th in zip(F,(.0095,.0098,.0092,.0082)):
    def cost(a):
        M1,M2,M3,tip=fing(x,a);j=J[x];pts=[ap(M1,j[1]*.5+j[0]*.5),ap(M1,j[1]),ap(M2,(j[1]+j[2])/2),ap(M2,j[2]),ap(M3,(j[2]+tip)/2),ap(M3,tip)];d=np.array([dist(p) for p in pts])-(RB+th);return (d**2*np.where(d<0,6,1)).sum()*1e4+.02*((a-np.array([.5,.5,.3]))**2).sum()
    best=min((minimize(cost,s,method='L-BFGS-B',bounds=[(-.5,1.4),(-.2,1.6),(-.2,1.1)]) for s in([.3,.5,.3],[.8,.8,.5],[.1,1,.6])),key=lambda r:r.fun);a=best.x;print(x,np.degrees(a).round(),best.fun.round(3))
    M1,M2,M3,_=fing(x,a);j=J[x]
    for k,M in((x+'.01',M1),(x+'.02',M2),(x+'.03',M3),(x+'.Bend1',about(j[0],ax,a[0]/2)),(x+'.Bend2',M1@about(j[1],ax,a[1]/2)),(x+'.Bend3',M2@about(j[2],ax,a[2]/2))):G[ix(k)]=M
# الإبهام: يرتاح على الطوق من جهة السواق، ممدود مع الطوق لفوق
t=[H[ix('Thumb.0%d.R'%k)] for k in(1,2,3)];tp=t[2]+nz(t[2]-t[1])*.028;tax=nz(np.cross(t[1]-t[0],tp-t[2]))
def thumb(a):
    R=np.eye(4);R=about(t[0],u,a[0])@about(t[0],f,a[1])@about(t[0],n,a[2]);M2=R@about(t[1],tax,a[3]);M3=M2@about(t[2],tax,a[4]);return R,M2,M3
side=-f # السواق
TA=.9
def cost(a):
    R,M2,M3=thumb(a);p=[ap(M2,t[2]*.5+t[1]*.5),ap(M2,t[2]),ap(M3,(t[2]+tp)/2),ap(M3,tp)];d=np.array([dist(q) for q in p])-(RB+np.array([.014,.0115,.0108,.0095]));e=ap(M3,tp)-B;w=nz(e-u*(e@u));want=nz(n*np.cos(TA)*1+side*np.sin(TA));al=nz(ap(M3,tp)-ap(M3,t[2]));return (d**2*np.where(d<0,8,1)).sum()*1e4+1.2*(1-w@want)+.8*(1-al@nz(u*.8+n*.45))+.12*(a**2).sum()
r=min((minimize(cost,s,method='L-BFGS-B',bounds=[(-.9,.9)]*3+[(-.5,1.),(-.5,1.1)]) for s in np.random.default_rng(1).uniform(-.5,.5,(14,5))),key=lambda r:r.fun);print('thumb',np.degrees(r.x).round(),round(r.fun,3));R,M2,M3=thumb(r.x);h=r.x
for k,M in(('Thumb.01',R),('Thumb.02',M2),('Thumb.03',M3),('Thumb.Bend1',thumb(h*.5)[0]),('Thumb.Bend2',R@about(t[1],tax,h[3]/2)),('Thumb.Bend3',M2@about(t[2],tax,h[4]/2))):G[ix(k)]=M
Q=np.einsum('vb,bij,vj->vi',W,G,np.c_[P,np.ones(len(P))])[:,:3]
# قص: الكف والرسغ بس
fa=nz(H[ix('Forearm.R')]-hand);s=(Q-hand)@fa;k=(s[T]<.085).all(1);T=T[k];U=U[k]

# محاور اليد باللعبة: س برا الدركسون، ص مع الطوق لفوق، ع ناحية السواق
fr=np.stack([-n,u,-np.cross(u,-n)]);Q=(Q-B)@fr.T;print('wrist',((hand-B)@fr.T).round(4).tolist(),'fore',(fr@fa).round(3).tolist())
from mathutils.bvhtree import BVHTree
from mathutils import Vector
lo,hi=U.reshape(-1,2).min(0)-.006,U.reshape(-1,2).max(0)+.006;im=Image.open(io.BytesIO(bpy.data.images['Image_3'].packed_file.data)).convert('RGB');w,h=im.size;im=im.crop((int(lo[0]*w),int((1-hi[1])*h),int(hi[0]*w),int((1-lo[1])*h)));U=(U-lo)/(hi-lo)
def bake(tris,px,out):
    me=bpy.data.meshes.new('h');me.from_pydata(Q.tolist(),[],T.tolist());me.uv_layers.new();me.uv_layers[0].data.foreach_set('uv',U.reshape(-1));me.shade_smooth();o=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=tris/len(T)
    me=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();me.calc_loop_triangles();lt=np.array([list(t.loops) for t in me.loop_triangles]).reshape(-1);lv=np.array([l.vertex_index for l in me.loops]);p=np.array([list(v.co) for v in me.vertices]);N=np.array([list(v.normal) for v in me.vertices]);uv=np.array([list(d.uv) for d in me.uv_layers[0].data])
    V=[Vector(v) for v in p];tr=BVHTree.FromPolygons(V,[list(t.vertices) for t in me.loop_triangles]);rng=np.random.default_rng(3);ao=np.zeros(len(p))
    for i in range(len(p)):
        d=rng.normal(size=(40,3));d/=np.linalg.norm(d,axis=1)[:,None];d+=N[i]*1.02;d/=np.linalg.norm(d,axis=1)[:,None];e=V[i]+Vector(N[i])*.0008;hit=0
        for q in d:
            A=q[0]**2+q[2]**2;B2=e[0]*q[0]+e[2]*q[2];C2=e[0]**2+e[2]**2-RB**2;D2=B2*B2-A*C2;rim=C2<0 or(D2>0 and 0<(-B2-np.sqrt(D2))/A<.06);hit+=rim or tr.ray_cast(e,Vector(q),.05)[0] is not None
        ao[i]=hit/40
    key=np.c_[lv[lt],np.round(uv[lt]*8192)];k,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=lv[lt][first];p2=p[vi];l=p2.min(0);s=(p2.max(0)-l)/65535;uvo=uv[lt][first].copy();uvo[:,1]=1-uvo[:,1]
    J=dict(m='hand',n=len(vi),p=np.round((p2-l)/s).astype('<u2').tobytes(),lo=l.tolist(),sc=s.tolist(),nn=np.round(N[vi]*127).astype(np.int8).tobytes(),i=inv.reshape(-1).astype('<u2').tobytes(),big=False,oc=np.round(ao[vi]*255).astype(np.uint8).tobytes(),uf=uvo.astype('<f4').tobytes())
    f=io.BytesIO();t=im.copy();t.thumbnail((px,px));t.save(f,'JPEG',quality=86);X=dict(part=J,tex='data:image/jpeg;base64,'+base64.b64encode(f.getvalue()).decode(),wrist=((hand-B)@fr.T).tolist());BB=bytearray()
    def w(v):
        if isinstance(v,bytes):o=len(BB);BB.extend(v);return {'@':[o,len(v)]}
        if isinstance(v,dict):return {k:w(q) for k,q in v.items()}
        return v
    hd=json.dumps(w(X),separators=(',',':')).encode();hd+=b' '*(-len(hd)%4);z=gzip.compress(struct.pack('<I',len(hd))+hd+bytes(BB),9,mtime=0);open(out,'w').write(json.dumps({'z':base64.b64encode(z).decode()}));print(out,len(lt)//3,len(vi),t.size,round(len(z)*1.33/1e3),'KB')
bake(5200,640,W0+'/hand_z.json');bake(2200,384,W0+'/hand_m_z.json')
