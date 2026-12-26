# The face in the picture, cleaned: no hair, glasses or eyeballs in it, the studio's big soft shadows evened out. facepaint.py kid (marks.py has run). Own Python: needs cv2
import numpy as np, cv2, sys, os
from PIL import Image
K=sys.argv[1]; W='/tmp/w/'; a=np.load(W+K+'-pic.npy'); im=np.asarray(Image.open(os.environ.get('KIDS_PICS','/mnt/project-files/tripo/views')+f'/{K}/front.jpg').convert('RGB')).copy(); k=3; x0,y0=int(a[:468,0].min())-60,int(a[:468,1].min())-90; x1,y1=int(a[:468,0].max())+60,int(a[:468,1].max())+60
c=cv2.resize(im[y0:y1,x0:x1],None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC); p=((a-[x0,y0])*k).astype(np.float32); H,Wd=c.shape[:2]
def poly(ix,grow=0,hull=True):
    m=np.zeros((H,Wd),np.uint8); q=p[ix].astype(np.int32); cv2.fillPoly(m,[cv2.convexHull(q) if hull else q],255); return cv2.dilate(m,np.ones((3,3),np.uint8),iterations=grow) if grow>0 else cv2.erode(m,np.ones((3,3),np.uint8),iterations=-grow) if grow else m
RE=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246]; LE=[362,382,381,380,374,373,390,249,263,466,388,387,386,385,384,398]; LIP=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185]; RB=[70,63,105,66,107,55,65,52,53,46]; LB=[300,293,334,296,336,285,295,282,283,276]; OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
oval=poly(OV,2); eyes=poly(RE)|poly(LE); eyeb=poly(RE,14)|poly(LE,14); lips=poly(LIP,8); brow=poly(RB,9)|poly(LB,9); nos=poly([98,97,2,326,327,45,275,64,294],2)
fr=lambda im:cv2.cvtColor(im,cv2.COLOR_RGB2LAB).astype(np.float32); lab=fr(c); core=poly([50,205,206,216,192,214,280,425,426,436,416,434,151,9,8,168],0)&~lips&~nos&~eyeb; med=np.median(lab[core>0],0); D=lambda m,n:cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8),iterations=n)>0
Y,X=np.mgrid[0:H,0:Wd]; src=c.copy(); bad=np.zeros((H,Wd),bool); BR,BL=poly(RB,7)>0,poly(LB,7)>0
if K=='sage': # thin gold rims, all the way round. They are real ones in the game
    g=c.astype(np.float32); yel=(g[...,0]-g[...,2]>50)&(g[...,1]>g[...,0]*.60)&(g[...,1]>80); ey=p[RE+LE,1]; bad=D(yel&(Y>ey.min()-45)&(Y<ey.max()+60),3); bad|=D(yel&(abs(X-p[1,0])<90)&(Y>ey.max()+60)&(Y<p[0,1]),4)
if K=='ivy': # the brow under her fringe is the other one, mirrored through the features
    from scipy.interpolate import RBFInterpolator
    MR=np.load(W+'mirror.npy'); ok=np.r_[MR[MR]==np.arange(468)]; f=RBFInterpolator(p[:468][ok],p[:468][MR][ok],kernel='thin_plate_spline',smoothing=3); yy,xx=np.mgrid[0:H:6,0:Wd:6]; q=f(np.c_[xx.reshape(-1),yy.reshape(-1)]).reshape(xx.shape+(2,)).astype(np.float32); q=cv2.resize(q,(Wd,H)); mr=cv2.remap(c,q[...,0],q[...,1],cv2.INTER_LINEAR); BL=cv2.remap(BR.astype(np.uint8),q[...,0],q[...,1],cv2.INTER_NEAREST)>0
    side=(X>p[168,0]+4)&(Y<p[386,1]-22); w=cv2.GaussianBlur(side.astype(np.float32),(0,0),5)[...,None]; src=(c*(1-w)+mr*w).astype(np.uint8)
if K in('milo','ivy','wren'): # hair over the forehead
    l2=fr(src); hair=((l2[...,0]<med[0]-34)|(l2[...,2]<med[2]-15))&(Y<min(p[159,1],p[386,1])-26)&~BR&~BL; bad|=D(hair,7)&~(cv2.erode((BR|BL).astype(np.uint8),np.ones((3,3),np.uint8),iterations=4)>0)&~(eyes>0)
if K=='milo': # nothing but clear forehead above the brows
    top=np.interp(X,p[RB[:5]+LB[:5]][:,0][np.argsort(p[RB[:5]+LB[:5]][:,0])],p[RB[:5]+LB[:5]][:,1][np.argsort(p[RB[:5]+LB[:5]][:,0])])-34; band=(Y<top); lo=cv2.GaussianBlur(np.where((band&~bad)[...,None],src,0).astype(np.float32),(0,0),22)/np.maximum(cv2.GaussianBlur((band&~bad).astype(np.float32),(0,0),22),1e-2)[...,None]; w=cv2.GaussianBlur((band).astype(np.float32),(0,0),8)[...,None]; src=np.where(cv2.GaussianBlur((band&~bad).astype(np.float32),(0,0),22)[...,None]>.02,src*(1-w)+lo*w,src).astype(np.uint8); bad&=~band
