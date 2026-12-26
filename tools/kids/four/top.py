# 2. The top: a pattern cut from the body itself, let out, then dropped on it as cloth.
from cast import *; from kidlib import *
import bmesh, numpy as np, time
t0=time.time()
bpy.ops.wm.open_mainfile(filepath=W+KID+'1.blend')
b=bpy.data.objects['Human']; arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; sc=bpy.context.scene
dg=bpy.context.evaluated_depsgraph_get()
J={x.name:arm.matrix_world@x.head_local for x in arm.data.bones}
# body mesh in world space with final shape and weights
def world_mesh(o,name,mods=False):
    st=[(m,m.show_viewport) for m in o.modifiers]
    for m in o.modifiers: m.show_viewport=False
    bpy.context.view_layer.update(); ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=bpy.data.meshes.new_from_object(ev); me.transform(o.matrix_world)
    for m,s in st: m.show_viewport=s
    n=bpy.data.objects.new(name,me); sc.collection.objects.link(n); 
    for g in o.vertex_groups: n.vertex_groups.new(name=g.name)
    return n
B=world_mesh(b,'BodyW'); gi={g.name:g.index for g in B.vertex_groups}
body=gi['body']
bm=bmesh.new(); bm.from_mesh(B.data); dl=bm.verts.layers.deform.active
bmesh.ops.delete(bm,geom=[v for v in bm.verts if body not in v[dl]],context='VERTS')
col=bpy.data.objects.new('Col',bpy.data.meshes.new('Col')); bm.to_mesh(col.data); sc.collection.objects.link(col)
for g in B.vertex_groups: col.vertex_groups.new(name=g.name)
# ---- the pattern: torso and sleeves lifted off the body
def w(v,*names): return sum(v[dl].get(gi[n],0) for n in names)
HEM=J['pelvis'].z-K['hem']; wr=J['hand_l']; el=J['lowerarm_l']; ax=(wr-el).normalized(); cut=wr-ax*.005
NECK=J['neck_01'].z+.012
arms=['upperarm_l','lowerarm_l','hand_l','upperarm_r','lowerarm_r','hand_r']
for s in(1,-1):
    P0=Vector((cut.x*s,cut.y,cut.z)); N=Vector((ax.x*s,ax.y,ax.z)); g=[v for v in bm.verts if v.co.x*s>.2]; g=g+[e for e in bm.edges if all(v.co.x*s>.2 for v in e.verts)]+[f for f in bm.faces if all(v.co.x*s>.2 for v in f.verts)]
    r=bmesh.ops.bisect_plane(bm,geom=g,plane_co=P0,plane_no=N,dist=1e-5); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.x*s>.2 and (v.co-P0).dot(N)>1e-4 and v.co.z>HEM-.1],context='VERTS')
bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,HEM),plane_no=(0,0,1),clear_inner=True,dist=1e-5)
nz=lambda v:NECK-(v.co.z)+ (v.co.y+.0)*.35   # collar line lower at the front
bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,-.02,NECK),plane_no=(0,-.42,1),clear_outer=True,dist=1e-5)
# keep the largest piece
bm.verts.ensure_lookup_table(); seen=set(); best=[]
for v in bm.verts:
    if v in seen: continue
    st=[v]; seen.add(v); part=[]
    while st:
        x=st.pop(); part.append(x)
        for e in x.link_edges:
            o=e.other_vert(x)
            if o not in seen: seen.add(o); st.append(o)
    if len(part)>len(best): best=part
bs=set(best); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v not in bs],context='VERTS')
# front opening
for x in((-.045,.045) if K['open'] else ()): 
    g=[f for f in bm.faces if (f.calc_center_median().y<-.02 or f.normal.y<-.15) and abs(f.calc_center_median().x)<.12]; gs=set(g); ed={e for f in g for e in f.edges}; vs={v for f in g for v in f.verts}
    bmesh.ops.bisect_plane(bm,geom=list(vs)+list(ed)+g,plane_co=(x,0,0),plane_no=(1,0,0),dist=1e-5)
