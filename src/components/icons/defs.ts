/**
 * Quire: DesignLike's original icon family. Every path here was drawn for this set
 * on the Quire grid (see docs/ICONS.md):
 *
 * - 24 × 24 canvas, 2 px padding, live area 2–22.
 * - 1.5 stroke, round caps and joins.
 * - Soft-corner rule: primary containers r = 3, secondary r = 2, small parts r = 1.
 * - Clearance rule: a secondary element (lid, badge, handle, base, tray) never touches
 *   the main shape. It sits on its own with a 1.5 clear gap, which is what gives Quire
 *   its airy, "assembled from parts" character.
 * - Dots are pips: zero-length strokes one third heavier than the line.
 * - Circles r = 9, squares 17 with r = 3, so round and square icons weigh the same.
 */
import { circle, pip, polar, rect, roundPoly, spark, starPoints, type IconDef, type Part, type PartSpec } from "./core";

const B = (d: string): PartSpec => ({ d, k: "body" });
const X = (d: string): PartSpec => ({ d, k: "cut" });
const P = (x: number, y: number, k?: "cut"): PartSpec => ({ d: pip(x, y), pip: true, k });

const C = circle(12, 12, 9);
const SQ = rect(3.5, 3.5, 17, 17, 3);

function icon(name: string, category: IconDef["category"], tags: string[], parts: Part[], solid?: Part[]): IconDef {
  return solid ? { name, category, tags, parts, solid } : { name, category, tags, parts };
}

/* ------------------------------------------------------------------ arrows */

export const arrowRight = icon("arrow-right", "arrows", ["next", "forward", "go"], ["M4.5 12h15", "M14 6.5l5.5 5.5-5.5 5.5"]);
export const arrowLeft = icon("arrow-left", "arrows", ["back", "previous"], ["M19.5 12h-15", "M10 6.5 4.5 12l5.5 5.5"]);
export const arrowUp = icon("arrow-up", "arrows", ["up", "raise", "move up"], ["M12 19.5v-15", "M6.5 10 12 4.5l5.5 5.5"]);
export const arrowDown = icon("arrow-down", "arrows", ["down", "lower", "move down"], ["M12 4.5v15", "M6.5 14l5.5 5.5 5.5-5.5"]);
export const arrowUpRight = icon("arrow-up-right", "arrows", ["diagonal", "open"], ["M6 18 18 6", "M9.5 6H18v8.5"]);
export const arrowUpLeft = icon("arrow-up-left", "arrows", ["diagonal"], ["M18 18 6 6", "M6 14.5V6h8.5"]);
export const arrowDownRight = icon("arrow-down-right", "arrows", ["diagonal"], ["M6 6l12 12", "M18 9.5V18H9.5"]);
export const arrowDownLeft = icon("arrow-down-left", "arrows", ["diagonal"], ["M18 6 6 18", "M14.5 18H6V9.5"]);
export const chevronRight = icon("chevron-right", "arrows", ["next", "caret"], ["M9.5 6l6 6-6 6"]);
export const chevronLeft = icon("chevron-left", "arrows", ["back", "caret"], ["M14.5 6l-6 6 6 6"]);
export const chevronUp = icon("chevron-up", "arrows", ["caret", "collapse"], ["M6 14.5l6-6 6 6"]);
export const chevronDown = icon("chevron-down", "arrows", ["caret", "expand", "dropdown"], ["M6 9.5l6 6 6-6"]);
export const chevronsUpDown = icon("chevrons-up-down", "arrows", ["select", "sort"], ["M7.5 9.5 12 5l4.5 4.5", "M7.5 14.5 12 19l4.5-4.5"]);
export const arrowsSwap = icon("arrows-swap", "arrows", ["swap", "exchange", "reverse", "left right"], [
  "M4 8h15.5",
  "M16 4.5 19.5 8 16 11.5",
  "M20 16H4.5",
  "M8 12.5 4.5 16 8 19.5",
]);
export const arrowsReorder = icon("arrows-reorder", "arrows", ["reorder", "up down", "sort"], [
  "M8 19.5V4.5",
  "M4.5 8 8 4.5 11.5 8",
  "M16 4.5v15",
  "M12.5 16l3.5 3.5 3.5-3.5",
]);
export const arrowReturn = icon("return", "arrows", ["enter", "corner"], ["M19.5 5v6a3 3 0 0 1-3 3H5", "M9 9.5 4.5 14 9 18.5"]);
export const undo = icon("undo", "arrows", ["back", "revert"], ["M9 4.5 4.5 9 9 13.5", "M4.5 9h10a5 5 0 0 1 0 10H11"]);
export const redo = icon("redo", "arrows", ["forward", "repeat"], ["M15 4.5 19.5 9 15 13.5", "M19.5 9h-10a5 5 0 0 0 0 10H13"]);
export const refresh = icon("refresh", "arrows", ["reload", "rotate", "sync", "clockwise"], ["M12 5.5a7.5 7.5 0 1 0 6.5 3.75", "M9 2.5l3 3-3 3"]);
export const reset = icon("reset", "arrows", ["rotate", "undo", "counter-clockwise", "restore"], ["M12 5.5a7.5 7.5 0 1 1-6.5 3.75", "M15 2.5l-3 3 3 3"]);
export const shuffle = icon("shuffle", "arrows", ["random", "mix", "remix"], [
  "M3.5 7H6c1.9 0 3 .8 4 2.3l4 5.4c1 1.5 2.1 2.3 4 2.3h2",
  "M3.5 17H6c1.3 0 2.2-.4 3-1.1",
  "M15 8.1c.8-.7 1.7-1.1 3-1.1h2",
  "M17.5 4.5 20 7l-2.5 2.5",
  "M17.5 14.5 20 17l-2.5 2.5",
]);
export const expand = icon("expand", "arrows", ["maximize", "fullscreen", "enlarge"], ["M14 4h6v6", "M20 4l-6.5 6.5", "M10 20H4v-6", "M4 20l6.5-6.5"]);
export const collapse = icon("collapse", "arrows", ["minimize", "shrink", "exit fullscreen"], ["M19.5 4.5 14 10", "M14 4.5V10h5.5", "M4.5 19.5 10 14", "M10 19.5V14H4.5"]);
export const externalLink = icon("external-link", "arrows", ["open", "new tab", "outside"], [
  "M19.5 13.5V17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3h3.5",
  "M12 12l8-8",
  "M14.5 4H20v5.5",
]);
export const sort = icon("sort", "arrows", ["order", "descending"], ["M4 6.5h9", "M4 12h6.5", "M4 17.5h4", "M17.5 5v14", "M14.5 16l3 3 3-3"]);
export const trendingUp = icon("trending-up", "arrows", ["growth", "chart", "increase"], ["M3.5 17.5l6-6 4 4 7-7.5", "M15 8h5.5v5.5"]);
export const arrowRightCircle = icon("arrow-right-circle", "arrows", ["next", "proceed"], [B(C), X("M7.5 12h9"), X("M13 8.5l3.5 3.5-3.5 3.5")]);
export const move = icon("move", "arrows", ["drag", "pan", "position"], [
  "M12 4v16",
  "M4 12h16",
  "M9.5 6 12 3.5 14.5 6",
  "M9.5 18l2.5 2.5 2.5-2.5",
  "M6 9.5 3.5 12 6 14.5",
  "M18 9.5l2.5 2.5-2.5 2.5",
]);

