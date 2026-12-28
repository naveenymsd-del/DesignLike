"""Wick: an original chibi lantern spirit for a fictional game launch ("Lanternwake").
A big spruce-ink hood with a rust lining, a porcelain mask mended with a gold kintsugi seam,
jade glowing eyes, branching bone antlers with gold caps, a small brass lantern on a chain,
and a cloak hem that breaks into drifting shards and re-forms. Pale frost backdrop with snowfall.
Loop: 120 frames @24 fps (5 s); every motion is periodic over 120 frames.

Usage: blender -b -y -P spirit_lumen.py -- <outdir> [still <frame>] [pct]"""
import bpy, bmesh, math, random, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from char_common import *
from mathutils import Vector, noise

A = args()
OUT = A[0] if A else "//wick/"
STILL = len(A) > 1 and A[1] == "still"
SF = int(A[2]) if STILL and len(A) > 2 else 0
PCT = int(A[3]) if STILL and len(A) > 3 else 100
T = 120
random.seed(11)

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

# ---------------- palette / materials ----------------
INK = (0.010, 0.022, 0.027)
RUST = (0.42, 0.075, 0.03)
JADE = (0.35, 1.0, 0.72)

def velvet(name, col, sheen=(0.5, 0.65, 0.7)):
    m = principled(name, col, 0.72)
    b = m.node_tree.nodes["Principled BSDF"]
    try:
        b.inputs["Sheen Weight"].default_value = 0.45
        b.inputs["Sheen Roughness"].default_value = 0.4
        b.inputs["Sheen Tint"].default_value = (*sheen, 1)
    except Exception as e:
        print("sheen skip", e)
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 140
    nz.inputs["Detail"].default_value = 4
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.12
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m

cloak = velvet("Cloak", INK)
lining = velvet("Lining", RUST, (1.0, 0.6, 0.4))
porcelain = coat(principled("Porcelain", (0.58, 0.54, 0.49), 0.34, 0.0, **{"Subsurface Weight": 0.15}), 0.8, 0.06)
gold = principled("Gold", (0.95, 0.68, 0.30), 0.22, 1.0)
bone = principled("Bone", (0.78, 0.72, 0.62), 0.5, 0.0, **{"Subsurface Weight": 0.1})
void = principled("Void", (0.0, 0.0, 0.0), 1.0)
brass = principled("Brass", (0.62, 0.42, 0.18), 0.3, 1.0)
vermil = principled("Vermilion", (0.62, 0.05, 0.02), 0.4)
eye_m, eye_e = emission("Eyes", JADE, 18.0)
flame_m, flame_e = emission("Flame", (0.55, 1.0, 0.78), 22.0)
snow_m = principled("Snow", (0.86, 0.89, 0.92), 0.55, 0.0, **{"Subsurface Weight": 0.3})
flake_m, _ = emission("Flake", (0.95, 0.97, 1.0), 1.4)

# ---------------- rig ----------------
root = empty("Root", (0, 0, 0))
HC = Vector((0, 0, 1.42))  # hood centre

# ---------------- hood ----------------
def hood_profile(t):
    return 0.92 + 0.1 * math.sin(t * math.pi)

hood = blob("Hood", (0.66, 0.60), hood_profile, cloak, root, rings=36, segs=56, squash_y=0.94)
hood.location = HC
bm = bmesh.new()
bm.from_mesh(hood.data)
kill = []
for v in bm.verts:
    x, y, z = v.co
    # a soft peak drooping back at the crown
    if z > 0.25:
        k = (z - 0.25) / 0.35
        v.co.z += 0.10 * k * k
        v.co.y += 0.16 * k * k
    if y < -0.05 and (x / 0.43) ** 2 + ((z + 0.06) / 0.42) ** 2 < 1.0:
        kill.append(v)
bmesh.ops.delete(bm, geom=kill, context="VERTS")
# snap the cut edge onto a clean ellipse so the opening is smooth, not stair-stepped
for v in bm.verts:
    if v.is_boundary:
        a = math.atan2((v.co.z + 0.06) / 0.42, v.co.x / 0.43)
        v.co.x = 0.43 * math.cos(a)
        v.co.z = -0.06 + 0.42 * math.sin(a)
