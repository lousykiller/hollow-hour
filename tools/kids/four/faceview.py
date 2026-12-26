# faceview.py kid out.png : the fitted face in clay from the front, the side and three quarters, beside its picture
from cast import *; from ex import *
import pickle; globals().update(pickle.load(open(W+KID+'.pkl','rb')))
out=W+KID+"-face.png"; s=bpy.context.scene; from like import MOOD as mood; _={'milo':dict(smileL=.62,smileR=.5),'dex':dict(smileL=.35,smileR=.6),'ivy':dict(smileL=.25,smileR=.25)}.get(KID,{})
def mat(c,r=.6): m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; return m
for p in parts:
    if p['name'] not in('head','eye','teeth'): continue
    P=p['P'].copy()
    if p['morph']:
        for k,w in mood.items(): P=P+p['morph'][k]*w
    o=mkmesh(p['name'],P,p['T']); o.data.materials.append(mat(dict(head=(.62,.40,.30),eye=(.9,.9,.9),teeth=(.8,.8,.7))[p['name']],.55 if p['name']=='head' else .1)); [setattr(q,'use_smooth',True) for q in o.data.polygons]
stage((560,560),12); z=EC[2]-.03*HS; fs=[]
for i,a in enumerate((0,.7,math.pi/2)): shot(W+f'fv{i}.png',(0,0 if i==0 else -.06,z),1.9,a,0,lens=165); fs.append(Image.open(W+f'fv{i}.png').convert('RGB'))
R=Image.new('RGB',(560*4,560)); [R.paste(f,((i+1)*560,0)) for i,f in enumerate(fs)]; c={'milo':(558,100),'sage':(558,140),'dex':(558,60),'ivy':(558,140)}[KID]; R.paste(Image.open(f'/tmp/ref/{KID}-front.jpg').convert('RGB').crop((*c,c[0]+420,c[1]+420)).resize((560,560)),(0,0)); R.save(out)
