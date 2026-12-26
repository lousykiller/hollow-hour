# Wren, from her four pictures: the head is made like the others (body, top, parts, paint have run); hood, coat, jeans, one welly, one sneaker, fringe and plaits are
# measured off the pictures row by row, painted by looking at them from four sides, and written as the same kind of file. wren.py wren
from cast import *; from ex import *
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gauss, binary_erosion, map_coordinates
import pickle, time, sys; t0=time.time(); d_=pickle.load(open(W+KID+'.pkl','rb')); globals().update({k:v for k,v in d_.items() if k!='parts'}); parts=pickle.load(open(W+KID+'parts.pkl','rb')); fr=pickle.load(open(W+KID+'fr.pkl','rb')); prof=pickle.load(open(W+KID+'prof.pkl','rb'))
PIC=os.environ.get('KIDS_PICS','/tmp/w/pics')+'/wren/'; rng=np.random.default_rng(5); S=1024; BONES=list(BONES)+[b+s for b in('pa','pb','pc') for s in 'LR']; ix={b:i for i,b in enumerate(BONES)}; NB=len(BONES) # pa pb pc: the three joints of each plait, moved by kids/plaits.js
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
# ---- picture space: X to her left from the middle, Y from front to back, V down. All in pixels of the 1536 pictures
CX,CY=771,757; q=LK['q']; px=lambda p:np.stack([(p[...,0]-q[2])/q[0]-CX,(p[...,1]+prof['sh'])/q[0]-CY,(-p[...,2]-q[3])/q[0]],-1)
HK,BZ,BX=.000800,.00119,.00098; V0,VS,NK=1447,436,.012; EYE=.10 # she is thirteen: the picture's head on a longer neck and longer legs, its eyes a tenth smaller. a head like her friends', and the body of a girl of thirteen under it, not a doll's
def world(p,head=None): # picture space to metres (blender axes: she looks to -Y, up is Z)
    X,Y,V=p[...,0],p[...,1],p[...,2]; zs=(V0-VS)*BZ; h=np.stack([X*HK,Y*HK,zs+NK+(VS-V)*HK],-1); fy=1-.12*ss(1290,1340,V); b=np.stack([X*BX,Y*BX*fy,(V0-V)*BZ],-1); k=(1-ss(395,VS+12,V) if head is None else np.full(X.shape,float(head)))[...,None]; return h*k+b*(1-k)
rowf=lambda R:(lambda a:lambda v:[np.interp(v,a[:,0],a[:,i]) for i in range(1,a.shape[1])])(np.array(R,float))
CL=[] # cloth: dict(name,P (nv,nu,3), W, tile size, surf)
def grid(name,P,Wt,dens=1.,surf=(0,.42,0,0),flip=False,lod=(2,4),sheet=None): (CL if sheet is None else sheet).append(dict(name=name,P=np.array(P,float),W=Wt,dens=dens,surf=surf,flip=flip,lod=lod))
def sup(xl,xr,yf,yb,n,th,shear=0): c,s=np.cos(th),np.sin(th); f=lambda a:np.sign(a)*np.abs(a)**(2/n); y=f(-c); return (xl+xr)/2-CX+(xr-xl)/2*f(s)-shear*y,(yf+yb)/2-CY+(yb-yf)/2*y # th 0 = the front, going to her left
def one(b,n): w=np.zeros((n,NB)); w[:,ix[b]]=1; return w
def mixw(*bk): w=np.zeros((len(bk[0][1]),NB)); [w.__setitem__((slice(None),ix[b]),w[:,ix[b]]+k) for b,k in bk]; return w/np.maximum(w.sum(1,keepdims=True),1e-9)
fold=lambda th,v,s,a:a*(np.sin(th*3+v*.021+s)*np.sin(v*.037+s*2+th)+.6*np.sin(th*7-v*.05+s*3)*np.sin(v*.09+s))
# ---- the coat
BODY=rowf([(436,716,824,704,810),(446,694,848,702,816),(458,664,878,692,822),(472,648,894,683,828),(490,641,902,675,834),(515,647,896,665,838),(540,655,886,657,842),(580,660,878,651,845),(620,658,880,646,848),(665,651,888,641,852),(700,645,894,640,855),(740,637,900,636,863),(790,625,909,630,873),(840,616,917,626,878),(890,607,926,619,881),(940,600,932,612,884),(990,592,940,606,889),(1016,590,942,602,892)])
nu=48; th=np.linspace(-np.pi,np.pi,nu+1); vs=np.r_[436,442,449,458,470,484,500,520,np.linspace(545,1016,17)]; P=[]
for v in vs: a=BODY(v); x,y=sup(*a,2.35,th); k=ss(560,900,v); o=fold(th,v,1.,2.2*k); r=np.hypot(x,y-0)+1e-6; x,y=x+x/r*o,y+y/r*o; dip=ss(980,1016,v)*np.clip(np.cos(th),0,1)*8-ss(470,436,v)*np.clip(np.cos(th),-1,1)*-6; P.append(np.c_[x,y,v+dip+0*x])
def body_w(P):
    v=P[...,2].ravel(); X=P[...,0].ravel()*BX; Y=P[...,1].ravel()*BX; ch=1-ss(700,800,v); sp=(1-ss(830,900,v))*(1-ch); hp=1-ch-sp; k=ss(900,1000,v)*1.; f=(.72+.18*np.clip(-Y/.08,-1,1))*k; m=np.clip(.5+X/.13,0,1); nk=(1-ss(436,470,v))*.5; return mixw(('neck',ch*nk),('chest',ch*(1-nk)),('spine',sp),('hips',hp*(1-f)),('thL',hp*f*m),('thR',hp*f*(1-m)))
