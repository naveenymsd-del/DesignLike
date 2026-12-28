"""Frost ribbons (light theme): three frosted glass ribbons drift and twist over a
near-white sweep. Pastel cards hidden from the camera are seen only through the glass,
and soft pastel pools on the floor stand in for coloured caustics.
Usage: blender -b -y -P frost_ribbons.py -- <outdir> [still <frame>] [w h samples]
Loop: 120 frames @24fps (5 s)."""
import bpy, math, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from ab_common import *
from mathutils import Vector

A = args()
OUT = A[0] if A else "//ribbons/"
STILL = len(A) > 1 and A[1] == "still"
FR = int(A[2]) if STILL and len(A) > 2 else 0
W_, H_, SPP = (int(A[3]), int(A[4]), int(A[5])) if len(A) > 5 else (1600, 900, 64)
T = 120
W = "frame*%.8f" % (TAU / T)

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

# rounded-rectangle profile for the ribbon cross-section
def profile(name, w, h, r, seg=6):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"
    sp = cu.splines.new("POLY")
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for s in range(seg + 1):
            a = math.radians(a0 + 90 * s / seg)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    sp.points.add(len(pts) - 1)
    for pt, (x, y) in zip(sp.points, pts):
        pt.co = (x, y, 0, 1)
    sp.use_cyclic_u = True
    o = bpy.data.objects.new(name, cu); scn.collection.objects.link(o)
    o.hide_render = True
    return o

def ribbon(name, ctrl, width, thick, twist, mat):
    prof = profile(name + "Prof", width, thick, thick * 0.48)
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"
    cu.resolution_u = 48
    cu.bevel_mode = "OBJECT"; cu.bevel_object = prof
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(ctrl) - 1)
    for k, (bp, p) in enumerate(zip(sp.bezier_points, ctrl)):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
        bp.tilt = twist * k / (len(ctrl) - 1)
    o = bpy.data.objects.new(name, cu); scn.collection.objects.link(o)
    cu.materials.append(mat)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.convert(target="MESH")
    o = bpy.context.active_object
    o.select_set(False)
    bpy.data.objects.remove(prof)
    return o

