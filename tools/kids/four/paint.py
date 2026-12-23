# 4. Paint: one skin map, one cloth map and one map of folds, ribs and stitching, 1024 each.
from cast import *; from ex import *
import pickle, time; t0=time.time(); globals().update(pickle.load(open(W+KID+'.pkl','rb'))); fr=pickle.load(open(W+KID+'fr.pkl','rb')); rng=np.random.default_rng(7); LIPZ=EC[2]-.063*HS; Tn=C.get('toon'); HAIRSKIN=dict(dex=(92,44,22.),milo=(44,28,19.),sage=(30,20,17.),ivy=(24,21,30.))[KID]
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
            if p['name']=='jacket' and np.abs(p['P'][p['T'][k]][...,0]).mean()>.24: ex=ex*(.72 if KID!='ivy' else .8)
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
if Tn: # simpler skin: the photograph becomes broad, clean colour with warm cheeks, nose, ears and knuckles
    from scipy.ndimage import median_filter,gaussian_filter
    keepm=np.zeros((S,S),bool)
    for p in parts:
        if p['name'] in('eye','teeth'): mm=Image.new('L',(S,S),0); dr=ImageDraw.Draw(mm); [dr.polygon([tuple(a) for a in t],fill=255,outline=255) for t in p['V']]; keepm|=np.asarray(mm)>0
    f=np.stack([median_filter(bleed(img,mask,6)[...,c],size=13) for c in range(3)],-1); fm=mask&~keepm; w=gaussian_filter(fm.astype(np.float32),5); sm=np.stack([gaussian_filter(np.where(fm,f[...,c],0),5)/np.maximum(w,1e-3) for c in range(3)],-1); mean=sm[fm].mean(0); flat=mean+(sm-mean)*.55; img=np.where(fm[...,None],flat*.94+img*.06,img)
    hd=[p for p in parts if p['name']=='head'][0]; Q3,m3=raster(hd['V'].reshape(-1,2),np.arange(len(hd['T'])*3).reshape(-1,3),hd['P'][hd['T']].reshape(-1,3),S,S); gb=lambda x,z,rx,rz:np.exp(-((np.abs(Q3[...,0])-x)/rx/HS)**2-((Q3[...,2]-EC[2]-z*HS)/rz/HS)**2)*(Q3[...,1]<hc[1]-.0)*m3
    ear=m3*(np.abs(Q3[...,0])>.078*HS)*(Q3[...,1]>hc[1]-.012)*np.exp(-((Q3[...,2]-EC[2]+.02*HS)/.03/HS)**2); bl=np.clip(.55*gb(.043*HS,-.036,.020,.016)+.55*gb(0,-.036,.013,.012),0,.6)[...,None]; img=img*(1-bl)+mean*np.array(C.get('blush',(1.10,.72,.66)))*bl
    sock=(.30*gb(.031*HS,.012,.020,.010))[...,None]; img=img*(1-sock)+mean*np.array([.80,.62,.58])*sock # a little depth over the eyes
hd=[p for p in parts if p['name']=='head'][0]; q=np.arange(len(hd['T'])*3).reshape(-1,3); Ah,mh=raster(hd['V'].reshape(-1,2),q,hd['P'][hd['T']].reshape(-1,3),S,S); C0=np.array([0,hc[1]+.012*HS,Hz-.095*HS]); a_=np.abs(np.arctan2(Ah[...,0],-(Ah[...,1]-C0[1]))); hl=Hz-HS*np.interp(a_,[0,.45,.8,1.05,1.35,1.75,2.3,3.15],[.050,.050,.062,.050,.105,.135,.165,.172])
r_=np.random.default_rng(4); nn_=np.asarray(Image.fromarray((r_.random((S,S))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)),np.float32)/255-.5; nb=np.asarray(Image.fromarray((r_.random((90,90))*255).astype('uint8')).resize((S,S),Image.BICUBIC),np.float32)/255-.5
kk=np.clip((Ah[...,2]-hl+nb*.010+nn_*.010)/.022,0,1); kk=kk*np.clip(.62+(Ah[...,2]-(Hz-.12*HS))/(.10*HS),.62,.97)*mh; hw_=hd['P'][np.abs(hd['P'][:,2]-(Hz-.078*HS))<.008]; kk=kk*(1-np.clip((np.abs(Ah[...,0])-np.abs(hw_[:,0]).max()+.001)/.004,0,1)*(Ah[...,2]<Hz-.085*HS)); # ears are not hair
img=img*(1-kk[...,None])+np.array(HAIRSKIN)*(1+nn_*2.2)[...,None]*kk[...,None]; LIP=dict(dex=((196,138,118.),.5),milo=((178,112,92.),.4)).get(KID)
if LIP: lipm=np.exp(-(Ah[...,0]/.030)**4-((Ah[...,2]-LIPZ)/.0135)**4)*(Ah[...,1]<hc[1]-.05)*mh*LIP[1]; img=img*(1-lipm[...,None])+(np.array(LIP[0])*(img.mean(-1,keepdims=True)/150))*lipm[...,None]
if KID=='milo': # freckles across the nose
    r2=np.random.default_rng(12)
    for i in range(70): x,z=r2.normal(0,.030)*HS,EC[2]+(-.024+r2.normal(0,.011))*HS; d=((Ah[...,0]-x)**2+(Ah[...,2]-z)**2)/(r2.uniform(.0011,.0022)**2); f=np.exp(-d)*(Ah[...,1]<hc[1]-.035)*mh*r2.uniform(.18,.5); img=img*(1-f[...,None])+np.array([118,66,38.])*f[...,None]
