"""Glass city: a stylised night city of glass towers seen from a slow aerial glide.
Towers are dark glass with lit window grids and fine glowing edges; light trails run
along the avenues. The layout repeats every PR block rows and the camera glides exactly
that far per loop, so the forward drift closes seamlessly.
Usage: blender -b -y -P glass_city.py -- <outdir> [still <frame>] [w h samples]
Loop: 144 frames @24fps (6 s)."""
import bpy, bmesh, math, os, sys, random
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from ab_common import *
from mathutils import Vector

A = args()
OUT = A[0] if A else "//city/"
STILL = len(A) > 1 and A[1] == "still"
FR = int(A[2]) if STILL and len(A) > 2 else 0
W_, H_, SPP = (int(A[3]), int(A[4]), int(A[5])) if len(A) > 5 else (1600, 900, 32)
T = 144

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

BLOCK, STREET = 2.2, 0.7
PITCH = BLOCK + STREET
PR = 4                     # rows per repeat
P = PR * PITCH             # repeat distance (camera travel per loop)
COLS = range(-15, 17)
ROWS = range(-6, 34)

# ---------- materials ----------
def tower_material(name, lit_ratio, warm, cool_share):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.012, 0.016, 0.024, 1)
    b.inputs["Roughness"].default_value = 0.07
    b.inputs["Metallic"].default_value = 0.55
    b.inputs["Coat Weight"].default_value = 0.6
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    pos = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], pos.inputs[0])
    # y wrapped by the repeat distance so window lights repeat with the city (seamless glide)
    ymod = nt.nodes.new("ShaderNodeMath"); ymod.operation = "FLOORED_MODULO"; ymod.inputs[1].default_value = P
    nt.links.new(pos.outputs[1], ymod.inputs[0])
    nrm = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Normal"], nrm.inputs[0])
    ax = nt.nodes.new("ShaderNodeMath"); ax.operation = "ABSOLUTE"; nt.links.new(nrm.outputs[0], ax.inputs[0])
    st = nt.nodes.new("ShaderNodeMath"); st.operation = "GREATER_THAN"; st.inputs[1].default_value = 0.5
    nt.links.new(ax.outputs[0], st.inputs[0])
    u = nt.nodes.new("ShaderNodeMix"); u.data_type = "FLOAT"
    nt.links.new(st.outputs[0], u.inputs["Factor"]); nt.links.new(pos.outputs[0], u.inputs["A"]); nt.links.new(ymod.outputs[0], u.inputs["B"])
    az = nt.nodes.new("ShaderNodeMath"); az.operation = "ABSOLUTE"; nt.links.new(nrm.outputs[2], az.inputs[0])
    wall = nt.nodes.new("ShaderNodeMath"); wall.operation = "LESS_THAN"; wall.inputs[1].default_value = 0.5
    nt.links.new(az.outputs[0], wall.inputs[0])
    # window cells
    us = nt.nodes.new("ShaderNodeMath"); us.operation = "MULTIPLY"; us.inputs[1].default_value = 15.0
    nt.links.new(u.outputs[0], us.inputs[0])
    zs = nt.nodes.new("ShaderNodeMath"); zs.operation = "MULTIPLY"; zs.inputs[1].default_value = 11.0
    nt.links.new(pos.outputs[2], zs.inputs[0])
    ug = nt.nodes.new("ShaderNodeMath"); ug.operation = "DIVIDE"; ug.inputs[1].default_value = 3.0; nt.links.new(us.outputs[0], ug.inputs[0])
    fu = nt.nodes.new("ShaderNodeMath"); fu.operation = "FLOOR"; nt.links.new(ug.outputs[0], fu.inputs[0])
    fz = nt.nodes.new("ShaderNodeMath"); fz.operation = "FLOOR"; nt.links.new(zs.outputs[0], fz.inputs[0])
    cell = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(fu.outputs[0], cell.inputs[0]); nt.links.new(fz.outputs[0], cell.inputs[1])
    # mod the u cell by a repeat-safe amount: positions repeat every P in y, so hash x/y via cell only
    wn = nt.nodes.new("ShaderNodeTexWhiteNoise"); wn.noise_dimensions = "3D"
    nt.links.new(cell.outputs[0], wn.inputs["Vector"])
    lit = nt.nodes.new("ShaderNodeMath"); lit.operation = "GREATER_THAN"; lit.inputs[1].default_value = 1 - lit_ratio
    nt.links.new(wn.outputs["Value"], lit.inputs[0])
    # mullions
    def frac_band(src, lo, hi):
        f = nt.nodes.new("ShaderNodeMath"); f.operation = "FRACT"; nt.links.new(src.outputs[0], f.inputs[0])
        a = nt.nodes.new("ShaderNodeMath"); a.operation = "GREATER_THAN"; a.inputs[1].default_value = lo; nt.links.new(f.outputs[0], a.inputs[0])
        c = nt.nodes.new("ShaderNodeMath"); c.operation = "LESS_THAN"; c.inputs[1].default_value = hi; nt.links.new(f.outputs[0], c.inputs[0])
        m_ = nt.nodes.new("ShaderNodeMath"); m_.operation = "MULTIPLY"; nt.links.new(a.outputs[0], m_.inputs[0]); nt.links.new(c.outputs[0], m_.inputs[1])
        return m_
    bu = frac_band(us, 0.12, 0.88)
    bz = frac_band(zs, 0.22, 0.86)
    mask = nt.nodes.new("ShaderNodeMath"); mask.operation = "MULTIPLY"; nt.links.new(bu.outputs[0], mask.inputs[0]); nt.links.new(bz.outputs[0], mask.inputs[1])
    m2 = nt.nodes.new("ShaderNodeMath"); m2.operation = "MULTIPLY"; nt.links.new(mask.outputs[0], m2.inputs[0]); nt.links.new(lit.outputs[0], m2.inputs[1])
    m3 = nt.nodes.new("ShaderNodeMath"); m3.operation = "MULTIPLY"; nt.links.new(m2.outputs[0], m3.inputs[0]); nt.links.new(wall.outputs[0], m3.inputs[1])
    # per-window colour: mostly warm, a share cool-white; brightness varies
    col = nt.nodes.new("ShaderNodeMix"); col.data_type = "RGBA"
    cs = nt.nodes.new("ShaderNodeMath"); cs.operation = "GREATER_THAN"; cs.inputs[1].default_value = 1 - cool_share
    wn2 = nt.nodes.new("ShaderNodeTexWhiteNoise"); wn2.noise_dimensions = "4D"; wn2.inputs["W"].default_value = 3.3
    nt.links.new(cell.outputs[0], wn2.inputs["Vector"])
    nt.links.new(wn2.outputs["Value"], cs.inputs[0])
    nt.links.new(cs.outputs[0], col.inputs["Factor"])
    col.inputs[6].default_value = (*warm, 1); col.inputs[7].default_value = (0.62, 0.76, 1.0, 1)
    br = nt.nodes.new("ShaderNodeMath"); br.operation = "MULTIPLY_ADD"; br.inputs[1].default_value = 2.2; br.inputs[2].default_value = 0.35
    nt.links.new(wn2.outputs["Value"], br.inputs[0])
    es = nt.nodes.new("ShaderNodeMath"); es.operation = "MULTIPLY"; nt.links.new(m3.outputs[0], es.inputs[0]); nt.links.new(br.outputs[0], es.inputs[1])
    nt.links.new(col.outputs[2], b.inputs["Emission Color"])
    nt.links.new(es.outputs[0], b.inputs["Emission Strength"])
    return m