for _ in range(2):
    bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary and any(e.is_boundary for e in v.link_edges)], factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
bm.to_mesh(hood.data)
bm.free()
sm = solidify(hood, 0.05, 1)
safe(sm, "use_rim", True)
safe(sm, "material_offset", 1)
safe(sm, "material_offset_rim", 1)
hood.data.materials.append(lining)
subsurf(hood, 2)

inner = blob("HoodVoid", (0.5, 0.48), lambda t: 1.0, void, root, 16, 32)
inner.location = HC + Vector((0, 0.24, -0.03))

# ---------------- mask ----------------
mask = blob("Mask", (0.34, 0.40), lambda t: 0.82 + 0.22 * math.sin(t * math.pi * 0.9), porcelain, root, rings=28, segs=48, squash_y=0.55)
bm = bmesh.new()
bm.from_mesh(mask.data)
for v in bm.verts:
    # slightly pointed chin
    if v.co.z < -0.15:
        k = (-0.15 - v.co.z) / 0.25
        v.co.x *= 1 - 0.35 * k
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > 0.02], context="VERTS")
bm.to_mesh(mask.data)
bm.free()
mask.location = HC + Vector((0, -0.30, -0.07))
mask.rotation_euler = (math.radians(-6), 0, 0)
solidify(mask, 0.03, -1)
subsurf(mask, 2)

bpy.context.view_layer.update()
_me = mask.evaluated_get(bpy.context.evaluated_depsgraph_get())
_mi = mask.matrix_world.inverted()

def on_mask(x, z, off=0.004):
    """World point on the mask front at mask-local (x, z)."""
    o = Vector((x, -1.0, z))
    hit, loc, nrm, _ = _me.ray_cast(o, Vector((0, 1, 0)))
    if not hit:
        loc, nrm = Vector((x, -0.15, z)), Vector((0, -1, 0))
    return mask.matrix_world @ (loc + nrm * off)

# eyes: almond glows set into dark inlays
eyes = []
for sx in (-1, 1):
    for nm, mat, sc, off in (("Inlay", void, (0.088, 0.010, 0.052), 0.0), ("Eye", eye_m, (0.064, 0.012, 0.034), 0.008)):
        e = blob("%s%d" % (nm, sx), (1, 1), lambda t: 1.0, mat, root, 12, 24)
        e.location = on_mask(sx * 0.13, 0.03, off)
        e.scale = sc
        e.rotation_euler = (math.radians(-8), sx * math.radians(18), sx * math.radians(-14))
        if nm == "Eye":
            eyes.append(e)

# kintsugi seam: a gold vein from the brow down across one cheek
seam_pts = [(0.03, 0.34), (0.06, 0.24), (0.02, 0.16), (0.07, 0.08), (0.11, -0.02), (0.08, -0.10), (0.15, -0.18), (0.20, -0.22)]
tube_curve("Kintsugi", [tuple(on_mask(x, z, 0.003)) for x, z in seam_pts], 0.011, gold, root, taper=[0.4, 1, 0.8, 1, 0.9, 1, 0.7, 0.3], res=4)
tube_curve("KintsugiBranch", [tuple(on_mask(x, z, 0.003)) for x, z in [(0.07, 0.08), (0.0, 0.0), (-0.04, -0.05)]], 0.005, gold, root, taper=[1, 0.7, 0.3], res=4)
# vermilion brow mark
mk = blob("BrowMark", (1, 1), lambda t: 1.0, vermil, root, 8, 4)
mk.location = on_mask(-0.04, 0.24, 0.006)
mk.scale = (0.022, 0.01, 0.034)
mk.rotation_euler = (0, 0, math.radians(45))

