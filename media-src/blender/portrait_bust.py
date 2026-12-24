"""Sculpted bust portraits of fictional adults (MPFB/MakeHuman CC0 base mesh, re-sculpted procedurally).
Usage: blender -b -y -P portrait_bust.py -- <amber|crimson> <out.png> [bg]
  amber   : dark bronze bust, black hoodie (hood down), sunglasses, amber rim light, gaze up-left
  crimson : white marble bust, sculpted curls, black ribbed tank top, red/orange gel light, gaze right
  bg      : render on a designed backdrop instead of transparent"""
import bpy, bmesh, math, random, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from dl_common import *
from mathutils import Vector, Matrix, noise

A = args()
KIND = A[0] if A else "amber"
OUT = A[1] if len(A) > 1 else "//bust.png"
BG = len(A) > 2 and A[2] == "bg"
random.seed(5 if KIND == "amber" else 9)
reset()
scn = bpy.context.scene
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

d = TargetService.get_default_macro_info_dict()
d.update(gender=1.0, age=0.5, muscle=0.66 if KIND == "amber" else 0.72, weight=0.42, proportions=0.7)
d["race"] = {"asian": 0.45, "caucasian": 0.35, "african": 0.20} if KIND == "amber" else {"asian": 0.1, "caucasian": 0.25, "african": 0.65}
h = HumanService.create_human(macro_detail_dict=d, scale=0.1)

def centroid(obj, group, thresh=0.5):
    gi = obj.vertex_groups[group].index
    pts = [obj.matrix_world @ v.co for v in obj.data.vertices for g in v.groups if g.group == gi and g.weight > thresh]
    return sum(pts, Vector()) / len(pts)

# evaluate shape keys first so landmarks use the final shape
dg = bpy.context.evaluated_depsgraph_get()
me_eval = bpy.data.meshes.new_from_object(h.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
tmp = bpy.data.objects.new("tmp", me_eval); scn.collection.objects.link(tmp)
for vg in h.vertex_groups:
    tmp.vertex_groups.new(name=vg.name)
# the evaluated mesh keeps vertex order (mask modifier was applied though) -> rebuild from shape-key-evaluated coords instead
bpy.data.objects.remove(tmp)
h.modifiers.clear()
key = h.data.shape_keys
coords = None
# bake shape keys into base coords
if key:
    h.shape_key_add(name="mix", from_mix=True)
    mix = key.key_blocks["mix"]
    coords = [Vector(p.co) for p in mix.data]
    h.shape_key_clear()
    for v, c in zip(h.data.vertices, coords):
        v.co = c
neck = centroid(h, "joint-neck"); head_j = centroid(h, "joint-head")
eyeL = centroid(h, "helper-l-eye"); eyeR = centroid(h, "helper-r-eye")
shL = centroid(h, "joint-l-shoulder"); shR = centroid(h, "joint-r-shoulder")
scalp_gi = h.vertex_groups["scalp"].index
print("LANDMARKS neck", neck, "head", head_j, "eyes", eyeL, eyeR, "sh", shL, shR)
# keep only the body (drop helper geometry)
body_gi = h.vertex_groups["body"].index
bm = bmesh.new(); bm.from_mesh(h.data)
dl = bm.verts.layers.deform.active
scalp = []
kill = []
for v in bm.verts:
    w = v[dl].get(body_gi, 0.0)
    if w < 0.5:
        kill.append(v)
    elif v[dl].get(scalp_gi, 0.0) > 0.5:
        scalp.append((v.co.copy(), v.normal.copy()))
bmesh.ops.delete(bm, geom=kill, context="VERTS")
bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=24)
bm.to_mesh(h.data); bm.free()
for p in h.data.polygons: p.use_smooth = True
h.name = "Bust"
for vg in list(h.vertex_groups): h.vertex_groups.remove(vg)
# classical bust cut: intersect with a smooth egg so the shoulders and chest end in clean curves
bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=1, location=(0, -0.01, shL.z + 0.15))
egg = bpy.context.active_object; egg.scale = (abs(shL.x) * 0.94, 0.24, 0.55)
bpy.context.view_layer.objects.active = h
bo = h.modifiers.new("Egg", "BOOLEAN"); bo.object = egg; bo.operation = "INTERSECT"; bo.solver = "EXACT"
bpy.ops.object.modifier_apply(modifier="Egg")
bpy.data.objects.remove(egg)
# keep the head whole (the egg only shapes the torso)


