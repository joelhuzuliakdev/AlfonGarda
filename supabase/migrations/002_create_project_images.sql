-- ════════════════════════════════════════════════════════════════════════
-- 002 · Imágenes de proyectos (fotografías, renders y planos)
-- ════════════════════════════════════════════════════════════════════════

do $$
begin
  if not exists (select 1 from pg_type where typname = 'image_kind') then
    create type public.image_kind as enum ('photo', 'render', 'plan');
  end if;
end$$;

create table if not exists public.project_images (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references public.projects (id) on delete cascade,
  image_url     text not null,
  storage_path  text not null unique,
  alt_text      text check (char_length(alt_text) <= 200),
  kind          public.image_kind not null default 'photo',
  width         integer check (width > 0),
  height        integer check (height > 0),
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

create index if not exists project_images_project_order_idx
  on public.project_images (project_id, display_order);

-- Si se elimina la imagen usada como portada, se limpia la portada del proyecto.
create or replace function public.clear_cover_on_image_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.projects
     set cover_image = null, cover_alt = null, cover_width = null, cover_height = null
   where id = old.project_id and cover_image = old.image_url;
  return old;
end;
$$;

drop trigger if exists project_images_clear_cover on public.project_images;
create trigger project_images_clear_cover
  after delete on public.project_images
  for each row execute function public.clear_cover_on_image_delete();