/* ------------------------------------------------------------------ interface */

export const close = icon("close", "interface", ["x", "dismiss", "cancel", "remove"], ["M6.5 6.5l11 11", "M17.5 6.5l-11 11"]);
export const menu = icon("menu", "interface", ["hamburger", "navigation", "lines"], ["M4 6.5h16", "M4 12h16", "M4 17.5h16"]);
export const moreHorizontal = icon("more-horizontal", "interface", ["ellipsis", "options", "overflow"], [P(5.5, 12), P(12, 12), P(18.5, 12)]);
export const moreVertical = icon("more-vertical", "interface", ["ellipsis", "options", "kebab"], [P(12, 5.5), P(12, 12), P(12, 18.5)]);
export const search = icon("search", "interface", ["find", "magnifier", "lookup"], [B(circle(10.5, 10.5, 6.5)), "M15.25 15.25 20 20"]);
export const zoomIn = icon("zoom-in", "interface", ["magnify", "enlarge"], [B(circle(10.5, 10.5, 6.5)), "M15.25 15.25 20 20", X("M10.5 8v5"), X("M8 10.5h5")]);
export const zoomOut = icon("zoom-out", "interface", ["reduce"], [B(circle(10.5, 10.5, 6.5)), "M15.25 15.25 20 20", X("M8 10.5h5")]);
export const plus = icon("plus", "interface", ["add", "new", "create"], ["M12 5v14", "M5 12h14"]);
export const minus = icon("minus", "interface", ["subtract", "remove", "less"], ["M5 12h14"]);
export const plusCircle = icon("plus-circle", "interface", ["add", "new"], [B(C), X("M12 8v8"), X("M8 12h8")]);
export const plusSquare = icon("plus-square", "interface", ["add", "new"], [B(SQ), X("M12 8v8"), X("M8 12h8")]);
export const check = icon("check", "interface", ["done", "tick", "confirm", "yes"], ["M5 12.5l4.5 4.5L19 7.5"]);

const gearPts = Array.from({ length: 8 }, (_, i) => {
  const t = i * 45 - 90;
  return [polar(12, 12, 7, t - 16), polar(12, 12, 9.25, t - 8.5), polar(12, 12, 9.25, t + 8.5), polar(12, 12, 7, t + 16)];
}).flat();
export const settings = icon("settings", "interface", ["gear", "preferences", "cog", "options"], [B(roundPoly(gearPts, 0.75)), X(circle(12, 12, 2.75))]);
export const sliders = icon("sliders", "interface", ["adjust", "controls", "settings", "tune"], [
  "M4 7.5h8.5",
  "M16.5 7.5H20",
  B(circle(14.5, 7.5, 2)),
  "M4 16.5h2",
  "M10 16.5h10",
  B(circle(8, 16.5, 2)),
]);
export const filter = icon("filter", "interface", ["funnel", "refine"], [
  B(roundPoly([[3.5, 4.5], [20.5, 4.5], [14, 12.25], [14, 18.5], [10, 20.25], [10, 12.25]], 1)),
]);
export const grid = icon("grid", "interface", ["layout", "tiles", "gallery"], [
  B(rect(3.5, 3.5, 7, 7, 2)),
  B(rect(13.5, 3.5, 7, 7, 2)),
  B(rect(3.5, 13.5, 7, 7, 2)),
  B(rect(13.5, 13.5, 7, 7, 2)),
]);
export const list = icon("list", "interface", ["rows", "items", "bullets"], ["M9 6.5h11", "M9 12h11", "M9 17.5h11", P(4.5, 6.5), P(4.5, 12), P(4.5, 17.5)]);
export const sidebar = icon("sidebar", "interface", ["panel", "layout", "drawer"], [B(rect(3, 4, 18, 16, 3)), X("M9.5 4v16")]);
export const layout = icon("layout", "interface", ["dashboard", "template", "wireframe"], [B(SQ), X("M3.5 9.5h17"), X("M10 9.5v11")]);
export const home = icon("home", "interface", ["house", "start", "main"], [
  B(roundPoly([[4.5, 10.25, 1], [12, 4, 1.5], [19.5, 10.25, 1], [19.5, 20, 2], [14, 20, 0], [14, 15, 1], [10, 15, 1], [10, 20, 0], [4.5, 20, 2]], 1)),
]);
export const command = icon("command", "interface", ["shortcut", "keyboard", "cmd"], [
  "M9 9V6.5A2.5 2.5 0 1 0 6.5 9h11A2.5 2.5 0 1 0 15 6.5v11a2.5 2.5 0 1 0 2.5-2.5h-11A2.5 2.5 0 1 0 9 17.5V9Z",
]);
export const hash = icon("hash", "interface", ["number", "channel", "tag"], ["M10 4 8.5 20", "M15.5 4 14 20", "M4.5 9h15", "M4 15h15"]);
export const toggle = icon("toggle", "interface", ["switch", "on", "setting"], [B(rect(2.5, 7, 19, 10, 5)), X(circle(16.5, 12, 2.5))]);
export const loader = icon("loader", "interface", ["loading", "spinner", "progress", "wait"], ["M12 3.5a8.5 8.5 0 1 0 8.5 8.5"]);
export const fullscreen = icon("fullscreen", "interface", ["frame", "focus", "scan"], [
  "M4 9V7a3 3 0 0 1 3-3h2",
  "M15 4h2a3 3 0 0 1 3 3v2",
  "M20 15v2a3 3 0 0 1-3 3h-2",
  "M9 20H7a3 3 0 0 1-3-3v-2",
]);
export const power = icon("power", "interface", ["on", "off", "shutdown"], ["M12 3.5v7", "M7.2 6.2a7.5 7.5 0 1 0 9.6 0"]);
export const compass = icon("compass", "interface", ["explore", "discover", "navigate"], [
  B(C),
  X(roundPoly([[15.75, 8.25], [13.5, 13.5], [8.25, 15.75], [10.5, 10.5]], 0.5)),
]);
export const mapPin = icon("map-pin", "interface", ["location", "place", "marker"], [
  B("M12 21c-.5 0-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6 11-6.5 11Z"),
  X(circle(12, 10, 2.25)),
]);
export const chartBar = icon("chart-bar", "interface", ["analytics", "stats", "graph"], [
  B(rect(3.5, 12, 4.5, 8.5, 1.5)),
  B(rect(9.75, 3.5, 4.5, 17, 1.5)),
  B(rect(16, 8, 4.5, 12.5, 1.5)),
]);
export const activity = icon("activity", "interface", ["pulse", "health", "monitor"], ["M2.5 12H6l2.5-6.5 5 13 2.5-6.5h5.5"]);

