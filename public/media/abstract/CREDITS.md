# Abstract glass media: credits and provenance

DesignLike made every file in this folder. They were made **only in Blender** (5.2 LTS, Cycles and EEVEE) from Python scene scripts, and encoded with ffmpeg.
No AI image or video generators were used, and no stock footage, photographs, HDRIs, textures or third-party 3D models.
No real brands, logos, buildings or maps were referenced or reproduced.

Each source script is in `media-src/blender/abstract/` (shared helpers in `ab_common.py` and `../dl_common.py`). `render_all.sh` renders and encodes them one after another:

| File(s) | Script | Notes |
| --- | --- | --- |
| `liquid-glass.*` | `liquid_glass.py` | Cycles. A glass torus with a thin-film (iridescent) coat, displaced by geometry-nodes noise sampled along a circle so the melt loops. Colour comes from emissive cards hidden from the camera and seen only through the glass. 5 s loop (120 frames at 24 fps). |
| `ai-core.*` | `ai_core.py` | Cycles. A glass sphere holding two Fibonacci shells of nodes joined by filaments; pulses run along a stored spline parameter. Light rays are a compositor sun-beam glare from the spark. Orbit rings repeat six times around, so a 60-degree turn per loop is seamless. 5 s loop. |
| `holo-globe.*` | `holo_globe.py` | Cycles. The "landmasses" are abstract noise, not real geography, built to repeat every 90 degrees of longitude, so the globe turns 90 degrees per loop. Arc pulses step a quarter cycle between copies so the loop still closes. 6 s loop (144 frames). |
| `glass-city.*` | `glass_city.py` | EEVEE. A procedural city that repeats every four block rows; the camera glides exactly that distance per loop. Window bays, edges and light trails are shader-driven. 6 s loop (144 frames). |
| `frost-ribbons.*` | `frost_ribbons.py` | Cycles. Two glass ribbons (curves with a rounded-rectangle bevel) drift via looping geometry-nodes noise over a white sweep, with pastel glows behind them and black flags for edge definition. 5 s loop. |
| `flow-watch.*` | `products/flow_watch.py` (+ `watch_model.py`, `render_flow.sh`) | Cycles. A real Mantaflow FLIP liquid simulation, run at 0.1x time, splashing against a procedural dive watch modelled in code. No third-party models, textures or HDRIs. Frames 20–125 play forward then back, so the loop closes. |

Every animated value in every script is periodic over its loop length, so each mp4/webm plays as a seamless loop. Posters (`.jpg`, `.webp`) are frame 0.

## Licence

DesignLike owns these files. They may be shipped with DesignLike products and used on its marketing pages. Blender is GPL; images and videos rendered with it belong to their author and may be used commercially.
