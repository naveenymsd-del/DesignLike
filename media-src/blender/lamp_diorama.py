"""Lamp diorama: a giant tennis ball, cut open, used as a street lamp over a miniature clay court.
Usage: blender -b -y -P lamp_diorama.py -- <outdir> [still <frame>]
Loop: 192 frames @24fps; rally has 6 crossings so it closes on itself."""
import bpy, bmesh, math, random, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from dl_common import *
from mathutils import Vector, noise, Matrix

A = args()
OUT = A[0] if A else "//lamp/"
STILL = len(A) > 1 and A[1] == "still"
T = 192
W = "frame*%.6f" % (TAU / T)
reset()
random.seed(3)
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

NAVY = (0.010, 0.017, 0.040)
WARM = (1.0, 0.72, 0.42)

def rounded_box(name, size, bevel, mat, loc=(0, 0, 0), segs=6):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    m = o.modifiers.new("Bevel", "BEVEL"); m.width = bevel; m.segments = segs; m.limit_method = "ANGLE"
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    try:
        bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
    except Exception: pass
    return o

# ---------- backdrop sweep ----------
navy = principled("Backdrop", NAVY, 0.75)
verts, faces = [], []
NS = 40
for j in range(NS + 1):
    t = j / NS
    # floor (y from -8 to 3) then curve up to wall
    if t < 0.6:
        y = -8 + 11 * (t / 0.6); z = 0
    else:
        a = (t - 0.6) / 0.4 * (math.pi / 2)
        y = 3 + 2.5 * math.sin(a); z = 2.5 * (1 - math.cos(a))
        if t == 1: z = 2.5
    for xx in (-12, 12):
        verts.append((xx, y, z))
verts += [(-12, 5.5, 12), (12, 5.5, 12)]
for j in range(NS):
    a = j * 2
    faces.append((a, a + 1, a + 3, a + 2))
faces.append((NS * 2, NS * 2 + 1, NS * 2 + 3, NS * 2 + 2))
bd = mesh_obj("Backdrop", verts, faces, navy)

# ---------- diorama plinth + court ----------
stone = principled("Plinth", (0.035, 0.035, 0.04), 0.55)
nt = stone.node_tree; sb = nt.nodes["Principled BSDF"]
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 40; nz.inputs["Detail"].default_value = 8
bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.15
nt.links.new(nz.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], sb.inputs["Normal"])
PL_Z = 0.28
plinth = rounded_box("Plinth", (3.6, 2.1, PL_Z), 0.04, stone, (0, 0, PL_Z / 2))
surround = principled("Surround", (0.04, 0.12, 0.09), 0.85)
rounded_box("Surround", (3.3, 1.8, 0.02), 0.008, surround, (0, 0, PL_Z + 0.01))
clay = principled("Clay", (0.36, 0.10, 0.04), 0.9)
nt = clay.node_tree; cb = nt.nodes["Principled BSDF"]
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 18; nz.inputs["Detail"].default_value = 6
rp = nt.nodes.new("ShaderNodeValToRGB")
rp.color_ramp.elements[0].color = (0.24, 0.065, 0.028, 1); rp.color_ramp.elements[1].color = (0.40, 0.12, 0.05, 1)
nt.links.new(nz.outputs["Fac"], rp.inputs[0]); nt.links.new(rp.outputs[0], cb.inputs["Base Color"])
CZ = PL_Z + 0.022
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, CZ))
court = bpy.context.active_object; court.scale = (2.9, 1.42, 1); court.data.materials.append(clay)
chalk = principled("Chalk", (0.85, 0.84, 0.80), 0.8)
L, Wd, Ws = 2.38, 1.10, 0.82  # length (x), doubles width, singles width
lw = 0.012
def line(x0, y0, x1, y1):
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    sx = max(abs(x1 - x0), lw); sy = max(abs(y1 - y0), lw)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cx, cy, CZ + 0.0015))
    o = bpy.context.active_object; o.scale = (sx, sy, 0.002); o.data.materials.append(chalk)
