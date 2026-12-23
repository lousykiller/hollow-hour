# 3. Person and clothes into light parts with bones, faces and one flat map each. Only head, neck and hands are kept of the skin.
from cast import *; from ex import *
from scipy.spatial import cKDTree
import time; t0=time.time()
bpy.ops.wm.open_mainfile(filepath=W+KID+'2.blend'); sc=bpy.context.scene
B=bpy.data.objects['BodyW']; H0=bpy.data.objects['Human']; arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; J={x.name:np.array(arm.matrix_world@x.head_local) for x in arm.data.bones}; JT={x.name:np.array(arm.matrix_world@x.tail_local) for x in arm.data.bones}
BONES=['root','hips','spine','chest','neck','head','hairA','hairB']+[b+s for s in'LR' for b in('sh','el','ha','fi','fj','tm','th','kn','ft','eye')]
P0,U0,T0,L0=arrays(B); n=len(P0); W0=weights(B,BONES); gi={g.name:g.index for g in B.vertex_groups}; body=np.zeros(n,bool)
for v in B.data.vertices:
    if any(q.group==gi['body'] for q in v.groups): body[v.index]=True
NECK=J['neck_01'][2]+.012; wr=J['hand_l']; el=J['lowerarm_l']; ax=(wr-el)/np.linalg.norm(wr-el); cut=wr-ax*.005
sgn=np.where(P0[:,0]>0,1,-1); side=np.c_[sgn,np.ones(n),np.ones(n)]; dw=((P0-cut*side)*(ax*side)).sum(1)
hk=body&(P0[:,2]>NECK-.085-.05*(P0[:,1]<-.01))&(np.abs(P0[:,0])<.12); handk=body&(np.abs(P0[:,0])>.25)&(dw>dict(ivy=.006,milo=-.006,sage=-.02,dex=-.035)[KID])
Tb=T0[body[T0].all(1)]
# ---- morphs, on the full body first
ex={'blinkL':['eyeBlinkLeft'],'blinkR':['eyeBlinkRight'],'wide':['eyeWideLeft','eyeWideRight'],'squint':['eyeSquintLeft','eyeSquintRight','cheekSquintLeft','cheekSquintRight'],'browIn':['browInnerUp'],'browUpL':['browOuterUpLeft'],'browUpR':['browOuterUpRight'],'browDown':['browDownLeft','browDownRight'],'jaw':['jawOpen'],'smileL':['mouthSmileLeft'],'smileR':['mouthSmileRight'],'frown':['mouthFrownLeft','mouthFrownRight'],'stretch':['mouthStretchLeft','mouthStretchRight'],'funnel':['mouthFunnel'],'pucker':['mouthPucker'],'upper':['mouthUpperUpLeft','mouthUpperUpRight'],'lower':['mouthLowerDownLeft','mouthLowerDownRight'],'sneer':['noseSneerLeft','noseSneerRight'],'press':['mouthPressLeft','mouthPressRight'],'bite':['mouthRollLower']}
M0={k:sum(target(x,n) for x in v) for k,v in ex.items()}
if C.get('toon'): # a big eye needs a big blink
    import pickle; from warp import warp; q=pickle.load(open(W+KID+'toon.pkl','rb')); w0=warp(q['cur'],q['A']); print('toon check',n,len(w0),np.abs((P0-w0)-(P0-w0).mean(0)).max()); M0={k:warp(q['cur']+D,q['A'])-w0 for k,D in M0.items()}
def fitted(o,f): # a worn piece moves with the skin points it was fitted to
    R=[]; on=False
    for l in open(glob.glob(P+'*/'+f)[0],errors='ignore'):
        q=l.split()
        if not q: continue
        if q[0]=='verts': on=True; continue
        if on:
            if q[0].lstrip('-').isdigit(): R.append((int(q[0]),)*3+(1,0,0) if len(q)==1 else tuple(int(x) for x in q[:3])+tuple(float(x) for x in q[3:6]))
            else: break
    R=R[:len(o.data.vertices)]; i=np.array([r[:3] for r in R]); w=np.array([r[3:6] for r in R]); return {k:np.einsum('ij,ijk->ik',w,D[i]) for k,D in M0.items()}
