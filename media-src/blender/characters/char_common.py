"""Shared helpers for the DesignLike character scripts (Blender 5.x, headless).
Re-uses ../dl_common.py and adds modelling helpers for stylised characters."""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from dl_common import *  # noqa: F401,F403
from dl_common import safe, principled

TAU = math.tau


def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent is not None:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    link(e, parent)
    e.location = loc
    return e


def from_bm(name, bm, mat=None, parent=None, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    link(o, parent)
    if mat:
        me.materials.append(mat)
    return o


def subsurf(o, levels=2, render=None):
    m = o.modifiers.new("Sub", "SUBSURF")
    m.levels = levels
    m.render_levels = render if render is not None else levels
    return m


def bevel(o, width=0.01, segments=3, angle=30):
    m = o.modifiers.new("Bevel", "BEVEL")
    m.width = width
    m.segments = segments
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(angle)
    safe(m, "harden_normals", False)
    return m


def solidify(o, t=0.02, offset=-1):
    m = o.modifiers.new("Solid", "SOLIDIFY")
    m.thickness = t
    m.offset = offset
    return m


def blob(name, radius, profile, mat=None, parent=None, rings=24, segs=40, squash_y=1.0):
    """A lathe-like smooth body. profile(t) -> radius scale at height t in [0,1] (0 = bottom).
    `radius` is (rx, rz): base horizontal radius and half height."""
    rx, hz = radius
    bm = bmesh.new()
    rows = []
    for i in range(1, rings):
        t = i / rings
        z = -math.cos(t * math.pi) * hz
        r = math.sin(t * math.pi) * rx * profile((z / hz + 1) / 2)
        row = []
        for j in range(segs):
            a = TAU * j / segs
            row.append(bm.verts.new((r * math.cos(a), r * math.sin(a) * squash_y, z)))
        rows.append(row)
    bot = bm.verts.new((0, 0, -hz))
    top = bm.verts.new((0, 0, hz))
    for i in range(len(rows) - 1):
        for j in range(segs):
            a, b = rows[i][j], rows[i][(j + 1) % segs]
            c, d = rows[i + 1][(j + 1) % segs], rows[i + 1][j]
            bm.faces.new((a, b, c, d))
    for j in range(segs):
        bm.faces.new((rows[0][(j + 1) % segs], rows[0][j], bot))
        bm.faces.new((rows[-1][j], rows[-1][(j + 1) % segs], top))
    return from_bm(name, bm, mat, parent)


def rounded_rect_pts(w, h, r, seg=10):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for s in range(seg + 1):
            a = math.radians(a0 + 90 * s / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def resample(pts, n):
    """Evenly re-spaces a closed 2D polyline to n points."""
    segs = [(pts[i], pts[(i + 1) % len(pts)]) for i in range(len(pts))]
    lens = [math.dist(a, b) for a, b in segs]
    total = sum(lens)
    out, acc, k = [], 0.0, 0
    for i in range(n):
        d = total * i / n
        while acc + lens[k] < d:
            acc += lens[k]
            k += 1
        a, b = segs[k]
        t = (d - acc) / lens[k] if lens[k] else 0
        out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def tube_curve(name, pts, radius, mat=None, parent=None, taper=None, res=8, cyclic=False):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    sp.use_cyclic_u = cyclic
    cu.bevel_depth = radius
    cu.bevel_resolution = res
    cu.use_fill_caps = True
    if taper:
        for bp, r in zip(sp.bezier_points, taper):
            bp.radius = r
    o = bpy.data.objects.new(name, cu)
    link(o, parent)
    if mat:
        cu.materials.append(mat)
    return o


def key_obj(o, f, loc=None, rot=None, scale=None):
    if loc is not None:
        o.location = loc
        o.keyframe_insert("location", frame=f)
    if rot is not None:
        o.rotation_euler = rot
        o.keyframe_insert("rotation_euler", frame=f)
    if scale is not None:
        o.scale = scale
        o.keyframe_insert("scale", frame=f)


def linear_all():
    for a in bpy.data.actions:
        try:
            curves = a.fcurves
        except AttributeError:
            curves = [fc for layer in a.layers for strip in layer.strips for bag in strip.channelbags for fc in bag.fcurves]
        for fc in curves:
            for k in fc.keyframe_points:
                k.interpolation = "LINEAR"


def area_light(name, loc, target, size, energy, color=(1, 1, 1), size_y=None):
    from dl_common import look_at
    ld = bpy.data.lights.new(name, "AREA")
    ld.shape = "RECTANGLE" if size_y else "SQUARE"
    ld.size = size
    if size_y:
        ld.size_y = size_y
    ld.energy = energy
    ld.color = color
    o = bpy.data.objects.new(name, ld)
    link(o)
    o.location = loc
    look_at(o, target)
    return o


def coat(mat, weight=0.6, rough=0.08):
    b = mat.node_tree.nodes["Principled BSDF"]
    try:
        b.inputs["Coat Weight"].default_value = weight
        b.inputs["Coat Roughness"].default_value = rough
    except Exception as e:
        print("coat skip", e)
    return mat


def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def smoother(t):
    t = max(0.0, min(1.0, t))
    return t * t * t * (t * (6 * t - 15) + 10)
