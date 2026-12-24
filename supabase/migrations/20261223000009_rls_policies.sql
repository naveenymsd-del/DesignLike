-- =============================================================================
-- 20261223000009_rls_policies.sql
-- Row Level Security for every table in the public schema, entitlement
-- helpers, the public_profiles view and defence-in-depth privilege revokes.
--
-- Model:
--   anon           = signed-out visitor (Supabase anon key)
--   authenticated  = any signed-in user; customer/creator/admin is decided by
--                    public.profiles.role via is_creator()/is_admin()
--   service_role   = server code after explicit authorization; bypasses RLS
--                    (BYPASSRLS). Commerce writes happen ONLY here.
--
-- Policies use `(select auth.uid())` so Postgres evaluates it once per
-- statement (initPlan) instead of once per row.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Entitlement helpers (SECURITY DEFINER, so they see rows the caller's RLS
-- would hide; each one only answers a yes/no question about the caller).
-- -----------------------------------------------------------------------------

-- Can the caller see this resource's catalogue entry?
create or replace function public.can_view_resource(p_resource_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.resources r
    where r.id = p_resource_id
      and (r.status = 'published' or r.creator_id = auth.uid() or public.is_admin())
  );
$$;

-- Is the caller entitled to the paid parts (source, full prompt, files)?
-- Free + published => everyone. Premium => active purchase, owner or admin.
create or replace function public.has_entitlement(p_resource_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.resources r
    where r.id = p_resource_id
      and (
        (r.status = 'published' and r.tier = 'free')
        or (auth.uid() is not null and r.creator_id = auth.uid())
        or public.is_admin()
        or exists (
          select 1 from public.purchases p
          where p.resource_id = r.id and p.user_id = auth.uid() and p.status = 'active'
        )
      )
  );
$$;

-- Can the caller edit this resource and its children (files, tags, component,
-- prompt)? Owner creators only while the resource is editable; admins always.
create or replace function public.can_edit_resource(p_resource_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.resources r
    where r.id = p_resource_id
      and r.creator_id = auth.uid()
      and r.status in ('draft', 'changes_requested', 'pending_review')
      and public.is_creator()
  );
$$;

grant execute on function public.can_view_resource(uuid) to anon, authenticated, service_role;
grant execute on function public.has_entitlement(uuid) to anon, authenticated, service_role;
grant execute on function public.can_edit_resource(uuid) to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_creator() to anon, authenticated, service_role;
grant execute on function public.is_trusted_backend() to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- public_profiles: the ONLY public window onto profiles.
--
-- profiles itself is private (it holds email, status). This view runs with the
-- owner's rights (security_invoker = false) and exposes a fixed set of safe
-- columns for:
--   * active creators (creator pages, resource bylines), and
--   * active users who have at least one published review (review bylines).
-- Admin accounts are deliberately NOT listed (no admin enumeration); studio
-- items use resources.creator_slug/creator_name instead.
-- PostgREST can embed it through the underlying FKs, e.g.
--   reviews?select=rating,public_profiles(display_name)
-- Supabase's linter flags security-definer views (0010); this one is intended.
-- -----------------------------------------------------------------------------
create or replace view public.public_profiles
with (security_invoker = false, security_barrier = true)
as
select
  p.id,
  p.display_name,
  p.username,
  p.avatar_url,
  p.bio,
  p.website,
  p.role,
  p.created_at
from public.profiles p
where p.status = 'active'
  and (
    p.role = 'creator'
    or exists (select 1 from public.reviews r where r.user_id = p.id and r.status = 'published')
  );

comment on view public.public_profiles is
  'Safe public subset of profiles (creators and published reviewers). Read-only: all write privileges revoked.';

