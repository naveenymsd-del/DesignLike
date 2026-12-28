"""Pell: an original voxel courier-ranger for a fictional indie game ("Lowland Post").
Rust beanie with teal goggles, mustard scarf with a trailing tail, deep-teal coat, satchel,
bedroll backpack, charcoal trousers, boots, and a short cutlass drawn for the combat idle.
Built voxel by voxel (one merged, bevelled mesh per body part, pivoting at its joint).

Usage: blender -b -y -P voxel_pell.py -- <outdir> <idle|walk|sprint|stretch|turntable> [still <frame>] [pct]
Every clip is a seamless loop (24 fps)."""
import bpy, bmesh, math, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from char_common import *
from mathutils import Vector

A = args()
OUT = A[0] if A else "//pell/"
CLIP = A[1] if len(A) > 1 else "idle"
STILL = len(A) > 2 and A[2] == "still"
SF = int(A[3]) if STILL and len(A) > 3 else 0
PCT = int(A[4]) if STILL and len(A) > 4 else 100
CLIPS = {"idle": 48, "walk": 48, "sprint": 48, "stretch": 96, "turntable": 120}
T = CLIPS[CLIP]
V = 0.1  # voxel size

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

PAL = {
    "skin": (0.90, 0.60, 0.42), "cheek": (0.92, 0.50, 0.42), "eye": (0.06, 0.05, 0.06), "glint": (1, 1, 1),
    "hair": (0.24, 0.13, 0.08), "beanie": (0.70, 0.16, 0.06), "beanie2": (0.55, 0.11, 0.04),
    "goggle": (0.16, 0.45, 0.47), "lens": (0.55, 0.85, 0.82), "strap": (0.18, 0.14, 0.12),
    "coat": (0.12, 0.32, 0.34), "coat2": (0.09, 0.25, 0.27), "scarf": (0.90, 0.66, 0.18), "scarf2": (0.78, 0.53, 0.12),
    "belt": (0.33, 0.20, 0.11), "brass": (0.86, 0.66, 0.30), "pants": (0.17, 0.17, 0.19), "boot": (0.26, 0.15, 0.09),
    "sole": (0.10, 0.08, 0.07), "pack": (0.42, 0.31, 0.18), "roll": (0.86, 0.80, 0.66), "glove": (0.36, 0.22, 0.12),
    "steel": (0.78, 0.80, 0.82), "edge": (0.95, 0.96, 0.97), "grip": (0.25, 0.14, 0.08),
}

MAT = bpy.data.materials.new("Voxel")
MAT.use_nodes = True
nt = MAT.node_tree
bsdf = nt.nodes["Principled BSDF"]
attr = nt.nodes.new("ShaderNodeAttribute")
attr.attribute_name = "Col"
attr.attribute_type = "GEOMETRY"
nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
rgh = nt.nodes.new("ShaderNodeAttribute")
rgh.attribute_name = "Rough"
nt.links.new(rgh.outputs["Fac"], bsdf.inputs["Roughness"])
met = nt.nodes.new("ShaderNodeAttribute")
met.attribute_name = "Metal"
nt.links.new(met.outputs["Fac"], bsdf.inputs["Metallic"])
METAL = {"brass": (0.3, 1.0), "steel": (0.25, 1.0), "edge": (0.15, 1.0), "lens": (0.08, 0.0), "glint": (0.2, 0.0), "eye": (0.25, 0.0)}

FACES = [((1, 0, 0), [(1, 0, 0), (1, 1, 0), (1, 1, 1), (1, 0, 1)]), ((-1, 0, 0), [(0, 0, 0), (0, 0, 1), (0, 1, 1), (0, 1, 0)]),
         ((0, 1, 0), [(0, 1, 0), (0, 1, 1), (1, 1, 1), (1, 1, 0)]), ((0, -1, 0), [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)]),
         ((0, 0, 1), [(0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)]), ((0, 0, -1), [(0, 0, 0), (0, 1, 0), (1, 1, 0), (1, 0, 0)])]


def voxel_obj(name, vox, pivot, parent=None, at=(0, 0, 0)):
    """vox: {(i,j,k): colour key} in voxel units; pivot in voxel units becomes the object origin."""
    bm = bmesh.new()
    col = bm.loops.layers.color.new("Col")
    rl = bm.faces.layers.float.new("Rough")
    ml = bm.faces.layers.float.new("Metal")
    cache = {}
    def vert(p):
        if p not in cache:
            cache[p] = bm.verts.new(((p[0] - pivot[0]) * V, (p[1] - pivot[1]) * V, (p[2] - pivot[2]) * V))
        return cache[p]
    for (i, j, k), key in vox.items():
        for n, quad in FACES:
            if (i + n[0], j + n[1], k + n[2]) in vox:
                continue
            f = bm.faces.new([vert((i + a, j + b, k + c)) for a, b, c in quad])
            c = PAL[key]
            for lp in f.loops:
                lp[col] = (*c, 1)
            r, m = METAL.get(key, (0.62, 0.0))
            f[rl] = r
            f[ml] = m
    o = from_bm(name, bm, MAT, parent, smooth=False)
    # attributes the shader reads by name
    me = o.data
    o.location = at
    b = o.modifiers.new("Bevel", "BEVEL")
    b.width = 0.011
    b.segments = 2
    b.limit_method = "ANGLE"
    b.angle_limit = math.radians(40)
    safe(b, "harden_normals", True)
    return o


