# Real strands, drawn once: ringlets, coils, locks and straight hair, rendered with see-through ends onto 512 x 600 pixels. They go in the empty corner of each kid's skin sheet.
from cast import *; from kidlib import *; import numpy as np
rng=np.random.default_rng(int(os.environ.get('SSEED','3'))); P0_=P; BW,BH,LASH=512,556,(4,560,304,597); Cv=[] # (points in pixels x,y(down),depth; radius in px; shade)
def strand(P,r,c): Cv.append((np.asarray(P,float),r,c))
def ringlet(x0,y0,w,h,n=70,R=.36,turns=4.5,band=.5,thin=.6,wob=.05,tail=.35): # one springy curl: a flat band of strands wound round a line
    ph=rng.random()*6.28; dr=rng.choice([-1,1]); t=np.linspace(0,1,150); cx=x0+w/2; wx=np.cumsum(rng.normal(0,1,6)); wx=np.interp(t,np.linspace(0,1,6),wx-wx.mean())*w*wob
    for i in range(n):
        off=(rng.random()-.5)*band*h/turns; rr=R*w*(1+rng.normal(0,.05)); l=rng.uniform(.86,1) if rng.random()<.85 else rng.uniform(.6,.9); a=ph+dr*(t*l)*turns*2*np.pi+rng.normal(0,.10); g=np.interp(t,[0,.12,.5,.85,1],[.25,.85,1,.8,tail]); fly=rng.normal(0,.03)*w*t*2 if rng.random()<.2 else 0
        x=cx+wx+np.cos(a)*rr*g+fly; y=y0+6+(t*l)*(h-22)+off*np.interp(t,[0,.2,.8,1],[.2,1,1,.3])+np.sin(a)*rr*.22*g; z=np.sin(a)*rr*g; strand(np.c_[x,y,z],rng.uniform(.45,.95)*thin/.6,rng.random())
