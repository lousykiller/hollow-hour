# 0. One sheet of hair strands, curls, brows and lashes that all four share.
from cast import *; from kidlib import *
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sheet=Image.open(W+'strands.png'); rng=np.random.default_rng(9); k=3; cw,ch=256*k,768*k; L=Image.new('L',(cw,ch),0); A=Image.new('L',(cw,ch),0); dl,da=ImageDraw.Draw(L),ImageDraw.Draw(A)
for i in range(520): # tight curls
    x,y,r=rng.uniform(.10,.90)*cw,rng.uniform(.03,.97)*ch,rng.uniform(9,24)*k; n=26; tone=rng.uniform(90,215); ph=rng.uniform(0,6.28); el=rng.uniform(.55,1); tl=rng.uniform(1.4,2.4)*np.pi; ro=rng.uniform(0,3.14); pts=[]
    for j in range(n): a=ph+tl*j/(n-1); q=r*(1-.45*j/n); u,v=np.cos(a)*q,np.sin(a)*q*el; pts.append((np.clip(x+u*np.cos(ro)-v*np.sin(ro),6,cw-6),np.clip(y+u*np.sin(ro)+v*np.cos(ro),6,ch-6)))
    w=int(rng.uniform(2.2,4.2)*k); da.line(pts,fill=255,width=w,joint='curve'); dl.line(pts,fill=int(tone*.55),width=w,joint='curve'); dl.line([(a-k*.5,b-k*.7) for a,b in pts],fill=int(tone),width=max(1,w//2),joint='curve')
C_=Image.merge('RGBA',[L]*3+[A]).resize((256,768),Image.LANCZOS); full=Image.new('RGBA',(1024,1024),(110,110,110,0)); full.paste(sheet.resize((1024,768),Image.LANCZOS),(0,0)); full.paste(C_,(768,0))
a=np.asarray(full).copy(); blk=a[:768,768:]; e=blk[...,3]<40; blk[...,:3][e]=70; a[0:10,1012:1024]=(150,150,150,255); full=Image.fromarray(a)
if True: # the third column: painted locks, solid, a few broad strokes with light down the middle
    xs,ys=np.meshgrid(np.linspace(0,1,256),np.linspace(0,1,768)); r2=np.random.default_rng(4); v=118+62*np.exp(-((xs-.5)/.26)**2)
    for i in range(46): c0,wd,am=r2.uniform(0,1),r2.uniform(.006,.035),r2.uniform(-34,30); v+=am*np.exp(-((xs-c0-.02*np.sin(ys*r2.uniform(2,6)+i))/wd)**2)*np.clip(r2.uniform(.5,1.3)-np.abs(ys-r2.uniform(0,1)),0,1)
    a=np.asarray(full).copy(); a[:768,512:768,:3]=np.clip(v,40,235)[...,None]; a[:768,512:768,3]=255; full=Image.fromarray(a)
BOX=dict(dex=(4,776,252,896),milo=(260,776,508,896),sage=(4,902,252,1020),ivy=(260,902,508,1020),lash=(516,776,1020,1020))
import glob
def uvbox(f):
    o=glob.glob(P+'*/'+f+'/*.obj')[0]; U=np.array([[float(x) for x in l.split()[1:3]] for l in open(o) if l.startswith('vt ')]); return U.min(0),U.max(0)
for n,box in BOX.items():
    f='eyelashes/eyelashes01' if n=='lash' else 'eyebrows/'+CAST[n]['brow']; lo,hi=uvbox(f); t=[x for x in glob.glob(P+'*/'+f+'/*.png') if 'norm' not in x]; im=Image.open(t[0]).convert('RGBA'); w,h=im.size
    a=im.getchannel('A').point(lambda v:int(v*(.9 if n=='lash' else .95))).resize((box[2]-box[0],box[3]-box[1]),Image.LANCZOS,box=(lo[0]*w,(1-hi[1])*h,hi[0]*w,(1-lo[1])*h)); a=a.filter(ImageFilter.GaussianBlur(5)).point(lambda v:max(0,min(255,int((v-26)*4)))) if n=='lash' else (a.filter(ImageFilter.GaussianBlur(3.2)).point(lambda v:max(0,min(255,int((v-70)*2.6)))) if n in('dex','ivy') else a.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3.5)).point(lambda v:max(0,min(255,int((v-60)*2.6))))); full.paste(Image.merge('RGBA',[Image.new('L',a.size,170)]*3+[a]),box[:2])
json.dump(BOX,open(W+'sheet.json','w')); g=np.asarray(full); Image.fromarray(np.stack([g[...,0]]*3+[g[...,3]],-1)).save(W+'strandsheet.png'); D=os.environ.get('KIDS_OUT',W+'out')+'/'; os.makedirs(D,exist_ok=True); Image.fromarray(np.stack([g[...,0]]*3+[g[...,3]],-1)).save(D+'strands.webp',quality=82,alpha_quality=80,method=6); print('sheet',os.path.getsize(D+'strands.webp'))