P=np.array(P); grid('coat',P,body_w(P),1.0)
hemr=P[-1]; P=np.stack([hemr,hemr*[.985,.985,1]+[0,0,2.5],hemr*[.965,.965,1]+[0,0,-1],hemr*[.95,.95,1]+[0,0,-26]]); grid('coatin',P,body_w(P),.45,lod=(2,4)) # a hem with a thickness
# sleeves
SL=rowf([(462,652,706,722,794),(474,630,704,712,806),(490,612,696,710,815),(515,599,680,707,818),(540,591,668,706,818),(565,584,662,708,817),(590,577,659,711,816),(615,570,657,712,816),(640,563,655,712,816),(665,555,652,711,814),(690,552,646,709,811),(715,545,639,706,808),(740,540,633,703,804),(765,535,629,699,799),(796,529,622,695,794),(799,521,625,690,797),(804,519,622,688,797),(822,517,618,687,796),(846,516,611,686,795)])
ns=24; th=np.linspace(-np.pi,np.pi,ns+1)
def arm_w(P,sd): v=P[...,2].ravel(); e=ss(640,705,v); c=(1-ss(470,540,v))*.75*ss(-150,-95,-np.abs(P[...,0]).ravel()); s_='L' if sd>0 else 'R'; return mixw(('chest',c*(1-e)),('sh'+s_,(1-c)*(1-e)),('el'+s_,e))
for sd in(1,-1):
    P=[]
    for i,v in enumerate(np.r_[462,467,474,482,491,503,515,530,np.linspace(550,785,15),796,798.5,803,813,824,836,846]): 
        a=SL(v); x,y=sup(*a,2.15,th); x,y=x-0,y; tl=ss(700,800,v)*.17*(x-(a[0]+a[1])/2+CX)+ss(700,800,v)*.10*y; cr=np.exp(-((v-672)/26)**2)*np.clip(np.cos(th),0,1)*4*np.sin(v*.22); o=fold(th,v,2.,1.6*ss(520,600,v)*(1-ss(770,795,v))); xc=(a[0]+a[1])/2-CX; r=np.hypot(x-xc,y)+1e-6; P.append(np.c_[(x+(x-xc)/r*(o-cr)),y+y/r*(o-cr),v+tl])
    P=np.array(P); c=P[0].mean(0); P=np.concatenate([(c+(P[0]-c)*[.35,.35,1]+[0,0,7])[None],P]); P[...,0]*=-sd; P=P[:,::-1] if sd>0 else P; grid('sleeve'+'LR'[sd<0],P,arm_w(P,sd),.92)
    c=P[-1].mean(0); P=np.stack([P[-1],c+(P[-1]-c)*[.95,.95,1]+[0,0,2],c+(P[-1]-c)*[.90,.90,1]+[0,0,-1],c+(P[-1]-c)*[.80,.80,1]+[0,0,-34]]); grid('cuffin'+'LR'[sd<0],P,arm_w(P,sd),.4)
# ---- the hood: open in front, the edge rolled, the lining going back into the dark
HR=rowf([(44,0,692,742),(46,20,688,770),(50,37,681,800),(57,57,674,824),(65,71,669,843),(77,89,673,866),(90,104,681,885),(115,124,690,909),(140,139,696,925),(165,151.5,700,935),(190,158.5,703,941),(215,164,706,944),(240,168,709,943),(265,168.5,712,940),(290,166,715,932),(315,160.5,718,922),(340,152,719,910),(365,139,718,892),(390,121,714,864),(415,101,708,832),(430,93,705,815),(440,92,703,812)])
XF=rowf([(340,1),(365,.985),(385,.90),(405,.70),(425,.48),(440,.36)]); nh=44; f_=np.linspace(-1,1,nh+1); f_=np.sign(f_)*(1-(1-np.abs(f_)))*1.; P=[]; HV=np.r_[44,46,50,57,66,78,92,np.linspace(112,390,17),400,410,419,428,436,443]
def hoodrow(v,t,ins=0.): # t: 0 = the edge on her right, .5 = the back, 1 = the edge on her left
    w,yf,yb=HR(v); g=np.abs(t*2-1); a=(1-g)*np.pi/2; f=np.sin(a); x=w*np.cos(a)**(2/2.5) if 0 else w*(1-f**2.45)**(1/2.45); xf=XF(max(v,340))[0]; x=x*(xf+(1-xf)*ss(0,.42,f)); y=yf+(yb-yf)*f; return np.c_[np.sign(t*2-1)*x,y-CY,np.full(len(t),v)]
tt=np.linspace(0,1,nh+1)
def hood_w(P): v=P[...,2].ravel(); k=1-ss(385,436,v); return mixw(('head',k),('neck',(1-k)*.6),('chest',(1-k)*.4))
P=np.array([hoodrow(v,tt) for v in HV]); r=ss(120,200,P[...,2]); P=P+np.stack([0*r,0*r,0*r],-1); grid('hood',P,hood_w(P),1.05)
E=np.concatenate([P[::-1,0],P[1:,-1]]); N_=E*0; c=np.array([0,E[:,1].mean(),250]); d=E-c; d[:,1]=0; d/=np.linalg.norm(d,axis=1,keepdims=True); rim=[E,E+d*1.5+[0,-5,0],E-d*2.5+[0,-8,0],E-d*8+[0,-6,0],E-d*11+[0,2,0],E-d*12+[0,16,0],E-d*14+[0,46,0]]; P=np.array(rim); grid('rim',P,hood_w(P),1.15,lod=(1,2),flip=True) # the edge, and the lining behind it
# ---- legs
def tube(name,rows,vv,n,bones,dens,sx=1,surf=(0,.8,0,0),ncol=20,extra=None,wob=0,shear=None,cap=False):
    f=rowf(rows); th=np.linspace(-np.pi,np.pi,ncol+1); P=[]
    for v in vv: a=f(v); sh=a[4] if len(a)>4 else 0; x,y=sup(*a[:4],n,th,sh); o=fold(th,v*1.6,4.,wob); xc=(a[0]+a[1])/2-CX; yc=(a[2]+a[3])/2-CY; r=np.hypot(x-xc,y-yc)+1e-6; P.append(np.c_[x+(x-xc)/r*o,y+(y-yc)/r*o,v+0*x])
    if cap: c=P[-1].mean(0); P+=[c+(P[-1]-c)*[k,k,1]+[0,0,1.] for k in(.9,.5,.0)]
    P=np.array(P); grid(name,P,bones(P),dens,surf); return P