bm.normal_update()
if K['open']: bmesh.ops.delete(bm,geom=[f for f in bm.faces if (f.calc_center_median().y<-.02 or (f.normal.y<-.15 and f.calc_center_median().y<.04)) and abs(f.calc_center_median().x)<.045],context='FACES')
bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.0155); bmesh.ops.triangulate(bm,faces=bm.faces[:]); bmesh.ops.join_triangles(bm,faces=bm.faces[:],angle_face_threshold=.7,angle_shape_threshold=.9); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
bm.normal_update()
if sum(f.normal.dot(Vector((f.calc_center_median().x,f.calc_center_median().y,0))) for f in bm.faces if abs(f.calc_center_median().x)<.12)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces[:]) # a closed top gets turned inside out
bm.normal_update()
for it in range(3): bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if not v.is_boundary],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
bm.normal_update()
def dist_wrist(v): s=1 if v.co.x>0 else -1; return ((Vector((cut.x*s,cut.y,cut.z))-v.co).dot(Vector((ax.x*s,ax.y,ax.z))))

rib={}
for v in bm.verts:
    a=w(v,*arms); fore=w(v,'lowerarm_l','lowerarm_r','hand_l','hand_r')
    if fore>.5: rib[v.index]=1-min(1,max(0,dist_wrist(v)/.055))
    elif a<.3: rib[v.index]=1-min(1,max(0,(v.co.z-HEM)/.075))
    else: rib[v.index]=0