parts=[] # dict(P,U,T,L,W,morph,tex,scale,surf,col)
def tex(rel): return Image.open(glob.glob(P+'*/'+rel)[0]).convert('RGBA')
sk=[f for f in glob.glob(P+'*/skins/'+C['skin']+'/*') if f.lower().endswith(('.png','.jpg')) and 'norm' not in f.lower() and 'spec' not in f.lower() and 'bump' not in f.lower()]; print('skin',sk); skinT=Image.open(sk[0]).convert('RGBA')
def add(sheet,name,P_,U_,T_,L_,W_,t,scale,surf,morph=None,col=(1,1,1)):
    keep=np.unique(T_); mp=-np.ones(len(P_),int); mp[keep]=np.arange(len(keep)); parts.append(dict(sheet=sheet,name=name,P=P_[keep],U=U_,T=mp[T_],L=L_,W=W_[keep],tex=t,scale=scale,surf=surf,col=np.tile(np.array(col,float),(len(keep),1)),morph={k:D[keep] for k,D in morph.items()} if morph else None))
# head: the face stays as it was sculpted, the back of the skull is thinned out
Hz=P0[body][:,2].max(); hc=P0[hk&(P0[:,2]>Hz-.169*HS)].mean(0); print('Hz',Hz); face=np.clip((-(P0[:,1]-hc[1])-.005)/.03,0,1)*np.clip((Hz-.045-P0[:,2])/.02,0,1)*np.clip((P0[:,2]-(NECK+.03))/.02,0,1)
Tm,Lm=T0[hk[T0].all(1)],L0[hk[T0].all(1)]; Ph,Uh,Th,Lh=decimate(P0,Tm,U0,Lm,.62,face); print('head tris',len(Tm),len(Th))
ti,bc=closest(P0,Tb,Ph); up=lambda A:np.einsum('ij,ijk->ik',bc,A[Tb[ti]])
add('skin','head',Ph,Uh,Th,Lh,up(W0),skinT,1.0,(0,.52,0,1),{k:up(D) for k,D in M0.items()})
for s in(1,-1):
    k=handk&(P0[:,0]*s>0); m=k[T0].all(1); Pq,Uq,Tq,Lq=decimate(P0,T0[m],U0,L0[m],.34); print('hand',m.sum(),len(Tq)); add('skin','hand',Pq,Uq,Tq,Lq,carry(P0,T0[m],W0,Pq),skinT,.42,(0,.55,0,1))
headW=np.zeros((1,len(BONES))); headW[0,BONES.index('head')]=1
def rigid(o,b='head'): w=np.zeros((len(o.data.vertices),len(BONES))); w[:,BONES.index(b)]=1; return w
eo=wear(H0,'eyes/low-poly/low-poly.mhclo','Eyes'); bpy.context.view_layer.update(); eo=evalmesh(eo,'eyesW'); Pe,Ue,Te,Le=arrays(eo); we=np.zeros((len(Pe),len(BONES))); we[Pe[:,0]>0,BONES.index('eyeL')]=1; we[Pe[:,0]<=0,BONES.index('eyeR')]=1
EY=Pe[Pe[:,0]>0]; EC=(EY.min(0)+EY.max(0))/2; ER=(EY[:,2].max()-EY[:,2].min())/2; print('eye',EC,ER,len(Te))
def painted(im): # a clean, slightly bigger iris: dark rim, light at the bottom, no veins
    S_=512; k=4; t=C['toon'].get('iris',1); a=np.asarray(im.convert('RGB').resize((S_*2,S_*2)),float); out=np.zeros((S_*2,S_*2,3)); out[:]=(222,214,206); yy,xx=np.mgrid[0:S_*2,0:S_*2]/(S_*2)
    for cx,cy in((282/400,118/400),(117/400,281/400)):
        R=45/400; dx,dy=xx-cx,yy-cy; r=np.hypot(dx,dy)/R; ring=(r<.92)&(r>.5); col=np.median(a[ring],0); col=np.array(C.get('iris',col)); q=r/t; e=lambda lo,hi,x:np.clip((x-lo)/(hi-lo),0,1); wh=np.array([228,221,214.])*(1-.10*e(1.2,2.4,r))[...,None]; near=r<2.55; out[near]=wh[near]
        an=np.arctan2(dy,dx); st=1+.10*np.sin(an*17+np.sin(an*5)*2)*e(.45,.8,q); c=col*(.62+.75*e(-.7,.8,dy/R/t)*e(.4,.8,q))[...,None]*st[...,None]; rim=e(.80,.98,q)[...,None]; c=c*(1-rim*.78); pu=1-e(.44,.50,q)[...,None]; c=c*(1-pu)+np.array([9,8,10.])*pu; m=1-e(.97,1.05,q)[...,None]; out=out*(1-m)+c*m
    return Image.fromarray(np.clip(out,0,255).astype('uint8')).convert('RGBA')
