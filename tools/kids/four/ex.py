# shared exporter: arrays in, one small binary plus webp textures out
from kidlib import *
import numpy as np, struct, bmesh
from mathutils import Matrix
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageDraw, ImageFilter, ImageFont
C3=np.array([[-1,0,0],[0,0,1],[0,1,0]],float)          # blender -> game: faces -Z, its right is +X
BM={'pelvis':[('hips',1)],'spine_01':[('spine',1)],'spine_02':[('spine',.5),('chest',.5)],'spine_03':[('chest',1)],'clavicle':[('chest',1)],'neck_01':[('neck',1)],'head':[('head',1)],'upperarm':[('sh',1)],'lowerarm':[('el',1)],'hand':[('ha',1)],'thigh':[('th',1)],'calf':[('kn',1)],'foot':[('ft',1)],'ball':[('ft',1)],'thumb_01':[('ha',.55),('tm',.45)],'thumb_02':[('tm',1)],'thumb_03':[('tm',1)]}
for f in('index','middle','ring','pinky'): BM[f+'_01']=[('fi',1)]; BM[f+'_02']=BM[f+'_03']=[('fj',1)]
def weights(o,bones):
    ix={b:i for i,b in enumerate(bones)}; m={}
    for g in o.vertex_groups:
        n=g.name; s=''
        if n[-2:] in('_l','_r'): s=n[-1].upper(); n=n[:-2]
        if n in BM: m[g.index]=[(ix[(b+s) if (b+s) in ix else b],k) for b,k in BM[n]]
    W=np.zeros((len(o.data.vertices),len(bones)))
    for v in o.data.vertices:
        for q in v.groups:
            for b,k in m.get(q.group,()): W[v.index,b]+=q.weight*k
    s=W.sum(1,keepdims=True); return W/np.where(s>0,s,1)
def arrays(o,keep=None,uvname=None):
    me=o.data; me.calc_loop_triangles(); uv=(me.uv_layers[uvname] if uvname else me.uv_layers.active)
    P=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3)
    U=np.zeros(len(me.loops)*2); uv.data.foreach_get('uv',U); U=U.reshape(-1,2)
    T=np.array([t.vertices[:] for t in me.loop_triangles]); L=np.array([t.loops[:] for t in me.loop_triangles])
    if keep is not None: k=keep[T].all(1); T,L=T[k],L[k]
    return P,U,T,L
def closest(P,T,Q):   # nearest point on a mesh: triangle and barycentric weights
    tr=BVHTree.FromPolygons([Vector(p) for p in P],[tuple(t) for t in T]); ti=np.zeros(len(Q),int); bc=np.zeros((len(Q),3))
    for i,q in enumerate(Q):
        l,n,k,d=tr.find_nearest(Vector(q)); a,b,c=P[T[k]]; v0,v1,v2=b-a,c-a,np.array(l)-a; d00,d01,d11,d20,d21=v0@v0,v0@v1,v1@v1,v2@v0,v2@v1; den=d00*d11-d01*d01 or 1e-12; v=(d11*d20-d01*d21)/den; w=(d00*d21-d01*d20)/den; bc[i]=np.clip([1-v-w,v,w],0,1); bc[i]/=bc[i].sum(); ti[i]=k
    return ti,bc
def carry(P,T,A,Q): ti,bc=closest(P,T,Q); return np.einsum('ij,ijk->ik',bc,A[T[ti]])
def mkmesh(name,P,T,U=None,L=None,groups=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in P],[],[tuple(t) for t in T]); 
    if U is not None:
        l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',U[L].reshape(-1))
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def evalmesh(o,name=None):
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()),preserve_all_data_layers=True,depsgraph=bpy.context.evaluated_depsgraph_get()); me.transform(o.matrix_world); n=bpy.data.objects.new(name or o.name+'E',me); bpy.context.scene.collection.objects.link(n)
    for g in o.vertex_groups: n.vertex_groups.new(name=g.name)
    return n
def compact(P,T):
    u,i=np.unique(T,return_inverse=True); return P[u],i.reshape(T.shape),u
