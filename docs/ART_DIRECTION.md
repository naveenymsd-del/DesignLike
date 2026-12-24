# DesignLike art direction (binding)

The owner's verdict on v1: "looks AI-created, like a school project". Everything below exists to fix that. Every library piece, page and section must pass this document before it is called done.

## What "premium" means here

A piece is premium when a designer would screenshot it to save. That comes from four things, in this order:

1. **A real idea.** Each piece has one concept that could only be this piece (a material, a physical mechanism, a small story). "A gradient button that glows" is not an idea.
2. **Art, not shapes.** Lighting with a key light and a rim light, materials (glass, wax, paper, enamel, brushed metal, felt, wet ink), soft contact shadows, depth of field, film grain at 2–4 %. Flat filled rectangles and circles read as placeholder.
3. **Considered colour.** Each piece has its own 3–5 colour palette designed for it, with one dominant hue, one accent and real neutrals. No default palettes.
4. **Physical motion.** Springs with overshoot and settle, inertia, follow-through, staggered secondary motion. No linear tweens, no `ease-in-out` on everything, no constant spinning. At rest, a piece is calm and beautiful; it comes alive when you touch it.

## Banned (instant fail)

- A single white word or "Lorem"/"Design"/"Hello" on a black background as the hero of a card.
- Generic CTA copy: "Start a project", "Get started", "Click me", "Submit", "Button". Use copy that belongs to the concept ("Seal it", "Send the parcel", "Strike to confirm").
- Synthwave sunsets, neon grid floors, purple-pink "cyber" gradients, glitch-RGB-split as the whole idea.
- The default SaaS violet (#6c4dff and similar), indigo-to-pink gradients, neon cyan on navy.
- Every card on the same #0b0b10 / #111 slab. Card scenes vary: light paper, warm stone, deep ink, pastel, daylight, studio grey. Across a 4-column row, no two neighbours share a background.
- Emoji as art, stock icon sets as art, plain Tailwind-looking boxes with `rounded-xl shadow-lg`.
- Empty black while loading. Every preview shows a designed static poster frame (its own palette and composition) until it is live.
- Constant motion with nothing to look at, or motion that never rests.

## Card (thumbnail) composition

- The thumbnail is a product photograph of the piece: subject centred or on a strong third, filling 45–70 % of the frame, sitting on a surface with a contact shadow, lit from one side.
- Background is a designed set: a seamless studio sweep, a textured surface or an environment. Add subtle vignette and grain.
- It must read at 360 px wide. Text inside a thumbnail is at least 14 px equivalent and is short.
- In card mode the piece plays its signature moment on a slow loop, or shows its most beautiful frame if motion is reduced.

## Stage (detail page) composition

- The full interaction, with a one-line hint of what to do ("drag the dial", "hover the glass") in small grey text at the bottom-left of the stage.
- Controls change things a buyer cares about: palette, material, copy, intensity, speed.

## Site shell

- White canvas (#FFFFFF), ink text #16161A, secondary #6E6E78, hairlines #ECECEF.
- Primary action: ink-black pill with white text. Accent #3D4BFF used only for focus rings, links in body copy and selected filter state.
- PRO tag: small dark chip with a warm metallic gradient text (#C9A86A → #F1DDB0). FREE tag: light grey chip, ink text. No outlined magenta.
- Display type is tight (-0.035em), large and confident; body text 15–16 px with 1.55 line height.
- Motion: one orchestrated entrance on the home page only; everything else answers user actions.

## Self-review before "done"

Screenshot every piece in card mode at 360 px and 720 px, and in stage mode at 1280 px, using Playwright against http://localhost:3000. Put each card next to its neighbours in the /explore grid and ask: would this sell for the listed price next to the best component marketplaces? If not, redesign; don't tweak.
