"""Holographic globe: a dark glass globe dusted with points of light (abstract landmasses,
not real geography), a fine graticule, warm data arcs carrying pulses between cities and
a soft atmosphere halo. The surface pattern repeats every 90 degrees of longitude, so
the globe turns 90 degrees per loop (slow) and the loop still closes seamlessly.
Usage: blender -b -y -P holo_globe.py -- <outdir> [still <frame>] [w h samples]
Loop: 144 frames @24fps (6 s)."""
import bpy, math, os, sys, random
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from ab_common import *
from mathutils import Vector, noise

A = args()
OUT = A[0] if A else "//globe/"
STILL = len(A) > 1 and A[1] == "still"
FR = int(A[2]) if STILL and len(A) > 2 else 0
W_, H_, SPP = (int(A[3]), int(A[4]), int(A[5])) if len(A) > 5 else (1600, 900, 64)
T = 144
SYM = 4
random.seed(5)

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

CX = Vector((1.55, 0, 0))
R = 1.32
ICE = (0.70, 0.86, 1.0)
AMBER = (1.0, 0.62, 0.26)

tilt = bpy.data.objects.new("Tilt", None); scn.collection.objects.link(tilt)
tilt.location = CX
tilt.rotation_euler = (math.radians(-18), math.radians(20), 0)
spin = bpy.data.objects.new("Spin", None); scn.collection.objects.link(spin)
spin.parent = tilt
add_driver(spin, "rotation_euler", "frame*%.8f" % (TAU / SYM / T), 2)

def sph(lat, lon, r=1.0):
    return Vector((math.cos(lat) * math.cos(lon), math.cos(lat) * math.sin(lon), math.sin(lat))) * r

def land(p):
    """Abstract landmass field, periodic in longitude with period 2*pi/SYM."""
    lat = math.asin(max(-1, min(1, p.z)))
    lon = math.atan2(p.y, p.x)
    q = Vector((math.cos(SYM * lon) * 1.3, math.sin(SYM * lon) * 1.3, lat * 2.2))
    v = noise.fractal(q, 0.55, 2.0, 4) + 0.35 * noise.noise(q * 2.7 + Vector((9, 1, 3)))
    return v - 0.18 * abs(p.z) ** 3

# ---------- glass body ----------
bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=128, ring_count=64, location=CX)
body = bpy.context.active_object; body.name = "Body"; bpy.ops.object.shade_smooth()
bm_, bb = glass("Body", (0.80, 0.90, 1.0), rough=0.04, ior=1.25, absorb=((0.35, 0.55, 0.85), 0.9))
body.data.materials.append(bm_)
body.parent = spin; body.location = (0, 0, 0)
# dark core so the far side reads as depth, not emptiness
core_m = principled("CoreInk", (0.004, 0.008, 0.02), 0.4)
bpy.ops.mesh.primitive_uv_sphere_add(radius=R * 0.80, segments=64, ring_count=32, location=CX)
corez = bpy.context.active_object; bpy.ops.object.shade_smooth(); corez.data.materials.append(core_m)
corez.parent = spin; corez.location = (0, 0, 0)

# ---------- land dots ----------
n = 16000
ga = math.pi * (3 - math.sqrt(5))
pts_land, pts_sea = [], []
for i in range(n):
    z = 1 - 2 * (i + 0.5) / n
    rr = math.sqrt(1 - z * z)
    a = i * ga
    p = Vector((rr * math.cos(a), rr * math.sin(a), z))
    if abs(z) > 0.9:
        continue
    v = land(p)
    if v > 0.06:
        pts_land.append(p * (R * 1.004))
    elif i % 9 == 0:
        pts_sea.append(p * (R * 1.002))
dot_m, _ = emission("LandDot", (0.82, 0.92, 1.0), 2.6)
sea_m, _ = emission("SeaDot", (0.45, 0.62, 0.95), 0.6)
ld = instance_points("Land", pts_land, 0.0068, dot_m)
sd = instance_points("Sea", pts_sea, 0.0040, sea_m)
for o in (ld, sd):
    o.parent = spin; o.location = CX - CX  # local origin
    o.location = (0, 0, 0)

