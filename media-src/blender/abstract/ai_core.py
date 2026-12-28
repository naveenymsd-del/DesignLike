"""AI core: a translucent glass sphere holding a knot of glowing neural filaments.
Pulses of light run along the filaments, a warm spark breathes at the centre, three
tilted rings of particles orbit the sphere and light leaks into a faint haze.
Palette: deep ink navy, ice cyan, warm gold spark.
Usage: blender -b -y -P ai_core.py -- <outdir> [still <frame>] [w h samples]
Loop: 120 frames @24fps (5 s)."""
import bpy, math, os, sys, random
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from ab_common import *
from mathutils import Vector, noise

A = args()
OUT = A[0] if A else "//core/"
STILL = len(A) > 1 and A[1] == "still"
FR = int(A[2]) if STILL and len(A) > 2 else 0
W_, H_, SPP = (int(A[3]), int(A[4]), int(A[5])) if len(A) > 5 else (1600, 900, 64)
T = 120
W = "frame*%.8f" % (TAU / T)
random.seed(11)

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

ICE = (0.42, 0.86, 1.0)
GOLD = (1.0, 0.72, 0.36)
CX = Vector((1.45, 0, 0.05))
R = 1.05

core = bpy.data.objects.new("Core", None)
scn.collection.objects.link(core)
core.location = CX
add_driver(core, "rotation_euler", "0.55*sin(%s)" % W, 2)
add_driver(core, "rotation_euler", "0.12*sin(%s)" % W, 0)

# ---------- glass shell ----------
bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=128, ring_count=64, location=CX)
shell = bpy.context.active_object
shell.name = "Shell"
bpy.ops.object.shade_smooth()
sm, sb = glass("Shell", (0.92, 0.97, 1.0), rough=0.015, ior=1.06, film=0, film_ior=1.40)
safe(sm, "surface_render_method", "BLENDED")
safe(sm, "use_raytrace_refraction", True)
safe(sm, "thickness_mode", "SPHERE")
sb.inputs["Alpha"].default_value = 1.0
shell.data.materials.append(sm)

# frosted inner skin: a fresnel-only milky layer that gives the sphere a soft edge
fm = bpy.data.materials.new("Frost")
fm.use_nodes = True
nt = fm.node_tree
nt.nodes.clear()
fres = nt.nodes.new("ShaderNodeLayerWeight")
fres.inputs["Blend"].default_value = 0.2
pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 3.0
nt.links.new(fres.outputs["Facing"], pw.inputs[0])
em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.55, 0.80, 1.0, 1); em.inputs["Strength"].default_value = 0.9
tr = nt.nodes.new("ShaderNodeBsdfTransparent")
mx = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(pw.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
out = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(mx.outputs[0], out.inputs[0])
safe(fm, "surface_render_method", "BLENDED")
bpy.ops.mesh.primitive_uv_sphere_add(radius=R * 0.985, segments=96, ring_count=48, location=CX)
frost = bpy.context.active_object; frost.name = "Frost"; bpy.ops.object.shade_smooth()
frost.data.materials.append(fm)

# ---------- filaments ----------
def filament_material(name, color, base, peak, k, phase):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    at = nt.nodes.new("ShaderNodeAttribute"); at.attribute_name = "t"
    # pulse position p = fract(t - k*frame/T + phase); brightness = exp-like falloff behind the head
    sub = nt.nodes.new("ShaderNodeMath"); sub.operation = "SUBTRACT"
    add_driver(sub.inputs[1], "default_value", "%d*frame/%d - %f" % (k, T, phase))
    nt.links.new(at.outputs["Fac"], sub.inputs[0])
    fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "FRACT"
    nt.links.new(sub.outputs[0], fr.inputs[0])
    # tail: bright at fract≈1 fading toward 0.8
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 0.78; mr.inputs[2].default_value = 1.0
    mr.inputs[3].default_value = 0.0; mr.inputs[4].default_value = 1.0
    nt.links.new(fr.outputs[0], mr.inputs[0])
    p3 = nt.nodes.new("ShaderNodeMath"); p3.operation = "POWER"; p3.inputs[1].default_value = 3.0
    nt.links.new(mr.outputs[0], p3.inputs[0])
    st = nt.nodes.new("ShaderNodeMath"); st.operation = "MULTIPLY_ADD"
    st.inputs[1].default_value = peak; st.inputs[2].default_value = base
    nt.links.new(p3.outputs[0], st.inputs[0])
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*color, 1)
    nt.links.new(st.outputs[0], e.inputs["Strength"])
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0])
    return m

