# 5. Hair, brows, light and shade, the skeleton, and the file the game loads.
from cast import *; from ex import *
from scipy.spatial import cKDTree
import pickle, time, sys; t0=time.time(); globals().update({k:v for k,v in pickle.load(open(W+KID+'.pkl','rb')).items() if k!='parts'}); parts=pickle.load(open(W+KID+'parts.pkl','rb')); fr=pickle.load(open(W+KID+'fr.pkl','rb')); rng=np.random.default_rng(5); S=1024
ix={b:i for i,b in enumerate(BONES)}; lin=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
# ---------------------------------------------------------------- hair
Hp,Ht,_=compact(Pbody,Tb); top=Hp[:,2]>Hz-.249*HS; k=top[Ht].all(1); Hp,Ht,_=compact(Hp,Ht[k]); Hn=vnormals(Hp,Ht); C0=np.array([0,hc[1]+.012*HS,Hz-.095*HS]); tree=BVHTree.FromPolygons([Vector(p) for p in Hp],[tuple(t) for t in Ht]); mouthy=lambda q:q[2]<EC[2]-.03*HS and abs(q[0])<.052*HS and q[1]<hc[1]+.035*HS # hair must not find its way round the inside of a mouth
Tn=C.get('toon')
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
HP,HN,HU,HT,HW,HC_=[],[],[],[],[],[]; ribs=0; CARD=[]; LOCK={}
def card(q,ln,w,seg,d0,field,lift,col,tone,bone=lambda t:('head','hairA',0),c=None,curl=0,stop=-9):
    global ribs
    CARD.append(len(HT)); l,n,_=skull(q); p=q+n*.001; d=d0(q,n); d/=np.linalg.norm(d); c=rng.integers(0,2 if Tn else 3) if c is None else c; ph=rng.random()*6.28; tr=rng.choice([-1,1])*rng.uniform(2.6,4.2); o=len(HP); tw=rng.normal(0,.35); fl=rng.random()<.5
    for i in range(seg+1):
        t=i/seg; l,n,h=skull(p); need=lift*t if t<.5 else lift*.5+ (lift*.4)*(t-.5)*2
        if h<need and not mouthy(p+n*(need-h)): p=p+n*(need-h)
        out=(p-C0); out/=np.linalg.norm(out); sd=np.cross(d,out); sd/=max(np.linalg.norm(sd),1e-6); sd=sd*np.cos(tw)+np.cross(d,sd)*np.sin(tw); ww=w*(1-.35*t*t)
        nn=np.cross(sd,d); nn=nn if nn@out>0 else -nn; nn=nn*.45+out*.75; nn/=np.linalg.norm(nn)
        cu=(np.cos(ph+t*tr*2)*np.cross(d,out)+np.sin(ph+t*tr*2)*out)*curl*min(1,t*3) if curl else 0
        for s in(-1,1):
            HP.append(p+cu+sd*s*ww/2); u=(c+(.5+.47*s*(-1 if fl else 1)))/4; HU.append((u,1-(.004+t*.74))); sn=nn+sd*s*.45; HN.append(sn/np.linalg.norm(sn)); b0,b1,k=bone(t); v=np.zeros(len(BONES)); v[ix[b0]]=1-k; v[ix[b1]]+=k; HW.append(v); HC_.append(col*(tone*(.86+.14*min(1,t*2.2))))
        if i<seg: a=o+i*2; HT.extend([(a,a+1,a+2),(a+1,a+3,a+2)])
        d=d*.55+field(p,d,t,n)*.45; d/=np.linalg.norm(d); q_=p+d*ln/seg*(1 if p[2]>stop else .12); p=p if mouthy(q_) else q_