def legw(s): return lambda P:(lambda v:mixw(('hips',(1-ss(930,985,v))*.6),('th'+s,(1-ss(1075,1150,v))*(1-(1-ss(930,985,v))*.6)),('kn'+s,ss(1075,1150,v)*(1-ss(1350,1392,v))),('ft'+s,ss(1350,1392,v))))(P[...,2].ravel())
JR=[(890,664,766,705,812),(960,656,758,701,808),(1040,653,746,701,800),(1065,654,742,703,799),(1090,652,742,703,792),(1115,655,739,711,801),(1140,652,740,720,805),(1165,654,735,724,810),(1200,660,730,732,812),(1230,664,726,738,808)]
JL=[(890,776,878,705,812),(960,784,886,701,808),(1040,789,881,703,799),(1065,790,878,707,799),(1090,791,880,707,791),(1115,793,877,713,800),(1140,793,880,721,805),(1165,796,879,724,809),(1190,796,881,730,812),(1215,797,880,733,813),(1240,799,881,735,814),(1270,802,879,738,815),(1273,797,885,734,820),(1277,795,887,733,822),(1290,795,887,735,822),(1300,797,885,738,822),(1303,799,883,741,820)]
tube('jeanR',JR,np.r_[np.linspace(890,1230,17)],2.2,legw('R'),.8,wob=1.6); tube('jeanL',JL,np.r_[np.linspace(890,1262,17),1271,1273,1277,1290,1300,1303],2.2,legw('L'),.8,wob=1.4)
c=CL[-1]['P'][-1]; m=c.mean(0); P=np.stack([c,m+(c-m)*[.93,.93,1]+[0,0,1.5],m+(c-m)*[.86,.86,1]-[0,0,14]]); grid('turnin',P,legw('L')(P),.4)
tube('sock',[(1285,809,874,741,816),(1312,808,875,740,820),(1330,809,874,742,821),(1348,811,874,746,822),(1372,815,872,754,824)],[1285,1300,1311,1321,1331,1341,1352,1372],2.1,legw('L'),.9,wob=.8)
foot=lambda s:lambda P:one('ft'+s,P[...,0].size)
def bootw(P): v=P[...,2].ravel(); k=ss(1330,1385,v); return mixw(('knR',1-k),('ftR',k))
RB=[(1176,643,744,707,836),(1174,640,747,704,839),(1182,638,748,702,840),(1194,640,747,704,839),(1197,643,743,709,836),(1202,643,741,710,834),(1240,644,739,714,833),(1290,646,735,719,831)]
BO=[(1174,641,746,705,838),(1177,638,748,702,840),(1190,638,748,702,840),(1195,641,745,706,837),(1201,643,742,710,834),(1240,644,739,715,833),(1290,647,735,721,831),(1312,648,732,716,830),(1330,648,731,709,829),(1343,646,731,703,829),(1354,642,732,697,830),(1364,638,733,689,831),(1374,634,734,674,833),(1382,631,734,660,834),(1390,628,734,643,835),(1397,625,734,630,836),(1404,622,734,621,836),(1412,619,734,617,836),(1414,616,736,613,838),(1432,615,734,614,837),(1446,619,731,619,834)]
bs=lambda v:(12*ss(1330,1380,v)); BO=[(*r[:1],r[1]+bs(r[0]),r[2]-bs(r[0]),r[3],r[4],bs(r[0])) for r in BO]; tube('boot',BO,np.r_[1174,1177,1190,1195,1201,1225,1250,1275,1295,1312,1322,1332,1342,1354,1364,1371,1378,1385,1392,1398,1405,1411,1414,1432,1446],2.5,bootw,1.,surf=(0,.34,0,0),ncol=26,cap=True)
c=CL[-1]['P'][0]; m=c.mean(0); P=np.stack([c,m+(c-m)*[.95,.95,1]-[0,0,1.5],m+(c-m)*[.89,.90,1]+[0,0,1.5],m+(c-m)*[.86,.87,1]+[0,0,40]]); grid('bootin',P,bootw(P),.4,flip=False)
SH=[(1331,828,866,731,752),(1337,820,871,718,770),(1345,814,875,708,800),(1353,810,878,699,824),(1362,806,883,688,829),(1372,804,888,672,831),(1382,803,893,652,832),(1392,802,898,632,833),(1400,802,903,612,833),(1407,802,908,602,834),(1411,801,910,598,835),(1421,801,912,595,836),(1436,803,912,597,835),(1447,808,908,606,831)]
sh_=lambda v:(-11*ss(1345,1390,v)); SH=[(r[0],r[1]-sh_(r[0]),r[2]+sh_(r[0]),r[3],r[4],sh_(r[0])) for r in SH]; tube('shoe',SH,np.r_[1331,1337,1345,1353,1361,1368,1376,1384,1392,1399,1405,1410,1414,1421,1429,1437,1447],2.35,foot('L'),1.1,surf=(0,.6,0,0),ncol=26,cap=True)
CL[-1]['P'][0]=CL[-1]['P'][0].mean(0)*[1,1,1]+(CL[-1]['P'][0]-CL[-1]['P'][0].mean(0))*.6
# toggles: three wooden pegs, standing off the coat
for i,(x,v,a) in enumerate(((774,596,-.62),(774,722,.45),(774,846,-.62))):
    yf=BODY(v)[2]-CY-9; ax_=np.array([np.cos(a),0,np.sin(a)]); u_=np.array([-np.sin(a),0,np.cos(a)]); P=[]
    for t,r in((-33,3),(-33,8.5),(-29,10),(0,9.5),(29,10),(33,8.5),(33,3)): P.append([np.array([x-CX,yf,v])+ax_*t+(u_*np.cos(b)+np.array([0,1,0])*np.sin(b))*r for b in np.linspace(0,2*np.pi,9)])
    P=np.array(P); grid(f'peg{i}',P,one('chest' if i<1 else 'spine' if i<2 else 'hips',P[...,0].size),.9,(0,.5,0,0),lod=(1,2))