/* ------------------------------------------------------------------ actions */

export const copy = icon("copy", "actions", ["duplicate", "clone", "clipboard"], [
  B(rect(8.5, 8.5, 12, 12, 2.5)),
  "M5.5 15.5a2 2 0 0 1-2-2V6A2.5 2.5 0 0 1 6 3.5h7.5a2 2 0 0 1 2 2",
]);
export const clipboard = icon("clipboard", "actions", ["paste", "notes", "board"], [
  "M8.5 5H7a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 17 5h-1.5",
  B(rect(8.5, 3, 7, 4, 1.25)),
  "M9 12h6",
  "M9 15.5h4",
], [B(rect(4.5, 4.25, 15, 16.75, 2.5)), X(rect(8.5, 3, 7, 4, 1.25)), X("M9 12h6"), X("M9 15.5h4")]);
export const download = icon("download", "actions", ["save", "export", "get"], [
  "M12 3.5V15",
  "M7.5 10.5 12 15l4.5-4.5",
  "M4 15.5V17a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1.5",
]);
export const upload = icon("upload", "actions", ["import", "send", "attach"], [
  "M12 15V3.5",
  "M7.5 8 12 3.5 16.5 8",
  "M4 15.5V17a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1.5",
]);
export const share = icon("share", "actions", ["export", "send", "out"], [
  "M8.5 9.5h-1A2.5 2.5 0 0 0 5 12v6a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-6a2.5 2.5 0 0 0-2.5-2.5h-1",
  "M12 14V3.5",
  "M8.5 7 12 3.5 15.5 7",
]);
export const link = icon("link", "actions", ["chain", "url", "hyperlink"], [
  "M10.5 13.5a4 4 0 0 0 5.66 0l2.83-2.83a4 4 0 0 0-5.66-5.66l-1.1 1.1",
  "M13.5 10.5a4 4 0 0 0-5.66 0L5 13.33a4 4 0 0 0 5.66 5.66l1.1-1.1",
]);
export const edit = icon("edit", "actions", ["write", "compose", "change"], [
  "M11 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h10a2.5 2.5 0 0 0 2.5-2.5v-4",
  B(roundPoly([[17.5, 3.75], [20.25, 6.5], [12.5, 14.25], [9, 15], [9.75, 11.5]], 0.75)),
]);
export const pen = icon("pen", "actions", ["pencil", "draw", "write", "edit"], [
  B(roundPoly([[16, 4], [20, 8], [9, 19], [4, 20], [5, 15]], 0.75)),
  X("M13.5 6.5l4 4"),
]);
export const trash = icon("trash", "actions", ["delete", "remove", "bin"], [
  "M4 6h16",
  "M9.5 6V4.75c0-.69.56-1.25 1.25-1.25h2.5c.69 0 1.25.56 1.25 1.25V6",
  B("M6 9h12l-.85 9.6a2 2 0 0 1-1.99 1.9H8.84a2 2 0 0 1-1.99-1.9L6 9Z"),
  X("M10 12.5V17"),
  X("M14 12.5V17"),
]);
export const eye = icon("eye", "actions", ["view", "preview", "visible", "show"], [
  B("M2.75 12C4.6 8.1 8 5.75 12 5.75s7.4 2.35 9.25 6.25C19.4 15.9 16 18.25 12 18.25S4.6 15.9 2.75 12Z"),
  X(circle(12, 12, 3)),
]);
export const eyeOff = icon("eye-off", "actions", ["hide", "hidden", "invisible"], [
  "M10.3 5.95c.55-.13 1.12-.2 1.7-.2 4 0 7.4 2.35 9.25 6.25-.55 1.15-1.24 2.15-2.06 2.98",
  "M16.4 16.9c-1.3.86-2.8 1.35-4.4 1.35-4 0-7.4-2.35-9.25-6.25.9-1.9 2.2-3.43 3.75-4.47",
  "M9.9 9.9a3 3 0 0 0 4.2 4.2",
  "M4 4l16 16",
]);
export const heart = icon("heart", "actions", ["like", "love", "favourite"], [
  B("M12 19.75c-.35 0-8.5-4.4-8.5-10.25a4.5 4.5 0 0 1 8.5-2.06 4.5 4.5 0 0 1 8.5 2.06c0 5.85-8.15 10.25-8.5 10.25Z"),
]);
export const bookmark = icon("bookmark", "actions", ["save", "keep", "later"], [B("M6.5 5.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15L12 16.5l-5.5 4v-15Z")]);
export const star = icon("star", "actions", ["rating", "favourite", "review"], [B(roundPoly(starPoints(12, 12.6, 9.5, 4.25), 1))]);
export const flag = icon("flag", "actions", ["report", "mark", "milestone"], [
  "M5.5 4.5V21",
  B("M5.5 4.5c2.5-1.25 4.5-1 6.5 0s4 1.25 6.5 0V14c-2.5 1.25-4.5 1-6.5 0s-4-1.25-6.5 0V4.5Z"),
]);
export const send = icon("send", "actions", ["paper plane", "submit", "message"], [
  B(roundPoly([[20.5, 3.5], [14.5, 20.5], [11, 13], [3.5, 9.5]], 1)),
  X("M11 13l4.5-4.5"),
]);
export const tool = icon("tool", "actions", ["hammer", "build", "setup", "maintenance"], [
  B(roundPoly([[5, 4.5], [15, 4.5], [19.5, 6.5], [19.5, 9], [5, 9]], 1)),
  B(rect(10.25, 10.5, 3.5, 10, 1.75)),
]);
export const lightbulb = icon("lightbulb", "actions", ["idea", "tip", "insight"], [
  B("M9.25 17.5v-1.3c0-.9-.45-1.75-1.15-2.4a6.25 6.25 0 1 1 7.8 0c-.7.65-1.15 1.5-1.15 2.4v1.3h-5.5Z"),
  "M10 20.75h4",
]);
export const rocket = icon("rocket", "actions", ["launch", "ship", "boost"], [
  B("M12 2.75c3 2 4.5 5.25 4.5 8.75v4.5h-9v-4.5c0-3.5 1.5-6.75 4.5-8.75Z"),
  X(circle(12, 9.5, 1.75)),
  "M5 18.5V15.5l2.5-2.5",
  "M19 18.5V15.5l-2.5-2.5",
  "M10.5 19v2",
  "M13.5 19v2",
]);
export const save = icon("save", "actions", ["disk", "store", "keep"], [
  B("M4 7a3 3 0 0 1 3-3h9.5L20 7.5V17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7Z"),
  X("M8 4v3.5h6.5V4"),
  X(rect(7.5, 13, 9, 7, 1)),
]);
export const pin = icon("pin", "actions", ["pushpin", "stick", "fix"], [
  B(roundPoly([[9, 3.5], [15, 3.5], [14, 9.5], [17.5, 13.5], [6.5, 13.5], [10, 9.5]], 1)),
  "M12 16.5v4",
]);

