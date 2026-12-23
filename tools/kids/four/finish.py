# 5. Hair, brows, light and shade, the skeleton, and the file the game loads.
from cast import *; from ex import *
from scipy.spatial import cKDTree
import pickle, time, sys; t0=time.time(); globals().update({k:v for k,v in pickle.load(open(W+KID+'.pkl','rb')).items() if k!='parts'}); parts=pickle.load(open(W+KID+'parts.pkl','rb')); fr=pickle.load(open(W+KID+'fr.pkl','rb')); rng=np.random.default_rng(5); S=1024
ix={b:i for i,b in enumerate(BONES)}; lin=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
# ---------------------------------------------------------------- hair
Hp,Ht,_=compact(Pbody,Tb); top=Hp[:,2]>Hz-.249*HS; k=top[Ht].all(1); Hp,Ht,_=compact(Hp,Ht[k]); Hn=vnormals(Hp,Ht); tree=BVHTree.FromPolygons([Vector(p) for p in Hp],[tuple(t) for t in Ht]); C0=np.array([0,hc[1]+.012*HS,Hz-.095*HS]); Tn=C.get('toon')
def line(az): a=abs(az); return HS*np.interp(a,[0,.45,.8,1.05,1.35,1.75,2.3,3.15],[.050,.050,.062,.050,.105,.135,.165,.172])
def az(p): return np.arctan2(p[0],-(p[1]-C0[1]))
def skull(p): l,n,i,d=tree.find_nearest(Vector(p)); l=np.array(l); n=np.array(n); return l,n,(np.array(p)-l)@n
area=np.linalg.norm(np.cross(Hp[Ht[:,1]]-Hp[Ht[:,0]],Hp[Ht[:,2]]-Hp[Ht[:,0]]),axis=1)
def roots(n,ok):
    out=[]; pr=area/area.sum(); tries=0
    while len(out)<n and tries<60:
        tries+=1
        for t in rng.choice(len(Ht),400,p=pr):
            a,b=rng.random(2); 
            if a+b>1: a,b=1-a,1-b
            p=Hp[Ht[t]]; q=p[0]+a*(p[1]-p[0])+b*(p[2]-p[0])
            if q[2]>Hz-line(az(q)) and ok(q) and all(np.linalg.norm(q-o)>ok.gap for o in out[-60:]): out.append(q)
            if len(out)>=n: break
    return out
HP,HN,HU,HT,HW,HC_=[],[],[],[],[],[]; ribs=0; CARD=[]
def card(q,ln,w,seg,d0,field,lift,col,tone,bone=lambda t:('head','hairA',0),c=None,curl=0,stop=-9):
    global ribs
    CARD.append(len(HT)); l,n,_=skull(q); p=q+n*.001; d=d0(q,n); d/=np.linalg.norm(d); c=rng.integers(0,2 if Tn else 3) if c is None else c; ph=rng.random()*6.28; tr=rng.choice([-1,1])*rng.uniform(2.6,4.2); o=len(HP); tw=rng.normal(0,.35); fl=rng.random()<.5
    for i in range(seg+1):
        t=i/seg; l,n,h=skull(p); need=lift*t if t<.5 else lift*.5+ (lift*.4)*(t-.5)*2
        if h<need: p=p+n*(need-h)
        out=(p-C0); out/=np.linalg.norm(out); sd=np.cross(d,out); sd/=max(np.linalg.norm(sd),1e-6); sd=sd*np.cos(tw)+np.cross(d,sd)*np.sin(tw); ww=w*(1-.35*t*t)
        nn=np.cross(sd,d); nn=nn if nn@out>0 else -nn; nn=nn*.45+out*.75; nn/=np.linalg.norm(nn)
        cu=(np.cos(ph+t*tr*2)*np.cross(d,out)+np.sin(ph+t*tr*2)*out)*curl*min(1,t*3) if curl else 0
        for s in(-1,1):
            HP.append(p+cu+sd*s*ww/2); u=(c+(.5+.47*s*(-1 if fl else 1)))/4; HU.append((u,1-(.004+t*.74))); sn=nn+sd*s*.45; HN.append(sn/np.linalg.norm(sn)); b0,b1,k=bone(t); v=np.zeros(len(BONES)); v[ix[b0]]=1-k; v[ix[b1]]+=k; HW.append(v); HC_.append(col*(tone*(.86+.14*min(1,t*2.2))))
        if i<seg: a=o+i*2; HT.extend([(a,a+1,a+2),(a+1,a+3,a+2)])
        d=d*.55+field(p,d,t,n)*.45; d/=np.linalg.norm(d); p=p+d*ln/seg*(1 if p[2]>stop else .12)