for s in (-1, 1):
    line(-L / 2, s * Wd / 2, L / 2, s * Wd / 2)
    line(-L / 2, s * Ws / 2, L / 2, s * Ws / 2)
    line(s * L / 2, -Wd / 2, s * L / 2, Wd / 2)
    line(s * 0.64, -Ws / 2, s * 0.64, Ws / 2)
line(-0.64, 0, 0.64, 0)
# net
metal = principled("DarkMetal", (0.05, 0.05, 0.055), 0.35, 1.0)
for s in (-1, 1):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.008, depth=0.11, vertices=16, location=(0, s * (Wd / 2 + 0.06), CZ + 0.055))
    bpy.context.active_object.data.materials.append(metal)
netm = bpy.data.materials.new("Net"); netm.use_nodes = True
nt = netm.node_tree; nb = nt.nodes["Principled BSDF"]; nb.inputs["Base Color"].default_value = (0.02, 0.02, 0.02, 1)
tcn = nt.nodes.new("ShaderNodeTexCoord")
br = nt.nodes.new("ShaderNodeTexBrick"); br.inputs["Scale"].default_value = 60; br.inputs["Mortar Size"].default_value = 0.12
br.offset = 0.0
nt.links.new(tcn.outputs["UV"], br.inputs["Vector"])
tr = nt.nodes.new("ShaderNodeBsdfTransparent")
mx = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(br.outputs["Fac"], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(nb.outputs[0], mx.inputs[2])
nt.links.new(mx.outputs[0], nt.nodes["Material Output"].inputs[0])
safe(netm, "surface_render_method", "DITHERED")
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, CZ + 0.048), rotation=(math.pi / 2, 0, math.pi / 2))
net = bpy.context.active_object; net.scale = (Wd + 0.12, 0.09, 1); net.data.materials.append(netm)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, CZ + 0.094))
tape = bpy.context.active_object; tape.scale = (0.004, Wd + 0.12, 0.008); tape.data.materials.append(chalk)

# umpire chair + benches for scale
wood = principled("Wood", (0.22, 0.12, 0.06), 0.5)
rounded_box("UmpSeat", (0.06, 0.06, 0.012), 0.003, wood, (0, -Wd / 2 - 0.16, CZ + 0.16))
for dx in (-0.025, 0.025):
    for dy in (-0.025, 0.025):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.003, depth=0.16, vertices=8, location=(dx, -Wd / 2 - 0.16 + dy, CZ + 0.08))
        bpy.context.active_object.data.materials.append(metal)
for s in (-1, 1):
    rounded_box("Bench", (0.22, 0.04, 0.012), 0.003, wood, (s * 0.35, -Wd / 2 - 0.2, CZ + 0.035))
    for dx in (-0.09, 0.09):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(s * 0.35 + dx, -Wd / 2 - 0.2, CZ + 0.017))
        o = bpy.context.active_object; o.scale = (0.006, 0.035, 0.034); o.data.materials.append(metal)