# ---------- graticule ----------
grat_m, _ = emission("Graticule", (0.55, 0.72, 1.0), 0.32)
def poly_curve(name, pts, depth, mat, cyclic=False):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = depth; cu.bevel_resolution = 2
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = cyclic
    for pt, p in zip(sp.points, pts):
        pt.co = (*p, 1)
    cu.materials.append(mat)
    o = bpy.data.objects.new(name, cu); scn.collection.objects.link(o)
    o.parent = spin
    return o
for k in range(1, 6):
    lat = math.radians(-75 + k * 25)
    poly_curve("Lat", [sph(lat, j / 180 * TAU, R * 1.006) for j in range(180)], 0.0016, grat_m, True)
for k in range(12):
    lon = k / 12 * TAU
    poly_curve("Lon", [sph(math.radians(-80 + j * 160 / 90), lon, R * 1.006) for j in range(91)], 0.0016, grat_m)

# ---------- cities and arcs (one sector, repeated SYM times) ----------
def rand_land_point(lon_lo, lon_hi):
    for _ in range(4000):
        lat = math.asin(random.uniform(-0.75, 0.8))
        lon = random.uniform(lon_lo, lon_hi)
        p = sph(lat, lon)
        if land(p) > 0.14:
            return lat, lon
    return 0.0, (lon_lo + lon_hi) / 2

sector = TAU / SYM
cities = [rand_land_point(0, sector) for _ in range(5)]
arc_defs = []
for (lat, lon) in cities:
    for _ in range(2):
        lat2, lon2 = rand_land_point(lon - 1.4, lon + 1.6)
        arc_defs.append(((lat, lon), (lat2, lon2)))
tg = tube_group("ArcTube", 0.0045, taper=False, res=6)
ring_mesh_m, ring_e = emission("CityRing", AMBER, 6.0)
city_m, _ = emission("City", (1.0, 0.85, 0.6), 14.0)
STEP = 1.0 + 1.0 / SYM      # pulse cycles per loop: neighbours differ by 1/SYM and the loop still closes
for ai, ((la, lo), (lb, lo2)) in enumerate(arc_defs):
    phase0 = random.random()
    warm = ai % 3 != 2
    for m in range(SYM):
        off = m * sector
        a = sph(la, lo + off); b = sph(lb, lo2 + off)
        ang = a.angle(b)
        lift = 0.10 + 0.32 * ang / math.pi
        pts = []
        for s in range(48):
            u = s / 47
            p = a.slerp(b, u) if hasattr(a, "slerp") else (a.lerp(b, u)).normalized()
            p = p.normalized() * R * (1.006 + lift * math.sin(math.pi * u))
            pts.append(p)
        cu = bpy.data.curves.new("Arc", "CURVE"); cu.dimensions = "3D"
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
        for pt, p in zip(sp.points, pts):
            pt.co = (*p, 1)
        mat = pulse_material("Arc%d_%d" % (ai, m), AMBER if warm else ICE, 0.18, 22.0, STEP, phase0 - m / SYM, T, tail=0.3)
        cu.materials.append(mat)
        o = bpy.data.objects.new("Arc", cu); scn.collection.objects.link(o)
        o.parent = spin
        mod = o.modifiers.new("Tube", "NODES"); mod.node_group = tg
