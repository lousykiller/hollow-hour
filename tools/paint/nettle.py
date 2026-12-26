# Lays Nanny Nettle's four painted views back onto her own body and unrolls them into one 1024 sheet (nettle-sheet.webp, nettle-folds.webp), and paints her face, her glass eyes and the linen of her cap
# into the places nettle.js already gives them (nettle-face.webp, same map as faceMap(), upside down).
#   node tools/paint/pose.mjs nettle idle pose.json && python3 tools/paint/nettle.py pose.json <four views in one picture> <straight-on face, 0.375 x 0.5 m> <faceMap() at 1.75 as a png>
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as G, map_coordinates as mc, binary_erosion, binary_dilation, distance_transform_edt as edt
from scipy.optimize import minimize
BOX=json.load(open('src/render/characters/nettle_sheet.json')); pose=json.load(open(sys.argv[1])); rd=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255; PIC=rd(sys.argv[2]); FACE=rd(sys.argv[3]); CODE=rd(sys.argv[4])
HH=pose['height']*1.12; CY=HH/2-.02*HH; PPM=1080/(HH*1.04); DIR=np.array([[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]],float); RIGHT=np.array([[-1,0,0],[0,0,-1],[1,0,0],[0,0,1]],float)
FW,FH=1568,1232; Q=1.75; CLOTH=[514,504,380,198]; names=list(BOX)+['wing']
def chartof(u,v):
    for i,n in enumerate(list(BOX)):
        x,y,w,h=BOX[n]
        if x<=u*1024<=x+w and y<=v*1024<=y+h: return i+1
    return 0
def tris(P2,W,H,loose): # P2: n,3,2 in pixels
    for k in range(len(P2)):
        (x0,y0),(x1,y1),(x2,y2)=P2[k]; a=int(max(0,np.floor(min(x0,x1,x2)))); b=int(min(W-1,np.ceil(max(x0,x1,x2)))); c=int(max(0,np.floor(min(y0,y1,y2)))); d=int(min(H-1,np.ceil(max(y0,y1,y2)))); D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if a>b or c>d or abs(D)<1e-9: continue
        X,Y=np.meshgrid(np.arange(a,b+1)+.5,np.arange(c,d+1)+.5); w1=((X-x0)*(y2-y0)-(x2-x0)*(Y-y0))/D; w2=((x1-x0)*(Y-y0)-(X-x0)*(y1-y0))/D; w0=1-w1-w2; e=-.35/max(1,abs(D)**.5) if loose else -1e-4; m=(w0>=e)&(w1>=e)&(w2>=e)
        if m.any(): yield k,a,b,c,d,m,w0,w1,w2
Z=np.full((4,1080,640),1e9); ID=np.zeros((4,1080,640),int); mk0=lambda W,H:(np.zeros((H,W,3)),np.zeros((H,W,3)),np.zeros((H,W),int)); BODY=mk0(1024,1024); FAC=mk0(FW,FH)
ARMS={'upper','lower','hand','cuff'}
def screen(v,P): return np.stack([320+(P@RIGHT[v])*PPM,540-(P[...,1]-CY)*PPM],-1)
for m in pose['meshes']:
    P=np.array(m['pos']).reshape(-1,3); U=np.array(m['uv']).reshape(-1,2); I=np.array(m['idx']).reshape(-1,3); T=P[I]; fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); N=np.zeros_like(P); face=m.get('face')
    for j in range(3): np.add.at(N,I[:,j],fn)
    key={}
    for i,p in enumerate(np.round(P,5)): key.setdefault(tuple(p),[]).append(i)
    for q in key.values():
        if len(q)>1: N[q]=N[q].sum(0)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    if face: UP=np.stack([U[:,0]*FW,(1-U[:,1])*FH],-1); C=UP[I].mean(1); x,y,w,h=[k*Q for k in CLOTH]; ch=np.where((C[:,0]>x)&(C[:,0]<x+w)&(C[:,1]>y)&(C[:,1]<y+h),len(names),0)
    else: UP=U*1024; ch=np.array([chartof(*U[t].mean(0)) for t in I]) if m['paint'] else np.zeros(len(I),int)
    for v in range(4):
        S=screen(v,T); dep=-(T@DIR[v])
        for k,a,b,c,d,mk,w0,w1,w2 in tris(S,640,1080,False):
            if ch[k] and names[ch[k]-1] in ARMS: continue
            z=w0*dep[k,0]+w1*dep[k,1]+w2*dep[k,2]; zz=Z[v,c:d+1,a:b+1]; f=mk&(z<zz); zz[f]=z[f]; ID[v,c:d+1,a:b+1][f]=ch[k] if ch[k] else -1
    if m['paint'] or face:
        pos,nor,cc=FAC if face else BODY
        for k,a,b,c,d,mk,w0,w1,w2 in tris(UP[I],pos.shape[1],pos.shape[0],True):
            if not ch[k]: continue
            s=(slice(c,d+1),slice(a,b+1)); cc[s][mk]=ch[k]
            for A,B in((pos,T[k]),(nor,N[I[k]])): A[s][mk]=(w0[...,None]*B[0]+w1[...,None]*B[1]+w2[...,None]*B[2])[mk]