def lock(q,ln,w,th,seg,d0,field,lift,col,tone,bone=lambda t:('head','hairA',0),sides=6,tip=.12,flat=0): # one sculpted lock of hair: a leaf with a thick middle and a pointed end
    CARD.append(-len(HT)-1); l,n,_=skull(q); p=q-n*.004; d=d0(q,n); d/=np.linalg.norm(d); o=len(HP); su=rng.random()
    for i in range(seg+1):
        t=i/seg; l,n,h=skull(p); need=lift*min(1,t*3)
        if h<need and t>0: p=p+n*(need-h)
        out=(p-C0); out/=np.linalg.norm(out); sd=np.cross(d,out); sd/=max(np.linalg.norm(sd),1e-6); nn=np.cross(sd,d); nn=nn if nn@out>0 else -nn; pr=np.interp(t,[0,.12,.38,.7,.9,1],[.60,.88,1,.62,.24,tip*.2])
        for k in range(sides+1):
            a=2*np.pi*k/sides if not flat else np.pi/2+np.pi*k/sides; x_,y_=np.sin(a),-np.cos(a); y2=y_*(1 if y_>0 else .55); HP.append(p+sd*x_*w/2*pr+nn*y2*th/2*pr); m=sd*x_*th+nn*y_*w; m=m/np.linalg.norm(m)*.8+out*.35; HN.append(m/np.linalg.norm(m)); u=k/sides; u=abs(u*2-1); u=1-u; HU.append(((2+.04+.46*(x_+1))/4,1-(.01+t*.72))); b0,b1,kk=bone(t); v=np.zeros(len(BONES)); v[ix[b0]]=1-kk; v[ix[b1]]+=kk; HW.append(v); HC_.append(col*tone*(.50+.50*min(1,t*2.0))*(.62+.38*np.clip(y_+.6,0,1)))
        if i<seg:
            for k in range(sides): a=o+i*(sides+1)+k; b=a+sides+1; HT.extend([(a,a+1,b),(a+1,b+1,b)])
        d=d*.5+field(p,d,t,n)*.5; d/=np.linalg.norm(d); p=p+d*ln/seg
Y=np.array([0,1.,0]); UP=np.array([0,0,1.]); X_=np.array([1.,0,0]); istop=lambda q:q[2]>Hz-.052*HS and abs(q[0])<.068*HS
class Z:
    def __init__(s,f,g): s.f=f; s.gap=g
    def __call__(s,q): return s.f(q)
def two(a,b): a,b=lin(a)**2.2,lin(b)**2.2; return lambda:a+(b-a)*rng.random()
OPQ=(1018/1024,1-4/1024) # a solid corner of the strand sheet
def solid(Pv,Tv,col,bone): # the dark inside of a lot of hair
    o=len(HP); n=vnormals(Pv,Tv)
    for a,b in zip(Pv,n): HP.append(a); HN.append(b); HU.append(OPQ); HW.append(bone); HC_.append(np.array(col))
    CARD.append(-len(HT)-1); HT.extend([tuple(int(x)+o for x in t) for t in Tv])
def wv(a,k,b='hairA'): v=np.zeros(len(BONES)); v[ix['head']]=1-k; v[ix[b]]=k; return v
def scalp(th,shrink=1,edge=-.004): # the skull above the hairline, pushed out to a thickness that dies at the edge
    k=np.array([p[2]>Hz-line(az(p))+edge for p in Hp]); T_=Ht[k[Ht].all(1)]; Pv,Tv,_=compact(Hp,T_); e=np.array([np.clip((p[2]-(Hz-line(az(p))))/.035,0,1) for p in Pv]); d=Pv-C0; d/=np.linalg.norm(d,axis=1,keepdims=True); return Pv+d*(th(Pv,d)*np.sqrt(e))[:,None]*shrink,Tv
