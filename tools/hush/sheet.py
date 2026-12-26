# Cuts the Hush's pictures (front, right, back, 3D-ready, plain background) into one 1024 sheet of cloth, veil, hair and wood, with its folds, for src/render/characters/hush_cloth.js.
# python3 tools/hush/sheet.py <folder with front.png right.png back.png>   writes public/models/hush-sheet.webp, hush-folds.webp and src/render/characters/hush_sheet.json
# Nothing is drawn here: only cropping, straightening, and evening out the studio's light. The pictures themselves are not in the repository.
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as G, map_coordinates as mc, binary_opening, label
P=sys.argv[1].rstrip('/')+'/'
V={k:np.asarray(Image.open(P+k+'.png').convert('RGB')).astype(np.float32)/255 for k in('front','right','back')}
H,Wd=V['front'].shape[:2]
def matte(im): # how far a pixel is from the studio background
    bg=np.stack([np.interp(np.arange(H),[0,H],[im[5:40,:60,c].mean(),im[-40:-5,:60,c].mean()]) for c in range(3)],-1)[:,None]
    d=np.sqrt(((im-bg)**2).sum(-1)); return np.clip((d-.06)/.07,0,1)
M={k:matte(v) for k,v in V.items()}
lum=lambda a:a@np.array([.299,.587,.114],np.float32)
def poly(*p):
    m=Image.new('L',(Wd,H)); ImageDraw.Draw(m).polygon([tuple(q) for q in p],fill=255); return np.asarray(m)/255.
def even(rgb,a,s,k): # take the studio's big soft shadow out, keep folds
    w=a+1e-3; L=G(lum(rgb)*w,s)/G(w,s); mean=(L*w).sum()/w.sum(); return np.clip(rgb*((mean/np.maximum(L,.02))**k)[...,None],0,1)
def bleed(rgb,a): # colour runs out under the see-through edge, so no grey rim
    out=rgb*(a>.6)[...,None]; w=(a>.6).astype(np.float32); acc=out.copy(); ww=w.copy()
    for s in(1.5,4,12,40):
        b=np.stack([G(out[...,c],s) for c in range(3)],-1); q=G(w,s); f=(ww<.5)&(q>.004); acc[f]=(b/np.maximum(q,1e-4)[...,None])[f]; ww[f]=1
    return acc
def rows(v,a,w,h,y0,y1,xl,xr): # straighten: every row runs from its left edge to its right edge
    X=np.empty((h,w)); Y=np.empty((h,w)); s=2; 
    W,HH=w*s,h*s; yy=np.linspace(y0,y1,HH); l=np.interp(yy,*zip(*[(b,a_) for a_,b in xl])); r=np.interp(yy,*zip(*[(b,a_) for a_,b in xr])); t=(np.arange(W)+.5)/W
    X=l[:,None]+(r-l)[:,None]*t[None]; Y=np.repeat(yy[:,None],W,1); im=V[v]
    rgb=np.stack([mc(im[...,c],[Y,X],order=1) for c in range(3)],-1); al=mc(a,[Y,X],order=1)
    return rgb,al