def tube_group(name, radius):
    ng = bpy.data.node_groups.new(name, "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = ng.nodes, ng.links
    gi = N.new("NodeGroupInput"); go = N.new("NodeGroupOutput")
    spar = N.new("GeometryNodeSplineParameter")
    store = N.new("GeometryNodeStoreNamedAttribute"); store.data_type = "FLOAT"; store.domain = "POINT"
    store.inputs["Name"].default_value = "t"
    L.new(gi.outputs[0], store.inputs["Geometry"]); L.new(spar.outputs["Factor"], store.inputs["Value"])
    # taper toward both ends
    fl = N.new("ShaderNodeFloatCurve")
    c = fl.mapping.curves[0]
    c.points[0].location = (0, 0.15); c.points[1].location = (1, 0.15)
    c.points.new(0.5, 1.0)
    fl.mapping.update()
    L.new(spar.outputs["Factor"], fl.inputs["Value"])
    srad = N.new("GeometryNodeSetCurveRadius")
    L.new(store.outputs[0], srad.inputs["Curve"]); L.new(fl.outputs[0], srad.inputs["Radius"])
    circ = N.new("GeometryNodeCurvePrimitiveCircle"); circ.inputs["Resolution"].default_value = 6
    circ.inputs["Radius"].default_value = radius
    c2m = N.new("GeometryNodeCurveToMesh")
    L.new(srad.outputs[0], c2m.inputs["Curve"]); L.new(circ.outputs["Curve"], c2m.inputs["Profile Curve"])
    shade = N.new("GeometryNodeSetShadeSmooth")
    L.new(c2m.outputs[0], shade.inputs["Geometry"])
    L.new(shade.outputs[0], go.inputs[0])
    return ng

def random_in_ball(r):
    while True:
        v = Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1)))
        if v.length < 1:
            return v * r

def fib_shell(n, r, seed):
    rnd = random.Random(seed)
    pts = []
    ga = math.pi * (3 - math.sqrt(5))
    for i in range(n):
        y = 1 - 2 * (i + 0.5) / n
        rr = math.sqrt(1 - y * y)
        a = i * ga + rnd.uniform(-0.15, 0.15)
        pts.append(Vector((rr * math.cos(a), rr * math.sin(a), y)) * r * rnd.uniform(0.94, 1.06))
    return pts

inner = fib_shell(22, 0.42, 1)
outer = fib_shell(46, 0.80, 2)
nodes_all = inner + outer
fil_mats = [filament_material("Fil%d" % i, ICE if i % 6 else GOLD, 0.55 if i % 6 else 0.8, 34.0, 1 + (i % 2), random.random()) for i in range(12)]
tg_thin = tube_group("TubeThin", 0.0038)
tg_thick = tube_group("TubeThick", 0.0070)
syn_mat, _ = emission("Synapse", (0.80, 0.96, 1.0), 12.0)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.014)
syn_mesh = bpy.context.active_object.data; syn_mesh.materials.append(syn_mat)
bpy.data.objects.remove(bpy.context.active_object)

def arc(a, b, n=24, lift=0.0, sd=0.0):
    pts = []
    for s in range(n):
        u = s / (n - 1)
        p = a.lerp(b, u)
        rad = a.length + (b.length - a.length) * u
        if p.length > 1e-4:
            p = p.normalized() * (rad + lift * math.sin(math.pi * u))
        p += Vector((noise.noise(Vector((u * 2, sd, 0))), noise.noise(Vector((u * 2, sd, 4))), noise.noise(Vector((u * 2, sd, 8))))) * 0.025
        pts.append(p)
    return pts

edges = set()
for shell_pts, k in ((inner, 3), (outer, 3)):
    for i, a in enumerate(shell_pts):
        near = sorted(range(len(shell_pts)), key=lambda j: (shell_pts[j] - a).length)[1:k + 1]
        for j in near:
            edges.add((id(shell_pts), min(i, j), max(i, j)))
paths = []
for sid, i, j in edges:
    sp_ = inner if sid == id(inner) else outer
    paths.append(arc(sp_[i], sp_[j], 20, 0.03, random.uniform(0, 99)))
