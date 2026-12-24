"""Concept car shots. Usage: blender -b -y -P car_shots.py -- <mode> <out> [frame]
modes: front_still | front_anim | side_silver | side_graphite | side_sand | cabin | hud"""
import bpy, bmesh, math, random, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from dl_common import *
from car_lib import *
from mathutils import Vector

A = args()
MODE = A[0] if A else "front_still"
OUT = A[1] if len(A) > 1 else "//car.png"
FRAME = int(A[2]) if len(A) > 2 else 0
T = 192
W = "frame*%.6f" % (TAU / T)
reset()
random.seed(11)
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 0, T - 1
scn.render.fps = 24

PAINTS = {"silver": ((0.52, 0.54, 0.56), 0.92, 0.26), "graphite": ((0.045, 0.05, 0.055), 0.75, 0.3), "sand": ((0.52, 0.42, 0.30), 0.55, 0.32)}

def studio(slats=True):
    floor = principled("StudioFloor", (0.018, 0.018, 0.02), 0.14, 0.0, **{"Coat Weight": 0.4, "Coat Roughness": 0.08})
    nt = floor.node_tree; fb = nt.nodes["Principled BSDF"]
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3; nz.inputs["Detail"].default_value = 6
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[3].default_value = 0.08; mr.inputs[4].default_value = 0.22
    nt.links.new(nz.outputs["Fac"], mr.inputs[0]); nt.links.new(mr.outputs[0], fb.inputs["Roughness"])
    bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.active_object.data.materials.append(floor)
    # drapes: a folded curtain wall behind the car
    velvet = principled("Velvet", (0.02, 0.018, 0.017), 0.9, **{"Sheen Weight": 0.8, "Sheen Roughness": 0.35})
    verts, faces = [], []
    NX, NZ = 600, 2
    for j in range(NZ + 1):
        for i in range(NX + 1):
            x = -14 + 28 * i / NX
            y = 0.14 * math.sin(x * 7.0) + 0.06 * math.sin(x * 2.3 + 1.0)
            verts.append((x, y, 7 * j / NZ))
    for j in range(NZ):
        for i in range(NX):
            a = j * (NX + 1) + i
            faces.append((a, a + 1, a + NX + 2, a + NX + 1))
    cur = mesh_obj("Drapes", verts, faces, velvet)
    cur.location = (0, 6.0, 0)
    cur.rotation_euler = (0, 0, math.radians(-20))
    if slats:
        slat_m, slat_e = emission("Slat", (1.0, 0.93, 0.84), 6.0)
        for k in range(9):
            x = -6 + k * 1.5
            bpy.ops.mesh.primitive_cube_add(size=1)
            s = bpy.context.active_object; s.scale = (0.05, 0.05, 6.5)
            s.location = (x, 0, 3.25)
            s.parent = cur
            s.location = (x, -0.35, 3.25)
            s.data.materials.append(slat_m)
    # overhead soft box
    top = bpy.data.lights.new("Softbox", "AREA"); top.shape = "RECTANGLE"; top.size = 7.0; top.size_y = 3.0; top.energy = 520
    top.color = (1.0, 0.97, 0.93)
    to = bpy.data.objects.new("Softbox", top); scn.collection.objects.link(to); to.location = (0, 0, 4.2); to.visible_camera = False
    # side strip lights (their reflections draw long lines on the paint)
    for s, e in ((-1, 260), (1, 200)):
        l = bpy.data.lights.new("Strip", "AREA"); l.shape = "RECTANGLE"; l.size = 0.25; l.size_y = 5.0; l.energy = e
        lo = bpy.data.objects.new("Strip", l); scn.collection.objects.link(lo)
        lo.location = (-3.5 if s < 0 else 2.0, -4.5 if s < 0 else 4.5, 1.8); look_at(lo, (0, 0, 0.7))
        lo.visible_camera = False
        lo.rotation_euler.z += 0
    world((0.004, 0.004, 0.005), 1.0)

def hero_camera(anim=False):
    resolution(1920, 1080)
    tgt = bpy.data.objects.new("CamTarget", None); scn.collection.objects.link(tgt); tgt.location = (0.1, 0.55, 0.66)
    cam = camera((7.4, -5.4, 1.12), (0.1, 0.55, 0.66), lens=55)
    con = cam.constraints.new("TRACK_TO"); con.target = tgt; con.track_axis = "TRACK_NEGATIVE_Z"; con.up_axis = "UP_Y"
    cam.data.dof.use_dof = True; cam.data.dof.focus_object = tgt; cam.data.dof.aperture_fstop = 5.6
    if anim:
        # breathing push-in: in for half the loop, eases back out (seamless)
        add_driver(cam, "location", "7.4 - 1.3*(0.5-0.5*cos(%s))" % W, 0)
        add_driver(cam, "location", "-5.4 + 0.95*(0.5-0.5*cos(%s))" % W, 1)
        add_driver(cam, "location", "1.12 - 0.16*(0.5-0.5*cos(%s))" % W, 2)
    return cam

