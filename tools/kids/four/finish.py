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
HB=json.load(open(W+KID+'-hairbox.json')); HULL=json.load(open(W+KID+'-hull.json')); UB=lambda x,y:((512+x)/1024,1-(424+y)/1024); OPQ=UB(507,551)
_a=np.arange(-90,271,5); _g=lambda v,deg:np.interp((np.asarray(deg)+90)%360-90,_a,HULL[v]); from scipy.ndimage import median_filter as mf1
def _side(f,lo): # radius against height angle; below `lo` degrees the picture shows face or cloth there, so the last good number holds
    e=np.arange(-90,91,5.); v=np.array([f(x) for x in e]); v=mf1(v,3); v[e<lo]=v[e>=lo][0]; return e,v
E_=dict(milo=(-35,15,-40),sage=(-10,45,-25),dex=(0,25,-35),ivy=(-40,10,-40))[KID] # sides, front, back
RX=_side(lambda e:np.median([_g('front',e),_g('front',180-e),_g('back',e),_g('back',180-e)]),E_[0]); RF=_side(lambda e:np.median([_g('left',180-e),_g('right',e)]),E_[1]); RB=_side(lambda e:np.median([_g('left',e),_g('right',180-e)]),E_[2])
def hull(d): # how far out the hair goes in this direction, from the pictures
    e=np.degrees(np.arcsin(np.clip(d[2],-1,1))); h=d[0]**2+d[1]**2+1e-9; wx=d[0]**2/h; return wx*np.interp(e,*RX)+(1-wx)*np.interp(e,*(RF if d[1]<0 else RB))
unit=lambda v:v/max(np.linalg.norm(v),1e-9)
def _rs(d): h_=tree.ray_cast(Vector(C0+d*.5),Vector(-d)); return np.linalg.norm(np.array(h_[0])-C0) if h_[0] is not None else .1
def rskull(d): # an ear is not part of the skull
    r=_rs(d); h=np.hypot(d[0],d[1]); return min(r,1.03*_rs(unit(np.array([d[0]/h*.94,d[1]/h*.94,.34])))) if d[2]<.30 and h>.3 and 1.1<abs(np.arctan2(d[0],-d[1]))<2.4 else r
def pts(P): v=np.array(P)-C0; r=np.linalg.norm(v,axis=1); return v/r[:,None],r
def bez(a,b,c,n): t=np.linspace(0,1,n+1)[:,None]; return (1-t)**2*a+2*t*(1-t)*b+t*t*c
if KID=='ivy': # the knot on top is not the shape of her head
    _t=rskull(np.array([0,0,1.]))+.030*HS; _w=lambda R_:(R_[0],np.where(R_[0]>38,R_[1][list(R_[0]).index(35)]+(_t-R_[1][list(R_[0]).index(35)])*np.clip((R_[0]-35)/45,0,1)**.8,R_[1])); RX,RF,RB=_w(RX),_w(RF),_w(RB)
if KID=='dex': hull=lambda d:rskull(d)+HS*(.017-.010*np.clip((abs(d[0])-.45)/.35,0,1)*np.clip((.48-d[2])/.3,0,1)+.013*np.clip(d[1]+.2,0,1)+.022*np.clip(d[2]-.2,0,1)) # close at the sides
print('hull',[round(float(hull(np.array(v,float)/np.linalg.norm(v))),3) for v in((0,0,1),(1,0,0),(0,1,0),(0,-1,1),(1,0,1))])
def strip(D,Rd,w,box,col,bone,roll=0.,nmix=.5,bow=.0,flip=None): # a card along a path given as directions from the middle of the skull and distances out
    o=len(HP); n=len(D); CARD.append(len(HT)); x,y,bw,bh=HB[box]; P_=C0+D*Rd[:,None]; tg=np.gradient(P_,axis=0); flip=rng.random()<.5 if flip is None else flip; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P_,axis=0),axis=1))]; L/=L[-1]
    for i in range(n):
        t=L[i]; d=unit(tg[i]); out=D[i]; sd=unit(np.cross(d,out)); up=unit(np.cross(sd,d)); up=up if up@out>0 else -up; r=roll if np.isscalar(roll) else roll[i]; sd=sd*np.cos(r)+up*np.sin(r); nn=unit(up*nmix+out*(1-nmix)); ww=w if np.isscalar(w) else w[i]
        for s in(-1,1):
            HP.append(P_[i]+sd*s*ww/2-up*bow*ww); HU.append(UB(x+bw*(.5+.5*s*(-1 if flip else 1)),y+bh*t)); HN.append(unit(nn+sd*s*.35)); b0,b1,k=bone(t); v=np.zeros(len(BONES)); v[ix[b0]]=1-k; v[ix[b1]]+=k; HW.append(v); HC_.append(np.array(col)*np.ones(3)*(.62+.38*min(1,t*2.2)))
        if i<n-1: a=o+i*2; HT.extend([(a,a+1,a+2),(a+1,a+3,a+2)])