def lock(q,ln,w,th,seg,d0,field,lift,col,tone,bone=lambda t:('head','hairA',0),sides=6,tip=.12,flat=0,curl=0,turns=3.2,stop=-9,blunt=0): # one sculpted lock of hair: a leaf with a thick middle and a pointed end
    CARD.append(-len(HT)-1); l,n,_=skull(q); p=q-n*.004; d=d0(q,n); d/=np.linalg.norm(d); o=len(HP); LOCK[len(CARD)-1]=(o,seg,sides,flat); ph,tr=rng.random()*6.28,rng.choice([-1,1])*turns*rng.uniform(.8,1.2)
    for i in range(seg+1):
        t=i/seg; l,n,h=skull(p); need=lift*min(1,t*3)
        if h<need and t>0 and not mouthy(p+n*(need-h)): p=p+n*(need-h)
        out=(p-C0); out/=np.linalg.norm(out); sd=np.cross(d,out); sd/=max(np.linalg.norm(sd),1e-6); nn=np.cross(sd,d); nn=nn if nn@out>0 else -nn; pr=np.interp(t,[0,.12,.38,.7,.9,1],[.60,.88,1,.62,.24,tip*.2]) if not blunt else np.interp(t,[0,.2,.6,.93,1],[.6,.9,1,.92,.5]); cu=(np.cos(ph+t*tr*2)*sd+np.sin(ph+t*tr*2)*nn)*curl*min(1,t*3)
        for k in range(sides+1):
            a=2*np.pi*k/sides if not flat else np.pi/2+np.pi*k/sides; x_,y_=np.sin(a),-np.cos(a); y2=y_*(1 if y_>0 else .55); HP.append(p+cu+sd*x_*w/2*pr+nn*y2*th/2*pr); m=sd*x_*th+nn*y_*w; m=m/np.linalg.norm(m)*.8+out*.35; HN.append(m/np.linalg.norm(m)); u=k/sides; u=abs(u*2-1); u=1-u; HU.append(((2+.04+.46*(x_+1))/4,1-(.01+t*.72))); b0,b1,kk=bone(t); v=np.zeros(len(BONES)); v[ix[b0]]=1-kk; v[ix[b1]]+=kk; HW.append(v); HC_.append(col*tone*(.50+.50*min(1,t*2.0))*(.62+.38*np.clip(y_+.6,0,1)))
        if i<seg:
            for k in range(sides): a=o+i*(sides+1)+k; b=a+sides+1; HT.extend([(a,a+1,b),(a+1,b+1,b)])
        d=d*.5+field(p,d,t,n)*.5; d/=np.linalg.norm(d); q_=p+d*ln/seg*(1 if p[2]>stop else .10); p=p if mouthy(q_) else q_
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
        for q in roots([135,70][ly],Z(lambda q:(not istop(q) or q[1]>C0[1]+.05*HS) and not (1.05<abs(az(q))<1.9 and q[2]<Hz-.088*HS) and q[2]>Hz-line(az(q))+.004+.012*ly,.0115+.002*ly)): lock(q,rng.uniform(.036,.050)*HS*(1.5 if q[2]>Hz-.09*HS else .78),rng.uniform(.018,.024)*HS*(1.35 if q[2]>Hz-.09*HS else 1),.0065*HS,3,side0,sidef,.0065+.004*ly,pick(),rng.uniform(.70,.95),sides=3,flat=1)
    for q in roots(44,Z(lambda q:.7<abs(az(q))<2.4 and Hz-.095*HS<q[2]<Hz-.022*HS and abs(q[0])>.040*HS,.012)): lock(q,rng.uniform(.060,.080)*HS,rng.uniform(.024,.034)*HS,.008*HS,4,side0,sidef,.013,pick(),rng.uniform(.66,.9),sides=3,flat=1) # the brushed back band under the quiff
    rng=np.random.default_rng(int(os.environ.get('QSEED','4'))) # the quiff has a seed of its own, so nothing else can change his hair
    def top0(q,n): f=front(q); return n*(.8+.5*f)+Y*(.55-1.05*f)-X_*.18*f
    def topf(p,d,t,n): return Y*(1.15 if t>.20 else .1)+UP*(.95-2.0*t)+X_*(.70*(t>.15)+.10*np.sign(p[0]))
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
            f=front(q); tw=rng.normal(0,.16); fd=lambda p,d,t,n,tw=tw:topf(p,d,t,n)+X_*tw+Y*abs(tw)*.4; k_=.78 if j_ else 1; lock(q+rng.normal(0,.004,3)*[1,1,0],(.078+.112*f**1.1)*HS*rng.uniform(.84,1.10),rng.uniform(.042,.056)*HS*(.55 if j_ else 1),(.0075+.003*f)*HS,7,top0,fd,.012+.014*f+.007*j_,red*.45+red2*.55+(red2-red)*rng.uniform(-.18,.25),rng.uniform(.88,1.06)*(1.0 if j_ else .86),bn,sides=5 if not j_ else 3,flat=j_)
    for q in roots(24,Z(lambda q:istop(q),.004)): f=front(q); card(q,(.065+.085*f)*HS,rng.uniform(.008,.013),6,top0,topf,.024+.012*f,pick(),rng.uniform(.8,1.1),bn) # a few loose hairs
    for q in roots(70,Z(lambda q:abs(q[2]-(Hz-line(az(q))))<.010 and abs(az(q))>2,.004)): card(q,.020*HS,.010,2,side0 if not istop(q) else top0,sidef,.003,pick(),.7)
