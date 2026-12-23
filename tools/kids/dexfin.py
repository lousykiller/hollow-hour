from ex import *
import pickle, time, sys; t0=time.time(); globals().update({k:v for k,v in pickle.load(open('/tmp/w/dex.pkl','rb')).items() if k!='parts'}); parts=pickle.load(open('/tmp/w/dexparts.pkl','rb')); fr=pickle.load(open('/tmp/w/dexfr.pkl','rb')); rng=np.random.default_rng(5); S=1024
ix={b:i for i,b in enumerate(BONES)}; lin=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
# ---------------------------------------------------------------- hair
Hp,Ht,_=compact(Pbody,Tb); top=Hp[:,2]>1.42; k=top[Ht].all(1); Hp,Ht,_=compact(Hp,Ht[k]); Hn=vnormals(Hp,Ht); tree=BVHTree.FromPolygons([Vector(p) for p in Hp],[tuple(t) for t in Ht]); C0=np.array([0,hc[1]+.012,Hz-.095])
def line(az): a=abs(az); return np.interp(a,[0,.45,.8,1.05,1.35,1.75,2.3,3.15],[.050,.050,.062,.050,.105,.135,.165,.172])
def az(p): return np.arctan2(p[0],-(p[1]-C0[1]))
def skull(p): l,n,i,d=tree.find_nearest(Vector(p)); l=np.array(l); n=np.array(n); return l,n,(np.array(p)-l)@n
area=np.linalg.norm(np.cross(Hp[Ht[:,1]]-Hp[Ht[:,0]],Hp[Ht[:,2]]-Hp[Ht[:,0]]),axis=1)
def roots(n,ok):
    out=[]; pr=area/area.sum()
    while len(out)<n:
        for t in rng.choice(len(Ht),400,p=pr):
            a,b=rng.random(2); 
            if a+b>1: a,b=1-a,1-b
            p=Hp[Ht[t]]; q=p[0]+a*(p[1]-p[0])+b*(p[2]-p[0])
            if q[2]>Hz-line(az(q)) and ok(q) and all(np.linalg.norm(q-o)>ok.gap for o in out[-60:]): out.append(q)
            if len(out)>=n: break
    return out
HP,HN,HU,HT,HW,HC_=[],[],[],[],[],[]; ribs=0
def card(q,ln,w,seg,d0,field,lift,col,tone,bone=lambda t:('head','hairA',0)):
    global ribs
    l,n,_=skull(q); p=q+n*.001; d=d0(q,n); d/=np.linalg.norm(d); c=rng.integers(0,4); o=len(HP); tw=rng.normal(0,.35); fl=rng.random()<.5
    for i in range(seg+1):
        t=i/seg; l,n,h=skull(p); need=lift*t if t<.5 else lift*.5+ (lift*.4)*(t-.5)*2
        if h<need: p=p+n*(need-h)
        out=(p-C0); out/=np.linalg.norm(out); sd=np.cross(d,out); sd/=max(np.linalg.norm(sd),1e-6); sd=sd*np.cos(tw)+np.cross(d,sd)*np.sin(tw); ww=w*(1-.35*t*t)
        nn=np.cross(sd,d); nn=nn if nn@out>0 else -nn; nn=nn*.45+out*.75; nn/=np.linalg.norm(nn)
        for s in(-1,1):
            HP.append(p+sd*s*ww/2); u=(c+(.5+.47*s*(-1 if fl else 1)))/4; HU.append((u,1-(.004+t*.74))); sn=nn+sd*s*.45; HN.append(sn/np.linalg.norm(sn)); b0,b1,k=bone(t); v=np.zeros(len(BONES)); v[ix[b0]]=1-k; v[ix[b1]]+=k; HW.append(v); HC_.append(col*(tone*(.86+.14*min(1,t*2.2))))
        if i<seg: a=o+i*2; HT.extend([(a,a+1,a+2),(a+1,a+3,a+2)])
        d=d*.55+field(p,d,t,n)*.45; d/=np.linalg.norm(d); p=p+d*ln/seg
red=lin('#96421c')**2.2; red2=lin('#c8682c')**2.2; pick=lambda:red+(red2-red)*rng.random()
class Z:
    def __init__(s,f,g): s.f=f; s.gap=g
    def __call__(s,q): return s.f(q)
Y=np.array([0,1.,0]); UP=np.array([0,0,1.]); front=lambda q:np.clip((C0[1]+.02-q[1])/.10,0,1)   # 1 at the hairline, 0 behind the crown
istop=lambda q:q[2]>Hz-.052 and abs(q[0])<.068
def side0(q,n): return n*.25+Y*.9-UP*.55
def sidef(p,d,t,n): return Y*(.75 if p[1]<C0[1]+.05 else .1)-UP*.75+n*(-.12)
for q in roots(330,Z(lambda q:(not istop(q) or q[1]>C0[1]+.05) and not (1.05<abs(az(q))<2.0 and q[2]<Hz-.095),.004)): card(q,rng.uniform(.020,.032)*(1.25 if q[2]>Hz-.09 else .9),.013,3,side0,sidef,.0055,pick(),rng.uniform(.62,.9))
def top0(q,n): f=front(q); return n*(.9+.5*f)+Y*(.55-.95*f)+np.array([-.25,0,0])*f
def topf(p,d,t,n): 
    f=np.clip((C0[1]+.02-p[1])/.10,0,1); s=np.sign(p[0])*.1; return Y*(1.0 if t>.18 else .1)+UP*(.95-1.9*t)+np.array([.32+s,0,0])*(t>.2)
