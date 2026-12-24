/**
 * Hand-written row types for the DesignLike Postgres schema
 * (supabase/migrations/20261223000001…20261224000012). They mirror the SQL exactly:
 * `timestamptz` → ISO string, `jsonb` → Json, `text[]` → string[],
 * nullable columns → `| null`.
 *
 * Once a Supabase project is linked you can replace or cross-check these with
 * generated types:
 *
 *   npx supabase gen types typescript --linked --schema public > src/types/supabase.ts
 *   # or, against a local stack:  npx supabase gen types typescript --local
 *
 * Keep this file in sync with any migration that changes a column.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

/** ISO-8601 timestamp string as returned by PostgREST for `timestamptz`. */
export type Timestamp = string;
export type Uuid = string;

/* ------------------------------------------------------------------ enums */

export type ProfileRole = "customer" | "creator" | "admin";
export type ProfileStatus = "active" | "suspended";
export type DbResourceType =
  | "website"
  | "landing-page"
  | "section"
  | "component"
  | "animated-component"
  | "background"
  | "typography"
  | "3d"
  | "prompt"
  | "figma"
  | "tool"
  | "inspiration"
  | "design-system";
export type ResourceStatus = "draft" | "pending_review" | "changes_requested" | "rejected" | "published" | "archived";
export type PreviewKind = "live" | "poster" | "image";
export type DbTier = "free" | "premium";
export type DbTone = "light" | "dark" | "both";
export type DbLicenseType = "dl-free" | "dl-standard" | "dl-extended";
export type ContentStatus = "draft" | "published" | "archived";
export type FileSource = "storage" | "library" | "prompt";
export type FileVisibility = "public" | "entitled";
export type StorageBucket =
  | "public-previews"
  | "public-avatars"
  | "private-resource-files"
  | "creator-submissions"
  | "temporary-uploads";
export type ComponentType = "typography" | "background" | "interactive" | "effect" | "transition" | "ui" | "section" | "other";
export type PromptDifficulty = "starter" | "intermediate" | "advanced";
export type CollectionVisibility = "private" | "public";
export type OrderStatus = "created" | "approved" | "paid" | "failed" | "cancelled" | "refunded" | "partially_refunded";
export type PaymentProvider = "paypal" | "free" | "manual";
export type PurchaseStatus = "active" | "revoked";
export type PaymentEventStatus = "received" | "processed" | "ignored" | "failed";
export type RefundStatus = "pending" | "completed" | "failed" | "cancelled";
export type RefundRequestStatus = "pending" | "approved" | "rejected" | "refunded";
export type DiscountType = "percent" | "fixed";
export type CreatorApplicationStatus = "pending" | "approved" | "rejected";
export type EarningStatus = "pending" | "available" | "paid" | "reversed";
export type PayoutMethod = "paypal" | "bank_manual";
export type PayoutRequestStatus = "requested" | "approved" | "rejected" | "paid";
export type ReviewStatus = "pending" | "published" | "hidden";
export type ReportReason = "copyright" | "malware" | "inappropriate" | "broken" | "misleading" | "other";
export type ReportStatus = "open" | "reviewing" | "resolved" | "dismissed";
export type SupportTicketStatus = "open" | "waiting_on_customer" | "resolved" | "closed";
export type SupportTicketCategory = "order" | "download" | "account" | "creator" | "refund" | "other";
export type SupportTicketPriority = "low" | "normal" | "high";
export type NotificationType = "order" | "review" | "creator" | "payout" | "support" | "refund" | "system";
export type AnnouncementTone = "info" | "promo" | "warning";

/* --------------------------------------------------------------- identity */