# ---------------- antlers ----------------
def antler(sx):
    base = HC + Vector((sx * 0.30, 0.05, 0.42))
    main = [base, base + Vector((sx * 0.10, 0.04, 0.18)), base + Vector((sx * 0.26, 0.14, 0.30)), base + Vector((sx * 0.50, 0.30, 0.40))]
    tube_curve("Antler%d" % sx, [tuple(p) for p in main], 0.062, bone, root, taper=[1.0, 0.8, 0.58, 0.3], res=6)
    b0 = main[1].lerp(main[2], 0.4)
    br = [b0, b0 + Vector((sx * 0.02, -0.02, 0.12)), b0 + Vector((sx * 0.08, 0.02, 0.22))]
    tube_curve("AntlerTine%d" % sx, [tuple(p) for p in br], 0.042, bone, root, taper=[0.9, 0.62, 0.3], res=6)
    for tip, r in ((main[-1], 0.034), (br[-1], 0.028)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=24, ring_count=12, location=tip)
        c = bpy.context.active_object
        c.scale.z = 1.4
        c.data.materials.append(gold)
        bpy.ops.object.shade_smooth()
        c.parent = root
for sx in (-1, 1):
    antler(sx)

# ---------------- cloak body with a tattered hem ----------------
TOP, BOT = 0.98, 0.16
def cloak_r(t):  # t: 0 bottom .. 1 top
    return 0.33 + 0.36 * (1 - t) ** 1.6

bm = bmesh.new()
rows, R_, S_ = [], 14, 56
hem = []
for i in range(R_ + 1):
    t = i / R_
    z = BOT + (TOP - BOT) * t
    row = []
    for j in range(S_):
        a = TAU * j / S_
        r = cloak_r(t)
        zz = z
        if i == 0:
            tri = abs(((j * 0.5) % 2) - 1)
            zz += 0.16 * tri + 0.05 * random.random()
        row.append(bm.verts.new((r * math.sin(a), -r * math.cos(a) * 0.92, zz)))
    rows.append(row)
hem = [(v.co.copy()) for v in rows[0]]
for i in range(R_):
    for j in range(S_):
        bm.faces.new((rows[i][j], rows[i][(j + 1) % S_], rows[i + 1][(j + 1) % S_], rows[i + 1][j]))
body = from_bm("Cloak", bm, cloak, root)
body.data.materials.append(lining)
solidify(body, 0.025, 1)
sm = body.modifiers["Solid"]
safe(sm, "material_offset", 1)
flutter = empty("FlutterDriver", (0, 0, 0))
tex = bpy.data.textures.new("Flutter", "CLOUDS")
tex.noise_scale = 0.35
dm = body.modifiers.new("Flutter", "DISPLACE")
dm.texture = tex
dm.texture_coords = "OBJECT"
dm.texture_coords_object = flutter
dm.strength = 0.07
dm.mid_level = 0.5
subsurf(body, 2)
# weight the flutter towards the hem
vg = body.vertex_groups.new(name="hem")
for v in body.data.vertices:
    vg.add([v.index], max(0.0, min(1.0, (0.75 - v.co.z) / 0.45)), "REPLACE")
dm.vertex_group = "hem"

collar = blob("Collar", (0.42, 0.10), lambda t: 1.0, lining, root, 10, 48, squash_y=0.9)
collar.location = (0, 0.0, 0.98)
subsurf(collar, 1)

# paws and lantern
paws = []
for sx in (1,):
    p = blob("Paw%d" % sx, (0.075, 0.08), lambda t: 1.0, cloak, root, 12, 24, squash_y=0.85)
    p.location = (sx * 0.40, -0.26, 0.74) if sx > 0 else (sx * 0.30, -0.36, 0.70)
    subsurf(p, 1)
    paws.append(p)

lant = empty("LanternPivot", (0.44, -0.30, 0.70), root)
tube_curve("Chain", [(0, 0, 0), (0, 0, -0.06), (0, 0, -0.12)], 0.009, brass, lant)
lb = empty("LanternBody", (0, 0, -0.36), lant)
lb.scale = (1.6, 1.6, 1.6)
for zc, r in ((0.10, 0.07), (-0.11, 0.085)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=0.025, vertices=6, location=(0, 0, zc))
    c = bpy.context.active_object; c.data.materials.append(brass); c.parent = lb; c.location = (0, 0, zc)
    bevel(c, 0.006, 2)
