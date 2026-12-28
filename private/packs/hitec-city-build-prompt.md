# Build prompt: a real city district, rebuilt in code (film + live 3D hero)

Paste this into Claude Code, Cursor or another coding agent, in an empty folder, to rebuild the HITEC City project from scratch or to make the same thing for your own city. Change the area block first. Work through the steps in order; check each step against its "done when" line before moving on.

---

## Goal

Build two things from one OpenStreetMap area:

1. **A 38 second silent film** (1920x1080, 30 fps) rendered with Remotion + React Three Fiber: a night flight over a rainy city district, dropping from the clouds onto a main road, sweeping the area with a scan ring, glowing roads as a crowd heat map, a street-level look at a bus stop with real 3D people, then climbing out as the power grid goes down until one window is left lit.
2. **A live 3D hero section** for a website: the same district extruded in three.js in the browser, slow orbit, lit windows, traffic lights moving on the real lanes, a scan button, a crowd density toggle and a button that opens the film in an accessible dialog.

Everything must be deterministic (a function of the frame number), so any frame renders the same every time.

## Area

```json
{
  "slug": "hitec-city",
  "place": "HITEC City, Hyderabad",
  "landmark": { "name": "Cyber Towers", "lat": 17.4505, "lon": 78.3812, "height": 40 },
  "bbox": [17.4444, 78.3749, 17.4564, 78.3871]
}
```

Coordinates in the scene are metres around the landmark: x = east, z = south, y = up. Drive on the left if the country does (India does).

## Stack (pin these versions)

remotion and @remotion/cli, @remotion/three, @remotion/fonts 4.0.551; three 0.180; @react-three/fiber 9.8.2; @react-three/drei 10.7.9; @react-three/postprocessing 3.2.2 with postprocessing 6.39.6; React 19.2; TypeScript 5.9. Blender 4.x or 5.x for vehicles and people. Self-host the HUD font (IBM Plex Mono, OFL) through @remotion/fonts.

## Step 1: map data

- `scripts/fetch-osm.mjs`: one Overpass query for `building` ways and relations, `highway` ways and `railway~rail|subway|light_rail` inside the bbox, `out body geom`. Save to `data/raw/<slug>.json`; never download again if the file exists. Respect the Overpass usage policy (one request, a timeout, a fallback endpoint).
- `scripts/build-city.mjs`: project lat/lon to metres around the landmark. Building height: the `height` tag, else `building:levels` x 3.4 m, else a deterministic 6 to 24 m estimate from a hash of the OSM id (larger footprints a little taller). Keep courtyards as holes, skip footprints under 4 m². Extrude, merge every building into one geometry, and store the building index and height on every vertex so shaders can treat buildings separately. Export `public/city.glb` with GLTFExporter (polyfill FileReader in Node). Write roads (with lane count and a speed class) and rail polylines to `public/streets.json`.
- Done when: a top-down still of the GLB matches the OSM map of the area.

**Credit:** OpenStreetMap data is ODbL. Show "Map data © OpenStreetMap contributors" in the film credits and in the hero, and say that building heights are partly estimated.

## Step 2: the city look (shaders, not textures)

- Buildings: a MeshStandardMaterial with `onBeforeCompile`. Windows on 3.6 m floors and 4 m bays from world position, warm and cool groups per building, some floors dark, a few offices switching on and off over time. A rise animation (buildings grow out of the ground outward from the landmark), a scan ring uniform (a ring that climbs each building it passes) and a lights-out uniform that turns the grid off by distance, keeping exactly one window lit: choose it by facade angle so it faces the final camera.
- Ground: wet asphalt with reflections, lane markings from the street data, and a heat-map mode where roads glow purple to yellow with moving pulses and a soft edge glow. Fade the heat in from 0:05, soften it when the camera is high, dim it when the grid goes down.
- Street lamps: sodium pools along every kerb (instanced sprites).
- Atmosphere: rain streaks, fog that hides the map edge, clouds that thin near and below the camera so the opening never turns into a brown wash.
- Post: Bloom (threshold ~0.55, mipmap blur) and a light vignette.

## Step 3: traffic and vehicles