-- Simple views are auto-updatable; with owner rights that would bypass RLS, so
-- strip every privilege and grant SELECT only.
revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Enable RLS everywhere.
-- -----------------------------------------------------------------------------
alter table public.profiles               enable row level security;
alter table public.audit_logs             enable row level security;
alter table public.categories             enable row level security;
alter table public.tags                   enable row level security;
alter table public.resources              enable row level security;
alter table public.resource_tags          enable row level security;
alter table public.resource_files         enable row level security;
alter table public.prompts                enable row level security;
alter table public.prompt_contents        enable row level security;
alter table public.prompt_templates       enable row level security;
alter table public.components             enable row level security;
alter table public.component_sources      enable row level security;
alter table public.inspiration_items      enable row level security;
alter table public.saved_resources        enable row level security;
alter table public.collections            enable row level security;
alter table public.collection_items       enable row level security;
alter table public.recently_viewed        enable row level security;
alter table public.downloads              enable row level security;
alter table public.coupons                enable row level security;
alter table public.orders                 enable row level security;
alter table public.order_items            enable row level security;
alter table public.purchases              enable row level security;
alter table public.payment_events         enable row level security;
alter table public.refund_requests        enable row level security;
alter table public.refunds                enable row level security;
alter table public.coupon_redemptions     enable row level security;
alter table public.reviews                enable row level security;
alter table public.reports                enable row level security;
alter table public.support_tickets        enable row level security;
alter table public.support_messages       enable row level security;
alter table public.notifications          enable row level security;
alter table public.creator_applications   enable row level security;
alter table public.payout_settings        enable row level security;
alter table public.payout_requests        enable row level security;
alter table public.creator_earnings       enable row level security;
alter table public.announcements          enable row level security;
alter table public.blog_posts             enable row level security;
alter table public.site_settings          enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- =============================================================================
-- Identity
-- =============================================================================
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

-- role/status/email changes are rejected by the guard_profile_update trigger.
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy profiles_admin_select on public.profiles
  for select to authenticated
  using ((select public.is_admin()));

create policy profiles_admin_update on public.profiles
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- audit_logs: admins read; admins may append entries attributed to themselves.
-- No UPDATE/DELETE policy (and a trigger blocks them for every role).
create policy audit_logs_admin_select on public.audit_logs
  for select to authenticated
  using ((select public.is_admin()));

create policy audit_logs_admin_insert on public.audit_logs
  for insert to authenticated
  with check ((select public.is_admin()) and actor_id = (select auth.uid()));

-- =============================================================================
-- Catalogue (public read of published content)
-- =============================================================================
create policy categories_public_select on public.categories
  for select to anon, authenticated using (true);
create policy categories_admin_all on public.categories
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy tags_public_select on public.tags
  for select to anon, authenticated using (true);
create policy tags_admin_all on public.tags
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- resources -------------------------------------------------------------------
create policy resources_public_select on public.resources
  for select to anon, authenticated
  using (status = 'published');

create policy resources_creator_select_own on public.resources
  for select to authenticated
  using (creator_id = (select auth.uid()));

create policy resources_creator_insert on public.resources
  for insert to authenticated
  with check (
    creator_id = (select auth.uid())
    and status in ('draft', 'pending_review')
    and (select public.is_creator())
  );

-- Old row must be editable; new row must stay owned and unpublished. Field-level
-- rules (no self-publish, no is_featured) are enforced by guard_resource_write.
create policy resources_creator_update on public.resources
  for update to authenticated
  using (
    creator_id = (select auth.uid())
    and status in ('draft', 'changes_requested', 'pending_review')
  )
  with check (
    creator_id = (select auth.uid())
    and status in ('draft', 'changes_requested', 'pending_review')
    and (select public.is_creator())
  );

create policy resources_creator_delete on public.resources
  for delete to authenticated
  using (creator_id = (select auth.uid()) and status = 'draft');

create policy resources_admin_all on public.resources
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- resource_tags -----------------------------------------------------------------
create policy resource_tags_select on public.resource_tags
  for select to anon, authenticated
  using (public.can_view_resource(resource_id));
create policy resource_tags_creator_write on public.resource_tags
  for all to authenticated
  using (public.can_edit_resource(resource_id))
  with check (public.can_edit_resource(resource_id));

-- resource_files: anon/customers see 'public' rows of visible resources, and
-- 'entitled' rows only when entitled. Paths are useless without a signed URL.
create policy resource_files_select on public.resource_files
  for select to anon, authenticated
  using (
    public.can_view_resource(resource_id)
    and (visibility = 'public' or public.has_entitlement(resource_id))
  );
create policy resource_files_creator_write on public.resource_files
  for all to authenticated
  using (public.can_edit_resource(resource_id))
  with check (public.can_edit_resource(resource_id));

-- prompts (metadata) ------------------------------------------------------------
create policy prompts_public_select on public.prompts
  for select to anon, authenticated
  using (
    status = 'published'
    and (
      resource_id is null
      or exists (select 1 from public.resources r where r.id = prompts.resource_id and r.status = 'published')
    )
  );
