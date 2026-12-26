# Wren's hair: the fringe is a shell painted from the pictures and cut out along its tips; the plaits are three real strands each. run from wren.py
HAIR=[]; im,_,_=IM['front']; HB_=np.zeros((600,512,4),np.float32); hairc=lambda c:(c[...,0]-c[...,2]>34)&(c[...,0]-c[...,1]>c[...,0]*.30)&(c[...,0]<205)
CAP=rowf([(58,30,690),(66,46,672),(78,68,655),(92,86,640),(115,107,618),(140,121,607),(165,129,602),(190,133,601),(215,135.5,604),(240,136.5,609),(265,136,614),(290,133,620),(315,128,628),(345,120,640)]); YC=722
nc=40; ph=np.linspace(-1.85,1.85,nc+1); vv=np.r_[60,66,74,84,96,110,126,142,158,172,186,200,216,236,258,282,308,336]
def cap(v,ph,out=0): w,yf=CAP(v); c,s=np.cos(ph),np.sin(ph); f=lambda a:np.sign(a)*np.abs(a)**(2/2.25); return np.stack([(w+out)*f(s),YC-(YC-yf+out)*f(c)-CY,np.full(np.shape(ph),float(v))],-1)
P=np.array([cap(v,ph) for v in vv])
c_=np.array([0,YC-CY-10.]); hq=hdpx[(hdpx[:,1]<40)&(hdpx[:,2]<250)]; ha_=np.arctan2(hq[:,0],-(hq[:,1]-c_[1])); hr_=np.hypot(hq[:,0],hq[:,1]-c_[1]) # nowhere may the skin come through the fringe, whatever the brows do
for i,v in enumerate(vv):
    for j in range(nc+1):
        d=P[i,j,:2]-c_; a=np.arctan2(d[0],-d[1]); k=(abs(ha_-a)<.10)&(abs(hq[:,2]-min(v,238))<9)
        if v<246 and k.any(): r=np.hypot(*d); P[i,j,:2]=c_+d/r*max(r,hr_[k].max()+9)
P[...,:2]=gauss(P[...,:2],(1,1,0)); CW,CHT=500,300 # its picture: across = round the head, down = down
u=np.linspace(ph[0],ph[-1],CW); vr=np.linspace(vv[0],vv[-1],CHT); G=np.array([cap(v,u) for v in vr]); 
fr_=np.stack([map_coordinates(im[...,c],[G[...,2],G[...,0]+CX],order=1) for c in range(3)],-1); 
# the tips of the fringe, read off the picture by eye: shaded skin and hair are too alike there for a colour test
TIPS=[(654,262),(655,220),(658,208),(664,194),(671,181),(675,176),(678,184),(680,185),(683,182),(685,187),(689,178),(694,168),(698,163),(703,171),(708,177),(711,172),(713,176),(717,166),(720,161),(728,173),(737,183),(745,182),(753,189),(752,178),(755,163),(758,160),(764,173),(772,184),(774,180),(780,184),(785,186),(784,172),(786,163),(792,165),(800,176),(808,183),(815,187),(815,178),(819,167),(826,160),(832,170),(838,179),(841,172),(846,168),(852,178),(859,188),(864,190),(868,184),(870,186),(875,198),(879,212),(880,230),(881,262)]
from PIL import ImageDraw; mk=Image.new('L',(1536*4,400*4),0); ImageDraw.Draw(mk).polygon([(4*x,4*y) for x,y in [(500,262)]+TIPS+[(1040,262),(1040,0),(500,0)]],fill=255); mk=np.asarray(mk.resize((1536,400),Image.BOX),np.float32)/255
a_f=map_coordinates(mk,[G[...,2],G[...,0]+CX],order=1,mode='nearest')
sidec=[]; sidea=[]
for v,sg in(('right',-1),('left',1)):
    i2=IM[v][0]; uu=(G[...,1]+CY) if v=='left' else 1536-(G[...,1]+CY); sidec.append(np.stack([map_coordinates(i2[...,c],[G[...,2],uu],order=1) for c in range(3)],-1)); sidea.append(map_coordinates(hairc(gauss(i2,(.7,.7,0))).astype(np.float32),[G[...,2],uu],order=1))
