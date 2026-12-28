"""
Converts Microsoft Rocketbox avatars (MIT licence, github.com/microsoft/Microsoft-Rocketbox) to small GLBs
for the HITEC City film, with the animation clips the film uses attached as named actions.

blender -b -P rocketbox_convert.py -- <raw dir> <out dir> <Avatar_Name>[,<Avatar_Name>...]

Each GLB gets actions: walk, idle, wait, umbrella (and phone for men). Textures are downscaled to 512 px JPEG
(hair/eyelash opacity kept as PNG alpha), which is plenty for people a few dozen pixels tall.
"""
import bpy, sys, os

argv = sys.argv[sys.argv.index("--") + 1:]
RAW, OUT, NAMES = os.path.abspath(argv[0]), os.path.abspath(argv[1]), argv[2].split(",")
os.makedirs(OUT, exist_ok=True)
ANIM = os.path.join(RAW, "Animations")
CLIPS = {
    "f": {"walk": "all_animations_max_motextr_xy/f_walk_neutral_01", "idle": "all_animations_max_motextr_static/f_idle_neutral_02",
          "wait": "all_animations_max_motextr_static/f_idle_waiting_01", "umbrella": "all_animations_max_motextr_static/f_umbrella_idle_01"},
    "m": {"walk": "all_animations_max_motextr_xy/m_walk_neutral_01", "idle": "all_animations_max_motextr_static/m_idle_neutral_02",
          "wait": "all_animations_max_motextr_static/m_idle_waiting_02", "umbrella": "all_animations_max_motextr_static/m_umbrella_idle_01",
          "phone": "all_animations_max_motextr_static/m_cell_phone_textmessage"},
}


def armature():
    return next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")


def shrink_images(name):
    for img in list(bpy.data.images):
        if img.size[0] == 0:
            bpy.data.images.remove(img)
            continue
        if img.size[0] > 512:
            img.scale(512, 512)
        alpha = "opacity" in img.name.lower()
        img.file_format = "PNG" if alpha else "JPEG"


def rebuild_materials(name):
    """The FBX points at textures on the original artist's disk; rebuild each material from Textures/<material>_color.tga."""
    tex_dir = os.path.join(RAW, "Avatars", "Adults", name, "Textures")
    files = {f.lower(): os.path.join(tex_dir, f) for f in os.listdir(tex_dir)}
    for m in bpy.data.materials:
        nt = m.node_tree
        nt.nodes.clear()
        out = nt.nodes.new("ShaderNodeOutputMaterial")
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
        nt.links.new(bsdf.outputs[0], out.inputs[0])
        bsdf.inputs["Roughness"].default_value = 0.7
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = 0.3
        path = files.get(f"{m.name.lower()}_color.tga")
        if not path:
            # e.g. a head material on an avatar that only ships a body map
            alt = [v for k, v in files.items() if k.endswith("_color.tga") and "opacity" not in k]
            path = alt[0] if alt else None
            print(f"   material {m.name}: no own texture, using {os.path.basename(path) if path else 'none'}")
        if path:
            img = bpy.data.images.load(path)
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = img
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
            if "opacity" in m.name.lower():
                nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
                try:
                    m.surface_render_method = "DITHERED"
                except AttributeError:
                    pass


for name in NAMES:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sex = "f" if name.startswith("Female") else "m"
    bpy.ops.import_scene.fbx(filepath=os.path.join(RAW, "Avatars", "Adults", name, "Export", f"{name}.fbx"), automatic_bone_orientation=False)
    arm = armature()
    arm.name = name
    base_objs = set(bpy.context.scene.objects)
    for clip, rel in CLIPS[sex].items():
        before = set(bpy.data.actions)
        bpy.ops.import_scene.fbx(filepath=os.path.join(ANIM, rel + ".max.fbx"), automatic_bone_orientation=False)
        src = next((o for o in bpy.context.scene.objects if o not in base_objs and o.type == "ARMATURE"), None)
        if not src or not src.animation_data or not src.animation_data.action:
            print(f"!! no skeleton action in {rel}")
            continue
        f0, f1 = (int(v) for v in src.animation_data.action.frame_range)
        # retarget: every avatar bone follows the clip skeleton's bone in world space, then bake to a fresh action.
        # (Copying local rotations breaks on avatars whose arm bones rest at a different angle.)
        for pb in arm.pose.bones:
            if pb.name in src.pose.bones:
                c = pb.constraints.new("COPY_ROTATION")
                c.target, c.subtarget = src, pb.name
                c.target_space = c.owner_space = "WORLD"
        bpy.ops.object.select_all(action="DESELECT")
        bpy.context.view_layer.objects.active = arm
        arm.select_set(True)
        bpy.ops.object.mode_set(mode="POSE")
        bpy.ops.pose.select_all(action="SELECT")
        arm.animation_data_create()
        arm.animation_data.action = None
        step = 1 if f1 - f0 < 400 else 2
        bpy.ops.nla.bake(frame_start=f0, frame_end=f1, step=step, only_selected=True, visual_keying=True, clear_constraints=True, use_current_action=False, bake_types={"POSE"})
        bpy.ops.object.mode_set(mode="OBJECT")
        act = arm.animation_data.action
        act.name = clip
        act.use_fake_user = True
        arm.animation_data.action = None
        for o in list(bpy.context.scene.objects):
            if o not in base_objs:
                bpy.data.objects.remove(o, do_unlink=True)
        for a in [a for a in bpy.data.actions if a not in before and a is not act]:
            bpy.data.actions.remove(a)
    # push every clip onto its own NLA track so the exporter writes them all
    arm.animation_data_create()
    for act in [a for a in bpy.data.actions if a.name in CLIPS[sex]]:
        tr = arm.animation_data.nla_tracks.new()
        tr.name = act.name
        st = tr.strips.new(act.name, int(act.frame_range[0]), act)
        # Blender 5 actions have slots bound to the object they were imported on; point the strip at that slot
        if hasattr(st, "action_slot") and len(getattr(act, "slots", [])):
            st.action_slot = act.slots[0]
        tr.mute = False
    arm.animation_data.action = None
    rebuild_materials(name)
    for a in list(bpy.data.actions):
        if a.name not in CLIPS[sex]:
            bpy.data.actions.remove(a)
    shrink_images(name)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    dims = max(o.dimensions.z * o.matrix_world.to_scale().z for o in meshes) if meshes else 0
    print(f"{name}: meshes {len(meshes)}, height ~{dims:.2f} m, actions {[a.name for a in bpy.data.actions]}")
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT, f"{name}.glb"), export_format="GLB", export_animations=True,
        export_animation_mode="NLA_TRACKS", export_image_format="AUTO", export_jpeg_quality=82,
        export_skins=True, export_morph=False,
    )