# ---- what the pictures show from four sides
IM={}
for v in('front','back','left','right'):
    im=np.asarray(Image.open(PIC+v+'.jpg').convert('RGB'),np.float32); bg=(im[:,150:250].mean(1)+im[:,-250:-150].mean(1))/2; m=np.abs(im-bg[:,None]).sum(-1)>46; IM[v]=(im,m,binary_erosion(m,iterations=3))
CBK=767 # the middle in the picture from behind
to={'front':lambda P:(P[...,0]+CX,P[...,2],P[...,1]),'back':lambda P:(CBK-P[...,0],P[...,2],-P[...,1]),'left':lambda P:(P[...,1]+CY,P[...,2],-P[...,0]),'right':lambda P:(1536-(P[...,1]+CY),P[...,2],P[...,0])}
look={'front':np.array([0,-1.,0]),'back':np.array([0,1.,0]),'left':np.array([1.,0,0]),'right':np.array([-1.,0,0])}
def tris(p,st=1,su=None): # triangles of a grid, over the same points when coarser
    nv,nu=p['P'].shape[:2]; su=su or st; R=sorted({*range(0,nv,st),nv-1}); C_=sorted({*range(0,nu,su),nu-1}); T=[]
    for a,b in zip(R,R[1:]):
        for c,d in zip(C_,C_[1:]): i,j,k,l=a*nu+c,a*nu+d,b*nu+c,b*nu+d; T+=[(i,k,j),(j,k,l)] if not p['flip'] else [(i,j,k),(j,l,k)]
    return np.array(T)
def norm(P,T): # welded where a tube closes
    f=P.reshape(-1,3); _,w=np.unique(f.round(3),axis=0,return_inverse=True); w=w.reshape(-1); n=np.cross(f[T[:,1]]-f[T[:,0]],f[T[:,2]]-f[T[:,0]]); A=np.zeros((w.max()+1,3)); [np.add.at(A,w[T[:,i]],n) for i in range(3)]; n=A[w]; return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
for p in CL:
    p['T']=tris(p); n=norm(p['P'],p['T']); f=p['P'].reshape(-1,3)
    if p['name'][:-1] in('coat','sleeve','jean','cuffin','peg') or p['name'] in('coat','hood','boot','shoe','sock'): # outside is away from the middle of each ring
        c=np.repeat(p['P'].mean(1),p['P'].shape[1],0); s=(n*(f-c)*[1,1,0 if 'peg' not in p['name'] else 1]).sum()
        if s<0: p['flip']=not p['flip']; p['T']=tris(p); n=-n
    elif p['name'] in('rim',): pass
    p['N']=n
# hair, below, needs to stand in the light too
Hd=[p for p in parts if p['name']=='head'][0]; hdpx=px(Hd['P']); neck_=ss(385,436,hdpx[:,2]); hdpx[:,1]-=42*neck_
# the finder gives her too narrow a jaw: out to where the cheeks end in the picture, measured row by row
def cheeks(P):
    X,Y,V=P[:,0],P[:,1],P[:,2]; m=np.interp(V,[240,280,300,320,340,360,375,387,396],[120,114,104,90,78,60,50,28,20]); d=np.interp(V,[262,285,300,320,340,360,375,387,397],[0,0,3,8,10,9,5,2,0]); w=1-ss(0,26,V-(386-(Y+101)*.557)-5); Q=P.copy(); Q[:,0]+=np.sign(X)*d*ss(.30,1.,np.abs(X)/m)*w; return Q
hdpx=cheeks(hdpx)
ec_=[px(EC*np.array([k,1,1])) for k in(1,-1)]
def eyw(P): return [1-ss(44,84,np.hypot(P[:,0]-c[0],P[:,2]-c[2])) for c in ec_]
def eyes(P): return P-sum((P-c)*(EYE*w)[:,None] for c,w in zip(ec_,eyw(P)))
Hd['morph']={k:np.array(v,float)*(1-EYE*sum(eyw(hdpx)))[:,None] for k,v in Hd['morph'].items()}; hdpx=eyes(hdpx)
import scipy.sparse as sp
E_=np.unique(np.sort(np.concatenate([Hd['T'][:,[0,1]],Hd['T'][:,[1,2]],Hd['T'][:,[2,0]]]),1),axis=0); n_=len(hdpx); A_=sp.coo_matrix((np.ones(2*len(E_)),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),shape=(n_,n_)).tocsr(); dg_=np.maximum(np.asarray(A_.sum(1)),1); relax=lambda P,w,it:[P:=P+(np.asarray(A_@P)/dg_-P)*.6*w[:,None] for _ in range(it)][-1]
w_=ss(180,194,hdpx[:,2])*(1-ss(213,221,hdpx[:,2]))*(hdpx[:,1]<0); hdpx=relax(hdpx,w_,14) # no grown-up ridge under the brows
fw_=(1-ss(208,222,hdpx[:,2]))*(hdpx[:,1]<20); Hd['morph']={k:relax(np.array(v,float),fw_,30) for k,v in Hd['morph'].items()} # and no folds in the forehead when they go up
exec(open('/tmp/w/k/wrenhair.py').read())
def zbuf(v,things):
    w=np.full((1536,1536),1e9,np.float32)
    for P,T in things:
        x,y,z=to[v](P.reshape(-1,3)); Q=np.stack([x,y],-1)
        for t in T:
            a,b,c=Q[t]; x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1; x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,1536),min(y1,1536)
            if x1<=x0 or y1<=y0: continue
            d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
            if abs(d)<1e-6: continue
            X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); f=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d; g=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d; k=(f>-.01)&(g>-.01)&(f+g<1.01); zz=z[t[0]]*(1-f-g)+z[t[1]]*f+z[t[2]]*g; s=w[y0:y1,x0:x1]; s[k]=np.minimum(s[k],zz[k])
    return w