/* ------------------------------------------------------------------ status */

export const checkCircle = icon("check-circle", "status", ["success", "done", "complete", "verified"], [B(C), X("M8 12.5l2.75 2.75L16 10")]);
export const xCircle = icon("x-circle", "status", ["error", "failed", "cancel"], [B(C), X("M9 9l6 6"), X("M15 9l-6 6")]);
export const alertCircle = icon("alert-circle", "status", ["error", "attention", "exclamation"], [B(C), X("M12 7.5v5"), P(12, 16, "cut")]);
const TRI = "M10.27 4.5a2 2 0 0 1 3.46 0l7.2 12.5a2 2 0 0 1-1.73 3H4.8a2 2 0 0 1-1.73-3l7.2-12.5Z";
export const warning = icon("warning", "status", ["alert", "caution", "triangle", "danger"], [B(TRI), X("M12 9.5v4"), P(12, 16.75, "cut")]);
export const info = icon("info", "status", ["about", "help", "details"], [B(C), X("M10.75 11H12v5.5"), P(12, 7.75, "cut")]);
export const help = icon("help", "status", ["question", "support", "faq"], [
  B(C),
  X("M9.6 9.25a2.5 2.5 0 1 1 3.4 2.33c-.6.25-1 .8-1 1.42v.5"),
  P(12, 16.5, "cut"),
]);
export const ban = icon("ban", "status", ["blocked", "forbidden", "disabled"], [B(C), X("M5.64 5.64l12.72 12.72")]);
export const badgeCheck = icon("badge-check", "status", ["verified", "approved", "certified"], [
  B(roundPoly(starPoints(12, 12, 9.25, 7.5, 8), 1)),
  X("M8.75 12.25l2.25 2.25 4.25-4.5"),
]);

/* ------------------------------------------------------------------ files */

const PAGE = "M13.25 3.5h-5.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2V8.5l-5-5Z";
const FOLD = "M13.25 3.5V7a1.5 1.5 0 0 0 1.5 1.5h3.5";
export const file = icon("file", "files", ["document", "page"], [B(PAGE), X(FOLD)]);
export const fileText = icon("file-text", "files", ["document", "notes", "brief"], [B(PAGE), X(FOLD), X("M9 12.5h6"), X("M9 16h4")]);
export const fileCode = icon("file-code", "files", ["source", "script"], [
  B(PAGE),
  X(FOLD),
  X("M10.25 12 8.5 13.75l1.75 1.75"),
  X("M13.75 12l1.75 1.75-1.75 1.75"),
]);
export const filePlus = icon("file-plus", "files", ["new document", "add"], [B(PAGE), X(FOLD), X("M12 11.5v5"), X("M9.5 14h5")]);
const FOLDER = "M3 7.5a3 3 0 0 1 3-3h3.1a2 2 0 0 1 1.6.8l1.1 1.4a2 2 0 0 0 1.6.8H18a3 3 0 0 1 3 3V17a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7.5Z";
export const folder = icon("folder", "files", ["directory", "collection"], [B(FOLDER)]);
export const folderPlus = icon("folder-plus", "files", ["new folder", "add to collection"], [B(FOLDER), X("M12 11v5"), X("M9.5 13.5h5")]);
export const folderOpen = icon("folder-open", "files", ["directory", "browse"], [
  "M3.5 18.5V7.5a3 3 0 0 1 3-3h2.6a2 2 0 0 1 1.6.8l1.1 1.4a2 2 0 0 0 1.6.8h3.6a2.5 2.5 0 0 1 2.5 2.5V10",
  B(roundPoly([[6.5, 10.5, 1], [21, 10.5, 1], [18.5, 19.5, 1.5], [3.5, 19.5, 1.5]], 1)),
]);
export const archive = icon("archive", "files", ["box", "storage", "zip"], [
  B(rect(3, 4, 18, 4.5, 1.5)),
  B("M4.5 11h15v6.5a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5V11Z"),
  X("M10 14h4"),
]);
export const paperclip = icon("paperclip", "files", ["attachment", "attach"], [
  "M15.5 7.5 9 14a1.75 1.75 0 0 0 2.5 2.5l7-7a3.75 3.75 0 0 0-5.3-5.3l-7 7a5.75 5.75 0 0 0 8.1 8.1l5.2-5.2",
]);
export const bookOpen = icon("book-open", "files", ["docs", "read", "guide", "learn"], [
  B("M12 7c-1.6-1.6-4-2.5-8.5-2.5V18c4.5 0 6.9.9 8.5 2.5 1.6-1.6 4-2.5 8.5-2.5V4.5C16 4.5 13.6 5.4 12 7Z"),
  X("M12 7v13.5"),
]);

/* ------------------------------------------------------------------ media */

export const image = icon("image", "media", ["picture", "photo", "gallery"], [
  B(rect(3, 4.5, 18, 15, 3)),
  X(circle(8.5, 9.5, 1.5)),
  X("M3.5 17.5 9 12.5l4 3.5 2.75-2.5 4.75 4"),
]);
export const video = icon("video", "media", ["camera", "record", "film"], [
  B(rect(2.75, 6, 13, 12, 3)),
  B("M15.75 10.25 20 7.75a.75.75 0 0 1 1.13.65v7.2a.75.75 0 0 1-1.13.65l-4.25-2.5v-3.5Z"),
]);
export const film = icon("film", "media", ["movie", "reel", "strip"], [
  B(SQ),
  X("M8 3.5v17"),
  X("M16 3.5v17"),
  X("M3.5 8H8"),
  X("M3.5 16H8"),
  X("M16 8h4.5"),
  X("M16 16h4.5"),
]);
export const play = icon("play", "media", ["start", "run", "preview"], [B(roundPoly([[7.5, 4.75], [19.5, 12], [7.5, 19.25]], 1.5))]);
export const pause = icon("pause", "media", ["hold", "stop"], [B(rect(6, 4.5, 4, 15, 1.5)), B(rect(14, 4.5, 4, 15, 1.5))]);
export const stop = icon("stop", "media", ["end", "halt"], [B(rect(5, 5, 14, 14, 3))]);
export const skipForward = icon("skip-forward", "media", ["next", "track"], [B(roundPoly([[4.5, 5.5], [15, 12], [4.5, 18.5]], 1.25)), "M19 5.5v13"]);
export const skipBack = icon("skip-back", "media", ["previous", "track"], [B(roundPoly([[19.5, 5.5], [9, 12], [19.5, 18.5]], 1.25)), "M5 5.5v13"]);
const SPEAKER = roundPoly([[3.5, 9], [7, 9], [11.5, 5], [11.5, 19], [7, 15], [3.5, 15]], 1);
export const volume = icon("volume", "media", ["sound", "audio", "speaker"], [B(SPEAKER), "M15 9.25a4 4 0 0 1 0 5.5", "M17.75 6.5a8 8 0 0 1 0 11"]);
export const volumeOff = icon("volume-off", "media", ["mute", "silent"], [B(SPEAKER), "M15.5 9.5l5 5", "M20.5 9.5l-5 5"]);
export const mic = icon("mic", "media", ["microphone", "voice", "record"], [
  B(rect(9, 3, 6, 11, 3)),
  "M5.5 11a6.5 6.5 0 0 0 13 0",
  "M12 17.5V21",
]);
export const camera = icon("camera", "media", ["photo", "capture", "snapshot"], [
  B("M3 9.5A2.5 2.5 0 0 1 5.5 7h1.8a1 1 0 0 0 .85-.47l1-1.56a1 1 0 0 1 .85-.47h4a1 1 0 0 1 .85.47l1 1.56a1 1 0 0 0 .85.47h1.8A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-8Z"),
  X(circle(12, 13, 3.25)),
]);
export const music = icon("music", "media", ["audio", "note", "song"], ["M9 18V5.5l11-2V16", B(circle(6.5, 18, 2.5)), B(circle(17.5, 16, 2.5))]);

