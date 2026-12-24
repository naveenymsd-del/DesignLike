"""Glade sign: an empty glowing glass sign hovering over a still forest pond at night.
Usage: blender -b -y -P glade_sign.py -- <landscape|portrait> <outdir> [still <frame>]
Loop: 192 frames @24fps (8 s); every motion is periodic in 192 frames."""
import bpy, bmesh, math, random, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from dl_common import *
from mathutils import Vector, noise

A = args()
MODE = A[0] if A else "landscape"
OUT = A[1] if len(A) > 1 else "//glade/"
STILL = len(A) > 2 and A[2] == "still"
T = 192
W = "frame*%.6f" % (TAU / T)

reset()
random.seed(7)
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

IVORY = (1.0, 0.80, 0.56)
MOON = (0.55, 0.68, 0.85)

# ---------------- terrain ----------------
PCX, PCY, RX, RY = 0.0, 0.9, 4.8, 4.3
def pond_d(x, y):
    return math.sqrt(((x - PCX) / RX) ** 2 + ((y - PCY) / RY) ** 2)

def height(x, y):
    d = pond_d(x, y) + 0.08 * noise.noise(Vector((x * 0.5, y * 0.5, 3.0)))
    if d < 1.0:
        h = -0.35 * (1 - d) ** 0.6 + 0.02
    else:
        h = 0.02 + 0.55 * (1 - math.exp(-(d - 1.0) * 2.2))
    h += 0.10 * noise.fractal(Vector((x * 0.9, y * 0.9, 0.0)), 0.5, 2.0, 4) * min(1, max(0, d - 0.9) * 3)
    if y > 6:
        h += (y - 6) * 0.35
    return h

N = 220
X0, X1, Y0, Y1 = -12, 12, -6, 14
verts, faces = [], []
for j in range(N + 1):
    for i in range(N + 1):
        x = X0 + (X1 - X0) * i / N
        y = Y0 + (Y1 - Y0) * j / N
        verts.append((x, y, height(x, y)))
for j in range(N):
    for i in range(N):
        a = j * (N + 1) + i
        faces.append((a, a + 1, a + N + 2, a + N + 1))

moss = bpy.data.materials.new("Moss")
moss.use_nodes = True
nt = moss.node_tree
b = nt.nodes["Principled BSDF"]
tc = nt.nodes.new("ShaderNodeTexCoord")
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.0; nz.inputs["Detail"].default_value = 10
nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.010, 0.022, 0.012, 1)
ramp.color_ramp.elements[1].color = (0.060, 0.090, 0.030, 1)
el = ramp.color_ramp.elements.new(0.75); el.color = (0.05, 0.04, 0.025, 1)
nt.links.new(nz.outputs["Fac"], ramp.inputs[0])
nt.links.new(ramp.outputs[0], b.inputs["Base Color"])
b.inputs["Roughness"].default_value = 0.85
try:
    b.inputs["Sheen Weight"].default_value = 0.6
    b.inputs["Sheen Tint"].default_value = (0.5, 0.7, 0.4, 1)
except Exception: pass
nz2 = nt.nodes.new("ShaderNodeTexNoise"); nz2.inputs["Scale"].default_value = 60; nz2.inputs["Detail"].default_value = 6
nt.links.new(tc.outputs["Object"], nz2.inputs["Vector"])
bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.6
nt.links.new(nz2.outputs["Fac"], bump.inputs["Height"])
nt.links.new(bump.outputs[0], b.inputs["Normal"])
ground = mesh_obj("Ground", verts, faces, moss)

