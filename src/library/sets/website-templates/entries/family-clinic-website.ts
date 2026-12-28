import type { ControlDef } from "@/types/catalog";
import * as source from "../sources/family-clinic-website";
import { markup, PHOTOS } from "../engines/family-clinic-website";
import { cursorControl, makeEntry, TEMPLATE_ACCESSIBILITY_BASE } from "./_make";

export const controls: ControlDef[] = [
  { name: "name", label: "Clinic name", type: "text", default: "Sunrise Family Clinic", maxLength: 26 },
  { name: "headline", label: "Headline (wrap sky-blue words in *stars*)", type: "text", default: "Care that starts with *listening.*", maxLength: 48 },
  { name: "intro", label: "Intro", type: "text", default: "Family doctors, check-ups and home visits in one calm clinic. Book a same-day slot and see the doctor who already knows you.", maxLength: 170 },
  { name: "cta", label: "Main button", type: "text", default: "Book an appointment", maxLength: 24 },
  { name: "accent", label: "Clinic blue", type: "color", default: "#1e5a8c" },
  cursorControl,
];

export const entry = makeEntry({
  key: "family-clinic-website",
  name: "Family clinic website",
  component: "FamilyClinicWebsite",
  summary: "A calm clinic landing page: a slowly drifting liquid-blue hero, dot-matrix numbers that roll up, duotone department photos that colour in on hover and a heartbeat cursor.",
  description:
    "A complete one-page site for a family clinic, GP practice, diagnostic centre or physiotherapy studio. A light grey page with rounded dark panels, bracketed headlines, mono labels and dot-matrix numerals, set in Inter, Doto and Geist Mono. On load a liquid blue gradient starts drifting behind the hero, the headline rises word by word, then the tag line, intro, buttons and three dot-matrix stats settle in and count up. Below: the approach, four departments, three check-up packages, a three-step visit whose cards wipe open one after another, a review and an appointment form.\n\nThe signature is the cursor: a small blue dot that pulses out two rings in a resting heartbeat rhythm and turns into a medical cross, with a quarter turn, over anything you can press. Department photos sit in a blue duotone and colour in, with their description sliding up, when you point at them. Buttons fill blue from the centre out while the label rolls and the arrow nudges.\n\nThe clinic, doctors, prices and review are sample content and not medical advice. Photos are from Pexels and listed in the CREDITS note.",
  controls,
  source,
  markup,
  photos: PHOTOS,
  fonts: "family=Doto:wght@800&family=Geist+Mono:wght@500&family=Inter:wght@300;350;400;500;600",
  label: "Family clinic landing page",
  pageBackground: "#e3e4e6",
  accessibility: `Department descriptions are always shown on narrow screens and are part of each card's accessible name. Dot-matrix stats have plain-text labels. ${TEMPLATE_ACCESSIBILITY_BASE}`,
  tags: ["website", "template", "landing page", "clinic", "healthcare", "doctor", "custom cursor", "minimal"],
  price: { amountMinor: 4900, currency: "USD" },
  tone: "light",
});