print('laid out',(BODY[2]>0).mean(),(FAC[2]>0).mean())
lum=lambda a:a@np.array([.299,.587,.114],np.float32); soft=np.stack([G(PIC[...,c],.7) for c in range(3)],-1); bg=np.median(PIC[:30].reshape(-1,3),0); far=np.sqrt(((PIC-bg)**2).sum(-1))>.10; far=binary_erosion(far,iterations=5)
# how each view of the picture sits on the straight-on view of the body: slide one over the other by the cap, the head and the lower bell (arms and key are in other places)
# The painter gave her a longer skirt than she has, so heights go by landmarks: cap, tip of the wing, eyes, mouth, collar, bib, belt, buttons, hem of the apron, hoop, rim
from scipy.interpolate import PchipInterpolator; YM=np.array([(56,69),(183,222),(240,311),(295,385),(337,435),(436,563),(543,721),(560,749),(620,835),(761,1054),(835,1168),(900,1270),(936,1319),(983,1384)],float); YF=PchipInterpolator(YM[:,0],YM[:,1],extrapolate=False); toY=lambda y:np.nan_to_num(YF(np.clip(y,56,983)))+1.2*np.minimum(y-56,0)+1.38*np.maximum(y-983,0)
FIT=[]
for v in range(4):
    M=ID[v]!=0; yy,xx=np.mgrid[0:1080:2,0:640:2]; ym=CY-(yy-540)/PPM; M=M[yy,xx]; big=(np.sqrt(((PIC-bg)**2).sum(-1))>.10).astype(np.float32); big[:,:v*680]=0; big[:,(v+1)*680:]=0; big=G(big,2); fit=[]
    for use in((ym>1.64),(ym<.52)&(ym>.13)):
        f=lambda p:(np.abs(mc(big,[toY(yy),(xx-320)*p[0]+p[1]],order=1)-M)*use).sum()/use.sum(); best=min((minimize(f,[sc,v*680+340+o],method='Nelder-Mead',options=dict(initial_simplex=[[sc,v*680+340+o],[sc+.06,v*680+340+o],[sc,v*680+370+o]])) for sc in(1.2,1.32) for o in(-25,0,15)),key=lambda r:r.fun); fit.append(best.x); print('view',v,best.x.round(3),round(best.fun,4))
    FIT.append(fit)
def topic(v,S): (a,b),(c,d)=FIT[v]; t=np.clip((CY-(S[...,1]-540)/PPM-.55)/(1.6-.55),0,1); return (S[...,0]-320)*(c+(a-c)*t)+d+(b-d)*t,toY(S[...,1])
grab=lambda x,y,im=soft:np.stack([mc(im[...,c],[y,x],order=1,mode='nearest') for c in range(3)],-1)
SH=np.zeros((1024,1024,3),np.float32); hue=soft[...,2]-soft[...,0]; navy=binary_erosion((hue>.03)&(lum(soft)<.42),iterations=4); pale=binary_erosion((hue<.02)&(lum(soft)>.45),iterations=4); dark=binary_erosion(lum(soft)<.4,iterations=3)
def even(rgb,ok,s,k): # the studio's big soft light out, the folds stay
    w=ok+1e-4; L=G(lum(rgb)*w,s)/G(w.astype(np.float32),s); return np.clip(rgb*(((L*w).sum()/w.sum()/np.maximum(L,.02))**k)[...,None],0,1)
