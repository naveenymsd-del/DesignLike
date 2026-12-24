-- =============================================================================
-- 20261223000006_engagement.sql
-- Reviews, reports, support tickets/messages and notifications.
-- =============================================================================

create table public.reviews (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  resource_id  uuid not null references public.resources (id) on delete cascade,
  rating       smallint not null check (rating between 1 and 5),
  review_text  text check (review_text is null or char_length(review_text) <= 4000),
  -- Moderated: user inserts start as 'pending' and appear once an admin publishes them.
  status       text not null default 'pending' check (status in ('pending', 'published', 'hidden')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint reviews_user_resource_key unique (user_id, resource_id)
);
create index reviews_resource_status_idx on public.reviews (resource_id, status, created_at desc);
create index reviews_status_idx on public.reviews (status);

-- Users cannot self-publish, move a review to another resource, or change the
-- author. Editing a published review sends it back to moderation.
create or replace function public.guard_review_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if public.is_trusted_backend() or public.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.status <> 'pending' then
      raise exception 'New reviews are moderated and must start as pending' using errcode = '42501';
    end if;
    return new;
  end if;
  if new.user_id is distinct from old.user_id or new.resource_id is distinct from old.resource_id then
    raise exception 'A review cannot be moved to another user or resource' using errcode = '42501';
  end if;
  if new.status is distinct from old.status then
    raise exception 'Review status is set by moderators' using errcode = '42501';
  end if;
  if old.status = 'published'
     and (new.rating is distinct from old.rating or new.review_text is distinct from old.review_text) then
    new.status := 'pending';
  end if;
  return new;
end;
$$;

create trigger reviews_guard_write
  before insert or update on public.reviews
  for each row execute function public.guard_review_write();

create table public.reports (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid references public.profiles (id) on delete set null,
  resource_id       uuid not null references public.resources (id) on delete cascade,
  reason            text not null check (reason in ('copyright', 'malware', 'inappropriate', 'broken', 'misleading', 'other')),
  details           text check (details is null or char_length(details) <= 4000),
  status            text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  reviewed_by       uuid references public.profiles (id) on delete set null,
  reviewed_at       timestamptz,
  resolution_notes  text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index reports_resource_id_idx on public.reports (resource_id);
create index reports_user_id_idx on public.reports (user_id);
create index reports_reviewed_by_idx on public.reports (reviewed_by);
create index reports_status_idx on public.reports (status);

create table public.support_tickets (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  subject          text not null check (char_length(subject) between 3 and 200),
  category         text not null default 'other' check (category in ('order', 'download', 'account', 'creator', 'refund', 'other')),
  status           text not null default 'open' check (status in ('open', 'waiting_on_customer', 'resolved', 'closed')),
  priority         text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  order_id         uuid references public.orders (id) on delete set null,
  assigned_to      uuid references public.profiles (id) on delete set null,
  last_message_at  timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index support_tickets_user_id_idx on public.support_tickets (user_id, last_message_at desc);
create index support_tickets_status_idx on public.support_tickets (status, last_message_at desc);
create index support_tickets_order_id_idx on public.support_tickets (order_id);
create index support_tickets_assigned_to_idx on public.support_tickets (assigned_to);

create table public.support_messages (
  id          uuid primary key default gen_random_uuid(),
  ticket_id   uuid not null references public.support_tickets (id) on delete cascade,
  author_id   uuid references public.profiles (id) on delete set null,
  body        text not null check (char_length(body) between 1 and 10000),
  is_staff    boolean not null default false,
  created_at  timestamptz not null default now()
);
create index support_messages_ticket_id_idx on public.support_messages (ticket_id, created_at);
create index support_messages_author_id_idx on public.support_messages (author_id);

-- Bumps the ticket when a message arrives (customers cannot update tickets
-- directly, hence SECURITY DEFINER).
create or replace function public.touch_support_ticket()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.support_tickets
  set last_message_at = new.created_at,
      status = case
        when new.is_staff then 'waiting_on_customer'
        when status in ('waiting_on_customer', 'resolved') then 'open'
        else status
      end
  where id = new.ticket_id;
  return new;
end;
$$;

create trigger support_messages_touch_ticket
  after insert on public.support_messages
  for each row execute function public.touch_support_ticket();

create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  message     text not null default '' check (char_length(message) <= 2000),
  type        text not null default 'system' check (type in ('order', 'review', 'creator', 'payout', 'support', 'refund', 'system')),
  -- Relative in-app links only (no protocol-relative or absolute URLs: no open redirects).
  link        text check (link is null or link = '/' or link ~ '^/[^/\\]'),
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index notifications_user_created_idx on public.notifications (user_id, created_at desc);
create index notifications_user_unread_idx on public.notifications (user_id) where read_at is null;

do $$
declare
  t text;
begin
  foreach t in array array['reviews', 'reports', 'support_tickets'] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;

revoke all on function public.guard_review_write() from public, anon, authenticated;
revoke all on function public.touch_support_ticket() from public, anon, authenticated;