def slerp(a,b,t): w=np.arccos(np.clip(a@b,-1,1)); return a if w<1e-5 else unit((np.sin((1-t)*w)*a+np.sin(t*w)*b)/np.sin(w))
def grow(d0,g,ln,seg,layer,ease=.6,r0=None,sag=0.): # from the skull at d0 out to its layer, drifting along g for ln metres
    D=[]; Rd=[]; d=unit(d0); r=rskull(d)-.004 if r0 is None else r0
    for i in range(seg+1):
        t=i/seg; H_=hull(d); rs=max(rskull(d)-.002,0) if i else r; D.append(d); Rd.append(max(rs+(H_*layer-rs)*min(1,t**ease),rs+.004 if i else 0)); g_=(g(t,d) if callable(g) else g)-UP*sag*t; g_=g_-d*(g_@d); d=unit(d+g_*ln/seg/max(Rd[-1],.05))
    return np.array(D),np.array(Rd)
def shell(k,cond,col,bone,smooth_=0,tex=None): # the dark inside: the skull pushed out under all that hair
    kp=np.array([p[2]>Hz-line(az(p))+.002 and cond(unit(p-C0)) for p in Hp]); T_=Ht[kp[Ht].all(1)]; Pv,Tv,_=compact(Hp,T_); q=np.array([np.clip((p[2]-(Hz-line(az(p))))/(.045*HS),0,1) for p in Pv]); d=Pv-C0; l=np.linalg.norm(d,axis=1); d/=l[:,None]; h=np.array([hull(x) for x in d]); r=np.maximum(l+.003,l+(h*k-l)*q**.7); solid(C0+d*r[:,None],Tv,col,bone)
    if tex: # strands on it too, running the way they grow
        x,y,bw,bh=HB[tex]; tw=lambda a:np.abs((a%2)-1); u=tw(np.arctan2(d[:,0],-d[:,1])*2.6); v=tw(np.arccos(np.clip(d[:,2],-1,1))*.9); HU[-len(d):]=[UB(x+bw*(.30+.40*a),y+bh*(.06+.50*b)) for a,b in zip(u,v)]
def scatter(n,ok,gap): # directions spread over the head
    out=[]; tr=0
    while len(out)<n and tr<n*400:
        tr+=1; d=unit(rng.normal(size=3)); 
        if ok(d) and all(d@o<np.cos(gap) for o in out): out.append(d)
    print('  spread',len(out),'of',n); return out
