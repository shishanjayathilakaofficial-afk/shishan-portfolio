-- Shishan Jayathilaka portfolio — Supabase schema
-- Run once in Supabase Dashboard → SQL Editor → New query → Run.
-- Safe to re-run: every statement is idempotent.

-- ─────────────────────────────────────────────
-- Helpers
-- ─────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─────────────────────────────────────────────
-- Profile (single row, id = 1)
-- ─────────────────────────────────────────────
create table if not exists public.profile (
  id               smallint primary key default 1 check (id = 1),
  monogram         text not null default '',
  name             text not null default '',
  role             text not null default '',
  bio              text not null default '',
  location         text not null default '',
  company          text not null default '',
  company_role     text not null default '',
  experience_years text not null default '',
  email            text not null default '',
  linkedin         text not null default '',
  github           text not null default '',
  cv_url           text not null default '',
  available        boolean not null default true,
  badge            text not null default '',
  photo_url        text not null default '',
  backdrop_url     text not null default '',
  about_text       text not null default '',
  contact_headline text not null default '',
  contact_text     text not null default '',
  updated_at       timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Site settings (sections visibility, homepage, nav links) as JSON
-- ─────────────────────────────────────────────
create table if not exists public.site_settings (
  key        text primary key,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Stats
-- ─────────────────────────────────────────────
create table if not exists public.stats (
  id         text primary key default gen_random_uuid()::text,
  value      text not null default '',
  label      text not null default '',
  icon       text not null default 'grid',
  enabled    boolean not null default true,
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Skills
-- ─────────────────────────────────────────────
create table if not exists public.skills (
  id          text primary key default gen_random_uuid()::text,
  name        text not null,
  icon        text not null default 'zap',
  logo_url    text not null default '',
  level       text not null default 'Skilled',
  summary     text not null default '',
  details     text not null default '',
  project_ids text[] not null default '{}',
  enabled     boolean not null default true,
  sort_order  integer not null default 1,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Projects (corporate + mini in one table)
-- ─────────────────────────────────────────────
create table if not exists public.projects (
  id          text primary key default gen_random_uuid()::text,
  kind        text not null default 'corporate' check (kind in ('corporate', 'mini')),
  title       text not null,
  category    text not null default '',
  description text not null default '',
  icon        text not null default '',
  image_url   text not null default '',
  link        text not null default '',
  featured    boolean not null default true,
  enabled     boolean not null default true,
  sort_order  integer not null default 1,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists projects_kind_order_idx on public.projects (kind, sort_order);

-- ─────────────────────────────────────────────
-- Experience
-- ─────────────────────────────────────────────
create table if not exists public.experience (
  id               text primary key default gen_random_uuid()::text,
  company          text not null default '',
  company_logo_url text not null default '',
  company_url      text not null default '',
  role             text not null default '',
  employment_type  text not null default '',
  location         text not null default '',
  work_mode        text not null default '',
  start_date       text not null default '',
  end_date         text not null default '',
  description      text not null default '',
  highlights       text[] not null default '{}',
  enabled          boolean not null default true,
  sort_order       integer not null default 1,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ─────────────────────────────────────────────
-- Mastered Industry Ready Technologies
-- ─────────────────────────────────────────────
create table if not exists public.tech_areas (
  id          text primary key default gen_random_uuid()::text,
  title       text not null,
  description text not null default '',
  icon        text not null default 'grid',
  image_url   text not null default '',
  logo_url    text not null default '',
  project_ids text[] not null default '{}',
  enabled     boolean not null default true,
  sort_order  integer not null default 1,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.tech_items (
  id          text primary key default gen_random_uuid()::text,
  area_id     text not null references public.tech_areas (id) on delete cascade,
  name        text not null,
  icon        text not null default 'check',
  logo_url    text not null default '',
  image_url   text not null default '',
  summary     text not null default '',
  project_ids text[] not null default '{}',
  enabled     boolean not null default true,
  sort_order  integer not null default 1,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Safe migrations for existing databases
alter table public.projects   add column if not exists icon             text   not null default '';
alter table public.skills     add column if not exists project_ids      text[] not null default '{}';
alter table public.tech_areas add column if not exists project_ids      text[] not null default '{}';
alter table public.tech_items add column if not exists project_ids      text[] not null default '{}';
alter table public.tech_items add column if not exists icon             text   not null default 'check';
alter table public.experience add column if not exists company_logo_url text   not null default '';
alter table public.experience add column if not exists company_url      text   not null default '';
alter table public.experience add column if not exists employment_type  text   not null default '';
alter table public.experience add column if not exists work_mode        text   not null default '';

create index if not exists tech_items_area_order_idx on public.tech_items (area_id, sort_order);

-- ─────────────────────────────────────────────
-- updated_at triggers
-- ─────────────────────────────────────────────
do $$
declare
  t text;
begin
  foreach t in array array[
    'profile', 'site_settings', 'stats', 'skills', 'projects', 'experience', 'tech_areas', 'tech_items'
  ]
  loop
    execute format('drop trigger if exists %I_set_updated_at on public.%I', t, t);
    execute format(
      'create trigger %I_set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end;
$$;

-- ─────────────────────────────────────────────
-- Table privileges (newer projects don't auto-grant tables made in SQL editor)
-- service_role = server secret key (full access). anon/authenticated = read only.
-- ─────────────────────────────────────────────
grant usage on schema public to anon, authenticated, service_role;

grant all privileges on
  public.profile, public.site_settings, public.stats, public.skills,
  public.projects, public.experience, public.tech_areas, public.tech_items
  to service_role;

grant select on
  public.profile, public.site_settings, public.stats, public.skills,
  public.projects, public.experience, public.tech_areas, public.tech_items
  to anon, authenticated;

-- ─────────────────────────────────────────────
-- Row Level Security
-- Public (publishable key) = read-only, enabled rows only.
-- All writes go through the Express API using SUPABASE_SECRET_KEY,
-- which bypasses RLS, so no insert/update/delete policies are needed.
-- ─────────────────────────────────────────────
alter table public.profile       enable row level security;
alter table public.site_settings enable row level security;
alter table public.stats         enable row level security;
alter table public.skills        enable row level security;
alter table public.projects      enable row level security;
alter table public.experience    enable row level security;
alter table public.tech_areas    enable row level security;
alter table public.tech_items    enable row level security;

drop policy if exists "Public read profile" on public.profile;
create policy "Public read profile" on public.profile
  for select to anon, authenticated using (true);

drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "Public read enabled stats" on public.stats;
create policy "Public read enabled stats" on public.stats
  for select to anon, authenticated using (enabled);

drop policy if exists "Public read enabled skills" on public.skills;
create policy "Public read enabled skills" on public.skills
  for select to anon, authenticated using (enabled);

drop policy if exists "Public read enabled projects" on public.projects;
create policy "Public read enabled projects" on public.projects
  for select to anon, authenticated using (enabled);

drop policy if exists "Public read enabled experience" on public.experience;
create policy "Public read enabled experience" on public.experience
  for select to anon, authenticated using (enabled);

drop policy if exists "Public read enabled tech areas" on public.tech_areas;
create policy "Public read enabled tech areas" on public.tech_areas
  for select to anon, authenticated using (enabled);

drop policy if exists "Public read enabled tech items" on public.tech_items;
create policy "Public read enabled tech items" on public.tech_items
  for select to anon, authenticated using (enabled);

-- ─────────────────────────────────────────────
-- Storage bucket for all images / files (public read)
-- ─────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800,
  array[
    'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif',
    'application/pdf',
    'video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read portfolio media" on storage.objects;
create policy "Public read portfolio media" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'portfolio-media');
