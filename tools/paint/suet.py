# Lays Mr Suet's four painted views back onto his own body and unrolls them into one 1024 sheet: public/models/suet-sheet.webp and suet-folds.webp.
#   node tools/paint/pose.mjs suet idle pose.json && python3 tools/paint/suet.py pose.json <the four views in one picture>
# The places on the sheet are in src/render/characters/suet_sheet.json. The picture itself is not in the repository.
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as G, map_coordinates as mc, binary_erosion, distance_transform_edt as edt, uniform_filter
BOX=json.load(open('src/render/characters/suet_sheet.json')); pose=json.load(open(sys.argv[1])); PIC=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)/255
# how each view of the picture sits on the straight-on view of the body: x scale, middle, height of y=540, y scale (found by sliding one over the other)
FIT=[[1.195,398.577,692.298,1.378],[1.248,1003.069,686.059,1.324],[1.230,1728.503,692.073,1.358],[1.273,2457.622,690.647,1.359]]
HH=3.6; CY=1.45; PPM=1080/(HH*1.04); DIR=np.array([[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]],float); RIGHT=np.array([[-1,0,0],[0,0,-1],[1,0,0],[0,0,1]],float)
names=list(BOX)
def chartof(u,v):
    for i,n in enumerate(names):
        x,y,w,h=BOX[n]
        if x<=u*1024<=x+w and y<=v*1024<=y+h: return i+1
    return 0
def tris(P2,attr,W,H,done): # P2: n,3,2 in pixels
    for k in range(len(P2)):
        (x0,y0),(x1,y1),(x2,y2)=P2[k]; a=int(max(0,np.floor(min(x0,x1,x2)))); b=int(min(W-1,np.ceil(max(x0,x1,x2)))); c=int(max(0,np.floor(min(y0,y1,y2)))); d=int(min(H-1,np.ceil(max(y0,y1,y2))))
        D=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if a>b or c>d or abs(D)<1e-9: continue
        X,Y=np.meshgrid(np.arange(a,b+1)+.5,np.arange(c,d+1)+.5); w1=((X-x0)*(y2-y0)-(x2-x0)*(Y-y0))/D; w2=((x1-x0)*(Y-y0)-(X-x0)*(y1-y0))/D; w0=1-w1-w2; e=-1e-4 if done!='uv' else -.35/max(1,abs(D)**.5)
        m=(w0>=e)&(w1>=e)&(w2>=e)
        if m.any(): yield k,a,b,c,d,m,w0,w1,w2
Z=np.full((4,1080,640),1e9); ID=np.zeros((4,1080,640),int); POS=np.zeros((1024,1024,3)); NOR=np.zeros((1024,1024,3)); CH=np.zeros((1024,1024),int)
LIMBS={'sleeve','fore','hand','wood'}
def screen(v,P): return np.stack([320+(P@RIGHT[v])*PPM,540-(P[...,1]-CY)*PPM],-1)
for m in pose['meshes']:
    P=np.array(m['pos']).reshape(-1,3); U=np.array(m['uv']).reshape(-1,2); I=np.array(m['idx']).reshape(-1,3); T=P[I]; fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); N=np.zeros_like(P)
    for j in range(3): np.add.at(N,I[:,j],fn)
    key={}; # the seam of a wrapped part has its points twice
    for i,p in enumerate(np.round(P,5)): key.setdefault(tuple(p),[]).append(i)
    for q in key.values():
        if len(q)>1: N[q]=N[q].sum(0)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; ch=np.array([chartof(*U[t].mean(0)) for t in I]) if m['paint'] else np.zeros(len(I),int)
    for v in range(4):
        S=screen(v,T); dep=-(T@DIR[v])
        for k,a,b,c,d,mk,w0,w1,w2 in tris(S,None,640,1080,''):
            if ch[k] and names[ch[k]-1] in LIMBS: continue
            z=w0*dep[k,0]+w1*dep[k,1]+w2*dep[k,2]; zz=Z[v,c:d+1,a:b+1]; f=mk&(z<zz); zz[f]=z[f]; ID[v,c:d+1,a:b+1][f]=ch[k] if ch[k] else -1
    if m['paint']:
        for k,a,b,c,d,mk,w0,w1,w2 in tris(U[I]*1024,None,1024,1024,'uv'):
            s=(slice(c,d+1),slice(a,b+1)); CH[s][mk]=ch[k]; 
            for A,B in((POS,T[k]),(NOR,N[I[k]])): A[s][mk]=(w0[...,None]*B[0]+w1[...,None]*B[1]+w2[...,None]*B[2])[mk]
