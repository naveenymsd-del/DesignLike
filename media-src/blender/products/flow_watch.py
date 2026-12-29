"""Flow watch: our procedural dive watch hit by a slow-motion burst of real simulated liquid.

Technique: a FLIP liquid simulation (Mantaflow). A block of liquid is fired at the watch from
behind with a strong initial velocity; the watch is a collision effector, so the liquid
splashes and wraps around it. The domain's time scale is 0.1, so the splash plays in slow
motion. The liquid mesh is upscaled (mesh scale 2), smoothed and subdivided, and shaded as a
gel: clear tinted glass mixed with a warm translucent edge by a Fresnel factor. Behind it, an
emissive gradient card (pale at the top, deep emerald at the bottom) gives the gel something to
refract. A large softbox key, a coloured rim and a weak under-fill light the scene; the camera
is a 50 mm lens with very shallow depth of field, drifting slowly sideways.

Everything is procedural (no imported models, textures, HDRIs or video).

Usage:
  blender -b -y --factory-startup -P flow_watch.py -- bake <out dir> [resolution] [last frame]
      builds the scene, bakes the simulation into <out dir>/cache and saves <out dir>/scene.blend
  then render the saved file, e.g.
  blender -b <out dir>/scene.blend -o <out dir>/f_#### -s 50 -e 240 -a
"""
import bpy, math, os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from pc_common import *  # noqa: F401,F403
from watch_model import build_watch

A = args()
MODE = A[0] if A else "bake"
OUT = os.path.abspath(A[1]) if len(A) > 1 else os.path.abspath("flow_out")
RES = int(A[2]) if len(A) > 2 else 160
LAST = int(A[3]) if len(A) > 3 else 240
W_, H_, SPP = 1600, 1000, 160
os.makedirs(OUT, exist_ok=True)

reset()
scn = bpy.context.scene
scn.frame_start, scn.frame_end = 1, LAST
scn.render.fps = 30

# ---------------- the watch ----------------
S = 1.7  # the watch at about 3 m across, so the liquid reads at the right scale
rig, watch, mats = build_watch((0.0, 0.0, -0.55), dial_color=(0.004, 0.075, 0.05), bezel_color=(0.008, 0.010, 0.011))
rig.scale = (S, S, S)
watch.rotation_euler = (math.radians(90 - 8), math.radians(4), math.radians(-24))
# a slow quarter-turn while the liquid hits it
rig.rotation_euler = (0, 0, math.radians(-10))
rig.keyframe_insert("rotation_euler", index=2, frame=1)
rig.rotation_euler = (0, 0, math.radians(14))
rig.keyframe_insert("rotation_euler", index=2, frame=LAST)
rig.location = (0.0, 0.0, -0.55)
rig.keyframe_insert("location", index=2, frame=1)
rig.location = (0.0, 0.0, -0.35)
rig.keyframe_insert("location", index=2, frame=LAST)
for fc in rig.animation_data.action.layers[0].strips[0].channelbags[0].fcurves if hasattr(rig.animation_data.action, "layers") else rig.animation_data.action.fcurves:
    for k in fc.keyframe_points:
        k.interpolation = "LINEAR"

# collision proxy: case + strap as simple solids that follow the watch, hidden in renders
case_proxy = cyl("CaseProxy", 0.92, 0.42, (0, 0, 0.02), (0, 0, 0), None, watch, 48)
strap_proxy = box("StrapProxy", (0.50, 2.25, 0.16), (0, -0.0, -0.40), (0, 0, 0), None, watch)
for p in (case_proxy, strap_proxy):
    p.hide_render = True
    p.display_type = "WIRE"
    m = p.modifiers.new("Fluid", "FLUID")
    m.fluid_type = "EFFECTOR"
    m.effector_settings.effector_type = "COLLISION"
    m.effector_settings.surface_distance = 0.12
    m.effector_settings.subframes = 1

