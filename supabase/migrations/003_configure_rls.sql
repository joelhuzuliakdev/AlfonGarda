-- ════════════════════════════════════════════════════════════════════════
-- 003 · Administradores, políticas RLS y Storage
-- ════════════════════════════════════════════════════════════════════════

-- ─── Administradores ─────────────────────────────────────────────────────
-- Solo los usuarios listados aquí pueden escribir contenido.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

drop policy if exists "admins_select_self" on public.admins;
create policy "admins_select_self" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));
-- Sin políticas de insert/update/delete: los administradores se dan de alta
-- desde el SQL Editor de Supabase (ver README).

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ─── Categorías ──────────────────────────────────────────────────────────
alter table public.categories enable row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ─── Proyectos ───────────────────────────────────────────────────────────
alter table public.projects enable row level security;

drop policy if exists "projects_read" on public.projects;
create policy "projects_read" on public.projects
  for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists "projects_admin_insert" on public.projects;
create policy "projects_admin_insert" on public.projects
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "projects_admin_update" on public.projects;
create policy "projects_admin_update" on public.projects
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "projects_admin_delete" on public.projects;
create policy "projects_admin_delete" on public.projects
  for delete to authenticated using ((select public.is_admin()));

-- ─── Imágenes ────────────────────────────────────────────────────────────
alter table public.project_images enable row level security;

drop policy if exists "project_images_read" on public.project_images;
create policy "project_images_read" on public.project_images
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published'
    )
    or (select public.is_admin())
  );

drop policy if exists "project_images_admin_insert" on public.project_images;
create policy "project_images_admin_insert" on public.project_images
  for insert to authenticated with check ((select public.is_admin()));

drop policy if exists "project_images_admin_update" on public.project_images;
create policy "project_images_admin_update" on public.project_images
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "project_images_admin_delete" on public.project_images;
create policy "project_images_admin_delete" on public.project_images
  for delete to authenticated using ((select public.is_admin()));

-- ─── Storage: bucket público de lectura, escritura solo administradores ──
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-images',
  'project-images',
  true,
  10485760, -- 10 MB
  array['image/webp', 'image/avif', 'image/jpeg', 'image/png']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "project_images_storage_admin_select" on storage.objects;
create policy "project_images_storage_admin_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'project-images' and (select public.is_admin()));

drop policy if exists "project_images_storage_admin_insert" on storage.objects;
create policy "project_images_storage_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'project-images' and (select public.is_admin()));

drop policy if exists "project_images_storage_admin_update" on storage.objects;
create policy "project_images_storage_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'project-images' and (select public.is_admin()));

drop policy if exists "project_images_storage_admin_delete" on storage.objects;
create policy "project_images_storage_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'project-images' and (select public.is_admin()));
