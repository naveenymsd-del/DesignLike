"""Helpers for the DesignLike abstract glass scenes (Blender 5.2, headless).
Builds on ../dl_common.py. Every animated value is periodic over the loop length T,
so the rendered frames close into a seamless loop."""
import bpy, math, os, sys
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from dl_common import *  # noqa: F401,F403
from mathutils import Vector


def glass(name, color=(1, 1, 1), rough=0.0, ior=1.45, film=0.0, film_ior=1.33, coat=0.0, absorb=None):
    """Principled transmission glass. film = thin-film thickness in nm (iridescence)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["IOR"].default_value = ior
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Thin Film Thickness"].default_value = film
    b.inputs["Thin Film IOR"].default_value = film_ior
    b.inputs["Coat Weight"].default_value = coat
    if absorb:
        nt = m.node_tree
        vol = nt.nodes.new("ShaderNodeVolumeAbsorption")
        vol.inputs["Color"].default_value = (*absorb[0], 1)
        vol.inputs["Density"].default_value = absorb[1]
        nt.links.new(vol.outputs[0], nt.nodes["Material Output"].inputs["Volume"])
    safe(m, "use_raytrace_refraction", True)
    safe(m, "surface_render_method", "DITHERED")
    return m, b


def area(name, loc, target, size=(2, 2), energy=500, color=(1, 1, 1), camera_visible=False, spec=1.0):
    ld = bpy.data.lights.new(name, "AREA")
    ld.shape = "RECTANGLE"
    ld.size, ld.size_y = size
    ld.energy = energy
    ld.color = color
    ld.specular_factor = spec
    o = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    look_at(o, target)
    o.visible_camera = camera_visible
    return o


def emitter_card(name, loc, target, w, h, color, strength, camera_visible=False, soft=True):
    """An emissive card (optionally soft-edged) that the glass refracts. Hidden from camera by default."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (*color, 1)
    e.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    if soft:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        gr = nt.nodes.new("ShaderNodeTexGradient")
        gr.gradient_type = "SPHERICAL"
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Location"].default_value = (0, 0, 0)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        nt.links.new(mp.outputs[0], gr.inputs["Vector"])
        mul = nt.nodes.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = strength
        nt.links.new(gr.outputs["Fac"], mul.inputs[0])
        nt.links.new(mul.outputs[0], e.inputs["Strength"])
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mix = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(gr.outputs["Fac"], mix.inputs[0])
        nt.links.new(tr.outputs[0], mix.inputs[1])
        nt.links.new(e.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs[0])
    else:
        nt.links.new(e.outputs[0], out.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=2, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = (w / 2, h / 2, 1)
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(m)
    o.visible_camera = camera_visible
    o.visible_shadow = False
    return o, e


def sweep(name, color, rough=0.55, y=4.0, z0=-1.6, width=40, radius=3.0):
    """Seamless studio sweep: floor that curves up into a back wall."""
    verts, faces = [], []
    prof = []
    for i in range(14):
        prof.append((-12 + i * (y - radius + 12) / 13, z0))
    for i in range(1, 25):
        a = (i / 24) * math.pi / 2
        prof.append((y - radius + radius * math.sin(a), z0 + radius - radius * math.cos(a)))
    for i in range(1, 8):
        prof.append((y, z0 + radius + i * 3.0))
    nx = 2
    for j, (py, pz) in enumerate(prof):
        for i in range(nx):
            verts.append((-width / 2 + width * i, py, pz))
    for j in range(len(prof) - 1):
        a = j * nx
        faces.append((a, a + 1, a + nx + 1, a + nx))
    m = principled(name + "Mat", color, rough)
    return mesh_obj(name, verts, faces, m)


def gn_noise_displace(obj, scale=0.9, amount=0.45, loop_radius=1.0, frames=120, detail=2.0, twist=0.0):
    """Geometry-nodes modifier: displaces along the normal by noise sampled at
    position + a point travelling on a circle (period = frames), so the morph loops.
    Optional twist (radians) about Z, also periodic."""
    ng = bpy.data.node_groups.new(obj.name + "Morph", "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N = ng.nodes
    L = ng.links
    gi = N.new("NodeGroupInput")
    go = N.new("NodeGroupOutput")
    pos = N.new("GeometryNodeInputPosition")
    nrm = N.new("GeometryNodeInputNormal")
    off = N.new("ShaderNodeCombineXYZ")
    w = "frame*%.8f" % (TAU / frames)
    add_driver(off.inputs[0], "default_value", "%f*cos(%s)" % (loop_radius, w))
    add_driver(off.inputs[1], "default_value", "%f*sin(%s)" % (loop_radius, w))
    add_v = N.new("ShaderNodeVectorMath")
    add_v.operation = "ADD"
    L.new(pos.outputs[0], add_v.inputs[0])
    L.new(off.outputs[0], add_v.inputs[1])
    nz = N.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = detail
    nz.inputs["Roughness"].default_value = 0.45
    L.new(add_v.outputs[0], nz.inputs["Vector"])
    sub = N.new("ShaderNodeMath")
    sub.operation = "SUBTRACT"
    sub.inputs[1].default_value = 0.5
    L.new(nz.outputs["Fac"], sub.inputs[0])
    mul = N.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = amount
    L.new(sub.outputs[0], mul.inputs[0])
    sc = N.new("ShaderNodeVectorMath")
    sc.operation = "SCALE"
    L.new(nrm.outputs[0], sc.inputs[0])
    L.new(mul.outputs[0], sc.inputs["Scale"])
    sp = N.new("GeometryNodeSetPosition")
    L.new(gi.outputs[0], sp.inputs["Geometry"])
    L.new(sc.outputs[0], sp.inputs["Offset"])
    last = sp
    if twist:
        # rotate each point about Z by twist * z * sin(w)
        pos2 = N.new("GeometryNodeInputPosition")
        sep = N.new("ShaderNodeSeparateXYZ")
        L.new(pos2.outputs[0], sep.inputs[0])
        ang = N.new("ShaderNodeMath")
        ang.operation = "MULTIPLY"
        L.new(sep.outputs[2], ang.inputs[0])
        add_driver(ang.inputs[1], "default_value", "%f*sin(%s)" % (twist, w))
        comb = N.new("ShaderNodeCombineXYZ")
        L.new(ang.outputs[0], comb.inputs[2])
        rot = N.new("ShaderNodeVectorRotate")
        rot.rotation_type = "EULER_XYZ"
        L.new(pos2.outputs[0], rot.inputs["Vector"])
        L.new(comb.outputs[0], rot.inputs["Rotation"])
        sp2 = N.new("GeometryNodeSetPosition")
        L.new(sp.outputs[0], sp2.inputs["Geometry"])
        L.new(rot.outputs[0], sp2.inputs["Position"])
        last = sp2
    sm = N.new("GeometryNodeSetShadeSmooth")
    L.new(last.outputs[0], sm.inputs["Geometry"])
    L.new(sm.outputs[0], go.inputs[0])
    mod = obj.modifiers.new("Morph", "NODES")
    mod.node_group = ng
    return ng


def finish(out_dir, still=False, frame=0, save=True):
    scn = bpy.context.scene
    if scn.render.engine == "CYCLES":
        scn.render.use_persistent_data = True
    os.makedirs(out_dir, exist_ok=True)
    output_png(os.path.join(out_dir, "f_"))
    if save:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out_dir, "scene.blend"))
    if still:
        scn.frame_set(frame)
        scn.render.filepath = os.path.join(out_dir, "still_%04d.png" % frame)
        bpy.ops.render.render(write_still=True)
    else:
        bpy.ops.render.render(animation=True)


