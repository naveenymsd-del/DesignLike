"""Tuck: an original pebble-shaped helper robot for a fictional errand app.
Ivory ceramic pebble body, smoked-glass face screen (the face itself is drawn live by the web
component from the exported screen track), tangerine ear-fins, springy antenna, floating mitten hands.
Loop: 120 frames @24 fps (5 s): hover bob, sway, a wave with the robot's left hand, antenna and fin follow-through.

Usage: blender -b -y -P robot_tuck.py -- <outdir> <idle|think|wave|celebrate|hopin> [still <frame>] [pct]
Writes <outdir>/f_0000.png ... (RGBA, transparent, with shadow-catcher shadow) and <outdir>/track.json.
Clips all start and end on the same rest pose, so a player can chain them without a pop."""
import bpy, bmesh, math, json, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from char_common import *
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

A = args()
OUT = A[0] if A else "//tuck/"
CLIP = A[1] if len(A) > 1 else "idle"
STILL = len(A) > 2 and A[2] == "still"
SF = int(A[3]) if STILL and len(A) > 3 else 0
PCT = int(A[4]) if STILL and len(A) > 4 else 100
CLIPS = {"idle": 48, "think": 96, "wave": 96, "celebrate": 48, "hopin": 72}
T = CLIPS[CLIP]
BASE = 48  # every clip rides the same 48-frame idle cycle, phased so it ends at the cycle start

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

# ---------------- materials ----------------
IVORY = (0.80, 0.755, 0.69)
ivory = coat(principled("Ceramic", IVORY, 0.38, 0.0, **{"Subsurface Weight": 0.06}), 0.55, 0.12)
tang = coat(principled("Tangerine", (0.78, 0.10, 0.012), 0.42), 0.2, 0.25)
graph = principled("Graphite", (0.035, 0.035, 0.04), 0.45, 0.2)
glass = coat(principled("SmokedGlass", (0.006, 0.007, 0.009), 0.32, 0.0, **{"Specular IOR Level": 0.35}), 0.7, 0.16)
glow_m, glow_e = emission("Glow", (1.0, 0.36, 0.08), 6.0)

# ---------------- rig root ----------------
root = empty("Root", (0, 0, 0.95))

# ---------------- body: an ivory pebble, heavier at the top ----------------
HZ = 0.70
body = blob("Body", (0.56, HZ), lambda t: 0.84 + 0.2 * math.sin(t * math.pi * 0.85), ivory, root, rings=32, segs=48, squash_y=0.86)
subsurf(body, 2)

# seam groove + hover ring at the base
def ring(name, z, r, minor, mat, sy=0.86):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=minor, major_segments=96, minor_segments=16, location=(0, 0, z))
    o = bpy.context.active_object
    o.name = name
    o.scale.y = sy
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    o.parent = root
    o.location = (0, 0, z)
    return o

def surf_r(z):
    """Horizontal radius of the body at local height z (front-back squashed)."""
    t = math.acos(max(-1, min(1, -z / HZ))) / math.pi
    zz = (z / HZ + 1) / 2
    return math.sin(t * math.pi) * 0.56 * (0.84 + 0.2 * math.sin(zz * math.pi * 0.85))

ring("Seam", -0.20, surf_r(-0.20) - 0.004, 0.006, graph)
base = ring("HoverRing", -0.60, surf_r(-0.60) * 0.82, 0.03, graph)
ring("HoverGlow", -0.635, surf_r(-0.60) * 0.66, 0.018, glow_m)

# ---------------- face screen (ray-cast onto the body so it hugs the curve) ----------------
bpy.context.view_layer.update()
_be = body.evaluated_get(bpy.context.evaluated_depsgraph_get())

def on_body(x, z, off):
    hit, loc, nrm, idx = _be.ray_cast(Vector((x, -2.0, z)), Vector((0, 1, 0)))
    if not hit:
        return Vector((x, -0.4, z))
    return loc + nrm * off

def screen_patch(name, w, h, r, z, offset, thick, mat, rings=7):
    outline = resample(rounded_rect_pts(w, h, r, 16), 72)
    bm = bmesh.new()
    rows = []
    for k in range(rings, 0, -1):
        s = (k / rings) ** 0.8
        rows.append([bm.verts.new(on_body(x * s, z + y * s, offset)) for x, y in outline])
    c = bm.verts.new(on_body(0, z, offset))
    n = len(outline)
    for i in range(len(rows) - 1):
        for j in range(n):
            bm.faces.new((rows[i][j], rows[i][(j + 1) % n], rows[i + 1][(j + 1) % n], rows[i + 1][j]))
    for j in range(n):
        bm.faces.new((rows[-1][j], rows[-1][(j + 1) % n], c))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = from_bm(name, bm, mat, root)
    sm = solidify(o, thick, -1)
    safe(sm, "use_even_offset", True)
    bevel(o, 0.004, 2, 40)
    subsurf(o, 1, 2)
    return o