# ---------- the lamp: pole + gooseneck + cut tennis ball ----------
pole_mat = principled("Pole", (0.025, 0.028, 0.03), 0.3, 1.0)
PX, PY = 1.75, 0.55
cu = bpy.data.curves.new("PoleCurve", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.035; cu.bevel_resolution = 8
sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
pts = sp.bezier_points
SHADE = Vector((0.15, 0.05, 2.55))
pts[0].co = (PX, PY, PL_Z); pts[0].handle_left = (PX, PY, PL_Z - 0.2); pts[0].handle_right = (PX, PY, 1.4)
pts[1].co = (PX - 0.05, PY - 0.05, 2.75); pts[1].handle_left = (PX, PY, 2.2); pts[1].handle_right = (PX - 0.2, PY - 0.08, 3.25)
pts[2].co = SHADE + Vector((0.0, 0, 0.62)); pts[2].handle_left = SHADE + Vector((0.65, 0.12, 0.95)); pts[2].handle_right = SHADE + Vector((-0.1, 0, 0.6))
pole = bpy.data.objects.new("Pole", cu); scn.collection.objects.link(pole); cu.materials.append(pole_mat)
rounded_box("PoleFoot", (0.16, 0.16, 0.05), 0.01, pole_mat, (PX, PY, PL_Z + 0.025))

R = 0.62
felt = principled("Felt", (0.80, 0.92, 0.10), 1.0, **{"Sheen Weight": 1.0, "Sheen Roughness": 0.4})
nt = felt.node_tree; fb = nt.nodes["Principled BSDF"]
try: fb.inputs["Sheen Tint"].default_value = (0.95, 1.0, 0.6, 1)
except Exception: pass
nzf = nt.nodes.new("ShaderNodeTexNoise"); nzf.inputs["Scale"].default_value = 90; nzf.inputs["Detail"].default_value = 10
bpf = nt.nodes.new("ShaderNodeBump"); bpf.inputs["Strength"].default_value = 0.8
nt.links.new(nzf.outputs["Fac"], bpf.inputs["Height"]); nt.links.new(bpf.outputs[0], fb.inputs["Normal"])
rubber = principled("Rubber", (0.30, 0.29, 0.27), 0.55)
inner = principled("InnerGlow", (0.85, 0.80, 0.70), 0.7)

bpy.ops.mesh.primitive_uv_sphere_add(radius=R, segments=96, ring_count=48, location=(0, 0, 0))
ball = bpy.context.active_object; ball.name = "BallShade"
bm = bmesh.new(); bm.from_mesh(ball.data)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.08 * R], context="VERTS")
bm.to_mesh(ball.data); bm.free()
ball.data.materials.append(felt); ball.data.materials.append(rubber)
sol = ball.modifiers.new("Shell", "SOLIDIFY"); sol.thickness = 0.045; sol.offset = -1; sol.material_offset = 1; sol.material_offset_rim = 1
sol.use_even_offset = True
bpy.ops.object.shade_smooth()
ball.location = SHADE
ball.rotation_euler = (math.radians(-8), math.radians(14), 0)
# seam
a_, b_ = 0.75, 0.25
c_ = 2 * math.sqrt(a_ * b_)
seg, segs = [], []
for k in range(721):
    t = k / 720 * TAU
    p = Vector((a_ * math.cos(t) + b_ * math.cos(3 * t), a_ * math.sin(t) - b_ * math.sin(3 * t), c_ * math.sin(2 * t)))
    p.normalize(); p *= R * 1.004
    if p.z > -0.06 * R:
        seg.append(p)
    elif seg:
        segs.append(seg); seg = []
if seg: segs.append(seg)
seam_mat = principled("Seam", (0.92, 0.92, 0.88), 0.6)
scu = bpy.data.curves.new("Seam", "CURVE"); scu.dimensions = "3D"; scu.bevel_depth = 0.011; scu.bevel_resolution = 4
for sgm in segs:
    s_ = scu.splines.new("POLY"); s_.points.add(len(sgm) - 1)
    for pp, v in zip(s_.points, sgm): pp.co = (*v, 1)
seam = bpy.data.objects.new("Seam", scu); scn.collection.objects.link(seam); scu.materials.append(seam_mat)
seam.parent = ball
# socket + bulb inside
bpy.ops.mesh.primitive_cylinder_add(radius=0.06, depth=0.16, vertices=32, location=(0, 0, R * 0.7))
sock = bpy.context.active_object; sock.data.materials.append(pole_mat); sock.parent = ball
bulb_mat, bulb_em = emission("Bulb", (1.0, 0.78, 0.5), 40.0)
add_driver(bulb_em.inputs["Strength"], "default_value", "40 + 3*sin(%s*3)" % W)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, segments=48, ring_count=24, location=(0, 0, R * 0.45))
bulb = bpy.context.active_object; bulb.data.materials.append(bulb_mat); bulb.parent = ball
bulb.visible_shadow = False
sock.visible_shadow = False
bpy.ops.object.shade_smooth()
# the beam
spot = bpy.data.lights.new("Beam", "SPOT"); spot.energy = 750; spot.color = WARM
spot.spot_size = math.radians(72); spot.spot_blend = 0.3; spot.shadow_soft_size = 0.12
add_driver(spot, "energy", "750 + 45*sin(%s*3)" % W)
so = bpy.data.objects.new("Beam", spot); scn.collection.objects.link(so)
so.location = SHADE + Vector((0, 0, R * 0.18)); look_at(so, (0.0, -0.05, CZ))
# soft warm glow inside shell
pl = bpy.data.lights.new("ShellGlow", "POINT"); pl.energy = 25; pl.color = WARM; pl.shadow_soft_size = 0.1
pl.volume_factor = 0.0
plo = bpy.data.objects.new("ShellGlow", pl); scn.collection.objects.link(plo); plo.location = SHADE + Vector((0, 0, R * 0.2))
# cool navy fill + rim
fill = bpy.data.lights.new("Fill", "AREA"); fill.size = 6; fill.energy = 90; fill.color = (0.45, 0.55, 0.85); fill.volume_factor = 0
fo = bpy.data.objects.new("Fill", fill); scn.collection.objects.link(fo); fo.location = (-4, -4, 4); look_at(fo, (0, 0, 0.5))
rim = bpy.data.lights.new("Rim", "AREA"); rim.size = 3; rim.energy = 160; rim.color = (0.55, 0.65, 1.0); rim.volume_factor = 0
ro = bpy.data.objects.new("Rim", rim); scn.collection.objects.link(ro); ro.location = (-2.5, 4, 2.5); look_at(ro, (0.5, 0, 1.2))