if KID=='dex': # a great red quiff in a few sculpted locks, short and close at the sides
    red=lin('#8e3a16')**2.2; red2=lin('#cf6a28')**2.2; pick=lambda:red+(red2-red)*rng.random(); front=lambda q:np.clip((C0[1]+.02*HS-q[1])/(.10*HS),0,1); bn=lambda t:('head','hairA',min(1,t*1.1)*.7)
    Pv,Tv=scalp(lambda Pv,d:.004+.004*np.clip((Pv[:,2]-(Hz-.075*HS))/.05,0,1),1,.006); solid(Pv,Tv,red*.36,wv(0,.0))
    def side0(q,n): return n*.15+Y*.9-UP*.45
    def sidef(p,d,t,n): return Y*(.8 if p[1]<C0[1]+.05*HS else .12)-UP*.7-n*.10
    for ly in range(2):
        for q in roots([135,70][ly],Z(lambda q:(not istop(q) or q[1]>C0[1]+.05*HS) and not (1.05<abs(az(q))<1.9 and q[2]<Hz-.088*HS) and q[2]>Hz-line(az(q))+.004+.012*ly,.0115+.002*ly)): lock(q,rng.uniform(.036,.050)*HS*(1.5 if q[2]>Hz-.09*HS else .78),rng.uniform(.018,.024)*HS*(1.35 if q[2]>Hz-.09*HS else 1),.0065*HS,4,side0,sidef,.0065+.004*ly,pick(),rng.uniform(.70,.95),sides=3,flat=1)
    for q in roots(44,Z(lambda q:.7<abs(az(q))<2.4 and Hz-.095*HS<q[2]<Hz-.022*HS and abs(q[0])>.040*HS,.012)): lock(q,rng.uniform(.060,.080)*HS,rng.uniform(.024,.034)*HS,.008*HS,4,side0,sidef,.013,pick(),rng.uniform(.66,.9),sides=3,flat=1) # the brushed back band under the quiff
    def top0(q,n): f=front(q); return n*(.8+.5*f)+Y*(.55-1.05*f)-X_*.18*f
    def topf(p,d,t,n): return Y*(1.05 if t>.22 else .0)+UP*(1.05-2.0*t)+X_*(.62*(t>.2)+.10*np.sign(p[0]))
    R=[]
    for iy in range(7):
        for ixx in range(6 if iy%2 else 5): # rows from the brow to the crown
            x=((ixx+.5)/(6 if iy%2 else 5)-.5)*2*.062*HS; y=C0[1]+(-.088+.024*iy)*HS; h_=tree.ray_cast(Vector((x,y,Hz+.1)),Vector((0,0,-1)))
            if h_[0] is None: continue
            q=np.array(h_[0]); 
            if q[2]<Hz-line(az(q))+.010*HS: continue
            R.append((iy,q))
    for i,a in enumerate(np.linspace(-1.02,1.02,10)): # the front row springs from the hairline itself
        z=Hz-line(a)+.003; h_=tree.ray_cast(Vector((np.sin(a)*.3,C0[1]-np.cos(a)*.3,z)),Vector((-np.sin(a),np.cos(a),0)))
        if h_[0] is not None: R.append((-1,np.array(h_[0])))
    for iy,q in sorted(R,key=lambda a:-a[0]):
        for j_ in range(2): # each root carries a broad lock and a narrower one riding on it, never quite the same way
            f=front(q); tw=rng.normal(0,.16); fd=lambda p,d,t,n,tw=tw:topf(p,d,t,n)+X_*tw+Y*abs(tw)*.4; k_=.78 if j_ else 1; lock(q+rng.normal(0,.004,3)*[1,1,0],(.078+.112*f**1.1)*HS*rng.uniform(.84,1.10),rng.uniform(.036,.048)*HS*(.62 if j_ else 1),(.010+.004*f)*HS,8,top0,fd,.012+.014*f+.007*j_,red*.45+red2*.55+(red2-red)*rng.uniform(-.18,.25),rng.uniform(.88,1.06)*(1.0 if j_ else .86),bn,sides=5 if not j_ else 4)
    for q in roots(24,Z(lambda q:istop(q),.004)): f=front(q); card(q,(.065+.085*f)*HS,rng.uniform(.008,.013),6,top0,topf,.024+.012*f,pick(),rng.uniform(.8,1.1),bn) # a few loose hairs
    for q in roots(70,Z(lambda q:abs(q[2]-(Hz-line(az(q))))<.010 and abs(az(q))>2,.004)): card(q,.020*HS,.010,2,side0 if not istop(q) else top0,sidef,.003,pick(),.7)
