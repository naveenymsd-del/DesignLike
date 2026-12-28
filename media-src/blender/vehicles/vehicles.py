"""
Original vehicle models for the HITEC City film: sedan, hatchback, SUV, auto-rickshaw, city bus.

Run headless:  blender -b -P vehicles.py -- <outdir> [preview]
Writes <outdir>/<kind>.glb (and <kind>.png previews with "preview").

Conventions (so the film can instance them):
- metres, origin at ground level under the centre of the vehicle;
- front of the vehicle at Blender -Y (glTF +Z after export);
- materials by name: Paint (white, tinted per instance in the film), Paint2 (fixed second colour),
  Glass, Trim (black plastic), Tyre, Rim, Chrome, HeadLamp, TailLamp, Cabin (lit interior), Sign.
No brands, badges or real liveries.
"""
import bpy, bmesh, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else os.path.join(os.path.dirname(__file__), "out"))
PREVIEW = "preview" in argv
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


MATS = {}


def mat(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
        m.blend_method = "BLEND"
    return m


def materials():
    MATS.clear()
    MATS["Paint"] = mat("Paint", (0.85, 0.85, 0.85), 0.55, 0.28)
    MATS["Paint2"] = mat("Paint2", (0.95, 0.72, 0.05), 0.2, 0.4)
    MATS["Glass"] = mat("Glass", (0.02, 0.03, 0.045), 0.6, 0.06)
    MATS["Trim"] = mat("Trim", (0.025, 0.025, 0.028), 0.0, 0.6)
    MATS["Tyre"] = mat("Tyre", (0.018, 0.018, 0.02), 0.0, 0.85)
    MATS["Rim"] = mat("Rim", (0.55, 0.56, 0.58), 0.9, 0.3)
    MATS["Chrome"] = mat("Chrome", (0.8, 0.8, 0.82), 1.0, 0.12)
    MATS["HeadLamp"] = mat("HeadLamp", (1, 0.95, 0.85), 0, 0.2, (1, 0.95, 0.85), 6)
    MATS["TailLamp"] = mat("TailLamp", (0.6, 0.02, 0.01), 0, 0.3, (1, 0.05, 0.02), 4)
    MATS["Cabin"] = mat("Cabin", (0.9, 0.85, 0.7), 0, 0.6, (1.0, 0.88, 0.65), 1.6)
    MATS["Sign"] = mat("Sign", (1, 0.5, 0.1), 0, 0.5, (1, 0.45, 0.08), 5)


def add_mat(obj, name):
    m = MATS[name]
    if m.name not in [s.name for s in obj.data.materials]:
        obj.data.materials.append(m)
    return [s.name for s in obj.data.materials].index(m.name)


def profile_solid(name, pts, width, y_scale_top=1.0, matname="Paint", bevel=0.06, segs=3):
    """Side profile (list of (y, z), front at -y) extruded across x, optionally narrower at the top."""
    bm = bmesh.new()
    zs = [p[1] for p in pts]
    zmin, zmax = min(zs), max(zs)
    left, right = [], []
    for y, z in pts:
        t = (z - zmin) / max(1e-6, zmax - zmin)
        w = width / 2 * (1 - (1 - y_scale_top) * t)
        left.append(bm.verts.new((-w, y, z)))
        right.append(bm.verts.new((w, y, z)))
    bm.faces.new(left[::-1])
    bm.faces.new(right)
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((left[i], left[j], right[j], right[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    add_mat(ob, matname)
    if bevel > 0:
        md = ob.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = segs
        md.limit_method = "ANGLE"
        md.angle_limit = math.radians(25)
    for p in me.polygons:
        p.use_smooth = True
    return ob


def box(name, size, loc, matname, bevel=0.01):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    add_mat(ob, matname)
    if bevel > 0:
        md = ob.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = 2
    return ob


def wheel(name, x, y, r, w):
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=w, location=(x, y, r), rotation=(0, math.pi / 2, 0))
    t = bpy.context.active_object
    t.name = name + "_tyre"
    add_mat(t, "Tyre")
    md = t.modifiers.new("bevel", "BEVEL")
    md.width = r * 0.18
    md.segments = 3
    for p in t.data.polygons:
        p.use_smooth = True
    side = 1 if x > 0 else -1
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r * 0.62, depth=0.02, location=(x + side * (w / 2 + 0.002), y, r), rotation=(0, math.pi / 2, 0))
    rim = bpy.context.active_object
    rim.name = name + "_rim"
    add_mat(rim, "Rim")
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r * 0.18, depth=0.03, location=(x + side * (w / 2 + 0.012), y, r), rotation=(0, math.pi / 2, 0))
    hub = bpy.context.active_object
    hub.name = name + "_hub"
    add_mat(hub, "Chrome")
    return t


def glass_band(name, pts, width, top_scale, inset=0.012):
    """Window glass: the cabin profile shrunk slightly and pushed out a hair, so it sits on the cabin sides."""
    cy = sum(p[0] for p in pts) / len(pts)
    cz = sum(p[1] for p in pts) / len(pts)
    shrunk = [(cy + (y - cy) * 0.9, cz + (z - cz) * 0.82) for y, z in pts]
    return profile_solid(name, shrunk, width + inset * 2, top_scale, "Glass", 0.03, 2)


def lamps(front_y, back_y, z, half_w, w=0.32, h=0.09, tail_z=None):
    for s in (-1, 1):
        box("head", (w, 0.04, h), (s * (half_w - w / 2 - 0.05), front_y, z), "HeadLamp", 0.01)
        box("tail", (w * 0.9, 0.04, h * 1.1), (s * (half_w - w / 2 - 0.05), back_y, tail_z if tail_z is not None else z), "TailLamp", 0.01)


def join_all(name):
    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers):
            bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    ob = bpy.context.active_object
    ob.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return ob


