# The outline of the hair in the pictures, measured from the middle of the skull. hairhull.py kid cx cy cz (metres, sculpt axes) : needs <kid>prof.pkl and <kid>.pkl's LK numbers in <kid>-q.json
import numpy as np, cv2, sys, json, pickle
from PIL import Image
K=sys.argv[1]; W='/tmp/w/'; Q=json.load(open(W+K+'-q.json')); q=Q['q']; C=np.array(Q['C0']); sh=Q['sh']; mu=Q['mu']; R={}
vis=[]
for v in('front','left','back','right'):
    im=np.asarray(Image.open(f'/mnt/project-files/tripo/views/{K}/{v}.jpg').convert('RGB')); lab=cv2.cvtColor(im,cv2.COLOR_RGB2LAB).astype(float); L,a,b=lab[...,0],lab[...,1]-128,lab[...,2]-128
    m={'milo':(L<92)&(a>0),'sage':(L<82)&(a>-3)&(b<22),'dex':(a>13)&(b>15)&(L<158)&(b>a*.72),'ivy':(L<95)&(b<2)&(a<8)}[K]
    m=m.astype(np.uint8); m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); 
    k=q[0]; cv=(-C[2]-q[3]+q[1]*mu)/q[0]; # row of the middle
    cu={'front':(C[0]-q[2]-q[1]*cv)/q[0]}.get(v)
    if v=='back': xs=np.nonzero(m[int(cv)-60:int(cv)+40].any(0))[0]; cu=(xs.min()+xs.max())/2
    if v=='left': cu=(C[1]+sh)/k
    if v=='right': cu=1536-(C[1]+sh)/k if not Q.get('ru') else Q['ru']
    r=[]
    for t in np.radians(np.arange(-90,271,5)): # 0 = picture right, 90 = up
        d=np.arange(0,400); x=np.clip((cu+np.cos(t)*d).astype(int),0,1535); y=np.clip((cv-np.sin(t)*d).astype(int),0,1535); on=np.nonzero(m[y,x])[0]
        if len(on)==0: r.append(0); continue
        g=np.nonzero(np.diff(on)>14)[0]; e=on[-1] if not len(g) else on[g[0]] if on[g[0]]>60 else on[-1]; r.append(float(e*k))
    R[v]=r; w=im.copy(); w[m>0]=(w[m>0]*.5+np.array([255,0,255])*.5).astype(np.uint8); [cv2.circle(w,(int(cu+np.cos(t)*e/k),int(cv-np.sin(t)*e/k)),3,(0,255,0),-1) for t,e in zip(np.radians(np.arange(-90,271,5)),r)]; cv2.circle(w,(int(cu),int(cv)),5,(255,255,0),-1); vis.append(w[20:520,518:1018])
json.dump(R,open(W+K+'-hull.json','w')); Image.fromarray(np.concatenate(vis,1)).save(W+K+'-hull.png')