def box(v, x0, x1, y0, y1, z0, z1, key):
    for i in range(x0, x1):
        for j in range(y0, y1):
            for k in range(z0, z1):
                v[(i, j, k)] = key

# Coordinates: x right (character's left), y back, z up. Front face is y = 0 (towards -Y camera).
# ---------------- head (9 wide, 8 deep, 9 tall) ----------------
head = {}
box(head, 0, 9, 0, 8, 0, 8, "skin")
box(head, 0, 9, 3, 8, 0, 8, "hair")        # back of head is hair
box(head, 0, 9, 0, 1, 6, 8, "hair")        # fringe
for (i, k) in ((1, 5), (2, 6), (6, 6), (7, 5), (4, 6)):
    head[(i, 0, k)] = "skin"
box(head, -1, 10, -1, 9, 7, 10, "beanie")   # beanie
box(head, -1, 10, -1, 0, 7, 8, "beanie2")   # ribbed cuff front
for i in range(-1, 10, 2):
    head[(i, -1, 8)] = "beanie2"
box(head, 3, 6, 2, 6, 10, 11, "beanie")
head[(4, 3, 11)] = "beanie2"
# goggles on the beanie cuff
box(head, -1, 10, -2, -1, 7, 8, "strap")
for gx in (1, 5):
    box(head, gx, gx + 3, -2, -1, 7, 9, "goggle")
    head[(gx + 1, -2, 8)] = "lens"
    head[(gx + 1, -3, 8)] = "lens"
# face: two-voxel eyes with a glint, cheeks and a small mouth, painted on the front plane
for ex, gx in ((2, 2), (6, 6)):
    for k in (3, 4):
        head[(ex, 0, k)] = "eye"
    head[(gx, 0, 4)] = "glint"
    head[(ex + (1 if ex == 2 else -1), 0, 3)] = "eye"
for cx in (1, 7):
    head[(cx, 0, 2)] = "cheek"
head[(4, 0, 1)] = "cheek"

# ---------------- torso (8 wide, 5 deep, 7 tall) + scarf + belt + satchel strap ----------------
torso = {}
box(torso, 0, 8, 0, 5, 0, 7, "coat")
box(torso, 3, 5, 0, 1, 0, 5, "coat2")      # placket
for k in (1, 3):
    torso[(4, -1, k)] = "brass"
box(torso, 0, 8, 0, 5, 1, 2, "belt")
torso[(2, -1, 1)] = "brass"
box(torso, -1, 9, -1, 6, 6, 8, "scarf")     # scarf wrap
box(torso, -1, 9, -1, 0, 6, 7, "scarf2")
for i in range(0, 8):                       # satchel strap diagonal
    k = 6 - int(i * 0.75)
    torso[(i, -1, k)] = "belt"
box(torso, 0, 8, 5, 8, 1, 7, "pack")        # backpack
box(torso, -1, 9, 5, 8, 7, 9, "roll")       # bedroll
torso[(-1, 6, 8)] = "belt"; torso[(8, 6, 8)] = "belt"
box(torso, 1, 7, 8, 9, 2, 5, "pack")
torso[(4, 9, 3)] = "brass"

satchel = {}
box(satchel, 0, 2, 0, 4, 0, 3, "pack")
satchel[(2, 1, 2)] = "brass"

scarf_tail = {}
box(scarf_tail, 0, 2, 0, 1, -5, 0, "scarf")
for k in (-5, -3):
    scarf_tail[(0, 0, k)] = "scarf2"; scarf_tail[(1, 0, k)] = "scarf2"

def arm(side):
    a = {}
    box(a, 0, 3, 0, 3, 0, 6, "coat")
    box(a, 0, 3, 0, 3, 4, 6, "coat2")
    box(a, 0, 3, 0, 3, -2, 0, "glove")
    return a

def leg():
    l = {}
    box(l, 0, 3, 0, 4, 0, 5, "pants")
    box(l, 0, 3, -1, 4, -3, 0, "boot")
    box(l, 0, 3, -1, 4, -3, -2, "sole")
    return l

