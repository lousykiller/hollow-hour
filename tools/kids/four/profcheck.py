# profcheck.py kid : outline of the finished face from the side, over the picture's
from cast import *; from ex import *
import pickle; globals().update(pickle.load(open(W+KID+'.pkl','rb'))); d=pickle.load(open(W+KID+'prof.pkl','rb')); q=LK['q']
p=[p for p in parts if p['name']=='head'][0]; P=p['P']+LK['dE'][:len(p['P'])] if len(LK['dE'])==len(p['P']) else p['P']+sum(p['morph'][k]*w for k,w in dict(milo=dict(smileL=.62,smileR=.5),dex=dict(smileL=.55,smileR=.4),ivy=dict(smileL=.25,smileR=.25),sage={})[KID].items())
z=d['z']; m=P[np.abs(P[:,0])<.0045*HS]; ym=np.array([m[np.abs(m[:,2]-a)<.004][:,1].min() if (np.abs(m[:,2]-a)<.004).any() else np.nan for a in z]); r=d['yc']-ym; i=np.nanargmin(np.abs(z-(EC[2]-.035*HS))); print(KID,'HS',HS,'gap mm, chin to brow, nose tip = 0:',((r-np.nanmedian(r[d['use']]))*1000).round(1)[::5])
from PIL import ImageDraw
im=Image.open('/tmp/ref/%s-left.jpg'%KID).convert('RGB'); k=d['k']; D=ImageDraw.Draw(im); sh=np.nanmedian(r[d['use']]); pt=[((a+sh)/k,b) for a,b in zip(ym,d['rows']) if a==a]; D.line(pt,fill=(255,0,0),width=3)
E=np.sort(np.r_[p['T'][:,:2],p['T'][:,1:],p['T'][:,[2,0]]],1); 
full=[]; 
for a in np.linspace(z[0]-.06,z[-1]+.05,80): mm=P[np.abs(P[:,2]-a)<.004]; full.append(((mm[:,1].min()+sh)/k,np.interp(a,z,d['rows']) if z[0]<=a<=z[-1] else d['rows'][0]+(a-z[0])*(d['rows'][-1]-d['rows'][0])/(z[-1]-z[0])))
D.line(full,fill=(0,255,255),width=2); x=min(a for a,_ in pt); y=np.mean([b for _,b in pt]); im.crop((int(x-60),int(y-190),int(x+320),int(y+190))).resize((560,560)).save(W+KID+'-prof.png')