allp=[(p['P'],p['T']) for p in CL]+[(hdpx,Hd['T'])]+[(p['P'],p['T']) for p in HAIR if p['name']!='cap']; ZB={v:zbuf(v,allp) for v in to}; print('depth',round(time.time()-t0))
hsv=lambda c:(c[...,0]-c[...,2],c[...,1]-c[...,2],c[...,0]-c[...,1])
yel=lambda c:(c[...,1]-c[...,2]>np.maximum(24,.24*c[...,0]))&(c[...,0]>c[...,1]*.98)&(c[...,0]-c[...,1]<95)
KIND=dict(coat=yel,hood=yel,sleeveL=yel,sleeveR=yel,jeanL=lambda c:c[...,2]>c[...,0]*.96,jeanR=lambda c:c[...,2]>c[...,0]*1.02,boot=lambda c:(c[...,0]>c[...,1]*1.35)|((c.sum(-1)<330)&(c[...,2]<c[...,0]*.95)),shoe=lambda c:(c[...,2]>c[...,0]*.55)&(c[...,0]-c[...,2]>5)&(c[...,0]-c[...,1]<34))
# ---- one sheet
siz=[]
for i,p in enumerate(CL): Q=world(p['P']); h=np.linalg.norm(np.diff(Q,axis=0),axis=-1).mean(1).sum(); w=np.linalg.norm(np.diff(Q,axis=1),axis=-1).sum(1).max(); p['wh']=(w*p['dens'],h*p['dens'])
g=1600.
while True:
    sz=[(i,max(6,int(p['wh'][0]*g)),max(6,int(p['wh'][1]*g))) for i,p in enumerate(CL)]; pos=pack(sz,S,S,4)
    if pos: break
    g*=.985
print('sheet',round(g),'pixels a metre'); img=np.zeros((S,S,3),np.float32); mask=np.zeros((S,S),bool); Hh=np.zeros((S,S),np.float32)
for (i,w,h),p in zip(sz,CL):
    x,y=pos[i]; f=p['P']; nv,nu=f.shape[:2]; Q=world(f); a=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=-1).mean(1))]; a/=a[-1]; b=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=1),axis=-1).mean(0))]; b/=b[-1]
    U=np.stack(np.broadcast_arrays(x+1+b[None,:]*(w-2),y+1+a[:,None]*(h-2)),-1).reshape(-1,2); p['U']=U/S
    yy,xx=np.mgrid[0:h,0:w]; sv=np.interp((yy[:,0]-.5)/(h-2),a,np.arange(nv)); su=np.interp((xx[0]-.5)/(w-2),b,np.arange(nu)); G=np.stack(np.meshgrid(sv,su,indexing='ij')).reshape(2,-1); at=lambda A:np.stack([map_coordinates(A.reshape(nv,nu,-1)[...,c],G,order=1,mode='nearest') for c in range(3)],-1)
    TP,TN=at(f),at(p['N']); TN/=np.maximum(np.linalg.norm(TN,axis=1,keepdims=True),1e-6); acc=np.zeros((len(TP),3)); wt=np.zeros(len(TP))
    for v in to:
        u_,v_,z_=to[v](TP); fc=TN@look[v]; o=np.stack([v_,u_]); im,m,me=IM[v]; zb=map_coordinates(ZB[v],o,order=0,mode='nearest'); vis=(z_-zb<8/np.clip(fc,.13,1))*(map_coordinates(me.astype(np.float32),o,order=0,mode='constant') if p['name']!='shoe' else 1.)
        c=np.stack([map_coordinates(im[...,k],o,order=1,mode='nearest') for k in range(3)],-1); nm=p['name']; fk=KIND.get(nm); ok=fk(c) if fk and not(nm=='coat' and v=='front') else np.ones(len(c),bool)
        if nm=='coat' and v=='front': ok=yel(c)|(np.abs(TP[:,0])<62)
        if nm=='coat' and v in('left','right'): ok&=~((TP[:,1]>-108)&(TP[:,1]<66)&(TP[:,2]>770))
        if nm=='coat' and v=='back': ok&=TP[:,2]>474
        if nm.startswith('rim'): fc=np.maximum(fc,.5) if v=='front' else -1+0*fc; ok=yel(c); vis=map_coordinates(m.astype(np.float32),o,order=0,mode='constant')*(z_-zb<60)
        k=vis*ok*(ss(.30,.85,fc) if nm=='coat' else ss(.18,.75,fc) if nm not in('shoe','boot','sock') else ss(.02,.5,fc))**2; acc+=c*k[:,None]; wt+=k
    seen=wt>.02; col=acc/np.maximum(wt,1e-6)[:,None]
    if p['name'] in('coatin','cuffinL','cuffinR','turnin','bootin'): seen[:]=False
    if seen.sum()<20: src={'coatin':(150,112,28),'cuffinL':(150,112,28),'cuffinR':(150,112,28),'turnin':(70,86,108),'bootin':(74,24,22)}.get(p['name'],(150,112,28)); col=np.array(src,float)*(1+.05*rng.normal(size=(len(col),1)))
    else:
        if p['name'] in('coat','hood','sleeveL','sleeveR','shoe','boot'): # what no picture shows: the broad colour of what is near, with the grain of the cloth over it
            good=np.nonzero(wt>.35)[0]; good=rng.permutation(good)[:5000]; tr=cKDTree(TP[good]); dd,ii=tr.query(TP,k=120); ww=1/(dd+25)**1.5; lo_=(col[good][ii]*ww[...,None]).sum(1)/ww.sum(1)[:,None]
            sw=IM['back'][0][640:900,705:825]; sw=sw-gauss(sw,(14,14,0)); gx_,gy_=xx.ravel()%240,yy.ravel()%520; gx_=np.where(gx_>119,239-gx_,gx_); gy_=np.where(gy_>259,519-gy_,gy_); lo_=lo_+(sw[gy_,gx_] if p['name'] not in('shoe','boot') else 0)
            m_=ss(.02,.35,wt)[:,None]; col=col*m_+lo_*(1-m_); seen[:]=True
        tr=cKDTree(TP[seen]+0); b_=~seen; dd,ii=tr.query(TP[b_] if b_.any() else TP[:1],k=48); ww=1/(dd+6)**1.3; cs=col[seen]; col[b_]=((cs[ii]*ww[...,None]).sum(1)/ww.sum(1)[:,None]+rng.normal(size=(len(ii),1))*1.5)[:b_.sum()]
    col=col.reshape(h,w,3); print(p['name'],w,h,'seen',round(seen.mean(),2)); img[y:y+h,x:x+w]=col; mask[y:y+h,x:x+w]=1
    L=col.mean(-1); hp=np.clip(gauss(L,.6)-gauss(L,5),-22,22); amt=dict(shoe=.5,boot=.35,sock=.8,hood=.45,coat=.5).get(p['name'],.45); Hh[y:y+h,x:x+w]=hp*amt*(.4 if p['name'].startswith('peg') else 1)