bn=lambda t:('head','hairA',min(1,t*1.1)*.8)
for ly in range(3):
    for q in roots([110,110,90][ly],Z(istop,.005)): f=front(q); card(q,(.055+.078*f**1.2)*rng.uniform(.85,1.12),rng.uniform(.013,.021),6,top0,topf,.016+.008*ly,pick(),rng.uniform(.72,1.1)*(.8+.12*ly),bn)
HP,HN,HU,HW,HC_=map(np.array,(HP,HN,HU,HW,HC_)); HT=np.array(HT); print('hair tris',len(HT),time.time()-t0)
# brows and lashes share the strand sheet
sheet=Image.open('/tmp/w/strands.png').resize((1024,768),Image.LANCZOS); full=Image.new('RGBA',(1024,1024),(110,110,110,0)); full.paste(sheet,(0,0))
fr_parts=[]
for (o,box,col,sc) in(('brow',(4,776,508,1020),lin('#5a2e18')**2.2,1),('lash',(516,776,1020,1020),np.array([.03,.016,.010]),1)):
    F=fr[o]; P_,U_,T_,L_=F['a']; im=Image.open(F['t']).convert('RGBA'); lo_,hi_=U_[L_].reshape(-1,2).min(0),U_[L_].reshape(-1,2).max(0); W_,H_=im.size; a=im.getchannel('A').point(lambda v:int(v*(.72 if o=='brow' else .9))).resize((box[2]-box[0],box[3]-box[1]),Image.LANCZOS,box=(lo_[0]*W_,(1-hi_[1])*H_,hi_[0]*W_,(1-lo_[1])*H_)); full.paste(Image.merge('RGBA',[Image.new('L',a.size,170)]*3+[a]),box[:2])
    v,u,t=split(P_,U_,T_,L_); u=(u-lo_)/(hi_-lo_); u=np.stack([(box[0]+u[:,0]*(box[2]-box[0]))/1024,1-(box[1]+(1-u[:,1])*(box[3]-box[1]))/1024],-1); fr_parts.append((P_[v],u,t,{k:D[v] for k,D in F['m'].items()},np.tile(col,(len(v),1)),sc))
g=np.asarray(full).copy(); Image.fromarray(np.stack([g[...,0]]*3+[g[...,3]],-1)).save('/tmp/w/strandsheet.webp',quality=82,alpha_quality=80,method=6)
# ---------------------------------------------------------------- everything into the game's axes
O=Out(); c3=lambda A:A@C3.T
solids=[(p['P'],p['T']) for p in parts if p['name'] not in('eye','teeth','hand')]; solids.append((HP,HT[rng.random(len(HT))<.5]))
def rows(sheet):
    A=dict(P=[],N=[],U=[],T=[],W=[],col=[],surf=[]); M={k:[] for k in M0}; o=0
    for p in parts:
        if p['sheet']!=sheet: continue
        px=p['V'].reshape(-1,2)/S; UV=np.c_[px[:,0],px[:,1]]; tri=np.arange(len(p['T'])*3).reshape(-1,3); N=vnormals(p['P'],p['T'])
        ao=occlusion(p['P'],N,solids) if p['name'] not in('eye','teeth') else np.full(len(p['P']),.8 if p['name']=='eye' else .69); ao=np.clip(ao*1.45,0,1)**1.2
        v,u,t=split(p['P'],UV,p['T'],tri); A['P'].append(p['P'][v]); A['N'].append(N[v]); A['U'].append(u); A['T'].append(t+o); A['W'].append(p['W'][v]); A['col'].append(np.repeat(ao[v][:,None],3,1)*p['col'][v]); s=p['surf']; A['surf'].append(np.tile([s[0],s[1],s[2],s[3]/4],(len(v),1))); o+=len(v)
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
fq=C3@np.array([0,C0[1]-.06,Hz-.03]); bind['hairA']=(ID,fq); bind['hairB']=(ID,fq+[0,-.05,.12]); bind['root']=(ID,np.zeros(3)); dh=rest['head']-bind['head'][1]
for b in('hairA','hairB'): rest[b]=bind[b][1]+dh
rest['root']=np.zeros(3); O.h['bones']=[[b,rest[b].round(5).tolist(),bind[b][1].round(5).tolist(),bind[b][0].round(5).reshape(-1).tolist()] for b in BONES]; mh=C3@np.array([0,hc[1],0])
fz=lambda z:round(float(z-sole-drop),4); face_=Pbody[Tb].reshape(-1,3); O.h['marks']=dict(top=fz(Hz),eye=[round(float(v),4) for v in rest['eyeR']],eyeR=round(float(ER),4),height=fz(Hz+.05),front=round(float(-(-hc[1]+.1)),4))
O.save('/tmp/w/dex.kid')
import shutil; D='/home/user/hollow-hour/public/models/'; os.makedirs(D,exist_ok=True); shutil.copy('/tmp/w/dex.kid',D+'dex.kid'); shutil.copy('/tmp/w/strandsheet.webp',D+'strands.webp')
for a in('skin','cloth','clothn'): Image.open(f'/tmp/w/dex-{a}.png').save(D+f'dex-{a}.webp',quality=86 if a!='clothn' else 88,method=6)
print({f:os.path.getsize(D+f) for f in os.listdir(D)},time.time()-t0)
