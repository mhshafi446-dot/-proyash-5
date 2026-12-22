-- PROYASH-5 administrator-published photos, videos and notices
-- Run this entire file once in Supabase Dashboard -> SQL Editor -> New query.
--
-- Photos are public to view. Publishing and deleting content happens only through
-- the Cloudflare Worker, which holds the Supabase secret key outside the browser.
-- Videos are stored as YouTube links; large video files are not uploaded here.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'admin-media',
  'admin-media',
  true,
  6291456,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.admin_content (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('photo', 'video', 'notice')),
  title varchar(120) not null,
  description text not null default '',
  storage_path text unique,
  video_url text,
  created_at timestamptz not null default now(),
  constraint admin_content_title_length
    check (char_length(btrim(title)) between 1 and 120),
  constraint admin_content_description_length
    check (char_length(description) <= 5000),
  constraint admin_content_storage_path_format
    check (storage_path is null or storage_path like 'official/%'),
  constraint admin_content_kind_fields
    check (
      (kind = 'photo' and storage_path is not null and video_url is null)
      or (kind = 'video' and storage_path is null and video_url is not null)
      or (kind = 'notice' and storage_path is null and video_url is null)
    )
);

alter table public.admin_content enable row level security;

revoke all on table public.admin_content from anon, authenticated;
grant select on table public.admin_content to anon;
grant all on table public.admin_content to service_role;

drop policy if exists "Everyone can read administrator content" on public.admin_content;
create policy "Everyone can read administrator content"
on public.admin_content
for select
to anon
using (true);

drop policy if exists "Public can read administrator photos" on storage.objects;
create policy "Public can read administrator photos"
on storage.objects
for select
to anon
using (bucket_id = 'admin-media');

-- There is intentionally no INSERT, UPDATE or DELETE policy for anon/authenticated.
-- Cloudflare Worker writes with a Supabase secret key kept in a Worker secret.