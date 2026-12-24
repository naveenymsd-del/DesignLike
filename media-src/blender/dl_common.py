"""Shared helpers for DesignLike cinematic scenes (Blender 5.x, headless)."""
import bpy, math, os, sys
from mathutils import Vector

TAU = math.tau

def args():
    a = sys.argv
    return a[a.index("--") + 1:] if "--" in a else []

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def safe(obj, attr, val):
    try:
        setattr(obj, attr, val)
    except Exception as e:
        print("skip", attr, e)

def principled(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    for k, v in kw.items():
        try:
            inp = b.inputs[k]
            inp.default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
        except Exception as e:
            print("mat input skip", k, e)
    return m

def emission(name, color, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*color, 1)
    e.inputs["Strength"].default_value = strength
    o = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(e.outputs[0], o.inputs[0])
    return m, e

def add_driver(idblock, path, expr, index=-1):
    fc = idblock.driver_add(path, index) if index >= 0 else idblock.driver_add(path)
    fc.driver.type = "SCRIPTED"
    fc.driver.expression = expr
    return fc

def look_at(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

def camera(loc, target, lens=35, name="Cam"):
    c = bpy.data.cameras.new(name)
    c.lens = lens
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    look_at(o, target)
    bpy.context.scene.camera = o
    return o

def mesh_obj(name, verts, faces, mat=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        me.materials.append(mat)
    return o

def color_management(look="AgX - Medium High Contrast", exposure=0.0):
    s = bpy.context.scene
    safe(s.view_settings, "view_transform", "AgX")
    safe(s.view_settings, "look", look)
    s.view_settings.exposure = exposure

def eevee(samples=64):
    s = bpy.context.scene
    for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            s.render.engine = eng
            break
        except Exception:
            pass
    e = s.eevee
    safe(e, "taa_render_samples", samples)
    safe(e, "use_raytracing", True)
    safe(e, "use_shadows", True)
    safe(e, "volumetric_tile_size", "4")
    safe(e, "volumetric_samples", 96)
    safe(e, "volumetric_end", 60.0)
    safe(e, "use_volumetric_shadows", True)
    safe(e, "shadow_resolution_scale", 1.0)
    try:
        e.ray_tracing_options.resolution_scale = "1"
        e.ray_tracing_options.use_denoise = True
    except Exception as ex:
        print("rt opts", ex)
    safe(e, "use_fast_gi", True)

def cycles(samples=256, gpu=True):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    if gpu:
        p = bpy.context.preferences.addons["cycles"].preferences
        p.compute_device_type = "OPTIX"
        p.get_devices()
        for d in p.devices:
            d.use = d.type == "OPTIX"
        s.cycles.device = "GPU"
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    safe(s.cycles, "denoiser", "OPTIX")
    safe(s.cycles, "use_adaptive_sampling", True)

def resolution(w, h, pct=100):
    r = bpy.context.scene.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, pct

def world(color=(0.01, 0.01, 0.012), strength=1.0, vol_density=0.0, vol_color=(1, 1, 1), anis=0.0):
    w = bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes.get("Background")
    bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength
    if vol_density > 0:
        v = nt.nodes.new("ShaderNodeVolumePrincipled")
        v.inputs["Density"].default_value = vol_density
        v.inputs["Color"].default_value = (*vol_color, 1)
        v.inputs["Anisotropy"].default_value = anis
        out = nt.nodes.get("World Output")
        nt.links.new(v.outputs[0], out.inputs["Volume"])
    return w

def output_png(path, film_transparent=False, rgba=False):
    s = bpy.context.scene
    s.render.filepath = path
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA" if rgba else "RGB"
    s.render.film_transparent = film_transparent

def bloom(threshold=1.0, strength=0.4, size=0.6, kind="Bloom"):
    """Blender 5.x compositor: render layer -> glare -> output."""
    s = bpy.context.scene
    ng = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = ng.nodes.new("CompositorNodeRLayers")
    g = ng.nodes.new("CompositorNodeGlare")
    for k, v in (("Type", kind), ("Threshold", threshold), ("Strength", strength), ("Size", size), ("Quality", "High")):
        try:
            g.inputs[k].default_value = v
        except Exception as e:
            print("glare skip", k, e)
    out = ng.nodes.new("NodeGroupOutput")
    ng.links.new(rl.outputs["Image"], g.inputs["Image"])
    ng.links.new(g.outputs[0], out.inputs[0])
    s.compositing_node_group = ng
    return g