def down(rgb,al,w,h):
    rgb=bleed(rgb,al); f=lambda x:x.reshape(h,x.shape[0]//h,w,x.shape[1]//w,-1).mean((1,3)); return f(rgb),f(al)[...,0]
A=np.zeros((1024,1024,4),np.float32); BOX={}
def put(n,x,y,rgb,al):
    h,w=al.shape; lb,k=label(al>.42)
    if k>1:
        z=np.bincount(lb.ravel()); z[0]=0; al=np.where((lb>0)&(lb!=z.argmax())&(z[lb]<.04*z.max()),0,al)
    A[y:y+h,x:x+w,:3]=rgb; A[y:y+h,x:x+w,3]=al; BOX[n]=[x,y,w,h]
def edge(v,y,side,lo,hi): # silhouette of the figure on a row
    a=G(M[v][y,lo:hi],1)>.5; i=np.where(a)[0]; return lo+(i[0] if side<0 else i[-1])

# ---- skirt, back half
b=V['back']; ys=list(range(1240,2321,20)); xl=[];xr=[]
for y in ys:
    if y<1500: t=(y-1215)/285; xl.append((725-t*95,y)); xr.append((960+t*95,y))   # under the veil: the line the skirt must take
    else: xl.append((edge('back',y,-1,380 if y>2250 else 430,800),y)); xr.append((edge('back',y,1,900,1330) if y>1740 else 840+(840-xl[-1][0])*1.0,y))
slit=1-np.maximum(poly((662,1935),(668,2000),(662,2060),(668,2130),(662,2200),(650,2262),(545,2262),(590,2210),(605,2130),(640,2060)),poly((1015,1930),(1022,2000),(1045,2070),(1062,2130),(1075,2200),(1095,2262),(1050,2262),(1040,2200),(1030,2130),(1018,2060)))
a=M['back']*slit*(1-poly((735,2318),(735,2480),(935,2480),(935,2322),(880,2335),(790,2325),(770,2300)))
rgb,al=rows('back',a,512,448,1215,2330,xl,xr); h,w=al.shape; y_=np.linspace(1215,2330,h); c=int(np.searchsorted(y_,1612))
src=2*c-np.arange(c); rgb[:c]=rgb[src]; al[:c]=1
v0,v1=int(np.searchsorted(y_,1600)),int(np.searchsorted(y_,1745)); x0=int(w*.78); m=np.clip((np.arange(w)-x0)/40,0,1)[None,:,None]*np.clip((v1-np.arange(h))/40,0,1)[:,None,None]
rgb=rgb*(1-m)+rgb[:,::-1]*m
rgb=even(rgb,al,140,.75); put('back',512,0,*down(rgb,al,512,448))
# ---- skirt, front half, with the cage cut out of it
keep=np.maximum(poly((700,1210),(850,1215),(856,1388),(842,1420),(836,1500),(842,1580),(846,1690),(826,1625),(806,1560),(801,1500),(792,1560),(776,1640),(768,1770),(738,1790),(730,1862),(716,1812),(694,1785),(668,1700),(676,1770),(650,1890),(612,1890),(600,1890),(592,1990),(566,2060),(536,2110),(502,2180),(492,2250),(425,2300),(320,2300),(300,1800),(600,1210)),
 poly((850,1215),(960,1210),(1100,1500),(1230,2000),(1290,2310),(1250,2310),(1190,2260),(1168,2200),(1150,2110),(1128,2050),(1104,1960),(1098,1890),(1066,1892),(1040,1888),(1012,1800),(1000,1720),(972,1695),(950,1625),(930,1565),(905,1515),(895,1470),(882,1415),(856,1388)))
L=lum(V['front']); f=V['front']; warm=f[...,0]-f[...,2]
solid=np.zeros((H,Wd));solid[1200:1880,735:985]=1;solid[1200:1420,690:1010]=1;solid[1500:1880,640:1060]=1
a=np.maximum(M['front'],solid)*keep*np.clip((G(L,1.2)-.10)/.05,0,1)
xl=[(735,1215),(690,1260),(650,1350),(625,1450),(600,1560),(587,1640),(567,1770),(545,1900),(520,2010),(500,2130),(470,2220),(430,2300)]
xr=[(965,1215),(1000,1260),(1035,1350),(1060,1450),(1075,1560),(1088,1640),(1110,1760),(1128,1860),(1150,1960),(1180,2100),(1210,2200),(1250,2300)]
rgb,al=rows('front',a,512,448,1215,2300,xl,xr); rgb=even(rgb,al,140,.6); put('front',0,0,*down(rgb,al,512,448))
# ---- veil
q=poly((690,300),(735,225),(760,275),(808,222),(850,285),(880,272),(910,318),(955,290),(985,400),(1040,650),(1052,900),(1062,1050),(1085,1330),(1092,1500),(1080,1650),(1062,1735),(1000,1640),(975,1560),(900,1580),(800,1500),(770,1610),(730,1500),(655,1610),(600,1480),(590,1330),(620,1000),(630,790),(635,620))
lb=lum(b); a=M['back']*q; low=np.clip((np.arange(H)-1290)/40,0,1)[:,None]; a=a*(1-low*(1-np.clip((G(lb,2.5)-.33)/.06,0,1)))
rgb,al=rows('back',a,256,576,222,1735,[(700,222),(690,330),(630,650),(622,1000),(598,1330),(598,1735)],[(960,222),(975,330),(1045,650),(1062,1000),(1088,1330),(1096,1735)])
# where the wall shows through the gauze it is too bright, where the dress shows it is too dark: pull both to one grey-blue
Lv=lum(rgb); base=np.array([.50,.56,.62]); t=np.clip(.46+(Lv-G(Lv,9))*1.3+(G(Lv,9)-G(Lv,60))*.8,0.16,.72); rgb=np.clip(base*(t[...,None]*2),0,1)
put('veil',0,448,*down(rgb,al,256,576))
# ---- sleeve: upper half from the front, torn cuff from the back
r1,a1=rows('front',np.ones_like(L),128,120,735,1055,[(1002,735),(1004,850),(1014,920),(1034,970),(1062,1055)],[(1020,735),(1046,800),(1070,860),(1096,905),(1116,960),(1140,1000),(1168,1055)])
nw=np.clip((.10-(b[...,0]-b[...,2]))/.05,0,1); nw=G(nw,2)
r2,a2=rows('back',M['back']*np.clip(nw*1.6-.3,0,1),128,136,1064,1465,[(1090,1064),(1094,1200),(1104,1260),(1128,1380),(1140,1465)],[(1160,1064),(1200,1120),(1245,1200),(1282,1280),(1286,1465)])
r1=r1*(r2[:40].mean((0,1))/r1[-40:].mean((0,1))); rgb=np.concatenate([r1,r2]); al=np.concatenate([a1,a2]); al=al*G(binary_opening(al>.4,iterations=5).astype(np.float32),1).clip(0,.5)*2; rgb=even(rgb,al,50,.7); put('sleeve',256,448,*down(rgb,al,128,256))
# ---- linen with its buttons, and a jacket front with its frayed edge
rgb,al=rows('front',np.ones_like(L),128,384,775,1165,[(786,775),(781,850),(781,1165)],[(890,775),(903,850),(903,1165)]); rgb=even(rgb,al,60,.7); put('linen',384,448,*down(rgb,al,128,384))
rgb,al=rows('front',1-poly((700,1026),(915,1040),(960,1036),(1000,1012),(1000,1080),(700,1080)),96,320,686,1048,[(862,686),(879,740),(893,800),(901,850),(905,900),(909,960),(914,1048)],[(930,686),(950,740),(955,800),(958,850),(960,900),(968,960),(985,1048)]); rgb=even(rgb,al,50,.7); put('jacket',512,448,*down(rgb,al,96,320))
# ---- hair: one long lock, and the crown
g=V['right']; a=M['right']*np.clip((.42-G(lum(g),1.5))/.06,0,1)
rgb,al=rows('right',a,96,512,335,1250,[(706,335),(708,600),(690,900),(680,1100),(678,1250)],[(800,335),(770,600),(762,900),(758,1000),(745,1250)]); al[:600]=1; rgb=even(rgb,np.ones_like(al),40,.8); put('hair',608,448,*down(rgb,al,96,512))
rgb,al=rows('back',np.ones_like(L),160,128,100,238,[(735,100),(725,238)],[(925,100),(935,238)]); put('crown',704,448,*down(rgb,al,160,128))
# ---- wood: a forearm. belt. two beads of the neck
rgb,al=rows('front',np.ones_like(L),64,256,1185,1385,[(1148,1185),(1238,1385)],[(1196,1185),(1278,1385)]); rgb=even(rgb,al,30,.8); put('wood',864,448,*down(rgb,al,64,256))
rgb,al=rows('front',np.ones_like(L),192,48,1170,1216,[(748,1170),(740,1216)],[(944,1170),(950,1216)]); put('belt',704,576,*down(rgb,al,192,48)) if 0 else put('belt',704,704,*down(rgb,al,192,48))
for n,y0,y1,x in(('bead1',522,552,704),('bead2',580,612,768)): rgb,al=rows('front',np.ones_like(L),64,48,y0,y1,[(821,y0),(821,y1)],[(867,y0),(867,y1)]); put(n,x,752,*down(rgb,al,64,48))
for n,(x,y,w,h) in BOX.items(): # one smooth cut line instead of pixel teeth
    a=A[y:y+h,x:x+w,3]; m=np.pad(a,8,mode='edge'); A[y:y+h,x:x+w,3]=np.clip((G(m,1.3)[8:-8,8:-8]-.45)*1.5+.45,0,1)
def tidy(n,bits,holes): # no crumbs floating beside her, no pinpricks of light
    x,y,w,h=BOX[n]; a=A[y:y+h,x:x+w,3]
    for m,size,v in((a>.45,bits,0),(a<=.45,holes,1)): lb,k=label(m); z=np.bincount(lb.ravel()); z[0]=1e9; a[z[lb]<size]=v
tidy('sleeve',1200,90); tidy('front',500,25); tidy('back',500,25); tidy('veil',900,12); tidy('jacket',500,60)
Image.fromarray((A*255+.5).astype(np.uint8)).save('public/models/hush-sheet.webp',quality=82,exact=True,method=6)
# relief from the fine light and dark of the cloth
L=lum(A[...,:3]); hgt=(G(L,.7)-G(L,6))*1.0+(G(L,3)-G(L,24))*1.2; gy,gx=np.gradient(hgt); k=7; n=np.stack([-gx*k,-gy*k,np.ones_like(L)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); Image.fromarray(((n*.5+.5)*255+.5).astype(np.uint8)).resize((512,512),Image.BOX).save('public/models/hush-folds.webp',quality=84,method=6)
json.dump(BOX,open('src/render/characters/hush_sheet.json','w'))