SZ, SW, SH = 0.20, 0.70, 0.44
screen_patch("Bezel", SW + 0.06, SH + 0.06, 0.21, SZ, 0.004, 0.010, graph)
screen = screen_patch("Screen", SW, SH, 0.18, SZ, 0.016, 0.012, glass)

# chest status pill + speaker dots
pill = blob("Pill", (0.06, 0.02), lambda t: 1.0, tang, root, 8, 24)
pill.rotation_euler = (0, math.pi / 2, 0)
pill.scale = (1, 0.5, 1)
pill.location = (0, -surf_r(-0.12) * 0.86 - 0.005, -0.12)
subsurf(pill, 1)

# ---------------- ear fins ----------------
fins = []
for sx in (-1, 1):
    piv = empty("FinPivot%d" % sx, (sx * (surf_r(0.22) - 0.02), 0.02, 0.22), root)
    fin = blob("Fin%d" % sx, (0.20, 0.07), lambda t: 1.0, tang, piv, 16, 32)
    fin.rotation_euler = (0, math.pi / 2, 0)
    fin.scale = (1.0, 0.62, 1.0)
    fin.location = (sx * 0.075, 0.03, 0.02)
    subsurf(fin, 2)
    hub = blob("FinHub%d" % sx, (0.075, 0.05), lambda t: 1.0, graph, piv, 12, 24)
    hub.rotation_euler = (0, math.pi / 2, 0)
    hub.location = (sx * 0.01, 0, 0)
    subsurf(hub, 1)
    fins.append((piv, sx))

# ---------------- antenna ----------------
ant = empty("AntPivot", (0, 0.04, HZ - 0.02), root)
tube_curve("AntStem", [(0, 0, 0), (0, 0.03, 0.12), (0, 0.08, 0.24)], 0.014, graph, ant, taper=[1.0, 0.8, 0.7])
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, segments=32, ring_count=16, location=(0, 0.08, 0.27))
bead = bpy.context.active_object
bead.data.materials.append(glow_m)
bpy.ops.object.shade_smooth()
bead.parent = ant
bead.location = (0, 0.08, 0.27)
collar = blob("AntCollar", (0.06, 0.025), lambda t: 1.0, graph, ant, 8, 24)

# ---------------- floating mitten hands ----------------
def hand(name, sx):
    h = empty(name, (0, 0, 0), root)
    palm = blob(name + "Palm", (0.10, 0.14), lambda t: 0.80 + 0.24 * math.sin(t * math.pi * 0.7), ivory, h, 18, 36, squash_y=0.5)
    palm.location = (0, 0, 0.01)
    subsurf(palm, 2)
    thumb = blob(name + "Thumb", (0.042, 0.075), lambda t: 0.85 + 0.15 * t, ivory, h, 12, 20, squash_y=0.8)
    thumb.location = (-sx * 0.10, -0.018, 0.0)
    thumb.rotation_euler = (0, sx * 1.0, 0)
    subsurf(thumb, 2)
    pad = blob(name + "Pad", (0.07, 0.07), lambda t: 1.0, graph, h, 12, 24, squash_y=0.25)
    pad.location = (0, 0.045, 0.0)
    subsurf(pad, 1)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.075, minor_radius=0.022, major_segments=48, minor_segments=12, location=(0, 0, -0.12))
    cuff = bpy.context.active_object
    cuff.name = name + "Cuff"
    cuff.scale.y = 0.62
    cuff.data.materials.append(tang)
    bpy.ops.object.shade_smooth()
    cuff.parent = h
    cuff.location = (0, 0, -0.125)
    return h

handR = hand("HandR", -1)  # robot's right (viewer's left)
handL = hand("HandL", 1)   # robot's left (viewer's right) waves

# ---------------- floor, lights, camera ----------------
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, 0))
floor = bpy.context.active_object
floor.is_shadow_catcher = True

world((0.62, 0.6, 0.57), 0.35)
area_light("Key", (-3.2, -3.6, 4.2), (0, 0, 1.0), 3.2, 900, (1.0, 0.95, 0.88))
fill = area_light("Fill", (3.6, -3.0, 1.6), (0, 0, 1.0), 4.0, 200, (0.9, 0.94, 1.0))
safe(fill.data, "use_shadow", False)
rim = area_light("Rim", (2.2, 3.4, 3.2), (0, 0, 1.2), 1.6, 700, (1.0, 0.9, 0.8))
safe(rim.data, "use_shadow", False)
area_light("Top", (0, 0, 5), (0, 0, 0), 2.5, 220)
pl = bpy.data.lights.new("HoverLight", "POINT")
pl.energy = 18
pl.color = (1.0, 0.5, 0.2)
pl.shadow_soft_size = 0.2
plo = bpy.data.objects.new("HoverLight", pl)
link(plo, root)
plo.location = (0, 0, -0.78)