elif KID=='milo': # a storm of fat curls, blown one way
    c1,c2=lin('#3f2616')**2.2,lin('#85572f')**2.2; wind=np.array([-.55,.25,.1]); bn=lambda t:('head','hairA',min(1,t)*.6); pick=lambda k=1:c1+(c2-c1)*np.clip(rng.normal(.5,.2),0,1)*k
    Pv,Tv=scalp(lambda Pv,d:.006+.012*np.clip((Pv[:,2]-(Hz-.13*HS))/.10,0,1),1,.004); solid(Pv,Tv,c1*.5,wv(0,.0)); rng=np.random.default_rng(int(os.environ.get('QSEED','1')))
    def d0(q,n): return n*.9+UP*.25+rng.normal(0,.30,3)
    def fl(p,d,t,n): return d*.45+n*(.55-1.1*t)+wind*(.4+t)-UP*(.45*t)
    for q in roots(95,Z(lambda q:q[2]<Hz-.07*HS and not (1.05<abs(az(q))<1.9 and q[2]<Hz-.115*HS),.0125)): lock(q,rng.uniform(.040,.055)*HS,rng.uniform(.018,.024)*HS,.011*HS,4,lambda q,n:n*.5+wind*.6-UP*.4,lambda p,d,t,n:d*.4-UP*.5+wind-n*.1,.008,pick(.8),rng.uniform(.62,.86),bn,sides=3,flat=1,curl=.004*HS,turns=2)
    for ly in range(2):
        for q in roots([82,70][ly],Z(lambda q:q[2]>Hz-line(az(q))+.008 and q[2]>Hz-.115*HS,[.016,.019][ly])): h=np.clip((q[2]-(Hz-.14*HS))/(.12*HS),0,1); lock(q,(.056+.044*h)*HS*rng.uniform(.85,1.2),rng.uniform(.022,.029)*HS,rng.uniform(.018,.023)*HS,9,d0,fl,.010+.016*ly*h,pick(),rng.uniform(.80,1.1)*(.84+.16*ly),bn,sides=4,curl=rng.uniform(.013,.018)*HS,turns=4.3,blunt=1)
    for q in roots(26,Z(lambda q:q[2]>Hz-line(az(q))+.012,.006)): card(q,.085*HS*rng.uniform(.8,1.2),.012*HS,7,d0,fl,.022,pick(),rng.uniform(.7,1.1),bn,None,.010*HS)