print('body laid out',(CH>0).mean())
lum=lambda a:a@np.array([.299,.587,.114],np.float32); soft=np.stack([G(PIC[...,c],.7) for c in range(3)],-1); bg=np.median(PIC[:40].reshape(-1,3),0); far=np.sqrt(((PIC-bg)**2).sum(-1))>.09; far=binary_erosion(far,iterations=6)
# his arms hang in the picture and not in the game's pose: they hide nothing here, and where the picture has an arm in front of him it is cut out of the picture
arms=Image.new('L',(PIC.shape[1],PIC.shape[0]))
for q in([(975,440),(1030,440),(1050,530),(1075,590),(1064,640),(1044,680),(1015,720),(1060,730),(1082,780),(1075,850),(1068,900),(1112,985),(1105,1075),(1010,1075),(990,930),(985,880),(920,800),(914,740),(930,700),(912,660),(940,630),(945,570),(952,520)],[(2396,500),(2420,455),(2480,455),(2488,520),(2510,580),(2510,650),(2514,690),(2494,712),(2519,770),(2510,830),(2468,880),(2448,960),(2444,1075),(2332,1075),(2326,960),(2372,890),(2356,820),(2361,750),(2388,700),(2392,650),(2382,580)]): ImageDraw.Draw(arms).polygon(q,fill=255)
body=far; far=far&(np.asarray(arms)<128)
grab=lambda x,y:np.stack([mc(soft[...,c],[y,x],order=1,mode='nearest') for c in range(3)],-1)
SH=np.zeros((1024,1024,3),np.float32); OK=np.zeros((1024,1024),bool)
def even(rgb,ok,s,k): # the studio's big soft light out, the folds stay
    w=ok+1e-4; L=G(lum(rgb)*w,s)/G(w.astype(np.float32),s); return np.clip(rgb*(((L*w).sum()/w.sum()/np.maximum(L,.02))**k)[...,None],0,1)
def lay(n,pw=5,ev=(60,.6),er=4,views=range(4)):
    x,y,w,h=BOX[n]; s=(slice(y,y+h),slice(x,x+w)); i=names.index(n)+1; on=CH[s]==i; P=POS[s]; Nn=NOR[s]/(np.linalg.norm(NOR[s],axis=-1,keepdims=True)+1e-9); C=np.zeros((h,w,3)); Wt=np.zeros((h,w))
    for v in views:
        S=screen(v,P); px=np.clip(S[...,0].astype(int),0,639); py=np.clip(S[...,1].astype(int),0,1079); see=binary_erosion(ID[v]==i,iterations=er); vis=see[py,px]&(np.abs(-(P@DIR[v])-Z[v][py,px])<.05)&on
        sx,ox,oy,sy=FIT[v]; X=(S[...,0]-320)*sx+ox; Y=(S[...,1]-540)*sy+oy; vis&=far[np.clip(Y.astype(int),0,PIC.shape[0]-1),np.clip(X.astype(int),0,PIC.shape[1]-1)]
        q=np.clip(np.abs(Nn@DIR[v]),0,1)**pw*vis; q=np.where(q>.004,q,0); q=q*np.clip(G(vis.astype(np.float32),2)*2-1,.02,1); C+=grab(X,Y)*q[...,None]; Wt+=q
    ok=Wt>1e-4; rgb=np.where(ok[...,None],C/np.maximum(Wt,1e-6)[...,None],0); print(n,'seen %.2f'%(ok&on).mean(),'of %.2f'%on.mean()); fill(n,rgb,ok,ev)