/* ------------------------------------------------------------------ communication */

export const mail = icon("mail", "communication", ["email", "envelope", "inbox", "message"], [
  B(rect(3, 5, 18, 14, 3)),
  X("M3.5 7.5l7.35 5.15a2 2 0 0 0 2.3 0L20.5 7.5"),
]);
export const mailCheck = icon(
  "mail-check",
  "communication",
  ["email verified", "confirmed", "sent"],
  ["M21 12.5V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h6.5", "M3.5 7.5l7.35 5.15a2 2 0 0 0 2.3 0L20.5 7.5", "M15.5 18.25l2 2 4-4.25"],
  [
    B("M6 5h12a3 3 0 0 1 3 3v5h-3a4.5 4.5 0 0 0-4.5 4.5V19H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Z"),
    X("M3.5 7.5l7.35 5.15a2 2 0 0 0 2.3 0L20.5 7.5"),
    "M15.5 18.25l2 2 4-4.25",
  ],
);
export const chat = icon("chat", "communication", ["message", "comment", "conversation", "bubble"], [
  B("M7 4h10a3 3 0 0 1 3 3v7.5a3 3 0 0 1-3 3h-5l-4.5 3.25V17.5H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"),
  P(8.5, 10.75, "cut"),
  P(12, 10.75, "cut"),
  P(15.5, 10.75, "cut"),
]);
export const phone = icon("phone", "communication", ["call", "telephone", "contact"], [
  B("M6.2 3.5h2.3a1 1 0 0 1 .95.68l1.1 3.3a1 1 0 0 1-.25 1.02L8.6 10.2a11 11 0 0 0 5.2 5.2l1.7-1.7a1 1 0 0 1 1.02-.25l3.3 1.1a1 1 0 0 1 .68.95v2.3a2.5 2.5 0 0 1-2.5 2.5C10.2 20.3 3.7 13.8 3.7 6a2.5 2.5 0 0 1 2.5-2.5Z"),
]);
const BELL = "M6 11a6 6 0 1 1 12 0v4.5l1.5 2.5h-15L6 15.5V11Z";
export const bell = icon("bell", "communication", ["notification", "alert", "reminder"], [B(BELL), "M12 3.25V5", "M10 20.75h4"]);
export const bellOff = icon("bell-off", "communication", ["mute", "silent", "notifications off"], [
  "M8.6 6.05A6 6 0 0 1 18 11v4.3",
  "M16 18H4.5L6 15.5V11c0-.55.07-1.08.21-1.6",
  "M12 3.25V5",
  "M10 20.75h4",
  "M4 4l16 16",
]);
export const megaphone = icon("megaphone", "communication", ["announce", "broadcast", "marketing"], [
  B(roundPoly([[3.5, 9.5], [8, 9.5], [17.5, 4.5], [17.5, 19.5], [8, 14.5], [3.5, 14.5]], 1.25)),
  "M6.5 17l.75 3.5",
  "M20.5 10.5v3",
]);
export const inbox = icon("inbox", "communication", ["tray", "messages", "received"], [
  B(SQ),
  X("M3.5 13h4.25l1.5 2.5h5.5l1.5-2.5h4.25"),
]);
export const atSign = icon("at-sign", "communication", ["email", "mention", "handle"], [
  circle(12, 12, 3.5),
  "M15.5 8.5v4.75a2.75 2.75 0 0 0 5.5 0V12a9 9 0 1 0-3.5 7.1",
]);
export const globe = icon("globe", "communication", ["world", "web", "language", "internet"], [
  B(C),
  X("M12 3c-2.4 2.5-3.6 5.5-3.6 9s1.2 6.5 3.6 9"),
  X("M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9"),
  X("M4 8.5h16"),
  X("M4 15.5h16"),
]);

/* ------------------------------------------------------------------ commerce */