create policy prompts_owner_select on public.prompts
  for select to authenticated
  using (resource_id is not null and public.can_edit_resource(resource_id));
create policy prompts_creator_write on public.prompts
  for all to authenticated
  using (resource_id is not null and public.can_edit_resource(resource_id))
  with check (resource_id is not null and public.can_edit_resource(resource_id) and is_sample = false);
create policy prompts_admin_all on public.prompts
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- prompt_contents (gated full text) ------------------------------------------------
create policy prompt_contents_entitled_select on public.prompt_contents
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.prompts p
      where p.id = prompt_contents.prompt_id
        and (
          (p.resource_id is not null and public.has_entitlement(p.resource_id))
          or (p.resource_id is null and p.tier = 'free' and p.status = 'published')
        )
    )
  );
create policy prompt_contents_creator_write on public.prompt_contents
  for all to authenticated
  using (exists (select 1 from public.prompts p where p.id = prompt_contents.prompt_id
                 and p.resource_id is not null and public.can_edit_resource(p.resource_id)))
  with check (exists (select 1 from public.prompts p where p.id = prompt_contents.prompt_id
                 and p.resource_id is not null and public.can_edit_resource(p.resource_id)));
create policy prompt_contents_admin_all on public.prompt_contents
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- prompt_templates ------------------------------------------------------------------
create policy prompt_templates_public_select on public.prompt_templates
  for select to anon, authenticated using (active);
create policy prompt_templates_admin_all on public.prompt_templates
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- components (metadata) / component_sources (gated source) ---------------------
create policy components_select on public.components
  for select to anon, authenticated
  using (public.can_view_resource(resource_id));
create policy components_creator_write on public.components
  for all to authenticated
  using (public.can_edit_resource(resource_id))
  with check (public.can_edit_resource(resource_id));

create policy component_sources_entitled_select on public.component_sources
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.components c
      where c.id = component_sources.component_id and public.has_entitlement(c.resource_id)
    )
  );
create policy component_sources_creator_write on public.component_sources
  for all to authenticated
  using (exists (select 1 from public.components c where c.id = component_sources.component_id
                 and public.can_edit_resource(c.resource_id)))
  with check (exists (select 1 from public.components c where c.id = component_sources.component_id
                 and public.can_edit_resource(c.resource_id)));

-- inspiration -----------------------------------------------------------------------
create policy inspiration_public_select on public.inspiration_items
  for select to anon, authenticated using (status = 'published');
create policy inspiration_admin_all on public.inspiration_items
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- =============================================================================
-- Personal library
-- =============================================================================
create policy saved_resources_own on public.saved_resources
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy collections_select on public.collections
  for select to anon, authenticated
  using (visibility = 'public' or user_id = (select auth.uid()));
create policy collections_insert_own on public.collections
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy collections_update_own on public.collections
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy collections_delete_own on public.collections
  for delete to authenticated
  using (user_id = (select auth.uid()));

create policy collection_items_select on public.collection_items
  for select to anon, authenticated
  using (exists (
    select 1 from public.collections c
    where c.id = collection_items.collection_id
      and (c.visibility = 'public' or c.user_id = (select auth.uid()))
  ));
create policy collection_items_write_own on public.collection_items
  for all to authenticated
  using (exists (select 1 from public.collections c
                 where c.id = collection_items.collection_id and c.user_id = (select auth.uid())))
  with check (exists (select 1 from public.collections c
                 where c.id = collection_items.collection_id and c.user_id = (select auth.uid())));

create policy recently_viewed_own on public.recently_viewed
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy downloads_select_own on public.downloads
  for select to authenticated
  using (user_id = (select auth.uid()));
create policy downloads_admin_select on public.downloads
  for select to authenticated using ((select public.is_admin()));

-- =============================================================================
-- Commerce: read-own only. All writes go through the service role.
-- =============================================================================
create policy orders_select_own on public.orders
  for select to authenticated using (user_id = (select auth.uid()));
create policy orders_admin_select on public.orders
  for select to authenticated using ((select public.is_admin()));

create policy order_items_select_own on public.order_items
  for select to authenticated
  using (exists (select 1 from public.orders o
                 where o.id = order_items.order_id and o.user_id = (select auth.uid())));