if KID=='ivy': # paint that never quite washes off
    for p in [p for p in parts if p['name']=='hand']:
        A1,m1=raster(p['V'].reshape(-1,2),np.arange(len(p['T'])*3).reshape(-1,3),p['P'][p['T']].reshape(-1,3),S,S); sd=1 if p['P'][:,0].mean()>0 else -1; d=((A1-cut*[sd,1,1])*(ax*[sd,1,1])).sum(-1); r3=np.random.default_rng(3 if sd>0 else 8)
        for c in((62,143,138.),(206,150,44.),(190,86,104.),(236,228,214.)):
            for q in range(3): o=p['P'][r3.integers(len(p['P']))]; f=np.exp(-(np.linalg.norm(A1-o,axis=-1)/r3.uniform(.005,.012))**4)*m1*(d>.09)*.8; img=img*(1-f[...,None])+np.array(c)*f[...,None]
TINT=dict(ivy=(1.0,.925,.85),sage=(1.52,1.36,1.24),milo=(1.06,1.0,.95)).get(KID)
if TINT:
    ey=np.zeros((S,S),bool)
    for p in parts:
        if p['name'] in('eye','teeth'): mm=Image.new('L',(S,S),0); dr=ImageDraw.Draw(mm); [dr.polygon([tuple(a) for a in t],fill=255,outline=255) for t in p['V']]; ey|=np.asarray(mm)>0
    img=np.where(ey[...,None],img,np.clip(img*np.array(TINT),0,255))
skin=bleed(img,mask,8)
cimg,cm=layout('cloth',{'jacket':1000,'hood':1000,'legs':520,'tee':420,'shoes':900})
j=[p for p in parts if p['name']=='jacket'][0]; V=j['V']; T=j['T']; PJ=j['P']
at=np.concatenate([PJ[T],vnormals(PJ,T)[T],j['arm'][T][...,None]],-1); tri=np.arange(len(T)*3).reshape(-1,3); A,m=raster(V.reshape(-1,2),tri,at.reshape(-1,7),S,S); X,Y,Z=A[...,0],A[...,1],A[...,2]; sg=np.where(X>0,1.,-1.); Q=A[...,:3]*np.stack([sg,np.ones_like(sg),np.ones_like(sg)],-1)
seam=(A[...,6]-.5)*.09; dw=(Q-cut)@ax*-1; sleeve=seam>0
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def nz(sc,seed,oct=1): # soft noise in texture space
    r=np.random.default_rng(seed); out=np.zeros((S,S),np.float32)
    for o in range(oct): k=max(2,int(S/sc*2**o)); a=Image.fromarray((r.random((k,k))*255).astype('uint8')).resize((S,S),Image.BICUBIC); out+=np.asarray(a,np.float32)/255/2**o
    out-=out.mean(); return out/out.std()