export const cart = icon("cart", "commerce", ["basket", "shop", "checkout"], [
  "M2.75 4h1.7a1 1 0 0 1 .97.76L6 7.5",
  B("M6 7.5h14.25l-1.6 7a1.5 1.5 0 0 1-1.46 1.17H8.66a1.5 1.5 0 0 1-1.46-1.17L6 7.5Z"),
  B(circle(9, 19.5, 1.25)),
  B(circle(17, 19.5, 1.25)),
]);
export const bag = icon("bag", "commerce", ["shopping", "purchase", "store"], [
  B(roundPoly([[5, 7.5], [19, 7.5], [19.75, 20.5], [4.25, 20.5]], 2)),
  "M9 7.5V7a3 3 0 0 1 6 0v.5",
  P(9, 11, "cut"),
  P(15, 11, "cut"),
]);
export const creditCard = icon("credit-card", "commerce", ["payment", "card", "billing"], [
  B(rect(3, 5, 18, 14, 3)),
  X("M3 9.75h18"),
  X("M6.75 15h3"),
]);
export const receipt = icon("receipt", "commerce", ["invoice", "order", "bill"], [
  B("M7.5 3.5h9A1.5 1.5 0 0 1 18 5v15.5l-2-1.25-2 1.25-2-1.25-2 1.25-2-1.25-2 1.25V5a1.5 1.5 0 0 1 1.5-1.5Z"),
  X("M9 8h6"),
  X("M9 11.5h6"),
  X("M9 15h3.5"),
]);
export const tag = icon("tag", "commerce", ["price", "label", "discount"], [
  B("M3.5 5.5v5.17a2 2 0 0 0 .59 1.42l7.82 7.82a2 2 0 0 0 2.83 0l5.17-5.17a2 2 0 0 0 0-2.83L12.09 4.09a2 2 0 0 0-1.42-.59H5.5a2 2 0 0 0-2 2Z"),
  P(8, 8, "cut"),
]);
export const wallet = icon("wallet", "commerce", ["money", "balance", "payout"], [
  B(rect(3, 6.5, 18, 13.5, 3)),
  X("M21 11h-4a2 2 0 0 0 0 4h4"),
  "M5.5 6.5 15.2 3.9a1.5 1.5 0 0 1 1.9 1.45V6.5",
]);
export const coins = icon("coins", "commerce", ["money", "currency", "credits"], [
  B(circle(9, 9, 5.5)),
  X("M9 6.75v4.5"),
  "M15.96 9.58A5.5 5.5 0 1 1 9.58 15.96",
]);
export const percent = icon("percent", "commerce", ["discount", "sale", "rate"], ["M18.5 5.5l-13 13", B(circle(7.25, 7.25, 2.25)), B(circle(16.75, 16.75, 2.25))]);
const HEX = roundPoly([[12, 3], [19.75, 7.5], [19.75, 16.5], [12, 21], [4.25, 16.5], [4.25, 7.5]], 1);
export const packageBox = icon("package", "commerce", ["box", "delivery", "shipping", "bundle"], [
  B(HEX),
  X("M4.5 7.65 12 12l7.5-4.35"),
  X("M12 12v8.75"),
  X("M8.13 5.25l7.75 4.5V13"),
]);
export const gift = icon("gift", "commerce", ["present", "reward", "bonus"], [
  B(rect(3.5, 7.5, 17, 4, 1.25)),
  B("M5 13h14v5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18v-5Z"),
  "M12 7.5C10.5 4.5 7.5 3.75 7.5 5.5s2.5 2 4.5 2c2 0 4.5-.25 4.5-2S13.5 4.5 12 7.5Z",
  X("M12 7.5v13"),
]);
export const crown = icon("crown", "commerce", ["premium", "pro", "royal", "best"], [
  B(roundPoly([[3.5, 7], [8, 11], [12, 4.5], [16, 11], [20.5, 7], [18.5, 17.5], [5.5, 17.5]], 1)),
  "M6 20.75h12",
]);
export const gem = icon("gem", "commerce", ["diamond", "premium", "value"], [
  B(roundPoly([[7, 4], [17, 4], [21, 9], [12, 20.5], [3, 9]], 1)),
  X("M3.5 9h17"),
  X("M9.5 4.25 8 9l4 11.25"),
  X("M14.5 4.25 16 9l-4 11.25"),
]);
export const ticket = icon("ticket", "commerce", ["coupon", "pass", "event"], [
  B("M3.5 7A2.5 2.5 0 0 1 6 4.5h12A2.5 2.5 0 0 1 20.5 7v2.5a2.5 2.5 0 0 0 0 5V17a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17v-2.5a2.5 2.5 0 0 0 0-5V7Z"),
  X("M14.5 4.5v2"),
  X("M14.5 11v2"),
  X("M14.5 17.5v2"),
]);

/* ------------------------------------------------------------------ people */

export const user = icon("user", "people", ["person", "account", "profile"], [B(circle(12, 8, 3.75)), B("M5 20.5c0-3.6 3.1-6 7-6s7 2.4 7 6H5Z")]);
export const users = icon("users", "people", ["team", "group", "people", "members"], [
  B(circle(9, 8.5, 3.25)),
  B("M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5H3Z"),
  "M15.5 5.25a3.25 3.25 0 0 1 0 6.5",
  "M17.5 14.5c2.1.5 3.5 2.6 3.5 5.5",
]);
export const userPlus = icon("user-plus", "people", ["invite", "add member", "sign up"], [
  B(circle(9.5, 8, 3.75)),
  B("M2.5 20.5c0-3.6 3.1-6 7-6s7 2.4 7 6h-14Z"),
  "M18.5 8.5v5",
  "M16 11h5",
]);
export const userCircle = icon("user-circle", "people", ["avatar", "account", "profile"], [
  B(C),
  X(circle(12, 10, 3)),
  X("M6.5 18.3c1.2-1.9 3.2-3.05 5.5-3.05s4.3 1.15 5.5 3.05"),
]);
export const smile = icon("smile", "people", ["happy", "emoji", "feedback"], [
  B(C),
  X("M8.5 14.5c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2"),
  P(9, 9.75, "cut"),
  P(15, 9.75, "cut"),
]);

/* ------------------------------------------------------------------ security */

const SHIELD = "M12 3.25 19.5 6.25v5.25c0 4.6-3.2 7.9-7.5 9.25-4.3-1.35-7.5-4.65-7.5-9.25V6.25L12 3.25Z";
export const shield = icon("shield", "security", ["protection", "secure", "safe"], [B(SHIELD)]);
export const shieldCheck = icon("shield-check", "security", ["secure", "verified", "protected", "trusted"], [B(SHIELD), X("M8.75 12l2.25 2.25 4.25-4.5")]);
export const lock = icon("lock", "security", ["locked", "private", "premium", "secure"], [
  B(rect(4.5, 10.5, 15, 10, 2.5)),
  "M8 10.5V8a4 4 0 0 1 8 0v2.5",
  X("M12 14.25v2.5"),
]);
export const lockOpen = icon("lock-open", "security", ["unlocked", "unlock", "open", "public"], [
  B(rect(4.5, 10.5, 15, 10, 2.5)),
  "M8 10.5V8a4 4 0 0 1 7.75-1.4",
  X("M12 14.25v2.5"),
]);
export const key = icon("key", "security", ["password", "access", "credential"], [
  B(circle(8, 16, 4.5)),
  P(8, 16, "cut"),
  "M11.25 12.75 19.5 4.5",
  "M16.75 7.25l2.5 2.5",
  "M14.5 9.5l1.75 1.75",
]);
export const logIn = icon("log-in", "security", ["sign in", "enter", "login"], [
  "M14 4h3a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-3",
  "M3.5 12h11",
  "M11 8.5l3.5 3.5-3.5 3.5",
]);
export const logOut = icon("log-out", "security", ["sign out", "exit", "logout"], [
  "M10 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h3",
  "M9 12h11",
  "M16.5 8.5 20 12l-3.5 3.5",
]);

/* ------------------------------------------------------------------ design */

