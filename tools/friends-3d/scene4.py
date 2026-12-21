import bpy, sys, math, mathutils
V=mathutils.Vector
argv=sys.argv[sys.argv.index('--')+1:]
who=argv[0]; mode=argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=f'/home/claude/piperanim/{who}_raw.glb')
sc=bpy.context.scene
meshes=[o for o in bpy.data.objects if o.type=='MESH']
mn=V((1e9,)*3); mx=V((-1e9,)*3)
for o in meshes:
    for c in o.bound_box:
        w=o.matrix_world@V(c); mn=V(map(min,mn,w)); mx=V(map(max,mx,w))
H=mx.z-mn.z; cx=(mn.x+mx.x)/2; cy=(mn.y+mx.y)/2
# true tip x,y (lowest vertices)
o=meshes[0]; low=[o.matrix_world@v.co for v in o.data.vertices if (o.matrix_world@v.co).z<mn.z+0.03*H]
tx=sum(p.x for p in low)/len(low); ty=sum(p.y for p in low)/len(low)
U=H/1.9   # size unit: Piper's height
piv=bpy.data.objects.new('pivot',None); sc.collection.objects.link(piv)
piv.location=(tx,ty,mn.z); bpy.context.view_layer.update()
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
import os
# Frosting color, linear RGB. Each friend pipes her own bag color (owner, Dec 21):
# dot 0.2122,0.6867,0.5089  rosie 0.4851,0.2747,0.8070  penny 0.9301,0.5647,0.0782
COLS={'dot':(0.2122,0.6867,0.5089,1),'rosie':(0.4851,0.2747,0.8070,1),'penny':(0.9301,0.5647,0.0782,1)}
PINK=tuple(float(x) for x in os.environ['FROST'].split(','))+(1,) if os.environ.get('FROST') else COLS.get(who,(0.97,0.36,0.64,1))
def cream(glossy=False):
    m=bpy.data.materials.new('cream'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=PINK; b.inputs['Roughness'].default_value=0.18 if glossy else 0.38
    b.inputs['Subsurface Weight'].default_value=0.08; b.inputs['Subsurface Radius'].default_value=(0.3,0.12,0.15); b.inputs['Subsurface Scale'].default_value=0.04
    b.inputs['Coat Weight'].default_value=0.6 if glossy else 0.15
    return m
BASE=mn.z-0.36*U
def tube(pts,profile,radii,tilts,twist='MINIMUM',res=16):
    prof=bpy.data.curves.new('prof','CURVE'); prof.dimensions='2D'
    sp=prof.splines.new('POLY'); sp.points.add(len(profile)-1)
    for i,(a,b) in enumerate(profile): sp.points[i].co=(a,b,0,1)
    sp.use_cyclic_u=True
    po=bpy.data.objects.new('prof',prof); sc.collection.objects.link(po); po.hide_render=True
    cu=bpy.data.curves.new('frost','CURVE'); cu.dimensions='3D'; cu.twist_mode=twist
    cu.bevel_mode='OBJECT'; cu.bevel_object=po; cu.use_fill_caps=True; cu.resolution_u=res; cu.bevel_factor_mapping_end='SPLINE'
    s=cu.splines.new('NURBS'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=radii[i]; s.points[i].tilt=tilts[i]
    s.use_endpoint_u=True; s.order_u=4
    fo=bpy.data.objects.new('frosting',cu); sc.collection.objects.link(fo); cu.materials.append(cream())
    fo.modifiers.new('sm','SUBSURF').levels=1
    return fo,cu
PIPE=66; FOLLOW=None; REST=None; LEAN=0; GROW=None
if who=='dot':
    # one big glossy dot, flowing out and swelling under her round tip
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1,location=(tx,ty,BASE))
    d=bpy.context.object; d.data.materials.append(cream(True))
    for v in d.data.vertices:
        if v.co.z<0: v.co.z*=0.05
        else: v.co.z*=0.78
        r=math.hypot(v.co.x,v.co.y); v.co.z+= 0.10*max(0,1-r/0.22)**2   # soft little peak where the tip lifts away
    bpy.ops.object.shade_smooth(); d.modifiers.new('sm','SUBSURF').levels=1
    R=0.34*U; R_=R
    def grow(f):
        k=min(1,max(0,f/PIPE)); s=R*(0.05+0.95*(1-(1-k)**2))
        d.scale=(s,s,s); d.keyframe_insert('scale',frame=f)
        return (tx,ty,BASE+s*0.86+0.02*U)
    GROW=grow; REST=BASE+R*0.86
elif who=='rosie':
    # buttercream rose: petal-tip ribbon wound from a tall bud outward, petals flaring open
    pts=[];radii=[];tilts=[]; N=220; turns=3.3
    for i in range(N):
        t=i/(N-1); a=2*math.pi*turns*t
        r=(0.03+0.25*t**0.75)*U
        petal=0.5-0.5*math.cos(2*math.pi*t*turns*1.6)
        z=BASE+(0.25-0.17*t+0.03*petal)*U
        pts.append((tx+math.cos(a)*r, ty+math.sin(a)*r, z))
        ph=(t*turns*1.5)%1.0
        radii.append(U*(0.72+0.28*math.sin(math.pi*ph))*(1.0-0.3*t)*min(1,0.3+t/0.04)*(1 if t<0.97 else max(0.1,(1-t)/0.03)))
        tilts.append(-(0.02+0.42*t**1.6))
    prof=[(0.0,-0.13),(0.028,-0.09),(0.022,0.03),(0.007,0.13),(-0.003,0.13),(-0.012,0.03),(-0.016,-0.09)]
    fo,cu=tube(pts,prof,radii,tilts,twist='Z_UP',res=10)
    FOLLOW=pts; TOPZ=0.30
elif who=='penny':
    # cursive lettering, the same flourish Penny writes on the site, piped onto a tilted cake top
    svg=[(10,20),(16,4),(22,4),(22,16),(22,26),(30,26),(32,14),(34,6),(40,6),(40,16),(40,24),(46,24),(52,12),(54,24),(60,10),(66,8),(68,16)]
    def bez(p0,p1,p2,p3,n=14):
        return [tuple(((1-t)**3*p0[j]+3*(1-t)**2*t*p1[j]+3*(1-t)*t*t*p2[j]+t**3*p3[j]) for j in (0,1)) for t in [i/n for i in range(n)]]
    P=svg; Q=[]
    Q+=bez(P[0],P[1],P[2],P[3]); Q+=bez(P[3],P[4],P[5],P[6]); Q+=bez(P[6],P[7],P[8],P[9]); Q+=bez(P[9],P[10],P[11],P[12])
    Q+=[P[12],((P[12][0]+P[13][0])/2,(P[12][1]+P[13][1])/2)]; Q+=bez(P[13],P[14],P[15],P[16]); Q.append(P[16])
    sx=0.017*U; tilt=math.radians(62)
    pts=[]
    for (x,y) in Q:
        X=(x-39)*sx; Yp=(26-y)*sx*1.25   # page coords: up in the svg = away from camera
        pts.append((tx+X, ty+math.cos(tilt)*Yp*0+Yp*0.35, BASE+0.05*U+Yp*math.sin(tilt)*0.9))
    N=len(pts)
    radii=[U*min(1,0.4+i/4*0.6)*(1 if i<N-3 else 0.6) for i in range(N)]
    prof=[(math.cos(2*math.pi*i/12)*0.038,math.sin(2*math.pi*i/12)*0.038) for i in range(12)]
    fo,cu=tube(pts,prof,radii,[0]*N,res=8)
    FOLLOW=pts; LEAN=-7; TOPZ=None
# camera & lights
cam=bpy.data.cameras.new('cam'); cam.lens=85
co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co
d_=H*5.0; tz=mn.z+H*0.42
co.location=(tx,ty-d_,tz+H*0.15)
co.rotation_euler=(V((tx,ty,tz))-co.location).to_track_quat('-Z','Y').to_euler()
def light(name,loc,e,size):
    L=bpy.data.lights.new(name,'AREA'); L.energy=e; L.size=size
    o=bpy.data.objects.new(name,L); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(V((tx,ty,tz))-V(loc)).to_track_quat('-Z','Y').to_euler()
light('key',(tx-H*2,ty-H*3,tz+H*2.5),260*H*H,H*2); light('fill',(tx+H*3,ty-H*2,tz+H*.5),90*H*H,H*2); light('rim',(tx,ty+H*3,tz+H*2),200*H*H,H*1.5)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
w.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.98,1); w.node_tree.nodes['Background'].inputs[1].default_value=.35
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=20; sc.cycles.use_denoising=True
sc.render.film_transparent=True; sc.render.resolution_x=400; sc.render.resolution_y=560
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'
def key(f,loc,s=(1,1,1),rot=0):
    piv.location=loc; piv.scale=s; piv.rotation_euler=(0,math.radians(rot+LEAN),0)
    for p in ('location','scale','rotation_euler'): piv.keyframe_insert(p,frame=f)
