import sys,os,pickle,numpy as np
from scipy.spatial import cKDTree
KID=sys.argv[1]; d=pickle.load(open('/tmp/w/'+KID+'.pkl','rb')); parts=d['parts']; h=[p for p in parts if p['name']=='head'][0]; P=h['P'];T=h['T'];EC=d['EC'];HS=dict(milo=1,sage=1,dex=1,ivy=1)[KID]*(d['C'].get('toon',{}).get('head',1) if 'C' in d else 1); LZ=EC[2]-.063*HS; print(KID,P.shape,T.shape,'EC',EC,'HS',HS)
def zbuf(P,T,x0,x1,z0,z1,n=160):
    X=np.linspace(x0,x1,n);Z=np.linspace(z0,z1,n);D=np.full((n,n),9.);I=-np.ones((n,n),int)
    for t,(a,b,c) in enumerate(P[T]):
        if max(a[0],b[0],c[0])<x0 or min(a[0],b[0],c[0])>x1 or max(a[2],b[2],c[2])<z0 or min(a[2],b[2],c[2])>z1: continue
        den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
        if abs(den)<1e-14: continue
        i0,i1=np.searchsorted(X,[min(a[0],b[0],c[0]),max(a[0],b[0],c[0])]);j0,j1=np.searchsorted(Z,[min(a[2],b[2],c[2]),max(a[2],b[2],c[2])])
        if i0==i1 or j0==j1: continue
        xx,zz=np.meshgrid(X[i0:i1],Z[j0:j1]); u=((b[2]-c[2])*(xx-c[0])+(c[0]-b[0])*(zz-c[2]))/den; v=((c[2]-a[2])*(xx-c[0])+(a[0]-c[0])*(zz-c[2]))/den; w=1-u-v; ok=(u>=0)&(v>=0)&(w>=0); y=u*a[1]+v*b[1]+w*c[1]; s=D[j0:j1,i0:i1]; m=ok&(y<s); s[m]=y[m]; I[j0:j1,i0:i1][m]=t
    return D,I
b=(-.04*HS*1.1,.04*HS*1.1,LZ-.05*HS,LZ+.03*HS)
D,I=zbuf(P,T,*b); vis=np.zeros(len(P),bool); vis[np.unique(T[np.unique(I[I>=0])])]=True
ax=np.abs(P[:,0]); reg=(ax<.05*HS)&(P[:,2]>LZ-.05*HS)&(P[:,2]<LZ+.045*HS)&(P[:,1]<EC[1]+.03)
print('in region',reg.sum(),'hidden',(reg&~vis).sum()); 
L=dict(dex=dict(smileL=.75,smileR=1,upper=.6,lower=.12,stretch=.2),milo=dict(smileL=1,smileR=.95,stretch=.45,upper=.45,lower=.12),sage=dict(smileL=.6,smileR=.7,upper=.3,lower=.12,stretch=.05),ivy=dict(smileL=.5,smileR=.6,upper=.2,lower=.12,stretch=.2))[KID] if len(sys.argv)<3 else eval(sys.argv[2])
Q=P+sum(h['morph'][k]*w for k,w in L.items()); D2,I2=zbuf(Q,T,b[0],b[1],b[2]-.02,b[3]); inn=~vis[T].any(1); hit=np.isin(I2,np.nonzero(inn)[0])
from PIL import Image
Z=np.clip((D2-D2.min())/.04,0,1); im=np.stack([255*(1-Z)]*3,-1); im[hit]=im[hit]*[1,.3,.3]; Image.fromarray(im[::-1].astype('uint8')).resize((640,640)).save(f'/tmp/ub/mc-{KID}.png'); print('hits',hit.sum())