# ---------------- liquid ----------------
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.0, 0.0, -0.4))
dom = bpy.context.active_object
dom.name = "LiquidDomain"
dom.scale = (11.0, 9.0, 7.2)
fm = dom.modifiers.new("Fluid", "FLUID")
fm.fluid_type = "DOMAIN"
d = fm.domain_settings
d.domain_type = "LIQUID"
d.resolution_max = RES
d.use_mesh = True
d.mesh_scale = 2
d.mesh_particle_radius = 2.0
d.mesh_smoothen_pos = 1
d.mesh_smoothen_neg = 1
d.use_flip_particles = True
d.flip_ratio = 0.97
d.particle_number = 2
d.particle_randomness = 0.1
d.use_adaptive_timesteps = True
d.cfl_condition = 2.0
d.timesteps_max = 4
d.timesteps_min = 1
d.time_scale = 0.1
d.use_collision_border_front = True
d.use_collision_border_back = True
d.use_collision_border_left = True
d.use_collision_border_right = True
d.use_collision_border_top = True
d.use_collision_border_bottom = True
d.cache_type = "ALL"
d.cache_frame_start = 1
d.cache_frame_end = LAST
d.cache_directory = os.path.join(OUT, "cache") + os.sep
sub = dom.modifiers.new("Subsurf", "SUBSURF")
sub.levels = 0
sub.render_levels = 0  # the sim mesh is already upsampled 2x and smoothed; subdividing it runs out of memory once the splash spreads
dom.data.polygons.foreach_set("use_smooth", [True] * len(dom.data.polygons))

# the burst: a block of liquid behind the watch, fired at it (towards the camera), a little from the right
bpy.ops.mesh.primitive_cube_add(size=1, location=(0.35, 2.5, -0.1))
src = bpy.context.active_object
src.name = "LiquidSource"
src.scale = (2.4, 1.3, 2.0)
src.hide_render = True
src.display_type = "WIRE"
src.modifiers.new("Fluid", "FLUID").fluid_type = "FLOW"
f = src.modifiers["Fluid"].flow_settings
f.flow_type = "LIQUID"
f.flow_behavior = "GEOMETRY"
f.flow_source = "MESH"
f.use_initial_velocity = True
f.velocity_coord = (-1.0, -21.0, 2.0)

# gel shader: tinted clear glass at facing angles, a warm translucent glow at grazing angles
gel = bpy.data.materials.new("FlowGel")
gel.use_nodes = True
nt = gel.node_tree
nt.nodes.clear()
outn = nt.nodes.new("ShaderNodeOutputMaterial")
mix = nt.nodes.new("ShaderNodeMixShader")
fres = nt.nodes.new("ShaderNodeFresnel")
fres.inputs["IOR"].default_value = 1.07
gl = nt.nodes.new("ShaderNodeBsdfGlass")
gl.inputs["Color"].default_value = (0.42, 1.0, 0.76, 1)
gl.inputs["Roughness"].default_value = 0.0
gl.inputs["IOR"].default_value = 1.45
tr = nt.nodes.new("ShaderNodeBsdfTranslucent")
tr.inputs["Color"].default_value = (1.0, 0.74, 0.42, 1)
nt.links.new(fres.outputs[0], mix.inputs[0])
nt.links.new(gl.outputs[0], mix.inputs[1])
nt.links.new(tr.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], outn.inputs[0])
dom.data.materials.append(gel)