key = bpy.data.lights.new("BallKey", "AREA"); key.size = 1.2; key.energy = 70; key.color = (1.0, 0.95, 0.85); key.volume_factor = 0
ko = bpy.data.objects.new("BallKey", key); scn.collection.objects.link(ko); ko.location = SHADE + Vector((-1.6, -1.8, 1.4)); look_at(ko, SHADE)
# volume for the dusty cone (only around the lamp)
vm = bpy.data.materials.new("Haze"); vm.use_nodes = True
nt = vm.node_tree; nt.nodes.clear()
vp = nt.nodes.new("ShaderNodeVolumePrincipled"); vp.inputs["Density"].default_value = 0.09; vp.inputs["Anisotropy"].default_value = 0.25
nt.links.new(vp.outputs[0], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Volume"])
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 1.6))
hz = bpy.context.active_object; hz.scale = (5, 3.5, 3.2); hz.data.materials.append(vm); hz.name = "Haze"

# ---------- tiny low-poly players ----------
def lowpoly_mat(name, col):
    return principled(name, col, 0.6)
skin = lowpoly_mat("Skin", (0.55, 0.36, 0.25))
def player(name, shirt, shorts, facing):
    root = bpy.data.objects.new(name, None); scn.collection.objects.link(root)
    sm, shm = lowpoly_mat(name + "Shirt", shirt), lowpoly_mat(name + "Shorts", shorts)
    sh_ = lowpoly_mat("Shoe", (0.9, 0.9, 0.9))
    def part(prim, mat, loc, scale, rot=(0, 0, 0), parent=root, **kw):
        getattr(bpy.ops.mesh, prim)(location=loc, rotation=rot, **kw)
        o = bpy.context.active_object; o.scale = scale; o.data.materials.append(mat); o.parent = parent
        return o
    H = 0.19
    part("primitive_cylinder_add", shm, (0, 0, H * 0.47), (0.024, 0.016, 0.03), vertices=8)
    torso = part("primitive_cylinder_add", sm, (0, 0, H * 0.66), (0.026, 0.017, 0.042), vertices=8)
    part("primitive_ico_sphere_add", skin, (0, 0, H * 0.92), (0.018, 0.018, 0.02), subdivisions=1)
    for s in (-1, 1):
        part("primitive_cylinder_add", skin, (s * 0.011, 0, H * 0.22), (0.007, 0.007, 0.04), vertices=6)
        part("primitive_cube_add", sh_, (s * 0.011, 0.006, 0.004), (0.008, 0.014, 0.005))
    # left arm static, right arm on a pivot with the racket
    part("primitive_cylinder_add", skin, (-0.032, 0, H * 0.66), (0.006, 0.006, 0.035), rot=(0, 0.25, 0), vertices=6)
    piv = bpy.data.objects.new(name + "Shoulder", None); scn.collection.objects.link(piv); piv.parent = root
    piv.location = (0.03, 0, H * 0.8)
    part("primitive_cylinder_add", skin, (0, 0, -0.033), (0.006, 0.006, 0.033), parent=piv, vertices=6)
    rk = lowpoly_mat("Racket", (0.08, 0.08, 0.09))
    part("primitive_cylinder_add", rk, (0, 0, -0.08), (0.003, 0.003, 0.02), parent=piv, vertices=6)
    hd = part("primitive_torus_add", rk, (0, 0, -0.125), (1, 1, 1), rot=(0, math.pi / 2, 0), parent=piv,
              major_radius=0.022, minor_radius=0.0025, major_segments=16, minor_segments=4)
    hd.scale = (1.35, 1, 1)
    strings = lowpoly_mat("Strings", (0.85, 0.85, 0.7))
    part("primitive_cylinder_add", strings, (0, 0, -0.125), (0.0012, 0.021, 0.029), rot=(0, 0, 0), parent=piv, vertices=12)
    root.rotation_euler = (0, 0, facing)
    root.scale = (1.6, 1.6, 1.6)
    for o in [root] + list(root.children_recursive):
        if o.type == "MESH":
            for p in o.data.polygons: p.use_smooth = False
    return root, piv