def car(kind):
    if kind == "sedan":
        L, W, H, wb, r = 4.6, 1.8, 1.45, 2.7, 0.33
        body = [(-2.3, 0.28), (-2.34, 0.5), (-2.25, 0.68), (-1.3, 0.8), (1.3, 0.86), (2.22, 0.84), (2.32, 0.58), (2.28, 0.28)]
        cab = [(-1.35, 0.78), (-0.3, 1.40), (0.75, 1.42), (1.85, 0.86)]
    elif kind == "hatch":
        L, W, H, wb, r = 3.9, 1.72, 1.5, 2.45, 0.31
        body = [(-1.95, 0.27), (-1.97, 0.55), (-1.85, 0.78), (-1.0, 0.86), (1.6, 0.9), (1.92, 0.88), (1.96, 0.55), (1.93, 0.27)]
        cab = [(-0.95, 0.84), (-0.2, 1.46), (1.55, 1.46), (1.88, 0.9)]
    else:  # suv
        L, W, H, wb, r = 4.7, 1.9, 1.75, 2.8, 0.38
        body = [(-2.35, 0.36), (-2.38, 0.75), (-2.25, 0.98), (-1.3, 1.05), (2.1, 1.06), (2.33, 1.03), (2.36, 0.7), (2.32, 0.36)]
        cab = [(-1.25, 1.02), (-0.6, 1.72), (1.95, 1.74), (2.25, 1.06)]
    profile_solid("body", body, W, 0.94, "Paint", 0.12, 4)
    profile_solid("cabin", cab, W * 0.9, 0.78, "Paint", 0.09, 4)
    glass_band("glass", cab, W * 0.9, 0.78)
    # skirts and bumpers in black trim
    box("skirt", (W + 0.01, L * 0.9, 0.12), (0, 0, r * 0.95), "Trim", 0.02)
    box("bumper_f", (W * 0.95, 0.12, 0.18), (0, body[0][0] - 0.02, 0.36), "Trim", 0.03)
    box("bumper_r", (W * 0.95, 0.12, 0.18), (0, body[-1][0] + 0.02, 0.36), "Trim", 0.03)
    box("grille", (W * 0.45, 0.04, 0.12), (0, body[0][0] - 0.03, 0.6 if kind != "suv" else 0.78), "Trim", 0.01)
    lamps(body[1][0] - 0.01, body[-2][0] + 0.01, 0.66 if kind != "suv" else 0.86, W / 2)
    box("plate_f", (0.5, 0.02, 0.12), (0, body[0][0] - 0.09, 0.38), "Chrome", 0)
    for s in (-1, 1):
        box("mirror", (0.18, 0.08, 0.1), (s * (W / 2 + 0.08), cab[0][0] + 0.35, cab[0][1] + 0.08), "Trim", 0.02)
        box("handle", (0.02, 0.18, 0.03), (s * (W / 2 + 0.005), 0.1, body[3][1] - 0.12), "Chrome", 0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            wheel(f"w{sx}{sy}", sx * (W / 2 - 0.12), sy * wb / 2, r, 0.22)
    return join_all(kind)


def auto():
    # three-wheeler: single front wheel, sheet-metal body, black canvas canopy, open sides
    W = 1.35
    body = [(-1.35, 0.32), (-1.38, 0.9), (-1.2, 1.15), (-0.75, 0.75), (0.2, 0.62), (1.2, 0.62), (1.3, 0.55), (1.28, 0.32)]
    profile_solid("body", body, W, 1.0, "Paint", 0.05, 3)
    profile_solid("lower2", [(-1.36, 0.32), (-1.37, 0.55), (1.29, 0.5), (1.28, 0.32)], W + 0.02, 1.0, "Paint2", 0.03, 2)
    # canopy roof and rear panel
    profile_solid("canopy", [(-1.15, 1.62), (-0.95, 1.86), (1.15, 1.84), (1.3, 1.6), (1.3, 1.52), (-1.15, 1.54)], W + 0.06, 1.0, "Trim", 0.05, 3)
    box("back", (W, 0.05, 0.95), (0, 1.28, 1.05), "Trim", 0.02)
    box("windscreen", (W * 0.82, 0.03, 0.62), (0, -1.12, 1.4), "Glass", 0.01)
    for s in (-1, 1):
        box("post_f", (0.04, 0.04, 0.55), (s * (W / 2 - 0.05), -1.12, 1.35), "Trim", 0)
        box("post_r", (0.04, 0.04, 1.0), (s * (W / 2 - 0.04), 1.25, 1.05), "Trim", 0)
        box("seatside", (0.03, 0.9, 0.35), (s * (W / 2 - 0.03), 0.7, 0.8), "Paint2", 0.01)
        box("tail", (0.12, 0.04, 0.1), (s * 0.5, 1.31, 0.62), "TailLamp", 0.01)
    box("seat", (W * 0.9, 0.55, 0.12), (0, 0.85, 0.82), "Trim", 0.03)
    box("head", (0.2, 0.05, 0.14), (0, -1.4, 0.95), "HeadLamp", 0.02)
    box("handlebar", (0.7, 0.04, 0.04), (0, -0.95, 1.12), "Chrome", 0)
    wheel("wf", 0, -1.05, 0.25, 0.14)
    for s in (-1, 1):
        wheel(f"wr{s}", s * 0.6, 0.9, 0.25, 0.15)
    return join_all("auto")


def bus():
    L, W = 11.5, 2.55
    body = [(-5.75, 0.35), (-5.8, 1.0), (-5.72, 2.95), (-5.4, 3.15), (5.6, 3.15), (5.78, 2.95), (5.8, 1.0), (5.75, 0.35)]
    profile_solid("body", body, W, 1.0, "Paint", 0.12, 3)
    # lit window band down both sides, darker windscreen with a lit destination board
    box("windows_l", (0.02, 10.2, 1.05), (-W / 2 - 0.005, 0.35, 2.15), "Cabin", 0)
    box("windows_r", (0.02, 10.2, 1.05), (W / 2 + 0.005, 0.35, 2.15), "Cabin", 0)
    for k in range(9):  # window pillars
        y = -4.6 + k * 1.17
        for s in (-1, 1):
            box("pillar", (0.03, 0.1, 1.06), (s * (W / 2 + 0.01), y + 0.4, 2.15), "Trim", 0)
    box("windscreen", (W * 0.9, 0.03, 1.5), (0, -5.81, 1.95), "Glass", 0.02)
    box("dest", (W * 0.7, 0.03, 0.24), (0, -5.79, 2.92), "Sign", 0.01)
    box("door", (0.02, 1.1, 2.1), (W / 2 + 0.008, -4.5, 1.4), "Glass", 0)
    box("bumper", (W, 0.15, 0.3), (0, -5.85, 0.45), "Trim", 0.03)
    box("stripe", (W + 0.02, L * 0.98, 0.14), (0, 0, 1.25), "Paint2", 0.01)
    lamps(-5.84, 5.84, 0.75, W / 2, 0.28, 0.16)
    for sy, y in ((-1, -3.6), (1, 3.4)):
        for sx in (-1, 1):
            wheel(f"w{sx}{sy}", sx * (W / 2 - 0.25), y, 0.5, 0.32)
    return join_all("bus")


def preview(ob, path):
    scn = bpy.context.scene
    scn.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
    scn.render.resolution_x, scn.render.resolution_y = 640, 400
    scn.render.film_transparent = False
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.05, 0.06, 0.09, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.0
    scn.world = w
    size = max(ob.dimensions)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    scn.collection.objects.link(cam)
    cam.location = (size * 1.25, -size * 1.35, size * 0.7)
    d = Vector((0, 0, ob.dimensions.z * 0.4)) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scn.camera = cam
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = 3
    sun.rotation_euler = (0.8, 0.2, 0.6)
    scn.collection.objects.link(sun)
    scn.render.filepath = path
    bpy.ops.render.render(write_still=True)


for kind in ["sedan", "hatch", "suv", "auto", "bus"]:
    reset()
    materials()
    ob = car(kind) if kind in ("sedan", "hatch", "suv") else auto() if kind == "auto" else bus()
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    print(f"{kind}: {tris} tris, {ob.dimensions.x:.2f} x {ob.dimensions.y:.2f} x {ob.dimensions.z:.2f} m")
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, f"{kind}.glb"), export_format="GLB", use_selection=False, export_apply=True)
    if PREVIEW:
        preview(ob, os.path.join(OUT, f"{kind}.png"))