fine=rng.normal(size=(S,S)).astype(np.float32); fine=(fine+np.roll(fine,1,0)+np.roll(fine,1,1))/1.73
if KID=='dex':
    red=np.array([116,16,20.]); cream=np.array([203,188,156.]); dark=np.array([64,9,14.]); H=np.zeros((S,S),np.float32); C=np.zeros((S,S,3),np.float32)
    C[:]=red*(1+.05*nz(60,1,2)+.05*fine)[...,None]; H+=.35*fine
    crk=np.abs(nz(9,2,2)); lea=cream*(1+.05*nz(90,3,2)-.03*ss(.25,.0,crk)+.01*fine)[...,None]; C=np.where(sleeve[...,None],lea,C); H=np.where(sleeve,-.15*ss(.3,0,crk),H)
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
else:
    ud_=(el-shd)/np.linalg.norm(el-shd); H=np.zeros((S,S),np.float32); C=np.zeros((S,S,3),np.float32); hemd=Z-hem; ribh=(~sleeve)&(hemd<K['ribh']); ribw=sleeve&(dw<K['ribw']-K['cuff'])
    ab=np.arctan2(X,-Y)*.17; Lk=np.linalg.norm(el-shd); k_=(Q-shd)@ud_; o_=np.where((k_<Lk)[...,None],shd+k_[...,None]*ud_,el+((Q-el)@ax)[...,None]*ax); v_=Q-o_; e2=np.array([0,0,1.])-ud_*ud_[2]; e2/=np.linalg.norm(e2); e1=np.cross(ud_,e2); aw=np.arctan2(v_@e1,-(v_@e2))*.052; U_=np.where(sleeve,aw,ab); V_=np.where(sleeve,dw,Z); hoodm=np.zeros((S,S),bool)
    hp=[p for p in parts if p['name']=='hood']
    if hp: # the hood or collar is the same cloth
        p=hp[0]; at2=p['U'][p['L']].reshape(-1,2); B2,m2=raster(p['V'].reshape(-1,2),np.arange(len(p['T'])*3).reshape(-1,3),np.c_[at2,p['P'][p['T']].reshape(-1,3)],S,S); hoodm=m2; U_=np.where(m2,B2[...,0],U_); V_=np.where(m2,B2[...,1],V_); sleeve&=~m2; ribh&=~m2; ribw&=~m2; seam=np.where(m2,-1,seam); hemd=np.where(m2,1,hemd); m=m|m2
    def knit(sx,sy): # rows of little Vs
        fx=U_/sx; fx=np.abs(fx-np.floor(fx)-.5)*2; ph=V_/sy+fx*.9; return (.5+.5*np.sin(ph*2*np.pi))*np.clip(1.15-fx**4,0,1),fx
    def ribs(w): return .5+.5*np.cos(U_/w*2*np.pi)
    def line(d,w,depth=3,dark=.5):
        global C,H
        q=ss(w,0,np.abs(d)); C=C*(1-dark*q)[...,None]; H=H-depth*q
    def patch(cx,cz,rx,rz,rot,col,front=1):
        global C,H
        x,z=X-cx,Z-cz; u=x*np.cos(rot)+z*np.sin(rot); v=-x*np.sin(rot)+z*np.cos(rot); d=np.maximum(np.abs(u)/rx,np.abs(v)/rz); on=(Y*front<0)&(~sleeve)&(~hoodm)&(d<1); wv=.5+.5*np.sin(u/.0016)*np.sin(v/.0016); C=np.where(on[...,None],np.array(col)*(.9+.14*wv+.05*fine)[...,None],C); H=np.where(on,2.2+.5*wv,H); st=on&(d>.80)&(d<.90)&(np.sin(np.where(np.abs(u)/rx>np.abs(v)/rz,v,u)/.0021)>0); C=np.where(st[...,None],np.array([222,210,184.]),C); H=np.where(st,3.2,H)
    if KID=='milo':
        base=np.array([202,140,26.]); C[:]=base*(1+.06*nz(24,1,3)+.06*nz(220,4,2)+.05*fine)[...,None]; H+=.45*fine+.5*nz(260,9)
        rb=ribh|ribw|(hoodm&(V_>9)); k=ribs(.0062); C=np.where(rb[...,None],base*.80*(.78+.34*k+.04*fine)[...,None],C); H=np.where(rb,1.9*k,H)
        line(seam,.0022); line(np.where(~sleeve&~hoodm,hemd-K['ribh'],1),.0025); line(np.where(sleeve,dw-(K['ribw']-K['cuff']),1),.0025)
        fr_=(Y<-.02)&(~sleeve)&(~hoodm); pz=hem+K['ribh']; top_=pz+.175; w_=np.where(Z<pz+.075,.135,np.interp(Z,[pz+.075,top_],[.135,.085])); inp=fr_&(Z>pz)&(Z<top_)&(np.abs(X)<w_); H=np.where(inp,H+2.0,H); C=np.where(inp[...,None],C*1.03,C)
        e=np.where(fr_&(Z>pz)&(Z<top_+.004),np.abs(np.abs(X)-w_),1); e=np.minimum(e,np.where(fr_&(np.abs(X)<.085),np.abs(Z-top_),1)); line(e,.0028,4,.55); st=(np.abs(e-.007)<.001)&(np.sin((X+Z)/.0019)>-.1); C=np.where(st[...,None],base*1.18,C)
        if hoodm.any(): line(np.where(hoodm,U_,1),.0022,3,.4); C=np.where(hoodm[...,None],C*(.80+.2*ss(.0,.06,V_))[...,None],C)
        cimgstain=np.exp(-(((X-.06)/.02)**2+((Z-(top_+.09))/.014)**2))*fr_*.25; C=C*(1-cimgstain[...,None]) # hot chocolate, probably
    elif KID=='sage':
        base=np.array([58,104,66.]); a,fx=knit(.0082,.0072); C[:]=base*(.70+.42*a+.07*nz(30,1,3)+.03*fine)[...,None]; H=2.2*a
        wide=ribs(.034); C*=(.86+.18*wide)[...,None]; H+=1.8*wide
        rb=ribh|ribw; k=ribs(.0085); C=np.where(rb[...,None],base*.92*(.68+.42*k+.04*fine)[...,None],C); H=np.where(rb,2.4*k,H)
        neckd=NECK-(Z-(Y+.02)*.42); edge=np.where((Y<-.0)&(~sleeve),np.abs(np.abs(X)-.045),1); band=((edge<.036)&(Y<-.01)&(~sleeve)&(np.abs(X)<.10))|((neckd<.034)&(np.abs(X)<.13)&(~sleeve)); kk_=.5+.5*np.cos(np.where(neckd<.034,ab*1.0,Z)/.0085*2*np.pi); C=np.where(band[...,None],base*1.02*(.66+.44*kk_+.04*fine)[...,None],C); H=np.where(band,2.4+2.2*kk_,H); line(np.where(band|(Y>0)|sleeve,edge-.036,1),.0025); line(seam,.0022)
        for i in range(6): z=hem+.10+i*.105; d=np.hypot(X-.062,Z-z); q=(Y<-.02)&(~sleeve)&(d<.0125); C=np.where(q[...,None],np.array([92,66,46.])*(1.15-.35*ss(.007,.0125,d)-.5*(np.abs(np.hypot(X-.062,Z-z)-.0035)<.0013))[...,None],C); H=np.where(q,6*ss(.0135,.010,d),H)
        for s_ in(-1,1): u,v=X*s_-.150,Z-(hem+.235); q=(Y<.01)&(~sleeve)&(np.abs(u)<.052)&(np.abs(v)<.062); C=np.where(q[...,None],C*1.05,C); H=np.where(q,H+2.5,H); line(np.where((Y<.01)&(~sleeve)&(np.abs(u)<.056)&(np.abs(v)<.066),np.minimum(np.abs(np.abs(u)-.052),np.abs(v+.062)),1),.003,4,.5); t=q&(v>.040); C=np.where(t[...,None],base*(.70+.42*k)[...,None],C)
    else:
        base=np.array([104,66,166.]); lav=np.array([178,158,212.]); a,fx=knit(.0115,.0098); C[:]=base*(.62+.52*a+.08*nz(26,1,3)+.03*fine)[...,None]; H=2.8*a
        cw=.070; f=U_/cw; f=(f-np.floor(f)-.5)*cw; on=np.abs(f)<.019; s1=np.sin(V_/.034*2*np.pi)*.010; c1=np.maximum(np.exp(-((f-s1)/.0075)**2),np.exp(-((f+s1)/.0075)**2)*(.75+.25*np.cos(V_/.034*2*np.pi))); C=np.where(on[...,None],base*(.50+.66*c1*(.85+.15*a))[...,None],C); H=np.where(on,1.0+5.5*c1+.6*a,H)
        zb=np.where(sleeve,dw+.0,hemd); bd=(~hoodm)&(((zb>K['ribh']+.035)&(zb<K['ribh']+.060))|((zb>K['ribh']+.075)&(zb<K['ribh']+.088))); C=np.where(bd[...,None],C*(lav/base)[None,None]*.92,C)
        rb=ribh|ribw|hoodm; k=ribs(.0095); C=np.where(rb[...,None],base*.94*(.60+.52*k+.04*fine)[...,None],C); H=np.where(rb,3.2*k,H); line(seam,.0025)
        patch(.10,hem+.30,.034,.036,.25,(196,146,44)); patch(-.085,hem+.17,.038,.030,-.12,(176,92,104))
        x0,z0=-.095,hem+.40; hb=(Y<-.02)&(~sleeve)&(~hoodm); h_=((X-x0)/.021)**2+((Z-z0)/.021)**2<1 # one small teal hand
        for a0 in(.52,.18,-.16,-.5): fx_,fz_=x0-np.sin(a0)*.046,z0+np.cos(a0)*.046; u=(X-fx_)*np.cos(a0)+(Z-fz_)*np.sin(a0); v=-(X-fx_)*np.sin(a0)+(Z-fz_)*np.cos(a0); h_|=(u/.0056)**2+(v/.021)**2<1
        h_|=((X-x0-.030)/.016)**2+((Z-z0+.004)/.0075)**2<1; h_&=hb&(nz(150,21,2)>-1.2); C=np.where(h_[...,None],np.array([58,140,134.])*(.75+.35*a)[...,None],C)