bm.verts.index_update()
from mathutils.bvhtree import BVHTree
tree=BVHTree.FromBMesh(bm); inner=[v for v in bm.verts if not v.is_boundary]
for it in range(60): # spread the points evenly over the cloth: the body has rings of tiny faces that crumple
    bmesh.ops.smooth_vert(bm,verts=inner,factor=.6,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    if it%2:
        for v in inner:
            h=tree.find_nearest(v.co)
            if h[0]: v.co=v.co.lerp(h[0],.9)
bm.normal_update(); nrm={v:v.normal.copy() for v in bm.verts}
for v in bm.verts: v.co+=nrm[v]*(K['grow']-K['pull']*rib.get(v.index,0))
# ---- what hangs below the cut, and sleeves longer than arms
ctree=BVHTree.FromPolygons([v.co.copy() for v in col.data.vertices],[tuple(p.vertices) for p in col.data.polygons])
def ring(ok): return [e for e in bm.edges if e.is_boundary and all(ok(v) for v in e.verts)]
def drop(edges,step): # one more row of cloth
    q=bmesh.ops.extrude_edge_only(bm,edges=edges)['geom']; vs=[x for x in q if isinstance(x,bmesh.types.BMVert)]; [step(v) for v in vs]; return [x for x in q if isinstance(x,bmesh.types.BMEdge) and x.is_boundary and all(v in set(vs) for v in x.verts)]
low=lambda v:v.co.z<HEM+.03 and w(v,*arms)<.3
SK=[]
if K['skirt']:
    ed=ring(low); n=max(2,round(K['skirt']/.03)); cy=sum(v.co.y for e in ed for v in e.verts)/(2*len(ed))
    def step(v):
        v.co.z-=K['skirt']/n; d=Vector((v.co.x,v.co.y-cy,0)); R=d.length; d.normalize(); h=ctree.ray_cast(Vector((d.x*.6,cy+d.y*.6,v.co.z)),-d,.6); r=(Vector((h[0].x,h[0].y-cy,0)).length+.022) if h[0] else 0; R=max(R*1.004,r); v.co.x=d.x*R; v.co.y=cy+d.y*R; SK.append(v)
    for i in range(n): ed=drop(ed,step)
if K['cuff']:
    for s in(1,-1):
        P0=Vector((cut.x*s,cut.y,cut.z)); N=Vector((ax.x*s,ax.y,ax.z)); ed=ring(lambda v:v.co.x*s>.2 and (v.co-P0).dot(N)>-.04); n=max(1,round(K['cuff']/.02))
        def step(v): v.co+=N*(K['cuff']/n); c=P0+N*((v.co-P0).dot(N)); v.co=c+(v.co-c)*.99
        for i in range(n): ed=drop(ed,step)
bm.verts.index_update(); HEM2=HEM-K['skirt']; rib={v.index:(max(0,1-max(0,dist_wrist(v)+K['cuff'])/K['ribw']) if w(v,'lowerarm_l','lowerarm_r','hand_l','hand_r')>.5 else max(0,1-max(0,v.co.z-HEM2)/K['ribh']) if w(v,*arms)<.3 else 0) for v in bm.verts}
bm.normal_update()
me=bpy.data.meshes.new('Jacket'); 
jk=bpy.data.objects.new('Jacket',me); sc.collection.objects.link(jk)
for g in B.vertex_groups: jk.vertex_groups.new(name=g.name)
bm.to_mesh(me); 
for n in('rib','pin','grow'): jk.vertex_groups.new(name=n)
for v in me.vertices:
    r=rib.get(v.index,0); jk.vertex_groups['rib'].add([v.index],r,'REPLACE'); jk.vertex_groups['grow'].add([v.index],r,'REPLACE')
    fr=1 if K['open'] and (v.co.y<0 and abs(v.co.x)<.075) else 0
    p=1 if v.co.z>NECK-.05 else max((.5 if v.co.z>HEM-.02 or abs(v.co.x)>.25 else .1)*r,.18*fr)
    if p>0: jk.vertex_groups['pin'].add([v.index],p,'REPLACE')
print('jacket',len(me.vertices),len(me.polygons),time.time()-t0)
sub=jk.modifiers.new('sub','SUBSURF'); sub.levels=1; sub.render_levels=1
c=jk.modifiers.new('cloth','CLOTH'); S=c.settings; S.quality=5; S.mass=.35; S.tension_stiffness=25; S.compression_stiffness=12; S.shear_stiffness=8; S.bending_stiffness=2.4; S.tension_damping=8; S.air_damping=2
S.vertex_group_mass='pin'; S.pin_stiffness=1; S.vertex_group_shrink='grow'; S.shrink_min=K['shrink']; S.shrink_max=.0
c.collision_settings.distance_min=.004; c.collision_settings.use_self_collision=True; c.collision_settings.self_distance_min=.004; c.collision_settings.collision_quality=2
m=col.modifiers.new('c','COLLISION'); col.collision.thickness_outer=.016; col.collision.cloth_friction=12
sc.frame_start=1; sc.frame_end=48; c.point_cache.frame_end=48
for f in range(1,49): sc.frame_set(f)
print('sim',time.time()-t0)
J2=world_mesh.__call__ and None
ev=jk.evaluated_get(bpy.context.evaluated_depsgraph_get()); hi=bpy.data.objects.new('JacketHi',bpy.data.meshes.new_from_object(ev)); sc.collection.objects.link(hi)
for g in jk.vertex_groups: hi.vertex_groups.new(name=g.name)
for p in hi.data.polygons: p.use_smooth=True
jk.hide_render=col.hide_render=B.hide_render=True; jk.hide_viewport=True
if os.environ.get('LOOK'):
    mt=bpy.data.materials.new('red'); mt.use_nodes=True; mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value={'milo':(.6,.32,.03,1),'sage':(.06,.17,.08,1),'ivy':(.16,.07,.35,1),'wren':(.7,.45,.03,1),'dex':(.35,.02,.02,1)}[KID]; hi.data.materials.clear(); hi.data.materials.append(mt)
    so=hi.modifiers.new('s','SOLIDIFY'); so.thickness=.006; so.offset=-1; stage((560,760),14); shot(W+KID+'j0.png',(0,0,.95),3.1,.4,.1); shot(W+KID+'j1.png',(0,0,.95),3.1,3.5,.1); hi.modifiers.clear()
bpy.ops.wm.save_as_mainfile(filepath=W+KID+'2.blend'); print(time.time()-t0)
