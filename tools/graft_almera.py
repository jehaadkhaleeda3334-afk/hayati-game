# graft_almera.py مجلد_العمل : يركّب داخلية الألتيما جوا بودي الألميرا، ويمطها مع خط القزاز والسقف. يقرا src/alt و src/almera ويطلّع src/almg
import numpy as np,shutil,os,sys
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
S=(sys.argv[1] if len(sys.argv)>1 else '.')+'/';A=dict(np.load(S+'src/alt/raw.npz',allow_pickle=True));B=dict(np.load(S+'src/almera/raw.npz',allow_pickle=True))
ma=[str(m) for m in A['mats']];P=A['P'].astype(np.float32);M=A['M'];C=P.mean(1)
glass=np.array([m=='d_glass' for m in ma])[M];paint=np.array([m=='silver_altima1' for m in ma])[M]
# وش يبان من داخل
s=rs.EmbreeScene();TriangleMesh(s,P);rng=np.random.default_rng(3);E=[]
for (x,y,z) in [(-.385,-.18,1.08),(.385,-.18,1.08),(0,.1,1.1),(0,-.4,1.1),(-.38,-.9,1.05),(.38,-.9,1.05),(0,-.9,1.1),(-.385,.1,.95),(.385,.1,.95),(0,.35,1.0),(-.55,0,.95),(.55,0,.95),(-.385,.05,.6),(.385,.05,.6)]: E.append(([x,y,z]))
hit=np.zeros(len(P),int)
for e in E:
    D=rng.normal(size=(400000,3)).astype(np.float32);D/=np.linalg.norm(D,axis=1)[:,None];t=s.run(np.tile(np.array(e,np.float32),(len(D),1)),D);t=t[t>=0];np.add.at(hit,t,1)
def isl(P,M):
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    K=np.round(P.reshape(-1,3)*2e4).astype(np.int64);K=np.c_[K,np.repeat(M,3)];_,I=np.unique(K,axis=0,return_inverse=True);I=I.reshape(-1,3);n=I.max()+1
    g=coo_matrix((np.ones(len(I)*2),(np.r_[I[:,0],I[:,0]],np.r_[I[:,1],I[:,2]])),(n,n));return cc(g,False)[1][I[:,0]]
c=isl(P,M);nc=c.max()+1;cnt=np.bincount(c,minlength=nc);h=np.bincount(c,(hit>0),minlength=nc);ok=(h/cnt>.04)[c]&~glass&~paint
BA=np.array([[-1.25,1.117,.674,1.103,.76],[-1.1,1.05,.708,1.097,.761],[-.95,1.0,.733,1.091,.768],[-.8,.993,.741,1.083,.771],[-.65,.989,.746,1.073,.774],[-.5,.985,.751,1.064,.776],[-.35,.975,.757,1.055,.776],[-.2,.967,.763,1.046,.78],[-.05,.962,.765,1.037,.779],[.1,.955,.766,1.026,.782],[.25,.944,.767,1.016,.782],[.4,.935,.766,1.008,.782],[.55,.926,.765,.999,.783],[.7,.915,.765,.99,.784],[1.0,.89,.765,.975,.784]])
def warp(p):
    y=p[:,1];y2=np.interp(y,[-2,-1.0,0,1.09],[-1.96,-.97,.03,1.15]);ba=np.interp(y,BA[:,0],BA[:,1]);ba=np.minimum(ba,1.0);bb=np.interp(y2,BA[:,0],BA[:,3]);z=p[:,2]
    lo=.25+(z-.2)*(bb-.25)/(ba-.2);hi=bb+(z-ba)*(1.50-bb)/(1.38-ba);z2=np.where(z<ba,lo,hi);xa=np.interp(y,BA[:,0],BA[:,2]);xb=np.interp(y2,BA[:,0],BA[:,4]);f=np.clip((abs(p[:,0])-.5)/.25,0,1);return np.c_[p[:,0]*(1+(xb/xa-1)*f),y2,z2]
