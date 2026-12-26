# Making a sculpted face look like its picture. The same 468 features are found in the picture and on the sculpt (like0.py, marks.py);
# this bends the sculpt until they lie in the same places, from the front and in profile, and knows afterwards where in the picture every bit of skin is.
from cast import *; from ex import *
from scipy.interpolate import RBFInterpolator
import scipy.sparse as sp
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
MOOD=dict(milo=dict(smileL=.56,smileR=.56),dex=dict(smileL=.46,smileR=.46),sage={},ivy=dict(smileL=.25,smileR=.25),wren=dict(smileL=.5,smileR=.5))[KID] # the look in the picture; what the sculpt has to add to rest to wear it
PIC=os.environ.get('KIDS_PICS','/mnt/project-files/tripo/views')+'/'+KID+'/'
class Like:
    def __init__(s,P0,T,body,M0,EC,ER,HC):
        a=np.load(W+KID+'-pic.npy'); b=np.load(W+KID+'-sculpt.npy'); f=json.load(open(W+KID+'-front0.json')); H=f['H']; s.EC,s.ER=EC,ER
        b=np.c_[(b[:,0]/1000-.5)*H,f['z']-(b[:,1]/1000-.5)*H] # x is his own left
        ir=a[468:],b[468:]; a,b=a[:468].copy(),b[:468]; s.HC=HC
        if KID=='dex': # the finder rounds off a jaw this square
            y0=a[152,1]-52; c_=np.array([a[152,0],y0]); wy=np.array([0,16,26,34,42,48,52,53])+y0; wx=np.array([56,54.5,50.5,44.5,33,21,8,0.]); u=np.linspace(0,1,400); cy=np.interp(u,np.linspace(0,1,8),wy); cx=np.interp(cy,wy,wx); an=np.arctan2(cy-c_[1],cx)
            for i in (454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234):
                v=a[i]-c_
                if v[1]>2: t_=np.arctan2(v[1],abs(v[0])); j=np.argmin(abs(an-t_)); a[i]=c_+[np.sign(v[0])*cx[j],cy[j]-y0]
        s.a=a
        fr=body&(P0[:,1]<HC[1]-.02); I=np.nonzero(fr)[0]; tr=BVHTree.FromPolygons([Vector(p) for p in P0],[tuple(t) for t in T[body[T].all(1)]]); Tb=T[body[T].all(1)]
        E=np.zeros((468,2)); dE=sum((M0[k]*w for k,w in MOOD.items()),np.zeros_like(P0)); s.dE=dE
        from scipy.spatial import cKDTree
        near=cKDTree(P0[I][:,[0,2]]).query(b,k=6)[1]
        for i in range(468): c=I[near[i]]; c=c[P0[c,1]<P0[c,1].min()+.012]; E[i]=dE[c].mean(0)[[0,2]]
        m=b+E
        # picture pixels to metres: size, a little tilt, a shift (the picture runs down, so z is mirrored)
        A=np.zeros((936,4)); A[0::2]=np.c_[a[:,0],a[:,1],np.ones(468),np.zeros(468)]; A[1::2]=np.c_[a[:,1],-a[:,0],np.zeros(468),np.ones(468)]; sg=np.array([1,-1.]); q=np.linalg.lstsq(A,(m*sg).reshape(-1),rcond=None)[0]; to=lambda p:np.c_[q[0]*p[:,0]+q[1]*p[:,1]+q[2],-(q[0]*p[:,1]-q[1]*p[:,0]+q[3])]; s.q=q
        t=to(a); print('metres a pixel',np.hypot(q[0],q[1]),'tilt',np.degrees(np.arctan2(q[1],q[0])),'off by (mm)',(np.linalg.norm(t-m,axis=1).mean()*1000).round(1))
        mir=cKDTree(b).query(b*[-1,1])[1]; bs=(b+b[mir]*[-1,1])/2; ts=(t+t[mir]*[-1,1])/2; Es=(E+E[mir]*[-1,1])/2; s.t=t; s.ir=(to(ir[0]),ir[1])
        if KID=='ivy': hid=(bs[:,0]>.0)&(bs[:,1]>EC[2]+.015*HS) # her fringe covers that brow: the other one says where it is
        if KID=='ivy': ts=np.where(hid[:,None],t[mir]*[-1,1],ts); ts=np.where(hid[mir][:,None],t,ts)
        D=(ts-bs-Es)*AMT; ex_=HS*np.array([(x,z) for x in(-.13,-.10,.10,.13) for z in np.linspace(-.19,.13,9)]+[(x,z) for z in(.10,.13) for x in(-.06,0,.06)]+[(x,-.175) for x in(-.05,0,.05)])+[0,EC[2]]
        s.f=RBFInterpolator(np.r_[bs,ex_],np.r_[D,0*ex_],kernel='thin_plate_spline',smoothing=SM)
        s.w=lambda P:1-ss(HC[1]-.032*HS,HC[1]+.014*HS,P[:,1]) # the face, not the ears or the back of the head
        # eyes: the ball moves and grows with its opening
        lid=[i for i in(33,133,159,145,158,153,160,144,157,154,161,163,246,7,173,155)]; l1=bs[lid]; l1=l1 if l1[:,0].mean()>0 else l1*[-1,1]; l2=ts[lid]; l2=l2 if l2[:,0].mean()>0 else l2*[-1,1]; wd=lambda l:np.ptp(l[:,0]); s.es=1+(wd(l2)/wd(l1)-1)*AMT; c1,c2=(l1.min(0)+l1.max(0))/2,(l2.min(0)+l2.max(0))/2; s.EC2=EC+np.array([*(c2-c1)[[0]],0,(c2-c1)[1]])*AMT; s.EC2[1]+=(s.es-1)*ER*.75; s.ER2=ER*s.es
        ri=[np.linalg.norm(s.ir[0][j+1:j+5]-s.ir[0][j],axis=1).mean() for j in(0,5)]; s.iris=np.mean(ri)/s.ER2; print('eye',EC,'to',s.EC2,'scale',s.es,'iris part of the ball',s.iris,'was',np.mean([np.linalg.norm(b_-c,axis=1).mean() for b_,c in((s.ir[1][1:5],s.ir[1][0]),(s.ir[1][6:],s.ir[1][5]))])/ER)
        s.pr=None; s.jw=None; s.chin(P0,body); s.profile(P0,body); y_=float(s.prof(s.EC2[None])[0]); s.EC2[1]+=y_; print('eyes back (mm)',round(y_*1000,1))
        g=s(P0)+0; gm=s(P0+dE); y=[]; 
        # and back: where a bit of the finished face is in the picture
        L3=np.c_[bs[:,0]+Es[:,0],np.full(468,HC[1]-.08*HS),bs[:,1]+Es[:,1]]; fin=s.front(L3)[:,[0,2]]; s.fin=fin; s.back=RBFInterpolator(fin,a,kernel='thin_plate_spline',smoothing=1e-6)
    def chin(s,P0,body): # how deep the chin and the jaw behind it hang, from the side: the front can't tell
        im=np.asarray(Image.open(PIC+'left.jpg').convert('RGB'),float); bg=im[:200,:200].reshape(-1,3).mean(0); far=np.abs(im-bg).sum(-1)>70; k=np.hypot(s.q[0],s.q[1]); mu=s.a[:,0].mean(); zr=lambda r:-(s.q[0]*r+s.q[3]-s.q[1]*mu); rz=lambda z:(-z-s.q[3]+s.q[1]*mu)/s.q[0]
        R=s.front(P0+s.dE); mid=body&(np.abs(P0[:,0])<.0045*HS)&(R[:,1]<s.HC[1]); M=R[mid]; r0,r1=int(rz(s.t[1][1])),int(rz(s.t[17][1])); nose=min(np.nonzero(far[r])[0][0] for r in range(r0-6,r0+7)); tip=M[np.abs(M[:,2]-s.t[1][1])<.012*HS][:,1].min(); y=lambda c:(c-nose)*k+tip
        c=np.arange(nose,nose+int(.13*HS/k),2); rl=int(rz(s.t[17][1])); lo=[]
        for q in c:
            col=far[rl:rl+int(.07*HS/k),q]; g=np.nonzero(~col)[0]; lo.append(zr(rl+g[0]) if col[0] and len(g) else np.nan)
        lo=np.array(lo); yc=np.array([y(q) for q in c]); ym=np.array([M[(np.abs(M[:,1]-q)<.004)&(M[:,2]<s.t[17][1])&(M[:,2]>s.t[152][1]-.05*HS)][:,2].min() if ((np.abs(M[:,1]-q)<.004)&(M[:,2]<s.t[17][1])&(M[:,2]>s.t[152][1]-.05*HS)).any() else np.nan for q in yc]); ok=np.isfinite(lo)&np.isfinite(ym); 
        j=np.nonzero(ok)[0]; e=j[0]
        for a,b in zip(j,j[1:]): # up to where the neck begins
            if b-a>9 or lo[b]<lo[e]-.02*HS: break
            e=b
        ok[e+1:]=False; d=np.clip(lo[ok]-ym[ok],-(.03 if KID!='ivy' else .004)*HS,.004); yy=yc[ok]; from scipy.ndimage import gaussian_filter1d as gf; d=gf(np.minimum(d,0),2.); s.jw=(np.r_[yy[0]-.012*HS,yy,yy[-1]+.030*HS],np.r_[d[0],d,0.],s.t[17][1]-.004*HS,s.t[152][1]); print('chin lower by (mm)',(d*1000).round(1)[::4],'over',round((yy[-1]-yy[0])*1000))
    def jaw(s,R):
        y,d,z0,z1=s.jw; x=np.abs(R[:,0])/HS; back=np.clip((R[:,1]-y[1])/(.05*HS),0,1); o=R.copy(); f=ss(0,1,(z0-R[:,2])/(z0-z1))*(1-ss(.030,.030+.045,x)*.75)*(1-ss(.06,.085,x)); o[:,2]+=np.interp(R[:,1]-.25*np.abs(R[:,0]),y,d)*f; return o
    def front(s,P): d=s.f(P[:,[0,2]])*s.w(P)[:,None]; return P+np.c_[d[:,0],0*d[:,0],d[:,1]]
    def __call__(s,P):
        P=np.array(P,float); R=s.front(P)
        if s.jw is not None: R=s.jaw(R)
        if s.pr is not None: R[:,1]+=s.prof(R)*s.w(P)
        sd=np.where(P[:,0]>0,1,-1)[:,None]*np.array([1,0,0])+np.array([0,1,1]); c,c2=s.EC*sd,s.EC2*sd; r=np.linalg.norm(P-c,axis=1); d=R-c2; n=np.linalg.norm(d,axis=1); k=1-ss(1.18,1.75,r/s.ER); want=r*s.es; R=np.where((k>0)[:,None],c2+d*(1+(want/np.maximum(n,1e-6)-1)*k)[:,None],R); return R # lids stay on the ball
    def moves(s,P,D): # around the mouth a muscle moves skin as it did before the chin and the profile were reshaped: those are steep, and a smile sliding over them would crumple
        full=s(P+D)-s(P); jw,pr=s.jw,s.pr; s.jw=s.pr=None; easy=s(P+D)-s(P); s.jw,s.pr=jw,pr; w=ss(s.EC[2]-.045*HS,s.EC[2]-.030*HS,P[:,2])[:,None]; return full*w+easy*(1-w)
    def prof(s,R): z,b,n,nw=s.pr; x=np.abs(R[:,0])/HS; return np.interp(R[:,2],z,b)*np.exp(-(x/.055)**2)+np.interp(R[:,2],z,n)*np.exp(-(x/np.interp(R[:,2],z,nw))**2)
    def profile(s,P0,body):
        im=np.asarray(Image.open(PIC+'left.jpg').convert('RGB'),float); bg=im[:200,:200].reshape(-1,3).mean(0); far=np.abs(im-bg).sum(-1)>70; k=np.hypot(s.q[0],s.q[1]); zc=(s.t[152][1],s.t[10][1]); z=np.linspace(zc[0]-.004,s.EC2[2]+.045*HS,90); yc=[]
        mu=s.a[:,0].mean(); rows=lambda z:(-z-s.q[3]+s.q[1]*mu)/s.q[0]
        for q in z: r=int(round(rows(q))); on=np.nonzero(np.convolve(far[r-1:r+2].all(0),np.ones(4),'valid')>3.5)[0]; yc.append(on[0]*k)
        if KID=='wren': # pale skin on pale grey: read off the picture by eye, [row, column]
            h_=np.array([(170,612),(195,619.5),(210,620.5),(220,622),(230,624),(240,625.5),(250,625.5),(260,624),(265,621.5),(270,619),(275,614),(280,608),(285,601.5),(290,597.5),(295,596),(300,597),(305,599.5),(310,603),(317,613),(325,613.4),(333,613.2),(337,615.6),(339.5,619.5),(343,618.8),(347,619.4),(352,623),(357,627),(362,628.7),(370,630.6),(378,633.7),(385,640),(389,650)]); yc=[np.interp(rows(q),h_[:,0],h_[:,1])*k for q in z]
        yc=np.array(yc); R=s.jaw(s.front(P0+s.dE)); mid=body&(np.abs(P0[:,0])<.0045*HS); Rm=R[mid]; ym=np.array([Rm[np.abs(Rm[:,2]-q)<.0035][:,1].min() if (np.abs(Rm[:,2]-q)<.0035).any() else np.nan for q in z]); ok=np.isfinite(ym); ym=np.interp(z,z[ok],ym[ok])
        use=(z>zc[0]+.0035)&((z<s.EC2[2]-(.004 if KID!='sage' else .014)*HS)|((z>s.EC2[2]+.030*HS)&(z<s.EC2[2]+.040*HS)&(KID!='ivy'))) # not the brow hairs, not the glasses, not the fringe
        use=use if KID!='wren' else (rows(z)>192)&(rows(z)<384)
        d=yc-ym; d-=np.median(d[use]); d=np.interp(z,z[use],d[use]); from scipy.ndimage import gaussian_filter1d as gf
        d=gf(d,1.6)*dict(ivy=.62).get(KID,1.); lim=.022*HS; d=np.clip(d,-lim,lim); b=gf(d,9); n=d-b; nose=np.exp(-((z-s.t[1][1])/(.011*HS))**2); nw=.036-.017*nose; e=.02*HS; z2=np.r_[z[0]-e*1.6,z,z[-1]+e*2]; pad=lambda a:np.r_[0,a,0]; s.pr=(z2,pad(b)*.9,pad(n)*.9,np.r_[nw[0],nw,nw[-1]]); sh=np.median((yc-ym)[use]); s.dbg=(z,yc-sh,ym,use); import pickle; pickle.dump(dict(z=z,yc=yc,ym=ym,use=use,rows=np.array([rows(q) for q in z]),k=k,sh=sh,d=d),open(W+KID+'prof.pkl','wb')); print('profile moves (mm)',(d*1000).round(1)[::8])