eyT=tex('eyes/materials/'+C['eye']+'_eye.png'); eyT=painted(eyT) if C.get('toon') else eyT
add('skin','eye',Pe,Ue,Te,Le,we,eyT,.30,(0,.06,0,2))
to=evalmesh(bpy.data.objects['W_teeth'],'teethW'); tm=fitted(to,'teeth/teeth_base/teeth_base.mhclo'); print('teeth jaw',np.abs(tm['jaw']).max(), 'jaw all',np.abs(M0['jaw']).max()); Pt,Ut,Tt,Lt=arrays(to); 
import scipy.sparse as sp, scipy.sparse.csgraph as cg
_E=np.concatenate([Tt[:,[0,1]],Tt[:,[1,2]]]); _n,lab=cg.connected_components(sp.coo_matrix((np.ones(len(_E)),(_E[:,0],_E[:,1])),shape=(len(Pt),)*2),directed=False)
big=np.bincount(lab).argmax(); jm=np.array([np.linalg.norm(tm['jaw'][lab==c],axis=1).mean() for c in range(_n)]); kind=np.where(np.arange(_n)==big,2,(jm>.003).astype(int))[lab] # 0 upper, 1 lower, 2 gums and tongue: thinned apart, or a scream smears one into the other
for q,ratio,b in((0,.22,1),(1,.2,.9),(2,.16,.42)):
    m=(kind[Tt]==q).all(1); Pd,Ud,Td,Ld=decimate(Pt,Tt[m],Ut,Lt[m],ratio); ti2,bc2=closest(Pt,Tt[m],Pd); print('teeth',q,len(Td)); up2=lambda D:np.einsum('ij,ijk->ik',bc2,D[Tt[m][ti2]])
    add('skin','teeth',Pd,Ud,Td,Ld,np.repeat(headW,len(Pd),0),tex('teeth/teeth_base/teeth.png'),.16,(0,.25,0,3),{k:up2(D) for k,D in tm.items()},col=(b,b,b))