hz=lambda d:(C0+d*rskull(d))[2]-(Hz-line(az(C0+d))) # metres above the hairline
aa=lambda d:abs(np.arctan2(d[0],-d[1])); rng=np.random.default_rng(int(os.environ.get('QSEED','2')))
if KID=='milo': # springy ringlets of every size, falling where they like
    clear=lambda d:(aa(d)<.95 and d[2]<.36) or (aa(d)<1.98 and d[2]<-.10) or (aa(d)<2.15 and d[2]<-.42)
    bn=lambda t:('head','hairA',min(1,t)*.6); shell(.74,lambda d:not clear(d) and (aa(d)>1.9 or hz(d)>.012),(.16,.13,.12),wv(0,.15))
    ok=lambda d:hz(d)>.004 and not (.95<aa(d)<1.75 and hz(d)<.022*HS)
    for ly,(n,gap,layer,w,ln,bx) in enumerate([(110,.18,.84,.070,.10,('s0','s1','s2','r1')),(120,.175,.98,.066,.13,('r0','r0','r1','r2','s0','s1','s2')),(105,.185,1.08,.058,.12,('r0','r1','r2','r3','s1'))]):
        for d in scatter(n,ok,gap):
            a=rng.random()*6.28; e1=unit(np.cross(d,UP+.01)); e2=np.cross(d,e1); g=e1*np.cos(a)+e2*np.sin(a)-UP*.75+np.array([.2,0,0])
            if aa(d)<.8 and d[2]<.75: g=np.array([rng.normal(0,.7)+.2,-.5,-.15 if rng.random()<.5 else .3])
            b=str(rng.choice(bx)); sw=b[0]=='s'; k_=dict(r0=1.15,r1=1.05,r2=.9,r3=.75).get(b,1.55); D,Rd=grow(d,g,ln*rng.uniform(.8,1.2)*(.75 if sw else 1),5 if not sw else 2,layer*rng.uniform(.95,1.05),.5)
            for q in(UP*.6+np.array([rng.normal(0,.8),.3,0]),Y+UP*.3): 
                if any(clear(x) for x in D): D,Rd=grow(d,q,ln*.8,4,layer,.5)
            if any(clear(x) or (aa(x)<2.35 and x[2]<-.50) for x in D): continue
            strip(D,Rd,w*rng.uniform(.9,1.2)*k_,b,rng.uniform(.80,1.2)*[.50,.82,1.12][ly],bn,rng.uniform(-.6,.6) if not sw else rng.uniform(-.25,.25),bow=.06 if sw else 0)
    for d in scatter(26,lambda d:ok(d) and d[2]>-.35 and not (aa(d)<.9 and d[2]<.6),.25): a=rng.random()*6.28; e1=unit(np.cross(d,UP+.01)); e2=np.cross(d,e1); D,Rd=grow(d,(e1*np.cos(a)+e2*np.sin(a))-UP*.4,.085,5,1.17*rng.uniform(.96,1.04),.8,r0=hull(d)*.85); (None if any(clear(x) for x in D) else strip(D,Rd,rng.uniform(.024,.034),str(rng.choice(['r5','r4','r3'])),rng.uniform(.9,1.2),bn,rng.uniform(-.5,.5))) # the ones that spring out
    for x0,x1,z1,rr,w_ in((.012,-.006,.040,.0085,.010),(.060,.056,.050,.007,.009),(-.048,-.058,.054,.0075,.009)): # three that fall on his forehead, each a loose spring
        k=HS/1.3; a0=np.array([x0*k,EC[1]-.018*k,Hz-.052*k]); a1=np.array([x1*k,EC[1]-.030*k,EC[2]+z1*k]); t=np.linspace(0,1,19); ph=t*4.6*np.pi; g_=np.minimum(1,t*4)*rr*k; P_=a0+(a1-a0)*t[:,None]+np.c_[np.cos(ph)*g_,-np.abs(np.sin(ph*.5))*0+np.sin(ph)*g_*.7,np.sin(ph)*g_*.35]; D,Rd=pts(P_); Rd=np.array([max(r,rskull(d)+.006) for d,r in zip(D,Rd)]); strip(D,Rd,w_*k*np.interp(t,[0,.7,1],[1.1,1,.45]),'solid',1.0,bn,0,nmix=.7)