elif KID=='sage': # a cloud of small curls, tied back from her face with a green scarf
    c1,c2=lin('#38231c')**2.2,lin('#8f6049')**2.2; pick=lambda:c1+(c2-c1)*np.clip(rng.normal(.45,.22),0,1)
    def th(Pv,d): a=np.arctan2(d[:,2],-d[:,1]); back=np.clip((a-1.0)/.55,0,1); back=back*back*(3-2*back); return HS*(.010+.080*back*(1-.35*np.clip(-d[:,2],0,1))+.004*np.sin(d[:,0]*17+3)*back+.004*np.sin(d[:,2]*19)*back)
    Pv,Tv=scalp(th); solid(Pv-(Pv-C0)*.065,Tv,c1*1.0,wv(0,.35)); N_=vnormals(Pv,Tv); a_=np.linalg.norm(np.cross(Pv[Tv[:,1]]-Pv[Tv[:,0]],Pv[Tv[:,2]]-Pv[Tv[:,0]]),axis=1); Pts=[]
    for i in rng.choice(len(Tv),4000,p=a_/a_.sum()):
        b=rng.dirichlet((1,1,1)); p=b@Pv[Tv[i]]
        if all(np.linalg.norm(p-o)>.0176*HS for o in Pts): Pts.append(p)
    print('curls',len(Pts))
    for p in Pts: # each a plump little comma of hair
        out=p-C0; h=np.linalg.norm(out); out/=h; big=np.clip((h/HS-.10)/.05,.45,1); u=np.cross(out,rng.normal(size=3)); u/=np.linalg.norm(u); v=np.cross(out,u); R=.0168*HS*big*rng.uniform(.85,1.2); r=.0132*HS*big; seg,sd=4,3; L=rng.uniform(3.6,4.8); c_=pick(); tn=rng.uniform(.8,1.12); o=len(HP); CARD.append(-len(HT)-1); LOCK[len(CARD)-1]=(o,seg,sd,0)
        for g in range(seg+1):
            t=g/seg; a=t*L; cc=p+(u*np.cos(a)+v*np.sin(a))*R+out*(.008+.007*t)*HS; tg=-u*np.sin(a)+v*np.cos(a); s1=np.cross(tg,out); pr=np.interp(t,[0,.2,.7,1],[.55,1,.85,.2])
            for k in range(sd+1): b=2*np.pi*k/sd; m=s1*np.sin(b)+out*-np.cos(b); HP.append(cc+m*r*pr); nn=m*.75+out*.5; HN.append(nn/np.linalg.norm(nn)); HU.append(((2+.04+.46*(np.sin(b)+1))/4,1-(.05+t*.5))); HW.append(wv(0,.35+.25*big)); HC_.append(c_*tn*(.45+.55*np.clip(.5-np.cos(b)*.6,0,1)))
        for g in range(seg):
            for k in range(sd): a=o+g*(sd+1)+k; b=a+sd+1; HT.extend([(a,a+1,b),(a+1,b+1,b)])
    for q in roots(64,Z(lambda q:q[1]<C0[1]-.015*HS,.0115)): lock(q,rng.uniform(.045,.060)*HS,.017*HS,.007*HS,3,lambda q,n:Y+UP*.6+n*.1,lambda p,d,t,n:Y*.9+UP*.2-n*.2,.005,pick(),rng.uniform(.7,.95),sides=3,flat=1) # combed back under it