# eyes for the statue (blank, sculpted) -- covered by glasses on amber
EYE_R = (eyeL - eyeR).length * 0.19
for c in (eyeL, eyeR):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=EYE_R, segments=48, ring_count=24, location=c + Vector((0, 0.004, 0)))
    e = bpy.context.active_object; e.name = "Eye"; bpy.ops.object.shade_smooth()

# ------------- head turn: rotate everything above the neck around the neck joint -------------
if KIND == "amber":
    yaw, pitch, roll = math.radians(-24), math.radians(-14), math.radians(5)
else:
    yaw, pitch, roll = math.radians(30), math.radians(4), math.radians(-3)
R = (Matrix.Rotation(yaw, 4, "Z") @ Matrix.Rotation(pitch, 4, "X") @ Matrix.Rotation(roll, 4, "Y"))
piv = neck + Vector((0, 0.01, 0.0))
def twist(p, full=False):
    t = 1.0 if full else min(1, max(0, (p.z - (piv.z - 0.03)) / 0.10))
    t = t * t * (3 - 2 * t)
    if t <= 0: return p
    q = (R @ (p - piv).to_4d()).to_3d() + piv
    return p.lerp(q, t)

# ------------- materials -------------
if KIND == "amber":
    skin = principled("Bronze", (0.16, 0.085, 0.045), 0.36, 0.75)
    nt = skin.node_tree; sb = nt.nodes["Principled BSDF"]
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 180; nz.inputs["Detail"].default_value = 8
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.08
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], sb.inputs["Normal"])
    nz2 = nt.nodes.new("ShaderNodeTexNoise"); nz2.inputs["Scale"].default_value = 9
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[3].default_value = 0.28; mr.inputs[4].default_value = 0.46
    nt.links.new(nz2.outputs["Fac"], mr.inputs[0]); nt.links.new(mr.outputs[0], sb.inputs["Roughness"])
else:
    skin = principled("Marble", (0.80, 0.78, 0.75), 0.3, 0.0, **{"Subsurface Weight": 0.2, "Subsurface Scale": 0.006})
    nt = skin.node_tree; sb = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 6; nz.inputs["Detail"].default_value = 10; nz.inputs["Distortion"].default_value = 2.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    rp = nt.nodes.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position = 0.495; rp.color_ramp.elements[0].color = (0.80, 0.78, 0.75, 1)
    rp.color_ramp.elements[1].position = 0.505; rp.color_ramp.elements[1].color = (0.70, 0.68, 0.66, 1)
    e3 = rp.color_ramp.elements.new(0.52); e3.color = (0.80, 0.78, 0.75, 1)
    nt.links.new(nz.outputs["Fac"], rp.inputs[0]); nt.links.new(rp.outputs[0], sb.inputs["Base Color"])
    nzb = nt.nodes.new("ShaderNodeTexNoise"); nzb.inputs["Scale"].default_value = 400
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.04
    nt.links.new(nzb.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], sb.inputs["Normal"])
h.data.materials.clear()
h.data.materials.append(skin)
for p in h.data.polygons: p.material_index = 0
for o in scn.objects:
    if o.name.startswith("Eye"): o.data.materials.append(skin)

fabric = principled("Cotton", (0.008, 0.008, 0.009), 0.8, **{"Sheen Weight": 0.25, "Sheen Roughness": 0.5})
nt = fabric.node_tree; fb = nt.nodes["Principled BSDF"]
tcf = nt.nodes.new("ShaderNodeTexCoord")
if KIND == "crimson":
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.inputs["Scale"].default_value = 140; wv.bands_direction = "X"
    nt.links.new(tcf.outputs["Object"], wv.inputs["Vector"])
    bpf = nt.nodes.new("ShaderNodeBump"); bpf.inputs["Strength"].default_value = 0.35
    nt.links.new(wv.outputs["Fac"], bpf.inputs["Height"]); nt.links.new(bpf.outputs[0], fb.inputs["Normal"])
else:
    nzf = nt.nodes.new("ShaderNodeTexNoise"); nzf.inputs["Scale"].default_value = 900; nzf.inputs["Detail"].default_value = 4
    nt.links.new(tcf.outputs["Object"], nzf.inputs["Vector"])
    bpf = nt.nodes.new("ShaderNodeBump"); bpf.inputs["Strength"].default_value = 0.25
    nt.links.new(nzf.outputs["Fac"], bpf.inputs["Height"]); nt.links.new(bpf.outputs[0], fb.inputs["Normal"])