pA, armA = player("PlayerA", (0.92, 0.90, 0.85), (0.08, 0.10, 0.20), -math.pi / 2)  # left baseline, faces +x
pB, armB = player("PlayerB", (0.95, 0.55, 0.30), (0.95, 0.93, 0.88), math.pi / 2)   # right baseline, faces -x

ballm, ballem = emission("TBall", (0.85, 1.0, 0.2), 1.5)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.016, segments=16, ring_count=8)
tb = bpy.context.active_object; tb.data.materials.append(ballm); tb.name = "RallyBall"
bpy.ops.object.shade_smooth()
# shadow blob is natural (spot casts it)

# rally schedule: 6 crossings, alternating A(-x) -> B(+x)
HITS = [0.18, -0.22, 0.30, 0.05, -0.28, 0.12, -0.10, 0.25, -0.30, 0.20, 0.0, -0.15]  # y positions per hit (6 by A side and B side interleaved)
NC = 6
XA, XB = -L / 2 - 0.08, L / 2 + 0.08
def hit_pos(i):
    i %= NC
    x = XA if i % 2 == 0 else XB
    return Vector((x, HITS[i] , CZ + 0.2))
def ball_at(t):  # t in [0,1)
    c = t * NC
    i = int(c) % NC; u = c - int(c)
    p0, p1 = hit_pos(i), hit_pos(i + 1)
    ub = 0.72
    land = p0.lerp(p1, ub); land.z = CZ + 0.016
    if u < ub:
        v = u / ub
        p = p0.lerp(land, v); p.z = p0.z + (land.z - p0.z) * v + 0.32 * 4 * v * (1 - v)
    else:
        v = (u - ub) / (1 - ub)
        p = land.lerp(p1, v); p.z = land.z + (p1.z - land.z) * v + 0.09 * 4 * v * (1 - v)
    return p
def player_y(t, side):
    # each player glides between the y of their own hits, arriving as the ball arrives
    idx = [i for i in range(NC) if i % 2 == side]
    times = [i / NC for i in idx]
    for k in range(len(idx)):
        t0 = times[k]; t1 = times[(k + 1) % len(idx)] + (1 if k + 1 == len(idx) else 0)
        tt = t if t >= t0 else t + 1
        if t0 <= tt < t1:
            u = (tt - t0) / (t1 - t0)
            # move quickly after the hit, settle before the next one (ease out with overshoot)
            e = min(1, u / 0.7); e = 1 - (1 - e) ** 3 + 0.06 * math.sin(math.pi * e) * (1 - e)
            return HITS[idx[k]] + (HITS[idx[(k + 1) % len(idx)]] - HITS[idx[k]]) * e
    return HITS[idx[0]]
def swing(t, side):
    best = 0
    for i in range(NC):
        if i % 2 != side: continue
        th = i / NC
        d = (t - th + 0.5) % 1 - 0.5
        best += math.exp(-((d + 0.012) / 0.025) ** 2)
    return best
