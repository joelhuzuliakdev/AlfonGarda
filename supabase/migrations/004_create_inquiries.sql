-- ════════════════════════════════════════════════════════════════════════
-- 004 · Consultas del formulario de contacto
-- ════════════════════════════════════════════════════════════════════════
-- Las consultas se insertan SOLO desde el servidor (endpoint /api/contact)
-- mediante la función submit_inquiry, ejecutable únicamente por service_role.

create table if not exists public.inquiries (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (char_length(name) between 2 and 120),
  email            text not null check (char_length(email) <= 160),
  phone            text check (char_length(phone) <= 40),
  project_type     text not null check (char_length(project_type) <= 40),
  project_location text check (char_length(project_location) <= 120),
  budget           text check (char_length(budget) <= 80),
  message          text not null check (char_length(message) between 10 and 4000),
  source_page      text check (char_length(source_page) <= 200),
  project_slug     text check (char_length(project_slug) <= 100),
  ip_hash          text,
  status           text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at       timestamptz not null default now()
);

create index if not exists inquiries_created_idx on public.inquiries (created_at desc);
create index if not exists inquiries_ip_idx on public.inquiries (ip_hash, created_at desc);

alter table public.inquiries enable row level security;

drop policy if exists "inquiries_admin_read" on public.inquiries;
create policy "inquiries_admin_read" on public.inquiries
  for select to authenticated using ((select public.is_admin()));

drop policy if exists "inquiries_admin_update" on public.inquiries;
create policy "inquiries_admin_update" on public.inquiries
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "inquiries_admin_delete" on public.inquiries;
create policy "inquiries_admin_delete" on public.inquiries
  for delete to authenticated using ((select public.is_admin()));

-- Inserción con límite de frecuencia por IP anonimizada (3 cada 10 minutos)
create or replace function public.submit_inquiry(
  p_name text,
  p_email text,
  p_phone text,
  p_project_type text,
  p_project_location text,
  p_budget text,
  p_message text,
  p_source_page text,
  p_project_slug text,
  p_ip_hash text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_recent integer;
begin
  if p_ip_hash is not null then
    select count(*) into v_recent
      from public.inquiries
     where ip_hash = p_ip_hash
       and created_at > now() - interval '10 minutes';
    if v_recent >= 3 then
      raise exception 'rate_limited' using errcode = 'P0001';
    end if;
  end if;

  insert into public.inquiries (
    name, email, phone, project_type, project_location, budget,
    message, source_page, project_slug, ip_hash
  ) values (
    p_name, p_email, nullif(p_phone, ''), p_project_type, nullif(p_project_location, ''),
    nullif(p_budget, ''), p_message, nullif(p_source_page, ''), nullif(p_project_slug, ''), p_ip_hash
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.submit_inquiry(text, text, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.submit_inquiry(text, text, text, text, text, text, text, text, text, text) to service_role;