sat=img.mean(-1,keepdims=True); img=np.clip(sat+(img-sat)*1.04,0,255); img=255*(img/255)**.96
gx=(np.roll(Hh,-1,1)-np.roll(Hh,1,1))*.5; gy=(np.roll(Hh,-1,0)-np.roll(Hh,1,0))*.5; K_=.10; N=np.stack([-gx*K_,gy*K_,np.ones((S,S))],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True)
Image.fromarray(np.clip(bleed(img,mask,6),0,255).astype('uint8')).save(W+KID+'-cloth.png'); Image.fromarray(((N*.5+.5)*255).astype('uint8')).save(W+KID+'-clothn.png')
# ---- into the game's axes
O=Out(); c3=lambda A:A@C3.T; wn=lambda P,T:vnormals(P,T)
def finish(sheet,L): # grids to one mesh
    A={k:[] for k in 'PNUTWCS'}; lod=[[],[]]; o=0
    for p in L:
        P=world(p['P']).reshape(-1,3); A['P'].append(P); p['T']=p['T'][:,::-1]; N=norm(P.reshape(p['P'].shape),p['T']) ; A['N'].append(N); A['U'].append(p['U']); A['T'].append(p['T']+o); A['W'].append(p['W']); A['C'].append(p.get('C',np.ones((len(P),3)))); A['S'].append(np.tile([p['surf'][0],p['surf'][1],p['surf'][2],p['surf'][3]/4],(len(P),1)))
        for l,s in zip(lod,p['lod']): l.append(tris(p,s)[:,::-1]+o)
        o+=len(P)
    return {k:np.concatenate(v) for k,v in A.items()},[np.concatenate(l) for l in lod]
cl,cll=finish('cloth',CL); ha,hal=finish('hair',HAIR)
hw_=lambda p:np.c_[world(p,1)]; headG=world(hdpx) # the neck bends into the collar
sol=[(cl['P'],cl['T']),(headG,Hd['T']),(ha['P'],ha['T'][::2])]
ao=np.clip(occlusion(cl['P'],cl['N'],sol,20)*1.5,0,1); ao=.45+.55*ao; ins=np.concatenate([np.full(p['P'][...,0].size,.55 if p['name'] in('coatin','cuffinL','cuffinR','turnin','bootin') else 1.) for p in CL]); rm=np.concatenate([np.repeat([1,1,1,1,.8,.5,.25],p['P'].shape[1]) if p['name']=='rim' else np.ones(p['P'][...,0].size) for p in CL]); cl['C']=np.repeat((ao*ins*rm)[:,None],3,1)
O.mesh('cloth',c3(cl['P']),c3(cl['N']),cl['U'],cl['T'],cl['W'],cl['C'],cl['S'],None); O.lod('cloth',cll)
ao=np.clip(occlusion(ha['P'],ha['N'],sol[:2],16)*1.5,0,1); ha['C']=ha['C']*(.5+.5*ao)[:,None]; O.mesh('hair',c3(ha['P']),c3(ha['N']),ha['U'],ha['T'],ha['W'],ha['C'],ha['S'],None); O.lod('hair',hal)
# skin
src=open('/tmp/w/k/finish.py').read(); exec(src[src.index('def pieces('):src.index('def fewer(')]); PART={}; Rf=HK/q[0]
A={k:[] for k in 'PNUTWCS'}; M={k:[] for k in M0}; o=0
for p in parts:
    if p['name'] not in('head','eye','teeth','mouth'): continue
    P=headG if p['name']=='head' else world(eyes(px(p['P'])) if p['name']=='eye' else px(p['P']),1); T=p['T']; tri=np.arange(len(T)*3).reshape(-1,3); UV=p['V'].reshape(-1,2)/S
    if p['name']=='head': # what the hood covers is not there
        X=hdpx; k=~((X[:,1]>40)&(X[:,2]<360)&~((np.abs(X[:,0])>92)&(X[:,1]<96)&(X[:,2]>225))); k&=(X[:,2]<452)&~((X[:,2]>398)&(np.abs(X[:,0])>66))&~((X[:,2]>380)&(X[:,1]>58)); keep=k[T].all(1); T=T[keep]; tri=tri[keep]; print('head tris',len(T))
    N=wn(P,p['T']); a_=np.ones(len(P))*(.8 if p['name']=='eye' else .69 if p['name'] in('teeth','mouth') else 1)
    if p['name']=='head':
        a_=np.clip(occlusion(P,N,[sol[0],sol[2]],48)*1.35,0,1); nn_=cKDTree(P).query(P,k=60)[1]
        for _ in range(3): a_=a_[nn_].mean(1)
        a_=1-(1-a_)*np.clip(.30+.6*ss(-95,-20,hdpx[:,1])+.6*ss(375,400,hdpx[:,2])+.3*ss(195,175,hdpx[:,2])*0,0,.9)
    v,u,t=split(P,UV,T,tri); PART.setdefault('skin',[]).append((p['name'],P[v],u,t,o)); A['P'].append(P[v]); A['N'].append(N[v]); A['U'].append(u); A['T'].append(t+o); A['W'].append(p['W'][v]); A['C'].append(np.repeat(a_[v][:,None],3,1)*p['col'][v]); s=p['surf']; A['S'].append(np.tile([s[0],s[1],s[2],s[3]/4],(len(v),1))); o+=len(v)
    for k in M: M[k].append(p['morph'][k][v]*Rf if p['morph'] else np.zeros((len(v),3)))