# the dark at the back of the mouth, so a scream never shows the inside of the hair
_b=Pt[:,1].max()+.002; _c=np.array([0,_b,Pt[:,2].mean()]); _r=(Pt[:,0].max()-Pt[:,0].min())*.62; _a=np.linspace(0,2*np.pi,12,endpoint=False); Pm=np.r_[[_c+[0,.006,0]],[_c+[_r*np.cos(a),-.010*(abs(np.cos(a))),_r*.95*np.sin(a)] for a in _a]]; Tm=np.array([(0,1+(i+1)%12,1+i) for i in range(12)])
if vnormals(Pm,Tm)[0][1]>0: Tm=Tm[:,::-1]
Um=np.c_[Pm[:,0]-Pm[:,0].min(),Pm[:,2]-Pm[:,2].min()]; Um=Um/Um.max(); add('skin','mouth',Pm,Um,Tm,Tm.copy(),np.repeat(headW,len(Pm),0),Image.new('RGBA',(32,32),(96,22,20,255)),.05,(0,.6,0,3),{k:np.zeros((len(Pm),3)) for k in tm},col=(.35,.35,.35))
# ---- clothes
hi=bpy.data.objects['JacketHi']; hi.modifiers.clear()
def unfold(me): # little knots where the cloth folded over itself: relax them, leave the rest alone
    P_=np.array([v.co for v in me.vertices]); E_=np.array([e.vertices[:] for e in me.edges]); me.calc_loop_triangles(); T_=np.array([t.vertices[:] for t in me.loop_triangles]); n_=len(P_); A_=sp.coo_matrix((np.ones(2*len(E_)),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),shape=(n_,n_)).tocsr(); dg=np.asarray(A_.sum(1))
    if KID=='milo': # heavy fleece: no small folds at all
        for _ in range(10): P_=P_+(np.asarray(A_@P_)/dg-P_)*.5*(np.array([any(1 for g in v.groups if g.group==hi.vertex_groups['rib'].index and g.weight>.05) for v in me.vertices])==0)[:,None]
    ec={}
    for p in me.polygons:
        for k in p.edge_keys: ec[k]=ec.get(k,0)+1
    rim=np.zeros(n_,bool)
    for k,c in ec.items():
        if c==1: rim[list(k)]=1
    tot=0
    for rnd in range(8):
        fn=np.cross(P_[T_[:,1]]-P_[T_[:,0]],P_[T_[:,2]]-P_[T_[:,0]]); fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12); N_=vnormals(P_,T_)
        for _ in range(12): N_=(N_+A_@N_/np.maximum(dg,1))/2; N_/=np.maximum(np.linalg.norm(N_,axis=1,keepdims=True),1e-9)
        bad=np.zeros(n_); q=(fn[:,None,:]*N_[T_]).sum(-1).min(1)<(.62 if KID=='milo' else .45); bad[T_[q].reshape(-1)]=1; 
        for _ in range(3): bad=np.maximum(bad,(A_@bad>0)*.7*bad.max()) if _<2 else (bad+np.asarray(A_@bad)/dg[:,0])/2
        bad=np.clip(bad,0,1)*(~rim); tot=int(q.sum()); print('folded',rnd,tot)
        if tot<12: break
        for _ in range(14): P_=P_+(np.asarray(A_@P_)/dg-P_)*(bad*.8)[:,None]
    me.vertices.foreach_set('co',P_.reshape(-1)); me.update()
unfold(hi.data); jw=weights(hi,BONES); PJ=np.array([v.co for v in hi.data.vertices])
jk=bpy.data.objects['Jacket']; Pbind=np.array([v.co for v in jk.data.vertices])
armW=jw[:,[BONES.index(b+s) for s in'LR' for b in('sh','el','ha')]].sum(1)
shade=None; hem=J['pelvis'][2]-K['hem']-K['skirt']; dwj=((PJ-cut*np.c_[np.sign(PJ[:,0]),np.ones((len(PJ),2))])*(ax*np.c_[np.sign(PJ[:,0]),np.ones((len(PJ),2))])).sum(1)
shd=J['upperarm_l']; ud=J['lowerarm_l']-shd; ud/=np.linalg.norm(ud); sn=np.c_[np.sign(PJ[:,0]),np.ones((len(PJ),2))]; seam=((PJ-shd*sn)*(np.array([.93,0,-.3])*sn)).sum(1)-.012 # >0 = sleeve
bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active=hi; hi.select_set(True)
bmj=bmesh.new(); bmj.from_mesh(hi.data); bmj.normal_update()
def ss01(a,b,x): t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def cls(f):
    c=f.calc_center_median(); s=1 if c.x>0 else -1; sl=armW[[v.index for v in f.verts]].mean()-.5
    if sl>0: return ('S',s)
    return ('B',0) if c.y>-.005+(abs(c.x)<.1)*.0 else ('F',s)