else: # ivy: heavy, straight, black, over one eye
    c1,c2=lin('#1b1826')**2.2,lin('#4c4668')**2.2; pick=lambda:c1+(c2-c1)*np.clip(rng.normal(.45,.2),0,1); cutz=EC[2]-.088*HS; brow=EC[2]+.018*HS; tall=lambda t:('head','hairB',.55*max(0,t-.35)/.65)
    Pv,Tv=scalp(lambda Pv,d:.006*np.ones(len(Pv)),1,.003); solid(Pv,Tv,c1*.5,wv(0,.0)); rng=np.random.default_rng(int(os.environ.get('QSEED','1')))
    def dn(q,n): o=q-(C0+np.array([0,.005,.09*HS])); o[2]=0; o/=max(np.linalg.norm(o),1e-6); return o*.8+n*.30-UP*.25
    def fall(p,d,t,n):
        a=np.clip((Hz-.075*HS-p[2])/(.05*HS),0,1); o=p-C0; o[2]=0; o/=np.linalg.norm(o); q=d-n*(d@n)*.6; return q*(1-a)*.8-UP*(.55+.9*a)+o*.10*(1-a)-o*.13*a
    side=lambda q:abs(az(q))>.95
    for ly in range(3):
        for q in roots([46,42,30][ly],Z(lambda q:side(q) and q[2]>Hz-[.15,.10,.060][ly]*HS,[.017,.019,.021][ly])): z1=cutz+rng.normal(0,.004)-.012*np.cos(az(q)); lock(q,(q[2]-z1)*1.20+.02,rng.uniform(.034,.046)*HS,.009*HS,7,dn,fall,.008+.008*ly,pick(),rng.uniform(.82,1.08)*(.74+.13*ly),tall,sides=3,flat=1,stop=z1,blunt=1)
    for ly in range(2): # the fringe: brow length on her right, past the eye on her left
        for q in roots([20,17][ly],Z(lambda q:abs(az(q))<1.0 and q[1]<C0[1]+.02 and q[2]>Hz-.07*HS,.0125)): k=np.clip((q[0]+.012)/.05,0,1); z1=brow*(1-k)+(EC[2]-.014*HS)*k+rng.normal(0,.003); lock(q,(q[2]-z1)*1.16+.012,rng.uniform(.026,.034)*HS,.008*HS,6,lambda q,n:-Y*.8+n*.45+X_*.35*(q[0]>-.02),lambda p,d,t,n:(d-n*(d@n)*.5)*.6-UP*(.5+.9*t)-Y*.45*(1-t)+X_*.16*(1-t)*(p[0]>-.02),.010+.007*ly,pick(),rng.uniform(.85,1.1)*(.82+.14*ly),lambda t:('head','hairB',.25*t),sides=3,flat=1,stop=z1,blunt=.5)
    for q in roots(40,Z(lambda q:side(q) and q[2]>Hz-.12*HS,.006)): z1=cutz+rng.normal(-.004,.006); card(q,(q[2]-z1)*1.2+.02,.010*HS,7,dn,fall,.024,pick(),rng.uniform(.8,1.1),tall,None,0,z1) # loose hairs
    bc=np.array([0,C0[1]+.045*HS,Hz+.024*HS]); R=.040*HS; na,nb_=12,8; Bp=[bc+R*.90*np.array([np.sin(v)*np.cos(u),np.sin(v)*np.sin(u),np.cos(v)*.9]) for v in np.linspace(.05,np.pi-.05,nb_) for u in np.linspace(0,2*np.pi,na,endpoint=False)]; Bt=[t for i in range(nb_-1) for k in range(na) for t in((i*na+k,(i+1)*na+k,i*na+(k+1)%na),(i*na+(k+1)%na,(i+1)*na+k,(i+1)*na+(k+1)%na))]; solid(np.array(Bp),np.array(Bt),c1*.6,wv(0,.3))
    for i in range(26): # the knot: fat straps wound round it
        ax_=rng.normal(size=3)*[.7,.7,1]; ax_/=np.linalg.norm(ax_); u=np.cross(ax_,rng.normal(size=3)); u/=np.linalg.norm(u); v=np.cross(ax_,u); L=rng.uniform(1.6,2.6); w=rng.uniform(.018,.026)*HS; h=rng.uniform(-.5,.5); cc=pick()*rng.uniform(.8,1.1); seg,sd=7,3; o=len(HP); CARD.append(-len(HT)-1); LOCK[len(CARD)-1]=(o,seg,sd,1)
        for g in range(seg+1):
            t=g/seg; a=t*L; ct=(u*np.cos(a)+v*np.sin(a))*np.sqrt(1-h*h)+ax_*h; pr=np.interp(t,[0,.2,.8,1],[.25,1,1,.25]); r_=R*(.94+.05*(i%3)/2)
            for k in range(sd+1): b=np.pi/2+np.pi*k/sd; x_,y_=np.sin(b),-np.cos(b); HP.append(bc+ct*(r_+y_*.007*HS*pr)+ax_*x_*w/2*pr); nn=ct*(.4+y_)+ax_*x_*.8; HN.append(nn/np.linalg.norm(nn)); HU.append(((2+.04+.46*(x_+1))/4,1-(.05+t*.7))); HW.append(wv(0,.3)); HC_.append(cc*(.55+.45*y_))
        for g in range(seg):
            for k in range(sd): a=o+g*(sd+1)+k; b=a+sd+1; HT.extend([(a,a+1,b),(a+1,b+1,b)])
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
solids=[(p['P'],p['T']) for p in parts if p['name'] not in('eye','teeth','hand','mouth')]; solids.append((HP,HT[rng.random(len(HT))<.5]))
def rows(sheet):
    A=dict(P=[],N=[],U=[],T=[],W=[],col=[],surf=[]); M={k:[] for k in M0}; o=0
    for p in parts:
        if (p['name'] if p['name']=='hand' else p['sheet'])!=sheet: continue # hands on their own: they have no muscles in the face
        px=p['V'].reshape(-1,2)/S; UV=np.c_[px[:,0],px[:,1]]; tri=np.arange(len(p['T'])*3).reshape(-1,3); N=vnormals(p['P'],p['T'])
        ao=occlusion(p['P'],N,solids if p['name']!='legs' else [(q['P'],q['T']) for q in parts if q['name'] in('legs','shoes')]) if p['name'] not in('eye','teeth','mouth') else np.full(len(p['P']),.8 if p['name']=='eye' else .69); ao=np.clip(ao*1.45,0,1)**1.2
        v,u,t=split(p['P'],UV,p['T'],tri); PART.setdefault(sheet,[]).append((p['name'],p['P'][v],u,t,o)); A['P'].append(p['P'][v]); A['N'].append(N[v]); A['U'].append(u); A['T'].append(t+o); A['W'].append(p['W'][v]); A['col'].append(np.repeat(ao[v][:,None],3,1)*p['col'][v]); s=p['surf']; A['surf'].append(np.tile([s[0],s[1],s[2],s[3]/4],(len(v),1))); o+=len(v)
        for k in M: M[k].append(p['morph'][k][v] if p['morph'] else np.zeros((len(v),3)))
        print(sheet,p['name'],len(v),len(t))
    return {k:np.concatenate(v) for k,v in A.items()},{k:np.concatenate(v) for k,v in M.items()}