# ---------------- water ----------------
water = bpy.data.materials.new("Water")
water.use_nodes = True
nt = water.node_tree
b = nt.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = (0.004, 0.007, 0.007, 1)
b.inputs["Roughness"].default_value = 0.015
b.inputs["IOR"].default_value = 1.33
tc = nt.nodes.new("ShaderNodeTexCoord")
waves = []
for k, (cx, cy, sc, amp) in enumerate([(-1.6, 0.4, 5.0, 1.0), (2.3, 2.6, 4.0, 0.8), (0.4, -1.5, 6.0, 0.6)]):
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Location"].default_value = (-cx, -cy, 0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.wave_type = "RINGS"
    wv.inputs["Scale"].default_value = sc
    wv.inputs["Distortion"].default_value = 0.0
    wv.inputs["Detail"].default_value = 0.0
    nt.links.new(mp.outputs[0], wv.inputs["Vector"])
    grad = nt.nodes.new("ShaderNodeVectorMath"); grad.operation = "LENGTH"
    nt.links.new(mp.outputs[0], grad.inputs[0])
    fall = nt.nodes.new("ShaderNodeMath"); fall.operation = "DIVIDE"
    fall.inputs[0].default_value = amp
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "ADD"; pw.inputs[1].default_value = 0.6
    nt.links.new(grad.outputs["Value"], pw.inputs[0])
    nt.links.new(pw.outputs[0], fall.inputs[1])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    nt.links.new(wv.outputs["Fac"], mul.inputs[0]); nt.links.new(fall.outputs[0], mul.inputs[1])
    add_driver(wv.inputs["Phase Offset"], "default_value", "-%s*%d" % (W, 3 + k))
    waves.append(mul)
s1 = nt.nodes.new("ShaderNodeMath"); s1.operation = "ADD"
nt.links.new(waves[0].outputs[0], s1.inputs[0]); nt.links.new(waves[1].outputs[0], s1.inputs[1])
s2 = nt.nodes.new("ShaderNodeMath"); s2.operation = "ADD"
nt.links.new(s1.outputs[0], s2.inputs[0]); nt.links.new(waves[2].outputs[0], s2.inputs[1])
bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.06
nt.links.new(s2.outputs[0], bump.inputs["Height"])
nt.links.new(bump.outputs[0], b.inputs["Normal"])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 1.5, 0.0))
wobj = bpy.context.active_object
wobj.scale = (14, 12, 1)
wobj.data.materials.append(water)

# ---------------- sign ----------------
if MODE == "portrait":
    SW, SH, SR, SZ, SY = 1.9, 2.5, 0.36, 1.75, 2.6
else:
    SW, SH, SR, SZ, SY = 2.9, 1.62, 0.36, 1.45, 2.6

def rrect(w, h, r, seg=14):
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for cx, cy, a0 in corners:
        for s in range(seg + 1):
            a = math.radians(a0 + 90 * s / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def tube(name, pts, depth, mat, y_off=0.0):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, (x, z) in zip(sp.points, pts):
        p.co = (x, y_off, z, 1)
    sp.use_cyclic_u = True
    cu.bevel_depth = depth
    cu.bevel_resolution = 6
    o = bpy.data.objects.new(name, cu)
    scn.collection.objects.link(o)
    o.data.materials.append(mat)
    return o

sign = bpy.data.objects.new("Sign", None)
scn.collection.objects.link(sign)
sign.location = (0, SY, SZ)
add_driver(sign, "location", "%f + 0.035*sin(%s)" % (SZ, W), 2)
add_driver(sign, "rotation_euler", "0.012*sin(%s+1.2)" % W, 1)

neon_mat, neon_em = emission("Neon", (1.0, 0.62, 0.30), 7.0)
add_driver(neon_em.inputs["Strength"], "default_value", "7 + 1.2*sin(%s*2)" % W)
halo_mat = bpy.data.materials.new("NeonGlass")
halo_mat.use_nodes = True
hb = halo_mat.node_tree.nodes["Principled BSDF"]
hb.inputs["Base Color"].default_value = (*IVORY, 1)
hb.inputs["Roughness"].default_value = 0.08
hb.inputs["Alpha"].default_value = 0.22
try:
    hb.inputs["Emission Color"].default_value = (*IVORY, 1)
    hb.inputs["Emission Strength"].default_value = 1.2
except Exception: pass
safe(halo_mat, "surface_render_method", "BLENDED")

pts = rrect(SW, SH, SR)
core = tube("NeonCore", pts, 0.022, neon_mat); core.parent = sign
glass = tube("NeonTube", pts, 0.05, halo_mat); glass.parent = sign
pts2 = rrect(SW - 0.22, SH - 0.22, SR - 0.11)
core2 = tube("NeonInner", pts2, 0.010, neon_mat); core2.parent = sign

panel_mat = principled("Smoke", (0.02, 0.025, 0.025), 0.06, Alpha=0.55)
safe(panel_mat, "surface_render_method", "BLENDED")
me = bpy.data.meshes.new("Panel")
bm = bmesh.new()
vs = [bm.verts.new((x, 0.06, z)) for x, z in rrect(SW - 0.08, SH - 0.08, SR - 0.04)]
bm.faces.new(vs)
bm.to_mesh(me); bm.free()
panel = bpy.data.objects.new("Panel", me); scn.collection.objects.link(panel)
me.materials.append(panel_mat)
panel.parent = sign
brass = principled("Brass", (0.75, 0.55, 0.30), 0.28, 1.0)
for sx in (-1, 1):
    for sz in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.12, vertices=24,
            location=(sx * (SW / 2 - SR * 0.55), 0.09, sz * (SH / 2 - SR * 0.55)), rotation=(math.pi / 2, 0, 0))
        st = bpy.context.active_object; st.data.materials.append(brass); st.parent = sign
        bpy.ops.object.shade_smooth()

