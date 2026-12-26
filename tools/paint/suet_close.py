# The three stuffs he is made of, close up, for his jump scares: public/models/suet-close.webp. Beaten copper over the whole top, sackcloth and scorched leather below.
#   python3 tools/paint/suet_close.py <picture of the copper> <picture with cloth left and leather right>       (neither picture is in the repository)
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G
def take(im, box, size, s, k, sharp): # the studio's light out, the threads and scratches a little stronger: he is lit from below, hard
    a=np.asarray(im.crop(box).resize(size,Image.LANCZOS)).astype(np.float32)/255; l=a@np.array([.299,.587,.114],np.float32)+.02; b=G(l,s); a=a*((l.mean()/b)**k)[...,None]; return np.clip(a*((l/G(l,6))**sharp)[...,None],0,1)
c=Image.open(sys.argv[1]).convert('RGB'); d=Image.open(sys.argv[2]).convert('RGB'); w,h=c.size; W,H=d.size; o=np.zeros((1024,1024,3),np.float32)
o[:512]=take(c,(int(w*.03),int(h*.05),int(w*.93),int(h*.98)),(1024,512),90,.45,.5); q=int(H*.96)//1; q=min(q,W//2-24)
o[512:,:512]=take(d,(8,8,8+q,8+q),(512,512),90,.4,.4); o[512:,512:]=take(d,(W//2+16,8,W//2+16+q,8+q),(512,512),110,.3,.5)
Image.fromarray((o*255+.5).astype(np.uint8)).save('public/models/suet-close.webp',quality=60,method=6); print([o[a].reshape(-1,3).mean(0).round(2).tolist() for a in((slice(0,512),),(slice(512,1024),slice(0,512)),(slice(512,1024),slice(512,1024)))])
