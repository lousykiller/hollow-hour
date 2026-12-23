import bpy, sys, os, math, glob, json, logging
from mathutils import Vector
W=os.environ.get("KIDS_WORK","/tmp/w")+"/"; P=W+"packs/x/"; SYS=P+"makehuman_system_assets_cc0/"; T=W+"mpfb/data/targets/"
bpy.ops.wm.read_userpref()
bpy.ops.wm.read_homefile(use_empty=True)
import addon_utils; addon_utils.enable('bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.logservice import LogService
def human(macro, details):
    d=TargetService.get_default_macro_info_dict(); d.update(macro)
    b=HumanService.create_human(macro_detail_dict=d, feet_on_ground=True)
    for k,v in details.items():
        side=None; name=k
        opts=[k] if v>=0 else []
        # 'nose/nose-hump' with +v = incr, -v = decr
        f=None
        if v and '|' in k:
            base,neg,pos=k.split('|'); n=base+'-'+(pos if v>0 else neg)
        else: n=k
        hits=glob.glob(T+n+'.target.gz') or glob.glob(T+os.path.dirname(n)+'/[lr]-'+os.path.basename(n)+'.target.gz')
        if not hits: print('NO TARGET',n); continue
        for h in hits: TargetService.load_target(b,h,weight=abs(v))
    return b
def wear(b,rel,kind='Clothes',mat='MAKESKIN',sub=0):
    f=(glob.glob(P+'*/'+rel+'/*.mhclo')+glob.glob(P+'*/'+rel))[0]
    return HumanService.add_mhclo_asset(f,b,asset_type=kind,subdiv_levels=sub,material_type=mat)
def skin(b,name):
    f=glob.glob(P+'*/skins/'+name+'/*.mhmat')[0]; HumanService.set_character_skin(f,b,skin_type='MAKESKIN')
def stage(res=(700,800),samples=24,sun=1):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.device='CPU'
    s.render.resolution_x,s.render.resolution_y=res; s.view_settings.view_transform='AgX'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.06,.09,1); w.node_tree.nodes['Background'].inputs[1].default_value=1.2
    for loc,e,col,sz in [((1.2,-2.2,2.6),70*sun,(1,.86,.7),.5),((-2,-1,1.8),16*sun,(.6,.75,1),1.2),((-.8,2,2.6),60*sun,(.55,.7,1),.6)]:
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=col; l.size=sz; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector((0,0,1.4))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def shot(out,at,dist,ang=0,h=0,lens=70):
    s=bpy.context.scene; c=bpy.data.objects.get('cam')
    if not c: c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(c); s.camera=c
    c.data.lens=lens; at=Vector(at); c.location=at+Vector((math.sin(ang)*dist,-math.cos(ang)*dist,h)); c.rotation_euler=(at-c.location).to_track_quat('-Z','Y').to_euler(); s.render.filepath=out; bpy.ops.render.render(write_still=True)
