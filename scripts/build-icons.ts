/**
 * Regenerates src/components/icons/icons.ts (one named component per icon) and
 * src/components/icons/animated-icons.tsx from the definitions.
 * Run after adding or renaming an icon:  npx tsx scripts/build-icons.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "src/components/icons");
const pascal = (prefix: string, n: string) => prefix + n.replace(/(^|-)([a-z0-9])/g, (_m, _a, c: string) => c.toUpperCase());

const defs = readFileSync(join(dir, "defs.ts"), "utf8");
const statics = [...defs.matchAll(/export const (\w+) = icon\(\s*"([a-z0-9-]+)"/g)].map((m) => [m[1], m[2]] as const);
let out = `/**\n * Quire icon components, one named export per icon (tree-shakeable).\n * Generated from ./defs.ts: run \`npx tsx scripts/build-icons.ts\` after adding an icon.\n */\nimport * as d from "./defs";\nimport { createIcon } from "./icon";\n\n`;
for (const [c, n] of statics) out += `export const ${pascal("Icon", n)} = /*#__PURE__*/ createIcon(d.${c}, "${pascal("Icon", n)}");\n`;
writeFileSync(join(dir, "icons.ts"), out);

const anim = readFileSync(join(dir, "animated.tsx"), "utf8");
const names = [...anim.matchAll(/anim\("([a-z0-9-]+)"/g)].map((m) => m[1]);
let a = `/**\n * Animated Quire icons as named components. Generated from ./animated.tsx.\n */\nimport { AnimatedIcon, getAnimatedDef, type AnimatedDef } from "./animated";\nimport type { IconProps } from "./icon";\n\ntype AnimatedProps = Omit<IconProps, "variant">;\n\nfunction make(name: string, displayName: string) {\n  const def = getAnimatedDef(name) as AnimatedDef;\n  function Animated(props: AnimatedProps) {\n    return <AnimatedIcon def={def} {...props} />;\n  }\n  Animated.displayName = displayName;\n  return Animated;\n}\n\n`;
for (const n of names) a += `export const ${pascal("Animated", n)} = make("${n}", "${pascal("Animated", n)}");\n`;
writeFileSync(join(dir, "animated-icons.tsx"), a);
console.log(`${statics.length} icons, ${names.length} animated`);