AMT=float(os.environ.get('LIKE','.92')); SM=1e-7
def soft(P,T,EC,hc,LZ,it=45,nose_=1): # cheeks, jaw and forehead lose their adult creases; lids, lips and nostrils stay sharp
    n=len(P); E=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0); A=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(n,n)).tocsr(); dg=np.maximum(np.asarray(A.sum(1)),1)
    ax=np.abs(P[:,0]); e=np.linalg.norm((P-EC)*np.array([1,.6,1.])*1.0 if False else np.c_[ax-EC[0],(P[:,1]-EC[1])*.3,P[:,2]-EC[2]],axis=1)/HS; lips=np.hypot(P[:,0]/.036,(P[:,2]-LZ)/.017)/HS; nose=np.hypot(P[:,0]/.017,(P[:,2]-(EC[2]-.033*HS))/.016)/HS
    w=ss(.020,.034,e)*ss(.9,1.5,lips)*(ss(.9,1.6,nose) if nose_ else 1)*(1-ss(hc[1]-.02*HS,hc[1]+.012*HS,P[:,1])*(ax>.05*HS))*ss(EC[2]-.125*HS,EC[2]-.10*HS,P[:,2])*(1-ss(EC[2]+.035*HS,EC[2]+.065*HS,P[:,2]))
    N=np.zeros_like(P); fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); [np.add.at(N,T[:,j],fn) for j in range(3)]; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12; j=ss(.05,.40,-N[:,2])*(P[:,2]<EC[2]-.055*HS)*1.*(1-ss(LZ-.040*HS,LZ-.028*HS,P[:,2])*(ax<.055*HS))
    j=j*(ss(.012,.040,ax/HS) if KID in('dex','ivy') else 1)
    for _ in range(4): j=np.maximum(j,(np.asarray(A@j[:,None])[:,0]/dg[:,0])) if np.ndim(dg)>1 else j # the edge of the jaw stays an edge
    w=w*(1-.92*np.clip(j,0,1))
    bx=(np.abs(P[:,1]-hc[1]-.012)<.050*HS)&(P[:,2]<EC[2]+.035*HS)&(P[:,2]>EC[2]-.085*HS); xm=ax[bx].max() if bx.any() else 9; w=w*(1-bx*ss(xm-.036*HS,xm-.024*HS,ax)) # ears are all folds: smoothing turns them inside out
    for _ in range(it): P=P+(np.asarray(A@P)/dg-P)*.55*w[:,None]
    return P