ld = bpy.data.lights.new("SignLight", "AREA")
ld.shape = "RECTANGLE"; ld.size = SW; ld.size_y = SH
ld.color = IVORY; ld.energy = 320
add_driver(ld, "energy", "320 + 50*sin(%s*2)" % W)
lo = bpy.data.objects.new("SignLight", ld); scn.collection.objects.link(lo)
lo.parent = sign; lo.rotation_euler = (-math.pi / 2, 0, 0); lo.location = (0, -0.15, 0)
ld.specular_factor = 0.0
lb = bpy.data.lights.new("SignBack", "AREA"); lb.shape = "RECTANGLE"; lb.size = SW; lb.size_y = SH
lb.color = IVORY; lb.energy = 60
lbo = bpy.data.objects.new("SignBack", lb); scn.collection.objects.link(lbo)
lbo.parent = sign; lbo.rotation_euler = (math.pi / 2, 0, 0); lbo.location = (0, 0.2, 0)
lb.specular_factor = 0.0

sun = bpy.data.lights.new("Moon", "SUN"); sun.energy = 0.9; sun.color = MOON; sun.angle = 0.05
so = bpy.data.objects.new("Moon", sun); scn.collection.objects.link(so)
so.rotation_euler = (math.radians(70), 0, math.radians(200))
sp = bpy.data.lights.new("Shaft", "SPOT"); sp.energy = 2600; sp.color = MOON; sp.spot_size = math.radians(16); sp.spot_blend = 0.6
spo = bpy.data.objects.new("Shaft", sp); scn.collection.objects.link(spo)
spo.location = (-3.5, 12, 10); look_at(spo, (0.8, 4.5, 0))

# ---------------- plants ----------------
fern_mat = principled("Fern", (0.03, 0.09, 0.025), 0.45)
fern_mat.use_backface_culling = False
nt = fern_mat.node_tree
pb = nt.nodes["Principled BSDF"]
tr = nt.nodes.new("ShaderNodeBsdfTranslucent"); tr.inputs["Color"].default_value = (0.10, 0.25, 0.04, 1)
mx = nt.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = 0.3
out = nt.nodes["Material Output"]
nt.links.new(pb.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])