elif KID=='milo': # a storm of curls, blown one way
    pick=two('#452b1a','#7a4f2d'); wind=np.array([-.55,.25,.1])
    def d0(q,n): return n*.8+UP*.3+rng.normal(0,.35,3)
    def fl(p,d,t,n): return d*.4+n*(.5-.9*t)+wind*(.5+t)-UP*(.35*t)+rng.normal(0,.35,3)
    bn=lambda t:('head','hairA',min(1,t)*.6)
    for q in roots(210,Z(lambda q:True,.0045)): card(q,rng.uniform(.030,.045),.017,3,d0,lambda p,d,t,n:d*.3-UP*.5+wind+n*.05,.007,pick(),rng.uniform(.42,.62),bn,None,.003)
    for ly in range(2):
        for q in roots([240,190][ly],Z(lambda q:q[2]>Hz-line(az(q))+.012,.005)): h=np.clip((q[2]-(Hz-.15))/.13,0,1); card(q,(.050+.052*h)*rng.uniform(.8,1.25),rng.uniform(.014,.021),7,d0,fl,.012+.016*ly*h,pick(),rng.uniform(.68,1.12)*(.82+.16*ly),bn,3 if rng.random()<.45 else None,rng.uniform(.004,.009))
elif KID=='sage': # a cloud, tied back from her face with a green scarf
    pick=two('#3d2821','#754f3e'); tie=lambda p:np.exp(-((np.arctan2(p[2]-C0[2],-(p[1]-C0[1]))-1.02)/.17)**2)
    def th(Pv,d): a=np.arctan2(d[:,2],-d[:,1]); back=np.clip((a-1.0)/.55,0,1); back=back*back*(3-2*back); return .010+.094*back*(1-.35*np.clip(-d[:,2],0,1))+.004*np.sin(d[:,0]*17+3)*back+.004*np.sin(d[:,2]*19)*back
    Pv,Tv=scalp(th); solid(Pv-(Pv-C0)*.07,Tv,lin('#1b110e')**2.2,wv(0,.35)); a_=np.linalg.norm(np.cross(Pv[Tv[:,1]]-Pv[Tv[:,0]],Pv[Tv[:,2]]-Pv[Tv[:,0]]),axis=1); 
    for i in rng.choice(len(Tv),560,p=a_/a_.sum()): # tufts lying on the cloud, and some standing off its edge
        b=rng.dirichlet((1,1,1)); p=b@Pv[Tv[i]]; out=p-C0; h=np.linalg.norm(out); out/=h; flat=rng.random()<.62; sd=np.cross(out,rng.normal(size=3)); sd/=np.linalg.norm(sd); up=np.cross(sd,out); big=np.clip((h-.105)/.05,.35,1); s=rng.uniform(.040,.062)*big; tn=rng.uniform(.62,1.15); c_=pick(); CARD.append(len(HT)); o=len(HP); d_=up if flat else out*.9+up*.35
        for t in(0,.5,1):
            for g_ in(-1,1): q=p+d_*(t-.5 if flat else t-.35)*s*1.25+sd*g_*s*.5-out*((t-.5)**2*s*1.1 if flat else 0)+out*.004; HP.append(q); nn=out+up*(t-.5)*.5+sd*g_*.35; HN.append(nn/np.linalg.norm(nn)); HU.append(((3+.5+.47*g_)/4,1-(.02+t*.30+.0)-0.0)); HW.append(wv(0,.35+.25*big)); HC_.append(c_*tn*(.8+.2*np.clip(out[2]+.5,0,1)))
        HT.extend([(o,o+1,o+2),(o+1,o+3,o+2),(o+2,o+3,o+4),(o+3,o+5,o+4)])
    for q in roots(150,Z(lambda q:q[1]<C0[1]-.015,.004)): card(q,rng.uniform(.03,.045),.014,3,lambda q,n:Y+UP*.6+n*.1,lambda p,d,t,n:Y*.9+UP*.2-n*.2,.004,pick(),rng.uniform(.55,.8)) # combed back under it
