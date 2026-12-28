import { readFile } from "node:fs/promises";
import path from "node:path";
import { after, NextResponse, type NextRequest } from "next/server";
import { getResource } from "@/features/catalog/queries";
import { getAccess } from "@/features/entitlements/check";
import { getLibraryEntry } from "@/library";
import { getPrompt, renderPrompt } from "@/content/prompts";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/security/rate-limit";
import { defaultValues } from "@/components/resource/resource-preview";
import { getMotionPackBySlug } from "@/content/motion/packs";
import { packModule, packStylesheet } from "@/features/motion-lab/export";
import { createZip, quireZipEntries } from "@/components/icons/export";
import { quireIcons } from "@/components/icons/registry";
import { fontManifest, getFontFamily } from "@/content/fonts";
import { logResourceAccess } from "@/features/entitlements/access-log";

const PRIVATE_BUCKET = "private-resource-files";
const noStore = { "Cache-Control": "private, no-store" };

/**
 * Authorised downloads. Free files need a signed-in, email-verified account
 * while the sign-in gate is on (open otherwise); premium files require a verified
 * entitlement. Storage-backed files are served through a 60-second signed URL from
 * the private bucket, so no permanent public URL ever exists for premium files.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/resources/[slug]/download">) {
  const { slug } = await ctx.params;
  const fileName = request.nextUrl.searchParams.get("file") ?? "";
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`download:${ip}`, 60, 60_000)) return NextResponse.json({ error: "Too many downloads. Try again shortly." }, { status: 429, headers: noStore });

  const resource = await getResource(slug);
  const file = resource?.files.find((f) => f.name === fileName);
  if (!resource || !file) return NextResponse.json({ error: "File not found." }, { status: 404, headers: noStore });

  const access = await getAccess(resource);
  if (!access.entitled) {
    const back = encodeURIComponent(`/resources/${slug}`);
    if (!access.user) return NextResponse.redirect(new URL(`/sign-in?next=${back}`, request.url), { headers: noStore });
    if (access.reason === "verify_email") return NextResponse.redirect(new URL(`/sign-in?method=link&next=${back}`, request.url), { headers: noStore });
    const error = resource.tier === "free" ? "This account can't download resources right now." : "Purchase this resource to download it.";
    return NextResponse.json({ error }, { status: 403, headers: noStore });
  }
  const downloader = access.user;
  if (downloader) after(() => logResourceAccess(downloader.id, slug, "download"));

  // Analytics + abuse monitoring (best effort; never blocks the download)
  const admin = createSupabaseAdminClient();
  if (admin && access.user) {
    const { data: row } = await admin.from("resources").select("id").eq("slug", slug).maybeSingle();
    if (row) {
      await admin.from("downloads").insert({ user_id: access.user.id, resource_id: row.id, file_name: file.name });
      await admin.rpc("increment_download_count", { p_resource_id: row.id });
    }
  }

  const attachment = (body: string, type: string) =>
    new NextResponse(body, {
      headers: { ...noStore, "Content-Type": type, "Content-Disposition": `attachment; filename="${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}"` },
    });

  if (file.source === "library" && resource.type === "animation") {
    // Motion packs: generated from the preset definitions in the motion lab.
    const pack = getMotionPackBySlug(resource.slug);
    const body = pack ? (file.name.endsWith(".js") ? packModule(pack.id) : packStylesheet(pack.id)) : null;
    if (!body) return NextResponse.json({ error: "File not found." }, { status: 404, headers: noStore });
    return attachment(body, file.name.endsWith(".js") ? "text/javascript; charset=utf-8" : "text/css; charset=utf-8");
  }

  if (file.source === "library" && resource.type === "font") {
    // DesignLike typefaces: the ZIP is prebuilt by `npm run fonts:build` and served as a static file.
    const family = getFontFamily(resource.slug);
    const zip = family ? fontManifest(family.slug).zip : undefined;
    if (!family || !zip || zip.name !== file.name) return NextResponse.json({ error: "File not found." }, { status: 404, headers: noStore });
    return NextResponse.redirect(new URL(`${fontManifest(family.slug).basePath}${zip.name}`, request.url), { headers: noStore });
  }

  if (file.source === "library" && resource.type === "icon-set" && file.name === "quire-icons.zip") {
    // Quire icons: the archive is generated from the icon definitions, same as /icons "Download all".
    const zip = createZip(quireZipEntries(quireIcons));
    return new NextResponse(new Blob([zip.slice().buffer], { type: "application/zip" }), {
      headers: { ...noStore, "Content-Type": "application/zip", "Content-Disposition": 'attachment; filename="quire-icons.zip"' },
    });
  }

  if (file.source === "library" && resource.libraryKey) {
    const entry = getLibraryEntry(resource.libraryKey);
    if (!entry) return NextResponse.json({ error: "File not found." }, { status: 404, headers: noStore });
    const code = entry.generate(defaultValues(entry.key));
    if (file.name.endsWith(".html") && code.html) return attachment(code.html, "text/html; charset=utf-8");
    const header = `// ${resource.title} — DesignLike (${resource.license === "dl-free" ? "free licence" : "standard licence"})\n// https://designlike.app/resources/${resource.slug}\n\n`;
    return attachment(header + code.react + (code.css ? `\n\n/* ---- styles.css ---- */\n${code.css}` : ""), "text/plain; charset=utf-8");
  }

  if (file.source === "prompt" && resource.promptSlug) {
    const prompt = getPrompt(resource.promptSlug);
    if (!prompt) return NextResponse.json({ error: "File not found." }, { status: 404, headers: noStore });
    return attachment(renderPrompt(prompt), "text/plain; charset=utf-8");
  }

  if (file.source === "pack") {
    // Prebuilt source packs live in private/packs/ (outside public/), traced into this route by next.config.ts.
    if (!/^[a-z0-9-]+\.(zip|md)$/.test(file.name)) return NextResponse.json({ error: "File not found." }, { status: 404, headers: noStore });
    const bytes = await readFile(path.join(process.cwd(), "private", "packs", file.name)).catch(() => null);
    if (!bytes) return NextResponse.json({ error: "This file is missing from the deployment. Contact support and we'll send it." }, { status: 404, headers: noStore });
    const type = file.name.endsWith(".zip") ? "application/zip" : "text/markdown; charset=utf-8";
    return new NextResponse(new Blob([new Uint8Array(bytes)], { type }), {
      headers: { ...noStore, "Content-Type": type, "Content-Disposition": `attachment; filename="${file.name}"` },
    });
  }

  if (file.source === "storage" && file.storagePath) {
    if (!admin) return NextResponse.json({ error: "Downloads are not configured on this deployment." }, { status: 503, headers: noStore });
    const { data, error } = await admin.storage.from(PRIVATE_BUCKET).createSignedUrl(file.storagePath, 60, { download: file.name });
    if (error || !data) return NextResponse.json({ error: "Download link could not be created. Try again." }, { status: 502, headers: noStore });
    return NextResponse.redirect(data.signedUrl, { headers: noStore });
  }

  return NextResponse.json({ error: "File not found." }, { status: 404, headers: noStore });
}