for (la, lo) in cities:
    for m in range(SYM):
        p = sph(la, lo + m * sector, R * 1.008)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.014, location=(0, 0, 0))
        c = bpy.context.active_object; c.data.materials.append(city_m); c.parent = spin; c.location = p
        # pulsing ring flat on the surface
        bpy.ops.mesh.primitive_torus_add(major_radius=0.03, minor_radius=0.0028, major_segments=48, minor_segments=6)
        rg = bpy.context.active_object; rg.data.materials.append(ring_mesh_m); rg.parent = spin; rg.location = p
        rg.rotation_euler = p.to_track_quat("Z", "Y").to_euler()
        ph = random.random()
        expr = "1.0 + 1.6*((%f*frame/%d + %f + %f) %% 1.0)" % (STEP, T, ph, m / SYM)
        for ax in range(3):
            add_driver(rg, "scale", expr, ax)

# ---------- atmosphere ----------
atm = bpy.data.materials.new("Atmos"); atm.use_nodes = True
nt = atm.node_tree; nt.nodes.clear()
lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.5
pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 3.5
nt.links.new(lw.outputs["Facing"], pw.inputs[0])
em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.45, 0.66, 1.0, 1)
mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 3.0
nt.links.new(pw.outputs[0], mul.inputs[0]); nt.links.new(mul.outputs[0], em.inputs["Strength"])
tr = nt.nodes.new("ShaderNodeBsdfTransparent")
mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(pw.outputs[0], mx.inputs[0])
nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
o_ = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(mx.outputs[0], o_.inputs[0])
bpy.ops.mesh.primitive_uv_sphere_add(radius=R * 1.09, segments=96, ring_count=48, location=CX)
halo = bpy.context.active_object; bpy.ops.object.shade_smooth(); halo.data.materials.append(atm)
halo.visible_shadow = False

# backdrop: ink with a soft lift behind the globe
bg = bpy.data.materials.new("Backdrop"); bg.use_nodes = True
nt = bg.node_tree; nt.nodes.clear()
tc = nt.nodes.new("ShaderNodeTexCoord")
mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (-0.16, 0.0, 0); mp.inputs["Scale"].default_value = (1.0, 1.5, 1)
nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
nt.links.new(mp.outputs[0], gr.inputs["Vector"])
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.003, 0.004, 0.010, 1)
ramp.color_ramp.elements[1].position = 0.92
ramp.color_ramp.elements[1].color = (0.020, 0.036, 0.075, 1)
nt.links.new(gr.outputs["Fac"], ramp.inputs[0])
e = nt.nodes.new("ShaderNodeEmission"); nt.links.new(ramp.outputs[0], e.inputs["Color"])
o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=2, location=(1.0, 8, 0), rotation=(math.pi / 2, 0, 0))
wall = bpy.context.active_object; wall.scale = (14, 8, 1); wall.data.materials.append(bg)

k_ = area("Key", (-2.5, -4.5, 3.0), CX, size=(0.6, 4.0), energy=170, color=(0.85, 0.92, 1.0))
area("Rim", (5.0, 2.5, 1.2), CX, size=(1.0, 3.5), energy=420, color=(0.55, 0.75, 1.0))
area("Warm", (0.0, 3.5, -2.5), CX, size=(2.0, 2.0), energy=160, color=(1.0, 0.70, 0.45))
world((0.002, 0.003, 0.008), 1.0)

cam = camera((0.0, -7.8, 0.35), (0.85, 0, 0.0), lens=44)
add_driver(cam, "location", "0.10*sin(frame*%f)" % (TAU / T), 0)
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 5.6
cam.data.dof.focus_distance = (CX - cam.location).length - R * 0.6

resolution(W_, H_)
cycles(SPP, gpu=True)
scn.cycles.max_bounces = 10
scn.cycles.transmission_bounces = 10
scn.cycles.transparent_max_bounces = 24
safe(scn.cycles, "caustics_refractive", False)
safe(scn.cycles, "caustics_reflective", False)
safe(scn.cycles, "sample_clamp_indirect", 8.0)
safe(scn.cycles, "blur_glossy", 1.0)
scn.cycles.seed = 5
bloom(threshold=0.9, strength=0.45, size=0.7, kind="Fog Glow")
color_management("AgX - Medium High Contrast", 0.0)
finish(OUT, STILL, FR)