else: # ivy: heavy, straight, black, over one eye
    pick=two('#211e2c','#464060'); cutz=EC[2]-.088; brow=EC[2]+.016; tall=lambda t:('head','hairB',.55*max(0,t-.35)/.65)
    def dn(q,n): o=q-(C0+np.array([0,.005,.09])); o[2]=0; o/=max(np.linalg.norm(o),1e-6); return o*.8+n*.35-UP*.25
    def fall(p,d,t,n):
        a=np.clip((Hz-.075-p[2])/.05,0,1); o=p-C0; o[2]=0; o/=np.linalg.norm(o); q=d-n*(d@n)*.6; return q*(1-a)*.8-UP*(.55+.9*a)+o*.10*(1-a)-o*.12*a
    side=lambda q:abs(az(q))>.72
    for ly in range(4):
        for q in roots([170,190,190,150][ly],Z(lambda q:side(q) and q[2]>Hz-[.17,.13,.10,.075][ly],.004)): z1=cutz+rng.normal(0,.0035)-.012*np.cos(az(q)); card(q,(q[2]-z1)*1.22+.02,rng.uniform(.017,.026),8,dn,fall,.008+.0065*ly,pick(),rng.uniform(.75,1.15)*(.62+.14*ly),tall,None,0,z1)
    for ly in range(3): # the fringe: brow length on her right, past the eye on her left
        for q in roots([70,80,70][ly],Z(lambda q:abs(az(q))<.95 and q[1]<C0[1]+.02 and q[2]>Hz-.07,.0035)): k=np.clip((q[0]+.012)/.05,0,1); z1=brow*(1-k)+(EC[2]-.040)*k+rng.normal(0,.0025); card(q,(q[2]-z1)*1.18+.012,rng.uniform(.013,.020),7,lambda q,n:-Y*.8+n*.5+X_*.35*(q[0]>-.02),lambda p,d,t,n:(d-n*(d@n)*.5)*.6-UP*(.5+.9*t)-Y*.5*(1-t)+X_*.16*(1-t)*(p[0]>-.02),.009+.0045*ly,pick(),rng.uniform(.8,1.15)*(.68+.16*ly),lambda t:('head','hairB',.25*t),None,0,z1)
    bc=np.array([0,C0[1]+.045,Hz+.022]); R=.040; na,nb_=14,9; Bp=[bc+R*.93*np.array([np.sin(v)*np.cos(u),np.sin(v)*np.sin(u),np.cos(v)*.9]) for v in np.linspace(.05,np.pi-.05,nb_) for u in np.linspace(0,2*np.pi,na,endpoint=False)]; Bt=[t for i in range(nb_-1) for k in range(na) for t in((i*na+k,(i+1)*na+k,i*na+(k+1)%na),(i*na+(k+1)%na,(i+1)*na+k,(i+1)*na+(k+1)%na))]; solid(np.array(Bp),np.array(Bt),lin('#0d0c12')**2.2,wv(0,.3))
    for i in range(120): # the knot
        ax_=rng.normal(size=3)*[.7,.7,1]; ax_/=np.linalg.norm(ax_); u=np.cross(ax_,rng.normal(size=3)); u/=np.linalg.norm(u); v=np.cross(ax_,u); L=rng.uniform(1.1,1.9); w=rng.uniform(.012,.018); h=rng.uniform(-.55,.55); c0=rng.integers(0,2 if Tn else 3); cc=pick()*rng.uniform(.7,1.15); CARD.append(len(HT)); o=len(HP)
        for k in range(6):
            a=k/5*L; ct=(u*np.cos(a)+v*np.sin(a))*np.sqrt(1-h*h)+ax_*h; r_=R*rng.uniform(1.0,1.03)+.002*(i%3)
            for g_ in(-1,1): HP.append(bc+ct*r_+ax_*g_*w/2); HN.append(ct); HU.append(((c0+.5+.47*g_)/4,1-(.05+k/5*.6))); HW.append(wv(0,.3)); HC_.append(cc)
            if k<5: e=o+k*2; HT.extend([(e,e+1,e+2),(e+1,e+3,e+2)])
HP,HN,HU,HW,HC_=map(np.array,(HP,HN,HU,HW,HC_)); HT=np.array(HT); print('hair tris',len(HT),time.time()-t0)
# brows and lashes share the strand sheet
fr_parts=[]
BOX=json.load(open(W+'sheet.json')); BC=dict(dex='#5a2e18',milo='#2c1a10',sage='#1d1210',ivy='#17141c')[KID]
for (o,box,col,sc) in(('brow',BOX[KID],lin(BC)**2.2,1),('lash',BOX['lash'],np.array([.03,.016,.010]),1)):
    F=fr[o]; P_,U_,T_,L_=F['a']; lo_,hi_=U_[L_].reshape(-1,2).min(0),U_[L_].reshape(-1,2).max(0)
    if Tn and o=='brow': # bolder brows
        P_=P_.copy()
        for sg_ in(-1,1): k=P_[:,0]*sg_>0; c_=P_[k].mean(0); P_[k]=c_+(P_[k]-c_)*np.array([1.04,1,Tn.get('brow',1)])+np.array([0,-.0015,.002])
    if Tn and o=='lash': P_=np.array([(lambda l:l+(p-l)*Tn.get('lash',.7))(np.array(tree.find_nearest(Vector(p))[0])) for p in P_])
    if Tn and o=='lash': k=(P_[T_][:,:,2].mean(1)>EC[2]-.004); T_,L_=T_[k],L_[k] # lashes on the upper lid only
    v,u,t=split(P_,U_,T_,L_); u=(u-lo_)/(hi_-lo_); u=np.stack([(box[0]+u[:,0]*(box[2]-box[0]))/1024,1-(box[1]+(1-u[:,1])*(box[3]-box[1]))/1024],-1); fr_parts.append((P_[v],u,t,{k:D[v] for k,D in F['m'].items()},np.tile(col,(len(v),1)),sc))
