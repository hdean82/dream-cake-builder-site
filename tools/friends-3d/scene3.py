import bpy, sys, math, mathutils
argv=sys.argv[sys.argv.index('--')+1:]
mode=argv[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/home/claude/piperanim/piper_raw.glb')
sc=bpy.context.scene
meshes=[o for o in bpy.data.objects if o.type=='MESH']
mn=mathutils.Vector((1e9,)*3); mx=mathutils.Vector((-1e9,)*3)
for o in meshes:
    for c in o.bound_box:
        w=o.matrix_world@mathutils.Vector(c); mn=mathutils.Vector(map(min,mn,w)); mx=mathutils.Vector(map(max,mx,w))
H=mx.z-mn.z; cx=(mn.x+mx.x)/2; cy=(mn.y+mx.y)/2
piv=bpy.data.objects.new('pivot',None); sc.collection.objects.link(piv)
piv.location=(cx,cy,mn.z); bpy.context.view_layer.update()
for o in [o for o in bpy.data.objects if o.parent is None and o is not piv]:
    mw=o.matrix_world.copy(); o.parent=piv; o.matrix_world=mw
for o in meshes:
    for m in o.data.materials:
        if m and m.node_tree:
            for n in m.node_tree.nodes:
                if n.type=='BSDF_PRINCIPLED':
                    for k,v in (('Metallic',0.0),('Roughness',0.45)):
                        for l in list(n.inputs[k].links): m.node_tree.links.remove(l)
                        n.inputs[k].default_value=v
# ---- frosting: one continuous star-tip coil, piped over time
BASE=mn.z-0.36   # board level
prof=bpy.data.curves.new('prof','CURVE'); prof.dimensions='2D'
sp=prof.splines.new('POLY'); P=16; sp.points.add(P-1)
for i in range(P):
    a=2*math.pi*i/P; r=0.118 if i%2==0 else 0.092
    sp.points[i].co=(math.cos(a)*r, math.sin(a)*r, 0, 1)
sp.use_cyclic_u=True
po=bpy.data.objects.new('prof',prof); sc.collection.objects.link(po); po.hide_render=True
cu=bpy.data.curves.new('frost','CURVE'); cu.dimensions='3D'
cu.bevel_mode='OBJECT'; cu.bevel_object=po; cu.use_fill_caps=True
cu.resolution_u=20; cu.bevel_factor_mapping_end='SPLINE'
s=cu.splines.new('NURBS'); N=140; s.points.add(N-1); turns=2.6
PTS=[]
for i in range(N):
    t=i/(N-1); a=2*math.pi*turns*t+math.pi/2
    r=0.245*(1-t)**0.95+0.004
    z=0.085+0.245*t+ (0.05*((t-0.93)/0.07) if t>0.93 else 0)
    p=(cx+math.cos(a)*r, cy+math.sin(a)*r, BASE+z)
    s.points[i].co=(*p,1); PTS.append(p)
    rad=min(1,0.35+t/0.05*0.65)*(1-0.45*t)
    if t>0.93: rad*=max(0.06,(1-t)/0.07)
    s.points[i].radius=rad; s.points[i].tilt=a*2.2
s.use_endpoint_u=True; s.order_u=4
fo=bpy.data.objects.new('frosting',cu); sc.collection.objects.link(fo)
m=bpy.data.materials.new('buttercream'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value=(0.97,0.36,0.64,1); b.inputs['Roughness'].default_value=0.38
b.inputs['Subsurface Weight'].default_value=0.08; b.inputs['Subsurface Radius'].default_value=(0.3,0.12,0.15); b.inputs['Subsurface Scale'].default_value=0.04
b.inputs['Coat Weight'].default_value=0.15
cu.materials.append(m)
fo.modifiers.new('sm','SUBSURF').levels=1
# ---- camera & light
cam=bpy.data.cameras.new('cam'); cam.lens=85
co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
d=H*5.0; tz=mn.z+H*0.42
co.location=(cx,cy-d,tz+H*0.15)
co.rotation_euler=(mathutils.Vector((cx,cy,tz))-co.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,e,size):
    L=bpy.data.lights.new(name,'AREA'); L.energy=e; L.size=size
    o=bpy.data.objects.new(name,L); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(mathutils.Vector((cx,cy,tz))-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler()
light('key',(cx-H*2,cy-H*3,tz+H*2.5),260*H*H,H*2); light('fill',(cx+H*3,cy-H*2,tz+H*.5),90*H*H,H*2); light('rim',(cx,cy+H*3,tz+H*2),200*H*H,H*1.5)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.98,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=20; sc.cycles.use_denoising=True
sc.render.film_transparent=True; sc.render.resolution_x=400; sc.render.resolution_y=560
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'
# ---- animation
PIPE=66; LIFT=0.035
CL=[0.0]
for i in range(1,N): CL.append(CL[-1]+(mathutils.Vector(PTS[i])-mathutils.Vector(PTS[i-1])).length)
def ptat(t):
    L=t*CL[-1]
    for i in range(1,N):
        if CL[i]>=L:
            k=(L-CL[i-1])/max(1e-9,CL[i]-CL[i-1]); a=mathutils.Vector(PTS[i-1]); b=mathutils.Vector(PTS[i]); return tuple(a.lerp(b,k))
    return PTS[-1]
def key(f,loc,sc_=(1,1,1),rot=0):
    piv.location=loc; piv.scale=sc_; piv.rotation_euler=(0,math.radians(rot),0)
    for p in ('location','scale','rotation_euler'): piv.keyframe_insert(p,frame=f)
# start: hovering above where piping begins
x,y,z=ptat(0); key(-8,(x,y,z+0.25))
for f in range(0,PIPE+1,2):
    t=f/PIPE; x,y,z=ptat(t)
    q=0.04*math.sin(f*0.9)   # little squeezes while piping
    key(f,(x,y,z+0.06),(1+q,1+q,1-q*1.4),math.sin(f*0.35)*3)
cu.bevel_factor_end=0.0; cu.keyframe_insert('bevel_factor_end',frame=0)
cu.bevel_factor_end=1.0; cu.keyframe_insert('bevel_factor_end',frame=PIPE)
top=PTS[-1][2]+0.04
key(PIPE+5,(cx,cy,top+0.12),(0.93,0.93,1.1))       # pull away
key(PIPE+10,(cx,cy,top+0.10),(1.08,1.08,0.88))     # squish
key(PIPE+15,(cx,cy,top+0.30),(0.92,0.92,1.12))     # hop
key(PIPE+20,(cx,cy,top+0.42),(1,1,1),4)
key(PIPE+25,(cx,cy,top+0.22),(0.96,0.96,1.06))
key(PIPE+28,(cx,cy,top-0.07),(1.1,1.1,0.86),-2)    # land just above her frosting
key(PIPE+33,(cx,cy,top-0.07),(0.97,0.97,1.04))
key(PIPE+38,(cx,cy,top-0.07),(1,1,1))
key(PIPE+60,(cx,cy,top-0.07),(1,1,1))
def fcs(idb):
    a=idb.animation_data.action
    out=[]
    for L in a.layers:
        for st in L.strips:
            for cb in st.channelbags: out+=list(cb.fcurves)
    return out
for fc in fcs(piv):
    for kp in fc.keyframe_points:
        if 0<=kp.co[0]<=PIPE: kp.interpolation='LINEAR'
for fc in fcs(cu):
    for kp in fc.keyframe_points: kp.interpolation='LINEAR'
sc.frame_start=-8; sc.frame_end=PIPE+60; sc.render.fps=24
REST_POS=(cx,cy,top-0.07); FULL_DOT=None; DOTR=1; IDLE_LEAN=0; IDLE_DIR='/home/claude/piperanim/idle_piper'

if mode=='idle':
    piv.animation_data_clear()
    RP=REST_POS
    try:
        cu.animation_data_clear(); cu.bevel_factor_end=1.0
    except Exception: pass
    if FULL_DOT is not None:
        FULL_DOT.animation_data_clear(); FULL_DOT.scale=(DOTR,DOTR,DOTR)
    HH=H
    K=[(0,(1,1,1),0,0),(6,(1.12,1.12,0.84),0,0),(10,(0.92,0.92,1.13),0.12,0),(16,(1,1,1),0.26,4),
       (21,(0.95,0.95,1.07),0.11,0),(24,(1.13,1.13,0.83),0,-2),(29,(0.96,0.96,1.05),0,0),(33,(1.02,1.02,0.98),0,0),(38,(1,1,1),0,0),(60,(1,1,1),0,0)]
    for f,s_,z,r in K:
        piv.location=(RP[0],RP[1],RP[2]+z*HH*0.5); piv.scale=s_; piv.rotation_euler=(0,math.radians(r+IDLE_LEAN),0)
        for p in ('location','scale','rotation_euler'): piv.keyframe_insert(p,frame=f)
    sc.frame_start=0; sc.frame_end=58; sc.frame_step=2
    import os; os.makedirs(IDLE_DIR,exist_ok=True); sc.render.filepath=IDLE_DIR+'/f_'; bpy.ops.render.render(animation=True)

elif mode=='still':
    for f in argv[1].split(','):
        sc.frame_set(int(f)); sc.render.filepath='/home/claude/piperanim/s3_%s.png'%f; bpy.ops.render.render(write_still=True)
else:
    sc.render.filepath='/home/claude/piperanim/fr3/f_'; bpy.ops.render.render(animation=True)
