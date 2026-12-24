import type { ReactNode } from "react";
import { cssFamily, fontManifest, formatBytes, getFontFamily } from "@/content/fonts";
import { FontFaceStyle } from "./font-face-style";
import { FontTester } from "./font-tester";

const h2Class = "scroll-mt-24 text-[1.6rem] font-semibold tracking-[-0.035em]";

/**
 * Type tester, file list and the @font-face snippet slot for a font resource page.
 * `usage` is rendered by the page after its entitlement check (FontUsage), so the
 * snippet is only sent to visitors who may copy it.
 */
export function FontSection({ slug, usage }: { slug: string; usage: ReactNode }) {
  const f = getFontFamily(slug);
  if (!f) return null;
  const m = fontManifest(f.slug);
  const kernTotal = Object.values(m.kerningPairs).reduce((a, b) => a + b, 0);
  const kern = Object.entries(m.kerningPairs)
    .map(([style, n]) => `${n} ${style.toLowerCase()}`)
    .join(", ");

  return (
    <section aria-labelledby="type-tester" className="mt-14 flex flex-col gap-10">
      <FontFaceStyle family={f} />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="type-tester" className={h2Class}>
            Try {f.name}
          </h2>
          <p className="text-sm text-graphite">
            {f.genre}, {m.glyphCount} glyphs{kernTotal > 0 ? `, kerning pairs: ${kern}` : ", monospaced"}
          </p>
        </div>
        <FontTester name={f.name} cssFamily={cssFamily(f)} palette={f.palette} sample={f.sample} tracking={f.tracking} glyphs={m.chars} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="flex min-w-0 flex-col gap-3">
          <h3 className="text-lg font-semibold tracking-[-0.02em]">Use it on the web</h3>
          <p className="text-[0.95rem] leading-relaxed text-graphite">
            Copy the two WOFF2 files from the ZIP&apos;s web folder into your public fonts folder, then paste this CSS.
          </p>
          {usage}
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold tracking-[-0.02em]">In the ZIP</h3>
          <ul className="divide-y divide-rule border-y border-rule text-[0.95rem]">
            {m.files.map((file) => (
              <li key={file.name} className="flex items-baseline justify-between gap-3 py-2.5">
                <span className="text-ink">{file.name}</span>
                <span className="tabular-nums text-graphite">{formatBytes(file.bytes)}</span>
              </li>
            ))}
            <li className="flex items-baseline justify-between gap-3 py-2.5">
              <span className="text-ink">LICENSE.txt, README.txt</span>
              <span className="text-graphite">text</span>
            </li>
          </ul>
          <p className="text-sm text-graphite">
            Whole archive {formatBytes(m.zip.bytes)}. Free for personal and commercial work under the DesignLike free licence.
          </p>
        </div>
      </div>
    </section>
  );
}