A={k:np.concatenate(v) for k,v in A.items()}
hz=ss(385,436,((V0-VS)*BZ-A['P'][:,2])/HK+VS); O.mesh('skin',c3(A['P']),c3(A['N']),A['U'],A['T'],A['W'],A['C'],A['S'],{k:c3(np.concatenate(v)) for k,v in M.items()})
def fewer(sheet,qq):
    R=[]
    for name,Pv,u,t,o in PART[sheet]:
        k=qq[name] if name in qq else qq['*']
        if k==0 or len(t)<60: R.append(t+o) if k else None; continue
        wP,wi=np.unique(Pv.round(6),axis=0,return_inverse=True); wi=wi.reshape(-1); f_=np.sort(wi[t],1); ok=(f_[:,0]!=f_[:,1])&(f_[:,1]!=f_[:,2])&(f_[:,0]!=f_[:,2]); _,g1=np.unique(f_,axis=0,return_index=True); g1=np.sort(g1[ok[g1]]); a,b,c_,d=decimate(wP,wi[t][g1],u,t[g1],k); n=resew(a,b,c_,d,Pv,wP,wi,u,.12,pieces(Pv,u,t),wi[t][g1]); n=n[(n[:,0]!=n[:,1])&(n[:,1]!=n[:,2])&(n[:,0]!=n[:,2])]; R.append(n+o)
    return np.concatenate(R)
O.lod('skin',[fewer('skin',dict([('*',.42),('head',.40),('teeth',.35),('eye',.7)])),fewer('skin',dict([('*',.12),('head',.13),('teeth',0),('eye',.3)]))])
# ---- the skeleton, where it hangs in the pictures: bind and rest are the same, only the hands are turned into place
g=lambda X,Y,V:C3@world(np.array([X,Y,V],float)); hd=lambda X,Y,V:C3@world(np.array([X,Y,V],float),1); rest={'root':np.zeros(3),'hips':g(0,6,905),'spine':g(0,10,882),'chest':g(0,4,722),'neck':g(0,12,452),'head':hd(0,26,392),'hairA':hd(0,-10,330),'hairB':hd(0,20,380)}; Rh={}
for s,k,l in(('L',1,'_l'),('R',-1,'_r')):
    rest['sh'+s]=g(k*106,4,500); rest['el'+s]=g(k*166,3,672); rest['ha'+s]=g(k*206,-16,846); rest['th'+s]=g(k*62,0,925); rest['kn'+s]=g(k*66 if k>0 else -76,-2,1112); rest['ft'+s]=g(k*70 if k>0 else -80,20,1392); rest['eye'+s]=C3@world(px(EC*np.array([k,1,1])),1)
    J3=lambda n:C3@J[n+l]; ha_=J3('hand'); fg=J3('middle_01')-ha_; ac=J3('index_01')-J3('pinky_01'); y=-fg/np.linalg.norm(fg); z=-(ac-y*(ac@y)); z/=np.linalg.norm(z); R=np.stack([np.cross(y,z),y,z],-1); d=rest['ha'+s]-rest['el'+s]; d=d/np.linalg.norm(d); d=np.array([d[0]*.6,d[1],d[2]]); y=-d/np.linalg.norm(d); x=np.array([1.,0,0]); x=x-y*(x@y); x/=np.linalg.norm(x); R=R@np.stack([x,y,np.cross(x,y)],-1).T; HS_=float(os.environ.get('HAND','.86')); Rh[s]=(R,ha_)
    turn=lambda v,R=R,h=ha_,s=s:rest['ha'+s]+((v-h)@R)*HS_
    fi=sum(J3(f+'_01') for f in('index','middle','ring','pinky'))/4; fj=sum(J3(f+'_02') for f in('index','middle','ring','pinky'))/4; rest['fi'+s]=turn(fi); rest['fj'+s]=turn(fj); rest['tm'+s]=turn(J3('thumb_02')); Rh[s]=turn