R_=globals().get('R_',1)
if FOLLOW:
    CL=[0.0]
    for i in range(1,len(FOLLOW)): CL.append(CL[-1]+(V(FOLLOW[i])-V(FOLLOW[i-1])).length)
    def ptat(t):
        L=t*CL[-1]
        for i in range(1,len(FOLLOW)):
            if CL[i]>=L:
                k=(L-CL[i-1])/max(1e-9,CL[i]-CL[i-1]); return tuple(V(FOLLOW[i-1]).lerp(V(FOLLOW[i]),k))
        return FOLLOW[-1]
    lift=(0.10 if who=='rosie' else 0.035)*U
    for f in range(0,PIPE+1,2):
        x,y,z=ptat(f/PIPE); q=0.04*math.sin(f*0.9)
        key(f,(x,y,z+lift),(1+q,1+q,1-q*1.4),math.sin(f*0.35)*3)
    cu.bevel_factor_end=0.0; cu.keyframe_insert('bevel_factor_end',frame=0)
    cu.bevel_factor_end=1.0; cu.keyframe_insert('bevel_factor_end',frame=PIPE)
    if who=='rosie': restx,resty,top=tx,ty,BASE+0.36*U
    else: restx,resty,top=pts[-1][0],pts[-1][1],pts[-1][2]+0.035*U