if __name__=='__main__':
    from PIL import Image
    im=np.asarray(Image.open(S+'src/alt/Image_1.png').convert('RGB'))/255.;uv=A['U'].mean(1);L=im[np.clip(((1-uv[:,1]%1)*im.shape[0]).astype(int),0,im.shape[0]-1),np.clip((uv[:,0]%1*im.shape[1]).astype(int),0,im.shape[1]-1)].mean(1);L=np.where(M==ma.index('neishi_tex'),L,np.where(M==ma.index('mirrors'),1,0))
    belt=np.interp(C[:,1],BA[:,0],BA[:,1]);zm=P[:,:,2].max(1);ax=abs(C[:,0]);hr=(ax>.2)&(ax<.52)&(C[:,1]<-.05)&(C[:,1]>-.5)&(C[:,2]<1.265)|(ax>.2)&(ax<.62)&(zm<1.13)&(C[:,1]<-.05)&(C[:,1]>-.5);up=(zm>belt+.03)&(ax>.52)&~hr|(C[:,2]>1.22)&~((ax<.22)&(C[:,1]>.0))&~hr|(C[:,2]>1.3)&hr|(ax>.6)&(C[:,1]>.55)&(zm>.9)&(M==ma.index('neishi_tex'))&(P[:,:,2].min(1)>.84);up&=~((C[:,1]>.45)&(L<.27)&(zm<belt+.07));up|=(abs(C[:,0])<.2)&(C[:,1]>.3)&(C[:,2]>1.205)&(L>.3)
    up|=(C[:,1]<-.98)&(ax>.5)&(zm>1.0);bad=(C[:,1]<-1.5)|(C[:,1]>1.05)|up|(abs(P[:,:,0]).max(1)>.84)
    k=ok&~bad;nm=sorted(set(M[k]));print('alt',k.sum(),{ma[i]:int((M[k]==i).sum()) for i in nm})
    mb=[str(m) for m in B['mats']];Pb=B['P'];Mb=B['M'].copy();cb=isl(Pb,Mb);mi=mb.index('material');keep=np.ones(len(Pb),bool);n2=cb.max()+1;lo=np.full((n2,3),9.);hi=-lo
    for a in range(3):
        for v in range(3):np.minimum.at(lo[:,a],cb,Pb[:,v,a]);np.maximum.at(hi[:,a],cb,Pb[:,v,a])
    cen=(lo+hi)/2;sz=hi-lo;mats=mb+['roofA']+['alt:'+m for m in ma];cm=np.zeros(n2,int);cm[cb]=Mb
    for i in range(n2):
        x,y,z=cen[i];w,l,t=sz[i]
        if cm[i]!=mi and not(mb[cm[i]] in('silver','material_5') ): continue
        ins=lo[i,0]>-.80 and hi[i,0]<.80 and lo[i,1]>-1.95 and hi[i,1]<1.19 and lo[i,2]>.23 and hi[i,2]<1.5
        if abs(w-1.571)<.01 and abs(l-2.781)<.02: Mb[cb==i]=len(mb);continue
        if ins and mb[cm[i]]=='silver' and (z<1.3 or abs(x)<.2 and z<1.36) and abs(x)<.7: keep[cb==i]=0;continue
        if not ins or cm[i]!=mi: continue
        if z>1.15 and abs(x)>.5 or z>1.35 and w<.2 and abs(x)>.5: continue
        if abs(y-.724)<.02 or abs(y+1.528)<.02 or abs(y+1.803)<.02 or abs(y-.994)<.01 and w>1: continue
        keep[cb==i]=0
        if (cb==i).sum()>100:print('drop',(cb==i).sum(),cen[i].round(2),sz[i].round(2))
    gi=mb.index('glass');cy=Pb.mean(1);Mb[(Mb==gi)&((cy[:,1]>1.2)|(cy[:,1]<-1.85)&(cy[:,2]<1.02))]=len(mb)+1+len(ma);mats+=['glassL']
    off=len(mb)+1;W=warp(P[k].reshape(-1,3)).reshape(-1,3,3)
    os.makedirs(S+'src/almg',exist_ok=True);tex=[]
    for d,t,pr in(('almera',B['tex'],''),('alt',A['tex'],'alt:')):
        for a,b in t: shutil.copy(S+f'src/{d}/{b}.png',S+f'src/almg/{d}_{b}.png');tex.append((pr+str(a),f'{d}_{b}'))
    # الخامة الأصلية غامقة مرة: نرفع الغامق بدون ما يحترق الفاتح
    i=np.asarray(Image.open(S+'src/alt/Image_1.png').convert('RGB'))/255.;i=i**.78;i=i+.045*(1-i);Image.fromarray((np.clip(i,0,1)*255).astype(np.uint8)).save(S+'src/almg/alt_Image_1.png')
    o=dict(P=np.concatenate([Pb[keep],W]),N=np.concatenate([B['N'][keep],A['N'][k]]),U=np.concatenate([B['U'][keep],A['U'][k]]),M=np.concatenate([Mb[keep],M[k]+off]),O=np.concatenate([B['O'][keep],A['O'][k]+len(B['objs'])]),mats=np.array(mats),objs=np.concatenate([B['objs'],A['objs']]),W=B['W'],tex=np.array(tex),base=np.concatenate([B['base'],A['base']]),baseK=np.array([str(x) for x in B['baseK']]+['alt:'+str(x) for x in A['baseK']]))
    np.savez(S+'src/almg/raw.npz',**o);print(len(o['P']))
    for p in [(-.489,.627,.82),(-.277,.627,.82),(-.385,.377,.824),(0,.582,.905),(-.004,.406,1.171)]:print(p,warp(np.array([p])).round(3))