bpy.ops.mesh.primitive_cone_add(radius1=0.075, radius2=0.015, depth=0.07, vertices=6, location=(0, 0, 0.145))
c = bpy.context.active_object; c.data.materials.append(brass); c.parent = lb; c.location = (0, 0, 0.145)
for k in range(6):
    a = TAU * k / 6
    bpy.ops.mesh.primitive_cylinder_add(radius=0.007, depth=0.21, vertices=8, location=(0.072 * math.cos(a), 0.072 * math.sin(a), 0))
    c = bpy.context.active_object; c.data.materials.append(brass); c.parent = lb; c.location = (0.072 * math.cos(a), 0.072 * math.sin(a), 0)
fl = blob("Flame", (0.035, 0.06), lambda t: 1.0 - 0.6 * t, flame_m, lb, 10, 16)
fl.location = (0, 0, -0.01)
ll = bpy.data.lights.new("LanternLight", "POINT")
ll.energy = 45
ll.color = (0.5, 1.0, 0.75)
ll.shadow_soft_size = 0.05
llo = bpy.data.objects.new("LanternLight", ll); link(llo, lb)

# ---------------- shards: the hem breaking away and re-forming ----------------
def shard_mesh(name, s):
    bm = bmesh.new()
    a = bm.verts.new((0, 0, s))
    b = bm.verts.new((-s * 0.55, 0, -s * 0.5))
    c = bm.verts.new((s * 0.6, 0, -s * 0.35))
    d = bm.verts.new((0, s * 0.12, 0))
    for f in ((a, b, c), (a, d, b), (b, d, c), (c, d, a)):
        bm.faces.new(f)
    return from_bm(name, bm, None, None, smooth=False)

shards = []
for k in range(54):
    j = random.randrange(len(hem))
    start = hem[j] + Vector((0, 0, -0.02))
    out = Vector((start.x, start.y, 0)).normalized()
    drift = out * random.uniform(0.35, 0.95) + Vector((random.uniform(-0.1, 0.1), random.uniform(0.0, 0.35), random.uniform(-0.25, 0.55)))
    o = shard_mesh("Shard%d" % k, random.uniform(0.025, 0.06))
    o.data.materials.append(cloak if k % 6 else (lining if k % 12 else gold))
    o.parent = root
    shards.append((o, start, drift, random.random(), Vector((random.uniform(-3, 3), random.uniform(-3, 3), random.uniform(-3, 3)))))

# ---------------- environment ----------------
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 8, 0))
gnd = bpy.context.active_object
gnd.data.materials.append(snow_m)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.subdivide(number_cuts=80); bpy.ops.object.mode_set(mode="OBJECT")
for v in gnd.data.vertices:
    w = gnd.matrix_world @ v.co
    d = max(0.0, (w.y - 2.0) / 12)
    v.co.z = 0.25 * noise.noise(Vector((w.x * 0.25, w.y * 0.25, 0.0))) * min(1, d) + 0.35 * min(d, 1.2)
for p in gnd.data.polygons:
    p.use_smooth = True

# snowfall (periodic: each flake falls exactly one span per loop)
flakes = []
for k in range(140):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=random.uniform(0.008, 0.02), subdivisions=1, location=(0, 0, 0))
    f = bpy.context.active_object
    f.data.materials.append(flake_m)
    flakes.append((f, random.uniform(-3.4, 3.4), random.uniform(-2.2, 4.0), random.random(), random.uniform(0.4, 1.0)))

world((0.80, 0.84, 0.88), 0.95)
wn = scn.world.node_tree
bg = wn.nodes["Background"]
grad_tc = wn.nodes.new("ShaderNodeTexCoord")
sep = wn.nodes.new("ShaderNodeSeparateXYZ")
wn.links.new(grad_tc.outputs["Generated"], sep.inputs[0])
ramp = wn.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.45
ramp.color_ramp.elements[0].color = (0.92, 0.94, 0.96, 1)
ramp.color_ramp.elements[1].position = 0.62
ramp.color_ramp.elements[1].color = (0.80, 0.85, 0.90, 1)
wn.links.new(sep.outputs["Z"], ramp.inputs[0])
wn.links.new(ramp.outputs[0], bg.inputs["Color"])