dark = tower_material("TowerDark", 0.10, (1.0, 0.58, 0.26), 0.15)
bright = tower_material("TowerBright", 0.20, (1.0, 0.64, 0.32), 0.25)
lum = tower_material("TowerLum", 0.42, (1.0, 0.70, 0.40), 0.3)
edge_m, edge_e = emission("Edge", (0.70, 0.82, 1.0), 0.55)

# ---------- buildings (one mesh per material) ----------
def rnd_for(i, j):
    return random.Random(1000 + i * 7919 + (j % PR) * 104729)

def box(bm, x0, y0, x1, y1, z0, z1):
    v = [bm.verts.new(p) for p in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
    for f in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
        bm.faces.new([v[k] for k in f])

bms = {"dark": bmesh.new(), "bright": bmesh.new(), "lum": bmesh.new()}
edges_bm = bmesh.new()
for j in ROWS:
    for i in COLS:
        r = rnd_for(i, j)
        bx = i * PITCH - BLOCK / 2
        by = j * PITCH - BLOCK / 2
        # downtown ridge: taller along x≈1.5 and a band of rows
        d = abs(i * PITCH - 3.0) / 14.0
        base_h = 0.9 + 8.5 * math.exp(-d * d * 4.5)
        hero = (i, j % PR) in ((1, 1), (-1, 3), (3, 2), (2, 0))
        split = 1 if hero else r.choice([1, 2, 2, 3, 4])
        lots = []
        if split == 1:
            lots = [(0, 0, 1, 1)]
        elif split == 2:
            lots = [(0, 0, 0.5, 1), (0.5, 0, 1, 1)] if r.random() < 0.5 else [(0, 0, 1, 0.5), (0, 0.5, 1, 1)]
        elif split == 3:
            lots = [(0, 0, 0.5, 1), (0.5, 0, 1, 0.5), (0.5, 0.5, 1, 1)]
        else:
            lots = [(0, 0, 0.5, 0.5), (0.5, 0, 1, 0.5), (0, 0.5, 0.5, 1), (0.5, 0.5, 1, 1)]
        for (u0, v0, u1, v1) in lots:
            inset = 0.08
            x0 = bx + u0 * BLOCK + inset; x1 = bx + u1 * BLOCK - inset
            y0 = by + v0 * BLOCK + inset; y1 = by + v1 * BLOCK - inset
            h = base_h * (0.35 + r.random() ** 1.6 * 1.3)
            h = round(h * 5) / 5 + 0.2
            pick = r.random()
            key = "bright" if pick < 0.4 else "dark"
            if hero:
                h = {(1, 1): 17.0, (-1, 3): 13.5, (3, 2): 15.0, (2, 0): 11.5}[(i, j % PR)]
                key = "lum" if (i, j % PR) in ((1, 1), (3, 2)) else "bright"
                ix = 0.18 * (x1 - x0)
                box(bms[key], x0 + ix, y0 + ix, x1 - ix, y1 - ix, 0, h)
                box(edges_bm, x0 + ix, y0 + ix, x1 - ix, y1 - ix, 0, h)
                s2 = ix + 0.14 * (x1 - x0)
                box(bms[key], x0 + s2, y0 + s2, x1 - s2, y1 - s2, h, h + 2.2)
                box(edges_bm, x0 + s2, y0 + s2, x1 - s2, y1 - s2, h, h + 2.2)
                s3 = s2 + 0.1 * (x1 - x0)
                box(bms[key], x0 + s3, y0 + s3, x1 - s3, y1 - s3, h + 2.2, h + 3.4)
                continue
            box(bms[key], x0, y0, x1, y1, 0, h)
            if h > 3 and r.random() < 0.45:
                # setback crown
                s = 0.18 * (x1 - x0)
                h2 = h + r.uniform(0.8, 2.5)
                box(bms[key], x0 + s, y0 + s, x1 - s, y1 - s, h, h2)
                box(edges_bm, x0 + s, y0 + s, x1 - s, y1 - s, h, h2)
            if key == "lum" or (key == "bright" and r.random() < 0.5) or r.random() < 0.12:
                box(edges_bm, x0, y0, x1, y1, 0, h)

for key, mat in (("dark", dark), ("bright", bright), ("lum", lum)):
    me = bpy.data.meshes.new("City_" + key)
    bms[key].to_mesh(me); bms[key].free()
    o = bpy.data.objects.new("City_" + key, me); scn.collection.objects.link(o)
    me.materials.append(mat)
    bv = o.modifiers.new("Bevel", "BEVEL"); bv.width = 0.025; bv.segments = 2; bv.limit_method = "ANGLE"
me = bpy.data.meshes.new("Edges"); edges_bm.to_mesh(me); edges_bm.free()
eo = bpy.data.objects.new("Edges", me); scn.collection.objects.link(eo)
wf = eo.modifiers.new("Wire", "WIREFRAME"); wf.thickness = 0.006; wf.use_replace = True; wf.offset = 0
me.materials.append(edge_m)

# ---------- ground & streets ----------
asphalt = principled("Asphalt", (0.010, 0.011, 0.014), 0.32)
bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 40, 0))
gnd = bpy.context.active_object; gnd.scale = (80, 90, 1); gnd.data.materials.append(asphalt)
# pavements/blocks slightly raised and lighter
kerb = principled("Kerb", (0.025, 0.027, 0.032), 0.6)
bm = bmesh.new()
for j in ROWS:
    for i in COLS:
        box(bm, i * PITCH - BLOCK / 2, j * PITCH - BLOCK / 2, i * PITCH + BLOCK / 2, j * PITCH + BLOCK / 2, 0, 0.04)
