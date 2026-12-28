# Character media: credits and provenance

DesignLike made every file in this folder. The three characters are **original designs, modelled, rigged, animated and rendered only in Blender** (5.2.1 LTS, Cycles) from Python scene scripts, and encoded with ffmpeg.
No AI image or video generators were used, and no stock footage, photographs, textures, third-party 3D models or base meshes.
Owner references were used only to describe a mood. None of their characters, logos, brand names or copy were traced, modelled on or reproduced.

Each source script is in `media-src/blender/characters/` (shared helpers in `char_common.py`, which builds on `../dl_common.py`). Running a script again rebuilds the frames.

| File(s) | Script | Notes |
| --- | --- | --- |
| `tuck-idle.*`, `tuck-think.*`, `tuck-wave.*`, `tuck-celebrate.*`, `tuck-hopin.*`, `tuck-poster.webp`, `tuck-tracks.json` | `robot_tuck.py` (`encode_alpha.sh`) | **Tuck**, a pebble-shaped helper robot for a fictional errand app: ivory ceramic body with a seam line, smoked-glass face screen, tangerine ear-fins, a springy antenna with a glowing bead, floating mitten hands and a hover ring. Five clips share one 48-frame idle cycle, so they chain without a pop. The videos are "stacked alpha" (premultiplied colour above, alpha matte below) with a shadow-catcher shadow. The face is not baked into the video: `tuck-tracks.json` holds the screen's projected centre, right-edge and top-edge points for every frame, and the web component draws the eyes live. |
| `wick.*` | `spirit_lumen.py` (`../encode_loop.sh`) | **Wick**, a chibi lantern spirit for a fictional game ("Lanternwake"): spruce-ink hood with a rust lining, porcelain mask mended with a gold kintsugi seam, jade eyes, branching bone antlers with gold caps, a brass lantern on a chain, and a hem that breaks into drifting shards and re-forms. Snowfield, snowfall and lighting are procedural. One 5 s loop (120 frames at 24 fps), periodic in every motion. |
| `pell-idle.*`, `pell-walk.*`, `pell-sprint.*`, `pell-stretch.*`, `pell-turntable.*` | `voxel_pell.py` (`../encode_loop.sh`) | **Pell**, a voxel courier-ranger for a fictional indie game ("Lowland Post"): rust beanie with fog goggles, mustard scarf with a trailing tail, deep-teal coat, satchel, bedroll pack and a short cutlass. It is built voxel by voxel in code (one bevelled mesh per body part, pivoting at its joints). Loops: combat idle, walk and sprint (2 s each), stretch (4 s) and a 5 s turntable. |

**Blender** is GPL. Images and videos rendered with Blender belong to their author and may be used commercially.

## Licence

DesignLike owns these files. They may be shipped with DesignLike products and used on its marketing pages.