for f in range(T + 1):
    t = (f % T) / T
    tb.location = ball_at(t); tb.keyframe_insert("location", frame=f)
    pA.location = (XA - 0.03, player_y(t, 0), CZ); pA.keyframe_insert("location", frame=f)
    pB.location = (XB + 0.03, player_y(t, 1), CZ); pB.keyframe_insert("location", frame=f)
    for arm, side in ((armA, 0), (armB, 1)):
        s_ = swing(t, side)
        arm.rotation_euler = (-1.6 * s_ + 0.35, 0.3, 0); arm.keyframe_insert("rotation_euler", frame=f)
for o in (tb, pA, pB, armA, armB):
    if o.animation_data and o.animation_data.action:
        try:
            for fc in o.animation_data.action.fcurves:
                for k in fc.keyframe_points: k.interpolation = "LINEAR"
        except Exception:
            pass

# spare balls on the surround
for k in range(5):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.011, segments=12, ring_count=8,
        location=(random.uniform(-1.5, 1.5), random.choice((-1, 1)) * random.uniform(0.62, 0.8), CZ + 0.011))
    bpy.context.active_object.data.materials.append(felt)

# ---------- dust motes in the beam ----------
mote_mat, _ = emission("Mote", (1.0, 0.85, 0.6), 1.6)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.0028)
mm = bpy.context.active_object.data; mm.materials.append(mote_mat); bpy.data.objects.remove(bpy.context.active_object)
apex = so.location.copy()
for k in range(120):
    h = random.uniform(0.15, 0.95)  # fraction down the cone
    rr = math.sqrt(random.random()) * math.tan(math.radians(28)) * (apex.z - CZ) * h
    a = random.uniform(0, TAU)
    base = apex.lerp(Vector((0, -0.05, CZ)), h) + Vector((rr * math.cos(a), rr * math.sin(a), 0))
    o = bpy.data.objects.new("Mote", mm); scn.collection.objects.link(o)
    sc = random.uniform(0.6, 1.8); o.scale = (sc, sc, sc)
    ph = random.uniform(0, TAU); amp = random.uniform(0.03, 0.12); n = random.choice((1, 1, 2))
    add_driver(o, "location", "%f+%f*sin(%s*%d+%f)" % (base.x, amp, W, n, ph), 0)
    add_driver(o, "location", "%f+%f*cos(%s*%d+%f)" % (base.y, amp, W, n, ph), 1)
    add_driver(o, "location", "%f+%f*sin(%s*%d+%f)" % (base.z, amp * 1.4, W, n, ph * 1.7), 2)

# ---------- camera: slow orbiting crane, upper-left kept clear ----------
resolution(1920, 1080)
tgt = bpy.data.objects.new("CamTarget", None); scn.collection.objects.link(tgt); tgt.location = (-0.75, 0, 1.4)
cam = camera((-1.0, -6.6, 3.0), (-0.75, 0, 1.4), lens=34)
con = cam.constraints.new("TRACK_TO"); con.target = tgt; con.track_axis = "TRACK_NEGATIVE_Z"; con.up_axis = "UP_Y"
RAD = Vector((-1.0, -6.6)).length
add_driver(cam, "location", "%f*sin(-0.15+0.12*sin(%s))" % (RAD, W), 0)
add_driver(cam, "location", "-%f*cos(-0.15+0.12*sin(%s))" % (RAD, W), 1)
add_driver(cam, "location", "3.0+0.3*cos(%s)" % W, 2)
cam.data.dof.use_dof = True; cam.data.dof.focus_object = court if False else None
cam.data.dof.focus_distance = 7.0; cam.data.dof.aperture_fstop = 5.6

world(NAVY, 0.6)
eevee(64)
bloom(threshold=1.0, strength=0.45, size=0.6)
color_management("AgX - Medium High Contrast", 0.2)
os.makedirs(OUT, exist_ok=True)
output_png(os.path.join(OUT, "f_"))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "scene.blend"))
if STILL:
    scn.frame_set(int(A[2]) if len(A) > 2 else 0)
    scn.render.filepath = os.path.join(OUT, "still.png")
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
