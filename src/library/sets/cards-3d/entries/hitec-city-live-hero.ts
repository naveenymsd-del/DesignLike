import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/hitec-city-live-hero";
import { makeEntry } from "./_make";
import { THREE_ACCESSIBILITY } from "./_three-notes";

export const controls: ControlDef[] = [
  { name: "accent", label: "Accent", type: "color", default: "#3fd6ff" },
  { name: "headline", label: "Headline", type: "text", default: "See how the city moves after dark.", maxLength: 80 },
  { name: "cta", label: "Button label", type: "text", default: "Run a district scan", maxLength: 32 },
  { name: "scan", label: "Scan ring every 8 s", type: "toggle", default: true },
  { name: "heat", label: "Start with crowd density", type: "toggle", default: false },
  { name: "speed", label: "Orbit speed", type: "range", min: 0, max: 1, step: 0.05, default: 0.35 },
  { name: "film", label: "Flythrough film button", type: "toggle", default: true },
  { name: "mediaBase", label: "Media folder (URL or path)", type: "text", default: "/media", maxLength: 200 },
];

export const entry = makeEntry({
  key: "hitec-city-live-hero",
  name: "HITEC City, rebuilt in code",
  component: "HitecCityLiveHero",
  group: "three-d",
  summary: "The real HITEC City, Hyderabad, rebuilt from OpenStreetMap: a live 3D hero plus the full source of the 38 s night film, with Blender scripts and a complete build prompt.",
  description:
    "HITEC City live hero rebuilds a real district in the browser. 596 building footprints and the street network around Cyber Towers come from OpenStreetMap and are extruded with three.js on load, so the towers rise out of the wet ground outward from Cyber Towers, each tracing its outline in your accent colour as it lands.\n\nThe night look is drawn in shaders: lit windows on 3.6 m floors and 4 m bays in warm and cool groups, with dark floors and a few offices switching on and off; sodium lamp pools along every kerb; car lights moving along the real lanes (white towards you, red away, keeping left as Hyderabad does); the elevated metro with a lit train; rain; and a soft fog that hides the edge of the map.\n\nEvery 8 seconds a scan ring sweeps out from Cyber Towers and climbs each building it passes. The crowd density toggle repaints the streets as a purple to yellow heat map with a legend. The overlay is a hero for a fictional urban analytics brand: headline, button, a live Hyderabad clock and a panel of figures clearly marked as sample data. A second button opens the rendered 38 second flythrough film of the same district in an accessible dialog; the film only loads when opened. The OpenStreetMap credit the licence requires is always visible.\n\nWhat you get when you buy: the hero as React + TypeScript and as framework-free HTML, and hitec-city-source.zip with everything behind it. That is the Remotion + React Three Fiber project that renders the film (camera path, HUD, rain, glowing heat-map roads, traffic, the elevated metro with two trains, people at a bus stop), the OpenStreetMap download and city build scripts, the city model and street data, the five original Blender vehicles and their script, the script that turns Microsoft Rocketbox avatars into animated people, the production notes, licences, and a complete step-by-step build prompt you can give a coding agent to make the same thing for another city. Not included: the 120 MB 1080p film render (render it from the source) and the 40 MB people models (free from Microsoft Rocketbox, MIT; the README shows how to convert them).",
  controls,
  source,
  height: 720,
  pageBackground: "#0a1224",
  usage:
    "Render <HitecCityLiveHero /> as a full-width hero. Host city/hitec-footprints.json, city/hitec-streets.json and (for the film button) films/hitec-city-film-720.mp4 and films/hitec-city-film-poster.webp under one folder, and point OPTIONS.mediaBase at it (default /media, i.e. public/media in Next.js). Keep the OpenStreetMap credit visible: the ODbL requires it. For the film, unzip hitec-city-source.zip and follow README.md (npm install, then Remotion Studio or render). Rendering the film with Remotion needs a Remotion company licence if your company has more than 3 people.",
  accessibility: `${THREE_ACCESSIBILITY} The headline is a real h1; the scan button, the crowd density toggle (aria-pressed) and the film button are keyboard focusable with a visible focus ring, and their results are announced in a polite live region. The heat map has a labelled legend, so density is not shown by colour alone. The film opens in a modal dialog (muted, with controls and burned-in captions) that closes with Esc or the close button, pauses the video and returns focus to the button.`,
  tags: ["3d", "three.js", "hero", "map", "openstreetmap", "city", "night", "data-viz", "shader"],
  tier: "premium",
  price: { amountMinor: 2000, currency: "USD" },
  tone: "dark",
  featured: true,
  notes: "Fetches two JSON files (92 KB together) from OPTIONS.mediaBase; the 12.9 MB film loads only when its dialog is opened. Map data © OpenStreetMap contributors (ODbL); most building heights are estimates from footprint size.",
});
