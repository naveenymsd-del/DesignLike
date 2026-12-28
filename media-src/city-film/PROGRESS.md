# HITEC City, rebuilt in code — progress

A Remotion + three.js film of HITEC City (Hyderabad) built from OpenStreetMap data, following the @zaldintech "city rebuilt in code" workflow step by step. The same city data will also drive a live interactive 3D hero in the DesignLike library.

Owner decisions (2026-12-28): area HITEC City with Cyber Towers as the landmark; deliver both a rendered film and a live 3D hero; silent for now (ElevenLabs later, owner adds the key to .env); include 3D people (Rocketbox, MIT). List files and sizes before downloading them.

## Step 1 — project (done)
- `media-src/city-film/`, its own package.json, so the website doesn't carry Remotion/three deps. Pinned versions: remotion and @remotion/* 4.0.551, three 0.180, @react-three/fiber 9.8.2, drei 10.7.9, postprocessing 3.2.2 / 6.39.6, react 19.2.
- Test composition `Test` (boxes + light + frame-driven camera). `npx remotion still src/index.ts Test out/test.png --gl=angle` works on this Windows laptop (RTX 3050).
- node_modules, out/ and data/raw/ are git-ignored.

## Step 2 — map (done)
- `area.json`: bbox 17.4444, 78.3749, 17.4564, 78.3871 (about 1.3 x 1.3 km); landmark Cyber Towers 17.4505, 78.3812.
- `npm run fetch-map` (scripts/fetch-osm.mjs) calls Overpass with 30 s retries and never re-downloads.
- Result: 596 buildings (590 ways, 6 relations), 422 roads, 8 rail ways (the elevated Hyderabad Metro). **0 buildings have a height tag; 24 have building:levels.** Nearly every height is an estimate; say so if asked about accuracy.

## Step 3 — 3D city (done, awaiting owner feedback)
- `npm run build-city` (scripts/build-city.mjs) writes `public/city.glb` (962 KB, 30,744 vertices, one mesh) and `public/streets.json` (roads, rail, metadata, named buildings).
- Projection: metres around Cyber Towers, x east, z south, y up. Heights: tag, else levels x 3.4 m, else a deterministic 6–24 m estimate from the OSM id (bigger footprints a little taller). Courtyards kept as holes; under 4 m² skipped. Per-vertex `_building` index and `_height`.
- OSM labels the Cyber Towers footprint with a tenant name ("PeopleLink…"); the round footprint confirms it. Height override 40 m (estimate) in area.json.
- Node GLTFExporter needs a FileReader shim (in the script).
- Checks: `node scripts/topview.mjs` → out/topview.svg (rasterize with Edge via Playwright; ffmpeg has no SVG decoder). North up, roads between buildings, metro curving round Cyber Towers: matches openstreetmap.org.
- `CityAbove` composition: first 3D still, out/city-above.png. `useCity()` holds the render (delayRender) until the GLB loads, so there are no black first frames.

## Next
- Owner feedback on the from-above still (heights look low because OSM has almost none).
- Step 4: night look (shader windows, wet asphalt, traffic on real roads, haze, clouds, rain, bloom/grain/vignette); four stills.

## Step 3b — heights (done)
- Owner chose real floor counts for known towers: `floorEstimates` in area.json (33 buildings, 3.6 m/floor, marked as estimates). Result: 17 from OSM levels, 33 floor estimates, 545 automatic estimates, Cyber Towers 40 m.

