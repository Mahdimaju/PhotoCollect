-- PhotoCollect: Skema PostgreSQL, RLS, dan Storage Bucket Supabase
-- Jalankan seluruh skrip ini satu kali di Supabase Dashboard > SQL Editor.

create extension if not exists pgcrypto;

-- 1. Tabel Ruang Pameran (Exhibition Wings / Sections)
create table if not exists public.exhibition_wings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  title text not null check (char_length(trim(title)) between 1 and 80),
  subtitle text default '',
  curatorial_note text default '',
  layout_style text not null default 'editorial' check (layout_style in ('editorial', 'corridor', 'archival')),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabel Karya Foto (Artworks)
create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  wing_id uuid not null references public.exhibition_wings(id) on delete cascade,
  catalog_code text not null,
  title text not null check (char_length(trim(title)) between 1 and 120),
  caption text default '',
  location text default '',
  captured_at date,
  storage_path text not null,
  image_url text not null,
  original_filename text default '',
  mime_type text default 'image/jpeg',
  file_size_bytes bigint default 0,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  exif_camera text,
  exif_lens text,
  exif_focal_length text,
  exif_aperture text,
  exif_shutter text,
  exif_iso integer,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_wings_order on public.exhibition_wings (display_order, created_at);
create index if not exists idx_artworks_wing_order on public.artworks (wing_id, display_order, created_at);
create index if not exists idx_artworks_featured on public.artworks (is_featured) where is_featured = true;

-- Trigger updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_wings_updated_at on public.exhibition_wings;
create trigger trg_wings_updated_at
  before update on public.exhibition_wings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_artworks_updated_at on public.artworks;
create trigger trg_artworks_updated_at
  before update on public.artworks
  for each row execute function public.set_updated_at();

-- 3. Row Level Security (RLS)
alter table public.exhibition_wings enable row level security;
alter table public.artworks enable row level security;

drop policy if exists "Publik melihat ruang publik" on public.exhibition_wings;
create policy "Publik melihat ruang publik"
  on public.exhibition_wings for select
  using (visibility = 'public' or auth.uid() = owner_id);

drop policy if exists "Pemilik mengelola ruang sendiri" on public.exhibition_wings;
create policy "Pemilik mengelola ruang sendiri"
  on public.exhibition_wings for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Publik melihat karya di ruang publik" on public.artworks;
create policy "Publik melihat karya di ruang publik"
  on public.artworks for select
  using (
    auth.uid() = owner_id
    or exists (
      select 1 from public.exhibition_wings w
      where w.id = artworks.wing_id and w.visibility = 'public'
    )
  );

drop policy if exists "Pemilik mengelola karya sendiri" on public.artworks;
create policy "Pemilik mengelola karya sendiri"
  on public.artworks for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- 4. Bucket Storage untuk file foto asli
-- Bucket dibuat privat agar foto ruang privat hanya dapat diakses via Signed URL dari server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'museum-photos',
  'museum-photos',
  false,
  15728640,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

drop policy if exists "Pemilik unggah ke foldernya" on storage.objects;
create policy "Pemilik unggah ke foldernya"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'museum-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Pemilik baca berkas sendiri" on storage.objects;
create policy "Pemilik baca berkas sendiri"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'museum-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Publik baca berkas ruang publik" on storage.objects;
create policy "Publik baca berkas ruang publik"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'museum-photos'
    and exists (
      select 1
      from public.artworks a
      join public.exhibition_wings w on w.id = a.wing_id
      where a.storage_path = storage.objects.name
        and w.visibility = 'public'
    )
  );

drop policy if exists "Pemilik hapus berkas sendiri" on storage.objects;
create policy "Pemilik hapus berkas sendiri"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'museum-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