elif KID=='sage': # a cloud of small tight coils, let go behind her scarf
    a_=lambda d:np.arctan2(d[2],-d[1]); ok=lambda d:a_(d)>1.16 or a_(d)<-2.6; bn=lambda t:('head','hairA',.35+.25*t); shell(.80,lambda d:a_(d)>1.10 or a_(d)<-2.55,(.20,.17,.16),wv(0,.35))
    for ly,(n,gap,layer,w,ln,bx) in enumerate([(120,.17,.90,.075,.085,('s0','s1','s2')),(150,.155,.97,.060,.085,('r0','r1','r2','r3','s1','s2')),(130,.17,1.02,.050,.075,('r1','r2','r3','r4','s0'))]):
        for d in scatter(n,ok,gap):
            a=rng.random()*6.28; e1=unit(np.cross(d,UP+.01)); e2=np.cross(d,e1); g=(e1*np.cos(a)+e2*np.sin(a))*.8-UP*.75; b=str(rng.choice(bx)); sw=b[0]=='s'; D,Rd=grow(d,g,ln*rng.uniform(.8,1.2)*(.8 if sw else 1),2 if sw else 3,layer*rng.uniform(.96,1.04),.6,r0=hull(d)*(.80 if not sw else .86))
            if not all(ok(x) for x in D[1:]): D,Rd=grow(d,Y+UP*.4,ln*.7,2,layer,.6,r0=hull(d)*.86)
            strip(D,Rd,w*rng.uniform(.9,1.2)*(1.1 if sw else 1),b,rng.uniform(.78,1.15)*[.55,.85,1.12][ly],bn,rng.uniform(-.5,.5))
    for d in scatter(60,lambda d:hz(d)>.001 and a_(d)<1.2 and a_(d)>.2 and hz(d)<.030*HS,.11): D,Rd=grow(d,Y+UP*.6,.055,2,0,1); strip(D,Rd+.004,.030,str(rng.choice(['r0','r2','r3'])),rng.uniform(.6,.85),lambda t:('head','hairA',0),0) # combed back under it