me = bpy.data.meshes.new("Blocks"); bm.to_mesh(me); bm.free()
bo = bpy.data.objects.new("Blocks", me); scn.collection.objects.link(bo); me.materials.append(kerb)

def trail_material(name, color, axis, speed_periods, dash, duty, strength):
    """Dashes moving along `axis` (0=x, 1=y). Moves exactly speed_periods dash lengths per loop."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sp = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], sp.inputs[0])
    sub = nt.nodes.new("ShaderNodeMath"); sub.operation = "SUBTRACT"
    nt.links.new(sp.outputs[axis], sub.inputs[0])
    add_driver(sub.inputs[1], "default_value", "frame*%f" % (speed_periods * dash / T))
    dv = nt.nodes.new("ShaderNodeMath"); dv.operation = "DIVIDE"; dv.inputs[1].default_value = dash
    nt.links.new(sub.outputs[0], dv.inputs[0])
    # per-lane offset so neighbouring streets don't march in step
    # lane offset: for x-trails it depends on y, so it must repeat every P (3 cycles per repeat)
    other = nt.nodes.new("ShaderNodeMath"); other.operation = "MULTIPLY"; other.inputs[1].default_value = 3.0 / P if axis == 0 else 0.37
    nt.links.new(sp.outputs[1 - axis], other.inputs[0])
    ad = nt.nodes.new("ShaderNodeMath"); ad.operation = "ADD"
    nt.links.new(dv.outputs[0], ad.inputs[0]); nt.links.new(other.outputs[0], ad.inputs[1])
    fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "FRACT"; nt.links.new(ad.outputs[0], fr.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 1 - duty; mr.inputs[2].default_value = 1.0
    mr.inputs[3].default_value = 0; mr.inputs[4].default_value = 1
    nt.links.new(fr.outputs[0], mr.inputs[0])
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 2.0
    nt.links.new(mr.outputs[0], pw.inputs[0])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = strength
    nt.links.new(pw.outputs[0], mul.inputs[0])
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*color, 1)
    nt.links.new(mul.outputs[0], e.inputs["Strength"])
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(pw.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2])
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(mx.outputs[0], o.inputs[0])
    safe(m, "surface_render_method", "BLENDED")
    return m

WHITE = (1.0, 0.93, 0.82)
RED = (1.0, 0.16, 0.08)
AMBER = (1.0, 0.55, 0.15)
# dash lengths divide the repeat distance P so the trails also repeat with the city
dash_y = P / 6
dash_x = PITCH * 1.5
mats = {
    ("y", 1): trail_material("TrailYW", WHITE, 1, 18, dash_y, 0.42, 14),
    ("y", -1): trail_material("TrailYR", RED, 1, -14, dash_y, 0.38, 10),
    ("x", 1): trail_material("TrailXW", WHITE, 0, 10, dash_x, 0.35, 9),
    ("x", -1): trail_material("TrailXR", AMBER, 0, -10, dash_x, 0.35, 8),
}
bm_y = {1: bmesh.new(), -1: bmesh.new()}
bm_x = {1: bmesh.new(), -1: bmesh.new()}
y_lo, y_hi = ROWS.start * PITCH - 4, ROWS.stop * PITCH + 4
x_lo, x_hi = COLS.start * PITCH - 4, COLS.stop * PITCH + 4
for i in list(COLS) + [COLS.stop]:
    sx = i * PITCH - PITCH / 2
    for lane, off in ((1, -0.13), (-1, 0.13)):
        box(bm_y[lane], sx + off - 0.03, y_lo, sx + off + 0.03, y_hi, 0.02, 0.03)
for j in list(ROWS) + [ROWS.stop]:
    sy = j * PITCH - PITCH / 2
    for lane, off in ((1, -0.13), (-1, 0.13)):
        box(bm_x[lane], x_lo, sy + off - 0.025, x_hi, sy + off + 0.025, 0.02, 0.03)
for axis, d in (("y", bm_y), ("x", bm_x)):
    for lane, b_ in d.items():
        me = bpy.data.meshes.new("Trail"); b_.to_mesh(me); b_.free()
        o = bpy.data.objects.new("Trail_%s%d" % (axis, lane), me); scn.collection.objects.link(o)
        me.materials.append(mats[(axis, lane)])
# soft street glow under the trails (sodium wash on the asphalt)
glow_m = bpy.data.materials.new("StreetGlow"); glow_m.use_nodes = True
nt = glow_m.node_tree; nt.nodes.clear()
e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (1.0, 0.55, 0.22, 1); e.inputs["Strength"].default_value = 0.18
tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = 0.25
nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2])
o_ = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(mx.outputs[0], o_.inputs[0])
safe(glow_m, "surface_render_method", "BLENDED")
bm = bmesh.new()
for i in list(COLS) + [COLS.stop]:
    sx = i * PITCH - PITCH / 2
    box(bm, sx - 0.32, y_lo, sx + 0.32, y_hi, 0.012, 0.013)
me = bpy.data.meshes.new("Glow"); bm.to_mesh(me); bm.free()
go_ = bpy.data.objects.new("Glow", me); scn.collection.objects.link(go_); me.materials.append(glow_m)

# ---------- sky ----------
w = bpy.data.worlds.new("Sky"); scn.world = w; w.use_nodes = True
nt = w.node_tree; bgn = nt.nodes["Background"]
tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
nt.links.new(tc.outputs["Generated"], sep.inputs[0])
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.48; ramp.color_ramp.elements[0].color = (0.06, 0.05, 0.06, 1)
ramp.color_ramp.elements[1].position = 0.66; ramp.color_ramp.elements[1].color = (0.008, 0.012, 0.026, 1)
nt.links.new(sep.outputs[2], ramp.inputs[0])
nt.links.new(ramp.outputs[0], bgn.inputs[0]); bgn.inputs[1].default_value = 1.0

moon = bpy.data.lights.new("Moon", "SUN"); moon.energy = 0.25; moon.color = (0.6, 0.7, 1.0); moon.angle = 0.1
mo = bpy.data.objects.new("Moon", moon); scn.collection.objects.link(mo); mo.rotation_euler = (math.radians(55), 0, math.radians(150))

# ---------- camera: glides P along +y per loop ----------
cam = camera((-1.0, -22.0, 22.0), (2.0, 10.0, 0.0), lens=34)
cam.rotation_euler = (math.radians(62), 0, math.radians(-8))
fc = cam.driver_add("location", 1); fc.driver.type = "SCRIPTED"; fc.driver.expression = "-22.0 + frame*%f" % (P / T)
add_driver(cam, "location", "-1.0 + 0.6*sin(frame*%f)" % (TAU / T), 0)
add_driver(cam, "rotation_euler", "%f + 0.03*sin(frame*%f)" % (math.radians(-8), TAU / T), 2)
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 34.0
cam.data.dof.aperture_fstop = 2.0

# ---------- render ----------
resolution(W_, H_)
eevee(SPP)
scn.eevee.use_raytracing = True
scn.view_layers[0].use_pass_mist = True
scn.world.mist_settings.start = 18
scn.world.mist_settings.depth = 75
scn.world.mist_settings.falloff = "QUADRATIC"
# compositor: bloom, then haze toward the horizon colour by mist
ng = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
rl = ng.nodes.new("CompositorNodeRLayers")
gl = ng.nodes.new("CompositorNodeGlare")
for k_, v_ in (("Type", "Bloom"), ("Threshold", 0.9), ("Strength", 0.55), ("Size", 0.65), ("Quality", "High")):
    try:
        gl.inputs[k_].default_value = v_
    except Exception as ex:
        print("glare skip", k_, ex)
ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
mix = ng.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
mix.inputs[7].default_value = (0.045, 0.050, 0.068, 1)
ng.links.new(rl.outputs["Mist"], mix.inputs["Factor"])
ng.links.new(gl.outputs[0], mix.inputs[6])
outn = ng.nodes.new("NodeGroupOutput")
ng.links.new(mix.outputs[2], outn.inputs[0])
scn.compositing_node_group = ng
color_management("AgX - Medium High Contrast", 0.3)
finish(OUT, STILL, FR)
