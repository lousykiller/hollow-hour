from ex import *
import pickle, time; t0=time.time(); globals().update(pickle.load(open('/tmp/w/dex.pkl','rb'))); fr=pickle.load(open('/tmp/w/dexfr.pkl','rb')); rng=np.random.default_rng(7); LIPZ=EC[2]-.063; HAIRSKIN=(92,44,22.)
S=1024
def layout(sheet,base):
    isl=[]
    for pi,p in enumerate(parts):
        if p['sheet']!=sheet: continue
        ids=islands(p['T'],p['L'],p['U']); big=max(set(ids),key=lambda i:(ids==i).sum())
        for i in sorted(set(ids)):
            k=np.nonzero(ids==i)[0]; uv=p['U'][p['L'][k]].reshape(-1,2); lo,hi=uv.min(0),uv.max(0)
            if p['name'] in base: # size by real metres
                a=p['P'][p['T'][k]]; area3=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1).sum(); u=p['U'][p['L'][k]]; e1,e2=u[:,1]-u[:,0],u[:,2]-u[:,0]; area2=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum(); sc=np.sqrt(area3/max(area2,1e-9))*base[p['name']]; ex=np.array([sc,sc])
            else: ex=np.array(p['tex'].size)*p['scale']
            if p['name']=='head' and i!=big: ex=ex*.45
            if p['name']=='jacket' and np.abs(p['P'][p['T'][k]][...,0]).mean()>.24: ex=ex*.72
            isl.append((pi,k,lo,hi,ex))
    g=1.6
    while g>.05:
        sz=[(j,int(np.ceil((q[3]-q[2])[0]*q[4][0]*g))+2,int(np.ceil((q[3]-q[2])[1]*q[4][1]*g))+2) for j,q in enumerate(isl)]
        if True:
            pos=pack(sz,S,S)
            if pos: break
        g*=.985
    print(sheet,'islands',len(isl),'scale',round(g,3),time.time()-t0)
    img=np.zeros((S,S,3),np.float32); mask=np.zeros((S,S),bool)
    for j,(pi,k,lo,hi,ex) in enumerate(isl):
        p=parts[pi]; x,y=pos[j]; _,w,h=sz[j]; d=np.maximum(hi-lo,1e-6); q=p.setdefault('V',np.zeros((len(p['T']),3,2))); u=(p['U'][p['L'][k]]-lo)/d; q[k]=np.stack([(x+1+u[...,0]*(w-2)),(y+1+(1-u[...,1])*(h-2))],-1) # pixels
        if p['tex'] is not None:
            W_,H_=p['tex'].size; px=np.array([lo[0]*W_,(1-hi[1])*H_,hi[0]*W_,(1-lo[1])*H_]); c=p['tex'].convert('RGB').resize((w-2,h-2),Image.LANCZOS,box=tuple(np.clip(px,0,[W_,H_,W_,H_])))
            m=Image.new('L',(S,S),0); dr=ImageDraw.Draw(m); [dr.polygon([tuple(a) for a in t],fill=255,outline=255) for t in q[k]]; m=np.asarray(m)>0; full=np.zeros((S,S,3),np.float32); full[y+1:y+h-1,x+1:x+w-1]=np.asarray(c); m2=np.zeros_like(m); m2[y+1:y+h-1,x+1:x+w-1]=m[y+1:y+h-1,x+1:x+w-1]; img[m2]=full[m2]; mask|=m2
    return img,mask