elif KID=='dex': # swept up and over, with the light in it
    bn=lambda t:('head','hairA',min(1,t*1.1)*.7); b0=lambda t:('head','hairA',.1*t); ear=lambda d,z:1.22<aa(d)<2.3 and z<EC[2]+.024*HS; shell(.955,lambda d:not ear(d,(C0+d*rskull(d))[2]),(.74,.65,.60),wv(0,.0)); near=lambda d:.85<aa(d)<1.95; topz=lambda d:d[2]>.42 and d[1]<.70 and abs(d[0])<.76
    for ly,(n,gap,lift) in enumerate([(250,.09,.985),(230,.095,1.04)]): # short and brushed back at the sides, down at the back
        for d in scatter(n,lambda d:hz(d)>.004+.010*ly+.014*(d[1]>.3) and not (d[2]>.66 and d[1]<.35 and abs(d[0])<.6) and not (1.2<aa(d)<1.85 and hz(d)<.024*HS),gap): f=np.clip((d[1]+.1)/.6,0,1); D,Rd=grow(d,lambda t,q:Y*(1.0-f)-UP*((.35+1.0*f) if not (near(q) and q[2]<.35) else -.05)+X_*.12*rng.normal(),rng.uniform(.055,.075)*(1+.4*(d[2]>.2))*np.clip(hz(d)/.075,.42,1),4,lift*rng.uniform(.985,1.02),.7,r0=hull(d)*.94); (strip if not any((1.10<aa(x)<2.32 and (C0+x*r)[2]<EC[2]+.026*HS) or hz(x)<-.004 for x,r in zip(D,Rd)) else (lambda *a,**k:None))(D,Rd,rng.uniform(.032,.046),str(rng.choice(['r0','r1','r2','r3','s0','s2'])),rng.uniform(.70,1.08)*(.72+.26*ly),b0,rng.uniform(-.12,.12),bow=.05)
    for d in scatter(70,lambda d:.002<hz(d)<.035*HS and aa(d)<1.15,.10): D,Rd=grow(d,UP*1.+Y*.5+X_*.45,rng.uniform(.05,.07),4,1.02,.5,r0=rskull(d)-.002); strip(D,Rd,rng.uniform(.030,.042),str(rng.choice(['s0','s1','s2','s3'])),rng.uniform(.80,1.),b0,rng.uniform(-.2,.2),bow=.04) # combed up from the hairline
    top=scatter(150,lambda d:hz(d)>.002 and topz(d),.10)
    for d in sorted(top,key=lambda d:-d[1]): # the quiff: up off the forehead, over to his left and back, ends flying
        q=C0+d*(rskull(d)-.002); f=np.clip((.40-d[1])/.95,0,1); k=HS/1.3
        for ly in range(2 if rng.random()<.75 else 1):
            h=(.034+.066*f)*(1-.45*(abs(d[0])/.76)**2)*k*rng.uniform(.84,1.08)*(1 if ly==0 else 1.12); dx=(.060+.036*f+.016*ly)*k*rng.uniform(.6,1.12); dy=(.052-.012*f)*k*rng.uniform(.7,1.3); lf=np.clip(-d[0]/.5,0,1); dx*=1-.45*lf; a=q+np.array([-.012*k*f-.022*k*lf+dx*.05,-(.030*f-.006)*k,h*1.25]); e=q+np.array([dx,dy,h*(.80+.18*rng.normal())]); w=(.060 if ly==0 else .042)*k*rng.uniform(.85,1.2); D,Rd=pts(bez(q,a,e,6)); strip(D,Rd,w*np.interp(np.linspace(0,1,7),[0,.4,1],[.75,1,.9]),str(rng.choice(['r0','r1','r2','r3'] if ly==0 else ['r1','r3','r4','r2'])),rng.uniform(.80,1.12)*(.84+.16*ly),bn,rng.uniform(-.45,.45),nmix=.6,bow=.08)
    for x0,x1,dn in((-.20,-.40,.030),(-.10,-.32,.022),(-.30,-.46,.020),(.30,.42,.016)): # a few that fell forward onto the forehead
        d=unit(np.array([x0,-.72,.70])); d1=unit(np.array([x1,-.93,.38])); q=C0+d*(rskull(d)+.012*k); e=C0+d1*(rskull(d1)+.007*k)-UP*dn*.5*k; a=(q+e)/2+np.array([.0,-.034,.030])*k; D,Rd=pts(bez(q,a,e,6)); strip(D,Rd,.030*k*np.interp(np.linspace(0,1,7),[0,.5,1],[.8,1,.7]),'r0',1.0,b0,0,nmix=.6,bow=.08)