export const bezier = icon("bezier", "design", ["curve", "path", "vector", "handle"], [
  "M4.5 19.5C5.5 11 8.5 8 12 8s6.5 3 7.5 11.5",
  B(rect(10.5, 6.5, 3, 3, 0.75)),
  "M5.5 8H9",
  "M15 8h3.5",
  B(circle(4.25, 8, 1.25)),
  B(circle(19.75, 8, 1.25)),
]);
export const penTool = icon("pen-tool", "design", ["nib", "vector", "path", "draw"], [
  B(roundPoly([[12, 3, 1], [18.5, 10, 1.5], [16, 17.5, 1], [8, 17.5, 1], [5.5, 10, 1.5]], 1)),
  X("M12 3.75V9.5"),
  X(circle(12, 11.25, 1.75)),
  "M8.5 20.75h7",
]);
export const artboard = icon("artboard", "design", ["canvas", "frame", "page", "crop marks"], [
  B(rect(6.5, 6.5, 11, 11, 1.5)),
  "M2.75 6.5H4.5",
  "M6.5 2.75V4.5",
  "M19.5 6.5h1.75",
  "M17.5 2.75V4.5",
  "M2.75 17.5H4.5",
  "M6.5 19.5v1.75",
  "M19.5 17.5h1.75",
  "M17.5 19.5v1.75",
]);
export const frame = icon("frame", "design", ["hash", "board", "container"], ["M8 3.5v17", "M16 3.5v17", "M3.5 8h17", "M3.5 16h17"]);
export const gridGuides = icon("grid-guides", "design", ["guides", "layout", "columns", "baseline"], [
  B(SQ),
  X("M3.5 9.5h17"),
  X("M14.5 3.5v17"),
  P(14.5, 9.5),
]);
export const type = icon("type", "design", ["text", "font", "letter"], ["M5 7V5h14v2", "M12 5v14", "M9.5 19h5"]);
export const typography = icon("typography", "design", ["font", "text", "letters", "aa"], [
  "M2.5 19 7.25 5.5h.5L12.5 19",
  "M4.25 14h6.5",
  circle(16.75, 15.75, 3.25),
  "M20 12.5V19",
]);
export const kerning = icon("kerning", "design", ["spacing", "tracking", "letterspacing"], [
  "M3.5 4.5 7.5 14l4-9.5",
  "M12.5 14l4-9.5 4 9.5",
  "M14 10.5h5",
  "M6 19.5h12",
  "M8 17.5l-2 2 2 2",
  "M16 17.5l2 2-2 2",
]);
export const colorPicker = icon("color-picker", "design", ["eyedropper", "pipette", "sample"], [
  B("M15.25 4.25a2.47 2.47 0 0 1 3.5 0l1 1a2.47 2.47 0 0 1 0 3.5l-2.25 2.25-4.5-4.5 2.25-2.25Z"),
  "M11.5 6l6.5 6.5",
  "M13.25 8.75 6.3 15.7a1.5 1.5 0 0 0-.44 1.06v1.38h1.38c.4 0 .78-.16 1.06-.44l6.95-6.95",
  "M5.86 18.14 4 20",
]);
export const gradient = icon("gradient", "design", ["blend", "fade", "fill"], [
  B(SQ),
  X("M19.62 4.38 4.38 19.62"),
  X("M20.5 9.5l-11 11"),
  X("M20.5 15 15 20.5"),
]);
const diamond = (cx: number, cy: number, h: number) => roundPoly([[cx, cy - h], [cx + h, cy], [cx, cy + h], [cx - h, cy]], 0.75);
export const component = icon("component", "design", ["symbol", "instance", "library"], [
  B(diamond(12, 6.25, 3.25)),
  B(diamond(17.75, 12, 3.25)),
  B(diamond(12, 17.75, 3.25)),
  B(diamond(6.25, 12, 3.25)),
]);
export const cube = icon("cube", "design", ["3d", "box", "object", "model"], [B(HEX), X("M4.5 7.65 12 12l7.5-4.35"), X("M12 12v8.75")]);
export const motionCurve = icon("motion-curve", "design", ["easing", "spring", "animation", "timing"], [
  "M3.5 3.5v17h17",
  "M3.5 20.5C10 20.5 9 5.5 15 5.5c2.25 0 3 1.5 5.5 1.5",
]);
export const prompt = icon("prompt", "design", ["ai", "brief", "instruction", "generate"], [
  "M4 6.5h11",
  "M4 11h7.5",
  "M4 15.5h5",
  B(spark(17, 16, 4.5)),
]);
export const palette = icon("palette", "design", ["colour", "color", "paint", "theme"], [
  B("M12 3.5a8.5 8.5 0 0 0 0 17c1 0 1.75-.75 1.75-1.75 0-.45-.17-.86-.45-1.17a1.7 1.7 0 0 1-.43-1.13c0-.97.78-1.75 1.75-1.75h2.13a3.75 3.75 0 0 0 3.75-3.75C20.5 6.9 16.7 3.5 12 3.5Z"),
  P(7.75, 12.25, "cut"),
  P(9, 8.25, "cut"),
  P(13, 7, "cut"),
  P(16.5, 9.25, "cut"),
]);
export const brush = icon("brush", "design", ["paint", "draw", "art"], [
  "M20 4l-6.75 6.75",
  B("M11.5 12.5a3 3 0 0 1 0 4.25C10 18.25 7.5 18.5 4 20c1.5-3.5 1.75-6 3.25-7.5a3 3 0 0 1 4.25 0Z"),
]);
export const layers = icon("layers", "design", ["stack", "levels", "depth"], [
  B(roundPoly([[12, 3.5], [20.5, 8], [12, 12.5], [3.5, 8]], 1)),
  "M4.25 12 12 16.1l7.75-4.1",
  "M4.25 16 12 20.1l7.75-4.1",
]);
export const cursor = icon("cursor", "design", ["pointer", "select", "click", "arrow"], [B(roundPoly([[4.5, 4.5], [19.5, 10.5], [12.75, 12.75], [10.5, 19.5]], 1))]);
export const wand = icon("wand", "design", ["magic", "auto", "generate", "enhance"], [
  "M4.5 19.5l9.25-9.25",
  "M15.75 8.25 17.5 6.5",
  B(spark(8, 6.5, 3)),
  B(spark(17.5, 15.5, 3)),
]);
export const sparkle = icon("sparkle", "design", ["ai", "magic", "new", "shine"], [B(spark(12, 12, 8.75))]);
export const sparkles = icon("sparkles", "design", ["ai", "magic", "new", "shine"], [B(spark(10, 13, 7)), B(spark(18, 6, 3.25))]);
export const zap = icon("zap", "design", ["lightning", "flash", "fast", "energy"], [
  B(roundPoly([[13.5, 3], [5, 13.5], [11.5, 13.5], [10.5, 21], [19, 10.5], [12.5, 10.5]], 1)),
]);
export const crop = icon("crop", "design", ["trim", "cut", "resize"], ["M7 3v12.5A1.5 1.5 0 0 0 8.5 17H21", "M3 7h12.5A1.5 1.5 0 0 1 17 8.5V21"]);
export const ruler = icon("ruler", "design", ["measure", "dimension", "size"], [
  B(roundPoly([[3, 15.5], [15.5, 3], [21, 8.5], [8.5, 21]], 1.5)),
  X("M6.5 12l2 2"),
  X("M9.5 9l1.25 1.25"),
  X("M12.5 6l2 2"),
]);
export const radius = icon("radius", "design", ["corner", "rounded", "border radius"], ["M4 20v-7.5A8.5 8.5 0 0 1 12.5 4H20", P(4, 4)]);
export const shadow = icon("shadow", "design", ["elevation", "depth", "drop shadow"], [
  B(rect(3.5, 3.5, 13, 13, 2.5)),
  "M19.5 8.5V17a2.5 2.5 0 0 1-2.5 2.5H8.5",
]);
export const alignLeft = icon("align-left", "design", ["text", "paragraph"], ["M4 6h16", "M4 10h10", "M4 14h16", "M4 18h10"]);
export const alignCenter = icon("align-center", "design", ["text", "paragraph", "centre"], ["M4 6h16", "M7 10h10", "M4 14h16", "M7 18h10"]);
export const alignRight = icon("align-right", "design", ["text", "paragraph"], ["M4 6h16", "M10 10h10", "M4 14h16", "M10 18h10"]);
export const droplet = icon("droplet", "design", ["colour", "fill", "ink", "water"], [
  B("M12 3.5c3.25 3.75 6 7 6 10.75a6 6 0 0 1-12 0c0-3.75 2.75-7 6-10.75Z"),
  X("M9.25 14.5a2.75 2.75 0 0 0 2.25 2.5"),
]);
export const shapes = icon("shapes", "design", ["geometry", "elements", "primitives"], [
  B(circle(8, 8, 4.5)),
  B(rect(12.5, 12.5, 8, 8, 2)),
  B(roundPoly([[17.5, 3.5], [21, 10], [14, 10]], 1)),
]);