cutlass = {}
box(cutlass, 0, 1, 0, 1, -1, 2, "grip")
box(cutlass, -1, 2, 0, 1, 2, 3, "brass")
box(cutlass, 0, 1, 0, 1, 3, 10, "steel")
for k in range(3, 10):
    cutlass[(0, -1, k)] = "edge" if k > 3 else "steel"
cutlass[(0, 0, 10)] = "edge"

# ---------------- assemble ----------------
ROOT_Z = 9 * V  # hip height (legs 9 voxels incl. boots)
root = empty("Root", (0, 0, 0))
spin = empty("Spin", (0, 0, 0), root)
hips = empty("Hips", (0, 0, ROOT_Z), spin)
TW, TD = 8, 5
body = voxel_obj("Torso", torso, (TW / 2, TD / 2, 0), hips)
sat = voxel_obj("Satchel", satchel, (0, 2, 3), body, at=(-(TW / 2 + 0.5) * V, 0, 2 * V))
tail = voxel_obj("ScarfTail", scarf_tail, (1, 0, 0), body, at=(1.5 * V, (TD / 2 + 0.5) * V, 6.5 * V))
neck = empty("Neck", (0, 0.0, 7.5 * V), body)
headO = voxel_obj("Head", head, (4.5, 4, 0), neck, at=(0, 0, 0.5 * V))
shoulders = {}
for sx in (-1, 1):
    sh = empty("Shoulder%d" % sx, (sx * (TW / 2 + 1.5) * V, 0, 6.2 * V), body)
    voxel_obj("Arm%d" % sx, arm(sx), (1.5, 1.5, 6), sh)
    shoulders[sx] = sh
blade = voxel_obj("Cutlass", cutlass, (0.5, 0.5, 0), shoulders[-1], at=(0, -0.2 * V, -7.0 * V))
blade.rotation_euler = (math.radians(55), 0, math.radians(-20))
blade.hide_render = CLIP != "idle"
legs = {}
for sx in (-1, 1):
    hp = empty("Hip%d" % sx, (sx * 2.0 * V, 0, 0), hips)
    voxel_obj("Leg%d" % sx, leg(), (1.5, 2, 5), hp, at=(0, 0, 0))
    legs[sx] = hp

# ---------------- stage, lights, camera ----------------
stage_m = principled("Stage", (0.09, 0.10, 0.12), 0.9, 0.0, **{"Specular IOR Level": 0.08})
bpy.ops.mesh.primitive_cylinder_add(radius=1.25, depth=0.16, vertices=8, location=(0, 0, -0.08))
st = bpy.context.active_object
st.data.materials.append(stage_m)
bevel(st, 0.02, 2)
bpy.ops.mesh.primitive_cylinder_add(radius=1.05, depth=0.02, vertices=8, location=(0, 0, 0.0))
inset = bpy.context.active_object
inset.data.materials.append(principled("StageInset", (0.05, 0.06, 0.07), 0.9, 0.0, **{"Specular IOR Level": 0.08}))
sweep_m = principled("Sweep", (0.13, 0.17, 0.22), 0.9)
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 6, -0.16))
sw = bpy.context.active_object
sw.data.materials.append(sweep_m)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.subdivide(number_cuts=40); bpy.ops.object.mode_set(mode="OBJECT")
for v in sw.data.vertices:
    yy = v.co.y + 6
    if yy > 3:
        v.co.z = (yy - 3) ** 2 * 0.22
for p in sw.data.polygons:
    p.use_smooth = True

world((0.55, 0.6, 0.66), 0.3)
area_light("Key", (-3.5, -4.0, 5.0), (0, 0, 1.0), 2.6, 850, (1.0, 0.95, 0.88))
fill = area_light("Fill", (4.0, -3.0, 2.0), (0, 0, 1.0), 4.0, 220, (0.85, 0.92, 1.0))
safe(fill.data, "use_shadow", False)
rim = area_light("Rim", (2.5, 4.0, 3.5), (0, 0, 1.2), 1.8, 900, (1.0, 0.9, 0.78))
safe(rim.data, "use_shadow", False)

cam = camera((-5.2, -7.4, 4.85), (0, 0, 1.25), lens=50)
cam.data.type = "ORTHO"
cam.data.ortho_scale = 4.1

