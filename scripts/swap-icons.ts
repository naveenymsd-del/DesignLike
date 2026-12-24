/**
 * Codemod: replace lucide-react icons in src/ with Quire components from
 * "@/components/icons".
 *
 *   npx tsx scripts/swap-icons.ts           # rewrite files
 *   npx tsx scripts/swap-icons.ts --dry     # report only
 *
 * What it does, per file that imports from "lucide-react":
 * 1. Maps every imported name (including `Name as Alias`) through LUCIDE_TO_QUIRE.
 *    An unmapped name aborts that file with a message; nothing is half-rewritten.
 * 2. Renames usages of the local name in JSX tags (<X …>, </X>), where the
 *    component is passed as a value ({X}, icon: X, [X, Y]) and in `typeof X`.
 * 3. Replaces the lucide import with an import from "@/components/icons"
 *    (merged into an existing one if present).
 *
 * Props carry over: Quire components accept className, size, strokeWidth,
 * aria-hidden and aria-label like lucide does. `fill-*` classes on Star and
 * Bookmark still fill the silhouette, exactly as before.
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

export const LUCIDE_TO_QUIRE: Record<string, string> = {
  ArrowDown: "IconArrowDown",
  ArrowDownLeft: "IconArrowDownLeft",
  ArrowDownRight: "IconArrowDownRight",
  ArrowLeft: "IconArrowLeft",
  ArrowLeftRight: "IconArrowsSwap",
  ArrowRight: "IconArrowRight",
  ArrowUp: "IconArrowUp",
  ArrowUpDown: "IconArrowsReorder",
  ArrowUpLeft: "IconArrowUpLeft",
  ArrowUpRight: "IconArrowUpRight",
  Bell: "IconBell",
  BellOff: "IconBellOff",
  Bookmark: "IconBookmark",
  Calendar: "IconCalendar",
  Check: "IconCheck",
  CheckCircle: "IconCheckCircle",
  CheckCircle2: "IconCheckCircle",
  ChevronDown: "IconChevronDown",
  ChevronLeft: "IconChevronLeft",
  ChevronRight: "IconChevronRight",
  ChevronUp: "IconChevronUp",
  ChevronsUpDown: "IconChevronsUpDown",
  CircleAlert: "IconAlertCircle",
  CircleCheck: "IconCheckCircle",
  CircleCheckBig: "IconCheckCircle",
  CircleHelp: "IconHelp",
  CircleX: "IconXCircle",
  Clock: "IconClock",
  Code: "IconCode",
  Code2: "IconCode",
  CodeXml: "IconCode",
  Copy: "IconCopy",
  CreditCard: "IconCreditCard",
  Download: "IconDownload",
  Ellipsis: "IconMoreHorizontal",
  EllipsisVertical: "IconMoreVertical",
  ExternalLink: "IconExternalLink",
  Eye: "IconEye",
  EyeOff: "IconEyeOff",
  File: "IconFile",
  FileText: "IconFileText",
  Filter: "IconFilter",
  Flag: "IconFlag",
  Folder: "IconFolder",
  FolderPlus: "IconFolderPlus",
  Globe: "IconGlobe",
  Heart: "IconHeart",
  Home: "IconHome",
  House: "IconHome",
  Image: "IconImage",
  ImageIcon: "IconImage",
  Info: "IconInfo",
  Layers: "IconLayers",
  LayoutGrid: "IconGrid",
  Link: "IconLink",
  List: "IconList",
  Loader: "IconLoader",
  Loader2: "IconLoader",
  LoaderCircle: "IconLoader",
  Lock: "IconLock",
  LockOpen: "IconLockOpen",
  LogIn: "IconLogIn",
  LogOut: "IconLogOut",
  Mail: "IconMail",
  MailCheck: "IconMailCheck",
  Maximize2: "IconExpand",
  Menu: "IconMenu",
  MessageCircle: "IconChat",
  MessageSquare: "IconChat",
  Minimize2: "IconCollapse",
  Minus: "IconMinus",
  Moon: "IconMoon",
  MoreHorizontal: "IconMoreHorizontal",
  MoreVertical: "IconMoreVertical",
  Palette: "IconPalette",
  Pause: "IconPause",
  Pencil: "IconPen",
  Play: "IconPlay",
  Plus: "IconPlus",
  Receipt: "IconReceipt",
  RefreshCw: "IconRefresh",
  RotateCcw: "IconReset",
  RotateCw: "IconRefresh",
  Search: "IconSearch",
  Send: "IconSend",
  Settings: "IconSettings",
  Share: "IconShare",
  Shield: "IconShield",
  ShieldCheck: "IconShieldCheck",
  ShoppingBag: "IconBag",
  ShoppingCart: "IconCart",
  Shuffle: "IconShuffle",
  SlidersHorizontal: "IconSliders",
  Sparkle: "IconSparkle",
  Sparkles: "IconSparkles",
  SquarePen: "IconEdit",
  Star: "IconStar",
  Sun: "IconSun",
  Tag: "IconTag",
  Terminal: "IconTerminal",
  Trash: "IconTrash",
  Trash2: "IconTrash",
  TriangleAlert: "IconWarning",
  Unlock: "IconLockOpen",
  Upload: "IconUpload",
  User: "IconUser",
  UserPlus: "IconUserPlus",
  Users: "IconUsers",
  Wand2: "IconWand",
  WandSparkles: "IconWand",
  Wrench: "IconTool",
  X: "IconClose",
  XCircle: "IconXCircle",
  Zap: "IconZap",
  ZoomIn: "IconZoomIn",
  ZoomOut: "IconZoomOut",
};

const IMPORT_RE = /import\s*(type\s+)?\{([^}]*)\}\s*from\s*["']lucide-react["'];?[ \t]*\r?\n?/g;
const QUIRE_IMPORT_RE = /import\s*\{([^}]*)\}\s*from\s*["']@\/components\/icons["'];?/;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?)$/.test(name)) out.push(p);
  }
  return out;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function swapSource(src: string): { code: string; swapped: string[]; missing: string[] } {
  const renames = new Map<string, string>(); // local name -> quire component
  const missing: string[] = [];
  let found = false;
  let code = src.replace(IMPORT_RE, (_m, _type: string | undefined, list: string) => {
    found = true;
    for (const raw of list.split(",").map((s) => s.trim()).filter(Boolean)) {
      const [imported, alias] = raw.split(/\s+as\s+/).map((s) => s.trim());
      const target = LUCIDE_TO_QUIRE[imported];
      if (!target) missing.push(imported);
      else renames.set(alias ?? imported, target);
    }
    return "";
  });
  if (!found || missing.length) return { code: src, swapped: [], missing };

  for (const [local, target] of renames) {
    const n = escape(local);
    code = code
      .replace(new RegExp(`<${n}(?=[\\s/>])`, "g"), `<${target}`)
      .replace(new RegExp(`</${n}>`, "g"), `</${target}>`)
      .replace(new RegExp(`(?<=[{(\\[,:=?]\\s*)${n}(?=\\s*[}),\\];:])`, "g"), target)
      .replace(new RegExp(`(?<=\\btypeof\\s+)${n}\\b`, "g"), target);
  }

  const needed = [...new Set(renames.values())].sort();
  const existing = code.match(QUIRE_IMPORT_RE);
  if (existing) {
    const names = new Set(existing[1].split(",").map((s) => s.trim()).filter(Boolean));
    needed.forEach((x) => names.add(x));
    code = code.replace(QUIRE_IMPORT_RE, `import { ${[...names].sort().join(", ")} } from "@/components/icons";`);
  } else {
    const line = `import { ${needed.join(", ")} } from "@/components/icons";\n`;
    // After "use client" and any leading comments, before the first import.
    const firstImport = code.search(/^import\s/m);
    code = firstImport >= 0 ? code.slice(0, firstImport) + line + code.slice(firstImport) : line + code;
  }
  return { code, swapped: needed, missing };
}

function main() {
  const dry = process.argv.includes("--dry");
  const root = join(process.cwd(), "src");
  let changed = 0;
  let failed = 0;
  for (const file of walk(root)) {
    if (file.includes(join("components", "icons"))) continue;
    const src = readFileSync(file, "utf8");
    if (!/from\s*["']lucide-react["']/.test(src)) continue;
    const { code, swapped, missing } = swapSource(src);
    const rel = relative(process.cwd(), file);
    if (missing.length) {
      failed++;
      console.error(`skip ${rel}: no Quire mapping for ${missing.join(", ")}`);
      continue;
    }
    changed++;
    console.log(`${dry ? "would swap" : "swapped"} ${rel}: ${swapped.join(", ")}`);
    if (!dry) writeFileSync(file, code);
  }
  console.log(`\n${changed} file(s) ${dry ? "to change" : "changed"}, ${failed} skipped.`);
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && /swap-icons\.ts$/.test(process.argv[1])) main();