def fern_mesh(length=1.0, pinnae=22, seed=0):
    rnd = random.Random(seed)
    bm = bmesh.new()
    arch = rnd.uniform(0.9, 1.4)
    def stem(t):
        return Vector((0, t * length, math.sin(t * math.pi * 0.85) * length * 0.45 * arch - t * t * 0.15))
    for k in range(pinnae):
        t = 0.15 + 0.85 * k / pinnae
        p = stem(t)
        tang = (stem(min(1, t + 0.01)) - stem(max(0, t - 0.01))).normalized()
        side = Vector((1, 0, 0))
        size = length * 0.28 * math.sin(math.pi * (0.25 + 0.75 * (1 - t))) * (1 - t * 0.55)
        for sgn in (-1, 1):
            prev = None
            segs = 5
            for s in range(segs + 1):
                u = s / segs
                c = p + side * sgn * size * u + tang * size * 0.25 * u + Vector((0, 0, -size * 0.35 * u * u))
                wdt = size * 0.16 * math.sin(math.pi * (0.15 + 0.85 * u)) * (1 - u * 0.7) + 0.002
                a = bm.verts.new(c + tang * wdt)
                bb = bm.verts.new(c - tang * wdt)
                if prev:
                    bm.faces.new((prev[0], prev[1], bb, a))
                prev = (a, bb)
    prev = None
    for s in range(21):
        t = s / 20
        p = stem(t)
        a = bm.verts.new(p + Vector((0.006, 0, 0))); bb = bm.verts.new(p - Vector((0.006, 0, 0)))
        if prev: bm.faces.new((prev[0], prev[1], bb, a))
        prev = (a, bb)
    me = bpy.data.meshes.new("frond%d" % seed)
    bm.to_mesh(me); bm.free()
    for pl in me.polygons: pl.use_smooth = True
    me.materials.append(fern_mat)
    return me

fronds = [fern_mesh(1.0, 20 + i % 5, i) for i in range(6)]

def place_clump(x, y, scale, n=7):
    z = height(x, y)
    e = bpy.data.objects.new("Clump", None); scn.collection.objects.link(e)
    e.location = (x, y, z)
    ph = random.uniform(0, TAU)
    add_driver(e, "rotation_euler", "%f*sin(%s+%f)" % (random.uniform(0.015, 0.03), W, ph), 0)
    add_driver(e, "rotation_euler", "%f*sin(%s*2+%f)" % (random.uniform(0.01, 0.02), W, ph * 1.7), 1)
    for k in range(n):
        o = bpy.data.objects.new("Frond", random.choice(fronds)); scn.collection.objects.link(o)
        o.parent = e
        o.rotation_euler = (random.uniform(-0.25, 0.1), 0, k / n * TAU + random.uniform(-0.3, 0.3))
        s = scale * random.uniform(0.7, 1.15)
        o.scale = (s, s, s)

petal = principled("Petal", (0.10, 0.18, 0.75), 0.4, **{"Subsurface Weight": 0.3})
try:
    petal.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (0.15, 0.25, 0.9, 1)
    petal.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.35
except Exception: pass
petal.use_backface_culling = False
centre = principled("Pistil", (0.95, 0.80, 0.45), 0.5)
stemm = principled("Stem", (0.04, 0.10, 0.03), 0.6)

def flower_mesh():
    bm = bmesh.new()
    me = bpy.data.meshes.new("flower")
    for k in range(5):
        a = k / 5 * TAU
        d = Vector((math.cos(a), math.sin(a), 0))
        dn = Vector((-d.y, d.x, 0))
        prev = None
        for s in range(5):
            u = s / 4
            c = d * 0.045 * u + Vector((0, 0, 0.012 * u * u))
            wdt = 0.022 * math.sin(math.pi * (0.1 + 0.8 * u)) + 0.002
            va = bm.verts.new(c + dn * wdt); vb = bm.verts.new(c - dn * wdt)
            if prev: bm.faces.new((prev[0], prev[1], vb, va))
            prev = (va, vb)
    bm.to_mesh(me); bm.free()
    for pl in me.polygons: pl.use_smooth = True
    me.materials.append(petal)
    return me

fl_mesh = flower_mesh()
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.011, segments=12, ring_count=8)
pist = bpy.context.active_object; pist.data.materials.append(centre); pist_mesh = pist.data
bpy.data.objects.remove(pist)