## Step 4 — night look (first pass done, awaiting owner notes)
- scene/CityMesh.tsx: shader windows (3.6 m floors, 4 m columns, irregular lit groups, warm/cool, dark floors, lit shop fronts), fade to average when sub-pixel, roof tone, roof-edge glow; uniforms ready for rise, scan ring, windows-off ending.
- scene/Ground.tsx: MeshReflectorMaterial wet ground; road ribbons from the real roads with curbs, centre dashes and lane lines (service roads not drawn); metro viaduct lines.
- scene/Lamps.tsx: sodium lamps every 28–38 m on both sides of lit roads, with warm pools on the ground.
- scene/Traffic.tsx: car lights on real roads, keep-left (India); head/tail colour picked in the shader from travel direction vs camera.
- scene/Atmosphere.tsx: clouds at 760–900 m lit orange from below; rain box following the camera, fading with altitude.
- scene/CityScene.tsx: fog, bloom, vignette; deterministic grain overlay (postprocessing Noise isn't deterministic). Camera near plane scales with height.
- Bugs solved: ribbons/pools were back-face culled from above (now DoubleSide); clouds sitting between the camera and city; an orange fill light turning the ground to sand.
- Stills: out/look-high.png, look-towers.png, look-street.png, look-down.png.
- Known gaps for the next pass: wet reflections are faint at street level (consider stretched reflection streaks under lights); lamp heads have no poles; cars are lights only (no bodies) at street level.

## Step 4b — night look, second pass (done)
- Wet reflections: a mirrored copy of the city (scale y -1) under a semi-transparent wet ground (MeshReflectorMaterial removed: it showed nothing). Lamp reflection streaks stretched toward the camera (clamped: a negative pow went NaN through bloom and blacked out frames). Lamp poles, instanced car bodies with lit head/tail bands, metro viaduct deck, pillars and a lit 3-car train.

## Step 5 — flight path (done)
- src/path.ts: 38 s at 30 fps (1140 frames). Hermite keys with Fritsch–Carlson limited tangents (no overshoot), bank into turns scaled by speed (no wobble at a hover), speed-scaled handheld shake.
- Shots: drop through clouds, dive onto the real Kondapur road carriageway, swing round Cyber Towers along the curved metro, climb for the area scan, crowd map, descend to the bus stop (2 s hold), climb out, end east of the tower (directions 0–20° are the only ones with no building blocking it; checked from footprints).
- `npx tsx scripts/check-path.ts`: path clear: no frame inside a building or below the ground.

## Step 6 — story beats (done)
- Film.tsx BEATS: rise 0–150, area scan from Cyber Towers 560 (8.5 m/frame, ground + roads + building edges), crowd heat map 690–750 (purple→yellow on roads), bus-stop scan 826 (small ring from the stop), lights out 1000–1055 with exactly one window left on (floor 6, facade facing the final camera), credits 1080.
- Clouds thin near the camera and break into wisps when seen from above (the opening was a flat brown wash).

## Step 7 — people (done with original figures; Rocketbox pending owner approval)
- src/people.ts: 9 people at a bus stop on the east footpath of HITEC City Road (southbound carriageway), found by searching the map for a spot clear of every road and building with room for the camera: a queue of 4, 2 under umbrellas, 1 on a phone, 2 walking. Heights 1.52–1.75 m; varied skin tones and clothes.
- scene/Crowd.tsx: original low-poly figures; walk cycle driven by distance travelled (stride 0.72 × height, no foot sliding); lit bus shelter (roof strip + advert light box that light the people).
- Rocketbox (MIT, github.com/microsoft/Microsoft-Rocketbox): 8 adult avatars ≈ 0.6 MB FBX + ≈ 41 MB textures each (≈ 330 MB), walk/umbrella/waiting clips ≈ 25 MB. Not downloaded: waiting for the owner's yes.

## Step 8 — HUD and credit (done)
- src/Hud.tsx, self-hosted IBM Plex Mono (public/fonts, via @remotion/fonts). Top-left place + status; top-right clock, real lat/lon from the camera, altitude, speed, heading; bottom-left search areas WAIT/SCAN/CLEAR; bottom-centre typed radio captions (film is silent); thin corner marks.
- "NOT HIM" tags: brackets close in on each person as the bus-stop ring reaches them; label for ~1.5 s, then dim brackets only.
- End card from 1080: title, real counts, "Map data © OpenStreetMap contributors · Building heights partly estimated". No AI-generated images are used anywhere.

## Step 10 — renders (done)
- Preview: out/preview.mp4 (960x540, 1140 frames, 38.0 s), out/contact.png (one frame per second). blackdetect: no black frames.
- Final: Film120 rendered in 4 parts (`--gl=angle --muted --concurrency=2 --crf=14`), joined, then `tmix=frames=2,select='eq(mod(n,4),1)',setpts=N/30/TB` → out/hitec-city-film.mp4: 1920x1080, 30 fps, 1140 frames, 38.0 s, 120 MB, no black frames.
- Lint: the source passes the website's strict eslint (react-hooks/immutability): per-frame three.js updates happen in layout effects, reached through refs. Verified the refactor changes no pixels in a meaningful way: frame 300 vs the pre-refactor preview frame 300 is 36 dB PSNR (vs 17.7 dB for frames 299/301), so timing is identical.
- Root tsconfig/eslint exclude media-src (separate project, own tsconfig); check it with `npx tsc --noEmit -p media-src/city-film` and `npx eslint media-src/city-film/src --no-ignore`.

## Step 11 — v2 (owner feedback: glowing roads from 0:05, metro, real vehicles and people)
- Roads: the heat-map road glow (purple to yellow, flowing pulses, edge glow, lane markings) is on from frame 150 (0:05) to the end, softer when the camera is high and dimmed when the grid goes down.
- Vehicles: original low-poly sedan, hatchback, SUV, auto-rickshaw and bus modelled in Blender (`media-src/blender/vehicles/vehicles.py`), exported to `public/vehicles/*.glb`, drawn as instanced meshes with per-car paint. Buses only on major roads.
- People: 9 Microsoft Rocketbox avatars (MIT, licence in `public/people/LICENSE-ROCKETBOX.txt`), converted by `media-src/blender/characters/rocketbox_convert.py`. Clips are retargeted with world-space Copy Rotation + NLA bake, because the avatars' bone rests differ from the animation rig (without it 5 of 9 stayed in a T-pose). Only rotation tracks are played. Umbrellas and phone are sized from the hand bone's world scale. The queue faces north, up the road the bus comes from.
- Metro: Blue Line on its real OSM alignment, twin U-girder decks on shared T-cap pillars, two 3-car trains (rounded bodies, blue stripe, lit windows and doors, cab glass, bogies, head and tail lamps). Train A passes over the HITEC City Road bus stop at ~27 s; train B crosses north of Cyber Towers at ~33.5 s.
- Debug composition `CrowdTest` (crowd alone, simple light) is kept for checking avatars; it is not part of the film.
