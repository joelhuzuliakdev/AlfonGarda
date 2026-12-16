-- ════════════════════════════════════════════════════════════════════════
-- 001 · Categorías y proyectos
-- ════════════════════════════════════════════════════════════════════════

-- Función genérica para mantener updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── Categorías (administrables desde el panel) ──────────────────────────
create table if not exists public.categories (
  slug          text primary key
                check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name          text not null check (char_length(name) between 2 and 60),
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

-- ─── Estado de publicación ───────────────────────────────────────────────
do $$
begin
  if not exists (select 1 from pg_type where typname = 'project_status') then
    create type public.project_status as enum ('draft', 'published');
  end if;
end$$;

-- ─── Proyectos ───────────────────────────────────────────────────────────
create table if not exists public.projects (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(title) between 2 and 140),
  slug             text not null unique
                   check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  summary          text check (char_length(summary) <= 320),      -- descripción breve (tarjetas)
  description      text check (char_length(description) <= 8000), -- descripción conceptual
  process          text check (char_length(process) <= 8000),     -- descripción del proceso
  features         text[] not null default '{}',                  -- características principales
  category         text references public.categories (slug)
                   on update cascade on delete set null,
  location         text check (char_length(location) <= 120),
  year             smallint check (year between 1950 and 2100),
  area             numeric(10, 2) check (area > 0),               -- superficie en m²
  cover_image      text,
  cover_alt        text check (char_length(cover_alt) <= 200),
  cover_width      integer check (cover_width > 0),
  cover_height     integer check (cover_height > 0),
  status           public.project_status not null default 'draft',
  featured         boolean not null default false,                -- destacado en portada
  meta_title       text check (char_length(meta_title) <= 70),
  meta_description text check (char_length(meta_description) <= 170),
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists projects_status_published_idx
  on public.projects (status, published_at desc);
create index if not exists projects_category_idx on public.projects (category);

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- Fecha de primera publicación automática
create or replace function public.set_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists projects_set_published_at on public.projects;
create trigger projects_set_published_at
  before insert or update of status on public.projects
  for each row execute function public.set_published_at();

-- Categorías iniciales (editables desde el panel)
insert into public.categories (slug, name, display_order) values
  ('residencial',  'Arquitectura residencial', 1),
  ('comercial',    'Arquitectura comercial',   2),
  ('interiores',   'Diseño de interiores',     3),
  ('remodelaciones','Remodelaciones',          4),
  ('ampliaciones', 'Ampliaciones',             5),
  ('otros',        'Otros proyectos',          6)
on conflict (slug) do nothing;