# spokes: inner shell to its nearest outer nodes, and centre to inner nodes
for a in inner:
    for j in sorted(range(len(outer)), key=lambda j: (outer[j] - a).length)[:2]:
        paths.append(arc(a, outer[j], 18, 0.0, random.uniform(0, 99)))
    if random.random() < 0.6:
        paths.append(arc(Vector((0.001, 0, 0)), a, 16, 0.0, random.uniform(0, 99)))

for i, pts in enumerate(paths):
    cu = bpy.data.curves.new("Fil", "CURVE"); cu.dimensions = "3D"
    sp = cu.splines.new("POLY")
    if random.random() < 0.5:
        pts = pts[::-1]
    sp.points.add(len(pts) - 1)
    for pt, p in zip(sp.points, pts):
        pt.co = (*p, 1)
    o = bpy.data.objects.new("Fil", cu); scn.collection.objects.link(o)
    o.parent = core
    mod = o.modifiers.new("Tube", "NODES"); mod.node_group = tg_thick if i % 7 == 0 else tg_thin
    cu.materials.append(random.choice(fil_mats))
for h in nodes_all:
    so = bpy.data.objects.new("Syn", syn_mesh); scn.collection.objects.link(so)
    so.parent = core; so.location = h
    s = random.uniform(0.7, 1.5) * (1.3 if h.length < 0.6 else 1.0); so.scale = (s, s, s)

# warm spark at the centre, breathing twice per loop
spark_m, spark_e = emission("Spark", GOLD, 30.0)
add_driver(spark_e.inputs["Strength"], "default_value", "26 + 10*sin(%s*2)" % W)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.07, segments=32, ring_count=16, location=CX)
spark = bpy.context.active_object; spark.data.materials.append(spark_m); bpy.ops.object.shade_smooth()
pl = bpy.data.lights.new("SparkLight", "POINT"); pl.energy = 120; pl.color = (1.0, 0.82, 0.6); pl.shadow_soft_size = 0.05
add_driver(pl, "energy", "120 + 45*sin(%s*2)" % W)
plo = bpy.data.objects.new("SparkLight", pl); scn.collection.objects.link(plo); plo.location = CX
ci = bpy.data.lights.new("CoreIce", "POINT"); ci.energy = 90; ci.color = ICE; ci.shadow_soft_size = 0.3
cio = bpy.data.objects.new("CoreIce", ci); scn.collection.objects.link(cio); cio.location = CX + Vector((0, 0, 0.2))
for lo_ in (cio, plo):
    lo_.visible_camera = False
    lo_.visible_glossy = False
    lo_.visible_transmission = False