else: # straight and heavy, cut in one line, with both eyes clear
    tall=lambda t:('head','hairB',.55*max(0,t-.35)/.65); cutz=C0[2]+min(_g('front',v)*np.sin(np.radians(v)) for v in(-50,-45,-40)); shell(.90,lambda d:1,(.42,.42,.46),wv(0,.0)); print('cut',cutz,EC[2])
    crown=unit(np.array([0,.30,1.])); 
    def fall(ph,layer,z1,seg=9,s0=0.,spread=1.): # from the crown, over the round of the head and down
        out=np.array([np.sin(ph),-np.cos(ph),0.]); D=[]; Rd=[]; hi_e=1.25; 
        for t in np.linspace(s0,1,220): e=hi_e-t*(hi_e+1.05); d=slerp(crown,unit(out*np.cos(e)+UP*np.sin(e)),min(1,t*3.2+.05)) ; r=max(hull(d)*layer,rskull(d)+.004) if e>-.9 else hull(d)*layer; D.append(d); Rd.append(r); 
        D=np.array(D); Rd=np.array(Rd); z=(C0+D*Rd[:,None])[:,2]; k=np.argmax(z<z1) or len(z)-1; P_=(C0+D*Rd[:,None])[:k+1]; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P_,axis=0),axis=1))]; q=np.stack([np.interp(np.linspace(0,L[-1],seg+1),L,P_[:,c]) for c in range(3)],-1); q[-2:,2]=np.minimum(q[-2:,2],q[-3,2]); v=q-C0; r=np.linalg.norm(v,axis=1); return v/r[:,None],r
    for ly,(n,layer,w,bx) in enumerate([(24,.88,.075,('r0','r1')),(27,.94,.066,('r0','r1','r2')),(28,.99,.056,('r0','r1','r2')),(14,1.004,.030,('r3',))]):
        for i in range(n):
            ph=(i+.5+rng.normal(0,.2))/n*2*np.pi; a=abs((ph+np.pi)%(2*np.pi)-np.pi)
            short=a<.83+.02*ly and np.sin(ph)>0 and a>.50 and ly>0 # her left temple, above the eye: closes the gap between fringe and side
            if a<.83+.02*ly and not short: continue
            D,Rd=fall(ph,layer*rng.uniform(.985,1.012),(EC[2]+.030+.05*(.83-a)) if short else cutz+rng.normal(0,.004)-.004*np.cos(a)); strip(D,Rd,w*np.interp(np.linspace(0,1,len(D)),[0,.3,1],[.45,.9,1.12]),str(rng.choice(bx)),rng.uniform(.82,1.1)*(.80+.07*ly),tall,rng.normal(0,.10),bow=.02)
    F0,F1=HS/1.36,EC[2]
    for ly,(n,lift,w) in enumerate([(10,.008,.050),(11,.015,.044),(8,.021,.028)]): # the fringe: parted high on her right, swept across to her left, ending over the brow and past the outside of the eye
        for i in range(n):
            s=np.clip((i+.5+rng.normal(0,.25))/n,0,1); a0=np.array([(-.034+.012*s)*F0,C0[1]-(.070-.035*s)*F0,Hz-.004]); xe=(-.044+.158*s)*F0; ze=F1+np.interp(s,[0,.12,.3,.6,.8,1],[.058,.040,.030,.024,.012,-.030])*F0; ye=np.interp(abs(xe)/F0,[0,.05,.085,.115],[EC[1]-.040*F0,EC[1]-.032*F0,EC[1]+.004*F0,EC[1]+.050*F0]); e=np.array([xe,ye,ze]); m=np.array([(-.034+.075*s**1.2)*F0,EC[1]-(.050-.02*s)*F0,F1+(.090+.030*s)*F0]); D,Rd=pts(bez(a0,m,e,8)); Rd=np.array([max(r,rskull(d)+lift) for d,r in zip(D,Rd)])+lift*.5; strip(D,Rd,w*np.interp(np.linspace(0,1,9),[0,.5,1],[.55,1,.75]),str(rng.choice(['r0','r1','r2'] if ly<2 else ['r3'])),rng.uniform(.85,1.1)*(.80+.10*ly),lambda t:('head','hairB',.25*t),rng.normal(0,.08),bow=.02)
    bc=np.array([0,C0[1]+.045*HS,Hz+.030*HS]); R=.044*HS; na,nb_=12,8; Bp=[bc+R*.86*np.array([np.sin(v)*np.cos(u),np.sin(v)*np.sin(u),np.cos(v)*.9]) for v in np.linspace(.05,np.pi-.05,nb_) for u in np.linspace(0,2*np.pi,na,endpoint=False)]; Bt=[t for i in range(nb_-1) for k in range(na) for t in((i*na+k,(i+1)*na+k,i*na+(k+1)%na),(i*na+(k+1)%na,(i+1)*na+k,(i+1)*na+(k+1)%na))]; solid(np.array(Bp),np.array(Bt),(.4,.4,.44),wv(0,.3)); C1=C0
    for i in range(34): # the knot: hanks wound round it, and a few ends that got away
        ax_=unit(rng.normal(size=3)*[.7,.7,1]); u=unit(np.cross(ax_,rng.normal(size=3))); v=np.cross(ax_,u); L_=rng.uniform(1.6,2.8); h=rng.uniform(-.45,.45); D=np.array([unit((u*np.cos(a)+v*np.sin(a))*np.sqrt(1-h*h)+ax_*h) for a in np.linspace(0,L_,7)]); C0=bc; loose=i>27; strip(D,R*np.linspace(.96,1.30,7) if loose else np.full(7,R*(.93+.09*(i%3)/2))*np.array([.88,1,1.02,1.03,1.02,1,.88]),.010 if loose else rng.uniform(.026,.036)*HS/1.3,'r3' if loose else str(rng.choice(['r0','r1'])),rng.uniform(.85,1.15),lambda t:('head','hairA',.3),0,bow=.03); C0=C1