if MODE.startswith("front"):
    body, M = build_car(*PAINTS["silver"])
    studio()
    cam = hero_camera(anim=MODE == "front_anim")
    if MODE == "front_anim":
        # a tall light blade sweeps across once per loop (off-frame at the wrap)
        bm_, be_ = emission("Sweep", (1.0, 0.95, 0.88), 14.0)
        bpy.ops.mesh.primitive_cube_add(size=1)
        sw = bpy.context.active_object; sw.scale = (0.08, 0.08, 5); sw.data.materials.append(bm_)
        sw.visible_camera = False
        add_driver(sw, "location", "-9 + 18*((frame %% %d)/%d)" % (T, T), 0)
        sw.location = (0, -4.5, 2.5)
        add_driver(M["light_em"].inputs["Strength"], "default_value", "22 + 6*(0.5-0.5*cos(%s))" % W)
        eevee(64); bloom(1.0, 0.35, 0.6)
    else:
        cycles(int(os.environ.get("DL_SAMPLES", "384")))
        bloom(1.2, 0.3, 0.55)
    color_management("AgX - Medium High Contrast", 0.0)
    scn.render.image_settings.file_format = "PNG"
    if MODE == "front_anim":
        output_png(os.path.join(OUT, "f_"))
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "scene.blend"))
        bpy.ops.render.render(animation=True)
    else:
        scn.render.filepath = OUT
        bpy.ops.render.render(write_still=True)

elif MODE.startswith("side"):
    col = MODE.split("_")[1]
    body, M = build_car(*PAINTS[col])
    bpy.ops.mesh.primitive_plane_add(size=30)
    sc = bpy.context.active_object; sc.is_shadow_catcher = True
    top = bpy.data.lights.new("Softbox", "AREA"); top.shape = "RECTANGLE"; top.size = 6; top.size_y = 2.5; top.energy = 650
    to = bpy.data.objects.new("Softbox", top); scn.collection.objects.link(to); to.location = (0, -0.6, 4.0)
    for x, e in ((-3.5, 160), (3.5, 110)):
        l = bpy.data.lights.new("Kick", "AREA"); l.size = 2.5; l.energy = e
        lo = bpy.data.objects.new("Kick", l); scn.collection.objects.link(lo); lo.location = (x, -4, 1.4); look_at(lo, (0, 0, 0.6))
    # a long strip whose reflection draws a highlight down the flank
    l = bpy.data.lights.new("Flank", "AREA"); l.shape = "RECTANGLE"; l.size = 7; l.size_y = 0.3; l.energy = 220
    lo = bpy.data.objects.new("Flank", l); scn.collection.objects.link(lo); lo.location = (0, -5, 1.9); look_at(lo, (0, 0, 0.85))
    world((0.05, 0.05, 0.055), 1.0)
    resolution(2000, 760)
    cam = camera((0, -12, 1.62), (0, 0, 0.70), lens=50)
    cam.data.type = "ORTHO"; cam.data.ortho_scale = 5.25
    cycles(256)
    scn.render.film_transparent = True
    scn.render.image_settings.file_format = "PNG"; scn.render.image_settings.color_mode = "RGBA"
    color_management("AgX - Medium High Contrast", -0.6)
    scn.render.filepath = OUT
    bpy.ops.render.render(write_still=True)