def lay(n,what,pw=5,ev=(60,.6),er=3,views=range(4),src=None,box=None,weave=None):
    pos,nor,cc=src or BODY; x,y,w,h=box or BOX[n]; s=(slice(y,y+h),slice(x,x+w)); i=names.index(n)+1; on=cc[s]==i; P=pos[s]; Nn=nor[s]/(np.linalg.norm(nor[s],axis=-1,keepdims=True)+1e-9); C=np.zeros((h,w,3)); Wt=np.zeros((h,w))
    for v in views:
        S=screen(v,P); px=np.clip(S[...,0].astype(int),0,639); py=np.clip(S[...,1].astype(int),0,1079); see=binary_erosion(ID[v]==i,iterations=er); vis=see[py,px]&(np.abs(-(P@DIR[v])-Z[v][py,px])<.04)&on
        X,Y=topic(v,S); vis&=(far&what)[np.clip(Y.astype(int),0,PIC.shape[0]-1),np.clip(X.astype(int),0,PIC.shape[1]-1)]
        q=np.clip(np.abs(Nn@DIR[v]),0,1)**pw*vis; q=np.where(q>.004,q,0); q=q*np.clip(G(vis.astype(np.float32),2)*2-1,.02,1); C+=grab(X,Y)*q[...,None]; Wt+=q
    ok=Wt>1e-4; rgb=np.where(ok[...,None],C/np.maximum(Wt,1e-6)[...,None],0); print(n,'seen %.2f'%(ok&on).mean(),'of %.2f'%on.mean()); return fill(rgb,ok,ev,weave)