for sheet in('skin','hand','cloth'):
    A,M=rows(sheet); O.mesh(sheet,c3(A['P']),c3(A['N']),A['U'],A['T'],A['W'],A['col'],A['surf'],{k:c3(D) for k,D in M.items()} if sheet=='skin' else None)
O.mesh('hair',c3(HP),c3(HN),np.c_[HU[:,0],1-HU[:,1]],HT,HW,HC_,np.tile([0,.66,0,1.],(len(HP),1)),None)
PP,NN,UU,TT,CC,SS=[],[],[],[],[],[]; MM={k:[] for k in M0}; o=0; hw=np.zeros(len(BONES)); hw[ix['head']]=1 # brows and lashes apart from the hair: only they move with the face, and hair is a lot of points to carry twenty muscles for
for p,u,t,m,col,sc in fr_parts: PP.append(p+np.array([0,-.0006,0])); q=p-hc; q[:,2]*=.3; NN.append(q/np.linalg.norm(q,axis=1,keepdims=True)); UU.append(np.c_[u[:,0],1-u[:,1]]); TT.append(t+o); CC.append(col); SS.append(np.tile([0,.7,0,1.],(len(p),1))); [MM[k].append(m[k]) for k in M0]; o+=len(p)
O.mesh('brow',c3(np.concatenate(PP)),c3(np.concatenate(NN)),np.concatenate(UU),np.concatenate(TT),np.tile(hw,(o,1)),np.concatenate(CC),np.concatenate(SS),{k:c3(np.concatenate(v)) for k,v in MM.items()}); TT=[HT]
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
def pieces(Pv,u,t): # which island of the texture each corner lies on
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _,w=np.unique(np.c_[Pv,u].round(5),axis=0,return_inverse=True); w=w.reshape(-1); e=np.concatenate([t[:,:2],t[:,1:]]); return connected_components(coo_matrix((np.ones(len(e)),(w[e[:,0]],w[e[:,1]])),shape=(w.max()+1,)*2),directed=False)[1][w]
def resew(a,b,c_,d,Pv,wP,wi,u,sc,isl,wt): # each point of the lighter shape moves to ONE old point, whichever way its seams face, so no gap opens between neighbours, and the
    # three corners of a triangle stay on one piece of the painted cloth, or a leather label smears over the jeans
    has=[[] for _ in wP]; [has[w].append(i) for i,w in enumerate(wi)]; has=[np.array(h) for h in has]; near=cKDTree(wP).query(a,k=min(24,len(wP)))[1]; na=vnormals(a,c_); nw=vnormals(wP,wt); on=[set(isl[h]) for h in has]
    _,q=cKDTree(np.c_[Pv,u*sc*3]).query(np.c_[a[c_].reshape(-1,3),b[d].reshape(-1,2)*sc*3]); q=isl[q].reshape(-1,3); face=np.where(q[:,1]==q[:,2],q[:,1],q[:,0]); cs=[{} for _ in a]
    for vs,us,f in zip(c_,d,face):
        for v,x in zip(vs,us): cs[v][f]=x
    to=np.zeros(len(a),int)
    for i,cu in enumerate(cs):
        if cu: to[i]=min(near[i],key=lambda w:np.linalg.norm(wP[w]-a[i])+.05*(1-nw[w]@na[i])+np.mean([sc*np.linalg.norm(u[has[w]][isl[has[w]]==f]-b[x],axis=1).min() if f in on[w] else .15 for f,x in cu.items()]))
    R=[]; lost=0
    for vs,us,f in zip(c_,d,face):
        r=[]; S=[on[to[v]] for v in vs]; both=S[0]&S[1]&S[2]
        if f not in both and both: f=min(both,key=lambda k:sum(np.linalg.norm(u[has[to[v]]][isl[has[to[v]]]==k]-b[x],axis=1).min() for v,x in zip(vs,us)))
        for v,x in zip(vs,us):
            h=has[to[v]]; h=h[isl[h]==f]
            if not len(h): g=np.where(isl==f)[0]; h=g[[np.linalg.norm(Pv[g]-wP[to[v]],axis=1).argmin()]]; lost+=1
            r.append(h[np.linalg.norm(u[h]-b[x],axis=1).argmin()])
        R.append(r)
    print('  corners moved off their point',lost); return np.array(R)