def place_flower(x, y, hgt):
    z = height(x, y)
    if z < 0.0:
        return
    e = bpy.data.objects.new("FlowerRoot", None); scn.collection.objects.link(e)
    e.location = (x, y, z)
    ph = random.uniform(0, TAU)
    add_driver(e, "rotation_euler", "%f*sin(%s+%f)" % (random.uniform(0.04, 0.07), W, ph), 0)
    add_driver(e, "rotation_euler", "%f*sin(%s+%f)" % (random.uniform(0.03, 0.06), W, ph + 1.1), 1)
    lean = Vector((random.uniform(-0.12, 0.12), random.uniform(-0.12, 0.12), hgt))
    cu = bpy.data.curves.new("stem", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.004
    spn = cu.splines.new("BEZIER"); spn.bezier_points.add(1)
    p0, p1 = spn.bezier_points
    p0.co = (0, 0, 0); p0.handle_right = (0, 0, hgt * 0.5); p0.handle_left = (0, 0, -0.1)
    p1.co = lean; p1.handle_left = lean - Vector((0, 0, hgt * 0.3)); p1.handle_right = lean + Vector((0, 0, 0.05))
    so_ = bpy.data.objects.new("Stem", cu); scn.collection.objects.link(so_); so_.parent = e
    cu.materials.append(stemm)
    head = bpy.data.objects.new("Flower", fl_mesh); scn.collection.objects.link(head); head.parent = e
    head.location = lean
    head.rotation_euler = (random.uniform(0.2, 0.7), random.uniform(-0.4, 0.4), random.uniform(0, TAU))
    sc = random.uniform(0.8, 1.3); head.scale = (sc, sc, sc)
    pc = bpy.data.objects.new("Pistil", pist_mesh); scn.collection.objects.link(pc); pc.parent = head

stone = principled("Stone", (0.05, 0.05, 0.045), 0.35)
nt = stone.node_tree; sb = nt.nodes["Principled BSDF"]
geo = nt.nodes.new("ShaderNodeNewGeometry")
sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Normal"], sep.inputs[0])
mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 0.55; mr.inputs[2].default_value = 0.85
nt.links.new(sep.outputs[2], mr.inputs[0])
mixc = nt.nodes.new("ShaderNodeMix"); mixc.data_type = "RGBA"
mixc.inputs[6].default_value = (0.05, 0.05, 0.045, 1); mixc.inputs[7].default_value = (0.04, 0.08, 0.02, 1)
nt.links.new(mr.outputs[0], mixc.inputs[0]); nt.links.new(mixc.outputs[2], sb.inputs["Base Color"])

def place_stone(x, y, r):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=r, location=(x, y, height(x, y) - r * 0.35))
    o = bpy.context.active_object
    sd = random.uniform(0, 100)
    for v in o.data.vertices:
        n = noise.fractal(v.co * (2.2 / r) + Vector((sd, 0, 0)), 0.6, 2.0, 4)
        v.co *= 1 + 0.22 * n
        v.co.z *= 0.6
    o.data.materials.append(stone)
    bpy.ops.object.shade_smooth()

for k in range(80):
    a = random.uniform(0, TAU)
    d = random.uniform(1.02, 1.5)
    x = PCX + RX * d * math.cos(a); y = PCY + RY * d * math.sin(a)
    if y < -4.5 or abs(x) > 9:
        continue
    if y > 3.0 and abs(x) < 2.2:
        continue
    if y < -1.5 and abs(x) < 1.6:
        continue
    place_clump(x, y, random.uniform(0.55, 1.1) * (1.3 if y < 0 else 1.0), n=random.randint(5, 8))
for k in range(28):
    a = random.uniform(0, TAU); d = random.uniform(0.97, 1.08)
    place_stone(PCX + RX * d * math.cos(a), PCY + RY * d * math.sin(a), random.uniform(0.12, 0.35))
for k in range(170):
    a = random.uniform(0, TAU); d = random.uniform(1.0, 1.35)
    x = PCX + RX * d * math.cos(a); y = PCY + RY * d * math.sin(a)
    if y < -4.3: continue
    if y < -2.0 and abs(x) < 0.9: continue
    for c in range(random.randint(1, 3)):
        place_flower(x + random.uniform(-0.15, 0.15), y + random.uniform(-0.15, 0.15), random.uniform(0.18, 0.45))

