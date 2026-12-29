import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Resource, ResourceType, Tier, ThemeTone, LicenseType, PreviewRef, ResourceFile } from "@/types/catalog";
import { catalog } from "@/content/catalog";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";
import { getLibraryEntry } from "@/library";
import type { Popularity } from "./filters";
import { RETIRED } from "@/content/showcase";

export const CATALOG_TAG = "catalog";

/** Cookie-less anon client: public, published data only, safe to cache across users. */
function publicClient() {
  return createClient(publicEnv.supabaseUrl, publicEnv.supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

interface ResourceRowJoined {
  slug: string;
  title: string;
  summary: string | null;
  description: string | null;
  resource_type: ResourceType;
  tech: string[] | null;
  styles: string[] | null;
  industries: string[] | null;
  tone: ThemeTone | null;
  animation: string[] | null;
  tier: Tier;
  price_minor: number;
  currency: string;
  license_type: LicenseType;
  is_featured: boolean;
  is_sample: boolean;
  preview_kind: "live" | "poster" | "image";
  preview_key: string | null;
  preview_image: string | null;
  library_key: string | null;
  prompt_slug: string | null;
  creator_slug: string | null;
  creator_name: string | null;
  compatibility: string[] | null;
  published_at: string | null;
  updated_at: string;
  download_count: number | null;
  categories: { slug: string } | null;
  resource_tags: { tags: { name: string } | null }[] | null;
  resource_files: { file_name: string; file_type: string | null; file_path: string; visibility: string }[] | null;
}

function mapRow(row: ResourceRowJoined): Resource {
  const preview: PreviewRef =
    row.preview_kind === "live" && row.preview_key
      ? { kind: "live", key: row.preview_key }
      : { kind: "poster", key: row.preview_key ?? "" };

  const repo = catalog.find((r) => r.slug === row.slug);
  const files: ResourceFile[] = row.resource_files?.length
    ? row.resource_files.map((f) => ({
        name: f.file_name,
        description: f.file_type ?? "File",
        source: "storage" as const,
        storagePath: f.file_path,
      }))
    : (repo?.files ?? []);

  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary ?? "",
    description: row.description ?? "",
    type: row.resource_type,
    category: row.categories?.slug ?? "",
    tags: (row.resource_tags ?? []).map((t) => t.tags?.name).filter((t): t is string => Boolean(t)),
    tech: row.tech ?? [],
    styles: row.styles ?? [],
    industries: row.industries ?? [],
    tone: row.tone ?? "both",
    animation: row.animation ?? [],
    tier: row.tier,
    price: row.tier === "premium" ? { amountMinor: row.price_minor, currency: "USD" } : undefined,
    license: row.license_type,
    creator: { slug: row.creator_slug ?? "designlike-studio", name: row.creator_name ?? "DesignLike Studio" },
    preview,
    libraryKey: row.library_key && getLibraryEntry(row.library_key) ? row.library_key : undefined,
    promptSlug: row.prompt_slug ?? undefined,
    files,
    featured: row.is_featured,
    sample: row.is_sample,
    publishedAt: row.published_at ?? row.updated_at,
    updatedAt: row.updated_at,
    compatibility: row.compatibility ?? undefined,
  };
}

const SELECT = `slug, title, summary, description, resource_type, tech, styles, industries, tone, animation, tier, price_minor,
  currency, license_type, is_featured, is_sample, preview_kind, preview_key, preview_image, library_key, prompt_slug,
  creator_slug, creator_name, compatibility, published_at, updated_at, download_count,
  categories(slug), resource_tags(tags(name)), resource_files(file_name, file_type, file_path, visibility)`;

export interface CatalogSnapshot {
  resources: Resource[];
  popularity: Popularity;
  source: "database" | "repository";
}

/**
 * All published resources. Uses the database when configured (admin edits to price,
 * publication and featuring apply), otherwise the in-repo catalogue.
 */
export async function getCatalog(): Promise<CatalogSnapshot> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);

  if (isSupabaseConfigured()) {
    const { data, error } = await publicClient()
      .from("resources")
      .select(SELECT)
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(2000)
      .returns<ResourceRowJoined[]>();
    if (!error && data && data.length > 0) {
      return {
        resources: data.map(mapRow).filter((r) => !RETIRED.has(r.slug)),
        popularity: Object.fromEntries(data.map((r) => [r.slug, r.download_count ?? 0])),
        source: "database",
      };
    }
    if (error) console.error("[catalog] database read failed, using repository catalogue:", error.message);
  }
  return { resources: catalog.filter((r) => !RETIRED.has(r.slug)), popularity: {}, source: "repository" };
}

export async function getResource(slug: string): Promise<Resource | undefined> {
  const { resources } = await getCatalog();
  return resources.find((r) => r.slug === slug);
}

export async function getRelated(resource: Resource, limit = 4): Promise<Resource[]> {
  const { resources } = await getCatalog();
  const tags = new Set(resource.tags);
  return resources
    .filter((r) => r.slug !== resource.slug)
    .map((r) => ({
      r,
      s: (r.type === resource.type ? 3 : 0) + (r.category === resource.category ? 2 : 0) + r.tags.filter((t) => tags.has(t)).length,
    }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.r.title.localeCompare(b.r.title))
    .slice(0, limit)
    .map((x) => x.r);
}

export interface PublicCreatorProfile {
  displayName: string | null;
  username: string;
  bio: string | null;
  website: string | null;
}

/** A creator's public profile (the public_profiles view exposes only safe columns). */
export async function getPublicCreatorProfile(username: string): Promise<PublicCreatorProfile | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  if (!isSupabaseConfigured()) return null;
  const { data } = await publicClient()
    .from("public_profiles")
    .select("display_name, username, bio, website, role")
    .eq("username", username)
    .eq("role", "creator")
    .maybeSingle();
  if (!data?.username) return null;
  return { displayName: data.display_name, username: data.username, bio: data.bio, website: data.website };
}
