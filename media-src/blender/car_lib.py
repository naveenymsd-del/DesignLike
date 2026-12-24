"""Original concept EV sedan ("DL-01"), built procedurally from lofted superellipse-like sections.
No real-car design was referenced; proportions are generic sleek-sedan proportions."""
import bpy, bmesh, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from dl_common import principled, emission, safe

def interp(pts, x):
    """Monotone cubic (Catmull-Rom-ish, clamped) interpolation through (x, y) points."""
    if x <= pts[0][0]: return pts[0][1]
    if x >= pts[-1][0]: return pts[-1][1]
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]; x1, y1 = pts[i + 1]
        if x0 <= x <= x1:
            t = (x - x0) / (x1 - x0)
            ym = pts[i - 1][1] if i > 0 else y0
            yp = pts[i + 2][1] if i + 2 < len(pts) else y1
            xm = pts[i - 1][0] if i > 0 else x0 - (x1 - x0)
            xp = pts[i + 2][0] if i + 2 < len(pts) else x1 + (x1 - x0)
            m0 = (y1 - ym) / (x1 - xm) * (x1 - x0)
            m1 = (yp - y0) / (xp - x0) * (x1 - x0)
            # clamp tangents to avoid overshoot
            d = y1 - y0
            if d == 0: m0 = m1 = 0
            t2, t3 = t * t, t * t * t
            return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * m1
    return pts[-1][1]

HALF_L = 2.45
GLASS_SEGS = (6, 8)
TOP = [(-2.45, 0.66), (-2.41, 0.90), (-2.30, 1.00), (-2.05, 1.045), (-1.75, 1.07), (-1.35, 1.19), (-0.85, 1.34),
       (-0.3, 1.415), (0.25, 1.405), (0.70, 1.26), (1.10, 0.98), (1.35, 0.86), (1.8, 0.79), (2.15, 0.725), (2.36, 0.655), (2.45, 0.53)]
BOT = [(-2.45, 0.44), (-2.36, 0.30), (-2.15, 0.215), (-1.8, 0.185), (1.8, 0.18), (2.2, 0.21), (2.38, 0.29), (2.45, 0.42)]
BELT = [(-2.45, 0.64), (-2.36, 0.85), (-2.1, 0.935), (-1.4, 0.93), (0.0, 0.905), (1.1, 0.855), (1.8, 0.775), (2.25, 0.69), (2.4, 0.61), (2.45, 0.52)]
WID = [(-2.45, 0.50), (-2.42, 0.74), (-2.32, 0.88), (-2.05, 0.955), (-1.5, 0.975), (-1.1, 0.97), (0.0, 0.955), (1.1, 0.965),
       (1.5, 0.972), (1.95, 0.93), (2.25, 0.84), (2.39, 0.70), (2.45, 0.48)]
WHEELS = [(1.50, 0.85), (-1.50, 0.85)]
WR = 0.365

def section(x):
    zb, zt, belt, w = interp(BOT, x), interp(TOP, x), interp(BELT, x), interp(WID, x)
    # fender crowns over both axles and a rear haunch: the hood sits lower than the wings
    belt += 0.045 * math.exp(-((x - 1.50) / 0.42) ** 2) + 0.03 * math.exp(-((x + 1.50) / 0.50) ** 2)
    w += 0.018 * math.exp(-((x + 1.45) / 0.45) ** 2) + 0.008 * math.exp(-((x - 1.5) / 0.4) ** 2)
    belt = min(belt, zt + 0.03)
    h = max(zt - belt, 0.015)
    zm = belt - 0.36 * (belt - zb)
    gb = min(0.86 * w, 0.82)
    gr = 0.64 * min(1.0, w / 0.95)
    pts = [
        (0.0, zb),
        (0.78 * w, zb),
        (0.965 * w, zb + 0.085),
        (w, zm),
        (0.99 * w, belt),
        (0.93 * w, belt + min(h, 0.035)),
        (gb, belt + min(h, 0.05)),
        (gr + (gb - gr) * 0.30, belt + 0.80 * h),
        (gr * 0.62, belt + 0.975 * h),
        (0.0, zt),
    ]
    return pts, h