else:
    for f in range(0,PIPE+1,2):
        x,y,z=GROW(f); q=0.05*math.sin(f*0.8)
        key(f,(x,y,z),(1+q,1+q,1-q*1.4),0)
    restx,resty,top=tx,ty,REST
R=lambda dz:(restx,resty,top+dz*U)
key(PIPE+5,R(0.10),(0.93,0.93,1.1)); key(PIPE+10,R(0.08),(1.08,1.08,0.88)); key(PIPE+15,R(0.28),(0.92,0.92,1.12))
key(PIPE+20,R(0.40),(1,1,1),4); key(PIPE+25,R(0.20),(0.96,0.96,1.06)); key(PIPE+28,R(0.0),(1.1,1.1,0.86),-2)
key(PIPE+33,R(0.0),(0.97,0.97,1.04)); key(PIPE+38,R(0.0)); key(PIPE+60,R(0.0))
def fcs(idb):
    out=[]
    if idb.animation_data and idb.animation_data.action:
        for L in idb.animation_data.action.layers:
            for st in L.strips:
                for cb in st.channelbags: out+=list(cb.fcurves)
    return out
for fc in fcs(piv):
    for kp in fc.keyframe_points:
        if kp.co[0]<=PIPE: kp.interpolation='LINEAR'
if FOLLOW:
    for fc in fcs(cu):
        for kp in fc.keyframe_points: kp.interpolation='LINEAR'
sc.frame_start=0; sc.frame_end=PIPE+60; sc.render.fps=24
REST_POS=R(0.0); FULL_DOT=(d if who=='dot' else None); DOTR=(R_ if who=='dot' else 1); IDLE_LEAN=LEAN; IDLE_DIR='/home/claude/piperanim/idle_'+who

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
    for f in argv[2].split(','):
        sc.frame_set(int(f)); sc.render.filepath=f'/home/claude/piperanim/{who}_s_{f}.png'; bpy.ops.render.render(write_still=True)
else:
    import os; os.makedirs(f'/home/claude/piperanim/fr_{who}',exist_ok=True)
    sc.render.filepath=f'/home/claude/piperanim/fr_{who}/f_'; bpy.ops.render.render(animation=True)