- Model five original low-poly vehicles in Blender with a Python script (no downloaded models): sedan, hatchback, SUV, auto-rickshaw and a city bus. Named materials (Paint, Glass, Trim, Tyre, Rim, Chrome, HeadLamp, TailLamp), front facing -Y, exported as GLB.
- In three.js split each model into a paint part (one merged geometry, tinted per instance with `setColorAt`) and the rest (grouped geometry with a material array). Draw each kind as two InstancedMeshes.
- Lanes from the street data; a car's position is `(offset + speed * time) mod laneLength`. Buses only on major roads, about 6 %; then auto-rickshaws 18 %, sedans 28 %, hatchbacks 28 %, SUVs 20 %. Headlights white towards the camera, tail lights red, plus additive glow sprites.

## Step 4: metro

- The elevated metro on its real rail alignment from OSM: twin U-girder decks at ~9.5 m on round pillars with T caps (merge pillar spots that sit side by side so twin tracks share one pillar).
- Two 3-car trains in opposite directions, chained from the rail polylines whose ends meet. Car body: a rounded cross-section extruded along the car, with livery and lights in the shader (doors every 5.4 m, lit windows, a blue stripe, cab glass), bogies, white head lamps and red tail lamps. Place each car from two bogie points so it follows curves.
- Time the trains so one passes over the street-level scene and one crosses the landmark during the closing orbit.

## Step 5: people

- Use Microsoft Rocketbox avatars (MIT licence, github.com/microsoft/Microsoft-Rocketbox): a few adults and the walk, idle, wait, umbrella and phone clips.
- Blender script: import the avatar FBX, then for each clip import the animation FBX and take the action of its skeleton armature (each clip brings several actions). The avatars' bone rests differ from the animation rig, so retarget: add a world-space Copy Rotation constraint on each matching pose bone and bake with `bpy.ops.nla.bake(visual_keying=True, clear_constraints=True)`. Put each baked action on its own unmuted NLA track. Rebuild materials from the local textures, shrink images to 512 px and export GLB with NLA tracks.
- In three.js: load each GLB once, update the skeleton before measuring the bounding box, scale to a realistic height, play rotation tracks only (the position tracks are in centimetres), attach an umbrella or phone to the right hand bone sized from the bone's world scale, and keep the umbrella upright.
- Never put a real person's face on a character without permission.

## Step 6: camera and story

- A keyframed camera path (position, look-at, fov) with smooth interpolation, a speed check (no more than a few hundred m/s), and roll that scales with speed so there is no wobble when hovering.
- Beats at 30 fps: rise ends 150; heat on from 150; scan from 560; street-level people scan ~826; climb out ~905; lights out 1000 to 1055; credit from 1080; end 1140.
- HUD (IBM Plex Mono, self-hosted): area name, clock, lat/lon, altitude, speed, heading, a short radio log, a search-area checklist, a status line, and face tags ("NOT HIM") over people at the stop. Credits at the end with the OSM line.

## Step 7: render

- Stills: `npx remotion still src/index.ts Film out/x.png --frame=N --gl=angle --scale=0.5`. Never run two renders at once on one GPU.
- Final: render a 120 fps composition in 4 parts, join, then `tmix=frames=2,select='eq(mod(n,4),1)',setpts=N/30/TB` for soft motion blur at 30 fps. Check the frame count, the duration and `blackdetect`.
- Web copy: 1280x720 H.264, about 13 MB, plus a WebP poster.

## Step 8: live hero (website)

- Slim the footprints and streets to two small JSON files (~90 KB together). In the browser, extrude them with three.js on load, reuse the window and heat shaders, orbit slowly, pause off-screen and on `document.hidden`, and render a still frame under `prefers-reduced-motion`.
- Overlay: a real h1, a scan button, a crowd density toggle (aria-pressed) with a labelled legend so density is not shown by colour alone, a panel of figures clearly marked "Sample data", the OSM credit always visible, and a film button that opens a modal dialog (preload none, closes on Esc, returns focus).

## Quality bar

No fake data shown as real, no dead buttons, keyboard access with visible focus, WCAG 2.2 AA contrast, strict TypeScript (no `any`), lint clean, per-frame three.js updates in layout effects reached through refs.