def swirl(x0,y0,w,h,n=80): # a loose curl lying on its side, a C or an O of hair
    cx,cy=x0+w/2,y0+h/2; t=np.linspace(0,1,110)
    for k in range(3):
        a0=rng.random()*6.28; tr=rng.uniform(1.0,1.7)*rng.choice([-1,1]); R=min(w,h)*rng.uniform(.24,.38); ox,oy=rng.normal(0,.05,2)*min(w,h); wd=rng.uniform(9,17); dz=k*14
        for i in range(n//3):
            q=rng.normal(0,.45); r=R*(1-.42*t)+q*wd*np.interp(t,[0,.3,.8,1],[.6,1,.8,.15]); a=a0+tr*t*2*np.pi*rng.uniform(.93,1); x=cx+ox+np.cos(a)*r*w/min(w,h)*.92; y=cy+oy+np.sin(a)*r*h/min(w,h)*.92; strand(np.c_[x,y,dz+6*np.cos(q*3)+8*np.sin(a)],rng.uniform(.5,1.),rng.random())
def coils(x0,y0,w,h,m=9): # many little springs hanging together
    for j in range(m):
        cx=x0+w*(.14+.72*(j+.5)/m)+rng.normal(0,3); y1=y0+4+rng.uniform(0,.10)*h; ln=h*rng.uniform(.62,.95)*(1-.25*abs((j+.5)/m*2-1)); R=rng.uniform(5.5,9.5); turns=ln/rng.uniform(11,16); t=np.linspace(0,1,int(turns*16)); ph=rng.random()*6.28; bend=rng.normal(0,.10)*w; bow=rng.normal(0,.07)*w; dz=rng.uniform(-34,14); g=np.interp(t,[0,.1,.9,1],[.5,1,1,.6])
        for i in range(7): a=ph+t*turns*2*np.pi+rng.normal(0,.16); o=rng.normal(0,1.1); x=cx+bend*t*t+bow*np.sin(t*np.pi)+np.cos(a)*(R+rng.normal(0,.6))*g; y=y1+t*ln+o+np.sin(a)*2.2; strand(np.c_[np.clip(x,x0+2,x0+w-2),np.clip(y,y0+2,y0+h-3),dz+np.sin(a)*R*g],rng.uniform(.75,1.25),rng.random())
def tuft(x0,y0,w,h,m=26): # coils in every direction, seen end on
    for j in range(m):
        a0=rng.random()*6.28; d=np.sqrt(rng.random())*.34; cx,cy=x0+w*(.5+d*np.cos(a0)),y0+h*(.5+d*np.sin(a0)); u=np.array([np.cos(a0+rng.normal(0,.7)),np.sin(a0+rng.normal(0,.7))]); u/=np.linalg.norm(u); v=np.array([-u[1],u[0]]); ln=min(w,h)*rng.uniform(.16,.30); R=rng.uniform(5,9); turns=ln/rng.uniform(8,12)+1; t=np.linspace(0,1,int(turns*18)); ph=rng.random()*6.28; dz=rng.uniform(-10,30)
        for i in range(7): a=ph+t*turns*2*np.pi+rng.normal(0,.16); q=np.array([cx,cy])[None]+u*(t*ln+rng.normal(0,1.))[:,None]+v*(np.cos(a)*R)[:,None]; q[:,0]=np.clip(q[:,0],x0+2,x0+w-2); q[:,1]=np.clip(q[:,1],y0+2,y0+h-2); strand(np.c_[q,dz+np.sin(a)*R],rng.uniform(.75,1.25),rng.random())
def lock(x0,y0,w,h,n=170,bend=.12,point=.10,split=2,fly=.12,ragged=.10): # a brushed lock that gathers to a few points
    t=np.linspace(0,1,40); tips=np.sort(rng.uniform(.25,.75,split)); b=rng.normal(0,bend)
    for i in range(n):
        s=rng.random(); k=np.argmin(abs(tips-s)+rng.random(split)*.18); e=tips[k]+(s-tips[k])*point+rng.normal(0,.012); l=1-ragged*rng.random()**2-(.16*abs(s-.5)); 
        if rng.random()<fly: e+=rng.normal(0,.12); l*=rng.uniform(.75,1)
        x=.06+.88*(s+(e-s)*np.clip((t-.25)/.75,0,1)**1.7); x=x+b*np.sin(t*np.pi)*.5+rng.normal(0,.006)*np.sin(t*7+i); z=np.sin(s*np.pi)*16+rng.normal(0,3); strand(np.c_[x0+np.clip(x,.02,.98)*w,y0+2+t*l*(h-6),z*np.ones(40)],rng.uniform(.5,1.05),rng.random())
def straight(x0,y0,w,h,n=230,ragged=.07): # hair with weight in it, cut in a line that is never quite a line
    t=np.linspace(0,1,30); f=rng.random(3)*6.28
    for i in range(n):
        s=rng.random(); l=1-ragged*rng.random()**1.6-(.05*np.sin(s*9+f[0])**2)-(rng.random()<.06)*rng.uniform(.05,.35); g=.5+(s-.5)*(1-.10*t**2); x=.04+.92*g+.012*np.sin(t*3+f[1]+s*4)+rng.normal(0,.02)*t**3; strand(np.c_[x0+np.clip(x,.01,.99)*w,y0+1+t*l*(h-4),(np.sin(s*np.pi)*12+rng.normal(0,3))*np.ones(30)],rng.uniform(.5,1.05),rng.random())
B={}
if KID=='milo':
    for i,(w,R,tu,bd,n) in enumerate([(112,.36,3.4,.50,95),(100,.36,4.4,.50,80),(90,.35,5.4,.52,70),(76,.34,6.6,.50,56),(66,.33,7.6,.5,46),(60,.30,6.0,.30,12)]): x=[0,112,212,302,378,444][i]; ringlet(x,0,w,324,n,R,tu,bd,tail=[.5,.6,.5,.4,.4,.7][i]); B[f'r{i}']=[x,0,w,324]
    for i in range(3): x=[0,170,340][i]; swirl(x+4,328,162,224); B[f's{i}']=[x,326,170,228]
elif KID=='sage':
    for i in range(5): coils(i*102,0,102,280,[17,14,16,12,5][i]); B[f'r{i}']=[i*102,0,102,280]
    for i in range(3): tuft([0,170,340][i]+2,284,166,270,[95,85,100][i]); B[f's{i}']=[[0,170,340][i],282,170,274]
elif KID=='dex':
    for i in range(5): lock(i*102,0,102,400,[230,210,190,150,40][i],split=[2,1,2,1,3][i],point=[.10,.08,.16,.10,.5][i]); B[f'r{i}']=[i*102,0,102,400]
    for i in range(4): lock(i*128,404,128,150,[260,240,260,220][i],split=[3,2,4,3][i],bend=.05,point=.22,ragged=.2); B[f's{i}']=[i*128,404,128,150]
else:
    for i in range(4): straight([0,150,300,430][i],0,[150,150,130,74][i],552,[330,330,280,60][i],[.05,.09,.07,.2][i]); B[f'r{i}']=[[0,150,300,430][i],0,[150,150,130,74][i],552]
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=48; s.cycles.use_denoising=False; s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.render.resolution_x,s.render.resolution_y=BW*2,BH*2; s.render.image_settings.color_mode='RGBA'
hc=bpy.data.hair_curves.new('h'); hc.add_curves([len(c[0]) for c in Cv]); P=np.concatenate([c[0] for c in Cv]); X=np.c_[P[:,0]/100,-P[:,1]/100,P[:,2]/100]; hc.attributes['position'].data.foreach_set('vector',X.astype(np.float32).reshape(-1))
r=np.concatenate([c[1]*np.interp(np.linspace(0,1,len(c[0])),[0,.75,1],[1,.95,.35]) for c in Cv])/100; at=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); at.data.foreach_set('value',r.astype(np.float32)); sh=hc.attributes.new('shade','FLOAT','CURVE'); sh.data.foreach_set('value',np.array([c[2] for c in Cv],np.float32))
o=bpy.data.objects.new('h',hc); s.collection.objects.link(o); m=bpy.data.materials.new('h'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); pb=nt.nodes.new('ShaderNodeBsdfPrincipled'); an=nt.nodes.new('ShaderNodeAttribute'); an.attribute_name='shade'; rp=nt.nodes.new('ShaderNodeValToRGB'); lo,hi=dict(milo=('#2c140a','#7a4526'),sage=('#241109','#643820'),dex=('#74260c','#c05f28'),ivy=('#090b14','#2a3452'),wren=('#7a2408','#d8682a'))[KID]; f=lambda h:tuple((int(h[i:i+2],16)/255)**2.2 for i in(1,3,5))+(1,); rp.color_ramp.elements[0].color=f(lo); rp.color_ramp.elements[1].color=f(hi)
nt.links.new(an.outputs['Fac'],rp.inputs[0]); nt.links.new(rp.outputs[0],pb.inputs['Base Color']); pb.inputs['Roughness'].default_value=.38; pb.inputs['Specular IOR Level'].default_value=.55; nt.links.new(pb.outputs[0],out.inputs[0]); hc.materials.append(m)
c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera=c; c.data.type='ORTHO'; c.data.ortho_scale=BH/100; c.location=(BW/200,-BH/200,20)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
for loc,e,sz in(((0,3,9),900,3),((7,-8,7),260,3)): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=sz; q=bpy.data.objects.new('l',l); s.collection.objects.link(q); q.location=(loc[0]+BW/200,loc[1]-BH/200,loc[2]); q.rotation_euler=(Vector((BW/200,-BH/200,0))-Vector(q.location)).to_track_quat('-Z','Y').to_euler()
s.render.filepath=W+KID+'-hairbig.png'; bpy.ops.render.render(write_still=True)
from PIL import Image
a=np.asarray(Image.open(W+KID+'-hairbig.png').convert('RGBA'),np.float32)/255; pm=a.copy(); pm[...,:3]*=a[...,3:]; pm=pm.reshape(BH,2,BW,2,4).mean((1,3)); al=pm[...,3]; col=pm[...,:3]/np.maximum(al,1e-4)[...,None]; from ex import bleed
yy_=np.linspace(0,1,BH)[:,None,None]; col=col*(1+(np.array([.22,.30,.50])*np.exp(-((yy_-.30)/.12)**2)-.18*np.clip((yy_-.6)/.4,0,1) if KID=='ivy' else 0)); l_=col.mean(-1,keepdims=True); m_=np.median(l_[al>.5]); col=np.clip(col*(np.clip(l_,.02,1)/m_)**dict(milo=-.12,sage=-.10,dex=-.35,ivy=.0,wren=-.3)[KID],0,1); col=np.clip(col*(np.array(dict(milo=(74,51,39),sage=(62,43,34),dex=(150,86,54),ivy=(46,50,66),wren=(172,80,36))[KID])/255/col[al>.5].mean(0)),0,1); col=bleed(col,al>.12,14); al=np.clip(al*1.25,0,1)
from scipy.ndimage import gaussian_filter as gf_
al=al*np.clip((gf_(al,2.2)-.10)/.14,0,1); al[-8:,-8:]=1
im=Image.new('RGBA',(512,600),(int(col[-1,-1,0]*255),int(col[-1,-1,1]*255),int(col[-1,-1,2]*255),0)); im.paste(Image.fromarray((np.clip(np.dstack([col,al]),0,1)*255).astype('uint8')),(0,0)); B['solid']=[506,550,2,2]
f_='eyelashes/eyelashes01'; o_=glob.glob(P0_+'*/'+f_+'/*.obj')[0]; U_=np.array([[float(x) for x in l.split()[1:3]] for l in open(o_) if l.startswith('vt ')]); lo_,hi_=U_.min(0),U_.max(0); t_=Image.open([x for x in glob.glob(P0_+'*/'+f_+'/*.png') if 'norm' not in x][0]).convert('RGBA'); w_,h_=t_.size; x0,y0,x1,y1=LASH
from PIL import ImageFilter
a_=t_.getchannel('A').resize(((x1-x0)*2,(y1-y0)*2),Image.LANCZOS,box=(lo_[0]*w_,(1-hi_[1])*h_,hi_[0]*w_,(1-lo_[1])*h_)).filter(ImageFilter.GaussianBlur(1.4)).resize((x1-x0,y1-y0),Image.LANCZOS).point(lambda v:max(0,min(255,int((v-20)*2.6)))); im.paste(Image.merge('RGBA',[Image.new('L',a_.size,v) for v in(24,15,13)]+[a_]),(x0,y0)); B['lash']=list(LASH); im.save(W+KID+'-hairbox.png'); json.dump(B,open(W+KID+'-hairbox.json','w')); print('strands',len(Cv),'colour',(col[al>.5].mean(0)*255).round())
#.fromarray((np.clip(np.dstack([col,al]),0,1)*255).astype('uint8')).save(W+KID+'-hairbox.png'); json.dump(B,open(W+KID+'-hairbox.json','w')); print('strands',len(Cv),'colour',(col[al>.5].mean(0)*255).round())