def build_body(paint, glass, trim, n=150):
    xs = []
    for i in range(n + 1):
        u = i / n
        xs.append(-HALF_L * math.cos(math.pi * u))  # cosine spacing: dense at the ends
    bm = bmesh.new()
    rings = []
    hs = []
    for x in xs:
        pts, h = section(x)
        hs.append(h)
        half = [Vector((x, y, z)) for y, z in pts]
        ring = [half[0]] + half[1:9] + [half[9]] + [Vector((v.x, -v.y, v.z)) for v in reversed(half[1:9])]
        rings.append([bm.verts.new(v) for v in ring])
    R = len(rings[0])
    faces = []
    for i in range(n):
        h = 0.5 * (hs[i] + hs[i + 1])
        for j in range(R):
            a, b = rings[i][j], rings[i][(j + 1) % R]
            c, d = rings[i + 1][(j + 1) % R], rings[i + 1][j]
            f = bm.faces.new((a, d, c, b))
            seg = j if j < 9 else (R - 1 - j)  # mirror index -> segment id 0..8
            mat = 0
            if seg in GLASS_SEGS and h > 0.16:
                mat = 1  # glass
            elif seg == 5 and h > 0.16:
                mat = 2  # DLO trim
            elif seg in (0, 1):
                mat = 2  # underside + rocker cladding
            f.material_index = mat
    # caps
    for ring, rev in ((rings[0], True), (rings[-1], False)):
        c = sum((v.co for v in ring), Vector()) / len(ring)
        cv = bm.verts.new(c)
        for j in range(R):
            a, b = ring[j], ring[(j + 1) % R]
            f = bm.faces.new((cv, b, a) if not rev else (cv, a, b))
            f.material_index = 0
    bm.normal_update()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("Body")
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    for m in (paint, glass, trim): me.materials.append(m)
    # crease along the shoulder line (ring index 4 and its mirror) for a crisp character line
    try:
        cr = me.attributes.new("crease_edge", "FLOAT", "EDGE")
        for ring_i, val in ((4, 0.6), (3, 0.35), (6, 0.5)):
            idx = {k * R + ring_i for k in range(n + 1)} | {k * R + (R - ring_i) for k in range(n + 1)}
            for e in me.edges:
                a, b = e.vertices
                if a in idx and b in idx:
                    cr.data[e.index].value = val
    except Exception as ex:
        print("crease", ex)
    o = bpy.data.objects.new("Body", me)
    bpy.context.scene.collection.objects.link(o)
    ss = o.modifiers.new("Subsurf", "SUBSURF"); ss.levels = 2; ss.render_levels = 3
    return o

def arch_cutters(body):
    cutters = []
    for wx, wy in WHEELS:
        for s in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(radius=WR + 0.055, depth=0.7, vertices=96, location=(wx, s * (wy + 0.30), WR), rotation=(math.pi / 2, 0, 0))
            c = bpy.context.active_object; c.display_type = "WIRE"; c.hide_render = True; c.name = "ArchCut"
            cutters.append(c)
    # join cutters into one
    bpy.ops.object.select_all(action="DESELECT")
    for c in cutters: c.select_set(True)
    bpy.context.view_layer.objects.active = cutters[0]
    bpy.ops.object.join()
    cut = bpy.context.active_object
    bo = body.modifiers.new("Arches", "BOOLEAN"); bo.object = cut; bo.operation = "DIFFERENCE"; bo.solver = "EXACT"
    return cut

def wheel_wells(trim_dark):
    trim_dark = principled("WellBlack", (0.003, 0.003, 0.003), 0.8)
    for wx, wy in WHEELS:
        for s in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(radius=WR + 0.05, depth=0.42, vertices=64, end_fill_type="NOTHING",
                                                location=(wx, s * (wy - 0.08), WR), rotation=(math.pi / 2, 0, 0))
            o = bpy.context.active_object; o.data.materials.append(trim_dark)
            bpy.ops.mesh.primitive_circle_add(radius=WR + 0.05, vertices=64, fill_type="NGON", location=(wx, s * (wy - 0.29), WR), rotation=(math.pi / 2, 0, 0))
            bpy.context.active_object.data.materials.append(trim_dark)