elif MODE == "cabin":
    body, M = build_car(*PAINTS["graphite"])
    # open the roof: bake the body, bisect it at the waist and keep the lower shell
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(body.evaluated_get(dg))
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0.935), plane_no=(0, 0, 1), clear_outer=True)
    bm.to_mesh(me); bm.free()
    body.modifiers.clear(); body.data = me
    so_ = body.modifiers.new("Shell", "SOLIDIFY"); so_.thickness = 0.03; so_.offset = -1
    for o in list(scn.objects):
        if o.type == "MESH" and (o.name.startswith(("Sphere", "Cylinder")) and o.location.z > 0.9 or o.name.startswith("TailBar")):
            o.hide_render = o.name.startswith(("Sphere", "Cylinder"))
    build_interior()
    floor = principled("Ground", (0.62, 0.60, 0.57), 0.6)
    bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.active_object.data.materials.append(floor)
    top = bpy.data.lights.new("Top", "AREA"); top.size = 4; top.energy = 700; top.color = (1.0, 0.97, 0.92)
    to = bpy.data.objects.new("Top", top); scn.collection.objects.link(to); to.location = (-0.8, -1.4, 5); look_at(to, (0, 0, 0.4))
    sun = bpy.data.lights.new("Sun", "SUN"); sun.energy = 2.2; sun.angle = math.radians(3); sun.color = (1.0, 0.9, 0.78)
    so = bpy.data.objects.new("Sun", sun); scn.collection.objects.link(so); so.rotation_euler = (math.radians(28), math.radians(-12), math.radians(40))
    world((0.55, 0.56, 0.6), 0.5)
    resolution(1600, 2000)
    cam = camera((0, 0, 9), (0, 0, 0), lens=50)
    cam.data.type = "ORTHO"; cam.data.ortho_scale = 6.0
    cam.rotation_euler = (0, 0, -math.pi / 2)
    cycles(int(os.environ.get("DL_SAMPLES", "320")))
    color_management("AgX - Medium High Contrast", -0.2)
    scn.render.image_settings.file_format = "PNG"
    scn.render.filepath = OUT
    bpy.ops.render.render(write_still=True)