def decimate(P,T,U,L,ratio,keep=None): # keep: 1 = leave these points alone
    P2,T2,u=compact(P,T); o=mkmesh('dec',P2,T2,U,L); m=o.modifiers.new('d','DECIMATE'); m.ratio=ratio; m.use_collapse_triangulate=True
    if keep is not None:
        g=o.vertex_groups.new(name='k'); 
        for i,a in enumerate(u): g.add([i],float(1-keep[a]),'REPLACE')
        m.vertex_group='k'; m.vertex_group_factor=10
    bpy.context.view_layer.update(); e=evalmesh(o); r=arrays(e); bpy.data.objects.remove(e); bpy.data.objects.remove(o); return r
def islands(T,L,U): # connected in uv space
    key={}; ids=np.zeros(L.max()+1,int)
    for t,l in zip(T.reshape(-1),L.reshape(-1)): k=(int(t),round(float(U[l,0]),5),round(float(U[l,1]),5)); ids[l]=key.setdefault(k,len(key))
    par=list(range(len(key)))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for l in L: a,b,c=(f(ids[x]) for x in l); par[b]=a; par[f(c)]=a
    return np.array([f(ids[l[0]]) for l in L])
def raster(uvpx,tris,attrs,W,H,pad=0): # interpolate corner attributes over a texture
    out=np.zeros((H,W,attrs.shape[-1]),np.float32); m=np.zeros((H,W),bool)
    for t in range(len(tris)):
        a,b,c=uvpx[tris[t]]; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,W),min(y1,H)
        if x1<=x0 or y1<=y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        v=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; w=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; u=1-v-w; e=1.2/np.sqrt(abs(d)); k=(u>-e)&(v>-e)&(w>-e)
        A=attrs[tris[t]]; val=u[...,None]*A[0]+v[...,None]*A[1]+w[...,None]*A[2]; q=k&(~m[y0:y1,x0:x1]|((u>=0)&(v>=0)&(w>=0))); out[y0:y1,x0:x1][q]=val[q]; m[y0:y1,x0:x1]|=k
    return out,m
def bleed(img,m,n=10): # grow colours past island edges so mip maps stay clean
    img=img.astype(np.float32).copy(); m=m.copy()
    for _ in range(n):
        s=np.zeros_like(img); c=np.zeros(m.shape,np.float32)
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)):
            r=np.roll(np.roll(img,dy,0),dx,1); q=np.roll(np.roll(m,dy,0),dx,1); s+=r*q[...,None]; c+=q
        k=(~m)&(c>0); img[k]=s[k]/c[k][:,None]; m|=k
    if (~m).any(): img[~m]=img[m].mean(0)
    return img
def pack(parts,W,H,gap=5,free=None): # parts: (key,w,h) in pixels; best short side, biggest first. Returns None when it does not fit
    free=list(free or [(gap,gap,W-gap,H-gap)]); pos={}
    for k,w,h in sorted(parts,key=lambda p:-max(p[1],p[2])*100-min(p[1],p[2])):
        w+=gap; h+=gap; best=None
        for f in free:
            if w<=f[2]-f[0] and h<=f[3]-f[1]:
                q=(min(f[2]-f[0]-w,f[3]-f[1]-h),f[1],f[0]); best=min(best,q+(f,)) if best else q+(f,)
        if not best: return None
        x,y=best[3][0],best[3][1]; pos[k]=(x,y); nf=[]
        for f in free:
            if x>=f[2] or x+w<=f[0] or y>=f[3] or y+h<=f[1]: nf.append(f); continue
            if x>f[0]: nf.append((f[0],f[1],x,f[3]))
            if x+w<f[2]: nf.append((x+w,f[1],f[2],f[3]))
            if y>f[1]: nf.append((f[0],f[1],f[2],y))
            if y+h<f[3]: nf.append((f[0],y+h,f[2],f[3]))
        free=[a for a in set(nf) if not any(b!=a and b[0]<=a[0] and b[1]<=a[1] and b[2]>=a[2] and b[3]>=a[3] for b in set(nf))]
    return pos