# ---------------------------------------------------------------- everything into the game's axes
O=Out(); PART={};  c3=lambda A:A@C3.T
solids=[(p['P'],p['T']) for p in parts if p['name'] not in('eye','teeth','hand')]; solids.append((HP,HT[rng.random(len(HT))<.5]))
def rows(sheet):
    A=dict(P=[],N=[],U=[],T=[],W=[],col=[],surf=[]); M={k:[] for k in M0}; o=0
    for p in parts:
        if p['sheet']!=sheet: continue
        px=p['V'].reshape(-1,2)/S; UV=np.c_[px[:,0],px[:,1]]; tri=np.arange(len(p['T'])*3).reshape(-1,3); N=vnormals(p['P'],p['T'])
        ao=occlusion(p['P'],N,solids) if p['name'] not in('eye','teeth') else np.full(len(p['P']),.8 if p['name']=='eye' else .69); ao=np.clip(ao*1.45,0,1)**1.2
        v,u,t=split(p['P'],UV,p['T'],tri); PART.setdefault(sheet,[]).append((p['name'],p['P'][v],u,t,o)); A['P'].append(p['P'][v]); A['N'].append(N[v]); A['U'].append(u); A['T'].append(t+o); A['W'].append(p['W'][v]); A['col'].append(np.repeat(ao[v][:,None],3,1)*p['col'][v]); s=p['surf']; A['surf'].append(np.tile([s[0],s[1],s[2],s[3]/4],(len(v),1))); o+=len(v)
        for k in M: M[k].append(p['morph'][k][v] if p['morph'] else np.zeros((len(v),3)))
        print(sheet,p['name'],len(v),len(t))
    return {k:np.concatenate(v) for k,v in A.items()},{k:np.concatenate(v) for k,v in M.items()}
for sheet in('skin','cloth'):
    A,M=rows(sheet); O.mesh(sheet,c3(A['P']),c3(A['N']),A['U'],A['T'],A['W'],A['col'],A['surf'],{k:c3(D) for k,D in M.items()} if sheet=='skin' else None)