if K=='ivy':
    hair=((l2[...,0]<med[0]-30)|(l2[...,2]<med[2]-13))&~BR&~BL&~(eyeb>0)&~(lips>0)&~(nos>0); bad=D(hair,8)&~(cv2.erode((BR|BL).astype(np.uint8),np.ones((3,3),np.uint8),iterations=4)>0)&~(eyeb>0); gs=((oval>0)&~bad&~BR&~BL&~(eyeb>0)).astype(np.float32); lo=0; ww=0
    for sg in(12,40): b_=cv2.GaussianBlur(gs,(0,0),sg); v=cv2.GaussianBlur(src*gs[...,None],(0,0),sg); lo=lo+v*(1 if sg==12 else .02); ww=ww+b_*(1 if sg==12 else .02)
    w=cv2.GaussianBlur(bad.astype(np.float32),(0,0),2)[...,None]; w=np.where(bad[...,None],np.maximum(w,.98),w); src=(src*(1-w)+lo/np.maximum(ww,1e-5)[...,None]*w).astype(np.uint8); bad[:]=False
if K=='wren': # clear forehead above the brows, whatever the fringe does there
    q_=lambda ix:(p[ix][:,0][np.argsort(p[ix][:,0])],p[ix][:,1][np.argsort(p[ix][:,0])]); xs,ys=q_(RB[:5]+LB[:5]); top=np.interp(X,xs,ys)-13; band=(Y<top); ok_=band&~bad; w0=cv2.GaussianBlur(ok_.astype(np.float32),(0,0),26); lo=cv2.GaussianBlur(np.where(ok_[...,None],src,0).astype(np.float32),(0,0),26)/np.maximum(w0,1e-3)[...,None]; lo=np.where(w0[...,None]>.01,lo,np.median(c[core>0],0)); w=cv2.GaussianBlur(band.astype(np.float32),(0,0),4)[...,None]; src=(src*(1-w)+lo*w).astype(np.uint8); bad&=~band
out=cv2.inpaint(src,bad.astype(np.uint8)*255,7,cv2.INPAINT_TELEA) if bad.any() else src
if K=='dex': # his smile creases on one side only in the picture; the smooth side does for both
    from scipy.interpolate import RBFInterpolator
    MR=np.load(W+'mirror.npy'); ok=np.r_[MR[MR]==np.arange(468)]; f=RBFInterpolator(p[:468][ok],p[:468][MR][ok],kernel='thin_plate_spline',smoothing=3); yy,xx=np.mgrid[0:H:6,0:Wd:6]; q=f(np.c_[xx.reshape(-1),yy.reshape(-1)]).reshape(xx.shape+(2,)).astype(np.float32); q=cv2.resize(q,(Wd,H)); mr=cv2.remap(out,q[...,0],q[...,1],cv2.INTER_LINEAR); w=cv2.GaussianBlur(((X<p[13,0])&(Y>p[2,1]+14)).astype(np.float32),(0,0),12)[...,None]; out=(out*(1-w)+mr*w).astype(np.uint8)
if K=='ivy': # both brows drawn again, hair by hair: half of one is under her fringe
    out=cv2.inpaint(out,((D(BR,10)|D(BL,10))&~(eyeb>0)).astype(np.uint8)*255,9,cv2.INPAINT_TELEA); rg=np.random.default_rng(1); lay=np.zeros((H*2,Wd*2),np.uint8); MX=p[168,0]; t0=np.linspace(0,1,5)
    for sd,up_,lw_ in((1,[70,63,105,66,107],[46,53,52,65,55]),(-1,[70,63,105,66,107],[46,53,52,65,55])): # what the fringe hides is guesswork: the other side, mirrored
        qu=np.stack([p[i] for i in up_]); ql=np.stack([p[i] for i in lw_])
        if sd<0: qu,ql=f(qu),f(ql)
        for n in range(420):
            t=rg.random(); c_=lambda q:np.array([np.interp(t,t0,q[:,0]),np.interp(t,t0,q[:,1])]); a,b=c_(qu),c_(ql); th=np.interp(t,[0,.25,.8,1],[.10,.55,.95,.75]); mid=a*.55+b*.45; o_=mid+(b-a)*(rg.random()-.5)*th; d_=np.array([-9.*sd,-5-5*t])*np.interp(t,[0,1],[1.,.8])*rg.uniform(.8,1.5); e_=o_+d_*[1,np.interp(t,[0,.4,1],[-.7,.1,1.])]; f_=lambda q:(int(2*q[0]),int(2*q[1])); cv2.line(lay,f_(o_),f_(e_),255,2,cv2.LINE_AA)
    lay=cv2.GaussianBlur(cv2.resize(lay,(Wd,H),interpolation=cv2.INTER_AREA),(0,0),1.1).astype(np.float32)[...,None]/255*.88; out=(out*(1-lay)+np.array([44,30,34])*lay).astype(np.uint8)
