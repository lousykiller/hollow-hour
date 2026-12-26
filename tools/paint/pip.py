# Pip's two sheets, cut from her pictures: skin, glass eyes, wood, satin, linen and nightgown (pip-sheet.webp, with pip-folds.webp for the light), and her hair (pip-hair.webp: long waves above, the fringe below).
#   python3 tools/paint/pip.py <four views in one picture> <blank face, eyes open> <hair laid out flat on black> [folder for previews]
# Her head in the game is built to the outline of the blank face (pip_cloth.js, HALF), so that picture only has to be laid on from the front.
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as G, map_coordinates as mc, binary_erosion, binary_dilation, distance_transform_edt as edt
BOX=json.load(open('src/render/characters/pip_sheet.json')); rd=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255; PIC,FACE,HAIR=[rd(p) for p in sys.argv[1:4]]
rng=np.random.default_rng(4); lum=lambda a:a@np.array([.299,.587,.114],np.float32); g3=lambda a,s:np.stack([G(a[...,c],s,mode='nearest') for c in range(a.shape[-1])],-1); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
grab=lambda x,y,im:np.stack([mc(im[...,c],[y,x],order=1,mode='nearest') for c in range(im.shape[-1])],-1)
SH=np.zeros((1024,1024,3),np.float32); AL=np.ones((1024,1024),np.float32); box=lambda n:(slice(BOX[n][1],BOX[n][1]+BOX[n][3]),slice(BOX[n][0],BOX[n][0]+BOX[n][2]))
def put(n,a,al=None): SH[box(n)]=a; AL[box(n)]=1 if al is None else al
def even(rgb,s,k): L=G(lum(rgb),s,mode='nearest'); return np.clip(rgb*((L.mean()/np.maximum(L,.02))**k)[...,None],0,1)
# ---- the face: metres to the picture
P,CX,EYE=4523.,882.,1103.; col=lambda x:CX-x*P; row=lambda y:EYE-(y-.01)*P
def heal(im,m,s=(6,14,40)): # what lies under a mask: the skin round it, with the grain of the forehead
    k=(~m).astype(np.float32); low=np.zeros_like(im); left=np.ones(m.shape+(1,))
    for q in s: g=G(k,q)[...,None]; t=np.clip(g*3,0,1)*left; low+=t*g3(im*k[...,None],q)/np.maximum(g,1e-4); left=left-t
    low+=left*im[~m].mean(0); a,b=m.shape; p=FACE[330:760,560:1200]; p=p/g3(p,9); p=np.concatenate([p,p[:,::-1]],1); p=np.concatenate([p,p[::-1]],0); tex=np.tile(p,(a//p.shape[0]+1,b//p.shape[1]+1,1))[:a,:b]; t=G(k,3)[...,None]*k[...,None]; return im*t+low*tex*(1-t)
yy,xx=np.mgrid[0:FACE.shape[0],0:FACE.shape[1]].astype(np.float32); bg=np.median(FACE[:100].reshape(-1,3),0); warm=(FACE[...,0]-FACE[...,2])>.028; warm[2000:]=False; warm=binary_erosion(warm,iterations=6)
prof=np.array([(187,0),(270,344),(360,467),(450,545),(540,595),(630,628),(720,648),(810,658),(900,663),(990,661),(1170,668),(1350,671),(1440,595),(1530,555),(1620,499),(1710,428),(1800,340),(1890,236),(1980,60),(1986,0)],float); half=np.interp(yy[:,0],prof[:,0],prof[:,1]); inside=(np.abs(xx-CX)<half[:,None]-16)&warm
_,(iy,ix)=edt(~inside,return_indices=True); skin=FACE[iy,ix]; skin=np.where(inside[...,None],FACE,g3(skin,5))
eyes=np.zeros(inside.shape,bool); 
for ex in(541,1215): eyes|=((xx-ex)/205)**2+((yy-1092)/152)**2<1
nose=np.zeros(inside.shape,bool); im=Image.new('L',FACE.shape[1::-1]); ImageDraw.Draw(im).polygon([(800,925),(955,925),(1010,1200),(1030,1350),(770,1350),(768,1200)],fill=1); nose=np.asarray(im)>0
skin=heal(skin,eyes); skin=heal(skin,nose)
flip=lambda a:np.roll(a[:,::-1],int(round(2*CX-FACE.shape[1]+1)),1); low=g3(skin,26); both=(low+flip(low))/2; both=both*.45+flip(low)*0+low*0+.55*np.where((xx<CX)[...,None],low,flip(low)); both=g3(both,8); m_=both[inside].mean(0); skin=np.clip(skin*(both+(m_-both)*.22)/low,0,1) # the studio lamp stood on one side: the lit half counts for more
ck=(1-ss(.6,1.,np.hypot((xx-1235)/235,(yy-1365)/190)))[...,None]; skin=skin*(1-ck)+np.roll(skin[:,::-1],int(round(2*CX-FACE.shape[1]+1)),1)*ck # one cheek was smudged: both take the clean one
for ex in(541,1215): e=np.hypot((xx-ex)/190,(yy-1085)/135); k=(1-ss(.72,1.15,e))[...,None]; skin=skin*(1-k*np.array([.16,.24,.25])) # a little tired under the lids
x,y,w,h=BOX['face']; X,Y=np.meshgrid((.5-(np.arange(w)+.5)/w)*.31,.218-(np.arange(h)+.5)/h*.41); small=lambda im,s:g3(im,s); put('face',grab(col(X),row(Y),small(skin,1.2)))
x,y,w,h=BOX['nose']; X,Y=np.meshgrid(np.linspace(790,985,w),np.linspace(950,1245,h)); half_=np.interp(Y[:,0],[950,1100,1180,1245],[34,50,64,68]); n_=grab(CX-6+(X-CX)/97*half_[:,None]*.93,Y,small(FACE,.8)); n_=(n_+n_[:,::-1])/2; put('nose',n_)
# the glass eye: iris and pupil as a disc seen from the front, the lid's shadow and the lamp taken out by turning the clean lower half up
x,y,w,h=BOX['iris']; cx,cy,r=1181.,1112.,104.; u=(np.arange(w)+.5)/w*2-1; X,Y=np.meshgrid(u,u); rad=np.hypot(X,Y); an=np.arctan2(Y,X); an=np.where(Y<0,-an,an); lo,hi=np.radians(12),np.radians(168); A=lo+(an/np.pi)*(hi-lo); I=grab(cx+np.cos(A)*rad*r,cy+np.sin(A)*rad*r,small(FACE,.6)); I2=grab(cx+np.cos(np.pi-A)*rad*r,cy+np.sin(np.pi-A)*rad*r,small(FACE,.6)); t=(Y<0)[...,None]; I=np.where(t,I2,I)
seam=np.exp(-(Y/.10)**2)[...,None]*(rad>.05)[...,None]; I=I*(1-seam)+(I+I2)/2*seam; I=np.clip((I-.02)*1.30,0,1)*np.array([.96,1.03,1.10]); I*=(1-.55*ss(.86,1.0,rad))[...,None]; I=np.where((rad<.40)[...,None],I*(ss(.33,.40,rad))[...,None]+.012,I); put('iris',I)
x,y,w,h=BOX['white']; put('white',np.array([.90,.875,.83])*(1+.012*G(rng.normal(size=(h,w)),2)[...,None]*4)*np.ones((h,w,1)))
x,y,w,h=BOX['lid']; X,Y=np.meshgrid(np.linspace(620,1130,w),np.linspace(330,740,h)); l_=grab(X,Y,small(FACE,1.5)); put('lid',even(l_,14,.9)*np.array([.97,.90,.87]))
# ---- cloth, wood, satin
soft=g3(PIC,.6); q=2720/1500
def swatch(n,x0,y0,x1,y1,s=12,k=.8,im=soft): x,y,w,h=BOX[n]; X,Y=np.meshgrid(np.linspace(x0,x1,w),np.linspace(y0,y1,h)); put(n,even(grab(X,Y,im),s,k))
x,y,w,h=BOX['wood']; X,Y=np.meshgrid(np.linspace(144*q,162*q,w),np.linspace(695*q,758*q,h)); w_=even(grab(X,Y,soft),30,.9); m_=lum(w_)[...,None]; put('wood',np.clip((m_+(w_-m_)*.62)*(.66/w_.mean()),0,1))
x,y,w,h=BOX['satin']; X,Y=np.meshgrid(np.linspace(0,1,w),np.linspace(0,1,h)); r_=np.array([.70,.10,.12]); put('satin',np.clip(r_*(.86+.10*np.sin(X*9+Y*2)+.05*np.sin(X*23+1)+.035*G(rng.normal(size=(h,w)),(.4,5))*5)[...,None]*np.where((np.abs(Y-.5)>.455)[...,None],.62,1.),0,1))
def plain(x0,y0,x1,y1,w,h): # the smoothest bit of cloth in a stretch of the picture
    L=lum(soft); best=min(((L[y:y+h,x:x+w]/G(L[y:y+h,x:x+w],9)).std()+.6*L[y:y+h,x:x+w].std(),x,y) for x in range(int(x0*q),int(x1*q)-w,6) for y in range(int(y0*q),int(y1*q)-h,6)); print('plain cloth',best); return soft[best[2]:best[2]+h,best[1]:best[1]+w]
LIN=plain(110,430,275,640,46,70)
def weave(w,h,seed): p=LIN/g3(LIN,5)*LIN.reshape(-1,3).mean(0); p=np.concatenate([p,p[:,::-1]],1); p=np.concatenate([p,p[::-1]],0); n=G(np.random.default_rng(seed).normal(size=(h,w)),(h/9,w/9)); n/=n.std(); return np.tile(p,(h//p.shape[0]+1,w//p.shape[1]+1,1))[:h,:w]*(1+np.clip(n,-2,2)*.035)[...,None]
for n,s in(('linen',1),('sleeve',2)): put(n,weave(BOX[n][2],BOX[n][3],s))
put('plain',np.full((BOX['plain'][3],BOX['plain'][2],3),.93))
f=lambda t,K,j:np.interp(t,[k[0] for k in K],[k[j]*q for k in K])
FR=[(388,147,232),(440,133,247),(500,120,262),(560,110,270),(610,104,276),(655,97,283),(684,92,285)]; BK=[(462,877,1005),(500,869,1013),(560,860,1021),(610,853,1027),(655,846,1033),(684,842,1036)]
def side(K,y0,y1,w,h,sgn,mx): u=(np.arange(w)+.5)/w; t=np.linspace(y0,y1,h); a,b=f(t,K,1),f(t,K,2); s=.5+sgn*(.5-mx)*np.sin(2*np.pi*u); return grab(a[:,None]+(b-a)[:,None]*s,np.broadcast_to((np.abs(t-K[0][0]-3)+K[0][0]+3)[:,None]*q,(h,w)),soft)
def turned(n,F_,B_,ys,ev,mx=.13): # u=0 in front, then towards her left (-x is on the right of the picture)
    x,y,w,h=BOX[n]; u=(np.arange(w)+.5)/w; a=side(F_,*ys,w,h,-1,mx); b=side(B_,*ys,w,h,1,mx+.09); k=ss(-.12,.12,np.cos(2*np.pi*u))[None,:,None]; return even(a*k+b*(1-k),*ev)
sk=turned('skirt',FR,BK,(388,684),(70,.75)); h=BOX['skirt'][3]; t=np.linspace(0,1,h)[:,None,None]; w=BOX['skirt'][2]
u=np.arange(w)/w*2*np.pi; hem=.965-.022*(.5+.5*np.sin(u*7+1))*(.5+.5*np.sin(u*13))-.012*np.abs(np.sin(u*31+2*np.sin(u*3))); thread=G(rng.normal(size=(h,w)),(5,.45)); thread/=thread.std(); v=np.linspace(0,1,h)[:,None]; al=np.clip((hem[None]-v+.007*thread*(v>.9))*42+.5,0,1); sk*=1-.30*ss(.10,0,hem[None]-v)[...,None]*np.array([.6,.8,1.]); put('skirt',sk,al)
x,y,w,h=BOX['front']; X,Y=np.meshgrid(np.linspace(150*q,232*q,w),np.linspace(290*q,386*q,h)); put('front',even(grab(X,Y,soft),45,.8))
def lace(w,h,n): # scallops with eyelets, drawn as thread
    k=4; im=Image.new('L',(w*k,h*k)); d=ImageDraw.Draw(im); W,H=w*k,h*k; s=W/n; d.rectangle([0,0,W,H*.34],fill=255)
    for i in range(-1,n+1):
        cx=(i+.5)*s; d.ellipse([cx-s*.52,H*.02,cx+s*.52,H*.94],fill=255)
        for a in np.linspace(.25,np.pi-.25,7): X_,Y_=cx+np.cos(a)*s*.36,H*.46+np.sin(a)*H*.33; d.ellipse([X_-s*.055,Y_-s*.055,X_+s*.055,Y_+s*.055],fill=0)
        d.ellipse([cx-s*.13,H*.42,cx+s*.13,H*.42+s*.26],fill=0); d.ellipse([i*s-s*.07,H*.2,i*s+s*.07,H*.2+s*.14],fill=0)
    return np.asarray(im.resize((w,h),Image.BOX),np.float32)/255
x,y,w,h=BOX['lace']; a=lace(w,h,14); e=G(a,1.2)-G(a,4); put('lace',weave(w,h,7)*(1.06+.5*e)[...,None],a)
x,y,w,h=BOX['lash']; im=Image.new('L',(w*4,h*4)); d=ImageDraw.Draw(im) # lashes: rooted along the top edge, longer towards the outside
for i in range(26):
    t=(i+.5)/26+rng.normal(0,.006); L_=(.35+.60*t**.8)*rng.uniform(.8,1.0); x0=t*w*4; pts=[(x0+(t-.35)*46*s_*s_+rng.normal(0,1),s_*L_*h*4) for s_ in np.linspace(0,1,9)]
    for j in range(8): d.line([pts[j],pts[j+1]],fill=255,width=int(round(11*(1-j/8)+4)))
d.rectangle([0,0,w*4,22],fill=255); a=np.asarray(im.resize((w,h),Image.BOX),np.float32)/255; put('lash',np.array([.26,.16,.11])*np.ones((h,w,1)),np.clip(a*1.6,0,1))
for n,k in dict(face=.35,nose=.2,skirt=.5,front=.5,sleeve=.5,linen=.5,wood=.4,lid=.3).items(): c=SH[box(n)]; L=lum(c)+.02; SH[box(n)]=np.clip(c*((L/G(L,7,mode='nearest'))**k)[...,None],0,1)
def save(a,p,**k): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(p,method=6,**k)
save(np.dstack([SH,AL]),'public/models/pip-sheet.webp',quality=86,alpha_quality=90)
L=lum(SH); L[box('iris')]=.5; L[box('satin')]=.5; hgt=(G(L,.7)-G(L,5))*1.0+(G(L,2.5)-G(L,18))*.7; hgt[box('face')]*=.8; gy,gx=np.gradient(hgt); nn=np.stack([-gx*7,-gy*7,np.ones_like(L)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); Image.fromarray(((nn*.5+.5)*255+.5).astype(np.uint8)).resize((512,512),Image.BOX).save('public/models/pip-folds.webp',quality=84,method=6)
# ---- the hair: one panel that repeats round her head. Black behind it is taken out of the colour, so no strand has a dark edge
def loop(a,b): n=a.shape[1]-b; t=ss(0,1,np.linspace(0,1,b))[None,:,None]; o=a[:,:n].copy(); o[:,:b]=a[:,:b]*t+a[:,n:]*(1-t); return o
h_=HAIR[:,40:2008]; l_=h_.max(-1); a_=np.clip((l_-.10)/.22,0,1); a_=ss(.30,.62,G(a_,2.2)); a_=1-(1-a_)*ss(1000,1330,np.arange(a_.shape[0]))[:,None]; tone=np.array([.80,.66,.47]); solid=binary_erosion(l_>.42,iterations=1); _,(iy,ix)=edt(~solid,return_indices=True); fillc=g3(h_[iy,ix],1.0); k=np.clip(a_*1.0,0,1)[...,None]; dark=1-.55*(1-np.clip((l_-.12)/.34,0,1))[...,None]; c_=np.where(solid[...,None],h_,fillc*np.maximum(dark,.62)); l2=lum(c_)[...,None]; warm_=tone/lum(tone)*(.24+.52*l2); k_=ss(.52,.40,l2); c_=c_*(1-k_)+warm_*k_
top=np.dstack([c_,a_]); top=loop(top,220); T=np.asarray([np.asarray(Image.fromarray(top[...,c].astype(np.float32)).resize((1024,760),Image.LANCZOS)) for c in range(4)]).transpose(1,2,0)
L=lum(T[...,:3]); T[...,:3]*=((L.mean()/G(L,(60,40),mode=('nearest','wrap')))**.5)[...,None]; blond=lambda a:(lambda b:np.clip((b*.78+lum(b)[...,None]*.22)*np.array([1.07,1.05,1.01]),0,1))(np.clip(a,0,1)**.80); T[...,:3]=blond(T[...,:3]) # honey reads as brown at night, so she is paler here than in the picture
# the fringe: straight strands from the top of the picture, cut into tips
F=np.dstack([h_[0:700],np.ones((700,h_.shape[1]))]); F=loop(F,220); F=np.asarray([np.asarray(Image.fromarray(F[...,c].astype(np.float32)).resize((1024,252),Image.LANCZOS)) for c in range(4)]).transpose(1,2,0); w,h=1024,252; tip=np.zeros(w); x0=0; cuts=[]
while x0<w: d=rng.uniform(22,52); cuts.append((x0,min(w,x0+d))); x0+=d
for a,b in cuts: i=np.arange(int(a),int(b)); u=(i-a)/(b-a); pk=rng.uniform(.3,.7); shp=np.where(u<pk,u/pk,(1-u)/(1-pk)); tip[i]=rng.uniform(.62,.72)+(rng.uniform(.18,.29))*np.clip(shp,0,1)**.55
tip+=.045*np.clip((lambda n:n/n.std())(G(rng.normal(size=w),1.6,mode='wrap')),-2,1.4)*1.; v=np.linspace(0,1,h)[:,None]; st=G(rng.normal(size=(h,w)),(9,.7),mode='wrap'); st/=st.std(); lean=np.array([np.interp((np.arange(w)-14*np.sin(r_*2.2))%w,np.arange(w),tip) for r_ in v[:,0]]); F[...,3]=np.clip((lean-v+.012*st*ss(.35,.8,v))*13+.5,0,1); F[...,:3]=blond(F[...,:3])*(1-.20*ss(.12,0,lean-v))[...,None]
H_=np.zeros((1024,1024,4),np.float32); H_[:760]=T; H_[760:772]=T[-1:]*[1,1,1,0]; H_[772:]=F; H_[...,:3]=np.clip(H_[...,:3],0,1); H_[766:772,:,:3]=F[:1,:,:3]
save(H_,'public/models/pip-hair.webp',quality=84,alpha_quality=80)
if len(sys.argv)>4: o=np.ones((1024,2048,3),np.float32)*np.array([.2,.3,.5],np.float32); o[:,:1024]=SH*AL[...,None]+o[:,:1024]*(1-AL[...,None]); o[:,1024:]=H_[...,:3]*H_[...,3:]+o[:,1024:]*(1-H_[...,3:]); save(o,sys.argv[4]+'/pip-prev.png')