PP=[HP]; NN=[HN]; UU=[np.c_[HU[:,0],1-HU[:,1]]]; TT=[HT]; WW=[HW]; CC=[HC_]; SS=[np.tile([0,.66,0,1.],(len(HP),1))]; MM={k:[np.zeros_like(HP)] for k in M0}; o=len(HP); hw=np.zeros(len(BONES)); hw[ix['head']]=1
for p,u,t,m,col,sc in fr_parts: PP.append(p+np.array([0,-.0006,0])); q=p-hc; q[:,2]*=.3; NN.append(q/np.linalg.norm(q,axis=1,keepdims=True)); UU.append(np.c_[u[:,0],1-u[:,1]]); TT.append(t+o); WW.append(np.tile(hw,(len(p),1))); CC.append(col); SS.append(np.tile([0,.7,0,1.],(len(p),1))); [MM[k].append(m[k]) for k in M0]; o+=len(p)
O.mesh('hair',c3(np.concatenate(PP)),c3(np.concatenate(NN)),np.concatenate(UU),np.concatenate(TT),np.concatenate(WW),np.concatenate(CC),np.concatenate(SS),{k:c3(np.concatenate(v)) for k,v in MM.items()})
# ---- skeleton: where joints are in the sculpt (bind), and where they hang at rest
def rot(a,b): return np.stack([a,b,np.cross(a,b)],-1) # frame from two axes
def frame(down,fwdhint): d=-down/np.linalg.norm(down); f=fwdhint-d*(fwdhint@d); f/=np.linalg.norm(f); return np.stack([np.cross(d,-f)*-1*-1,d,-f],-1) # columns: x, y(up the limb), z(back)
bind={}; rest={}; g=lambda n:C3@J[n]; ID=np.eye(3)
for b,n in(('hips','pelvis'),('spine','spine_01'),('chest','spine_03'),('neck','neck_01'),('head','head')): bind[b]=(ID,g(n)); rest[b]=g(n)
rest['hips']=bind['hips'][1].copy(); 
for s,l in(('L','_l'),('R','_r')):
    k=-1 if s=='L' else 1; sh,el_,ha=g('upperarm'+l),g('lowerarm'+l),g('hand'+l); up_=el_-sh; fo=ha-el_; fwd=fo/np.linalg.norm(fo)-up_/np.linalg.norm(up_)*0; mid,ind,pin=g('middle_01'+l),g('index_01'+l),g('pinky_01'+l)
    axis=np.cross(up_,fo); axis/=np.linalg.norm(axis) # the elbow's hinge
    def hinge(d): y=-d/np.linalg.norm(d); x=axis if axis[0]*1>0 else -axis; x=x-y*(x@y); x/=np.linalg.norm(x); return np.stack([x,y,np.cross(x,y)],-1)
    Rs,Re=hinge(up_),hinge(fo); fg=mid-ha; ac=ind-pin; y=-fg/np.linalg.norm(fg); z=-(ac-y*(ac@y)); z/=np.linalg.norm(z); Rh=np.stack([np.cross(y,z),y,z],-1)
    out=np.deg2rad(11); dn=np.array([k*np.sin(out),-np.cos(out),0]); dn2=np.array([k*np.sin(out*.55),-np.cos(out*.55),-.10]); dn2/=np.linalg.norm(dn2)
    # tilt the rest frames so that identity means "arm hanging, a little away from the jacket"
    def tilt(d): y=-d; x=np.array([1.,0,0]); x=x-y*(x@y); x/=np.linalg.norm(x); return np.stack([x,y,np.cross(x,y)],-1)
    Rs=Rs@tilt(dn).T; Re=Re@tilt(dn2).T; Rh=Rh@tilt(dn2).T
    bind['sh'+s]=(Rs,sh); bind['el'+s]=(Re,el_); bind['ha'+s]=(Rh,ha); rest['sh'+s]=sh+np.array([0,-.008,0]); rest['el'+s]=rest['sh'+s]+dn*np.linalg.norm(up_); rest['ha'+s]=rest['el'+s]+dn2*np.linalg.norm(fo)
    fi=(g('index_01'+l)+g('middle_01'+l)+g('ring_01'+l)+g('pinky_01'+l))/4; fj=(g('index_02'+l)+g('middle_02'+l)+g('ring_02'+l)+g('pinky_02'+l))/4; tm=g('thumb_02'+l)
    for b,q in(('fi',fi),('fj',fj),('tm',tm)): bind[b+s]=(Rh,q); rest[b+s]=rest['ha'+s]+Rh.T@(q-ha)
    th,kn,ft,ba=g('thigh'+l),g('calf'+l),g('foot'+l),g('ball'+l); 
    def leg(d,t): y=-d/np.linalg.norm(d); x=np.array([1.,0,0]); x=x-y*(x@y); x/=np.linalg.norm(x); A=np.stack([x,y,np.cross(x,y)],-1); y=-t/np.linalg.norm(t); x=np.array([1.,0,0]); x=x-y*(x@y); x/=np.linalg.norm(x); return A@np.stack([x,y,np.cross(x,y)],-1).T
    t1=np.array([-k*.02,-1,-.02]); t2=np.array([-k*.03,-1,.05]); t1/=np.linalg.norm(t1); t2/=np.linalg.norm(t2); d=ba-ft; yaw=np.arctan2(d[0],-d[2])-k*.12; Rf=np.array([[np.cos(yaw),0,-np.sin(yaw)],[0,1,0],[np.sin(yaw),0,np.cos(yaw)]]).T.T
    bind['th'+s]=(leg(kn-th,t1),th); bind['kn'+s]=(leg(ft-kn,t2),kn); bind['ft'+s]=(Rf,ft); rest['th'+s]=th.copy(); rest['kn'+s]=th+t1*np.linalg.norm(kn-th); rest['ft'+s]=rest['kn'+s]+t2*np.linalg.norm(ft-kn)
    e=EC*np.array([1 if s=='L' else -1,1,1]); bind['eye'+s]=(ID,C3@e); rest['eye'+s]=C3@e
