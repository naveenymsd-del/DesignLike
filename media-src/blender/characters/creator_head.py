"""Zuri: an original stylised 3D creator head for the DesignLike "creator intro" hero.
Floating head only (no neck), big glossy eyes behind round glasses, a curly puff, white earbuds,
a sly half-smile. Lit for a black page: warm key, tangerine rim lights that echo the page's orange type.

Live (Blender MCP socket): exec this file; it builds the scene in the open Blender.
Headless: blender -b -P creator_head.py -- <outdir> [frames|still] [pct]
  frames -> f_00.png ... f_24.png  head yaw sweep -26deg..+26deg (cursor-follow sprite), plus blink.png
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix, noise

TAU = math.tau
random.seed(7)


def args():
    a = sys.argv
    return a[a.index("--") + 1:] if "--" in a else []


def clear():
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for d in list(coll):
            if d.users == 0:
                coll.remove(d)


def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent is not None:
        o.parent = parent
    return o


def mat(name, color, rough=0.5, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    for k, v in kw.items():
        try:
            b.inputs[k].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
        except Exception as e:
            print("skip", k, e)
    return m


def from_bm(name, bm, m=None, parent=None, sub=2):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    link(o, parent)
    if m:
        me.materials.append(m)
    if sub:
        s = o.modifiers.new("Sub", "SUBSURF")
        s.levels = 1
        s.render_levels = sub
    return o


def sphere(name, r, loc, m, parent=None, scale=(1, 1, 1), segs=48, rings=32, sub=1):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=r)
    for v in bm.verts:
        v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2]))
    o = from_bm(name, bm, m, parent, sub)
    o.location = loc
    return o


def tube(name, pts, r, m, parent=None, taper=None, res=6, splines=None):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    for pts_i, tap in (splines or [(pts, taper)]):
        sp = cu.splines.new("BEZIER")
        sp.bezier_points.add(len(pts_i) - 1)
        for i, (bp, p) in enumerate(zip(sp.bezier_points, pts_i)):
            bp.co = p
            bp.handle_left_type = bp.handle_right_type = "AUTO"
            if tap:
                bp.radius = tap[i]
    o = bpy.data.objects.new(name, cu)
    link(o, parent)
    cu.materials.append(m)
    return o


def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def bump(p, c, r, amt):
    d = (p - Vector(c)).length
    return amt * smooth(1 - d / r)


# ------------------------------------------------------------------ build
def build():
    clear()
    scn = bpy.context.scene

    SKIN = mat("Skin", (0.42, 0.20, 0.11), 0.42, **{"Subsurface Weight": 0.35, "Subsurface Scale": 0.08, "Coat Weight": 0.15, "Coat Roughness": 0.35})
    LIP = mat("Lip", (0.30, 0.10, 0.07), 0.35, **{"Subsurface Weight": 0.3, "Subsurface Scale": 0.05})
    SCLERA = mat("Sclera", (0.92, 0.88, 0.84), 0.25, **{"Subsurface Weight": 0.2, "Subsurface Scale": 0.03})
    IRIS = mat("Iris", (0.16, 0.07, 0.025), 0.3)
    PUPIL = mat("Pupil", (0.004, 0.003, 0.003), 0.2)
    CORNEA = mat("Cornea", (1, 1, 1), 0.0, **{"Transmission Weight": 1.0, "IOR": 1.38})
    BROW = mat("Brow", (0.025, 0.012, 0.008), 0.6)
    HAIR = mat("Hair", (0.035, 0.016, 0.009), 0.38, **{"Coat Weight": 0.35, "Coat Roughness": 0.2, "Sheen Weight": 0.4, "Sheen Tint": (1.0, 0.6, 0.35)})
    FRAME = mat("Frame", (0.035, 0.012, 0.01), 0.2, **{"Coat Weight": 1.0, "Coat Roughness": 0.05})
    LENS = mat("Lens", (1, 1, 1), 0.02, **{"Transmission Weight": 1.0, "IOR": 1.2})
    BUD = mat("Earbud", (0.95, 0.95, 0.94), 0.18, **{"Coat Weight": 1.0, "Coat Roughness": 0.03})
    TEETH = mat("Teeth", (0.9, 0.86, 0.8), 0.3)

    root = bpy.data.objects.new("HeadRoot", None)
    link(root)

    # ---- skull: deformed sphere ----
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=72, radius=1.0)
    EYE_L, EYE_R = Vector((-0.38, -0.70, 0.08)), Vector((0.38, -0.70, 0.08))
    for v in bm.verts:
        p = v.co.copy()
        x, y, z = p
        p.z *= 1.06
        low = smooth(-z / 0.95)  # 0 above the equator -> 1 at the chin
        p.x *= 1.0 - 0.20 * low ** 1.8
        p.y *= 1.0 - 0.12 * low
        if y > 0:
            p.y *= 1.06
            p.z += 0.05 * y * smooth(z + 0.2)
        # jaw / chin forward and rounded
        p.y -= 0.05 * low * smooth(-y * 2)
        p.z -= 0.04 * low
        # flatter face plane
        if y < 0:
            p.y *= 1.0 - 0.07 * smooth(-y) * smooth(1 - abs(z) * 1.2)
        # cheeks
        for cx in (-0.48, 0.48):
            n = Vector((cx, -0.78, -0.28))
            p += (p - Vector((0, 0, -0.2))).normalized() * bump(p, n, 0.42, 0.07)
        # eye sockets: soft press
        for e in (EYE_L, EYE_R):
            p -= (p - Vector((0, 0, 0))).normalized() * bump(p, e + Vector((0, -0.12, 0)), 0.28, 0.06)
        # brow ridge
        for e in (EYE_L, EYE_R):
            p.y -= bump(p, e + Vector((0, -0.12, 0.27)), 0.25, 0.025)
        v.co = p
    head = from_bm("Head", bm, SKIN, root, 2)

    # ---- nose: soft button + wings ----
    sphere("Nose", 0.095, (0, -0.99, -0.2), SKIN, root, (1.1, 0.8, 0.85))
    sphere("NoseBridge", 0.05, (0, -0.93, -0.08), SKIN, root, (0.9, 0.7, 1.6))
    for sx in (-1, 1):
        sphere("NoseWing", 0.06, (0.075 * sx, -0.94, -0.23), SKIN, root, (1.0, 0.8, 0.75))

    # ---- mouth: sly half smile (raised on her left / screen right) ----
    smile = [(-0.30, -0.89, -0.44), (-0.15, -0.94, -0.48), (0.02, -0.955, -0.475), (0.19, -0.93, -0.44), (0.32, -0.86, -0.37)]
    tube("Smile", smile, 0.016, LIP, root, taper=[0.6, 1.0, 1.1, 1.0, 0.5])
    lower = [(-0.16, -0.925, -0.49), (-0.04, -0.945, -0.515), (0.08, -0.94, -0.51), (0.18, -0.915, -0.47)]
    tube("LowerLip", lower, 0.038, LIP, root, taper=[0.4, 1.0, 1.0, 0.4])
    sphere("Dimple", 0.05, (0.35, -0.85, -0.35), SKIN, root, (0.8, 0.6, 1.0))

    # ---- eyes ----
    eyes = []
    for side, c in (("L", EYE_L), ("R", EYE_R)):
        e = bpy.data.objects.new("Eye" + side, None)
        link(e, root)
        e.location = c
        sphere("Sclera" + side, 0.262, (0, 0, 0), SCLERA, e)
        sphere("Iris" + side, 0.16, (0, -0.205, 0), IRIS, e, (1, 0.42, 1), sub=2)
        sphere("Pupil" + side, 0.085, (0, -0.258, 0), PUPIL, e, (1, 0.3, 1), sub=2)
        sphere("Cornea" + side, 0.27, (0, -0.004, 0), CORNEA, e, sub=2)
        # eyelids: shells that rotate about the eye centre (x axis). 0 = relaxed, 1 = closed
        for lid, keep_top in (("Upper", True), ("Lower", False)):
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=0.285)
            kill = [v for v in bm.verts if (v.co.z < 0.0 if keep_top else v.co.z > 0.0)]
            bmesh.ops.delete(bm, geom=kill, context="VERTS")
            o = from_bm(lid + "Lid" + side, bm, SKIN, e, 2)
            sol = o.modifiers.new("Solid", "SOLIDIFY")
            sol.thickness = 0.02
            o.modifiers.move(1, 0)
            o["lid"] = lid
        eyes.append(e)

    # ---- brows: one relaxed, one cocked (sly) ----
    for sx, lift in ((-1, 0.0), (1, 0.06)):
        pts = [(sx * 0.17, -0.97, 0.43 + lift * 0.3), (sx * 0.33, -0.95, 0.50 + lift), (sx * 0.52, -0.87, 0.49 + lift * 0.8), (sx * 0.64, -0.76, 0.43 + lift * 0.4)]
        tube("Brow", pts, 0.032, BROW, root, taper=[1.0, 1.15, 0.85, 0.45])

    # ---- ears + earbuds ----
    for sx in (-1, 1):
        ear = sphere("Ear", 0.17, (0.97 * sx, 0.02, -0.02), SKIN, root, (0.45, 0.75, 1.15))
        ear.rotation_euler = (0, 0, math.radians(-18 * sx))
        sphere("EarInner", 0.08, (1.02 * sx, -0.02, -0.04), SKIN, root, (0.35, 0.7, 1.1))
        sphere("Bud", 0.072, (1.03 * sx, -0.06, -0.06), BUD, root, (1.0, 1.0, 1.0))
        tube("BudStem", [(1.06 * sx, -0.08, -0.1), (1.075 * sx, -0.09, -0.2), (1.08 * sx, -0.09, -0.3)], 0.024, BUD, root)

    # ---- glasses: rounded-square frames in red lacquer ----
    def rim(cx):
        pts = []
        for i in range(24):
            a = TAU * i / 24
            # superellipse for a soft-square frame
            ca, sa = math.cos(a), math.sin(a)
            rx = 0.285 * math.copysign(abs(ca) ** 0.7, ca)
            rz = 0.25 * math.copysign(abs(sa) ** 0.7, sa)
            x = cx + rx
            y = -1.04 + 0.06 * (rx * math.copysign(1, cx)) ** 2 * 6
            pts.append((x, y, 0.08 + rz))
        return pts
    frames = []
    for cx in (-0.38, 0.38):
        pts = rim(cx)
        o = tube("Rim", pts + [pts[0]], 0.026, FRAME, root, res=5)
        o.data.splines[0].use_cyclic_u = True
        frames.append(o)
        lens = sphere("Lens", 0.27, (cx, -1.04, 0.08), LENS, root, (1.0, 0.04, 0.9))
    tube("Bridge", [(-0.13, -1.03, 0.17), (0, -1.06, 0.2), (0.13, -1.03, 0.17)], 0.024, FRAME, root)
    for sx in (-1, 1):
        tube("Temple", [(0.62 * sx, -0.99, 0.18), (0.86 * sx, -0.72, 0.16), (1.0 * sx, -0.3, 0.13), (1.0 * sx, 0.05, 0.08)], 0.022, FRAME, root)

    # ---- hair: scalp cap + a curly puff made of helix curls ----
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=48, radius=1.035)
    kill = []
    for v in bm.verts:
        x, y, z = v.co
        if y < -0.3 and z < 0.58 + 0.12 * x * x:
            kill.append(v)
        elif y >= -0.3 and z < -0.15:
            kill.append(v)
    bmesh.ops.delete(bm, geom=kill, context="VERTS")
    for v in bm.verts:
        v.co.z *= 1.06
    from_bm("Scalp", bm, HAIR, root, 2)

    # curl centres: on an ellipsoid puff + over the scalp
    centres = []
    puff_c, puff_r = Vector((0, 0.16, 0.95)), Vector((1.12, 1.0, 0.72))
    for i in range(1100):
        u, w = random.random(), random.random()
        th, ph = TAU * u, math.acos(2 * w - 1)
        n = Vector((math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph)))
        if n.z < -0.35:
            continue
        p = puff_c + Vector((n.x * puff_r.x, n.y * puff_r.y, n.z * puff_r.z))
        p += n * 0.06 * noise.noise(p * 3.0)
        centres.append((p, n))
    for i in range(420):
        u, w = random.random(), random.random()
        th, ph = TAU * u, math.acos(2 * w - 1)
        n = Vector((math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph)))
        x, y, z = n
        if y < -0.3 and z < 0.64 + 0.12 * x * x:
            continue
        if y >= -0.3 and z < -0.1:
            continue
        centres.append((n * 1.07, n))
    splines = []
    for p, n in centres:
        n = n.normalized()
        t1 = n.cross(Vector((0.3, 0.2, 1)).normalized()).normalized()
        t2 = n.cross(t1)
        R = 0.032 + 0.014 * random.random()
        L = 0.20 + 0.10 * random.random()
        turns = 3.0 + 1.2 * random.random()
        ph0 = random.random() * TAU
        pts, tap = [], []
        steps = 22
        for k in range(steps):
            s = k / (steps - 1)
            a = ph0 + TAU * turns * s
            q = p - n * 0.08 + n * L * s + (t1 * math.cos(a) + t2 * math.sin(a)) * R * (0.8 + 0.4 * s)
            pts.append(tuple(q))
            tap.append(0.6 + 0.6 * math.sin(math.pi * s))
        splines.append((pts, tap))
    tube("Curls", None, 0.03, HAIR, root, res=3, splines=splines)
    # under-volume so gaps between curls read as hair, not skin
    sphere("PuffCore", 1.0, tuple(puff_c - Vector((0, 0, 0.04))), HAIR, root, tuple(puff_r * 0.95))

    # ---- camera + lights ----
    cd = bpy.data.cameras.new("Cam")
    cd.lens = 80
    cam = bpy.data.objects.new("Cam", cd)
    link(cam)
    cam.location = (0, -9.2, 0.35)
    cam.rotation_euler = (math.radians(90), 0, 0)
    scn.camera = cam

    def area(name, loc, size, energy, color, target=(0, 0, 0.2)):
        ld = bpy.data.lights.new(name, "AREA")
        ld.size = size
        ld.energy = energy
        ld.color = color
        o = bpy.data.objects.new(name, ld)
        link(o)
        o.location = loc
        d = Vector(target) - Vector(loc)
        o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return o
    area("Key", (-3.2, -4.5, 3.0), 3.5, 900, (1.0, 0.92, 0.84))
    area("Fill", (3.5, -4.0, -0.5), 4.0, 180, (0.85, 0.88, 1.0))
    area("RimL", (-3.0, 3.0, 1.2), 2.0, 1400, (1.0, 0.42, 0.12))
    area("RimR", (3.0, 3.0, 1.5), 2.0, 1600, (1.0, 0.48, 0.16))
    area("Top", (0, 0.5, 5.0), 2.5, 400, (1.0, 0.8, 0.6))

    w = bpy.data.worlds.get("World") or bpy.data.worlds.new("World")
    scn.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.0, 0.0, 0.0, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.0

    root.rotation_euler = (math.radians(-4), 0, 0)
    return root, eyes


def set_lids(eyes, close):
    """close 0 = relaxed (upper lid just over the iris top), 1 = shut."""
    for e in eyes:
        for c in e.children:
            if c.get("lid") == "Upper":
                c.rotation_euler = (math.radians(-38 + 92 * close), 0, 0)
            elif c.get("lid") == "Lower":
                c.rotation_euler = (math.radians(30 - 40 * close), 0, 0)


def setup_render(pct=100, samples=96):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    try:
        p = bpy.context.preferences.addons["cycles"].preferences
        p.compute_device_type = "OPTIX"
        p.get_devices()
        for d in p.devices:
            d.use = d.type == "OPTIX"
        s.cycles.device = "GPU"
    except Exception as e:
        print("gpu", e)
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.render.resolution_x = s.render.resolution_y = 820
    s.render.resolution_percentage = pct
    s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    s.view_settings.view_transform = "AgX"
    try:
        s.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass


root, eyes = build()
set_lids(eyes, 0.0)

A = args()
if bpy.app.background and A:
    out = A[0]
    mode = A[1] if len(A) > 1 else "still"
    pct = int(A[2]) if len(A) > 2 else 100
    os.makedirs(out, exist_ok=True)
    setup_render(pct, 48 if pct < 100 else 80)
    s = bpy.context.scene
    if mode == "still":
        s.render.filepath = os.path.join(out, "still.png")
        bpy.ops.render.render(write_still=True)
    else:
        N = 25
        for i in range(N):
            yaw = -26 + 52 * i / (N - 1)
            root.rotation_euler = (math.radians(-4), 0, math.radians(yaw))
            for e in eyes:  # eyes lead the head slightly
                e.rotation_euler = (0, 0, math.radians(yaw * 0.25))
            s.render.filepath = os.path.join(out, "f_%02d.png" % i)
            bpy.ops.render.render(write_still=True)
        root.rotation_euler = (math.radians(-4), 0, 0)
        for e in eyes:
            e.rotation_euler = (0, 0, 0)
        set_lids(eyes, 1.0)
        s.render.filepath = os.path.join(out, "blink.png")
        bpy.ops.render.render(write_still=True)