cam = camera((0.35, -5.0, 1.22), (0, 0, 0.98), lens=70)
cam.data.sensor_fit = "VERTICAL"
cam.data.sensor_height = 36

# ---------------- animation ----------------
IDLE_L = Vector((0.72, -0.06, -0.30))
IDLE_R = Vector((-0.72, -0.06, -0.30))
UP_L = Vector((0.80, -0.20, 0.46))
UP_R = Vector((-0.80, -0.20, 0.46))

def env(f, a0, a1, b0, b1):
    return smoother((f - a0) / max(1, a1 - a0)) * (1 - smoother((f - b0) / max(1, b1 - b0)))

for f in range(T):
    ph = TAU * ((f - T) % BASE) / BASE
    bob = 0.03 * math.sin(ph)
    loc = Vector((0, 0, 0.95 + bob))
    rot = Vector((0.02 * math.sin(ph + 1.0), -0.015 * math.sin(ph), 0.03 * math.sin(ph + 0.4)))
    scl = Vector((1, 1, 1))
    lag = -0.022 * math.sin(ph - 0.7)
    hr = IDLE_R + Vector((0.008 * math.sin(ph), 0, lag))
    hl = IDLE_L + Vector((-0.008 * math.sin(ph), 0, lag))
    hr_rot = Vector((0.1, -0.25 + 0.05 * math.sin(ph - 0.4), 0.15))
    hl_rot = Vector((0.1, 0.25 + 0.05 * math.sin(ph), -0.15))
    ant_rot = Vector((0.09 * math.sin(ph - 1.4), 0.06 * math.sin(ph - 0.9), 0))
    fin_wig = 0.0
    fin_spread = 0.0
    if CLIP == "wave":
        w = env(f, 6, 24, 70, 90)
        rot += Vector((0, 0.07 * w, -0.05 * w))
        hl = hl.lerp(UP_L, w) + Vector((0.12 * math.sin(math.pi * w), -0.05 * math.sin(math.pi * w), 0))
        wag = 0.5 * math.sin(TAU * (f - 22) / 14) * env(f, 18, 28, 64, 74)
        hl_rot = hl_rot.lerp(Vector((-0.15, 0, -0.1)), w) + Vector((0, wag, 0))
        ant_rot += Vector((0.05 * w * math.sin(TAU * f / 14 - 1.2), -0.12 * w, 0))
        fin_wig = 0.22 * w
    elif CLIP == "think":
        w = env(f, 0, 14, 82, 96)
        scan = math.sin(TAU * f / 48) * env(f, 10, 24, 72, 86)
        rot += Vector((0.05 * w, 0.10 * w, 0.10 * scan))
        chin = Vector((-0.30, -0.64, -0.16))
        tap = 0.02 * math.sin(TAU * f / 12) * env(f, 16, 26, 70, 80)
        hr = hr.lerp(chin, w) + Vector((0, 0, tap))
        hr_rot = hr_rot.lerp(Vector((-0.6, -0.9, 0.6)), w)
        hl = hl + Vector((-0.06, -0.06, 0.06)) * w
        ant_rot += Vector((0.0, 0.18 * w + 0.04 * scan, 0))
        fin_spread = -0.12 * w
    elif CLIP == "celebrate":
        # anticipation squash, launch with stretch, both hands up, land squash, settle
        sq = -0.10 * env(f, 0, 7, 7, 11) - 0.08 * env(f, 27, 30, 30, 38)
        st = 0.10 * env(f, 9, 13, 15, 24)
        hop = 0.28 * math.sin(math.pi * max(0.0, min(1.0, (f - 9) / 19)))
        loc += Vector((0, 0, hop))
        scl = Vector((1 - 0.5 * (sq + st), 1 - 0.5 * (sq + st), 1 + sq + st))
        w = env(f, 4, 14, 30, 46)
        hl = hl.lerp(UP_L + Vector((0.05, 0, 0.12)), w)
        hr = hr.lerp(UP_R + Vector((-0.05, 0, 0.12)), w)
        shake = 0.35 * math.sin(TAU * f / 8) * env(f, 12, 18, 28, 36)
        hl_rot = hl_rot.lerp(Vector((-0.2, 0, -0.1)), w) + Vector((0, shake, 0))
        hr_rot = hr_rot.lerp(Vector((-0.2, 0, 0.1)), w) + Vector((0, -shake, 0))
        ant_rot += Vector((-0.25 * env(f, 9, 14, 14, 24) + 0.2 * env(f, 26, 30, 30, 40), 0, 0))
        fin_wig = 0.3 * w
        rot += Vector((0, 0, 0.08 * math.sin(TAU * f / 24) * w))
    elif CLIP == "hopin":
        # three bouncy hops in from the right, leaning into travel, then a settle
        hops = [(0, 18), (18, 34), (34, 48)]
        xs = [3.0, 1.9, 0.9, 0.0]
        x = 0.0
        for i, (h0, h1) in enumerate(hops):
            if h0 <= f < h1:
                t = (f - h0) / (h1 - h0)
                x = xs[i] + (xs[i + 1] - xs[i]) * smoother(t)
                loc += Vector((0, 0, (0.34 - 0.08 * i) * math.sin(math.pi * t)))
                k = math.sin(math.pi * t)
                scl = Vector((1 - 0.04 * k, 1 - 0.04 * k, 1 + 0.08 * k))
                if t < 0.12 or t > 0.9:
                    scl = Vector((1.05, 1.05, 0.9))
        if f < 0:
            x = xs[0]
        loc += Vector((x, 0, 0))
        lean = env(f, 0, 4, 40, 54)
        rot += Vector((0, -0.18 * lean, 0.25 * lean))
        settle = 0.06 * math.sin(TAU * (f - 48) / 16) * env(f, 48, 52, 58, 70)
        scl = scl + Vector((-settle * 0.5, -settle * 0.5, settle))
        hl = hl + Vector((0.12, 0.05, 0.10)) * lean
        hr = hr + Vector((0.18, 0.05, 0.16)) * lean
        ant_rot += Vector((0, -0.3 * lean, 0)) + Vector((0, 0.15 * math.sin(TAU * f / 16) * lean, 0))
    key_obj(root, f, loc=tuple(loc), rot=tuple(rot), scale=tuple(scl))
    key_obj(handR, f, loc=tuple(hr), rot=tuple(hr_rot))
    key_obj(handL, f, loc=tuple(hl), rot=tuple(hl_rot))
    key_obj(ant, f, rot=tuple(ant_rot))
    for piv, sx in fins:
        wig = fin_wig * math.sin(TAU * f / 10 + (0 if sx > 0 else 1.6))
        key_obj(piv, f, rot=(0.05 * math.sin(ph - 1.0) + wig, 0, sx * (0.18 + fin_spread + 0.03 * math.sin(ph))))
