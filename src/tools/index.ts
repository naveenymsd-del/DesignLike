/**
 * Design tools registry (server-safe metadata). Each tool's UI is a client
 * component at src/tools/<slug>/tool.tsx registered in ./tool-registry.ts.
 */
export interface ToolMeta {
  slug: string;
  name: string;
  summary: string;
  description: string;
  outputs: string[];
  /** Poster-free: the tools index renders a tiny live swatch via `swatch` CSS. */
  swatch: string;
}

// Appended by the tools workstream.
export const tools: ToolMeta[] = [
  {
    slug: "gradient-studio",
    name: "Gradient studio",
    summary: "Build linear, radial and conic gradients stop by stop and export them as CSS or PNG.",
    description:
      "Add, drag and reorder colour stops, set each stop's position and opacity, and switch between linear, radial and conic gradients with full control over angle and centre.\n\nCopy clean CSS with a solid fallback, or download a PNG at any size. The PNG is drawn in your browser with the same geometry as the CSS.",
    outputs: ["CSS", "PNG"],
    swatch: "linear-gradient(135deg, #2433ff 0%, #c8166a 55%, #ffb547 100%)",
  },
  {
    slug: "background-studio",
    name: "Background studio",
    summary: "Tune animated gradients, particle fields, meshes, grids, noise and pointer-lit backgrounds.",
    description:
      "Pick a mode, adjust its parameters and watch the background update live. Animations pause when they're off-screen and respect reduced-motion settings.\n\nCopy plain CSS for the gradient, mesh, grid and noise modes, or a small self-contained HTML and JavaScript snippet for the canvas and interactive modes.",
    outputs: ["CSS", "HTML", "JS"],
    swatch: "linear-gradient(120deg, #2433ff, #c8166a, #ff9f43, #12b5a5)",
  },
  {
    slug: "ascii-studio",
    name: "ASCII studio",
    summary: "Turn any image into ASCII art with your own character set, contrast and colours.",
    description:
      "Drop in an image, or start from the built-in sample, then tune columns, brightness, contrast, inversion and the character ramp. Render in a single colour or keep the source colours.\n\nYour image is processed locally and never leaves your browser. Copy the text, or download it as a .txt file or PNG.",
    outputs: ["Text", "TXT", "PNG"],
    swatch: "repeating-linear-gradient(0deg, #141620 0 2px, #ffffff 2px 6px)",
  },
  {
    slug: "typography-playground",
    name: "Typography playground",
    summary: "Set type with real fonts, then tune size, weight, tracking, leading and text effects.",
    description:
      "Try your own words in Bricolage Grotesque, IBM Plex Sans, JetBrains Mono and common system stacks. Adjust size, weight, letter spacing, line height, case and alignment, and add outline, shadow or gradient-fill effects.\n\nCopy CSS that uses the real family names, ready to drop into your project.",
    outputs: ["CSS"],
    swatch: "linear-gradient(90deg, #141620 0 46%, transparent 46% 54%, #2433ff 54%) center / 70% 18% no-repeat, #f4f6f9",
  },
  {
    slug: "palette-generator",
    name: "Palette generator",
    summary: "Generate colour harmonies from a base colour and check every swatch's WCAG contrast.",
    description:
      "Choose a base colour and a harmony: analogous, complementary, triadic, split complementary, tetradic or monochrome. Lock the swatches you like and regenerate the rest.\n\nEvery swatch shows its contrast against white and black with AA and AAA ratings. Export as CSS variables, JSON or a Tailwind theme.",
    outputs: ["CSS", "JSON", "Tailwind"],
    swatch: "linear-gradient(90deg, #2433ff 0 20%, #5b2bff 20% 40%, #c8166a 40% 60%, #ff7a45 60% 80%, #ffc857 80%)",
  },
  {
    slug: "shadow-generator",
    name: "Shadow generator",
    summary: "Layer box-shadows with offset, blur, spread, colour and inset, and copy the CSS.",
    description:
      "Stack up to eight shadow layers, reorder them and tune each one's offset, blur, spread, colour, opacity and inset. Start from presets like soft, layered, hard offset or glow.\n\nPreview on light, dark and tinted surfaces, then copy the box-shadow CSS.",
    outputs: ["CSS"],
    swatch: "radial-gradient(ellipse 42% 30% at 50% 62%, rgba(22, 26, 60, 0.35), transparent 70%), linear-gradient(#ffffff, #ffffff) center 42% / 46% 40% no-repeat, #e8ebf0",
  },
  {
    slug: "glass-generator",
    name: "Glass generator",
    summary: "Design frosted-glass panels with backdrop blur, saturation, tint and border.",
    description:
      "Adjust blur, saturation, tint colour and opacity, border strength and corner radius over a colourful backdrop to see exactly how the glass reads.\n\nCopy CSS with both backdrop-filter and the -webkit- prefixed version for Safari.",
    outputs: ["CSS"],
    swatch: "linear-gradient(rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0.35)) center / 60% 50% no-repeat, radial-gradient(circle at 30% 30%, #ff5fa2, transparent 50%), radial-gradient(circle at 70% 70%, #2433ff, transparent 55%), #9fb4ff",
  },
  {
    slug: "mesh-gradient",
    name: "Mesh gradient",
    summary: "Drag colour points to compose soft mesh gradients from layered radial gradients.",
    description:
      "Place four to six colour points by dragging them or nudging with the arrow keys, set the blend spread and the base colour, or shuffle for a fresh composition.\n\nCopy the layered radial-gradient CSS, or download the result as a PNG.",
    outputs: ["CSS", "PNG"],
    swatch: "radial-gradient(circle at 20% 25%, #ff6b9d, transparent 55%), radial-gradient(circle at 80% 30%, #6c7bff, transparent 55%), radial-gradient(circle at 50% 85%, #ffd36b, transparent 55%), #c9b8ff",
  },
  {
    slug: "radius-generator",
    name: "Radius generator",
    summary: "Shape blobs and organic corners with the full eight-value border-radius syntax.",
    description:
      "Set horizontal and vertical radii for each corner, or link them for simple rounded corners. Start from blob presets or generate a random one.\n\nCopy the shortest valid border-radius CSS, or the full eight-value form.",
    outputs: ["CSS"],
    swatch: "radial-gradient(ellipse 34% 40% at 46% 52%, #2433ff 98%, transparent 100%), #e4e7ff",
  },
  {
    slug: "timing-playground",
    name: "Timing playground",
    summary: "Edit cubic-bezier easing curves and compare them side by side in motion.",
    description:
      "Drag the curve handles or nudge them with the keyboard, start from presets, and set duration and delay. Play your curve next to a comparison curve, or step through both by hand.\n\nCopy a ready-to-use transition, or an animation with keyframes.",
    outputs: ["CSS"],
    swatch: "linear-gradient(135deg, #2433ff, #c8166a)",
  },
  {
    slug: "transform-playground",
    name: "Transform playground",
    summary: "Combine translate, rotate, scale, skew and perspective, then copy the transform.",
    description:
      "Move, rotate on all three axes, scale and skew a card in a 3D stage, set perspective and transform origin, and see the original position as a ghost outline.\n\nCopy compact CSS that leaves out identity values.",
    outputs: ["CSS"],
    swatch: "linear-gradient(115deg, transparent 30%, #2433ff 30% 62%, transparent 62%), #e4e7ff",
  },
  {
    slug: "button-designer",
    name: "Button designer",
    summary: "Design a button's default, hover, active, focus and disabled states in one place.",
    description:
      "Set the label, padding, type, radius, colours, border and shadow, then tune hover lift, press scale and the focus ring. Every state is previewed side by side, with a live contrast check.\n\nCopy the CSS and HTML.",
    outputs: ["CSS", "HTML"],
    swatch: "linear-gradient(#2433ff, #2433ff) center / 62% 30% no-repeat, #f4f6f9",
  },
  {
    slug: "cursor-playground",
    name: "Cursor playground",
    summary: "Try trailing dots, ring followers, spotlights and magnetic buttons in a demo area.",
    description:
      "Pick a cursor effect and tune its size, colour, smoothing and strength. Effects stay inside the demo area and switch to instant positioning when reduced motion is on.\n\nCopy a self-contained HTML, CSS and JavaScript snippet.",
    outputs: ["HTML", "CSS", "JS"],
    swatch: "radial-gradient(circle at 40% 45%, #2433ff 0 6px, transparent 7px), radial-gradient(circle at 40% 45%, transparent 0 16px, #2433ff 17px 19px, transparent 20px), #e8ebf0",
  },
  {
    slug: "pattern-generator",
    name: "Pattern generator",
    summary: "Make CSS-only dots, grids, stripes, checkers, zigzags and isometric patterns.",
    description:
      "Choose a pattern, then set its scale, line thickness, angle and colours. Everything is pure CSS gradients, with no images to host.\n\nCopy the CSS, or download a matching SVG or PNG.",
    outputs: ["CSS", "SVG", "PNG"],
    swatch: "radial-gradient(#2433ff 22%, transparent 24%) 0 0 / 12px 12px, #e4e7ff",
  },
  {
    slug: "layout-previewer",
    name: "Layout previewer",
    summary: "Preview a web page at common device widths, from 320px phones to 1440px desktops.",
    description:
      "Enter a URL, or use the built-in sample page, and view it at 320, 375, 768, 1024, 1280 and 1440 pixels wide, zoomed to fit or at actual size, in portrait or landscape.\n\nSites that forbid framing with X-Frame-Options or a CSP frame-ancestors rule won't load here. Open those in a new tab instead.",
    outputs: ["Preview", "CSS"],
    swatch: "linear-gradient(#141620, #141620) 18% 50% / 16% 54% no-repeat, linear-gradient(#141620, #141620) 66% 50% / 52% 44% no-repeat, #e8ebf0",
  },
  {
    slug: "spring-curve",
    name: "Spring curve",
    summary: "Shape a physical spring by dragging its curve, then copy it as a CSS linear() easing.",
    description:
      "Set stiffness, damping, mass and initial velocity, or drag the peak of the curve to choose how fast the spring arrives and how far it overshoots. Watch it on a card and a puck, and see exactly when it settles.\n\nCopy the spring as a CSS linear() easing with its duration, a transition snippet with a reduced-motion fallback, or a Web Animations call. No animation library needed.",
    outputs: ["CSS", "JS"],
    swatch: "radial-gradient(circle at 78% 40%, #E8735A 0 7%, transparent 7.5%), linear-gradient(160deg, #2C8A85, #1F6F6B 55%, #175955) 18% 60% / 34% 40% no-repeat, #F1ECE4",
  },
];

export function getTool(slug: string) {
  return tools.find((t) => t.slug === slug);
}