cl={f.index:cls(f) for f in bmj.faces}
def under(e): # one seam along the underside of each sleeve
    v=[np.array(x.co) for x in e.verts]; m=(v[0]+v[1])/2; s=1 if m[0]>0 else -1; return m,s
for e in bmj.edges:
    e.seam=len(e.link_faces)<2 or cl[e.link_faces[0].index]!=cl[e.link_faces[1].index]
    if not e.seam and cl[e.link_faces[0].index][0]=='S': # the seam runs where the angle round the arm flips, on the underside
        def ang(f):
            c=np.array(f.calc_center_median()); s=1 if c[0]>0 else -1; c=c*[s,1,1]; t=np.clip((c-shd)@ud/np.linalg.norm(el-shd),0,1); d=(1-ss01(.75,1.15,(c-shd)@ud/np.linalg.norm(el-shd)))*ud+ss01(.75,1.15,(c-shd)@ud/np.linalg.norm(el-shd))*ax; d/=np.linalg.norm(d); k=(c-shd)@ud; L=np.linalg.norm(el-shd); o=shd+ud*k if k<L else el+ax*((c-el)@ax); v=c-o; v-=d*(v@d); dn=np.array([0,0,-1.]); dn-=d*(dn@d); dn/=np.linalg.norm(dn); return np.arctan2(v@np.cross(d,dn),v@dn)
        a1,a2=ang(e.link_faces[0]),ang(e.link_faces[1]); e.seam=bool(abs(a1)<1.2 and abs(a2)<1.2 and (a1<0)!=(a2<0))
bmj.to_mesh(hi.data); 
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED',margin=.0); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
PH,UH,TH,LH=arrays(hi); isl=islands(TH,LH,UH); print('jacket hi tris',len(TH),'islands',len(set(isl)))
jl=decimate(PH,TH,UH,LH,{'dex':2300,'milo':2300,'sage':2900,'ivy':2700}[KID]/len(TH)); print('jacket lo',len(jl[2]))
# below the hips it is a skirt: it leans with both thighs, evened out so nothing tears between the legs
def skirt(Pv,w):
    if not K['skirt']: return w
    z0=J['pelvis'][2]-.03; k=np.clip((z0-Pv[:,2])/.16,0,1)*(armW_(w)<.3); th=[BONES.index('thL'),BONES.index('thR')]; hp=BONES.index('hips'); m=np.clip(.5+Pv[:,0]/.13,0,1); t=np.zeros_like(w); f=.80+.12*np.clip(-Pv[:,1]/.08,-1,1); t[:,th[0]]=m*f*k; t[:,th[1]]=(1-m)*f*k; t[:,hp]=1-f*k; return w*(1-np.minimum(1,k*3))[:,None]+t*np.minimum(1,k*3)[:,None]
armW_=lambda w:w[:,[BONES.index(b+s) for s in'LR' for b in('sh','el','ha')]].sum(1)
add('cloth','jacket',*jl[:1],jl[1],jl[2],jl[3],skirt(jl[0],carry(PH,TH,jw,jl[0])),None,1,(0,.85,0,0)); parts[-1]['arm']=carry(PH,TH,armW[:,None],jl[0])[:,0]
tw=weights
su=evalmesh(bpy.data.objects['W_legs'],'suitW'); Ps,Us,Ts,Ls=arrays(su); jean=np.ones(len(Ts),bool)
if 'casualsuit' in C['legs']: # a whole outfit: only its trousers
    isl2=islands(Ts,Ls,Us); jean[:]=False
    for i in set(isl2):
        k=isl2==i; z=Ps[Ts[k]][:,:,2]
        if z.min()<J['pelvis'][2]-.12: jean|=k