linear_all()

# ---------------- screen track (for the live face) ----------------
scn.frame_set(0)
dg = bpy.context.evaluated_depsgraph_get()
be = body.evaluated_get(dg)
inv = body.matrix_world.inverted()
def front_y(x, z):
    o = inv @ (root.matrix_world @ Vector((x, -2, z)))
    d = (inv.to_3x3() @ (root.matrix_world.to_3x3() @ Vector((0, 1, 0)))).normalized()
    hit, loc, nrm, idx = be.ray_cast(o, d)
    return loc.y if hit else -0.5
anchors = {}
for nm, (x, z) in {"c": (0, SZ), "r": (SW / 2, SZ), "u": (0, SZ + SH / 2)}.items():
    anchors[nm] = empty("Track_" + nm, (x, front_y(x, z) - 0.02, z), root)
track = []
for f in range(T):
    scn.frame_set(f)
    row = []
    for nm in ("c", "r", "u"):
        p = world_to_camera_view(scn, cam, anchors[nm].matrix_world.translation)
        row += [round(p.x, 5), round(1 - p.y, 5)]
    track.append(row)

# ---------------- render ----------------
cycles(48)
scn.cycles.use_denoising = True
safe(scn.cycles, "film_transparent_glass", True)
resolution(1280, 800, PCT if STILL else 80)
color_management("AgX - Punchy", 0.12)
scn.render.film_transparent = True
scn.render.image_settings.file_format = "PNG"
scn.render.image_settings.color_mode = "RGBA"
os.makedirs(bpy.path.abspath(OUT), exist_ok=True)
with open(os.path.join(bpy.path.abspath(OUT), "track.json"), "w") as fh:
    json.dump({"clip": CLIP, "frames": T, "fps": 24, "w": 1280, "h": 800, "screen": {"w": SW, "h": SH}, "points": ["c", "r", "u"], "track": track}, fh)
if STILL:
    scn.frame_set(SF)
    scn.render.filepath = os.path.join(bpy.path.abspath(OUT), "still_%s_%04d.png" % (CLIP, SF))
    bpy.ops.render.render(write_still=True)
else:
    scn.render.filepath = os.path.join(bpy.path.abspath(OUT), "f_")
    bpy.ops.render.render(animation=True)