def tube_group(name, radius, taper=True, res=6):
    """GN group: stores spline parameter as point attribute 't', then sweeps a circle (optionally tapered)."""
    ng = bpy.data.node_groups.new(name, "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = ng.nodes, ng.links
    gi = N.new("NodeGroupInput"); go = N.new("NodeGroupOutput")
    spar = N.new("GeometryNodeSplineParameter")
    store = N.new("GeometryNodeStoreNamedAttribute"); store.data_type = "FLOAT"; store.domain = "POINT"
    store.inputs["Name"].default_value = "t"
    L.new(gi.outputs[0], store.inputs["Geometry"]); L.new(spar.outputs["Factor"], store.inputs["Value"])
    cur = store
    if taper:
        fl = N.new("ShaderNodeFloatCurve")
        c = fl.mapping.curves[0]
        c.points[0].location = (0, 0.2); c.points[1].location = (1, 0.2)
        c.points.new(0.5, 1.0)
        fl.mapping.update()
        L.new(spar.outputs["Factor"], fl.inputs["Value"])
        srad = N.new("GeometryNodeSetCurveRadius")
        L.new(store.outputs[0], srad.inputs["Curve"]); L.new(fl.outputs[0], srad.inputs["Radius"])
        cur = srad
    circ = N.new("GeometryNodeCurvePrimitiveCircle"); circ.inputs["Resolution"].default_value = res
    circ.inputs["Radius"].default_value = radius
    c2m = N.new("GeometryNodeCurveToMesh")
    L.new(cur.outputs[0], c2m.inputs["Curve"]); L.new(circ.outputs["Curve"], c2m.inputs["Profile Curve"])
    shade = N.new("GeometryNodeSetShadeSmooth")
    L.new(c2m.outputs[0], shade.inputs["Geometry"])
    L.new(shade.outputs[0], go.inputs[0])
    return ng


def pulse_material(name, color, base, peak, cycles_per_loop, phase, frames, tail=0.22, head_gate=None):
    """Emission that runs along attribute 't' (0..1): a bright head with a fading tail.
    cycles_per_loop may be fractional; the caller is responsible for loop continuity."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    at = nt.nodes.new("ShaderNodeAttribute"); at.attribute_name = "t"
    sub = nt.nodes.new("ShaderNodeMath"); sub.operation = "SUBTRACT"
    add_driver(sub.inputs[1], "default_value", "%f*frame/%d - %f" % (cycles_per_loop, frames, phase))
    nt.links.new(at.outputs["Fac"], sub.inputs[0])
    fr = nt.nodes.new("ShaderNodeMath"); fr.operation = "FRACT"
    nt.links.new(sub.outputs[0], fr.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value = 1 - tail; mr.inputs[2].default_value = 1.0
    mr.inputs[3].default_value = 0.0; mr.inputs[4].default_value = 1.0
    nt.links.new(fr.outputs[0], mr.inputs[0])
    p3 = nt.nodes.new("ShaderNodeMath"); p3.operation = "POWER"; p3.inputs[1].default_value = 3.0
    nt.links.new(mr.outputs[0], p3.inputs[0])
    st = nt.nodes.new("ShaderNodeMath"); st.operation = "MULTIPLY_ADD"
    st.inputs[1].default_value = peak; st.inputs[2].default_value = base
    nt.links.new(p3.outputs[0], st.inputs[0])
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (*color, 1)
    nt.links.new(st.outputs[0], e.inputs["Strength"])
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0])
    return m


def instance_points(name, points, radius, mat, subdiv=1):
    """A vertex cloud with a GN modifier instancing a small ico sphere on every point."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in points], [], [])
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    ng = bpy.data.node_groups.new(name + "Inst", "GeometryNodeTree")
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = ng.nodes, ng.links
    gi = N.new("NodeGroupInput"); go = N.new("NodeGroupOutput")
    ico = N.new("GeometryNodeMeshIcoSphere"); ico.inputs["Radius"].default_value = radius; ico.inputs["Subdivisions"].default_value = subdiv
    sm = N.new("GeometryNodeSetMaterial"); sm.inputs["Material"].default_value = mat
    L.new(ico.outputs["Mesh"], sm.inputs["Geometry"])
    inst = N.new("GeometryNodeInstanceOnPoints")
    L.new(gi.outputs[0], inst.inputs["Points"]); L.new(sm.outputs[0], inst.inputs["Instance"])
    L.new(inst.outputs[0], go.inputs[0])
    mod = o.modifiers.new("Inst", "NODES"); mod.node_group = ng
    return o
