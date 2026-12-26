# Lays the front picture over the face the Hush already had: skin from the picture, sockets, hairline and seam from our own painting.
# python3 tools/hush/face.py <front.png> <oldface.png>   writes public/models/hush-face.webp. oldface.png: faceMap() in hush.js, saved as a picture.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates as mc
f=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)/255; old=np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((512,704))).astype(np.float32)/255
W,H=512,704; x=((np.arange(W)+.5)/W-.5)*.36; y=(.5-(np.arange(H)+.5)/H)*.5
px=np.interp(x,[-.18,-.15,-.061,0,.061,.15,.18],[843+140,843+116,843+54,843,843-54,843-116,843-140])  # her right (+x) is the picture's left
# the texture's u runs with x, and she is seen from the front, so x+ lies on the left of the picture
py=np.interp(-y,[-.25,-.226,-.101,-.016,.055,.128,.226,.25],[78,95,199,277,348,405,464,474])
Y,X=np.meshgrid(py,px,indexing='ij'); im=np.stack([mc(f[...,c],[Y,X],order=1,mode='nearest') for c in range(3)],-1)
L=im@np.array([.299,.587,.114]); xx,yy=np.meshgrid(x,y)
# skin only: what is hair, wall or socket is filled from the painting she has today, matched in colour
e=np.minimum.reduce([np.hypot((np.abs(xx)-.061)/.040,(yy-.016)/.036)]); out=np.hypot(xx/(.150*np.clip(1-.44*np.clip(-(yy+.01)/.215,0,1)**1.5,.1,1)*np.sqrt(np.clip(1-(yy/.226)**2,0,1))+1e-4),0)
hair=((yy>-.02)&(np.abs(xx)>(.2-yy)*.78))|((yy>.10)&(np.abs(xx)>(.2-yy)*.78+.0))
bad=np.clip(G((hair|(out>.93)).astype(np.float32),6)*2.2,0,1); bad=np.maximum(bad,np.clip((1.12-e)/.2,0,1)); bad=np.maximum(bad,np.clip((.016-np.abs(yy+.128))/.006,0,1)*np.clip((.072-np.abs(xx))/.006,0,1))
good=(bad<.05); m1,s1=im[good].mean(0),im[good].std(0); m0,s0=old[good].mean(0),old[good].std(0); o2=np.clip((old-m0)*np.clip(s1/s0,.6,1)+m1,0,1)
w=(1-bad)+1e-3; sh=np.stack([G(im[...,c]*w,26)/G(w,26) for c in range(3)],-1); lit=(sh@np.array([.299,.587,.114]))[...,None]; im=im*(lit[good].mean()/np.maximum(lit,.2))**.6  # even out the studio light
r=im*(1-bad[...,None])+o2*bad[...,None]; Image.fromarray((np.clip(r,0,1)*255).astype(np.uint8)[::-1]).save('public/models/hush-face.webp',quality=84,method=6) # upside down: the loader does not turn pictures over
