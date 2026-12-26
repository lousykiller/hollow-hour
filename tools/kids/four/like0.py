# where the features of the sculpted face are: a flat picture from straight ahead, for the landmark finder
from cast import *; from ex import *
bpy.ops.wm.open_mainfile(filepath=W+KID+'1.blend'); bpy.context.view_layer.update()
b=bpy.data.objects['Human']; 
for o in bpy.data.objects:
    print(o.name,o.type,o.hide_render,len(o.data.vertices) if o.type=='MESH' else '')
stage((1000,1000),16); s=bpy.context.scene; c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera=c; c.data.type='ORTHO'
e=[o for o in bpy.data.objects if o.name=='W_eyes'][0]; E_=evalmesh(e); V=np.array([v.co for v in E_.data.vertices]); E_.hide_render=True; z=V[:,2].mean()-.03*HS; H=.36*HS/1.3; print('EYEZ',V[:,2].mean(),V.min(0),V.max(0)); c.data.ortho_scale=H
c.location=(0,-3,z); c.rotation_euler=(math.pi/2,0,0); s.render.filepath=W+KID+'-front0.png'; bpy.ops.render.render(write_still=True)
json.dump(dict(z=float(z),H=float(H)),open(W+KID+'-front0.json','w'))