# ---------------- animation ----------------
def pose(f):
    ph = TAU * f / T
    P = dict(hips=(0, 0, ROOT_Z), hips_rot=(0, 0, 0), body_rot=(0, 0, 0), neck_rot=(0, 0, 0), spin=0.0,
             sh={-1: (0, 0, 0), 1: (0, 0, 0)}, hip={-1: (0, 0, 0), 1: (0, 0, 0)}, tail=(0, 0, 0))
    if CLIP in ("idle",):
        b = math.sin(2 * ph)
        P["hips"] = (0, 0, ROOT_Z - 0.03 + 0.012 * b)
        P["hips_rot"] = (0, 0, math.radians(-22))
        P["body_rot"] = (math.radians(6 + 1.5 * b), 0, math.radians(8))
        P["neck_rot"] = (math.radians(-4 - 1.5 * b), 0, math.radians(14))
        P["sh"] = {-1: (math.radians(-42 + 3 * b), math.radians(-14), math.radians(-28)), 1: (math.radians(-38 - 3 * b), math.radians(22), math.radians(30))}
        P["hip"] = {-1: (math.radians(-20), math.radians(-10), 0), 1: (math.radians(16), math.radians(10), 0)}
        P["tail"] = (math.radians(14 + 5 * math.sin(2 * ph - 1)), 0, math.radians(6 * math.sin(ph)))
    elif CLIP in ("walk", "sprint", "turntable"):
        n = 2 if CLIP == "walk" else 3
        if CLIP == "turntable":
            n = 0
        g = n * ph
        amp = 30 if CLIP == "walk" else 58
        lean = 4 if CLIP == "walk" else 16
        bounce = 0.03 if CLIP == "walk" else 0.07
        P["hips"] = (0, 0, ROOT_Z + bounce * abs(math.sin(g)) - (0.02 if CLIP == "sprint" else 0))
        P["hips_rot"] = (0, 0, math.radians((5 if CLIP == "walk" else 8) * math.sin(g)))
        P["body_rot"] = (math.radians(lean), 0, math.radians(-4 * math.sin(g)))
        P["neck_rot"] = (math.radians(-lean * 0.6), 0, math.radians(3 * math.sin(g)))
        P["sh"] = {sx: (math.radians(sx * amp * math.sin(g) - (20 if CLIP == "sprint" else 0)), 0, math.radians(sx * (6 if CLIP == "walk" else 10))) for sx in (-1, 1)}
        P["hip"] = {sx: (math.radians(-sx * amp * math.sin(g)), 0, 0) for sx in (-1, 1)}
        P["tail"] = (math.radians((20 if CLIP == "walk" else 65) + 8 * math.sin(2 * g)), 0, math.radians(8 * math.sin(g)))
        if CLIP == "turntable":
            b = math.sin(4 * ph)
            P["hips"] = (0, 0, ROOT_Z + 0.006 * b)
            P["sh"] = {sx: (0, 0, math.radians(sx * 10)) for sx in (-1, 1)}
            P["hip"] = {sx: (0, 0, math.radians(sx * 3)) for sx in (-1, 1)}
            P["tail"] = (math.radians(10 + 4 * b), 0, 0)
            P["spin"] = -ph
    elif CLIP == "stretch":
        # reach up, lean left, lean right, a little yawn, back to rest
        up = env2(f, 6, 26, 78, 94)
        side = math.sin(TAU * (f - 26) / 52) * env2(f, 24, 32, 70, 80)
        P["hips"] = (0, 0, ROOT_Z + 0.04 * up)
        P["body_rot"] = (math.radians(-6 * up), math.radians(14 * side), 0)
        P["neck_rot"] = (math.radians(-14 * up), math.radians(6 * side), 0)
        P["sh"] = {sx: (math.radians(-160 * up), math.radians(sx * 28 * up), math.radians(sx * 8 * (1 - up))) for sx in (-1, 1)}
        P["hip"] = {sx: (0, 0, math.radians(sx * 4 * up)) for sx in (-1, 1)}
        P["tail"] = (math.radians(6 + 10 * up), math.radians(-12 * side), 0)
    return P

def env2(f, a0, a1, b0, b1):
    return smoother((f - a0) / (a1 - a0)) * (1 - smoother((f - b0) / (b1 - b0)))

for f in range(T):
    P = pose(f)
    key_obj(spin, f, rot=(0, 0, P["spin"]))
    key_obj(hips, f, loc=P["hips"], rot=P["hips_rot"])
    key_obj(body, f, rot=P["body_rot"])
    key_obj(neck, f, rot=P["neck_rot"])
    key_obj(tail, f, rot=P["tail"])
    for sx in (-1, 1):
        key_obj(shoulders[sx], f, rot=P["sh"][sx])
        key_obj(legs[sx], f, rot=P["hip"][sx])
linear_all()

# ---------------- render ----------------
cycles(64 if not STILL else 48)
scn.cycles.use_denoising = True
resolution(800, 800, PCT)
color_management("AgX - Punchy", -0.1)
scn.render.image_settings.file_format = "PNG"
scn.render.image_settings.color_mode = "RGB"
os.makedirs(bpy.path.abspath(OUT), exist_ok=True)
if STILL:
    scn.frame_set(SF)
    scn.render.filepath = os.path.join(bpy.path.abspath(OUT), "still_%s_%04d.png" % (CLIP, SF))
    bpy.ops.render.render(write_still=True)
else:
    scn.render.filepath = os.path.join(bpy.path.abspath(OUT), "f_")
    bpy.ops.render.render(animation=True)
