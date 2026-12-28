# HITEC City, rebuilt in code: full source

Thank you for buying this DesignLike product. This archive has everything used to make the HITEC City film and the live 3D hero.

## What's inside

| Folder | What it is |
|---|---|
| `live-hero/` | The live 3D hero: `hitec-city-live-hero.tsx` (React + TypeScript) and `hitec-city-live-hero.html` (no framework), plus `media/city/*.json`, the two map files it loads. |
| `film/` | The Remotion + React Three Fiber project that renders the 38 s film: `src/` (scenes, camera path, HUD, traffic, metro, people), `scripts/` (OpenStreetMap download and city build), `public/` (city model, streets, vehicle models, HUD font). |
| `blender/` | `vehicles.py` (the five original vehicles) and `rocketbox_convert.py` (turns Microsoft Rocketbox avatars into animated GLBs). |
| `BUILD-PROMPT.md` | The complete step-by-step build prompt, to rebuild this or make the same thing for another city with a coding agent. |
| `PROGRESS.md` | The production notes: every decision and fix, in order. |
| `LICENSES.md` | Licences and credits for the data, people, font and libraries. |

The rendered 1080p film is not in this archive (120 MB). Render it yourself (below), or use the 720p web copy that the live hero already plays.

## Live hero

1. Copy `live-hero/hitec-city-live-hero.tsx` into your React app and install `three` (0.180 or later).
2. Put `live-hero/media/city/` in your public folder as `/media/city/`. For the film button, add `films/hitec-city-film-720.mp4` and `films/hitec-city-film-poster.webp` under the same folder (or turn the film button off in the options at the top of the file).
3. Render `<HitecCityLiveHero />` full width. Keep the OpenStreetMap credit visible.

## Film

```bash
cd film
npm install
npm run studio                    # preview in Remotion Studio
npx remotion still src/index.ts Film out/frame.png --frame=880 --gl=angle
npx remotion render src/index.ts Film out/film.mp4 --gl=angle --muted
```

**The people models are not included** (40 MB). Download the avatars named in `film/src/people.ts` and their animation clips from github.com/microsoft/Microsoft-Rocketbox (MIT) into a folder. Then run:

```bash
blender -b -P blender/rocketbox_convert.py -- <rocketbox folder> film/public/people Male_Adult_14,Female_Adult_09,...
```

To rebuild the city from fresh OpenStreetMap data, edit `film/area.json` and run `npm run fetch-map`, then `npm run build-city`.

**Remotion licence:** Remotion is free for individuals and for companies with up to 3 people. Larger companies need a Remotion company licence (remotion.dev/license) to render with it. The live hero does not use Remotion.

## Your licence

The DesignLike standard licence covers one end product (one website, app or campaign) for yourself or one client. You can modify it freely, and the end product can be commercial. Buy again for each additional end product. Don't resell, sublicense or redistribute the source itself, or put it in templates, themes or UI kits for sale.
