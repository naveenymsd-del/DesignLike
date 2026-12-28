"""Procedural steel dive watch (case, ceramic bezel, sunburst dial, applied indices, hands,
crown and a looped rubber strap), shared by the gel and flow hero scenes.
build_watch(loc) builds it with its dial turned towards -Y and returns (rig, watch, mats)."""
import bpy, math, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from pc_common import *


def build_watch(loc=(0.0, 0.0, 0.0), dial_color=(0.012, 0.22, 0.13), bezel_color=(0.004, 0.035, 0.026)):
    # ---------------- materials ----------------
    steel = metal("Steel", (0.80, 0.81, 0.82), rough=0.16)
    brushed = metal("Brushed", (0.78, 0.79, 0.80), rough=0.30, aniso=0.6)
    ceramic = principled("Ceramic", bezel_color, 0.22, 0.0, **{"Coat Weight": 0.6, "Coat Roughness": 0.08})
    print_white = principled("Print", (0.92, 0.94, 0.90), 0.35)
    lume = principled("Lume", (0.85, 0.95, 0.86), 0.4, **{"Emission Color": (0.55, 1.0, 0.70), "Emission Strength": 0.35})
    orange = principled("Orange", (1.0, 0.30, 0.06), 0.3, **{"Coat Weight": 0.6})
    rubber = principled("Rubber", (0.010, 0.022, 0.018), 0.42, **{"Coat Weight": 0.25, "Coat Roughness": 0.25, "Sheen Weight": 0.25})
    sapphire, _sb = glass("Sapphire", (1, 1, 1), rough=0.0, ior=1.5)
    _sb.inputs["Specular IOR Level"].default_value = 0.08  # anti-reflective coating: the dial reads through

    # sunburst dial: metallic green with circular anisotropy -> radial streak highlight
    dial = bpy.data.materials.new("Dial")
    dial.use_nodes = True
    nt = dial.node_tree
    db = nt.nodes["Principled BSDF"]
    db.inputs["Base Color"].default_value = (*dial_color, 1)
    db.inputs["Metallic"].default_value = 0.6
    db.inputs["Roughness"].default_value = 0.30
    db.inputs["Anisotropic"].default_value = 0.55
    db.inputs["Coat Weight"].default_value = 0.5
    db.inputs["Coat Roughness"].default_value = 0.05
    tg = nt.nodes.new("ShaderNodeTangent")
    tg.direction_type = "RADIAL"
    tg.axis = "Z"
    nt.links.new(tg.outputs[0], db.inputs["Tangent"])

    # ---------------- the watch (built with the dial facing +Z, then turned to the camera) ----------------
    rig = empty("Rig", loc)          # animated float / sway
    watch = empty("Watch", parent=rig)
    watch.rotation_euler = (math.radians(90 - 12), math.radians(6), math.radians(-32))

    case_prof = [(0.0, -0.17), (0.60, -0.17), (0.74, -0.165), (0.82, -0.14), (0.88, -0.09), (0.905, -0.03),
                 (0.905, 0.04), (0.89, 0.10), (0.86, 0.135), (0.78, 0.14), (0.70, 0.14), (0.70, 0.06), (0.0, 0.06)]
    lathe("Case", case_prof, 160, steel, watch)
    bez_prof = [(0.705, 0.14), (0.875, 0.14), (0.895, 0.165), (0.885, 0.205), (0.85, 0.225), (0.73, 0.225), (0.705, 0.21), (0.705, 0.14)]
    lathe("Bezel", bez_prof, 160, ceramic, watch)
    # coin-edge grip on the bezel
    for i in range(120):
        a = TAU * i / 120
        box("Grip%d" % i, (0.016, 0.03, 0.05), (0.893 * math.cos(a), 0.893 * math.sin(a), 0.18), (0, 0, a), steel, watch)
    # bezel graduations: 12 bars + 48 dots printed, a lume triangle at 12
    for i in range(60):
        a = math.pi / 2 - TAU * i / 60
        r = 0.80
        if i == 0:
            continue
        if i % 5 == 0:
            box("BzBar%d" % i, (0.075, 0.016, 0.004), (r * math.cos(a), r * math.sin(a), 0.226), (0, 0, a), print_white, watch)
        elif i < 15:
            box("BzTick%d" % i, (0.04, 0.008, 0.004), ((r + 0.015) * math.cos(a), (r + 0.015) * math.sin(a), 0.226), (0, 0, a), print_white, watch)
    tri = mesh_obj("BzTri", [(-0.045, 0.835, 0.227), (0.045, 0.835, 0.227), (0.0, 0.76, 0.227)], [(0, 1, 2)], lume, False)
    tri.parent = watch
    # crystal (slight dome)
    lathe("Crystal", [(0.0, 0.245), (0.35, 0.240), (0.60, 0.228), (0.70, 0.219), (0.75, 0.205), (0.75, 0.165), (0.0, 0.165)], 160, sapphire, watch)  # edge buried in the bezel

    # dial + chapter ring
    lathe("Dial", [(0.0, 0.065), (0.70, 0.065)], 160, dial, watch)
    lathe("Chapter", [(0.62, 0.066), (0.70, 0.066), (0.70, 0.11), (0.66, 0.09), (0.62, 0.066)], 160, brushed, watch)
    for i in range(60):
        a = math.pi / 2 - TAU * i / 60
        L = 0.035 if i % 5 == 0 else 0.018
        box("Min%d" % i, (L, 0.0045, 0.002), (0.60 * math.cos(a), 0.60 * math.sin(a), 0.067), (0, 0, a), print_white, watch)
    # applied indices: polished steel frames with lume inlay
    for i in range(12):
        a = math.pi / 2 - TAU * i / 12
        if i == 3:
            continue  # date window at 3
        if i == 0:
            for s in (-1, 1):
                off = 0.028 * s
                c = (0.47 * math.cos(a) - off * math.sin(a), 0.47 * math.sin(a) + off * math.cos(a), 0.08)
                box("Idx0%d" % s, (0.13, 0.038, 0.03), c, (0, 0, a), steel, watch, bevel=0.006)
                box("Lum0%d" % s, (0.10, 0.018, 0.004), (c[0], c[1], 0.096), (0, 0, a), lume, watch)
            continue
        big = i in (6, 9)
        L = 0.13 if big else 0.10
        c = (0.48 * math.cos(a), 0.48 * math.sin(a), 0.08)
        box("Idx%d" % i, (L, 0.05, 0.03), c, (0, 0, a), steel, watch, bevel=0.006)
        box("Lum%d" % i, (L - 0.03, 0.026, 0.004), (c[0], c[1], 0.096), (0, 0, a), lume, watch)
    # date window
    box("DateFrame", (0.11, 0.075, 0.02), (0.45, 0.0, 0.072), (0, 0, 0), steel, watch, bevel=0.005)
    box("DateDisc", (0.085, 0.055, 0.004), (0.45, 0.0, 0.083), (0, 0, 0), print_white, watch)
    # small printed wordmark blocks under 12 (abstract: two bars, no real text)
    box("Mark1", (0.16, 0.022, 0.002), (0.0, 0.30, 0.067), (0, 0, 0), print_white, watch)
    box("Mark2", (0.10, 0.012, 0.002), (0.0, 0.265, 0.067), (0, 0, 0), print_white, watch)
    box("Mark3", (0.12, 0.012, 0.002), (0.0, -0.27, 0.067), (0, 0, 0), orange, watch)


    def hand(name, length, w0, w1, tail, z, ang, mat, lumed=True):
        """A sword hand pointing +Y, rotated by ang (clockwise from 12)."""
        v = [(-w0 / 2, -tail, z), (w0 / 2, -tail, z), (w1 / 2, length * 0.82, z), (0, length, z), (-w1 / 2, length * 0.82, z)]
        v += [(x, y, z + 0.012) for (x, y, _) in v]
        f = [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5), (0, 5, 6, 1), (1, 6, 7, 2), (2, 7, 8, 3), (3, 8, 9, 4), (4, 9, 5, 0)]
        o = mesh_obj(name, v, f, mat, False)
        o.parent = watch
        o.rotation_euler = (0, 0, -ang)
        bm = o.modifiers.new("Bevel", "BEVEL")
        bm.width = 0.003
        bm.segments = 2
        if lumed:
            v2 = [(-w0 * 0.25, length * 0.18, z + 0.0125), (w0 * 0.25, length * 0.18, z + 0.0125), (w1 * 0.3, length * 0.8, z + 0.0125), (0, length * 0.9, z + 0.0125), (-w1 * 0.3, length * 0.8, z + 0.0125)]
            l = mesh_obj(name + "L", v2, [(0, 1, 2, 3, 4)], lume, False)
            l.parent = watch
            l.rotation_euler = (0, 0, -ang)
        return o


    hand("Hour", 0.36, 0.05, 0.085, 0.06, 0.112, math.radians(305), steel)       # ~10:10
    hand("Minute", 0.56, 0.04, 0.062, 0.08, 0.128, math.radians(62), steel)
    sec = hand("Second", 0.60, 0.012, 0.012, 0.16, 0.140, math.radians(200), orange, lumed=False)
    cyl("Pinion", 0.032, 0.04, (0, 0, 0.135), (0, 0, 0), steel, watch, 48)
    # crown + guards at 3 o'clock
    crown = cyl("Crown", 0.085, 0.12, (0.99, 0, 0.0), (0, math.pi / 2, 0), brushed, watch, 48, bevel=0.012)
    for i in range(36):
        a = TAU * i / 36
        box("Knurl%d" % i, (0.10, 0.012, 0.012), (1.0, 0.088 * math.cos(a), 0.088 * math.sin(a)), (a, 0, 0), steel, watch)
    for s in (-1, 1):
        box("Guard%d" % s, (0.10, 0.05, 0.14), (0.93, 0.12 * s, -0.01), (0, 0, 0), steel, watch, bevel=0.02)
    # lugs
    for sy in (-1, 1):
        for sx in (-1, 1):
            lug = box("Lug%d%d" % (sx, sy), (0.09, 0.34, 0.12), (0.27 * sx, 0.86 * sy, -0.07), (math.radians(-14 * sy), 0, 0), steel, watch, bevel=0.03)
    # strap: one oval loop behind the case, tapering, with a soft rounded section
    ry, rz, c = 1.10, 1.0, 0.478
    t0 = math.acos(1.02 / ry)
    pts = []
    N = 160
    for i in range(N + 1):
        t = t0 - (math.pi + 2 * t0) * i / N  # from the +Y lug around the back to the -Y lug
        pts.append((ry * math.cos(t), -c + rz * math.sin(t)))
    verts, faces = [], []
    prof_n = 12
    for i, (py, pz) in enumerate(pts):
        # tangent + normal in YZ
        j0, j1 = max(0, i - 1), min(N, i + 1)
        ty, tz = pts[j1][0] - pts[j0][0], pts[j1][1] - pts[j0][1]
        ln = math.hypot(ty, tz) or 1
        ny, nz = tz / ln, -ty / ln  # outward
        u = i / N
        wid = 0.50 - 0.07 * math.sin(math.pi * u)
        th = 0.075
        for k in range(prof_n):
            a = TAU * k / prof_n
            # superellipse rounded rectangle section
            ca, sa = math.cos(a), math.sin(a)
            ex = (abs(ca) ** 0.35) * (1 if ca >= 0 else -1) * wid / 2
            en = (abs(sa) ** 0.35) * (1 if sa >= 0 else -1) * th / 2
            verts.append((ex, py + ny * en, pz + nz * en))
    for i in range(N):
        for k in range(prof_n):
            a = i * prof_n + k
            b = i * prof_n + (k + 1) % prof_n
            faces.append((a, b, b + prof_n, a + prof_n))
    strap = mesh_obj("Strap", verts, faces, rubber, True)
    strap.parent = watch
    subsurf(strap, 1)
    return rig, watch, {"steel": steel, "rubber": rubber, "dial": dial}
