-- =============================================================================
-- 20261223000010_storage.sql
-- Storage buckets and storage.objects policies.
--
-- Path convention: objects owned by a user live under "<auth.uid()>/...".
--   public-previews         public read; admin write (previews are copied here on publish)
--   public-avatars          public read; users write only under their own folder
--   private-resource-files  NO client access except admins; downloads use
--                           server-generated signed URLs (service role)
--   creator-submissions     creators read/write own folder; admins read/delete all
--   temporary-uploads       owner-only; purged by a scheduled job (see DATABASE_SCHEMA.md)
--
-- SVG is not allowed in public buckets (it can carry script).
-- Note: the project-wide upload limit (Storage settings) caps file_size_limit.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-previews', 'public-previews', true, 10485760,
   array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm']),
  ('public-avatars', 'public-avatars', true, 2097152,
   array['image/png', 'image/jpeg', 'image/webp', 'image/avif']),
  ('private-resource-files', 'private-resource-files', false, 262144000,
   array['application/zip', 'application/x-zip-compressed', 'application/json', 'text/plain', 'text/markdown',
         'text/css', 'text/html', 'text/javascript', 'application/javascript', 'application/pdf',
         'image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'font/woff', 'font/woff2', 'font/ttf',
         'font/otf', 'application/octet-stream']),
  ('creator-submissions', 'creator-submissions', false, 262144000,
   array['application/zip', 'application/x-zip-compressed', 'application/json', 'text/plain', 'text/markdown',
         'text/css', 'text/html', 'text/javascript', 'application/javascript', 'application/pdf',
         'image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml',
         'video/mp4', 'video/webm', 'font/woff', 'font/woff2', 'font/ttf', 'font/otf', 'application/octet-stream']),
  ('temporary-uploads', 'temporary-uploads', false, 52428800,
   array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'application/zip', 'application/pdf', 'text/plain'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Re-runnable: drop our policies before (re)creating them.
drop policy if exists dl_public_previews_read on storage.objects;
drop policy if exists dl_public_previews_admin_write on storage.objects;
drop policy if exists dl_avatars_read on storage.objects;
drop policy if exists dl_avatars_insert_own on storage.objects;
drop policy if exists dl_avatars_update_own on storage.objects;
drop policy if exists dl_avatars_delete_own on storage.objects;
drop policy if exists dl_private_files_admin_all on storage.objects;
drop policy if exists dl_submissions_creator_select on storage.objects;
drop policy if exists dl_submissions_creator_insert on storage.objects;
drop policy if exists dl_submissions_creator_update on storage.objects;
drop policy if exists dl_submissions_creator_delete on storage.objects;
drop policy if exists dl_submissions_admin_select on storage.objects;
drop policy if exists dl_submissions_admin_delete on storage.objects;
drop policy if exists dl_temp_owner_all on storage.objects;

-- public-previews ---------------------------------------------------------------
create policy dl_public_previews_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-previews');

create policy dl_public_previews_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'public-previews' and (select public.is_admin()))
  with check (bucket_id = 'public-previews' and (select public.is_admin()));

-- public-avatars -------------------------------------------------------------------
create policy dl_avatars_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'public-avatars');

create policy dl_avatars_insert_own on storage.objects
  for insert to authenticated
  with check (bucket_id = 'public-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy dl_avatars_update_own on storage.objects
  for update to authenticated
  using (bucket_id = 'public-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'public-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy dl_avatars_delete_own on storage.objects
  for delete to authenticated
  using (bucket_id = 'public-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- private-resource-files: admins only (server uses the service role for signed URLs).
create policy dl_private_files_admin_all on storage.objects
  for all to authenticated
  using (bucket_id = 'private-resource-files' and (select public.is_admin()))
  with check (bucket_id = 'private-resource-files' and (select public.is_admin()));

-- creator-submissions ------------------------------------------------------------
create policy dl_submissions_creator_select on storage.objects
  for select to authenticated
  using (bucket_id = 'creator-submissions'
         and (storage.foldername(name))[1] = (select auth.uid())::text
         and (select public.is_creator()));

create policy dl_submissions_creator_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'creator-submissions'
              and (storage.foldername(name))[1] = (select auth.uid())::text
              and (select public.is_creator()));

create policy dl_submissions_creator_update on storage.objects
  for update to authenticated
  using (bucket_id = 'creator-submissions'
         and (storage.foldername(name))[1] = (select auth.uid())::text
         and (select public.is_creator()))
  with check (bucket_id = 'creator-submissions'
              and (storage.foldername(name))[1] = (select auth.uid())::text
              and (select public.is_creator()));

create policy dl_submissions_creator_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'creator-submissions'
         and (storage.foldername(name))[1] = (select auth.uid())::text
         and (select public.is_creator()));

create policy dl_submissions_admin_select on storage.objects
  for select to authenticated
  using (bucket_id = 'creator-submissions' and (select public.is_admin()));

create policy dl_submissions_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'creator-submissions' and (select public.is_admin()));

-- temporary-uploads: owner-only -----------------------------------------------------
create policy dl_temp_owner_all on storage.objects
  for all to authenticated
  using (bucket_id = 'temporary-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'temporary-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text);
