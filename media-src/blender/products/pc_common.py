"""Helpers for the DesignLike "product in liquid" hero scenes (Blender 5.2, headless).
Builds on ../abstract/ab_common.py and ../dl_common.py. Everything is procedural:
no imported models, textures or HDRIs. Every animated value is periodic over the
loop length T, so the rendered frames close into a seamless loop."""
import bpy, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, "..", "abstract"))
sys.path.append(os.path.join(HERE, ".."))
from ab_common import *  # noqa: F401,F403
from mathutils import Vector, Matrix


def wexpr(T, k=1, phase=0.0):
    """Driver expression for an angle that turns k full times per loop."""
    return "(frame*%.8f*%d+%.5f)" % (TAU / T, k, phase)


def link(o, parent=None):
    if o.name not in bpy.context.scene.collection.objects:
        try:
            bpy.context.scene.collection.objects.link(o)
        except RuntimeError:
            pass
    if parent is not None:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if parent is not None:
        o.parent = parent
    return o


def lathe(name, prof, segs=128, mat=None, parent=None, close_top=False, close_bottom=False, smooth=True, rot0=0.0):
    """Revolves a (r, z) profile about Z. r=0 points collapse to a pole."""
    verts, faces = [], []
    rows = []
    for (r, z) in prof:
        if r <= 1e-6:
            rows.append([len(verts)])
            verts.append((0, 0, z))
        else:
            row = []
            for i in range(segs):
                a = TAU * i / segs + rot0
                row.append(len(verts))
                verts.append((r * math.cos(a), r * math.sin(a), z))
            rows.append(row)
    for j in range(len(rows) - 1):
        A, B = rows[j], rows[j + 1]
        if len(A) == 1 and len(B) == 1:
            continue
        if len(A) == 1:
            for i in range(segs):
                faces.append((A[0], B[i], B[(i + 1) % segs]))
        elif len(B) == 1:
            for i in range(segs):
                faces.append((A[i], A[(i + 1) % segs], B[0]))
        else:
            for i in range(segs):
                faces.append((A[i], A[(i + 1) % segs], B[(i + 1) % segs], B[i]))
    if close_bottom and len(rows[0]) > 1:
        faces.append(tuple(reversed(rows[0])))
    if close_top and len(rows[-1]) > 1:
        faces.append(tuple(rows[-1]))
    o = mesh_obj(name, verts, faces, mat, smooth)
    fix_normals(o, smooth)
    if parent is not None:
        o.parent = parent
    return o