def drift(obj, scale, amount, phase):
    """GN: offsets every point by a smooth noise vector sampled on a loop, so the ribbon undulates."""
    ng = bpy.data.node_groups.new(obj.name + "Drift", "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = ng.nodes, ng.links
    gi = N.new("NodeGroupInput"); go = N.new("NodeGroupOutput")
    pos = N.new("GeometryNodeInputPosition")
    off = N.new("ShaderNodeCombineXYZ")
    add_driver(off.inputs[0], "default_value", "2.2*cos(%s+%f)" % (W, phase))
    add_driver(off.inputs[1], "default_value", "2.2*sin(%s+%f)" % (W, phase))
    off.inputs[2].default_value = phase * 3
    ad = N.new("ShaderNodeVectorMath"); ad.operation = "ADD"
    L.new(pos.outputs[0], ad.inputs[0]); L.new(off.outputs[0], ad.inputs[1])
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 0.0
    L.new(ad.outputs[0], nz.inputs["Vector"])
    sub = N.new("ShaderNodeVectorMath"); sub.operation = "SUBTRACT"; sub.inputs[1].default_value = (0.5, 0.5, 0.5)
    L.new(nz.outputs["Color"], sub.inputs[0])
    sc = N.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; sc.inputs["Scale"].default_value = amount
    L.new(sub.outputs[0], sc.inputs[0])
    sp = N.new("GeometryNodeSetPosition")
    L.new(gi.outputs[0], sp.inputs["Geometry"]); L.new(sc.outputs[0], sp.inputs["Offset"])
    sm = N.new("GeometryNodeSetShadeSmooth"); L.new(sp.outputs[0], sm.inputs["Geometry"])
    L.new(sm.outputs[0], go.inputs[0])
    mod = obj.modifiers.new("Drift", "NODES"); mod.node_group = ng

frost, fb = glass("Frost", (1.0, 1.0, 1.0), rough=0.16, ior=1.46, film=420, film_ior=1.35)
clear, cb = glass("Clear", (1.0, 1.0, 1.0), rough=0.035, ior=1.5, film=560, film_ior=1.38)

r1 = ribbon("RibbonA", [(-0.6, 1.0, -2.3), (0.8, 0.2, -1.3), (2.2, -0.4, -0.1), (2.9, 0.0, 1.2), (2.3, 0.7, 2.2), (1.0, 1.2, 2.6)], 1.35, 0.11, 3.1, frost)
r2 = ribbon("RibbonB", [(5.2, 1.6, -1.8), (3.6, 0.6, -0.7), (2.0, 0.3, 0.35), (0.5, 0.9, 1.0), (-1.4, 1.8, 1.3), (-3.6, 2.6, 1.6)], 0.78, 0.08, -1.8, clear)
for o, ph in ((r1, 0.0), (r2, 2.6)):
    drift(o, 0.30, 1.3, ph)

# black flags (hidden from camera) give the glass dark edge definition on a white set
flag = principled("Flag", (0.005, 0.005, 0.005), 0.9)
for loc, rot in (((-2.8, 0.0, 0.5), (0, math.radians(90), 0)), ((6.5, 0.5, 0.0), (0, math.radians(90), 0)), ((2.0, 0.5, -2.55), (0, 0, 0))):
    bpy.ops.mesh.primitive_plane_add(size=2, location=loc, rotation=rot)
    f = bpy.context.active_object; f.scale = (1.5, 2.5, 1) if loc[2] > -2 else (2.2, 0.35, 1)
    f.data.materials.append(flag); f.visible_camera = False; f.visible_shadow = False; f.visible_diffuse = False

# set: near-white sweep
sweep("Sweep", (0.80, 0.80, 0.79), rough=0.7, y=5.5, z0=-2.6, radius=4.0)

# light: huge soft key from the upper left, fill from the front, a warm kicker on the right
area("Key", (-4.0, -3.5, 5.0), (1.8, 0.5, 0), size=(6.0, 4.0), energy=1500, color=(1.0, 0.985, 0.97))
area("Fill", (1.0, -7.0, 1.0), (1.8, 0, 0), size=(6.0, 3.0), energy=500, color=(0.97, 0.98, 1.0))
area("Kick", (6.0, 1.0, 2.0), (2.0, 0.3, 0), size=(1.0, 4.0), energy=420, color=(1.0, 0.92, 0.84))
area("StripTop", (2.0, -1.5, 4.5), (2.0, 0.3, 0), size=(5.0, 0.3), energy=380, color=(1.0, 1.0, 1.0))

# pastel glows behind the ribbons: soft light the frosted glass refracts and blurs
PEACH = (1.0, 0.42, 0.24)
MINT = (0.18, 0.85, 0.62)
SKY = (0.30, 0.55, 1.0)
BUTTER = (1.0, 0.78, 0.22)
emitter_card("CPeach", (3.2, 2.6, 1.4), (2.0, 0, 0), 5.2, 5.2, PEACH, 2.3, camera_visible=True)
emitter_card("CMint", (0.8, 2.6, -0.6), (2.0, 0, 0), 5.0, 5.0, MINT, 2.1, camera_visible=True)
emitter_card("CSky", (2.6, 2.8, -1.8), (2.0, 0, 0), 5.0, 5.0, SKY, 2.2, camera_visible=True)
emitter_card("CButter", (0.4, 2.8, 2.2), (2.0, 0, 0), 4.2, 4.2, BUTTER, 2.0, camera_visible=True)
world((0.92, 0.92, 0.93), 0.35)

cam = camera((0.6, -9.0, 0.3), (1.4, 0, 0.0), lens=40)
add_driver(cam, "location", "0.6 + 0.08*sin(%s)" % W, 0)
cam.data.dof.use_dof = True
cam.data.dof.aperture_fstop = 4.5
cam.data.dof.focus_distance = 9.0

resolution(W_, H_)
cycles(SPP, gpu=True)
scn.cycles.max_bounces = 14
scn.cycles.transmission_bounces = 14
scn.cycles.transparent_max_bounces = 16
safe(scn.cycles, "caustics_refractive", False)
safe(scn.cycles, "caustics_reflective", False)
safe(scn.cycles, "sample_clamp_indirect", 6.0)
safe(scn.cycles, "blur_glossy", 1.0)
scn.cycles.seed = 9
bloom(threshold=1.6, strength=0.12, size=0.6)
color_management("AgX - Base Contrast", 0.35)
finish(OUT, STILL, FR)