WEAVE={'sack':(90,46)}
def fill(n,rgb,ok,ev=None,wrap=False): # what no view shows: the nearest cloth that one does, mirrored back from the edge, then softened into its surroundings
    x,y,w,h=BOX[n]
    if n in WEAVE and not ok.all(): # a big gap, under his arm: the cloth's own weave from a plain spot, in the colours that lie round the gap
        d,(iy,ix)=edt(~ok,return_indices=True); rgb=np.where((d<4)[...,None],rgb[iy,ix],rgb); ok=ok|(d<4); W=lambda a,sg:G(a,sg,mode=('nearest','wrap')); k=binary_erosion(ok,iterations=3,border_value=1).astype(np.float32); low=np.zeros_like(rgb); left=np.ones((h,w,1))
        for sg in(5,12,30,80): g=W(k,sg)[...,None]; t=np.clip(g*3,0,1)*left; low+=t*np.stack([W(rgb[...,c]*k,sg) for c in range(3)],-1)/np.maximum(g,1e-5); left=left-t
        L=lum(rgb); q=L/np.maximum(W(L,10),.02); m=rgb[k>0].mean(0); odd=np.abs(q-1)*3+np.abs(rgb-m).sum(-1); a,b=WEAVE[n]; sc=uniform_filter(np.where(k>0,odd,9),(b,a),mode='constant',cval=9); y0,x0=np.unravel_index(sc.argmin(),sc.shape); y0-=b//2; x0-=a//2; print('  weave from',x0,y0,round(sc.min(),2))
        q=q[y0:y0+b,x0:x0+a]; q=np.concatenate([q,q[:,::-1]],1); q=np.concatenate([q,q[::-1]],0); q=np.tile(q,(h//q.shape[0]+1,w//q.shape[1]+1))[:h,:w]; t=G(k,2)[...,None]*k[...,None]; rgb=rgb*t+low*q[...,None]*(1-t); ok=np.ones_like(ok)
    if not ok.all():
        d,(iy,ix)=edt(~ok,return_indices=True); yy,xx=np.mgrid[0:h,0:w]; my=np.clip(2*iy-yy,0,h-1); mx=np.clip(2*ix-xx,0,w-1); good=ok[my,mx]; near=rgb[iy,ix]; mir=np.where(good[...,None],rgb[my,mx],near); blur=np.stack([G(near[...,c],6) for c in range(3)],-1); t=np.clip(d/30,0,.35)[...,None]; rgb=np.where(ok[...,None],rgb,mir*(1-t)+blur*t)
    if ev: rgb=even(rgb,ok,*ev)
    SH[y:y+h,x:x+w]=rgb; OK[y:y+h,x:x+w]=True
def strip(L,R,w,h): # a crooked limb pulled straight: L and R are its two outlines, top to bottom
    t=np.linspace(0,1,h); f=lambda Q,k:np.interp(t,np.linspace(0,1,len(Q)),[q[k] for q in Q]); 
    def at(col): X=f(L,0)[:,None]+(f(R,0)-f(L,0))[:,None]*col; Y=f(L,1)[:,None]+(f(R,1)-f(L,1))[:,None]*col; return grab(X,Y),mc(body.astype(np.float32),[Y,X],order=1)>.9
    return at
def turned(n,front,back,ev,m=.05): # round a limb: the front half from the front view, the back half from the back view
    x,y,w,h=BOX[n]; u=(np.arange(w)+.5)/w; s=np.sin(2*np.pi*u); a,oa=strip(*front,w,h)(np.broadcast_to(.5+(.5-m)*s,(h,w))); b,ob=strip(*back,w,h)(np.broadcast_to(.5-(.5-m)*s,(h,w))); k=np.clip(.5-np.cos(2*np.pi*u)*6,0,1)[None,:,None]; fill(n,a*k+b*(1-k),(oa|(k[...,0]<.01))&(ob|(k[...,0]>.99)),ev)
def swatch(n,L,R,ev=(20,.8),turn=False,mir=False):
    x,y,w,h=BOX[n]; a,_=strip(L,R,*((h,w) if turn else (w,h)))(np.broadcast_to((np.arange(h if turn else w)+.5)/(h if turn else w),(w,h) if turn else (h,w))); a=a.transpose(1,0,2) if turn else a; fill(n,a,np.ones((h,w),bool),ev)
lay('sack',ev=(70,.75)); lay('apron',ev=(80,.5),er=3); lay('pot',ev=(60,.35),er=3); lay('flue',ev=(30,.6),er=2); lay('cap',er=1); lay('band',er=1,ev=None); lay('plate',er=1,ev=None); lay('ear',er=1); lay('breech',er=2)
turned('sleeve',([(160,535),(128,590),(114,645)],[(226,540),(220,610),(172,688)]),([(1928,535),(1926,620),(1950,688)],[(1960,535),(1990,590),(2013,645)]),(40,.6))
turned('fore',([(72,724),(38,765),(32,810),(50,845),(55,862),(55,890)],[(135,720),(158,750),(158,800),(140,845),(118,865),(112,893)]),([(2003,745),(1980,757),(1978,800),(1990,860),(2012,885),(2022,903)],[(2058,743),(2088,762),(2098,820),(2080,860),(2078,882),(2070,903)]),(50,.55))
sk=([(276,1117),(275,1150),(283,1200),(291,1232),(291,1246)],[(314,1117),(319,1150),(317,1200),(317,1232),(317,1246)]); turned('sock',sk,(sk[1],sk[0]),(30,.6),.1)
swatch('hand',[(1018,906),(1003,930),(1004,988)],[(1048,906),(1083,930),(1080,988)],(40,.5)); swatch('wood',[(1008,925),(1008,975)],[(1072,925),(1072,975)]); swatch('copper',[(1632,280),(1632,390)],[(1790,280),(1790,390)],(16,.9)); swatch('iron',[(596,300),(594,385)],[(626,300),(622,385)],(12,.9)); swatch('linen',[(150,600),(135,650)],[(205,600),(190,650)])
swatch('leather',[(330,944),(430,962),(530,946)],[(330,958),(430,975),(530,961)],(14,.8),True)
x,y,w,h=BOX['boot']; im=Image.new('L',(PIC.shape[1],PIC.shape[0])); ImageDraw.Draw(im).polygon([(980,1251),(1000,1258),(1045,1264),(1052,1277),(1080,1311),(1110,1323),(1138,1323),(1149,1335),(1149,1345),(1120,1355),(1080,1361),(1040,1351),(1022,1350),(1020,1356),(973,1351),(971,1310),(983,1290)],fill=255); m=np.asarray(im)/255.
X,Y=np.meshgrid(972+(np.arange(w)+.5)/w*180,1248+(np.arange(h)+.5)/h*112); fill('boot',grab(X,Y),mc(m,[Y,X],order=1)>.95,(40,.5))
box=lambda n:(slice(BOX[n][1],BOX[n][1]+BOX[n][3]),slice(BOX[n][0],BOX[n][0]+BOX[n][2])); SH[box('wood')]*=SH[box('hand')].reshape(-1,3).mean(0)/SH[box('wood')].reshape(-1,3).mean(0) # fingers from the same tree as the palm
for n,k in dict(sack=.55,sleeve=.55,fore=.55,apron=.5,pot=.35,sock=.4,boot=.4,flue=.5,hand=.6,wood=.6,ear=.4,leather=.5).items(): q=SH[box(n)]; L=lum(q)+.02; SH[box(n)]=np.clip(q*((L/G(L,9))**k)[...,None],0,1) # the game's light is hard and flattens: folds and scratches a little stronger than they were painted
Image.fromarray((np.clip(SH,0,1)*255+.5).astype(np.uint8)).save('public/models/suet-sheet.webp',quality=84,method=6)
L=lum(SH); hgt=(G(L,.7)-G(L,5))*1.1+(G(L,2.5)-G(L,18))*.9; gy,gx=np.gradient(hgt); n=np.stack([-gx*7,-gy*7,np.ones_like(L)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); Image.fromarray(((n*.5+.5)*255+.5).astype(np.uint8)).resize((512,512),Image.BOX).save('public/models/suet-folds.webp',quality=84,method=6)
if len(sys.argv)>3: # a look at what each view sees
    rng=np.random.default_rng(3); pal=np.concatenate([[[60,60,60]],[[200,200,200]],rng.integers(60,255,(40,3))]); im=np.concatenate([pal[ID[v]+1] for v in range(4)],1).astype(np.uint8); Image.fromarray(im).save(sys.argv[3])
