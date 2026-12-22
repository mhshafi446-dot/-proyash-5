-- PROYAHH-5 public study library storage
-- Run this complete file in Supabase Dashboard -> SQL Editor -> New query.
-- Study-note files are intentionally public so visitors can open published PDFs.
-- Do not use this bucket for private or confidential documents.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'study-notes',
  'study-notes',
  true,
  15728640,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create table if not exists public.study_notes (
  id uuid primary key default gen_random_uuid(),
  title varchar(90) not null,
  course_code varchar(7) not null,
  storage_path text not null unique,
  file_name varchar(255) not null,
  mime_type varchar(100) not null,
  file_size bigint not null,
  created_at timestamptz not null default now(),
  constraint study_notes_title_length
    check (char_length(btrim(title)) between 1 and 90),
  constraint study_notes_course_code
    check (course_code in (
      'BSW 101', 'BSW 102', 'BSW 103', 'BSW 104',
      'BSW 105', 'BSW 106', 'BSW 107', 'BSW 108'
    )),
  constraint study_notes_storage_path_format
    check (storage_path like 'community/%'),
  constraint study_notes_mime_type
    check (mime_type in (
      'application/pdf', 'image/jpeg', 'image/png',
      'image/webp', 'image/gif', 'image/avif'
    )),
  constraint study_notes_file_size
    check (file_size between 1 and 15728640)
);

alter table public.study_notes enable row level security;

revoke all on table public.study_notes from anon, authenticated;
grant select, insert on table public.study_notes to anon;

drop policy if exists "Public can read study note records" on public.study_notes;
create policy "Public can read study note records"
on public.study_notes
for select
to anon
using (true);

drop policy if exists "Public can submit study note records" on public.study_notes;
create policy "Public can submit study note records"
on public.study_notes
for insert
to anon
with check (
  char_length(btrim(title)) between 1 and 90
  and course_code in (
    'BSW 101', 'BSW 102', 'BSW 103', 'BSW 104',
    'BSW 105', 'BSW 106', 'BSW 107', 'BSW 108'
  )
  and storage_path like 'community/%'
  and mime_type in (
    'application/pdf', 'image/jpeg', 'image/png',
    'image/webp', 'image/gif', 'image/avif'
  )
  and file_size between 1 and 15728640
);

drop policy if exists "Public can read study note files" on storage.objects;
create policy "Public can read study note files"
on storage.objects
for select
to anon
using (
  bucket_id = 'study-notes'
  and (storage.foldername(name))[1] = 'community'
);

drop policy if exists "Public can upload study note files" on storage.objects;
create policy "Public can upload study note files"
on storage.objects
for insert
to anon
with check (
  bucket_id = 'study-notes'
  and (storage.foldername(name))[1] = 'community'
);