k=np.where(u<0,0,1); sc=np.stack(sidec)[k[None].repeat(CHT,0),np.arange(CHT)[:,None],np.arange(CW)[None]]; sa=np.stack(sidea)[k[None].repeat(CHT,0),np.arange(CHT)[:,None],np.arange(CW)[None]]
# from the front as far round as the front can see; further back it is all hair, under the hood
t=ss(1.02,1.22,np.abs(u))[None,:,None]; back=ss(1.25,1.4,np.abs(u))[None,:]
strip=im[100:160,715:830]; tile=np.asarray(Image.fromarray(strip.astype('uint8')).resize((260,150),Image.LANCZOS),np.float32); rr=np.r_[0:150,149:-1:-1]; cc=np.r_[0:260,259:-1:-1]; T2=tile[np.arange(CHT)%300 if 0 else rr[np.arange(CHT)%300]][:,cc[np.arange(CW)%520]]
col=fr_*(1-t)+T2*.86*t; al=a_f*(1-t[...,0])+t[...,0]*1.
# below the fringe: only the locks that hang in front of the ears
Vg=vr[:,None]
al=np.clip((gauss(al,.35)-.25)*2.,0,1); al[Vg[:,0]<92]=1.
al=al*(1-ss(-9,9,Vg+5*np.sin(u*47)[None]+3*np.sin(u*101)[None]-np.where(np.abs(u)>1.62,322,np.where(np.abs(u)>1.2,246,262))[None])) # her ears are free
bad=(al<.93)|~hairc(col); from scipy.ndimage import distance_transform_edt as edt
ii=edt(bad,return_distances=False,return_indices=True); col=np.where(bad[...,None],col[ii[0],ii[1]],col)
HB_[0:CHT,0:CW,:3]=col; HB_[0:CHT,0:CW,3]=al*255
boxuv=lambda x,y:np.stack([(512+x)/1024,(424+y)/1024],-1)
def uvgrid(P,x0,y0,w,h,sv,su): return boxuv(x0+su[None,:]*w+0*sv[:,None],y0+sv[:,None]*h+0*su[None,:]).reshape(-1,2)
fallw=lambda P,k:mixw(('head',1-k),('hairA',k))
grid('cap',P,one('head',P[...,0].size),surf=(0,.52,0,4),lod=(1,2),sheet=HAIR); HAIR[-1]['U']=uvgrid(P,.5,.5,CW-1,CHT-1,(vv-vv[0])/(vv[-1]-vv[0]),(ph-ph[0])/(ph[-1]-ph[0]))
r=np.ones(P.shape[:2]); HAIR[-1]['C']=np.repeat((.62+.38*ss(60,110,P[...,2])).reshape(-1,1),3,1)
P2=P[:-5]*[.955,.955,1]+[0,(YC-CY)*.045,0]; grid('capin',P2,one('head',P2[...,0].size),surf=(0,.6,0,4),lod=(1,2),sheet=HAIR); HAIR[-1]['U']=uvgrid(P2,8,.5,CW-24,CHT*.70,(vv[:-5]-vv[0])/(vv[-6]-vv[0]),(ph-ph[0])/(ph[-1]-ph[0])); HAIR[-1]['C']=np.full((P2[...,0].size,3),.55) # a darker one under it, so there is hair behind the hair
grid('capb',P[2:]*[.99,.99,1],one('head',P[2:,:,0].size),surf=(0,.6,0,4),lod=(1,2),sheet=HAIR); HAIR[-1]['U']=uvgrid(P[2:],.5,.5,CW-1,CHT-1,(vv[2:]-vv[0])/(vv[-1]-vv[0]),(ph-ph[0])/(ph[-1]-ph[0])); HAIR[-1]['C']=np.full((P[2:,:,0].size,3),.5) # the fringe seen from inside, past the far cheek
# a solid tile of strands for the plaits, and a tuft for their ends
SB=(0,304,200,150); st=np.asarray(Image.fromarray(im[104:158,722:812].astype('uint8')).resize((SB[2],SB[3]),Image.LANCZOS),np.float32); HB_[SB[1]:SB[1]+SB[3],SB[0]:SB[0]+SB[2],:3]=st; HB_[SB[1]:SB[1]+SB[3],SB[0]:SB[0]+SB[2],3]=255
old=np.asarray(Image.open(W+KID+'-hairbox.png').convert('RGBA'),np.float32); TB=(204,304,130,200); tf=np.asarray(Image.open(W+KID+'-hairbox.png').convert('RGBA').crop((300,250,430,552)).resize((TB[2],TB[3]),Image.LANCZOS),np.float32); HB_[TB[1]:TB[1]+TB[3],TB[0]:TB[0]+TB[2]]=tf
HB_[560:597,4:304]=old[560:597,4:304]; HB_[560:597,4:304,:3]=(74,38,26); HB_[560:597,4:304,3]=np.clip(gauss(old[560:597,4:304,3],.5)*1.1-30,0,255); HB_[300:420,340:500]=(235,235,235,255); WHITE=(420,360) # and one plain light patch, for the ties
Image.fromarray(np.clip(HB_,0,255).astype('uint8')).save(W+KID+'-hairbox2.png'); HAIR_Y=(100,160)
TEAL=np.array([84,142,140])/235.
def frame(C_): # a rail that does not twist: sideways and up along a path
    T=np.gradient(C_,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); A=np.cross(T,[0,-1.,0]); A/=np.linalg.norm(A,axis=1,keepdims=True); B=np.cross(A,T); return T,A,B