def fill(rgb,ok,ev=None,weave=None): # what no view shows: the colours that lie round the gap, with the weave of a plain spot
    h,w=ok.shape
    if not ok.all():
        d,(iy,ix)=edt(~ok,return_indices=True); rgb=np.where((d<3)[...,None],rgb[iy,ix],rgb); ok=ok|(d<3); k=binary_erosion(ok,iterations=2,border_value=1).astype(np.float32); low=np.zeros_like(rgb); left=np.ones((h,w,1)); W=lambda a,sg:G(a,sg,mode='nearest')
        for sg in(4,10,30,90): g=W(k,sg)[...,None]; t=np.clip(g*3,0,1)*left; low+=t*np.stack([W(rgb[...,c]*k,sg) for c in range(3)],-1)/np.maximum(g,1e-5); left=left-t
        low+=left*rgb[ok].mean(0); t=G(k,1.5)[...,None]*k[...,None]
        if weave is None: tex=np.ones((h,w))
        else: a,b,c,e=weave; p=lum(soft[b:b+e,a:a+c]); p=p/G(p,8); p=np.concatenate([p,p[:,::-1]],1); p=np.concatenate([p,p[::-1]],0); tex=np.tile(p,(h//p.shape[0]+1,w//p.shape[1]+1))[:h,:w]
        rgb=rgb*t+low*tex[...,None]*(1-t)
    return even(rgb,np.ones((h,w),bool),*ev) if ev else rgb
def put(n,a): x,y,w,h=BOX[n]; SH[y:y+h,x:x+w]=a
def strip(L,R,w,h,im=soft): # a crooked limb pulled straight: L and R are its two outlines, top to bottom
    t=np.linspace(0,1,h); f=lambda Q,k:np.interp(t,np.linspace(0,1,len(Q)),[q[k] for q in Q])
    return lambda col:grab(f(L,0)[:,None]+(f(R,0)-f(L,0))[:,None]*col,f(L,1)[:,None]+(f(R,1)-f(L,1))[:,None]*col,im)
def turned(n,front,back,ev,m=.09,flip=False): x,y,w,h=BOX[n]; u=(np.arange(w)+.5)/w; s=np.sin(2*np.pi*u); a=strip(*front,w,h)(np.broadcast_to(.5+(.5-m)*s,(h,w))); b=strip(*back,w,h)(np.broadcast_to(.5-(.5-m)*s,(h,w))); k=np.clip(.5-np.cos(2*np.pi*u)*4,0,1)[None,:,None]; o=even(a*k+b*(1-k),np.ones((h,w),bool),*ev); put(n,o[::-1] if flip else o)
def swatch(n,x0,y0,x1,y1,ev=(20,.8),im=soft): x,y,w,h=BOX[n]; X,Y=np.meshgrid(np.linspace(x0,x1,w),np.linspace(y0,y1,h)); put(n,even(grab(X,Y,im),np.ones((h,w),bool),*ev))
NAVY=(1770,1080,56,150); LIN=(388,985,64,190) # x, y, w, h of a plain bit of the dress and of the apron
def cloth(n,wh=None,seed=1): # a small part cut from plain linen: its weave, its colour, a little of its grime
    x,y,w,h=wh or BOX[n]; a,b,c,e=LIN; p=soft[b:b+e,a:a+c]; p=p/np.stack([G(p[...,i],5) for i in range(3)],-1)*p.reshape(-1,3).mean(0); p=np.concatenate([p,p[:,::-1]],1); p=np.concatenate([p,p[::-1]],0); rng=np.random.default_rng(seed); g=G(rng.normal(size=(h,w)),(h/9+3,w/9+3)); g=g/g.std(); return np.tile(p,(h//p.shape[0]+1,w//p.shape[1]+1,1))[:h,:w]*(1+np.clip(g,-2,2)*.05)[...,None]*np.array([1,1,1])
put('bell',lay('bell',navy,ev=(90,.5),weave=NAVY)); put('apL',lay('apL',pale,pw=2,ev=(60,.35),views=[0],weave=LIN)); put('apR',lay('apR',pale,pw=2,ev=(60,.35),views=[0],weave=LIN))
put('bodice',lay('bodice',navy,ev=(50,.5),er=2,weave=NAVY)); put('puff',lay('puff',navy,ev=(40,.4),er=2,weave=NAVY)); put('collar',cloth('collar')); put('belt',cloth('belt',None,2))
for n in('bibL','bibR'): put(n,cloth(n,None,3))
put('hair',lay('hair',dark,er=2,ev=(40,.6))); put('bun',lay('bun',dark,er=1,ev=(30,.5)))
up=([(1003,655),(1003,738)],[(1037,655),(1035,738)]); lo=([(1003,772),(1008,800),(1015,850),(1025,903)],[(1035,772),(1041,800),(1045,850),(1053,903)]); turned('upper',up,up,(30,.7),.14); turned('lower',lo,lo,(30,.7),.14); turned('cuff',([(997,617),(996,650)],[(1051,617),(1053,650)]),([(997,617),(996,650)],[(1051,617),(1053,650)]),(20,.7))
swatch('hand',1031,938,1062,974); put('linen',cloth('linen',None,5)); F=FACE.shape[1]/1500; swatch('china',900*F,1380*F,1100*F,1580*F,(30,.8),FACE)
x,y,w,h=BOX['roll']; put('roll',even(strip([(25*F,700*F),(14*F,850*F),(45*F,1100*F),(120*F,1280*F)],[(215*F,640*F),(130*F,850*F),(135*F,1100*F),(205*F,1290*F)],w,h,FACE)(np.broadcast_to(np.linspace(.03,.97,w),(h,w))),np.ones((h,w),bool),30,.5))
box=lambda n:(slice(BOX[n][1],BOX[n][1]+BOX[n][3]),slice(BOX[n][0],BOX[n][0]+BOX[n][2]))
for n,k in dict(bell=.6,apL=.5,apR=.5,bodice=.6,puff=.5,cuff=.5,collar=.4,belt=.5,bibL=.3,bibR=.3,hair=.4,bun=.4,upper=.4,lower=.4,hand=.4,linen=.5,china=.2).items(): q=SH[box(n)]; L=lum(q)+.02; SH[box(n)]=np.clip(q*((L/G(L,9))**k)[...,None],0,1) # the game's light is hard and flattens
for a,b in(('apL','apR'),): m=(SH[box(a)].mean((0,1))+SH[box(b)].mean((0,1)))/2; SH[box(a)]*=m/SH[box(a)].mean((0,1)); SH[box(b)]*=m/SH[box(b)].mean((0,1))
for n in('hair','bun'): q=SH[box(n)]; SH[box(n)]=np.clip(lum(q)[...,None]*np.array([.80,1.0,1.38])*(lum(SH[box('roll')]).mean()/lum(q).mean()),0,1) # all one head of hair
SH[box('china')]*=1.12
def sew(n,lines,ink=(.33,.30,.33)): # running stitches along a hem, with the pull of the thread beside them
    x,y,w,h=BOX[n]; im=Image.new('L',(w*4,h*4)); sh=Image.new('L',(w*4,h*4)); d=ImageDraw.Draw(im); e=ImageDraw.Draw(sh)
    for (u0,v0),(u1,v1) in lines:
        L_=np.hypot((u1-u0)*w,(v1-v0)*h); m=int(L_/7); e.line([(u0*w*4,v0*h*4),(u1*w*4,v1*h*4)],fill=255,width=22)
        for i in range(m): a,b=(i+.15)/m,(i+.72)/m; d.line([((u0+(u1-u0)*a)*w*4,(v0+(v1-v0)*a)*h*4),((u0+(u1-u0)*b)*w*4,(v0+(v1-v0)*b)*h*4)],fill=255,width=6)
    k=np.asarray(im.resize((w,h),Image.BOX))[...,None]/255.; q=G(np.asarray(sh.resize((w,h),Image.BOX))/255.,1.5)[...,None]; SH[box(n)]=SH[box(n)]*(1-.16*q)*(1-k*.8)+np.array(ink)*k*.8
for n in('apL','apR'): x,y,w,h=BOX[n]; uu=np.linspace(0,1,w); SH[box(n)]*=(1+.07*np.sin(uu*19+(n=='apR'))+.05*np.sin(uu*41+1))[None,:,None]*np.linspace(1.05,.9,h)[:,None,None]; sew(n,[((.045,.02),(.045,.965)),((.955,.02),(.955,.965)),((.045,.965),(.955,.965))])
for n in('bibL','bibR'): sew(n,[((.1,.03),(.1,.97)),((.9,.03),(.9,.97)),((.1,.95),(.9,.95))])
sew('collar',[((.01,.90),(.99,.90))])
def save(a,p,**k): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p,method=6,**k)
save(SH,'public/models/nettle-sheet.webp',quality=84); L=lum(SH); hgt=(G(L,.7)-G(L,5))*1.1+(G(L,2.5)-G(L,18))*.8; gy,gx=np.gradient(hgt); nn=np.stack([-gx*7,-gy*7,np.ones_like(L)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); Image.fromarray(((nn*.5+.5)*255+.5).astype(np.uint8)).resize((512,512),Image.BOX).save('public/models/nettle-folds.webp',quality=84,method=6)
# ---- the face. Metres to the straight-on picture: 0.375 wide, 0.5 high, her right (+x) on the left
fh,fw=FACE.shape[:2]; fs=fh/.5; at=lambda x,y,im=FACE:grab(fw/2-x*fs,fh/2-y*fs,im); O=CODE.copy(); fbg=np.median(FACE[:80].reshape(-1,3),0); solid=(np.sqrt(((G(FACE,(1.5,1.5,0))-fbg)**2).sum(-1))>.10); solid[int(fh*.905):]=False; solid=binary_erosion(solid,iterations=9)
d,(iy,ix)=edt(~solid,return_indices=True); ext=FACE[iy,ix]; bl=np.stack([G(ext[...,c],14) for c in range(3)],-1); t=np.clip(d/25,0,1)[...,None]; full=np.where(solid[...,None],FACE,ext*(1-t)+bl*t).astype(np.float32)
w,h=int(512*Q),int(704*Q); X,Y=np.meshgrid(((np.arange(w)+.5)/w-.5)*.36,(.5-(np.arange(h)+.5)/h)*.5); f=at(X,Y,full); L=lum(f); f=f*((L+.05)/(G(L,60)+.05))[...,None]**-.0
for ex in(-.0625,.0625): e=np.hypot((X-ex)/.049,(Y-.012)/.045); k=np.clip((1.0-e)/.12,0,1)[...,None]; f=f*(1-k)+np.array([.17,.11,.13])*k # behind the glass eye the socket is only dark
O[:h,:w]=f
EYE=[(500,945),(1000,945)]; S15=fw/1500
def eye(cx,cy,r,which,ir=None,tint=None,soft_=.35):
    r*=Q; cx*=Q; cy*=Q; R=int(min(r*1.06,cy)); yy,xx=np.mgrid[-R:R+1,-R:R+1]/r; rad=np.hypot(xx,yy); th=rad*(np.pi/2)/.93; k=1. if ir is None else None
    ang=np.arctan2(yy,xx)
    if ir: src=np.where(rad<ir,rad/ir*.275,.275+(rad-ir)/(1-ir)*.62) # a bigger iris, the same white
    else: src=rad
    src=np.minimum(src,.60); t=src*(np.pi/2)/.93; ex,ey=EYE[which]; m=.0455*np.sin(t)*fs; a=grab(ex*S15+np.cos(ang)*m,ey*S15+np.sin(ang)*m*np.where(np.sin(ang)<0,.80,.86)+0*m,np.stack([G(FACE[...,c],.5) for c in range(3)],-1)); edge=np.clip((rad-.62)/.38,0,1)[...,None]
    a=a+0*edge
    c=CODE[int(cy)-R:int(cy)+R+1,int(cx)-R:int(cx)+R+1]*np.array([.93,.86,.72]); wh=np.clip((rad-(.315 if ir is None else .47))/.07,0,1)[...,None]; a=a*(1-wh)+c*wh # the white beyond what the lids show
    if tint is not None: w_=np.clip((((ir or .275)*1.02)-rad)/.02,0,1)[...,None]*np.clip((lum(a)-.10)/.12,0,1)[...,None]; g=lum(a)[...,None]; a=a*(1-w_)+np.clip(g*(np.array(tint)*.75+.25)*1.55,0,1)*w_
    y0,x0=int(cy)-R,int(cx)-R; O[y0:y0+2*R+1,x0:x0+2*R+1]=np.where((rad<1.05)[...,None],a,O[y0:y0+2*R+1,x0:x0+2*R+1])
eye(604,92,88,0)
for (n,(cx,cy,r)),tn in zip(dict(e0=(742,48,44),e1=(842,48,44),e2=(742,146,44),e3=(842,146,44),e4=(742,244,44)).items(),([1.25,.78,.34],[.62,1.0,.62],[.62,.86,1.25],[.85,.5,.34],[1.3,.98,.42])): eye(cx,cy,r,1,.44,tn)
for i,(cx,cy) in enumerate(((742,350),(842,350),(742,446),(842,446))): # the small eyes in the dark: a real iris in the painted almond
    keep=O.copy(); eye(cx,cy,44,i%2,.36,[[.72,.95,1.12],[1.2,.8,.42],[.7,1.05,.72],[1.05,1.0,.9]][i]); r=44*Q; yy,xx=np.mgrid[0:FH,0:FW]; rad=np.hypot(xx-cx*Q,yy-cy*Q)/r; k=np.clip((.40-rad)/.03,0,1)[...,None]*(lum(CODE)>.0)[...,None]; alm=(np.abs(CODE-np.array([.294,.227,.282])).sum(-1)>.12)&(np.abs(CODE-np.array([.043,.043,.078])).sum(-1)>.12); alm=G(alm.astype(np.float32),1)[...,None]; O=np.where(rad[...,None]<1.05,keep*(1-k*alm)+O*k*alm*.9,O)
# lids: the same worn glaze, over the code's own shading; the linen of the cap from the pictures
lx,ly,lr=[int(v*Q) for v in(566,440,50)]; s=(slice(ly-lr,ly+lr),slice(lx-lr,lx+lr)); g=grab(*np.meshgrid(np.linspace(900*F,1100*F,2*lr),np.linspace(1380*F,1580*F,2*lr)),FACE); g=g/G(g,(25,25,0)); O[s]=np.clip(O[s]*np.array([.98,.84,.84])*g**1.5,0,1)
x,y,w,h=[int(v*Q) for v in CLOTH]; wing=cloth('wing',(x,y,w,h),4)*1.04; c=O[y:y+h,x:x+w]; det=G(lum(c),1.6)/np.maximum(G(lum(c),10),.05); O[y:y+h,x:x+w]=np.clip(wing*(det**1.0)[...,None],0,1)
save(O[::-1],'public/models/nettle-face.webp',quality=86)
if len(sys.argv)>5: save(O,sys.argv[5]+'-face.png'); save(SH,sys.argv[5]+'-sheet.png')