HP,HN,HU,HW,HC_=map(np.array,(HP,HN,HU,HW,HC_)); HT=np.array(HT); print('hair tris',len(HT),time.time()-t0)
# brows and lashes share the strand sheet
fr_parts=[]
for (o,box,col,sc) in(('lash',HB['lash'],np.ones(3),1),):
    F=fr[o]; P_,U_,T_,L_=F['a']; lo_,hi_=U_[L_].reshape(-1,2).min(0),U_[L_].reshape(-1,2).max(0)
    if LK and o=='brow': continue # painted on, from the picture
    if Tn and o=='brow': # bolder brows
        P_=P_.copy()
        for sg_ in(-1,1): k=P_[:,0]*sg_>0; c_=P_[k].mean(0); P_[k]=c_+(P_[k]-c_)*np.array([1.04,1,Tn.get('brow',1)])+np.array([0,-.0015,.002])
    if Tn and o=='lash': P_=np.array([(lambda l:l+(p-l)*Tn.get('lash',.7))(np.array(tree.find_nearest(Vector(p))[0])) for p in P_])
    if Tn and o=='lash': k=(P_[T_][:,:,2].mean(1)>EC[2]-.004); T_,L_=T_[k],L_[k] # lashes on the upper lid only
    v,u,t=split(P_,U_,T_,L_); u=(u-lo_)/(hi_-lo_); u=np.stack([(512+box[0]+u[:,0]*(box[2]-box[0]))/1024,1-(424+box[1]+(1-u[:,1])*(box[3]-box[1]))/1024],-1); fr_parts.append((P_[v],u,t,{k:D[v] for k,D in F['m'].items()},np.tile(col,(len(v),1)),sc))
# ---------------------------------------------------------------- everything into the game's axes
O=Out(); PART={};  c3=lambda A:A@C3.T
solids=[(p['P'],p['T']) for p in parts if p['name'] not in('eye','teeth','hand','mouth')]; solids.append((HP,HT[rng.random(len(HT))<.5]))
def rows(sheet):
    A=dict(P=[],N=[],U=[],T=[],W=[],col=[],surf=[]); M={k:[] for k in M0}; o=0
    for p in parts:
        if (p['name'] if p['name']=='hand' else p['sheet'])!=sheet: continue # hands on their own: they have no muscles in the face
        px=p['V'].reshape(-1,2)/S; UV=np.c_[px[:,0],px[:,1]]; tri=np.arange(len(p['T'])*3).reshape(-1,3); N=vnormals(p['P'],p['T'])
        ao=occlusion(p['P'],N,(solids[:-1] if p['name']=='head' and LK else solids) if p['name']!='legs' else [(q['P'],q['T']) for q in parts if q['name'] in('legs','shoes')]) if p['name'] not in('eye','teeth','mouth') else np.full(len(p['P']),.8 if p['name']=='eye' else .69); ao=np.clip(ao*1.45,0,1)**1.2; ao=1-(1-ao)*np.clip(1-.75*np.clip((hc[1]-.03*HS-p['P'][:,1])/(.03*HS),0,1)*(p['P'][:,2]>EC[2]-.11*HS),0,1) if LK and p['name']=='head' else ao # the picture has painted the light on the face already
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
for a in('skin','cloth','clothn'): Image.open(W+f'{KID}-{a}.png').save(D+f'{KID}-{a}.webp',quality=86 if a!='clothn' else 88,method=6,exact=True)
print('files',{f:os.path.getsize(D+f) for f in os.listdir(D) if f.startswith(KID)},time.time()-t0)