drop=float(rest['ftL'][1]-bind['ftL'][1][1]); print('lift',drop)
sole=(C3@np.r_[0,0,min(p['P'][:,2].min() for p in parts if p['name']=='shoes')])[1]
for b in rest: rest[b]=rest[b]-np.array([0,drop+sole,0]) 
fq=C3@np.array([0,C0[1]-.06*HS,Hz-.03*HS]); bind['hairA']=(ID,fq); bind['hairB']=(ID,fq+[0,-.05,.12]); bind['root']=(ID,np.zeros(3)); dh=rest['head']-bind['head'][1]
for b in('hairA','hairB'): rest[b]=bind[b][1]+dh
rest['root']=np.zeros(3); O.h['bones']=[[b,rest[b].round(5).tolist(),bind[b][1].round(5).tolist(),bind[b][0].round(5).reshape(-1).tolist()] for b in BONES]; mh=C3@np.array([0,hc[1],0])
fz=lambda z:round(float(z-sole-drop),4); face_=Pbody[Tb].reshape(-1,3); O.h['marks']=dict(top=fz(Hz),eye=[round(float(v),4) for v in rest['eyeR']],eyeR=round(float(ER),4),height=fz(Hz+.05),front=round(float(-(-hc[1]+.1)),4))
# ---- the same person with fewer triangles: other faces over the same points
def fewer(sheet,q):
    R=[]
    for name,Pv,u,t,o in PART[sheet]:
        k=q[name] if name in q else q['*']
        if k==0 or len(t)<60: R.append(t+o) if k else None; continue
        wP,wi=np.unique(Pv.round(6),axis=0,return_inverse=True); wi=wi.reshape(-1); f_=np.sort(wi[t],1); ok=(f_[:,0]!=f_[:,1])&(f_[:,1]!=f_[:,2]); _,g1=np.unique(f_,axis=0,return_index=True); g1=np.sort(g1[ok[g1]]); print('fewer',name,len(t),len(g1),k,flush=True); a,b,c_,d=decimate(wP,wi[t][g1],u,t[g1],k); sc=.12 if sheet=='skin' else .3; tr=cKDTree(np.c_[Pv,u*sc]); _,n=tr.query(np.c_[a[c_].reshape(-1,3),b[d].reshape(-1,2)*sc]); n=n.reshape(-1,3); n=n[(n[:,0]!=n[:,1])&(n[:,1]!=n[:,2])&(n[:,0]!=n[:,2])]; R.append(n+o)
    return np.concatenate(R)
def wisps(k):
    T_=np.concatenate(TT); st=[abs(c)-(c<0) for c in CARD]+[len(HT)]; keep=[]; r4=np.random.default_rng(2)
    for i,c in enumerate(CARD):
        if c<0 or r4.random()<k: keep.append(T_[st[i]:st[i+1]])
    return np.concatenate(keep+([T_[len(HT):]] if k>.3 else []))
for sheet,(m1,m2) in dict(skin=(dict([('*',.42),('head',.40),('hand',.30),('teeth',.35),('eye',.7)]),dict([('*',.12),('head',.13),('hand',.12),('teeth',0),('eye',.3)])),cloth=({'*':.45,'legs':.30,'shoes':.35},{'*':.18,'legs':.14,'shoes':.16,'tee':.2})).items(): O.lod(sheet,[fewer(sheet,m1),fewer(sheet,m2)])
O.lod('hair',[wisps(.5),wisps(.24)])
def clipz(): # the front of the jacket beside the zip, for things clipped to it
    j=[p for p in parts if p['name']=='jacket'][0]['P']; z=J['spine_03'][2]+.075; k=(np.abs(j[:,0]-.10)<.035)&(np.abs(j[:,2]-z)<.05)&(j[:,1]<hc[1]+.03); return [.10,fz(z),j[k][:,1].min()] if k.any() else [0,0,-.158]
O.h['marks'].update(ear=[round(float(v),4) for v in (C3@np.array([np.abs(Pbody[Tb].reshape(-1,3)[np.abs(Pbody[Tb].reshape(-1,3)[:,2]-(EC[2]-.02))<.02][:,0]).max(),hc[1]+.01,EC[2]-.02])-np.array([0,sole+drop,0]))],neckY=fz(NECK),clip=[round(float(v),4) for v in clipz()],neckZ=0,hem=fz(hem),bun=fz(Hz+.022))
O.save(W+KID+'.kid')
import shutil; D=os.environ.get('KIDS_OUT',W+'out')+'/'; os.makedirs(D,exist_ok=True); shutil.copy(W+KID+'.kid',D+KID+'.kid')
for a in('skin','cloth','clothn'): Image.open(W+f'{KID}-{a}.png').save(D+f'{KID}-{a}.webp',quality=86 if a!='clothn' else 88,method=6)
print('files',{f:os.path.getsize(D+f) for f in os.listdir(D) if f.startswith(KID)},time.time()-t0)