-- Creators see their own sales lines (no buyer identity is exposed here).
create policy order_items_creator_select on public.order_items
  for select to authenticated using (creator_id = (select auth.uid()));
create policy order_items_admin_select on public.order_items
  for select to authenticated using ((select public.is_admin()));

create policy purchases_select_own on public.purchases
  for select to authenticated using (user_id = (select auth.uid()));
create policy purchases_admin_select on public.purchases
  for select to authenticated using ((select public.is_admin()));

create policy payment_events_admin_select on public.payment_events
  for select to authenticated using ((select public.is_admin()));

create policy refunds_select_own on public.refunds
  for select to authenticated
  using (exists (select 1 from public.orders o
                 where o.id = refunds.order_id and o.user_id = (select auth.uid())));
create policy refunds_admin_select on public.refunds
  for select to authenticated using ((select public.is_admin()));

create policy refund_requests_select_own on public.refund_requests
  for select to authenticated using (user_id = (select auth.uid()));
create policy refund_requests_insert_own on public.refund_requests
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and admin_notes is null and reviewed_by is null and reviewed_at is null
    and exists (
      select 1 from public.orders o
      where o.id = refund_requests.order_id
        and o.user_id = (select auth.uid())
        and o.status in ('paid', 'partially_refunded')
    )
  );
create policy refund_requests_admin_select on public.refund_requests
  for select to authenticated using ((select public.is_admin()));
create policy refund_requests_admin_update on public.refund_requests
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy coupons_admin_all on public.coupons
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy coupon_redemptions_select_own on public.coupon_redemptions
  for select to authenticated using (user_id = (select auth.uid()));
create policy coupon_redemptions_admin_select on public.coupon_redemptions
  for select to authenticated using ((select public.is_admin()));

-- =============================================================================
-- Creators
-- =============================================================================
create policy creator_applications_select_own on public.creator_applications
  for select to authenticated using (user_id = (select auth.uid()));
create policy creator_applications_insert_own on public.creator_applications
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and reviewed_by is null and reviewed_at is null and review_notes is null
  );
create policy creator_applications_admin_select on public.creator_applications
  for select to authenticated using ((select public.is_admin()));
create policy creator_applications_admin_update on public.creator_applications
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy creator_earnings_select_own on public.creator_earnings
  for select to authenticated using (creator_id = (select auth.uid()));
create policy creator_earnings_admin_select on public.creator_earnings
  for select to authenticated using ((select public.is_admin()));

-- verified/verified_at/verified_by are protected by guard_payout_settings_write.
create policy payout_settings_select_own on public.payout_settings
  for select to authenticated using (creator_id = (select auth.uid()));
create policy payout_settings_insert_own on public.payout_settings
  for insert to authenticated
  with check (creator_id = (select auth.uid()) and (select public.is_creator()));
create policy payout_settings_update_own on public.payout_settings
  for update to authenticated
  using (creator_id = (select auth.uid()))
  with check (creator_id = (select auth.uid()) and (select public.is_creator()));
create policy payout_settings_admin_all on public.payout_settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Creators create payout requests only via public.request_payout() (balance
-- check under a lock). No INSERT policy for them.
create policy payout_requests_select_own on public.payout_requests
  for select to authenticated using (creator_id = (select auth.uid()));
create policy payout_requests_admin_select on public.payout_requests
  for select to authenticated using ((select public.is_admin()));
create policy payout_requests_admin_update on public.payout_requests
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- =============================================================================
-- Engagement & support
-- =============================================================================
create policy reviews_public_select on public.reviews
  for select to anon, authenticated using (status = 'published');
create policy reviews_select_own on public.reviews
  for select to authenticated using (user_id = (select auth.uid()));
-- Free resources: anyone signed in. Premium: active purchase required.
-- Creators cannot review their own resources. Status is forced by trigger.
create policy reviews_insert_own on public.reviews
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.resources r
      where r.id = reviews.resource_id
        and r.status = 'published'
        and r.creator_id is distinct from (select auth.uid())
        and (
          r.tier = 'free'
          or exists (select 1 from public.purchases p
                     where p.resource_id = r.id and p.user_id = (select auth.uid()) and p.status = 'active')
        )
    )
  );
create policy reviews_update_own on public.reviews
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy reviews_delete_own on public.reviews
  for delete to authenticated using (user_id = (select auth.uid()));