export interface ProfileRow {
  id: Uuid;
  email: string | null;
  display_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  website: string | null;
  role: ProfileRole;
  status: ProfileStatus;
  onboarded_at: Timestamp | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/** `public.public_profiles` view: active creators + users with a published review. */
export interface PublicProfileRow {
  id: Uuid;
  display_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  website: string | null;
  role: ProfileRole;
  created_at: Timestamp;
}

export interface AuditLogRow {
  id: Uuid;
  actor_id: Uuid | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Json;
  ip: string | null;
  created_at: Timestamp;
}

/* --------------------------------------------------------------- catalogue */

export interface CategoryRow {
  id: Uuid;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  parent_id: Uuid | null;
  resource_types: DbResourceType[];
  href: string | null;
  sort_order: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface TagRow {
  id: Uuid;
  slug: string;
  name: string;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface ResourceRow {
  id: Uuid;
  slug: string;
  title: string;
  summary: string;
  description: string;
  resource_type: DbResourceType;
  category_id: Uuid | null;
  creator_id: Uuid | null;
  creator_slug: string | null;
  creator_name: string | null;
  preview_kind: PreviewKind;
  preview_key: string | null;
  preview_image: string | null;
  gallery_images: string[];
  demo_url: string | null;
  library_key: string | null;
  prompt_slug: string | null;
  tech: string[];
  styles: string[];
  industries: string[];
  tone: DbTone;
  animation: string[];
  tier: DbTier;
  price_minor: number;
  currency: string;
  license_type: DbLicenseType;
  is_featured: boolean;
  status: ResourceStatus;
  review_notes: string | null;
  compatibility: string[];
  is_sample: boolean;
  published_at: Timestamp | null;
  download_count: number;
  view_count: number;
  /** Generated tsvector; returned as a string by PostgREST. Never write it. */
  search: string;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface ResourceTagRow {
  resource_id: Uuid;
  tag_id: Uuid;
  created_at: Timestamp;
}

export interface ResourceFileRow {
  id: Uuid;
  resource_id: Uuid;
  file_name: string;
  description: string | null;
  source: FileSource;
  file_path: string | null;
  bucket: "private-resource-files" | "public-previews" | null;
  file_type: string | null;
  file_size: number | null;
  visibility: FileVisibility;
  checksum: string | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface PromptRow {
  id: Uuid;
  resource_id: Uuid | null;
  slug: string;
  title: string;
  summary: string;
  category_id: Uuid | null;
  target_tools: string[];
  stack: string[];
  industry: string[];
  style: string[];
  difficulty: PromptDifficulty;
  tier: DbTier;
  price_minor: number;
  currency: string;
  version: number;
  poster_key: string | null;
  status: ContentStatus;
  is_sample: boolean;
  published_at: Timestamp | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/** Gated by entitlement (RLS). */
export interface PromptContentRow {
  prompt_id: Uuid;
  instructions: string;
  expected_output: string;
  /** Array of { heading, body }. */
  sections: Json;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface PromptTemplateRow {
  id: Uuid;
  key: string;
  kind: string;
  label: string;
  body: string;
  metadata: Json;
  sort_order: number;
  active: boolean;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface ComponentRow {
  id: Uuid;
  resource_id: Uuid;
  library_key: string | null;
  name: string;
  component_type: ComponentType;
  preview_config: Json;
  dependencies: Json;
  installation_steps: string[];
  usage_examples: string | null;
  accessibility_notes: string | null;
  browser_notes: string | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/** Gated by entitlement (RLS). */
export interface ComponentSourceRow {
  component_id: Uuid;
  react_source: string;
  css_source: string | null;
  html_source: string | null;
  generated_with: Json;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface InspirationItemRow {
  id: Uuid;
  slug: string;
  title: string;
  discipline: string;
  summary: string;
  notes: string;
  poster_key: string | null;
  image_path: string | null;
  tags: string[];
  origin: "original" | "external";
  external_url: string | null;
  external_credit: string | null;
  related_resource_slugs: string[];
  status: ContentStatus;
  is_sample: boolean;
  published_at: Timestamp | null;
  created_by: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/* ------------------------------------------------------------ user library */

export interface SavedResourceRow {
  id: Uuid;
  user_id: Uuid;
  resource_id: Uuid;
  created_at: Timestamp;
}

export interface CollectionRow {
  id: Uuid;
  user_id: Uuid;
  name: string;
  slug: string;
  description: string | null;
  visibility: CollectionVisibility;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface CollectionItemRow {
  id: Uuid;
  collection_id: Uuid;
  resource_id: Uuid;
  sort_order: number;
  created_at: Timestamp;
}

export interface RecentlyViewedRow {
  id: Uuid;
  user_id: Uuid;
  resource_id: Uuid;
  viewed_at: Timestamp;
}

export interface DownloadRow {
  id: Uuid;
  user_id: Uuid | null;
  resource_id: Uuid;
  file_id: Uuid | null;
  file_name: string;
  created_at: Timestamp;
}

/* ---------------------------------------------------------------- commerce */

export interface CouponRow {
  id: Uuid;
  code: string;
  description: string | null;
  discount_type: DiscountType;
  /** Percent (1–100) or minor units for `fixed`. */
  discount_value: number;
  currency: string | null;
  start_at: Timestamp | null;
  end_at: Timestamp | null;
  usage_limit: number | null;
  used_count: number;
  active: boolean;
  min_subtotal_minor: number;
  created_by: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface OrderRow {
  id: Uuid;
  user_id: Uuid | null;
  subtotal_minor: number;
  discount_minor: number;
  total_minor: number;
  currency: string;
  status: OrderStatus;
  payment_provider: PaymentProvider;
  provider_order_id: string | null;
  provider_capture_id: string | null;
  coupon_id: Uuid | null;
  idempotency_key: string | null;
  paid_at: Timestamp | null;
  failure_reason: string | null;
  metadata: Json;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface OrderItemRow {
  id: Uuid;
  order_id: Uuid;
  resource_id: Uuid;
  creator_id: Uuid | null;
  title_snapshot: string | null;
  unit_price_minor: number;
  currency: string;
  created_at: Timestamp;
}

export interface PurchaseRow {
  id: Uuid;
  user_id: Uuid;
  resource_id: Uuid;
  order_id: Uuid | null;
  order_item_id: Uuid | null;
  status: PurchaseStatus;
  purchased_at: Timestamp;
  revoked_at: Timestamp | null;
  revoke_reason: string | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/** DesignLike Pro (20261224000012_subscriptions.sql, 20261224000014_razorpay.sql). Service-role writes only. */
export type SubscriptionPlan = "monthly" | "yearly";
export type DbSubscriptionStatus = "approval_pending" | "active" | "suspended" | "cancelled" | "expired";

export interface SubscriptionRow {
  id: Uuid;
  user_id: Uuid;
  /** 20261224000014_razorpay.sql added "razorpay" (INR). */
  provider: "paypal" | "razorpay";
  provider_subscription_id: string;
  provider_plan_id: string | null;
  plan: SubscriptionPlan;
  status: DbSubscriptionStatus;
  current_period_end: Timestamp | null;
  cancel_at_period_end: boolean;
  cancelled_at: Timestamp | null;
  last_payment_at: Timestamp | null;
  last_synced_at: Timestamp | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface PaymentEventRow {
  id: Uuid;
  provider: "paypal" | "razorpay";
  provider_event_id: string;
  event_type: string;
  resource_type: string | null;
  /** The provider's resource id (e.g. a PayPal capture id), not public.resources. */
  resource_id: string | null;
  payload: Json;
  status: PaymentEventStatus;
  processed_at: Timestamp | null;
  error: string | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface RefundRow {
  id: Uuid;
  order_id: Uuid;
  order_item_id: Uuid | null;
  refund_request_id: Uuid | null;
  provider_refund_id: string | null;
  amount_minor: number;
  currency: string;
  status: RefundStatus;
  reason: string | null;
  requested_by: Uuid | null;
  processed_by: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface RefundRequestRow {
  id: Uuid;
  user_id: Uuid;
  order_id: Uuid;
  order_item_id: Uuid | null;
  reason: string;
  status: RefundRequestStatus;
  admin_notes: string | null;
  reviewed_by: Uuid | null;
  reviewed_at: Timestamp | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface CouponRedemptionRow {
  id: Uuid;
  coupon_id: Uuid;
  user_id: Uuid | null;
  order_id: Uuid;
  discount_minor: number;
  created_at: Timestamp;
}

/* ---------------------------------------------------------------- creators */

export interface CreatorApplicationRow {
  id: Uuid;
  user_id: Uuid;
  status: CreatorApplicationStatus;
  portfolio_url: string | null;
  experience: string | null;
  message: string | null;
  specialties: string[];
  ownership_declaration: boolean;
  reviewed_by: Uuid | null;
  reviewed_at: Timestamp | null;
  review_notes: string | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface PayoutSettingsRow {
  creator_id: Uuid;
  payout_method: PayoutMethod;
  paypal_email: string | null;
  country_code: string | null;
  verified: boolean;
  verified_at: Timestamp | null;
  verified_by: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface PayoutRequestRow {
  id: Uuid;
  creator_id: Uuid;
  amount_minor: number;
  currency: string;
  payout_method: PayoutMethod;
  status: PayoutRequestStatus;
  reference: string | null;
  admin_notes: string | null;
  requested_at: Timestamp;
  processed_at: Timestamp | null;
  processed_by: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface CreatorEarningRow {
  id: Uuid;
  creator_id: Uuid;
  order_item_id: Uuid;
  gross_minor: number;
  payment_fee_minor: number;
  platform_fee_minor: number;
  /** Must equal gross - payment_fee - platform_fee (CHECK constraint). */
  net_minor: number;
  currency: string;
  status: EarningStatus;
  available_at: Timestamp | null;
  payout_request_id: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/* ------------------------------------------------------ engagement/support */

export interface ReviewRow {
  id: Uuid;
  user_id: Uuid;
  resource_id: Uuid;
  rating: number;
  review_text: string | null;
  status: ReviewStatus;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface ReportRow {
  id: Uuid;
  user_id: Uuid | null;
  resource_id: Uuid;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  reviewed_by: Uuid | null;
  reviewed_at: Timestamp | null;
  resolution_notes: string | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface SupportTicketRow {
  id: Uuid;
  user_id: Uuid;
  subject: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  priority: SupportTicketPriority;
  order_id: Uuid | null;
  assigned_to: Uuid | null;
  last_message_at: Timestamp;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface SupportMessageRow {
  id: Uuid;
  ticket_id: Uuid;
  author_id: Uuid | null;
  body: string;
  is_staff: boolean;
  created_at: Timestamp;
}

export interface NotificationRow {
  id: Uuid;
  user_id: Uuid;
  title: string;
  message: string;
  type: NotificationType;
  /** Relative in-app path ("/dashboard/…"); absolute URLs are rejected. */
  link: string | null;
  read_at: Timestamp | null;
  created_at: Timestamp;
}

/* ------------------------------------------------------------ content/admin */

export interface AnnouncementRow {
  id: Uuid;
  message: string;
  link: string | null;
  tone: AnnouncementTone;
  active: boolean;
  starts_at: Timestamp | null;
  ends_at: Timestamp | null;
  created_by: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface BlogPostRow {
  id: Uuid;
  slug: string;
  title: string;
  summary: string;
  /** Markdown. */
  body: string;
  cover_image: string | null;
  tags: string[];
  status: ContentStatus;
  published_at: Timestamp | null;
  author_id: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface SiteSettingRow {
  key: string;
  value: Json;
  description: string | null;
  updated_by: Uuid | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/** Shapes of the seeded site_settings values. */
export interface CommissionSetting {
  creator_share_bps: number;
  platform_share_bps: number;
}
export interface CheckoutSetting {
  enabled_currencies: string[];
  inr_enabled: boolean;
}

export interface NewsletterSubscriberRow {
  id: Uuid;
  email: string;
  source: string | null;
  confirmed_at: Timestamp | null;
  unsubscribed_at: Timestamp | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/* ------------------------------------------------------------------- RPCs */

/** Arguments for `supabase.rpc(name, args)`. Comments say who may call each. */
export interface DatabaseFunctions {
  /** service_role only */
  increment_download_count: { args: { p_resource_id: Uuid }; returns: null };
  /** service_role only */
  increment_view_count: { args: { p_resource_id: Uuid }; returns: null };
  /** service_role only */
  increment_coupon_use: { args: { p_coupon_id: Uuid }; returns: null };
  /** service_role / SQL editor only; works once, while no admin exists */
  bootstrap_first_admin: { args: { target_email: string }; returns: Uuid };
  /** authenticated creator; checks verified payout settings and balance under a lock */
  request_payout: { args: { p_amount_minor: number; p_currency?: string }; returns: Uuid };
  /** self, admin or service_role */
  creator_available_balance: { args: { p_creator_id: Uuid; p_currency?: string }; returns: number };
  /** admin; atomically updates the application, promotes the user, notifies and audits */
  review_creator_application: {
    args: { p_application_id: Uuid; p_decision: "approved" | "rejected"; p_notes?: string | null };
    returns: null;
  };
  is_admin: { args: Record<string, never>; returns: boolean };
  is_creator: { args: Record<string, never>; returns: boolean };
  /** Free + published, owner, admin, active purchase, or active Pro subscription (published premium). */
  has_entitlement: { args: { p_resource_id: Uuid }; returns: boolean };
  /** authenticated (self only; admins any user) and service_role */
  has_active_subscription: { args: { p_user_id: Uuid }; returns: boolean };
}