/* ------------------------------------------------------------------ devices */

export const monitor = icon("monitor", "devices", ["desktop", "screen", "display"], [B(rect(2.75, 4, 18.5, 12.5, 2.5)), "M12 16.5V20", "M8 20h8"]);
export const laptop = icon("laptop", "devices", ["computer", "notebook"], [B(rect(4.5, 5, 15, 10.5, 2)), "M2.5 18.5h19"]);
export const smartphone = icon("smartphone", "devices", ["mobile", "phone", "responsive"], [B(rect(6.5, 2.75, 11, 18.5, 2.5)), X("M11 18h2")]);
export const tablet = icon("tablet", "devices", ["ipad", "responsive"], [B(rect(4.5, 2.75, 15, 18.5, 2.5)), X("M11 18h2")]);
export const database = icon("database", "devices", ["storage", "data", "sql"], [
  B("M4.5 6c0-1.66 3.36-3 7.5-3s7.5 1.34 7.5 3v12c0 1.66-3.36 3-7.5 3s-7.5-1.34-7.5-3V6Z"),
  X("M4.5 6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3"),
  X("M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3"),
]);
export const server = icon("server", "devices", ["hosting", "backend", "rack"], [
  B(rect(3.5, 3.5, 17, 7, 2)),
  B(rect(3.5, 13.5, 17, 7, 2)),
  P(7.5, 7, "cut"),
  P(7.5, 17, "cut"),
  X("M11.5 7h5"),
  X("M11.5 17h5"),
]);
export const cloud = icon("cloud", "devices", ["upload", "storage", "sync"], [
  B("M7 19.25A4.25 4.25 0 0 1 6.26 10.81 5.6 5.6 0 0 1 17.49 10.81 4.25 4.25 0 0 1 16.75 19.25H7Z"),
]);
export const wifi = icon("wifi", "devices", ["wireless", "network", "signal", "online"], [
  "M2.75 9.25a13 13 0 0 1 18.5 0",
  "M6 12.75a8.5 8.5 0 0 1 12 0",
  "M9.25 16.25a4 4 0 0 1 5.5 0",
  P(12, 19.5),
]);
export const cpu = icon("cpu", "devices", ["chip", "processor", "hardware"], [
  B(rect(6, 6, 12, 12, 2.5)),
  X(rect(9.5, 9.5, 5, 5, 1)),
  "M9.5 2.75V6",
  "M14.5 2.75V6",
  "M9.5 18v3.25",
  "M14.5 18v3.25",
  "M2.75 9.5H6",
  "M2.75 14.5H6",
  "M18 9.5h3.25",
  "M18 14.5h3.25",
]);
export const keyboard = icon("keyboard", "devices", ["type", "keys", "input"], [
  B(rect(2.5, 5.5, 19, 13, 3)),
  P(6.5, 9.5, "cut"),
  P(10, 9.5, "cut"),
  P(14, 9.5, "cut"),
  P(17.5, 9.5, "cut"),
  P(6.5, 12.5, "cut"),
  P(17.5, 12.5, "cut"),
  X("M8.5 15h7"),
]);
export const bot = icon("bot", "devices", ["ai", "assistant", "robot", "agent"], [
  B(rect(4, 8.5, 16, 12, 3)),
  "M12 6v2.5",
  B(circle(12, 4.25, 1.25)),
  P(9, 13.5, "cut"),
  P(15, 13.5, "cut"),
  X("M10 17h4"),
]);

/* ------------------------------------------------------------------ time & weather */

const rays = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
  const [x1, y1] = polar(12, 12, 6.75, a);
  const [x2, y2] = polar(12, 12, 8.75, a);
  return `M${+x1.toFixed(2)} ${+y1.toFixed(2)}L${+x2.toFixed(2)} ${+y2.toFixed(2)}`;
});
export const sun = icon("sun", "time", ["light", "day", "theme", "bright"], [B(circle(12, 12, 4)), ...rays]);
export const moon = icon("moon", "time", ["dark", "night", "theme"], [B("M20 14.25A8.5 8.5 0 1 1 9.75 4a6.75 6.75 0 0 0 10.25 10.25Z")]);
export const clock = icon("clock", "time", ["time", "hour", "pending", "schedule"], [B(C), X("M12 7.5V12l3.25 2")]);
export const calendar = icon("calendar", "time", ["date", "event", "schedule"], [
  B(rect(3.5, 5, 17, 15.5, 3)),
  X("M3.5 10h17"),
  "M8 3v4",
  "M16 3v4",
  P(8, 14.25, "cut"),
  P(12, 14.25, "cut"),
  P(16, 14.25, "cut"),
]);
export const timer = icon("timer", "time", ["stopwatch", "duration", "countdown"], [
  B(circle(12, 13.5, 7.5)),
  X("M12 13.5V10"),
  "M10 2.75h4",
  "M18.5 6.5l1.25-1.25",
]);
export const history = icon("history", "time", ["recent", "past", "log", "versions"], [
  "M4.5 12a7.5 7.5 0 1 0 2.2-5.3",
  "M3.75 4v3.75H7.5",
  "M12 8v4.25l2.75 1.75",
]);

/* ------------------------------------------------------------------ code */

export const code = icon("code", "devices", ["source", "developer", "brackets", "embed"], ["M8 7l-5 5 5 5", "M16 7l5 5-5 5", "M13.75 4.75 10.25 19.25"]);
export const terminal = icon("terminal", "devices", ["console", "shell", "cli", "command line"], [
  B(rect(3, 4, 18, 16, 3)),
  X("M7 9.5l2.5 2.5L7 14.5"),
  X("M12 15h5"),
]);