# ------------- garments (built from the body surface, before the head turn) -------------
def garment(name, keep, offset, smooth_iter, wrinkle=0.0, solid=0.006):
    bm = bmesh.new(); bm.from_mesh(h.data)
    bm.normal_update()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f.calc_center_median())], context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    for v in bm.verts:
        n = noise.fractal(v.co * 18, 0.6, 2.0, 3) if wrinkle else 0
        v.co += v.normal * (offset + wrinkle * n)
    for _ in range(smooth_iter):
        bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    for _ in range(14):  # relax jagged hem lines
        bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if v.is_boundary], factor=0.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); scn.collection.objects.link(o); me.materials.append(fabric)
    so = o.modifiers.new("Solid", "SOLIDIFY"); so.thickness = solid; so.offset = 1
    o.modifiers.new("Sub", "SUBSURF").levels = 1
    return o

nz_ = neck.z
if KIND == "amber":
    face_c = Vector((0, eyeL.y, eyeL.z - 0.035))
    def cowl(c):
        # everything above the cut except an oval face opening
        fx, fz = c.x / 0.068, (c.z - face_c.z) / 0.105
        in_face = (fx * fx + fz * fz) < 1.0 and c.y < face_c.y + 0.07
        return not in_face
    def cowl_offset(v):
        up = min(1, max(0, (v.co.z - (neck.z + 0.02)) / 0.12))
        return 0.026 + 0.04 * up
    bm = bmesh.new(); bm.from_mesh(h.data); bm.normal_update()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not cowl(f.calc_center_median())], context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    for v in bm.verts:
        v.co += v.normal * cowl_offset(v)
    for _ in range(60):
        bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=0.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    for _ in range(6):
        bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if v.is_boundary], factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    # soft vertical folds on the torso, a few creases across the hood
    bm.normal_update()
    for v in bm.verts:
        fold = noise.noise(Vector((v.co.x * 14, v.co.y * 14, v.co.z * 3)))
        amt = 0.007 if v.co.z < neck.z - 0.02 else 0.0025
        v.co += v.normal * amt * fold
    # roll the face-opening edge outward like a hood hem
    for v in bm.verts:
        if v.is_boundary and v.co.z > neck.z:
            v.co += v.normal * 0.012 + Vector((0, -0.012, 0))
    me = bpy.data.meshes.new("Hoodie"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    hoodie = bpy.data.objects.new("Hoodie", me); scn.collection.objects.link(hoodie); me.materials.append(fabric)
    so = hoodie.modifiers.new("Solid", "SOLIDIFY"); so.thickness = 0.008; so.offset = 1
    hoodie.modifiers.new("Sub", "SUBSURF").levels = 2
    # the garment now carries the torso: drop the bronze body under it (keeps neck + head)
    bm = bmesh.new(); bm.from_mesh(h.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z < neck.z - 0.045 or (abs(f.calc_center_median().x) > 0.085 and f.calc_center_median().z < neck.z + 0.04)], context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bm.to_mesh(h.data); bm.free()
    # drawstrings
    metal = principled("Aglet", (0.75, 0.72, 0.68), 0.25, 1.0)
    for s in (-1, 1):
        cu = bpy.data.curves.new("String", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0032; cu.bevel_resolution = 3
        sp = cu.splines.new("BEZIER"); sp.bezier_points.add(1)
        a0 = Vector((neck.x + s * 0.04, neck.y - 0.11, nz_ + 0.0)); a1 = a0 + Vector((s * 0.01, -0.035, -0.2))
        sp.bezier_points[0].co = a0; sp.bezier_points[0].handle_right = a0 + Vector((0, -0.03, -0.05)); sp.bezier_points[0].handle_left = a0 + Vector((0, 0.02, 0.03))
        sp.bezier_points[1].co = a1; sp.bezier_points[1].handle_left = a1 + Vector((0, -0.01, 0.06)); sp.bezier_points[1].handle_right = a1 + Vector((0, 0, -0.03))
        so_ = bpy.data.objects.new("String", cu); scn.collection.objects.link(so_); cu.materials.append(fabric)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.0045, depth=0.028, vertices=16, location=a1 + Vector((0, 0, -0.014)))
        bpy.context.active_object.data.materials.append(metal)
else:
    sx_ = abs(shL.x)
    def tank(c):
        ax = abs(c.x)
        if ax < 0.05 and c.y < neck.y - 0.02 and c.z > nz_ - 0.15:
            return False  # scoop neckline
        if 0.05 < ax < 0.10 and c.z < nz_ + 0.005:
            return True   # straps over the trapezius
        if c.z > nz_ - 0.11:
            return False
        if c.y > neck.y + 0.03 and c.z > nz_ - 0.14 and ax < 0.06:
            return False  # back scoop
        return ax < sx_ * 0.70 - max(0, c.z - (nz_ - 0.20)) * 0.8
    garment("Tank", tank, 0.0045, 2, 0.0, 0.003)

# ------------- sunglasses (amber) -------------
glass_objs = []
if KIND == "amber":
    frame = principled("Acetate", (0.01, 0.01, 0.011), 0.12, 0.0, **{"Coat Weight": 1.0})
    lens = principled("Lens", (0.002, 0.002, 0.002), 0.04, 0.0, **{"Specular IOR Level": 0.25})
    lnt = lens.node_tree; lb_ = lnt.nodes["Principled BSDF"]
    ltc = lnt.nodes.new("ShaderNodeTexCoord"); lsep = lnt.nodes.new("ShaderNodeSeparateXYZ")
    lnt.links.new(ltc.outputs["Generated"], lsep.inputs[0])
    lrp = lnt.nodes.new("ShaderNodeValToRGB")
    lrp.color_ramp.elements[0].position = 0.45; lrp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1); lrp.color_ramp.elements[1].position = 1.0; lrp.color_ramp.elements[1].color = (1.0, 0.38, 0.08, 1)
    lnt.links.new(lsep.outputs[0], lrp.inputs[0])
    lnt.links.new(lrp.outputs[0], lb_.inputs["Emission Color"]); lb_.inputs["Emission Strength"].default_value = 0.22
    ipd = (eyeL - eyeR).length
    for c, s in ((eyeL, 1), (eyeR, -1)):
        lc = c + Vector((s * 0.004, -0.026, -0.002))
        w, hh, r = ipd * 0.92, ipd * 0.66, ipd * 0.26
        pts = []
        for corner, (cx, cz) in enumerate([(w / 2 - r, hh / 2 - r), (-w / 2 + r, hh / 2 - r), (-w / 2 + r, -hh / 2 + r), (w / 2 - r, -hh / 2 + r)]):
            for k in range(9):
                a = math.radians(corner * 90 + 90 * k / 8)
                pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
        # lens: filled, slightly curved
        bm = bmesh.new()
        vs = [bm.verts.new((lc.x + px, lc.y + 0.10 * (px * s) ** 2 * 20 * 0 + (px * s) * 0.18 * s * 0 + abs(px) * 0.12, lc.z + pz)) for px, pz in pts]
        bm.faces.new(vs)
        me = bpy.data.meshes.new("Lens"); bm.to_mesh(me); bm.free(); me.materials.append(lens)
        lo = bpy.data.objects.new("Lens", me); scn.collection.objects.link(lo)
        sol = lo.modifiers.new("S", "SOLIDIFY"); sol.thickness = 0.002
        glass_objs.append(lo)
        cu = bpy.data.curves.new("Frame", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0032; cu.bevel_resolution = 4
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for p_, (px, pz) in zip(sp.points, pts): p_.co = (lc.x + px, lc.y + abs(px) * 0.12, lc.z + pz, 1)
        fo = bpy.data.objects.new("Frame", cu); scn.collection.objects.link(fo); cu.materials.append(frame); glass_objs.append(fo)
        # brow bar (thicker top edge)
        cu = bpy.data.curves.new("Brow", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0055; cu.bevel_resolution = 4
        sp = cu.splines.new("POLY"); top = [(px, pz) for px, pz in pts if pz > hh * 0.28]
        top.sort(key=lambda t: t[0]); sp.points.add(len(top) - 1)
        for p_, (px, pz) in zip(sp.points, top): p_.co = (lc.x + px, lc.y + abs(px) * 0.12 - 0.001, lc.z + pz + 0.001, 1)
        bo = bpy.data.objects.new("Brow", cu); scn.collection.objects.link(bo); cu.materials.append(frame); glass_objs.append(bo)
        # temple arm back to the ear
        cu = bpy.data.curves.new("Temple", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.003; cu.bevel_resolution = 3
        sp = cu.splines.new("POLY"); sp.points.add(1)
        st = Vector((lc.x + s * w / 2, lc.y + w / 2 * 0.12, lc.z + hh * 0.3))
        sp.points[0].co = (*st, 1); sp.points[1].co = (st.x + s * 0.012, st.y + 0.105, st.z - 0.006, 1)
        to = bpy.data.objects.new("Temple", cu); scn.collection.objects.link(to); cu.materials.append(frame); glass_objs.append(to)
    # bridge
    cu = bpy.data.curves.new("Bridge", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.003
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(1)
    a0 = eyeR + Vector((ipd * 0.43 - 0.004, -0.026, 0.006)); a1 = eyeL + Vector((-ipd * 0.43 + 0.004, -0.026, 0.006))
    sp.bezier_points[0].co = a0; sp.bezier_points[1].co = a1
    sp.bezier_points[0].handle_right = a0 + Vector((0.006, -0.002, 0.006)); sp.bezier_points[1].handle_left = a1 + Vector((-0.006, -0.002, 0.006))
    sp.bezier_points[0].handle_left = a0 - Vector((0.004, 0, 0)); sp.bezier_points[1].handle_right = a1 + Vector((0.004, 0, 0))
    br = bpy.data.objects.new("Bridge", cu); scn.collection.objects.link(br); cu.materials.append(frame); glass_objs.append(br)

# ------------- sculpted curls (crimson) -------------
if KIND == "crimson":
    # hair mass: scalp patch pushed out
    bm = bmesh.new(); bm.from_mesh(h.data); bm.normal_update()
    head_top = max(v.co.z for v in bm.verts)
    def in_hair(c):
        return c.z > eyeL.z + 0.045 and not (abs(c.x) > 0.055 and c.z < eyeL.z + 0.07) and not (c.y < eyeL.y + 0.01 and c.z < eyeL.z + 0.06) and not (abs(c.x) > 0.06 and c.z < eyeL.z + 0.045 and c.y < neck.y + 0.02)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not in_hair(f.calc_center_median())], context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    mass_pts = []
    offs = {}
    for v in bm.verts:
        t = min(1, max(0, (v.co.z - (eyeL.z + 0.03)) / 0.06))
        offs[v] = 0.006 + 0.034 * t
    # feather the hairline so the mass grows out of the scalp instead of sitting on it like a cap
    ring = {v for v in bm.verts if v.is_boundary}
    for depth, k in ((0, 0.05), (1, 0.3), (2, 0.6)):
        for v in ring: offs[v] *= k
        ring = {e.other_vert(v) for v in ring for e in v.link_edges} - ring
    for v in bm.verts:
        v.co += v.normal * offs[v]
    bm.normal_update()
    for f in bm.faces:
        vs = [v.co for v in f.verts]
        for _ in range(3):
            a, b = random.random(), random.random()
            if a + b > 1: a, b = 1 - a, 1 - b
            p = vs[0] + (vs[1] - vs[0]) * a + (vs[2] - vs[0]) * b
            mass_pts.append((p, f.normal.copy()))
    me = bpy.data.meshes.new("HairMass"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    hm = bpy.data.objects.new("HairMass", me); scn.collection.objects.link(hm); me.materials.append(skin)
    hm.modifiers.new("Sub", "SUBSURF").levels = 1
    # curls: short tight helices sitting on the mass
    cu = bpy.data.curves.new("Curls", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0042; cu.bevel_resolution = 4
    cu.use_fill_caps = True
    random.shuffle(mass_pts)
    for p, n in mass_pts[:3400]:
        n = n.normalized()
        t1 = n.cross(Vector((0, 0, 1)) if abs(n.z) < 0.9 else Vector((1, 0, 0))).normalized(); t2 = n.cross(t1)
        rmax = random.uniform(0.006, 0.0095); turns = random.uniform(1.2, 1.8)
        sp = cu.splines.new("POLY"); N = 22; sp.points.add(N - 1)
        ph = random.uniform(0, TAU); sgn = random.choice((-1, 1))
        for i in range(N):
            u = i / (N - 1)
            a = ph + sgn * u * turns * TAU
            rr = rmax * (1 - 0.85 * u)
            q = p + n * (0.002 + 0.006 * u) + (t1 * math.cos(a) + t2 * math.sin(a)) * rr
            sp.points[i].co = (*q, 1)
            sp.points[i].radius = 1.0 - 0.45 * u
    co = bpy.data.objects.new("Curls", cu); scn.collection.objects.link(co); cu.materials.append(skin)

# ------------- apply the head turn to head-level geometry -------------
def twist_object(o, full=False):
    if o.type == "MESH":
        for v in o.data.vertices:
            v.co = o.matrix_world.inverted() @ twist(o.matrix_world @ v.co, full)
    elif o.type == "CURVE":
        for sp in o.data.splines:
            for p in sp.points:
                q = twist(Vector(p.co[:3]), full); p.co = (*q, 1)
            for b in sp.bezier_points:
                for attr in ("co", "handle_left", "handle_right"):
                    setattr(b, attr, twist(getattr(b, attr), full))
for o in list(scn.objects):
    if o.name.startswith(("Bust", "HairMass", "Hoodie", "String", "Cylinder")):
        twist_object(o)
    elif o.name.startswith(("Eye", "Lens", "Frame", "Brow", "Temple", "Bridge", "Curls")):
        if o.type == "MESH":
            bpy.context.view_layer.objects.active = o
            o.select_set(True)
            bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
            o.select_set(False)
        twist_object(o, full=True)
sub = h.modifiers.new("Sub", "SUBSURF"); sub.levels = 1; sub.render_levels = 2

# ------------- light + camera -------------
headc = twist(head_j + Vector((0, 0, 0.02)), True)
if KIND == "amber":
    RIM = (1.0, 0.45, 0.12)
    for loc, e, col, sz in [((0.55, 0.55, headc.z + 0.25), 260, RIM, 0.35), ((0.35, 0.75, headc.z - 0.25), 120, RIM, 0.6),
                            ((-0.9, -1.2, headc.z + 0.3), 14, (0.75, 0.8, 0.95), 1.6), ((-0.35, -1.0, headc.z - 0.05), 6, (1.0, 0.75, 0.55), 0.8)]:
        l = bpy.data.lights.new("L", "AREA"); l.size = sz; l.energy = e; l.color = col
        lo = bpy.data.objects.new("L", l); scn.collection.objects.link(lo); lo.location = loc; look_at(lo, headc); lo.visible_camera = False
    bgcol = (0.025, 0.018, 0.014)
else:
    for loc, e, col, sz in [((0.95, -0.08, headc.z + 0.1), 45, (1.0, 0.03, 0.02), 0.4), ((-0.5, 0.55, headc.z + 0.22), 160, (1.0, 0.40, 0.06), 0.3),
                            ((-0.9, -0.9, headc.z - 0.1), 2.5, (0.9, 0.15, 0.2), 1.5)]:
        l = bpy.data.lights.new("L", "AREA"); l.size = sz; l.energy = e; l.color = col
        lo = bpy.data.objects.new("L", l); scn.collection.objects.link(lo); lo.location = loc; look_at(lo, headc); lo.visible_camera = False
    bgcol = (0.02, 0.0025, 0.0025)
if BG:
    bgm = principled("Sweep", bgcol, 0.9)
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 1.0, headc.z), rotation=(math.pi / 2, 0, 0))
    bpy.context.active_object.data.materials.append(bgm)
    gl = bpy.data.lights.new("BgGlow", "SPOT"); gl.energy = 35; gl.spot_size = math.radians(60); gl.spot_blend = 1.0
    gl.color = (1.0, 0.45, 0.15) if KIND == "amber" else (0.9, 0.08, 0.05)
    go = bpy.data.objects.new("BgGlow", gl); scn.collection.objects.link(go); go.location = (0.2, 0.2, headc.z + 0.1); look_at(go, (0.3, 1.0, headc.z - 0.05))
world((0.0, 0.0, 0.0), 0.0)
resolution(1200, 1600)
tz = headc.z - 0.13
cam = camera((0.0, -1.55, tz + 0.02), (0, neck.y, tz), lens=72)
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (cam.location - headc).length - 0.08; cam.data.dof.aperture_fstop = 4.0
cycles(int(os.environ.get("DL_SAMPLES", "256")))
scn.render.film_transparent = not BG
scn.render.image_settings.file_format = "PNG"
scn.render.image_settings.color_mode = "RGB" if BG else "RGBA"
color_management("AgX - Medium High Contrast", 0.0)
scn.render.filepath = OUT
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace(".png", ".blend"))
bpy.ops.render.render(write_still=True)