def fewer(sheet,q):
    R=[]
    for name,Pv,u,t,o in PART[sheet]:
        k=q[name] if name in q else q['*']
        if k==0 or len(t)<60: R.append(t+o) if k else None; continue
        wP,wi=np.unique(Pv.round(6),axis=0,return_inverse=True); wi=wi.reshape(-1); f_=np.sort(wi[t],1); ok=(f_[:,0]!=f_[:,1])&(f_[:,1]!=f_[:,2]); _,g1=np.unique(f_,axis=0,return_index=True); g1=np.sort(g1[ok[g1]]); print('fewer',name,len(t),len(g1),k,flush=True); a,b,c_,d=decimate(wP,wi[t][g1],u,t[g1],k); sc=.12 if sheet!='cloth' else .3; n=resew(a,b,c_,d,Pv,wP,wi,u,sc,pieces(Pv,u,t),wi[t][g1]); n=n[(n[:,0]!=n[:,1])&(n[:,1]!=n[:,2])&(n[:,0]!=n[:,2])]; R.append(n+o)
    return np.concatenate(R)
def wisps(k):
    T_=np.concatenate(TT); st=[abs(c)-(c<0) for c in CARD]+[len(HT)]; keep=[]; r4=np.random.default_rng(2)
    for i,c in enumerate(CARD):
        if i in LOCK: # the same lock with fewer rings and sides
            a,g,sd,fl=LOCK[i]; C_=list(range(0,sd,2))+[sd] if k>.3 or sd>3 else [0,sd//2+1,sd]; C_=C_ if k>.3 else [0,sd//2,sd] if not fl and sd>3 else [0,sd]; R_=sorted({0,g//2,g} if k<.3 else {*range(0,g,2),g}); keep.append(np.array([t for r0,r1 in zip(R_,R_[1:]) for x,y in zip(C_,C_[1:]) for t in((a+r0*(sd+1)+x,a+r0*(sd+1)+y,a+r1*(sd+1)+x),(a+r0*(sd+1)+y,a+r1*(sd+1)+y,a+r1*(sd+1)+x))])); continue
        if c<0 or r4.random()<k: keep.append(T_[st[i]:st[i+1]])
    return np.concatenate(keep)
for sheet,(m1,m2) in dict(skin=(dict([('*',.42),('head',.40),('teeth',.35),('eye',.7)]),dict([('*',.12),('head',.13),('teeth',0),('eye',.3)])),hand=({'*':.30},{'*':.12}),cloth=({'*':.45,'legs':.30,'shoes':.35},{'*':.22,'legs':.2,'shoes':.16,'tee':.2})).items(): O.lod(sheet,[fewer(sheet,m1),fewer(sheet,m2)])
O.lod('hair',[wisps(.5),wisps(.24)])
def clipz(): # the front of the jacket beside the zip, for things clipped to it
    j=[p for p in parts if p['name']=='jacket'][0]['P']; z=J['spine_03'][2]+.075; k=(np.abs(j[:,0]-.10)<.035)&(np.abs(j[:,2]-z)<.05)&(j[:,1]<hc[1]+.03); return [.10,fz(z),j[k][:,1].min()] if k.any() else [0,0,-.158]
O.h['marks'].update(ear=[round(float(v),4) for v in (C3@np.array([np.abs(Pbody[Tb].reshape(-1,3)[np.abs(Pbody[Tb].reshape(-1,3)[:,2]-(EC[2]-.02))<.02][:,0]).max(),hc[1]+.01,EC[2]-.02])-np.array([0,sole+drop,0]))],neckY=fz(NECK),clip=[round(float(v),4) for v in clipz()],neckZ=0,hem=fz(hem),bun=fz(Hz+.024*HS))
hp_=[p['P'] for p in parts if p['name']=='head'][0]; NC=[]
for dz in(-.05,-.03,-.01,.01): q=hp_[(np.abs(hp_[:,2]-NECK-dz)<.012)]; NC.append([*(C3@(np.array([0,(q[:,1].min()+q[:,1].max())/2,NECK+dz])-J['spine_03'])).round(4).tolist(),round(float(np.abs(q[:,0]).max()),4),round(float(np.ptp(q[:,1])/2),4)] if len(q) else None)
O.h['marks']['throat']=NC; print('throat',NC)
O.save(W+KID+'.kid')
import shutil; D=os.environ.get('KIDS_OUT',W+'out')+'/'; os.makedirs(D,exist_ok=True); shutil.copy(W+KID+'.kid',D+KID+'.kid')
for a in('skin','cloth','clothn'): Image.open(W+f'{KID}-{a}.png').save(D+f'{KID}-{a}.webp',quality=86 if a!='clothn' else 88,method=6)
print('files',{f:os.path.getsize(D+f) for f in os.listdir(D) if f.startswith(KID)},time.time()-t0)