# ---------------- set ----------------
# emissive gradient card behind everything: pale mint-white at the top, deep emerald at the bottom,
# with a slow drifting noise so the refractions in the gel keep moving
bpy.ops.mesh.primitive_plane_add(size=1, location=(0.0, 9.0, 0.6))
card = bpy.context.active_object
card.name = "Backdrop"
card.rotation_euler = (math.radians(90), 0, 0)
card.scale = (23, 13, 1)  # covers the 50 mm view at y=9 across the whole x drift
bm = bpy.data.materials.new("BackdropGlow")
bm.use_nodes = True
bt = bm.node_tree
bt.nodes.clear()
o2 = bt.nodes.new("ShaderNodeOutputMaterial")
em = bt.nodes.new("ShaderNodeEmission")
em.inputs["Strength"].default_value = 1.0
tc = bt.nodes.new("ShaderNodeTexCoord")
sep = bt.nodes.new("ShaderNodeSeparateXYZ")
noise = bt.nodes.new("ShaderNodeTexNoise")
noise.noise_dimensions = "4D"
noise.inputs["Scale"].default_value = 1.6
noise.inputs["Detail"].default_value = 1.0
add_driver(noise.inputs["W"], "default_value", "frame / 240.0")
warp = bt.nodes.new("ShaderNodeMath")
warp.operation = "MULTIPLY_ADD"
warp.inputs[2].default_value = 0.0
mulw = bt.nodes.new("ShaderNodeMath")
mulw.operation = "SUBTRACT"
mulw.inputs[1].default_value = 0.5
sc = bt.nodes.new("ShaderNodeMath")
sc.operation = "MULTIPLY"
sc.inputs[1].default_value = 0.10
addy = bt.nodes.new("ShaderNodeMath")
addy.operation = "ADD"
ramp = bt.nodes.new("ShaderNodeValToRGB")
cr = ramp.color_ramp
cr.elements[0].position = 0.0
cr.elements[0].color = (0.0, 0.018, 0.012, 1)
cr.elements[1].position = 1.0
cr.elements[1].color = (0.92, 0.97, 0.95, 1)
e1 = cr.elements.new(0.30)
e1.color = (0.0, 0.15, 0.09, 1)
e2 = cr.elements.new(0.56)
e2.color = (0.10, 0.52, 0.36, 1)
e3 = cr.elements.new(0.80)
e3.color = (0.66, 0.89, 0.82, 1)
bt.links.new(tc.outputs["Generated"], sep.inputs[0])
bt.links.new(tc.outputs["Generated"], noise.inputs["Vector"])
bt.links.new(noise.outputs["Fac"], mulw.inputs[0])
bt.links.new(mulw.outputs[0], sc.inputs[0])
bt.links.new(sep.outputs["Y"], addy.inputs[0])
bt.links.new(sc.outputs[0], addy.inputs[1])
bt.links.new(addy.outputs[0], ramp.inputs["Fac"])
bt.links.new(ramp.outputs["Color"], em.inputs["Color"])
bt.links.new(em.outputs[0], o2.inputs[0])
card.data.materials.append(bm)
card.visible_diffuse = False  # light only through the gel and in reflections; the lamps light the watch

# lights: a big soft key from above the camera, a mint rim from behind left, a weak fill from below
area("Key", (0.0, -5.6, 10.8), (0, 0, -0.4), size=(17, 17), energy=20000, color=(1.0, 0.98, 0.95), camera_visible=False)
area("Rim", (-6.3, 8.4, 2.6), (0, 0, -0.4), size=(17, 17), energy=6000, color=(0.55, 1.0, 0.80), camera_visible=False)
area("Under", (0.0, -5.6, -15.9), (0, 0, -0.4), size=(3.7, 3.7), energy=500, color=(1.0, 1.0, 1.0), camera_visible=False)
wd = bpy.data.worlds.new("World")
scn.world = wd
wd.use_nodes = True
bg = wd.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.55, 0.62, 0.60, 1)
bg.inputs["Strength"].default_value = 0.2

# camera: 50 mm, very shallow focus on the watch, a slow sideways drift
cam_ob = camera((0.9, -15.0, 0.0), (0.9, 0.0, 0.0), lens=50)
cam_ob.rotation_euler = (math.radians(90), 0, 0)
cam_ob.data.dof.use_dof = True
cam_ob.data.dof.focus_object = rig
cam_ob.data.dof.aperture_fstop = 1.2
cam_ob.location.x = 0.9
cam_ob.keyframe_insert("location", index=0, frame=50)
cam_ob.location.x = -1.4
cam_ob.keyframe_insert("location", index=0, frame=LAST)
ad = cam_ob.animation_data.action
for fc in ad.layers[0].strips[0].channelbags[0].fcurves if hasattr(ad, "layers") else ad.fcurves:
    for k in fc.keyframe_points:
        k.interpolation = "LINEAR"

# render settings (Cycles on the GPU, as nova-style product renders)
render_setup(W_, H_, SPP, bounces=12, clamp=8.0, seed=7)
scn.cycles.glossy_bounces = 4
safe(scn.cycles, "caustics_refractive", True)
scn.cycles.use_denoising = True
color_management("AgX - High Contrast")
scn.render.film_transparent = False
scn.render.image_settings.file_format = "PNG"

if MODE == "bake":
    bpy.context.view_layer.objects.active = dom
    dom.select_set(True)
    with bpy.context.temp_override(active_object=dom, object=dom, selected_objects=[dom]):
        bpy.ops.fluid.bake_all()
    print("BAKED", RES, LAST)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "scene.blend"))
print("SAVED", os.path.join(OUT, "scene.blend"))