def lathe(name, profile, segs=96, mat=None):
    """profile: list of (radius, y) points; spun around the Y axis."""
    bm = bmesh.new()
    rings = []
    for k in range(segs):
        a = k / segs * math.tau
        rings.append([bm.verts.new((r * math.cos(a), y, r * math.sin(a))) for r, y in profile])
    for k in range(segs):
        r0, r1 = rings[k], rings[(k + 1) % segs]
        for j in range(len(profile) - 1):
            bm.faces.new((r0[j], r0[j + 1], r1[j + 1], r1[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    if mat: me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    return o

def build_wheel(loc, side, tire_m, rim_m, rim_dark, disc_m, caliper_m):
    root = bpy.data.objects.new("Wheel", None); bpy.context.scene.collection.objects.link(root)
    root.location = loc
    root.scale = (1, side, 1)  # mirror for the left side
    TW = 0.25
    # tyre: rounded sidewalls, flat tread
    prof = []
    ro, ri = WR, 0.262
    for k in range(13):
        a = math.pi / 2 * k / 12
        prof.append((ri + 0.012 + (ro - ri - 0.05) * (k / 12) ** 0.7 + 0.035 * math.sin(a) * 0.0, -TW / 2 + 0.03 * (1 - math.cos(a)) * 0.0 - 0.0))
    prof = [(ri + 0.01, -TW / 2 + 0.02), (ri + 0.04, -TW / 2), (ro - 0.06, -TW / 2 - 0.008), (ro - 0.025, -TW / 2 + 0.01), (ro - 0.006, -TW / 2 + 0.035),
            (ro, -TW / 2 + 0.06), (ro, TW / 2 - 0.06), (ro - 0.006, TW / 2 - 0.035), (ro - 0.025, TW / 2 - 0.01), (ro - 0.06, TW / 2 + 0.008),
            (ri + 0.04, TW / 2), (ri + 0.01, TW / 2 - 0.02)]
    tire = lathe("Tyre", prof, 128, tire_m); tire.parent = root
    # rim barrel + lip
    barrel = lathe("Barrel", [(0.262, -0.11), (0.255, -0.10), (0.245, 0.0), (0.25, 0.09), (0.262, 0.105), (0.268, 0.112), (0.262, 0.118)], 128, rim_m)
    barrel.parent = root
    # face: shallow dish with 10 aero spokes (5 twin)
    face_z = 0.10
    for k in range(10):
        a = (k // 2) / 5 * math.tau + (0.085 if k % 2 else -0.085)
        bpy.ops.mesh.primitive_cube_add(size=1)
        sp = bpy.context.active_object; sp.parent = root
        sp.scale = (0.19, 0.03, 0.04)
        r = 0.155
        sp.location = (r * math.cos(a + (0.11 if k % 2 else -0.11)) * 0 + 0.155 * math.cos(a), face_z - 0.01, 0.155 * math.sin(a))
        sp.rotation_euler = (0, -a, 0)
        # twist the spoke so it reads as an aero blade
        sp.rotation_euler.x = 0.0
        bv = sp.modifiers.new("Bevel", "BEVEL"); bv.width = 0.008; bv.segments = 3
        sp.data.materials.append(rim_m)
        bpy.ops.object.shade_smooth()
    # outer face ring and hub
    ring = lathe("FaceRing", [(0.262, face_z + 0.012), (0.235, face_z + 0.02), (0.225, face_z + 0.0), (0.24, face_z - 0.02)], 128, rim_m); ring.parent = root
    hub = lathe("Hub", [(0.0, face_z + 0.028), (0.05, face_z + 0.026), (0.065, face_z + 0.012), (0.07, face_z - 0.03)], 64, rim_dark); hub.parent = root
    # lug nuts
    for k in range(5):
        a = k / 5 * math.tau
        bpy.ops.mesh.primitive_cylinder_add(radius=0.009, depth=0.02, vertices=6, location=(0.085 * math.cos(a), face_z + 0.012, 0.085 * math.sin(a)), rotation=(math.pi / 2, 0, 0))
        ln = bpy.context.active_object; ln.parent = root; ln.data.materials.append(rim_m)
    # brake disc + caliper
    disc = lathe("Disc", [(0.08, -0.02), (0.19, -0.02), (0.19, 0.012), (0.08, 0.012)], 96, disc_m); disc.parent = root
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0.13, 0.03, 0.12))
    cal = bpy.context.active_object; cal.parent = root; cal.scale = (0.11, 0.05, 0.065); cal.rotation_euler = (0, -0.75, 0)
    bv = cal.modifiers.new("Bevel", "BEVEL"); bv.width = 0.015; bv.segments = 4
    cal.data.materials.append(caliper_m)
    # inner dark backing so we never see through the spokes into nothing
    back = lathe("RimBack", [(0.0, -0.05), (0.25, -0.05)], 64, rim_dark); back.parent = root
    return root

def raycast_strip(body, name, ys, z, from_front, mat, height=0.016, offset=0.004):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = body.evaluated_get(dg)
    me = ev.to_mesh()
    bvh = BVHTree.FromPolygons([body.matrix_world @ v.co for v in me.vertices], [p.vertices for p in me.polygons])
    ev.to_mesh_clear()
    pts = []
    for y in ys:
        o = Vector((4.0 if from_front else -4.0, y, z))
        d = Vector((-1 if from_front else 1, 0, 0))
        hit, nrm, idx, dist = bvh.ray_cast(o, d)
        if hit is not None:
            pts.append((hit, nrm))
    bm = bmesh.new()
    prev = None
    for p, nn in pts:
        up = Vector((0, 0, 1))
        a = bm.verts.new(p + nn * offset + up * height / 2)
        b = bm.verts.new(p + nn * offset - up * height / 2)
        a2 = bm.verts.new(p + nn * (offset + 0.006) + up * height / 2)
        b2 = bm.verts.new(p + nn * (offset + 0.006) - up * height / 2)
        if prev:
            bm.faces.new((prev[0], prev[1], b, a)); bm.faces.new((prev[2], a2, b2, prev[3]))
            bm.faces.new((prev[0], a, a2, prev[2])); bm.faces.new((prev[1], prev[3], b2, b))
        prev = (a, b, a2, b2)
    me2 = bpy.data.meshes.new(name); bm.to_mesh(me2); bm.free()
    me2.materials.append(mat)
    o = bpy.data.objects.new(name, me2); bpy.context.scene.collection.objects.link(o)
    return o, bvh

def side_line(body, name, pts_xz, mat, width=0.005, depth=0.004):
    """Panel gap / slot: thin dark strip projected onto both flanks along an (x, z) path."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = body.evaluated_get(dg); me = ev.to_mesh()
    bvh = BVHTree.FromPolygons([body.matrix_world @ v.co for v in me.vertices], [p.vertices for p in me.polygons])
    ev.to_mesh_clear()
    objs = []
    for s in (-1, 1):
        hits = []
        for x, z in pts_xz:
            h = bvh.ray_cast(Vector((x, s * 3.0, z)), Vector((0, -s, 0)))
            if h[0] is not None: hits.append(h[:2])
        bm = bmesh.new(); prev = None
        for i, (p, nn) in enumerate(hits):
            q = hits[min(i + 1, len(hits) - 1)][0] - hits[max(i - 1, 0)][0]
            if q.length < 1e-6: continue
            side = q.normalized().cross(nn).normalized()
            a = bm.verts.new(p + nn * 0.0012 + side * width / 2); b = bm.verts.new(p + nn * 0.0012 - side * width / 2)
            if prev: bm.faces.new((prev[0], prev[1], b, a))
            prev = (a, b)
        me2 = bpy.data.meshes.new(name); bm.to_mesh(me2); bm.free(); me2.materials.append(mat)
        o = bpy.data.objects.new(name, me2); bpy.context.scene.collection.objects.link(o); objs.append(o)
    return objs

def car_materials(paint_color, metal=0.85, rough=0.32):
    paint = principled("Paint", paint_color, rough, metal, **{"Coat Weight": 1.0, "Coat Roughness": 0.03})
    glass = principled("Glass", (0.002, 0.0025, 0.003), 0.04, 0.0, **{"Specular IOR Level": 0.22})
    trim = principled("Trim", (0.006, 0.006, 0.007), 0.45, 0.0)
    tire = principled("Tyre", (0.010, 0.010, 0.010), 0.7)
    rim = principled("Rim", (0.22, 0.225, 0.23), 0.2, 1.0)
    rim_dark = principled("RimDark", (0.02, 0.02, 0.022), 0.4, 0.6)
    disc = principled("Disc", (0.35, 0.35, 0.35), 0.35, 1.0)
    caliper = principled("Caliper", (0.75, 0.58, 0.36), 0.35, 0.3)
    light, light_em = emission("LightBar", (1.0, 0.96, 0.9), 22.0)
    tail, tail_em = emission("TailBar", (1.0, 0.05, 0.03), 10.0)
    return dict(paint=paint, glass=glass, trim=trim, tire=tire, rim=rim, rim_dark=rim_dark, disc=disc,
                caliper=caliper, light=light, light_em=light_em, tail=tail, tail_em=tail_em)

def build_car(paint_color, metal=0.85, rough=0.32, wheels=True):
    M = car_materials(paint_color, metal, rough)
    body = build_body(M["paint"], M["glass"], M["trim"])
    arch_cutters(body)
    wheel_wells(M["trim"])
    ys = [(-0.80 + 1.60 * k / 80) for k in range(81)]
    lb, bvh = raycast_strip(body, "FrontLightBar", ys, 0.625, True, M["light"], 0.013)
    # second thinner signature line below, broken in the middle
    ys2 = [y for y in [(-0.74 + 1.48 * k / 60) for k in range(61)]]
    raycast_strip(body, "FrontLightBar2", [y for y in ys2 if y <= -0.18], 0.59, True, M["light"], 0.006)
    raycast_strip(body, "FrontLightBar3", [y for y in ys2 if y >= 0.18], 0.59, True, M["light"], 0.006)
    raycast_strip(body, "TailBar", [(-0.88 + 1.76 * k / 80) for k in range(81)], 0.965, False, M["tail"], 0.02)
    # lower front intake and rear diffuser in satin black
    raycast_strip(body, "Intake", [(-0.62 + 1.24 * k / 60) for k in range(61)], 0.36, True, M["trim"], 0.12, 0.001)
    raycast_strip(body, "Diffuser", [(-0.7 + 1.4 * k / 60) for k in range(61)], 0.36, False, M["trim"], 0.14, 0.001)
    # camera-pod mirrors
    for s in (-1, 1):
        hit = bvh.ray_cast(Vector((1.02, s * 2.0, 0.97)), Vector((0, -s, 0)))[0]
        if hit is not None:
            bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=16, location=hit + Vector((-0.02, s * 0.08, 0.02)))
            mo = bpy.context.active_object; mo.scale = (0.075, 0.05, 0.025); mo.rotation_euler = (0, 0, s * 0.15)
            mo.data.materials.append(M["paint"]); bpy.ops.object.shade_smooth()
            bpy.ops.mesh.primitive_cylinder_add(radius=0.012, depth=0.08, location=hit + Vector((-0.01, s * 0.03, 0.01)), rotation=(math.pi / 2, 0, 0))
            bpy.context.active_object.data.materials.append(M["trim"])
    gap = principled("Gap", (0.002, 0.002, 0.002), 0.6)
    def vline(x0, x1, z0, z1, n=40):
        return [(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n) for k in range(n + 1)]
    side_line(body, "GapA", vline(1.06, 0.98, 0.93, 0.25), gap)        # front door leading edge
    side_line(body, "GapB", vline(0.02, 0.0, 0.95, 0.24), gap)         # B line
    side_line(body, "GapC", [(-1.05 + 0.25 * math.sin(k / 40 * math.pi / 2), 0.96 - 0.70 * k / 40) for k in range(41)], gap)  # rear door
    side_line(body, "GapSill", vline(1.02, -1.02, 0.255, 0.255), gap)
    hand = principled("Handle", (0.03, 0.03, 0.032), 0.25, 1.0)
    side_line(body, "HandleF", vline(0.38, 0.18, 0.83, 0.835, 10), hand, 0.018)
    side_line(body, "HandleR", vline(-0.55, -0.75, 0.84, 0.845, 10), hand, 0.018)
    if wheels:
        for wx, wy in WHEELS:
            for s in (-1, 1):
                build_wheel((wx, s * wy, WR), s, M["tire"], M["rim"], M["rim_dark"], M["disc"], M["caliper"])
    return body, M

# ---------------------------------------------------------------- interior
def rbox(name, size, loc, mat, bevel=0.03, rot=(0, 0, 0), segs=5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    m = o.modifiers.new("Bevel", "BEVEL"); m.width = bevel; m.segments = segs
    o.modifiers.new("Sub", "SUBSURF").levels = 1
    o.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return o

def leather(name, col):
    m = principled(name, col, 0.42, **{"Sheen Weight": 0.2})
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.inputs["Scale"].default_value = 9; wv.bands_direction = "X"
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 300
    mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "ADD"
    sq = nt.nodes.new("ShaderNodeMath"); sq.operation = "POWER"; sq.inputs[1].default_value = 6
    nt.links.new(wv.outputs["Fac"], sq.inputs[0])
    sc = nt.nodes.new("ShaderNodeMath"); sc.operation = "MULTIPLY"; sc.inputs[1].default_value = 0.08
    nt.links.new(nz.outputs["Fac"], sc.inputs[0])
    nt.links.new(sq.outputs[0], mx.inputs[0]); nt.links.new(sc.outputs[0], mx.inputs[1])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.35; bp.invert = True
    nt.links.new(mx.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m

def seat(x, y, mat, trim, z0=0.34, w=0.52, back_tilt=0.28):
    rbox("Cushion", (0.5, w * 0.72, 0.11), (x, y, z0 + 0.12), mat, 0.04)
    for s in (-1, 1):
        rbox("Bolster", (0.48, 0.09, 0.15), (x, y + s * w * 0.42, z0 + 0.14), mat, 0.04)
    bx = x - 0.27
    rbox("Back", (0.12, w * 0.72, 0.6), (bx - 0.05, y, z0 + 0.5), mat, 0.045, rot=(0, -back_tilt, 0))
    for s in (-1, 1):
        rbox("BackBolster", (0.14, 0.09, 0.5), (bx - 0.03, y + s * w * 0.42, z0 + 0.46), mat, 0.04, rot=(0, -back_tilt, 0))
    rbox("Headrest", (0.1, w * 0.5, 0.18), (bx - 0.17, y, z0 + 0.92), mat, 0.045, rot=(0, -back_tilt, 0))
    rbox("SeatBase", (0.42, w * 0.6, 0.08), (x - 0.02, y, z0 + 0.03), trim, 0.02)

def steering_wheel(loc, tilt, mat, accent):
    root = bpy.data.objects.new("Wheel", None); bpy.context.scene.collection.objects.link(root)
    root.location = loc; root.rotation_euler = (0, tilt, 0)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.175, minor_radius=0.018, major_segments=96, minor_segments=16, rotation=(0, math.pi / 2, 0))
    r = bpy.context.active_object; r.parent = root; r.data.materials.append(mat); r.scale = (1, 1, 0.88)
    bpy.ops.object.shade_smooth()
    for a in (0, math.pi * 0.62, -math.pi * 0.62):
        bpy.ops.mesh.primitive_cube_add(size=1)
        sp = bpy.context.active_object; sp.parent = root; sp.scale = (0.02, 0.16, 0.03)
        sp.location = (0, -0.08 * math.sin(a + math.pi / 2) * 0 + 0.08 * math.cos(a + math.pi / 2), -0.08 * math.sin(a + math.pi / 2))
        sp.rotation_euler = (a, 0, 0)
        sp.data.materials.append(accent); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=0.05, vertices=48, rotation=(0, math.pi / 2, 0))
    hub = bpy.context.active_object; hub.parent = root; hub.data.materials.append(accent); bpy.ops.object.shade_smooth()
    return root

def screen_mat(name, a, b, strength=2.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord")
    gr = nt.nodes.new("ShaderNodeTexGradient")
    nt.links.new(tc.outputs["UV"], gr.inputs["Vector"])
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3
    nt.links.new(tc.outputs["UV"], nz.inputs["Vector"])
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
    mx.inputs[6].default_value = (*a, 1); mx.inputs[7].default_value = (*b, 1)
    fac = nt.nodes.new("ShaderNodeMath"); fac.operation = "MULTIPLY"
    nt.links.new(gr.outputs["Fac"], fac.inputs[0]); nt.links.new(nz.outputs["Fac"], fac.inputs[1])
    nt.links.new(fac.outputs[0], mx.inputs[0])
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = strength
    nt.links.new(mx.outputs[2], em.inputs["Color"])
    gl = nt.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.05
    gl.inputs["Color"].default_value = (0.04, 0.04, 0.045, 1)
    ad = nt.nodes.new("ShaderNodeAddShader")
    nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(gl.outputs[0], ad.inputs[1])
    nt.links.new(ad.outputs[0], nt.nodes.new("ShaderNodeOutputMaterial").inputs[0])
    return m

def build_interior(seat_col=(0.42, 0.24, 0.13)):
    lea = leather("Leather", seat_col)
    dark = principled("CabinDark", (0.02, 0.02, 0.022), 0.5)
    carpet = principled("Carpet", (0.03, 0.028, 0.026), 0.95, **{"Sheen Weight": 0.5})
    walnut = principled("Walnut", (0.16, 0.08, 0.035), 0.35, **{"Coat Weight": 0.6})
    alu = principled("Alu", (0.6, 0.6, 0.62), 0.25, 1.0)
    amb, amb_em = emission("Ambient", (1.0, 0.62, 0.32), 6.0)
    # floor tub
    rbox("Floor", (2.7, 1.62, 0.06), (-0.05, 0, 0.29), carpet, 0.02)
    for x in (0.08,):
        for y in (0.38, -0.38):
            seat(x, y, lea, dark)
    for y in (0.4, -0.4):
        seat(-1.02, y, lea, dark, w=0.5, back_tilt=0.36)
    rbox("Parcel", (0.95, 1.62, 0.05), (-1.82, 0, 0.86), carpet, 0.02)
    rbox("RearCentre", (0.45, 0.32, 0.1), (-1.0, 0, 0.45), lea, 0.03)
    # centre console with walnut top and alu edge
    rbox("Console", (1.05, 0.24, 0.24), (0.38, 0, 0.44), dark, 0.05)
    rbox("ConsoleTop", (0.95, 0.2, 0.02), (0.38, 0, 0.57), walnut, 0.008)
    rbox("Pad", (0.16, 0.12, 0.006), (0.62, 0, 0.583), principled("PadGlass", (0.01, 0.01, 0.012), 0.05), 0.004)
    # dashboard: one long sweep with walnut band and an ambient line
    rbox("Dash", (0.32, 1.62, 0.16), (1.02, 0, 0.78), dark, 0.06)
    rbox("DashWood", (0.02, 1.5, 0.05), (0.865, 0, 0.75), walnut, 0.006)
    rbox("DashGlow", (0.006, 1.5, 0.006), (0.86, 0, 0.72), amb, 0.002)
    for s in (-1, 1):
        rbox("Door", (1.9, 0.07, 0.42), (-0.25, s * 0.79, 0.62), dark, 0.03)
        rbox("DoorWood", (1.6, 0.02, 0.05), (-0.25, s * 0.755, 0.76), walnut, 0.006)
        rbox("DoorGlow", (1.6, 0.006, 0.006), (-0.25, s * 0.752, 0.73), amb, 0.002)
        rbox("Armrest", (0.5, 0.08, 0.04), (0.0 if True else 0, s * 0.74, 0.62), lea, 0.015)
    scr = screen_mat("Screen", (0.002, 0.003, 0.006), (0.09, 0.05, 0.025), 0.35)
    rbox("CentreScreen", (0.02, 0.42, 0.24), (0.86, 0, 0.98), scr, 0.008, rot=(0, -0.25, 0))
    rbox("DriverDisplay", (0.02, 0.26, 0.08), (0.92, 0.38, 0.9), scr, 0.006, rot=(0, -0.35, 0))
    steering_wheel((0.62, 0.38, 0.82), -0.45, lea, alu)
    return amb_em