wh=fr(out); sc=(eyeb>0)&(wh[...,0]>med[0]+(4 if K!='dex' else 2))&(np.hypot(wh[...,1]-128,wh[...,2]-128)<np.hypot(*(med[1:]-128))*.62); sc|=(eyeb>0)&((wh[...,1]<130)|(wh[...,0]<med[0]*.30)) if K=='wren' else False; eyes=np.where(D(sc,2)&(poly(RE,9)|poly(LE,9)>0),255,eyes).astype(np.uint8)
lash=(np.array([26,15,12]) if K not in('dex','wren') else np.array([58,30,20]) if K=='dex' else np.array([84,44,32])); e=cv2.erode(eyes,np.ones((3,3),np.uint8),iterations=1)>0; o2=out.copy(); o2[e]=lash if K!='wren' else (lash+(np.array([158,104,88])-lash)*np.clip((Y-np.where(X<p[168,0],p[RE,1].mean(),p[LE,1].mean())+4)/22,0,1)[...,None])[e]; soft=cv2.GaussianBlur(e.astype(np.float32),(0,0),1.6)[...,None]; out=(out*(1-soft)+(lash if K!='wren' else o2)*soft).astype(np.uint8)
if K=='wren': # round the eyes only soft skin: the lids are the model's own, a second pair painted beside them reads as bags
    ey=(poly(RE,7)|poly(LE,7))>0; ring=((poly(RE,34)|poly(LE,34))>0)&~D(brow,2); g_=(ring&~((poly(RE,16)|poly(LE,16))>0)&(fr(out)[...,0]>med[0]-45)).astype(np.float32); g_*=(fr(out)[...,0]<med[0]+8); bl=lambda q:sum(cv2.GaussianBlur(q,(0,0),z)*k_ for z,k_ in((16,1.),(40,.05))); lo=bl(out*g_[...,None].astype(np.float32))/np.maximum(bl(g_),1e-6)[...,None]
    cy=np.where(X<p[168,0],p[RE,1].mean(),p[LE,1].mean()); up=np.clip((cy+6-Y)/14,0,1); in_=cv2.GaussianBlur(D(ey,3).astype(np.float32),(0,0),2.2); fill=lo*(1-up[...,None]*in_[...,None]*.42)+np.array([-2,-9,-8])*in_[...,None]; w=cv2.GaussianBlur(((poly(RE,29)|poly(LE,29))>0).astype(np.float32),(0,0),6)[...,None]*np.where(D(ey,3),1.,.86)[...,None]; w=np.maximum(w,D(ey,4)[...,None]); w=cv2.GaussianBlur(w.astype(np.float32),(0,0),1.5)[...,None]; out=np.clip(out*(1-w)+fill*w,0,255).astype(np.uint8)
if K=='wren': # and the dimples at the corners of the mouth half as deep: the game's light digs them again
    for i,sg in((61,-1),(291,1)): q=p[i]+[sg*16,2]; w=np.exp(-(((X-q[0])/30)**2+((Y-q[1])/30)**2))[...,None]*.7; L=fr(out); lo=cv2.GaussianBlur(L,(0,0),26); L=L+np.maximum(lo+3-L,0)*w; out=cv2.cvtColor(np.clip(L,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB)
if K in('ivy','dex'): # the underside of the nose gets the game's own shadow on top of the painted one
    N=cv2.GaussianBlur((D(nos,7)).astype(np.float32),(0,0),7)[...,None]; L=fr(out); t=np.array([med[0],med[1]+5,med[2]]); L=L+(t-L)*N*(.52 if K=='ivy' else .38); out=cv2.cvtColor(np.clip(L,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB)
# even out: only the broad light goes, blush and painted form stay
L=cv2.cvtColor(out,cv2.COLOR_RGB2LAB).astype(np.float32); good=((oval>0)&~(cv2.dilate(brow|eyeb|lips|nos,np.ones((3,3),np.uint8),iterations=6)>0)).astype(np.float32); s=26*k/3*1.6; low=cv2.GaussianBlur(L[...,0]*good,(0,0),s)/np.maximum(cv2.GaussianBlur(good,(0,0),s),1e-3); ref=np.median(L[...,0][good>0]); L[...,0]=np.clip(L[...,0]+(ref-low)*.55*(cv2.GaussianBlur(good,(0,0),s)>1e-3),0,255); out=cv2.cvtColor(L.astype(np.uint8),cv2.COLOR_LAB2RGB)
if K=='dex': L=fr(out); L[...,1]+=3; L[...,2]+=4; out=cv2.cvtColor(np.clip(L,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB) # the game's light washes pale skin out
skin=np.median(out[good>0],0); print(K,'skin',skin); ins=cv2.distanceTransform(oval,cv2.DIST_L2,5); wt=np.clip((ins-12)/60,0,1); wt=np.maximum(wt,0); wt=wt*wt*(3-2*wt)
np.savez(W+K+'-face.npz',img=out,wt=wt,x0=x0,y0=y0,k=k,skin=skin); Image.fromarray(np.concatenate([c,(out*wt[...,None]+skin*(1-wt[...,None])).astype(np.uint8)],1)).save(W+K+'-facepaint.png')