def fix_normals(o, smooth=True):
    """Points every face outward (glass refracts correctly only with outward normals)."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    for p in o.data.polygons:
        p.use_smooth = smooth


def box(name, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, bevel=0.0, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.location = loc
    o.rotation_euler = rot
    if mat:
        o.data.materials.append(mat)
    if bevel:
        bm = o.modifiers.new("Bevel", "BEVEL")
        bm.width = bevel
        bm.segments = seg
        bm.limit_method = "NONE"
        safe(bm, "harden_normals", True)
    for p in o.data.polygons:
        p.use_smooth = True
    if parent is not None:
        o.parent = parent
    return o


def cyl(name, r, depth, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, parent=None, verts=96, bevel=0.0, seg=3):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.location = loc
    o.rotation_euler = rot
    if mat:
        o.data.materials.append(mat)
    if bevel:
        bm = o.modifiers.new("Bevel", "BEVEL")
        bm.width = bevel
        bm.segments = seg
        bm.limit_method = "ANGLE"
        safe(bm, "harden_normals", True)
    for p in o.data.polygons:
        p.use_smooth = True
    if parent is not None:
        o.parent = parent
    return o


def subsurf(o, levels=2):
    m = o.modifiers.new("Sub", "SUBSURF")
    m.levels = levels
    m.render_levels = levels
    return m


def metal(name, color, rough=0.18, aniso=0.0, coat=0.0):
    m = principled(name, color, rough, 1.0)
    b = m.node_tree.nodes["Principled BSDF"]
    if aniso:
        b.inputs["Anisotropic"].default_value = aniso
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    return m


def gel_material(name, tint, absorb, density, ior=1.36, film=0.0, ripple=0.06, ripple_scale=3.0, T=120, emit=None):
    """Clear gel: transmission + coloured volume absorption (thin parts pale, thick parts saturated)
    + a fine looping ripple bump (noise sampled on a circle so it closes over T)."""
    m, b = glass(name, tint, rough=0.0, ior=ior, film=film, film_ior=1.4, absorb=(absorb, density))
    nt = m.node_tree
    if ripple:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        off = nt.nodes.new("ShaderNodeCombineXYZ")
        add_driver(off.inputs[0], "default_value", "0.6*cos(%s)" % wexpr(T))
        add_driver(off.inputs[1], "default_value", "0.6*sin(%s)" % wexpr(T))
        av = nt.nodes.new("ShaderNodeVectorMath")
        av.operation = "ADD"
        nt.links.new(tc.outputs["Object"], av.inputs[0])
        nt.links.new(off.outputs[0], av.inputs[1])
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = ripple_scale
        nz.inputs["Detail"].default_value = 3.0
        nt.links.new(av.outputs[0], nz.inputs["Vector"])
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = ripple
        bump.inputs["Distance"].default_value = 0.1
        nt.links.new(nz.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    if emit:
        b.inputs["Emission Color"].default_value = (*emit[0], 1)
        b.inputs["Emission Strength"].default_value = emit[1]
    return m


def metaball_gel(name, elems, T, mat, resolution=0.03, render_resolution=0.018, threshold=0.6, parent=None):
    """A metaball 'gel'. elems: list of dicts {co, r, amp(3), k, ph, s(scale xyz)?}.
    Each element orbits its base point on a periodic Lissajous path (integer k per loop),
    so the merged surface flows and re-forms and the loop closes exactly."""
    mb = bpy.data.metaballs.new(name)
    mb.resolution = resolution
    mb.render_resolution = render_resolution
    mb.threshold = threshold
    o = bpy.data.objects.new(name, mb)
    bpy.context.scene.collection.objects.link(o)
    if parent is not None:
        o.parent = parent
    mb.materials.append(mat)
    for i, e in enumerate(elems):
        el = mb.elements.new()
        el.type = e.get("type", "BALL")
        el.radius = e["r"]
        el.co = e["co"]
        if "s" in e and el.type != "BALL":
            el.size_x, el.size_y, el.size_z = e["s"]
        if e.get("neg"):
            el.use_negative = True
        amp = e.get("amp", (0, 0, 0))
        k = e.get("k", 1)
        ph = e.get("ph", 0.0)
        for ax in range(3):
            if amp[ax]:
                fn = "sin" if ax != 1 else "cos"
                add_driver(mb, "elements[%d].co" % i, "%f + %f*%s(%s)" % (e["co"][ax], amp[ax], fn, wexpr(T, k, ph + ax * 1.7)), ax)
        if e.get("pulse"):
            add_driver(mb, "elements[%d].radius" % i, "%f*(1+%f*sin(%s))" % (e["r"], e["pulse"], wexpr(T, k, ph + 0.9)))
    return o


def backdrop(name, loc, target, w, h, inner, outer, strength=1.0, center=(0.0, 0.0), falloff=1.0):
    """A camera-visible emissive backdrop with a soft radial gradient (inner -> outer)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord")
    # Generated coords are 0..1; recentre to -1..1
    sub = nt.nodes.new("ShaderNodeVectorMath")
    sub.operation = "MULTIPLY_ADD"
    sub.inputs[1].default_value = (2, 2, 0)
    sub.inputs[2].default_value = (-1, -1, 0)
    nt.links.new(tc.outputs["Generated"], sub.inputs[0])
    sub2 = nt.nodes.new("ShaderNodeVectorMath")
    sub2.operation = "SUBTRACT"
    sub2.inputs[1].default_value = (center[0], center[1], 0)
    nt.links.new(sub.outputs[0], sub2.inputs[0])
    scl = nt.nodes.new("ShaderNodeVectorMath")
    scl.operation = "MULTIPLY"
    scl.inputs[1].default_value = (falloff * w / max(w, h), falloff * h / max(w, h), 0)
    nt.links.new(sub2.outputs[0], scl.inputs[0])
    ln = nt.nodes.new("ShaderNodeVectorMath")
    ln.operation = "LENGTH"
    nt.links.new(scl.outputs[0], ln.inputs[0])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    ramp.color_ramp.elements[0].color = (*inner, 1)
    ramp.color_ramp.elements[1].position = 1.0
    ramp.color_ramp.elements[1].color = (*outer, 1)
    nt.links.new(ln.outputs["Value"], ramp.inputs["Fac"])
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Strength"].default_value = strength
    nt.links.new(ramp.outputs["Color"], e.inputs["Color"])
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(e.outputs[0], out.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=2, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = (w / 2, h / 2, 1)
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(m)
    o.visible_shadow = False
    return o, ramp


def render_setup(W_, H_, SPP, bounces=14, clamp=5.0, seed=11):
    scn = bpy.context.scene
    resolution(W_, H_)
    cycles(SPP, gpu=True)
    scn.cycles.max_bounces = bounces
    scn.cycles.transmission_bounces = bounces
    scn.cycles.glossy_bounces = 8
    scn.cycles.diffuse_bounces = 3
    scn.cycles.volume_bounces = 1
    scn.cycles.transparent_max_bounces = 16
    safe(scn.cycles, "caustics_refractive", False)
    safe(scn.cycles, "caustics_reflective", False)
    safe(scn.cycles, "sample_clamp_indirect", clamp)
    safe(scn.cycles, "blur_glossy", 1.0)
    safe(scn.cycles, "adaptive_threshold", 0.02)
    scn.cycles.seed = seed


def parse_args(default_w=1440, default_h=810, default_spp=64):
    A = args()
    out = A[0] if A else "//out/"
    still = len(A) > 1 and A[1] == "still"
    fr = int(A[2]) if len(A) > 2 else 0
    w, h, spp = (int(A[3]), int(A[4]), int(A[5])) if len(A) > 5 else (default_w, default_h, default_spp)
    return out, still, fr, w, h, spp