top=(hem+.05) if not (K['open'] and K['skirt']) else 9; kj=Ps[Ts][:,:,2].min(1)<top; cc=Ps[Ts].mean(1); k=jean&kj&((top<5)|(cc[:,2]<hem+.06)|((cc[:,1]<.0)&(np.abs(cc[:,0])<.125))); lg=[Ps,Us,Ts[k],Ls[k]]
if k.sum()>1700: lg=list(decimate(Ps,lg[2],Us,lg[3],1600/k.sum()))
if K['skirt']: # thinner thighs where a long top covers them, or knees come through it
    q=lg[0]; k_=np.clip((q[:,2]-(hem+.015))/.07,0,1)*np.clip((J['pelvis'][2]+.05-q[:,2])/.05,0,1); sd=np.where(q[:,0]>0,1,-1); a_=J['thigh_l']; b_=J['calf_l']; t_=np.clip((a_[2]-q[:,2])/(a_[2]-b_[2]),0,1)[:,None]; c_=(a_+(b_-a_)*t_)*np.c_[sd,np.ones(len(q)),np.ones(len(q))]; lg[0]=q+np.c_[c_[:,:2]-q[:,:2],0*sd]*(.20*k_)[:,None]
col=glob.glob(P+'*/clothes/'+C['legs']+'/*diffuse*')+[f for f in glob.glob(P+'*/clothes/'+C['legs']+'/*') if f.lower().endswith(('.png','.jpg')) and 'norm' not in f.lower()]; print('legs',len(lg[2]),col[:2]); add('cloth','legs',*lg,carry(P0,Tb,W0,lg[0]),Image.open(col[0]).convert('RGBA'),1,(0,.85,0,0))
def still(W): # the shirt under a jacket follows the chest and never the arms, or it comes through the jacket when they fold
    W=W.copy(); q=[BONES.index(b+s) for b in('sh','el') for s in'LR']; W[:,BONES.index('chest')]+=W[:,q].sum(1); W[:,q]=0; return W