key = area_light("Key", (-3.0, -3.5, 4.5), (0, 0, 1.2), 3.0, 700, (1.0, 0.96, 0.9))
area_light("Fill", (3.5, -2.5, 2.0), (0, 0, 1.2), 4.0, 160, (0.85, 0.92, 1.0))
rim = area_light("Rim", (1.8, 3.0, 3.0), (0, 0, 1.4), 1.6, 900, (0.8, 1.0, 0.92))
safe(rim.data, "use_shadow", False)
area_light("RimL", (-2.4, 2.6, 2.4), (0, 0, 1.2), 1.4, 500, (1.0, 0.85, 0.7))

cam = camera((-0.72, -6.4, 1.30), (-0.72, 0, 1.22), lens=40)
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 6.4
cam.data.dof.aperture_fstop = 1.6
cam.data.sensor_width = 36

# ---------------- animation ----------------
ROOT0 = Vector((0, 0, 0.18))
for f in range(T):
    ph = TAU * f / T
    key_obj(root, f, loc=tuple(ROOT0 + Vector((0.03 * math.sin(ph), 0, 0.07 * math.sin(2 * ph)))), rot=(0.03 * math.sin(2 * ph - 0.8), 0.035 * math.sin(ph + 0.5), 0.06 * math.sin(ph)))
    key_obj(flutter, f, loc=(0.6 * math.cos(ph), 0.6 * math.sin(ph), 0.3 * math.sin(2 * ph)))
    key_obj(lant, f, rot=(0.22 * math.sin(2 * ph - 1.6), 0.12 * math.sin(ph - 1.0), 0))
    blink = 1.0 - 0.9 * math.exp(-((f - 78) / 2.2) ** 2)
    for e in eyes:
        e.scale.z = 0.034 * blink
        e.keyframe_insert("scale", frame=f)
    eye_e.inputs["Strength"].default_value = 14 + 6 * math.sin(2 * ph) ** 2
    eye_e.inputs["Strength"].keyframe_insert("default_value", frame=f)
    flame_e.inputs["Strength"].default_value = 20 + 5 * math.sin(4 * ph + 0.5) + 3 * math.sin(6 * ph)
    flame_e.inputs["Strength"].keyframe_insert("default_value", frame=f)
    for o, start, drift, off, spin in shards:
        p = (f / T + off) % 1.0
        pos = start + drift * smoother(p) + Vector((0, 0, 0.12 * math.sin(p * math.pi)))
        s = smoother(p / 0.12) * (1 - smoother((p - 0.7) / 0.3))
        key_obj(o, f, loc=tuple(pos), rot=tuple(spin * p * 2), scale=(s, s, s))
    for fo, x, y, off, sp in flakes:
        p = (f / T + off) % 1.0
        key_obj(fo, f, loc=(x + 0.15 * math.sin(TAU * (p * 2 + off)), y, 4.2 - p * 4.6))
linear_all()

# ---------------- render ----------------
cycles(40 if not STILL else 40)
safe(scn.cycles, "adaptive_threshold", 0.03)
scn.cycles.use_denoising = True
safe(scn.cycles, "max_bounces", 6)
resolution(1280, 720, PCT)
color_management("AgX - Medium High Contrast", -0.35)
bloom(threshold=1.2, strength=0.35, size=0.55)
scn.render.image_settings.file_format = "PNG"
scn.render.image_settings.color_mode = "RGB"
os.makedirs(bpy.path.abspath(OUT), exist_ok=True)
if STILL:
    scn.frame_set(SF)
    scn.render.filepath = os.path.join(bpy.path.abspath(OUT), "still_%04d.png" % SF)
    bpy.ops.render.render(write_still=True)
else:
    scn.render.filepath = os.path.join(bpy.path.abspath(OUT), "f_")
    bpy.ops.render.render(animation=True)