bark = principled("Bark", (0.012, 0.011, 0.010), 0.75)
nt = bark.node_tree; bb_ = nt.nodes["Principled BSDF"]
tcb = nt.nodes.new("ShaderNodeTexCoord")
mpb = nt.nodes.new("ShaderNodeMapping"); mpb.inputs["Scale"].default_value = (6, 6, 0.6)
nt.links.new(tcb.outputs["Object"], mpb.inputs["Vector"])
nzb = nt.nodes.new("ShaderNodeTexNoise"); nzb.inputs["Scale"].default_value = 4; nzb.inputs["Detail"].default_value = 8
nt.links.new(mpb.outputs[0], nzb.inputs["Vector"])
bpb = nt.nodes.new("ShaderNodeBump"); bpb.inputs["Strength"].default_value = 0.9
nt.links.new(nzb.outputs["Fac"], bpb.inputs["Height"]); nt.links.new(bpb.outputs[0], bb_.inputs["Normal"])
for k in range(18):
    x = random.uniform(-11, 11); y = random.uniform(7.0, 13)
    if abs(x) < 1.2 and y < 9: x += 2.5
    r = random.uniform(0.16, 0.45)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r, depth=16, location=(x, y, height(x, y) + 7.5))
    t = bpy.context.active_object
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.subdivide(number_cuts=30); bpy.ops.object.mode_set(mode="OBJECT")
    sd = random.uniform(0, 50)
    for v in t.data.vertices:
        zz = v.co.z + 8
        flare = 1 + 1.4 * math.exp(-zz * 2.2)
        ridge = 1 + 0.06 * noise.noise(Vector((v.co.x * 9 / r, v.co.y * 9 / r, v.co.z * 0.4 + sd)))
        v.co.x *= flare * ridge; v.co.y *= flare * ridge
    t.rotation_euler = (random.uniform(-0.04, 0.04), random.uniform(-0.04, 0.04), 0)
    t.data.materials.append(bark); bpy.ops.object.shade_smooth()

# low mist hugging the water (volume box, drifting on a closed loop)
mist = bpy.data.materials.new("Mist")
mist.use_nodes = True
nt = mist.node_tree; nt.nodes.clear()
vo = nt.nodes.new("ShaderNodeVolumePrincipled"); vo.inputs["Color"].default_value = (0.75, 0.82, 0.85, 1)
vo.inputs["Anisotropy"].default_value = 0.3
tcm = nt.nodes.new("ShaderNodeTexCoord")
mpm = nt.nodes.new("ShaderNodeMapping")
add_driver(mpm.inputs["Location"], "default_value", "0.35*sin(%s)" % W, 0)
add_driver(mpm.inputs["Location"], "default_value", "0.35*cos(%s)" % W, 1)
nt.links.new(tcm.outputs["Object"], mpm.inputs["Vector"])
nzm = nt.nodes.new("ShaderNodeTexNoise"); nzm.inputs["Scale"].default_value = 1.6; nzm.inputs["Detail"].default_value = 3
nt.links.new(mpm.outputs[0], nzm.inputs["Vector"])
# fade with height inside the box (object z -1..1)
sepm = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tcm.outputs["Object"], sepm.inputs[0])
hf = nt.nodes.new("ShaderNodeMapRange"); hf.inputs[1].default_value = -1; hf.inputs[2].default_value = 1
hf.inputs[3].default_value = 1; hf.inputs[4].default_value = 0
nt.links.new(sepm.outputs[2], hf.inputs[0])
cr = nt.nodes.new("ShaderNodeMapRange"); cr.inputs[1].default_value = 0.45; cr.inputs[2].default_value = 0.75
cr.inputs[3].default_value = 0; cr.inputs[4].default_value = 0.35
nt.links.new(nzm.outputs["Fac"], cr.inputs[0])
mm = nt.nodes.new("ShaderNodeMath"); mm.operation = "MULTIPLY"
nt.links.new(cr.outputs[0], mm.inputs[0]); nt.links.new(hf.outputs[0], mm.inputs[1])
nt.links.new(mm.outputs[0], vo.inputs["Density"])
om = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(vo.outputs[0], om.inputs["Volume"])
bpy.ops.mesh.primitive_cube_add(size=2, location=(0, 2.5, 0.25))
mb = bpy.context.active_object; mb.scale = (7, 5, 0.3); mb.data.materials.append(mist); mb.name = "Mist"