def vnormals(P,T): 
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.zeros_like(P)
    for i in range(3): np.add.at(N,T[:,i],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
def occlusion(Q,N,solids,rays=28,far=.25,seed=1): # how much room light reaches each point
    trees=[BVHTree.FromPolygons([Vector(p) for p in P],[tuple(t) for t in T]) for P,T in solids]; rng=np.random.default_rng(seed); out=np.ones(len(Q))
    for i in range(len(Q)):
        n=N[i]; o=Vector(Q[i]+n*.004); hit=0
        for _ in range(rays):
            d=rng.normal(size=3); d/=np.linalg.norm(d); d=d+n*1.02; d/=np.linalg.norm(d); dv=Vector(d); best=far
            for t in trees:
                h=t.ray_cast(o,dv,best)
                if h[0]: best=h[3]
            hit+=1-best/far
        out[i]=1-hit/rays
    return out
class Out:
    def __init__(s): s.b=bytearray(); s.h={}
    def put(s,a):
        while len(s.b)%4: s.b.append(0)
        o=len(s.b); s.b+=a.tobytes(); return [o,len(a.reshape(-1))]
    def lod(s,name,Ts):
        m=s.h['meshes'][name]; m['lod']=[s.put(T.reshape(-1).astype('<u2')) for T in Ts]; print(name,'tris',[len(T) for T in Ts])
    def mesh(s,name,P,N,U,T,W,col,surf,morphs=None,**kw): # everything already split per corner
        lo,hi=P.min(0),P.max(0); q=np.round((P-lo)/(hi-lo)*65535).astype('<u2'); order=np.argsort(-W,axis=1)[:,:4]; N=np.where(np.isfinite(N)&(np.linalg.norm(N,axis=1,keepdims=True)>.2),N,[0,1.,0]); # a point with no direction burns white in the light
        ww=np.take_along_axis(W,order,1); ww/=np.maximum(ww.sum(1,keepdims=True),1e-9); w8=np.round(ww*255).astype(int); w8[:,0]+=255-w8.sum(1)
        m=dict(n=len(P),lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),pos=s.put(q),nor=s.put(np.round(np.c_[N,np.zeros(len(N))]*127).astype('i1')),uv=s.put(np.round(np.clip(U,0,1)*65535).astype('<u2')),si=s.put(order.astype('u1')),sw=s.put(w8.astype('u1')),col=s.put(np.round(np.clip(np.c_[col,np.ones(len(col))],0,1)*255).astype('u1')),surf=s.put(np.round(np.clip(surf,0,1)*255).astype('u1') if np.ptp(surf,axis=0).max()>0 else np.round(np.clip(surf[:1],0,1)*255).astype('u1')),idx=s.put(T.astype('<u2').reshape(-1)),**kw)
        if morphs:
            m['morph']={}
            for k,D in morphs.items():
                a=np.abs(D).max(1)>2.2e-4; ix=np.nonzero(a)[0]; mx=max(np.abs(D).max(),1e-6); m['morph'][k]=[s.put(ix.astype('<u2')),s.put(np.round(D[ix]/mx*32767).astype('<i2')),float(mx)]
        s.h.setdefault('meshes',{})[name]=m
    def save(s,f):
        h=json.dumps(s.h,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open(f,'wb').write(b'KID1'+struct.pack('<I',len(h))+h+bytes(s.b)); print(f,os.path.getsize(f))
def split(P,U,T,L,uvkey=1e-5): # corners -> unique (point, uv)
    k=np.c_[T.reshape(-1),np.round(U[L.reshape(-1)]/uvkey)].astype(np.int64); u,f,i=np.unique(k,axis=0,return_index=True,return_inverse=True); return T.reshape(-1)[f],U[L.reshape(-1)[f]],i.reshape(-1,3)
def target(name,n):
    D=np.zeros((n,3)); f=(glob.glob(P+'faceunits01/targets/*/'+name+'.target')+glob.glob(P+'visemes0*/targets/*/'+name+'.target'))[0]
    for l in open(f):
        q=l.split()
        if len(q)==4 and not l.startswith('#'):
            i=int(q[0])
            if i<n: D[i]=[float(q[1])*.1,-float(q[3])*.1,float(q[2])*.1]
    return D
