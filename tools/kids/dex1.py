from kidlib import *
import bmesh, numpy as np, time
t0=time.time()
D={'chin/chin-width|decr|incr':.45,'chin/chin-prominent|decr|incr':.2,'nose/nose-hump|decr|incr':.25,'nose/nose-width2|decr|incr':.25,'ears/ear-wing|decr|incr':.4,'eyebrows/eyebrows-trans|down|up':-.15,'mouth/mouth-scale-horiz|decr|incr':.35,'neck/neck-scale-horiz|decr|incr':.2,'eyes/eye-scale|decr|incr':.45,'eyes/eye-height2|decr|incr':.35,'cheek/cheek-volume|decr|incr':.25,'head/head-square':.2,'torso/torso-vshape|decr|incr':.35,'torso/measure-shoulder-dist|decr|incr':.35,'nose/nose-point|down|up':.2}
b=human(dict(gender=1,age=.27,muscle=.68,weight=.55,height=.7,proportions=.6,race=dict(asian=0,caucasian=1,african=0)),D); skin(b,'toigo_light_skin_male_freckles')
arm=HumanService.add_builtin_rig(b,'game_engine')
bpy.context.view_layer.update()
print({x.name:[round(v,3) for v in (arm.matrix_world@x.head_local)] for x in arm.data.bones if x.name.split('_')[0] in('pelvis','spine','neck','head','clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball') and not x.name.endswith('_r')})
H=max((b.matrix_world@v.co).z for v in b.data.vertices); print('H',H)
wear(b,'clothes/elvs_crude_t-shirt_male'); wear(b,'clothes/male_casualsuit04'); wear(b,'clothes/shoes05'); e=wear(b,'eyes/high-poly/high-poly.mhclo','Eyes'); wear(b,'eyebrows/eyebrow009','Eyebrows'); wear(b,'eyelashes/eyelashes01','Eyelashes'); wear(b,'teeth/teeth_base','Teeth')
bpy.ops.wm.save_as_mainfile(filepath='/tmp/w/dex1.blend'); print(time.time()-t0)