img,mask=layout('skin',{})
hd=[p for p in parts if p['name']=='head'][0]; q=np.arange(len(hd['T'])*3).reshape(-1,3); Ah,mh=raster(hd['V'].reshape(-1,2),q,hd['P'][hd['T']].reshape(-1,3),S,S); C0=np.array([0,hc[1]+.012,Hz-.095]); a_=np.abs(np.arctan2(Ah[...,0],-(Ah[...,1]-C0[1]))); hl=Hz-np.interp(a_,[0,.45,.8,1.05,1.35,1.75,2.3,3.15],[.050,.050,.062,.050,.105,.135,.165,.172])
r_=np.random.default_rng(4); nn_=np.asarray(Image.fromarray((r_.random((S,S))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)),np.float32)/255-.5; nb=np.asarray(Image.fromarray((r_.random((90,90))*255).astype('uint8')).resize((S,S),Image.BICUBIC),np.float32)/255-.5
kk=np.clip((Ah[...,2]-hl+nb*.012+nn_*.05)/.022,0,1); kk=kk*np.clip(.62+(Ah[...,2]-(Hz-.12))/.10,.62,.97)*mh; img=img*(1-kk[...,None])+np.array(HAIRSKIN)*(1+nn_*2.2)[...,None]*kk[...,None]; lipm=np.exp(-(Ah[...,0]/.030)**4-((Ah[...,2]-LIPZ)/.0135)**4)*(Ah[...,1]<hc[1]-.05)*mh*.5; img=img*(1-lipm[...,None])+(np.array([196,138,118.])*(img.mean(-1,keepdims=True)/150))*lipm[...,None]; skin=bleed(img,mask,8)
cimg,cm=layout('cloth',{'jacket':1000,'jeans':520,'tee':420,'shoes':900})
j=[p for p in parts if p['name']=='jacket'][0]; V=j['V']; T=j['T']; PJ=j['P']
at=np.concatenate([PJ[T],vnormals(PJ,T)[T],j['arm'][T][...,None]],-1); tri=np.arange(len(T)*3).reshape(-1,3); A,m=raster(V.reshape(-1,2),tri,at.reshape(-1,7),S,S); X,Y,Z=A[...,0],A[...,1],A[...,2]; sg=np.where(X>0,1.,-1.); Q=A[...,:3]*np.stack([sg,np.ones_like(sg),np.ones_like(sg)],-1)
seam=(A[...,6]-.5)*.09; dw=(Q-cut)@ax*-1; sleeve=seam>0
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def nz(sc,seed,oct=1): # soft noise in texture space
    r=np.random.default_rng(seed); out=np.zeros((S,S),np.float32)
    for o in range(oct): k=max(2,int(S/sc*2**o)); a=Image.fromarray((r.random((k,k))*255).astype('uint8')).resize((S,S),Image.BICUBIC); out+=np.asarray(a,np.float32)/255/2**o
    out-=out.mean(); return out/out.std()
fine=rng.normal(size=(S,S)).astype(np.float32); fine=(fine+np.roll(fine,1,0)+np.roll(fine,1,1))/1.73
red=np.array([116,16,20.]); cream=np.array([203,188,156.]); dark=np.array([64,9,14.]); H=np.zeros((S,S),np.float32); C=np.zeros((S,S,3),np.float32)
C[:]=red*(1+.10*nz(40,1,3)+.09*fine)[...,None]; H+=.35*fine
crk=np.abs(nz(9,2,2)); lea=cream*(1+.07*nz(60,3,3)-.10*ss(.25,.0,crk)+.02*fine)[...,None]; C=np.where(sleeve[...,None],lea,C); H=np.where(sleeve,-.5*ss(.3,0,crk),H)
hemd=Z-hem; ribh=(~sleeve)&(hemd<.062); ribw=sleeve&(dw<.058); neckd=NECK-(Z-(Y+.02)*.42); ribn=(~sleeve)&(neckd<.03)&(np.abs(X)<.12)
ang=np.arctan2(X,-(Y-.0)); an=ang*.17; wrap=np.where(ribw,np.arctan2(Q[...,1]-cut[1],Q[...,2]-cut[2]+.0)*.045,np.where(ribn,ang*.075,an)); knit=np.sin(wrap/.0042*np.pi); rd=np.where(ribh,hemd,np.where(ribw,dw,neckd)); L_=np.where(ribh,.062,np.where(ribw,.058,.03)); rr=rd/L_
stripe=((rr>.34)&(rr<.46))|((rr>.56)&(rr<.68)); rib=ribh|ribw|ribn; rc=np.where(stripe[...,None],cream*.96,dark)*(1+.16*knit+.06*fine)[...,None]; C=np.where(rib[...,None],rc,C); H=np.where(rib,1.5*knit,H)
for d,w in((np.abs(seam),.0022),(np.abs(np.where(ribh|(~sleeve),hemd-.062,1)),.0025),(np.abs(np.where(sleeve,dw-.058,1)),.0025)): q=ss(w,0,d); C*=(1-.55*q)[...,None]; H-=3*q
st=(np.abs(np.abs(seam)-.006)<.0009)&(np.sin(Z/.0022)>-.2); C=np.where(st[...,None],cream*.8 if False else C*.72,C)
# chenille letters: 07 across the back, a small H on the chest
F='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; import os
def stamp(txt,cx,cz,h,cond,flip,sq=1.0):
    global C,H
    f=ImageFont.truetype(F,300); b=f.getbbox(txt); im=Image.new('L',(b[2]-b[0]+80,b[3]-b[1]+80),0); ImageDraw.Draw(im).text((40-b[0],40-b[1]),txt,font=f,fill=255,stroke_width=10); o=np.asarray(im.filter(ImageFilter.MaxFilter(23)),np.float32)/255; a=np.asarray(im,np.float32)/255; k=(b[3]-b[1])/h
    u=((X-cx)*flip*k*sq+im.width/2).astype(int); v=((cz-Z)*k+im.height/2).astype(int); ok=cond&(u>=0)&(v>=0)&(u<im.width)&(v<im.height); u=np.clip(u,0,im.width-1); v=np.clip(v,0,im.height-1); ao=np.where(ok,o[v,u],0); ai=np.where(ok,a[v,u],0); ch=nz(5,11); 
    C=C*(1-ao[...,None])+ao[...,None]*(np.array([52,10,14.])); C=C*(1-ai[...,None])+ai[...,None]*(cream*(1+.09*ch)[...,None]); H=H*(1-ao)+ao*(1.2+2.2*ai+.7*ch*ai)