def pipe(C_,ra,rb,A,B,n): a=np.linspace(0,2*np.pi,n+1); return C_[:,None]+A[:,None]*(np.cos(a)[None,:,None]*ra[:,None,None])+B[:,None]*(np.sin(a)[None,:,None]*rb[:,None,None])
PL_J={}
for sd in(-1,1): # hanging: from under the ear, out past the hood's edge, over the collar and down the front of the coat
    K_=np.array([(-103,-24,316),(-112,-50,338),(-114,-80,366),(-110,-104,404),(-105,-117,452),(-101,-123,505),(-99,-126,560)],float); L_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K_,axis=0),axis=1))]; n=52; s=np.linspace(0,1,n); from scipy.interpolate import CubicSpline; C_=CubicSpline(L_,K_)(s*L_[-1]); C_[:,0]*=-sd; Tn_,A,B=frame(C_)
    R_=np.interp(s,[0,.15,.5,.85,1],[21,22.5,21,17,10]); turns=4.6; bone=lambda k:lambda P:fallw(P,np.repeat(k*np.ones(1),P[...,0].size))
    kf=.25+.6*s
    s_='R' if C_[0,0]<0 else 'L'; full=L_[-1]+58; ab=np.array([12,L_[-1]*.36,L_[-1]*.70]); PL_J[s_]=[CubicSpline(L_,K_)(v)*[-sd,1,1] for v in ab]+[C_[-1]+Tn_[-1]*58]
    def pw(l): # how far along (px) to whose bone it belongs
        l=np.asarray(l,float); a=ss(0,24,l); b=ss(ab[1]-20,ab[1]+20,l); c=ss(ab[2]-20,ab[2]+20,l); return mixw(('head',1-a),('pa'+s_,a*(1-b)),('pb'+s_,b*(1-c)),('pc'+s_,c))
    for j in range(3):
        a=s*turns*2*np.pi+j*2*np.pi/3; ce=C_+A*(np.cos(a)*R_*.52)[:,None]+B*(np.sin(2*a)*R_*.34)[:,None]; T,A2,B2=frame(ce); P=pipe(ce,R_*.60,R_*.52,A2,B2,9); P[-1]=P[-1].mean(0)*.4+P[-1]*.6
        grid(f'plait{j}',P,pw(np.repeat(s*L_[-1],10)),surf=(0,.5,0,4),lod=(2,3),sheet=HAIR); u_=np.abs((np.linspace(0,2,10)+j*.37)%2-1); HAIR[-1]['U']=uvgrid(P,SB[0]+4,SB[1]+4,SB[2]-8,SB[3]-8,np.abs((s*3.2+j*.5)%2-1),u_); dp=(P-C_[:,None]); rr_=np.linalg.norm(dp-(dp*Tn_[:,None]).sum(-1,keepdims=True)*Tn_[:,None],axis=-1)/R_[:,None]; HAIR[-1]['C']=np.repeat(np.clip(.30+.95*ss(.35,1.08,rr_),0,1.15).reshape(-1,1),3,1)
    e=C_[-1]; t_=Tn_[-1]; a_,b_=A[-1],B[-1]; w1=lambda P:one('pc'+s_,P[...,0].size)
    # the tie: string wound round, and two loose ends
    s2=np.linspace(0,1,34); an=s2*4*2*np.pi; ce=e+t_*((s2-.5)*13)[:,None]+(a_*np.cos(an)[:,None]+b_*np.sin(an)[:,None])*9.5; T,A2,B2=frame(ce); P=pipe(ce,np.full(34,2.6),np.full(34,2.6),A2,B2,5); grid('tie',P,w1(P),surf=(0,.8,0,0),lod=(2,4),sheet=HAIR); HAIR[-1]['U']=np.tile(boxuv(*map(np.float64,WHITE)),(P[...,0].size,1)); HAIR[-1]['C']=np.tile(TEAL,(P[...,0].size,1))
    for pts in([(0,-9,0),(-17*sd*-1,-15,-7),(-19*sd*-1,-11,24)],[(0,-9,4),(9*sd*-1,-15,12),(6*sd*-1,-12,40)]): c2=np.array(pts,float); m=np.linspace(0,1,8)[:,None]; ce=e+(1-m)**2*c2[0]+2*m*(1-m)*c2[1]+m*m*c2[2]; T,A2,B2=frame(ce); P=pipe(ce,np.full(8,2.3),np.full(8,2.3),A2,B2,5); grid('end',P,w1(P),surf=(0,.8,0,0),lod=(2,4),sheet=HAIR); HAIR[-1]['U']=np.tile(boxuv(*map(np.float64,WHITE)),(P[...,0].size,1)); HAIR[-1]['C']=np.tile(TEAL,(P[...,0].size,1))
    # the brush of hair after it
    tip=e+t_*50; m=np.linspace(0,1,8); core=e+t_*4+(tip-e)[None]*m[:,None]; T,A2,B2=frame(core); P=pipe(core,np.interp(m,[0,.25,.7,1],[8,12,10,3]),np.interp(m,[0,.25,.7,1],[8,11,9,3]),A2,B2,9); P[-1]=P[-1].mean(0); grid('brush',P,w1(P),surf=(0,.55,0,4),lod=(1,2),sheet=HAIR); HAIR[-1]['U']=uvgrid(P,SB[0]+6,SB[1]+4,SB[2]-12,SB[3]-8,m,np.abs(np.linspace(0,2,10)%2-1)); HAIR[-1]['C']=np.repeat(np.repeat(np.interp(m,[0,.4,1],[.5,.8,.85]),10)[:,None],3,1)
    for i in range(22):
        an=i/22*2*np.pi+rng.normal(0,.2); o=a_*np.cos(an)+b_*np.sin(an); ln=rng.uniform(44,66); m=np.linspace(0,1,6); ce=e+t_*3+(t_*ln)[None]*m[:,None]+o[None]*np.interp(m,[0,.35,.75,1],[7,12,12,rng.uniform(4,13)])[:,None]; sdv=np.cross(t_,o); w_=np.interp(m,[0,.4,1],[6,8,6]); P=np.stack([ce-sdv*w_[:,None],ce+sdv*w_[:,None]],1); grid('wisp',P,w1(P),surf=(0,.55,0,4),lod=(5,5),sheet=HAIR); x0=rng.uniform(0,.55); HAIR[-1]['U']=uvgrid(P,TB[0]+4+x0*(TB[2]-8),TB[1],(TB[2]-8)*.44,TB[3]-1,m,np.array([0.,1.])); HAIR[-1]['C']=np.repeat(np.repeat(np.interp(m,[0,.4,1],[.55,.95,1.05]),2)[:,None],3,1)
for p in HAIR: p['T']=tris(p); p['N']=norm(p['P'],p['T'])
for p in HAIR: # outside out
    c=np.repeat(p['P'].mean(1),p['P'].shape[1],0) if p['P'].shape[1]>2 else np.repeat(e[None],len(p['N']),0)
    if p['name'][:3]=='cap': c=np.array([0,YC-CY,200.])
    if (p['N']*(p['P'].reshape(-1,3)-c)).sum()<0 and p['P'].shape[1]>2: p['flip']=not p['flip']; p['T']=tris(p); p['N']=-p['N']
    if p['name']=='capb': p['flip']=not p['flip']; p['T']=tris(p)