te=evalmesh(bpy.data.objects['W_tee'],'teeW'); Pq,Uq,Tq,Lq=arrays(te); c=Pq[Tq].mean(1); neck=(c[:,2]>NECK-.055)&(np.abs(c[:,0])<.11)
k=((((c[:,1]<.0)&(np.abs(c[:,0])<np.interp(c[:,2],[NECK-.30,NECK-.20],[.125,.078])))|neck)&(c[:,2]>J['pelvis'][2]-.075)) if K['open'] else neck
if KID!='ivy': tl=[Pq,Uq,Tq[k],Lq[k]]; tl=list(decimate(Pq,tl[2],Uq,tl[3],800/k.sum())) if k.sum()>900 else tl; add('cloth','tee',*tl,still(carry(P0,Tb,W0,tl[0])),Image.new('RGBA',(64,64),(214,208,196,255)),1,(0,.9,0,0)); print('tee',len(tl[2]))
sh=evalmesh(bpy.data.objects['W_shoes'],'shoeW'); Pq,Uq,Tq,Lq=arrays(sh); r=decimate(Pq,Tq,Uq,Lq,min(1,1300/len(Tq))); w=carry(P0,Tb,W0,r[0]); col=[f for f in glob.glob(P+'*/clothes/'+C['shoes']+'/*') if f.lower().endswith(('.png','.jpg')) and 'norm' not in f.lower()]; col=[f for f in col if 'diffuse' in f.lower()] or col; add('cloth','shoes',*r,w,Image.open(col[0]).convert('RGBA'),1,(0,.5,0,0)); print('shoes',len(r[2]),col)
# ---- a loop of cloth round the neck: Milo's hood lying on his back, Ivy's rolled collar
if KID in('milo','ivy'):
    nb=J['neck_01']; cy=nb[1]-.004; na,nv=(44,15); A=[]; U=[]; fr=2.75 if KID=='milo' else np.pi
    for i in range(na+1):
        a=-fr+2*fr*i/na; b=np.cos(a/2)**2 if abs(a)<np.pi else 0; e=1 if KID=='ivy' else np.clip((fr-abs(a))/.35,0,1)**.5
        if KID=='milo': b=max(0,np.cos(a*.62))**1.6; prof=[(.066,-.035),(.069,.0),(.074,.022+.02*b),(.088,.036+.03*b),(.108+.012*b,.034+.02*b),(.124+.03*b,.012-.006*b),(.130+.052*b,-.016-.05*b),(.126+.062*b,-.040-.105*b),(.118+.052*b,-.052-.155*b),(.108+.018*b,-.056-.182*b),(.100+.002*b,-.052-.17*b)]
        else: prof=[(.058,-.03),(.060,.01),(.062,.036),(.069,.049),(.080,.050),(.089,.038),(.093,.018),(.094,-.004),(.090,-.024),(.082,-.036)]
        pr=np.array(prof); t=np.linspace(0,len(pr)-1,nv); pr=np.stack([np.interp(t,np.arange(len(pr)),pr[:,q]) for q in(0,1)],-1); mid=pr[:3].mean(0); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]
        for v in range(nv):
            R,z=mid+(pr[v]-mid)*(e*.75+.25); wob=.0045*np.sin(a*5+v*.5)*(v/nv)+.003*np.sin(a*9-v*.9); R+=wob; front=np.clip(-np.cos(a),0,1); A.append((np.sin(a)*R*(1.06),cy+np.cos(a)*R*(.98 if KID=='ivy' else 1.0),NECK+z-.012-front*(.030 if KID=='milo' else .016))); U.append((a*.1,L[v]))
    A=np.array(A); U=np.array(U); T=[]
    for i in range(na):
        for v in range(nv-1): q=i*nv+v; T+=[(q,q+1,q+nv),(q+nv,q+1,q+nv+1)]
    T=np.array(T); n_=vnormals(A,T); 
    if (n_[:,2]*(np.arange(len(A))%nv==5)).sum()<0: T=T[:,::-1]
    if KID=='milo': # it lies on the hoodie, not in it
        tr=BVHTree.FromPolygons([Vector(p) for p in PH],[tuple(t) for t in TH])
        for i,p in enumerate(A):
            if i%nv>4: l,n1,_,d=tr.find_nearest(Vector(p)); h=(Vector(p)-l).dot(n1); A[i]=np.array(p)+np.array(n1)*max(0,.014-h)
    A+=0; W1=np.zeros((len(A),len(BONES))); f=np.clip((A[:,2]-NECK+.02)/.06,0,1)*(.55 if KID=='ivy' else .3); W1[:,BONES.index('neck')]=f; W1[:,BONES.index('chest')]=1-f; add('cloth','hood',A,U,T,T.copy(),W1,None,1,(0,.88,0,0)); print('hood',len(T))
import pickle; pickle.dump(dict(parts=parts,J=J,JT=JT,EC=EC,ER=ER,Hz=Hz,hc=hc,NECK=NECK,hem=hem,cut=cut,ax=ax,shd=shd,el=el,BONES=BONES,PH=PH,UH=UH,TH=TH,LH=LH,Pbody=P0,Tb=Tb,M0=M0,W0=W0),open(W+KID+'.pkl','wb'))
# worn alpha pieces
fr={}
for o,f in(('W_brow','eyebrows/'+C['brow']+'/*.mhclo'),('W_lash','eyelashes/eyelashes01/*.mhclo')):
    q=evalmesh(bpy.data.objects[o],'w'); fr['brow' if 'brow' in o else 'lash']=dict(a=arrays(q),m=fitted(q,f),t=[t.image.filepath_from_user() for m in bpy.data.objects[o].data.materials for t in m.node_tree.nodes if t.type=='TEX_IMAGE'][0])
pickle.dump(fr,open(W+KID+'fr.pkl','wb')); bpy.ops.wm.save_as_mainfile(filepath=W+KID+'3.blend'); print(time.time()-t0)
