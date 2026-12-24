import { IconStar } from "@/components/icons";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Access } from "@/features/entitlements/check";
import { ReviewForm } from "./review-form";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

interface ReviewRow {
  id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  user_id: string;
  public_profiles: { display_name: string | null } | null;
}

export function Stars({ rating, label }: { rating: number; label?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={label ?? `${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <IconStar key={i} aria-hidden className={i < rating ? "size-4 fill-ink text-ink" : "size-4 text-rule"} />
      ))}
    </span>
  );
}

/** Published reviews + a form for eligible signed-in users. Request-time: render inside <Suspense>. */
export async function Reviews({ slug, access }: { slug: string; access: Access }) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return <p className="text-sm text-graphite">Reviews appear here once accounts are enabled on this deployment.</p>;
  }
  const { data: res } = await supabase.from("resources").select("id").eq("slug", slug).maybeSingle();
  const { data } = res
    ? await supabase
        .from("reviews")
        .select("id, rating, review_text, created_at, user_id, public_profiles(display_name)")
        .eq("resource_id", res.id)
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(20)
        .returns<ReviewRow[]>()
    : { data: [] as ReviewRow[] };
  const reviews = data ?? [];
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const mine = access.user ? reviews.find((r) => r.user_id === access.user?.id) : undefined;

  return (
    <div className="flex flex-col gap-6">
      {reviews.length > 0 ? (
        <p className="flex items-center gap-3 text-sm text-graphite">
          <Stars rating={Math.round(avg)} label={`Average rating ${avg.toFixed(1)} out of 5`} />
          {avg.toFixed(1)} from {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
        </p>
      ) : (
        <p className="text-sm text-graphite">No reviews yet.</p>
      )}
      <ul className="flex flex-col divide-y divide-rule-soft">
        {reviews.map((r) => (
          <li key={r.id} className="flex flex-col gap-2 py-4">
            <div className="flex items-center gap-3">
              <Stars rating={r.rating} />
              <span className="text-sm font-medium">{r.public_profiles?.display_name ?? "DesignLike member"}</span>
              <span className="text-xs text-graphite">{formatDate(r.created_at)}</span>
            </div>
            {r.review_text && <p className="text-sm text-ink-2">{r.review_text}</p>}
          </li>
        ))}
      </ul>
      {!access.user ? (
        <p className="text-sm">
          <Link href={`/sign-in?next=/resources/${slug}`} className="font-medium text-cobalt underline-offset-4 hover:underline">
            Sign in
          </Link>{" "}
          to write a review.
        </p>
      ) : access.reason === "verify_email" ? (
        <p className="text-sm text-graphite">Confirm your email address to write a review.</p>
      ) : access.entitled && access.reason !== "subscription" && !mine ? (
        <ReviewForm slug={slug} />
      ) : !access.entitled || access.reason === "subscription" ? (
        <p className="text-sm text-graphite">Reviews for premium resources come from people who bought them.</p>
      ) : (
        <p className="text-sm text-graphite">Thanks for reviewing this resource.</p>
      )}
    </div>
  );
}
