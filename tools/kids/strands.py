import numpy as np
from PIL import Image, ImageFilter
rng=np.random.default_rng(3); W,H=1024,1024
A=np.zeros((H,W),np.float32); C=np.full((H,W),.45,np.float32); D=np.zeros((H,W),np.float32)
for c in range(4):
    x0=c*W//4; w=W//4; dens=[330,260,200,120][c]; spread=[.94,.86,.8,.6][c]
    for i in range(dens):
        u=rng.uniform(-1,1)*spread; ln=rng.uniform(.55,1.0)*(1-.22*abs(u)**2); tone=np.clip(rng.normal(.58,.15),.2,1); wd=rng.uniform(1.6,3.4); ph=rng.uniform(0,6.28); am=rng.uniform(0,.05); conv=rng.uniform(.25,.75); d=rng.uniform(0,1)
        ys=np.arange(int(rng.uniform(0,95)),int(H*ln)); t=ys/(H*ln); xc=x0+w*(.5+.48*(u*(1-conv*t**1.6*.55)+am*np.sin(ph+t*5))); t0=(ys-ys[0])/60; ww=wd*(1-t**3)*(.75 if c==3 else 1)*np.clip(t0,.3,1)
        for k in range(-3,4):
            xi=np.clip((xc+k).astype(int),x0+2,x0+w-3); cov=np.clip(ww/2+.5-np.abs(xi-xc),0,1); m=(cov>0); y=ys[m]; x=xi[m]; cv=cov[m]
            win=(d+.02*cv)>=D[y,x]*(A[y,x]>.4); sh=tone*(.62+.38*np.clip(1-np.abs(k)/2.5,0,1))
            C[y[win],x[win]]=sh; D[y[win],x[win]]=d; A[y,x]=np.maximum(A[y,x],cv)
C*=np.clip(np.arange(H)/H*4,0,1)[:,None]*.35+.65
g=lambda a:np.asarray(Image.fromarray(np.clip(a,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(9)),np.float32)
base=np.where(A>.1,C,0); f=np.where(A>.1,C*255,g(base*255)/(g((A>.1)*255.)+1)*255); f=np.clip(f,0,255).astype('uint8'); Image.merge('RGBA',[Image.fromarray(f)]*3+[Image.fromarray((A*255).astype('uint8'))]).save('/tmp/w/strands.png')