# ---------- orbit rings of particles ----------
dot_m, _ = emission("Dot", (0.70, 0.92, 1.0), 6.0)
dot_w, _ = emission("DotWarm", (1.0, 0.80, 0.55), 6.0)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.011)
dot_mesh = bpy.context.active_object.data; dot_mesh.materials.append(dot_m)
bpy.data.objects.remove(bpy.context.active_object)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.016)
dotw_mesh = bpy.context.active_object.data; dotw_mesh.materials.append(dot_w)
bpy.data.objects.remove(bpy.context.active_object)
REP = 6
for ri, (rad, tilt, yaw, cnt, sgn) in enumerate([(1.38, 74, 12, 20, 1), (1.62, 66, -38, 24, -1), (1.92, 80, 52, 16, 1)]):
    ring = bpy.data.objects.new("Orbit%d" % ri, None); scn.collection.objects.link(ring)
    ring.location = CX
    ring.rotation_euler = (math.radians(tilt), 0, math.radians(yaw))
    spin = bpy.data.objects.new("Spin%d" % ri, None); scn.collection.objects.link(spin)
    spin.parent = ring
    add_driver(spin, "rotation_euler", "%d*frame*%.8f" % (sgn, TAU / REP / T), 2)
    rnd = random.Random(40 + ri)
    sector = [(rnd.uniform(0, TAU / REP), rnd.gauss(0, 0.02), rnd.random()) for _ in range(max(2, cnt // REP))]
    for k in range(REP):
        for (ang, dz, pick) in sector:
            a = ang + k * TAU / REP
            d = bpy.data.objects.new("Dot", dotw_mesh if pick > 0.85 else dot_mesh); scn.collection.objects.link(d)
            d.parent = spin
            d.location = (rad * math.cos(a), rad * math.sin(a), dz)
            sz = 0.6 + 1.2 * rnd.random() ** 2; d.scale = (sz, sz, sz)
    # faint orbit line
    cu = bpy.data.curves.new("OrbitLine", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0012
    sp = cu.splines.new("POLY"); sp.points.add(255); sp.use_cyclic_u = True
    for j, p in enumerate(sp.points):
        a = j / 256 * TAU
        p.co = (rad * math.cos(a), rad * math.sin(a), 0, 1)
    lm, _ = emission("OrbitLine%d" % ri, (0.45, 0.70, 1.0), 0.18)
    cu.materials.append(lm)
    lo = bpy.data.objects.new("OrbitLine", cu); scn.collection.objects.link(lo); lo.parent = ring

# ---------- light & haze ----------
k_ = area("Key", (-2.5, -4.5, 3.5), CX, size=(3.0, 2.0), energy=200, color=(0.75, 0.85, 1.0))
area("Rim", (4.8, 2.5, 1.0), CX, size=(2.6, 4.2), energy=430, color=(0.55, 0.80, 1.0))
area("RimWarm", (-1.0, 3.0, -1.6), CX, size=(2.6, 2.6), energy=160, color=(1.0, 0.75, 0.5))
# backdrop: a far gradient wall, ink navy with a soft lift behind the sphere
bg = bpy.data.materials.new("Backdrop"); bg.use_nodes = True
nt = bg.node_tree; nt.nodes.clear()
tc = nt.nodes.new("ShaderNodeTexCoord")
mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (-0.18, 0.0, 0); mp.inputs["Scale"].default_value = (1.0, 1.4, 1)
nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
nt.links.new(mp.outputs[0], gr.inputs["Vector"])
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.004, 0.006, 0.016, 1)
ramp.color_ramp.elements[1].position = 0.9
ramp.color_ramp.elements[1].color = (0.020, 0.042, 0.090, 1)
nt.links.new(gr.outputs["Fac"], ramp.inputs[0])
e = nt.nodes.new("ShaderNodeEmission"); nt.links.new(ramp.outputs[0], e.inputs["Color"])
o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=2, location=(0.9, 8, 0), rotation=(math.pi / 2, 0, 0))
wall = bpy.context.active_object; wall.scale = (14, 8, 1); wall.data.materials.append(bg)

world((0.002, 0.003, 0.008), 1.0)

cam = camera((0.0, -7.4, 0.25), (0.8, 0, 0.05), lens=42)
add_driver(cam, "location", "0.12*sin(%s)" % W, 0)
add_driver(cam, "location", "0.25 + 0.06*cos(%s)" % W, 2)
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 2.8
cam.data.dof.focus_object = spark

resolution(W_, H_)
cycles(SPP, gpu=True)
scn.cycles.max_bounces = 12
scn.cycles.transmission_bounces = 12
scn.cycles.transparent_max_bounces = 24
safe(scn.cycles, "caustics_refractive", False)
safe(scn.cycles, "caustics_reflective", False)
safe(scn.cycles, "sample_clamp_indirect", 2.5)
safe(scn.cycles, "blur_glossy", 2.0)
scn.cycles.seed = 3
g = bloom(threshold=0.9, strength=0.5, size=0.8, kind="Fog Glow")
# light rays: compositor sun beams radiating from the spark's position on screen
from bpy_extras.object_utils import world_to_camera_view
scn.frame_set(0)
sx, sy, _ = world_to_camera_view(scn, cam, CX)
ng = scn.compositing_node_group
beams = ng.nodes.new("CompositorNodeGlare")
for k_, v_ in (("Type", "Sun Beams"), ("Threshold", 4.0), ("Strength", 0.05), ("Size", 0.2), ("Quality", "High"), ("Jitter", 0.0)):
    try:
        beams.inputs[k_].default_value = v_
    except Exception as ex:
        print("beams skip", k_, ex)
beams.inputs["Sun Position"].default_value = (sx, sy)
outn = [n for n in ng.nodes if n.bl_idname == "NodeGroupOutput"][0]
ng.links.new(g.outputs[0], beams.inputs["Image"])
ng.links.new(beams.outputs[0], outn.inputs[0])
color_management("AgX - Medium High Contrast", 0.0)
finish(OUT, STILL, FR)
