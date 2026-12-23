# 1. The person: MakeHuman's public domain anatomy, shaped by cast.py, on the game_engine skeleton, in borrowed clothes.
from cast import *; from kidlib import *; from warp import *
import pickle, numpy as np
def toon(b,t): # halfway to an animated film: bigger eyes, head and hands on the same anatomy. One extra shape on top of all the others
    if not t: return
    bpy.context.view_layer.update(); ev=b.evaluated_get(bpy.context.evaluated_depsgraph_get()); P0=np.array([v.co for v in b.data.vertices]) if False else None
    kb=b.data.shape_keys.key_blocks; base=np.array([k.co for k in kb[0].data]); cur=base.copy()
    for k in kb[1:]:
        if k.value and not k.mute: cur+=(np.array([q.co for q in k.data])-base)*k.value
    gi={g.name:g.index for g in b.vertex_groups}; print('groups',[n for n in gi if 'eye' in n or 'joint' in n][:60])
    def c(n): i=gi[n]; return cur[[v.index for v in b.data.vertices if any(q.group==i for q in v.groups)]].mean(0)
    A=dict(t=t,eye=[c('helper-l-eye'),c('helper-r-eye')],head=c('joint-head'),neck=c('joint-neck'),hand=[c('joint-l-hand'),c('joint-r-hand')],el=[c('joint-l-elbow'),c('joint-r-elbow')],sh=[c('joint-l-shoulder'),c('joint-r-shoulder')],pel=c('joint-pelvis'),ank=[c('joint-l-ankle'),c('joint-r-ankle')],toe=[c('joint-l-foot-1'),c('joint-r-foot-1')],hip=[c('joint-l-upper-leg'),c('joint-r-upper-leg')],knee=[c('joint-l-knee'),c('joint-r-knee')],fing=[[[c(f'joint-{q}-finger-{f}-{j}') for j in(1,4)] for f in(2,3,4,5)] for q in 'lr']); s=b.scale[0]; print('anchors',A,'scale',s)
    new=warp(cur,A); k=b.shape_key_add(name='toon',from_mix=False); d=new-cur
    for i,q in enumerate(k.data): q.co=Vector(base[i]+d[i])
    k.value=1; pickle.dump(dict(A=A,scale=s,cur=cur,mw=np.array(b.matrix_world)),open(W+KID+'toon.pkl','wb')); print('toon moved',np.abs(d).max())
b=human(C['macro'],C['face']); skin(b,C['skin']); toon(b,C.get('toon')); arm=HumanService.add_builtin_rig(b,'game_engine'); bpy.context.view_layer.update()
print('H',max((b.matrix_world@v.co).z for v in b.data.vertices))
for n in('tee','legs','shoes'): wear(b,'clothes/'+C[n]).name='W_'+n
wear(b,'eyes/high-poly/high-poly.mhclo','Eyes').name='W_eyes'; wear(b,'eyebrows/'+C['brow'],'Eyebrows').name='W_brow'; wear(b,'eyelashes/eyelashes01','Eyelashes').name='W_lash'; wear(b,'teeth/teeth_base','Teeth').name='W_teeth'
bpy.ops.wm.save_as_mainfile(filepath=W+KID+'1.blend')
if os.environ.get('LOOK'): stage((560,700),14); z=(arm.matrix_world@arm.data.bones['head'].head_local).z+.07; shot(W+KID+'f0.png',(0,0,z),1.1,.0,.0); shot(W+KID+'f1.png',(0,0,z),1.1,.65,.0); shot(W+KID+'f2.png',(0,0,.85),3.6,.3,.1)