create policy reviews_admin_all on public.reviews
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy reports_insert_own on public.reports
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'open'
    and reviewed_by is null and reviewed_at is null and resolution_notes is null
  );
create policy reports_select_own on public.reports
  for select to authenticated using (user_id = (select auth.uid()));
create policy reports_admin_all on public.reports
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy support_tickets_select_own on public.support_tickets
  for select to authenticated using (user_id = (select auth.uid()));
create policy support_tickets_insert_own on public.support_tickets
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'open'
    and assigned_to is null
    and (order_id is null or exists (select 1 from public.orders o
                                     where o.id = support_tickets.order_id and o.user_id = (select auth.uid())))
  );
create policy support_tickets_admin_all on public.support_tickets
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy support_messages_select_own on public.support_messages
  for select to authenticated
  using (exists (select 1 from public.support_tickets t
                 where t.id = support_messages.ticket_id and t.user_id = (select auth.uid())));
create policy support_messages_insert_own on public.support_messages
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and is_staff = false
    and exists (select 1 from public.support_tickets t
                where t.id = support_messages.ticket_id
                  and t.user_id = (select auth.uid())
                  and t.status <> 'closed')
  );
create policy support_messages_admin_all on public.support_messages
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- notifications: users read, mark read (column grant limits UPDATE to read_at)
-- and delete their own. Created by the server / SECURITY DEFINER functions.
create policy notifications_select_own on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_update_own on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy notifications_delete_own on public.notifications
  for delete to authenticated using (user_id = (select auth.uid()));
create policy notifications_admin_select on public.notifications
  for select to authenticated using ((select public.is_admin()));

-- =============================================================================
-- Content & settings
-- =============================================================================
create policy announcements_public_select on public.announcements
  for select to anon, authenticated
  using (
    active
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  );
create policy announcements_admin_all on public.announcements
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy blog_posts_public_select on public.blog_posts
  for select to anon, authenticated using (status = 'published');
create policy blog_posts_admin_all on public.blog_posts
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Explicit allow-list: any new key is private until added here.
create policy site_settings_public_select on public.site_settings
  for select to anon, authenticated
  using (key in ('commission', 'checkout', 'homepage', 'seo'));
create policy site_settings_admin_all on public.site_settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Insert-only for visitors; the list itself is admin-only.
create policy newsletter_subscribers_public_insert on public.newsletter_subscribers
  for insert to anon, authenticated
  with check (confirmed_at is null and unsubscribed_at is null);
create policy newsletter_subscribers_admin_all on public.newsletter_subscribers
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- =============================================================================
-- Defence in depth: table privileges. Supabase grants ALL on new public tables
-- to anon/authenticated by default; RLS already blocks these operations, the
-- revokes make the intent explicit and survive an accidental permissive policy.
-- =============================================================================
revoke all on public.orders, public.order_items, public.purchases, public.payment_events,
              public.refunds, public.refund_requests, public.coupons, public.coupon_redemptions,
              public.creator_earnings, public.payout_requests, public.payout_settings,
              public.audit_logs, public.downloads, public.notifications, public.support_tickets,
              public.support_messages, public.creator_applications, public.saved_resources,
              public.recently_viewed, public.reports
  from anon;

revoke insert, update, delete, truncate on
  public.orders, public.order_items, public.purchases, public.payment_events, public.refunds,
  public.creator_earnings, public.coupon_redemptions, public.downloads
  from authenticated;

-- payout_requests: rows are created by request_payout(); admins update via policy.
revoke insert, delete on public.payout_requests from authenticated;

revoke update, delete, truncate on public.audit_logs from anon, authenticated, service_role;

revoke insert, delete, truncate on public.profiles from anon, authenticated;
revoke update on public.profiles from anon;

-- notifications: UPDATE limited to read_at at the column level.
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

revoke update, delete, truncate on public.newsletter_subscribers from anon;
revoke select on public.newsletter_subscribers from anon;

revoke truncate on all tables in schema public from anon, authenticated;

-- -----------------------------------------------------------------------------
-- Safety net: fail the migration if any public table lacks RLS.
-- -----------------------------------------------------------------------------
do $$
declare
  missing text;
begin
  select string_agg(c.relname, ', ') into missing
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity;
  if missing is not null then
    raise exception 'RLS is not enabled on: %', missing;
  end if;
end;
$$;