elif MODE == "hud":
    import car_lib
    car_lib.GLASS_SEGS = (6, 7, 8)
    body, M = build_car(*PAINTS["graphite"])
    # see-through glass for the driver's view
    g = M["glass"].node_tree.nodes["Principled BSDF"]
    g.inputs["Transmission Weight"].default_value = 1.0
    g.inputs["Base Color"].default_value = (0.92, 0.95, 0.96, 1)
    g.inputs["IOR"].default_value = 1.02
    g.inputs["Roughness"].default_value = 0.0
    g.inputs["Specular IOR Level"].default_value = 0.25
    amb_em = build_interior()
    # ---- the road at blue hour ----
    asphalt = principled("Asphalt", (0.025, 0.025, 0.027), 0.55)
    nt = asphalt.node_tree; ab = nt.nodes["Principled BSDF"]
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 400; nz.inputs["Detail"].default_value = 4
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.25
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], ab.inputs["Normal"])
    # gently curving road: build as a strip following a curve
    def road_xy(t):
        return Vector((t, 1.9 + 0.0001 * max(0, t - 40) ** 2, 0))
    verts, faces = [], []
    NR = 300
    for i in range(NR + 1):
        t = -5 + 600 * (i / NR) ** 1.6
        c = road_xy(t)
        verts += [(c.x, c.y - 4.2, 0.0), (c.x, c.y + 4.2, 0.0)]
    for i in range(NR):
        a = i * 2
        faces.append((a, a + 2, a + 3, a + 1))
    mesh_obj("Road", verts, faces, asphalt, smooth=False)
    paint_m = principled("RoadPaint", (0.75, 0.74, 0.7), 0.5)
    t = 4.0
    while t < 600:
        c = road_xy(t)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(c.x + 1.5, c.y + 0.0, 0.004))
        o = bpy.context.active_object; o.scale = (3.0, 0.12, 0.006); o.data.materials.append(paint_m)
        t += 9.0
    for side in (-1, 1):
        pts = [road_xy(-5 + 600 * (i / 200) ** 1.6) for i in range(201)]
        cu = bpy.data.curves.new("Edge", "CURVE"); cu.dimensions = "3D"
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
        for p_, v in zip(sp.points, pts): p_.co = (v.x, v.y + side * 3.95, 0.004, 1)
        cu.extrude = 0.0; cu.bevel_depth = 0.06; cu.bevel_resolution = 0
        eo = bpy.data.objects.new("Edge", cu); scn.collection.objects.link(eo); eo.scale = (1, 1, 0.08); cu.materials.append(paint_m)
    # terrain + layered hills
    grass = principled("Verge", (0.02, 0.03, 0.022), 0.9)
    bpy.ops.mesh.primitive_plane_add(size=2000, location=(0, 0, -0.02)); bpy.context.active_object.data.materials.append(grass)
    from mathutils import noise as mnoise
    for layer, (dist, hgt, col) in enumerate([(900, 140, (0.12, 0.13, 0.2)), (600, 90, (0.05, 0.06, 0.1)), (350, 45, (0.012, 0.016, 0.026))]):
        vv, ff = [], []
        NH = 700
        for i in range(NH + 1):
            y = -1400 + 2800 * i / NH
            hh = hgt * (0.35 + 0.5 * mnoise.fractal(Vector((y * 0.0025 + layer * 10, 0, 0)), 0.55, 2.0, 7))
            vv += [(dist, y, -5), (dist, y, max(5, hh))]
        for i in range(NH):
            a = i * 2; ff.append((a, a + 2, a + 3, a + 1))
        hm = emission("Hill%d" % layer, col, 1.0)[0]
        mesh_obj("Hills%d" % layer, vv, ff, hm, smooth=False)
    # street lights receding on the right verge
    pole = principled("PoleM", (0.05, 0.05, 0.055), 0.4, 1.0)
    lamp_m, _ = emission("Lamp", (1.0, 0.72, 0.42), 30.0)
    t = 25
    while t < 520:
        c = road_xy(t)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.09, depth=9, vertices=12, location=(c.x, c.y + 5.6, 4.5))
        bpy.context.active_object.data.materials.append(pole)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(c.x, c.y + 4.6, 8.9))
        o = bpy.context.active_object; o.scale = (0.5, 2.0, 0.12); o.data.materials.append(pole)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(c.x, c.y + 3.9, 8.82))
        o = bpy.context.active_object; o.scale = (0.4, 0.6, 0.04); o.data.materials.append(lamp_m)
        ld = bpy.data.lights.new("StreetL", "SPOT"); ld.energy = 2500; ld.color = (1.0, 0.72, 0.42); ld.spot_size = math.radians(110); ld.spot_blend = 0.6
        lo = bpy.data.objects.new("StreetL", ld); scn.collection.objects.link(lo); lo.location = (c.x, c.y + 3.9, 8.7); lo.rotation_euler = (0, 0, 0)
        t += 32
    # sky: deep blue overhead to an amber band at the horizon
    w = bpy.data.worlds.new("Dusk"); scn.world = w; w.use_nodes = True
    nt = w.node_tree; bg = nt.nodes["Background"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    rp = nt.nodes.new("ShaderNodeValToRGB")
    e = rp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.9, 0.42, 0.16, 1)
    e[1].position = 0.06; e[1].color = (0.32, 0.25, 0.34, 1)
    e3 = rp.color_ramp.elements.new(0.25); e3.color = (0.05, 0.09, 0.2, 1)
    e4 = rp.color_ramp.elements.new(1.0); e4.color = (0.01, 0.018, 0.045, 1)
    nt.links.new(sep.outputs[2], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0
    # headlights
    for s in (-1, 1):
        hl = bpy.data.lights.new("Head", "SPOT"); hl.energy = 1800; hl.color = (1.0, 0.97, 0.92); hl.spot_size = math.radians(40); hl.spot_blend = 0.5
        ho = bpy.data.objects.new("Head", hl); scn.collection.objects.link(ho); ho.location = (2.4, s * 0.6, 0.62)
        look_at(ho, (30, s * 0.8, 0))
    # ---- HUD: warm projected guidance floating over the lane (no text) ----
    hud, hud_em = emission("HUD", (1.0, 0.78, 0.48), 5.0)
    for k in range(7):
        x = 9 + k * 4.2
        c = road_xy(x)
        bm = bmesh.new()
        for sgn in (-1, 1):
            a = bm.verts.new((0, 0, 0)); b = bm.verts.new((-0.9, sgn * 0.8, 0)); cc = bm.verts.new((-1.15, sgn * 0.8, 0)); d = bm.verts.new((-0.25, 0, 0))
            bm.faces.new((a, b, cc, d) if sgn > 0 else (a, d, cc, b))
        me = bpy.data.meshes.new("Chevron"); bm.to_mesh(me); bm.free(); me.materials.append(hud)
        o = bpy.data.objects.new("Chevron", me); scn.collection.objects.link(o)
        o.location = (c.x, c.y + 0.0 + 1.8 * 0, 0.05)
        o.location.y = c.y - 1.9  # our lane
    # lane ribbon edges
    for side in (-1, 1):
        pts = [road_xy(6 + 40 * i / 60) for i in range(61)]
        cu = bpy.data.curves.new("Ribbon", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.03
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
        for p_, v in zip(sp.points, pts): p_.co = (v.x, v.y - 1.9 + side * 1.5, 0.06, 1)
        ro = bpy.data.objects.new("Ribbon", cu); scn.collection.objects.link(ro); cu.materials.append(hud)
    resolution(1920, 1080)
    cam = camera((-0.05, 0.38, 1.18), (20, 0.0, 0.85), lens=24)
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 12; cam.data.dof.aperture_fstop = 2.8
    cycles(int(os.environ.get("DL_SAMPLES", "320")))
    scn.cycles.max_bounces = 8; scn.cycles.transmission_bounces = 8
    bloom(1.0, 0.45, 0.6)
    color_management("AgX - Medium High Contrast", 0.3)
    scn.render.image_settings.file_format = "PNG"
    scn.render.filepath = OUT
    bpy.ops.render.render(write_still=True)