# cool rim lights behind the banks to separate fern silhouettes
for x, y in ((-3.6, 5.4), (3.8, 5.2), (0, 6.2)):
    rl_ = bpy.data.lights.new("Rim", "AREA"); rl_.size = 2.0; rl_.energy = 140; rl_.color = (0.55, 0.75, 0.80)
    rl_.specular_factor = 0.0; rl_.volume_factor = 0.15
    ro = bpy.data.objects.new("Rim", rl_); scn.collection.objects.link(ro)
    ro.location = (x, y, 0.9); look_at(ro, (x * 0.6, 0.0, 0.2))

# ---------------- dust motes ----------------
mote_mat, mote_em = emission("Mote", (1.0, 0.78, 0.5), 3.0)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.0045)
mote_mesh = bpy.context.active_object.data; mote_mesh.materials.append(mote_mat)
bpy.data.objects.remove(bpy.context.active_object)
for k in range(80):
    bx = random.gauss(0, 2.6); by = random.uniform(-0.5, 5.0); bz = abs(random.gauss(0, 1.1)) + 0.1
    if abs(bx) < SW * 0.45 and abs(bz - SZ) < SH * 0.42 and random.random() < 0.8:
        bx += math.copysign(SW * 0.55, bx)
    o = bpy.data.objects.new("Mote", mote_mesh); scn.collection.objects.link(o)
    s = random.uniform(0.5, 1.6); o.scale = (s, s, s)
    ph = random.uniform(0, TAU); n1 = random.choice([1, 1, 2]); a1 = random.uniform(0.08, 0.3)
    add_driver(o, "location", "%f + %f*sin(%s*%d+%f)" % (bx, a1, W, n1, ph), 0)
    add_driver(o, "location", "%f + %f*cos(%s*%d+%f)" % (by, a1 * 0.6, W, n1, ph * 1.3), 1)
    add_driver(o, "location", "%f + %f*sin(%s*%d+%f)" % (bz, a1 * 0.8, W, n1, ph * 0.7), 2)

# ---------------- camera: slow periodic arc around the sign ----------------
if MODE == "portrait":
    base, tgt, lens = Vector((0.0, -3.4, 0.6)), Vector((0, SY, SZ - 0.2)), 26
    resolution(1080, 1920)
else:
    base, tgt, lens = Vector((0.0, -3.6, 0.55)), Vector((0, SY, SZ - 0.25)), 28
    resolution(1920, 1080)
cam = camera(tuple(base), tuple(tgt), lens=lens)
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 2.2
tg = bpy.data.objects.new("CamTarget", None); scn.collection.objects.link(tg); tg.location = tgt
cam.data.dof.focus_object = sign
con = cam.constraints.new("TRACK_TO"); con.target = tg; con.track_axis = "TRACK_NEGATIVE_Z"; con.up_axis = "UP_Y"
add_driver(cam, "location", "%f + 0.55*sin(%s)" % (base.x, W), 0)
add_driver(cam, "location", "%f + 0.25*cos(%s)" % (base.y, W), 1)
add_driver(cam, "location", "%f + 0.08*sin(%s*2)" % (base.z, W), 2)

world((0.002, 0.004, 0.006), 1.0, vol_density=0.0045, vol_color=(0.6, 0.7, 0.75), anis=0.45)
eevee(64)
bloom(threshold=0.9, strength=0.55, size=0.7)
color_management("AgX - Medium High Contrast", 0.0)
os.makedirs(OUT, exist_ok=True)
output_png(os.path.join(OUT, "f_"))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "scene.blend"))
if STILL:
    scn.frame_set(int(A[3]) if len(A) > 3 else 0)
    scn.render.filepath = os.path.join(OUT, "still.png")
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