A={k:[] for k in 'PNUTWCS'}; o=0
for p in parts:
    if p['name']!='hand': continue
    s='L' if p['P'][:,0].mean()>0 else 'R'; P=Rh[s](p['P']@C3.T); N=wn(P,p['T'][:,::1]); 
    v,u,t=split(P,p['V'].reshape(-1,2)/S,p['T'],np.arange(len(p['T'])*3).reshape(-1,3)); PART.setdefault('hand',[]).append(('hand',P[v],u,t,o)); a_=np.clip(occlusion(P@C3,N@C3,sol[:1],16)*1.5,0,1); W_=p['W'][v].copy(); e=ix['el'+s]; W_[:,ix['ha'+s]]+=W_[:,e]; W_[:,e]=0; A['P'].append(P[v]); A['N'].append(N[v]); A['U'].append(u); A['T'].append(t+o); A['W'].append(W_); A['C'].append(np.repeat(a_[v][:,None],3,1)); sf=p['surf']; A['S'].append(np.tile([sf[0],sf[1],sf[2],sf[3]/4],(len(v),1))); o+=len(v)
A={k:np.concatenate(v) for k,v in A.items()}; O.mesh('hand',A['P'],A['N'],A['U'],A['T'],A['W'],A['C'],A['S'],None); O.lod('hand',[fewer('hand',{'*':.30}),fewer('hand',{'*':.12})])
# lashes: they move with the face
HB=json.load(open(W+KID+'-hairbox.json')); Tn=C['toon']; F=fr['lash']; P_,U_,T_,L_=F['a']; lo_,hi_=U_[L_].reshape(-1,2).min(0),U_[L_].reshape(-1,2).max(0); tree=BVHTree.FromPolygons([Vector(p) for p in Pbody],[tuple(t) for t in Tb]); P_=np.array([(lambda l:l+(p-l)*Tn['lash'])(np.array(tree.find_nearest(Vector(p))[0])) for p in P_]); k=P_[T_][:,:,2].mean(1)>EC[2]-.004; T_,L_=T_[k],L_[k]
v,u,t=split(P_,U_,T_,L_); u=(u-lo_)/(hi_-lo_); b=HB['lash']; u=np.stack([(512+b[0]+u[:,0]*(b[2]-b[0]))/1024,(424+b[1]+(1-u[:,1])*(b[3]-b[1]))/1024],-1); PL=world(eyes(px(P_[v]+np.array([0,-.0006,0]))),1); qn=P_[v]-hc; qn[:,2]*=.3; qn/=np.linalg.norm(qn,axis=1,keepdims=True)
O.mesh('brow',c3(PL),c3(qn),u,t,one('head',len(v)),np.ones((len(v),3)),np.tile([0,.7,0,1.],(len(v),1)),{k:c3(D[v]*Rf) for k,D in F['m'].items()})
for s_ in 'LR':
    for b_,p_ in zip(('pa','pb','pc'),PL_J[s_]): rest[b_+s_]=C3@world(np.array(p_,float),1)
O.h['plait']={s_:[round(float(v),5) for v in C3@world(np.array(PL_J[s_][3],float),1)] for s_ in 'LR'}
O.h['bones']=[[b,rest[b].round(5).tolist(),rest[b].round(5).tolist(),np.eye(3).reshape(-1).tolist()] for b in BONES]
top=float(world(np.array([0,0,44.]),1)[2]); fz=lambda v:round(float(g(0,0,v)[1]),4); th_=[[0,round(float(rest['neck'][1]-rest['chest'][1]+d),4),.0,.06,.06] for d in(-.05,-.03,-.01,.01)]
O.h['marks']=dict(top=round(top-.02,4),eye=[round(float(v),4) for v in rest['eyeR']],eyeR=round(float(ER*Rf*(1-EYE)),4),height=round(top,4),front=round(float(world(np.array([0,-155.,300]),1)[1]),4),ear=[round(float(v),4) for v in hd(-143,-30,280)],neckY=fz(440),clip=[.08,fz(640),round(float(-world(np.array([0,113.,640]))[1]),4)],neckZ=0,hem=fz(1016),bun=round(top,4),throat=th_)
O.save(W+KID+'.kid'); import shutil; D=os.environ.get('KIDS_OUT',W+'out')+'/'; os.makedirs(D,exist_ok=True); shutil.copy(W+KID+'.kid',D+KID+'.kid')
sk_=np.asarray(Image.open(W+KID+'-skin.png').convert('RGBA')).copy(); 
for y0_,y1_ in((225,435),(595,805)): # the lids: no pale or black spot where the picture had a shine or an eyeball
    b_=sk_[y0_:y1_,150:262,:3].astype(np.float32); l_=b_.mean(-1); red=(b_[...,0]-b_[...,2]>75); g1=gauss((~red&(abs(l_-np.median(l_))<34)).astype(np.float32),13); lo=np.stack([gauss(b_[...,c]*(~red&(abs(l_-np.median(l_))<34)),13) for c in range(3)],-1)/np.maximum(g1,1e-3)[...,None]; d_=l_-lo.mean(-1); w_=gauss(np.where(red,0,np.maximum(ss(6,14,d_),ss(-24,-40,d_))),1.3)[...,None]; fe=np.minimum(1,np.minimum(np.arange(112),np.arange(112)[::-1])/10)[None,:,None]; sk_[y0_:y1_,150:262,:3]=np.clip(b_*(1-w_*fe)+lo*w_*fe,0,255)
sk_[424:,512:]=np.asarray(Image.open(W+KID+'-hairbox2.png')); Image.fromarray(sk_).save(W+KID+'-skin2.png')
for a,f in(('skin','skin2'),('cloth','cloth'),('clothn','clothn')): Image.open(W+f'{KID}-{f}.png').save(D+f'{KID}-{a}.webp',quality=86 if a!='clothn' else 88,method=6,exact=True)
print('files',{f:os.path.getsize(D+f) for f in os.listdir(D) if f.startswith(KID)},'height',top,round(time.time()-t0))
