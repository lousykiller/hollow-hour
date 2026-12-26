# The finder draws small eyes; hers are big. Moves its marks out to where the lids are in the picture. own Python (cv2)
import numpy as np, cv2; from PIL import Image; from scipy.interpolate import RBFInterpolator; from scipy.ndimage import binary_fill_holes, label, gaussian_filter
K='wren'; a=np.load(f'/tmp/w/{K}-pic.npy') if not __import__('os').path.exists(f'/tmp/w/{K}-pic0.npy') else np.load(f'/tmp/w/{K}-pic0.npy'); np.save(f'/tmp/w/{K}-pic0.npy',a); im=np.asarray(Image.open(os.environ.get('KIDS_PICS','/mnt/project-files/tripo/views')+f'/{K}/front.jpg').convert('RGB')); L=cv2.cvtColor(im,cv2.COLOR_RGB2LAB).astype(float)
U=[[33,246,161,160,159,158,157,173,133],[263,466,388,387,386,385,384,398,362]]; D=[[33,7,163,144,145,153,154,155,133],[263,249,390,373,374,380,381,382,362]]
P0=[];P1=[]
for u,d in zip(U,D):
    p=a[u+d]; c=p.mean(0); x0,y0=(c-[48,42]).astype(int); s=L[y0:y0+84,x0:x0+96]; ch=np.hypot(s[...,1]-128,s[...,2]-128); m=(ch<13)|(s[...,1]<126)|(s[...,0]<70); m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); lb,n=label(m); m=binary_fill_holes(lb==lb[42,48]) ; ys,xs=np.nonzero(m); print('eye',xs.min()+x0,xs.max()+x0,ys.min()+y0,ys.max()+y0, 'marks',p.min(0).round(),p.max(0).round())
    e0,e1=a[u[0]],a[u[-1]]; lo,hi=(xs.min()+x0,xs.max()+x0); L_=e0[0]<e1[0]; n0,n1=np.array([lo if L_ else hi,0.]),np.array([hi if L_ else lo,0.])
    for n_,X in((n0,n0[0]),(n1,n1[0])): cs=ys[np.abs(xs+x0-X)<2]; n_[1]=cs.mean()+y0
    for ring,top in((u,1),(d,0)):
        for i in ring:
            t=(a[i][0]-e0[0])/(e1[0]-e0[0]); X=n0[0]+(n1[0]-n0[0])*t; q=ys[np.abs(xs+x0-X)<1.5]; Y=(q.min() if top else q.max())+y0 if len(q) else a[i][1]; k=np.clip(min(t,1-t)/.10,0,1); Yc=n0[1]+(n1[1]-n0[1])*t; P0.append(a[i]); P1.append([X,Yc+(Y-Yc)*k])
P0,P1=np.array(P0),np.array(P1); _,g=np.unique(P0.round(2),axis=0,return_index=True); P0,P1=P0[g],P1[g]
an=[i for i in range(468) if np.linalg.norm(P0-a[i],axis=1).min()>15]; f=RBFInterpolator(np.r_[P0,a[an]],np.r_[P1-P0,0*a[an]],kernel='thin_plate_spline',smoothing=.01); b=a.copy(); b[:468]+=f(a[:468]); np.save(f'/tmp/w/{K}-pic.npy',b); print('moved',np.abs(b-a).max(0))
