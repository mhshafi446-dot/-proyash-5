-- PROYASH-5 community photo storage
-- Run this entire file in Supabase Dashboard -> SQL Editor -> New query.
-- Community uploads are intentionally public. Anyone can upload a photo and
-- anyone with a photo's public URL can view it. Do not use this bucket for private images.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'community-photos',
  'community-photos',
  true,
  12582912,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.community_photos (
  id uuid primary key default gen_random_uuid(),
  caption varchar(100) not null,
  storage_path text not null unique,
  created_at timestamptz not null default now(),
  constraint community_photos_caption_length
    check (char_length(btrim(caption)) between 1 and 100),
  constraint community_photos_storage_path_format
    check (storage_path like 'community/%')
);

alter table public.community_photos enable row level security;

revoke all on table public.community_photos from anon, authenticated;
grant select, insert on table public.community_photos to anon;

drop policy if exists "Public can read community photo records" on public.community_photos;
create policy "Public can read community photo records"
on public.community_photos
for select
to anon
using (true);

drop policy if exists "Public can submit community photo records" on public.community_photos;
create policy "Public can submit community photo records"
on public.community_photos
for insert
to anon
with check (
  char_length(btrim(caption)) between 1 and 100
  and storage_path like 'community/%'
);

drop policy if exists "Public can upload community photos" on storage.objects;
create policy "Public can upload community photos"
on storage.objects
for insert
to anon
with check (
  bucket_id = 'community-photos'
  and (storage.foldername(name))[1] = 'community'
);