cimg[m]=np.clip(C,0,255)[m]; cm|=m
# jeans, shoes: a little more life in the photo textures
for p in parts:
    if p['name'] in('legs','shoes','tee'):
        mm=Image.new('L',(S,S),0); dr=ImageDraw.Draw(mm); [dr.polygon([tuple(a) for a in t],fill=255,outline=255) for t in p['V']]; mm=np.asarray(mm)>0
        if p['name']=='legs':
            l=cimg.mean(-1,keepdims=True); LC=dict(dex=(.60,.62,.70),milo=(.40,.43,.56),sage=(1.15,.92,.78),ivy=(.62,.58,.74))[KID]; c=(l*.45+cimg*.55)*np.array(LC)*(1+.05*fine)[...,None]
            if Tn: f_=np.stack([median_filter(c[...,q],size=15) for q in range(3)],-1); c=(f_.reshape(-1,3)[mm.reshape(-1)].mean(0)+(f_-f_.reshape(-1,3)[mm.reshape(-1)].mean(0))*.75)*(.72+.28*np.clip(c.mean(-1)/np.maximum(f_.mean(-1),6),.4,1.3))[...,None]*(1+.03*fine)[...,None] # denim in broad washes
            if KID=='ivy': A3,_=raster(p['V'].reshape(-1,2),np.arange(len(p['T'])*3).reshape(-1,3),p['P'][p['T']].reshape(-1,3),S,S); b=(np.sin(A3[...,2]/.052*2*np.pi)>.1)[...,None]; c=np.where(b,c*np.array([1.9,1.65,2.1])+np.array([14,8,22]),c)
            cimg=np.where(mm[...,None],np.clip(c,0,255),cimg); H=np.where(mm,(l[...,0]-np.asarray(Image.fromarray(np.clip(l[...,0],0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)),np.float32))*.10+.25*fine,H)
        if p['name']=='shoes':
            l=cimg.mean(-1,keepdims=True)
            if KID=='dex': c=(cimg*.5+l*.5)*np.array([1.0,.95,.85])*.92
            else: k=np.array(dict(milo=(150,46,38.),sage=(104,54,38.),ivy=(42,37,48.))[KID]); q=l/max(1,np.percentile(l[mm],75)); c=k*np.clip(q,.25,1.7) if KID!='milo' else np.where(l>150,np.clip(l*1.0,0,225)*np.array([1,.96,.88]),k*np.clip(l/70,.3,1.6))
            cimg=np.where(mm[...,None],np.clip(c,0,255),cimg); H=np.where(mm,0,H)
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
N=np.where(m[...,None],N,np.array([0,0,1.])); gx=(np.roll(H,-1,1)-np.roll(H,1,1))*.5; gy=(np.roll(H,-1,0)-np.roll(H,1,0))*.5; K=.16 if not Tn else .12; N=np.stack([N[...,0]*1.25-gx*K,N[...,1]*1.25+gy*K,np.maximum(N[...,2],.2)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True)
Image.fromarray(np.clip(skin,0,255).astype('uint8')).save(W+KID+'-skin.png'); Image.fromarray(np.clip(cloth,0,255).astype('uint8')).save(W+KID+'-cloth.png'); Image.fromarray(((N*.5+.5)*255).astype('uint8')).save(W+KID+'-clothn.png')
pickle.dump(parts,open(W+KID+'parts.pkl','wb')); print(time.time()-t0)