stamp('07',0,1.225,.19,(~sleeve)&(Y>.0)&~rib,-1,.95); stamp('M',.105,1.27,.062,(~sleeve)&(Y<-.03)&(X>0)&~rib,-1)
for i in range(6): # snaps down the front
    z=hem+.03+i*(.36/5); d=np.hypot(X+.062,Z-z); q=(Y<-.02)&(~sleeve)&(d<.0075); C=np.where(q[...,None],np.array([190,184,170.])*(1-.35*ss(.004,.0075,d))[...,None],C); H=np.where(q,4*ss(.0085,.004,d),H)
pock=(Y<0)&(~sleeve)&(np.abs(np.abs(X)-.125-(Z-1.0)*.18)<.0035)&(np.abs(Z-1.01)<.065); C=np.where(pock[...,None],cream*.85,C); H=np.where(pock,2,H)
cimg[m]=np.clip(C,0,255)[m]; cm|=m
# jeans, shoes: a little more life in the photo textures
for p in parts:
    if p['name'] in('jeans','shoes','tee'):
        mm=Image.new('L',(S,S),0); dr=ImageDraw.Draw(mm); [dr.polygon([tuple(a) for a in t],fill=255,outline=255) for t in p['V']]; mm=np.asarray(mm)>0
        if p['name']=='jeans': l=cimg.mean(-1,keepdims=True); cimg=np.where(mm[...,None],(l*.45+cimg*.55)*np.array([.60,.62,.70])*(1+.05*fine)[...,None],cimg); H=np.where(mm,(l[...,0]-Image.fromarray(l[...,0].astype('uint8')).filter(ImageFilter.GaussianBlur(3))*np.float32(1))*.10+.25*fine,H)
        if p['name']=='shoes': l=cimg.mean(-1,keepdims=True); cimg=np.where(mm[...,None],np.clip((cimg*.5+l*.5)*np.array([1.0,.95,.85])*.92,0,255),cimg); H=np.where(mm,0,H)
        if p['name']=='tee': cimg=np.where(mm[...,None],np.array([205,199,186.])*(1+.03*fine+.02*nz(30,5,2))[...,None],cimg); H=np.where(mm,.25*fine,H)
cloth=bleed(cimg,cm,8)
# ---- normal map: folds from the simulation, then weave, ribs, stitching
lo=mkmesh('lo',PJ,T,np.c_[V.reshape(-1,2)[:,0]/S,1-V.reshape(-1,2)[:,1]/S],tri); hi_=mkmesh('hi',PH,TH)
for o in(lo,hi_):
    for q in o.data.polygons: q.use_smooth=True
ss_=hi_.modifiers.new('s','SUBSURF'); ss_.levels=ss_.render_levels=1
for o in bpy.data.objects: o.select_set(False)
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=4; bi=bpy.data.images.new('b',S,S,float_buffer=True); mt=bpy.data.materials.new('b'); mt.use_nodes=True; nd=mt.node_tree.nodes.new('ShaderNodeTexImage'); nd.image=bi; mt.node_tree.nodes.active=nd; lo.data.materials.append(mt); hi_.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo
bpy.ops.object.bake(type='NORMAL',use_selected_to_active=True,cage_extrusion=.02,max_ray_distance=.06,margin=8); N=np.array(bi.pixels[:],np.float32).reshape(S,S,4)[::-1,:,:3]*2-1
N=np.where(m[...,None],N,np.array([0,0,1.])); gx=(np.roll(H,-1,1)-np.roll(H,1,1))*.5; gy=(np.roll(H,-1,0)-np.roll(H,1,0))*.5; K=.16; N=np.stack([N[...,0]*1.25-gx*K,N[...,1]*1.25+gy*K,np.maximum(N[...,2],.2)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True)
Image.fromarray(np.clip(skin,0,255).astype('uint8')).save('/tmp/w/dex-skin.png'); Image.fromarray(np.clip(cloth,0,255).astype('uint8')).save('/tmp/w/dex-cloth.png'); Image.fromarray(((N*.5+.5)*255).astype('uint8')).save('/tmp/w/dex-clothn.png')
pickle.dump(parts,open('/tmp/w/dexparts.pkl','wb')); print(time.time()-t0)
