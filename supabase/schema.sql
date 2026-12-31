create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  crs text not null default 'SIRGAS 2000',
  utm_zone text not null default '22S',
  cadastro jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vertices (
  id text not null,
  project_id uuid not null references public.projects(id) on delete cascade,
  code text not null,
  x double precision not null,
  y double precision not null,
  z double precision not null,
  method text,
  confrontante text,
  primary key (project_id, id)
);

create table if not exists public.polygons (
  id text not null,
  project_id uuid not null references public.projects(id) on delete cascade,
  name text not null,
  vertex_ids jsonb not null,
  closed boolean not null default true,
  primary key (project_id, id)
);

create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

alter table public.projects enable row level security;
alter table public.vertices enable row level security;
alter table public.polygons enable row level security;
alter table public.access_requests enable row level security;

revoke all on table public.projects from anon;
revoke all on table public.vertices from anon;
revoke all on table public.polygons from anon;
revoke all on table public.access_requests from anon;

grant select, insert, update, delete on table public.projects to authenticated;
grant select, insert, update, delete on table public.vertices to authenticated;
grant select, insert, update, delete on table public.polygons to authenticated;
grant insert on table public.access_requests to anon;
grant select, insert, update, delete on table public.access_requests to authenticated;

drop policy if exists "uso_pessoal_projects" on public.projects;
drop policy if exists "auth_projects_owner" on public.projects;
create policy "auth_projects_owner" on public.projects
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "uso_pessoal_vertices" on public.vertices;
drop policy if exists "auth_vertices_owner" on public.vertices;
create policy "auth_vertices_owner" on public.vertices
  for all to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = vertices.project_id
        and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = vertices.project_id
        and p.user_id = auth.uid()
    )
  );

drop policy if exists "uso_pessoal_polygons" on public.polygons;
drop policy if exists "auth_polygons_owner" on public.polygons;
create policy "auth_polygons_owner" on public.polygons
  for all to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = polygons.project_id
        and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = polygons.project_id
        and p.user_id = auth.uid()
    )
  );

drop policy if exists "public_request_access" on public.access_requests;
create policy "public_request_access" on public.access_requests
  for insert to anon, authenticated
  with check (approved = false);

drop policy if exists "admin_manage_access_requests" on public.access_requests;
create policy "admin_manage_access_requests" on public.access_requests
  for all to authenticated
  using (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('seu@email.com'))
  with check (lower(coalesce(auth.jwt() ->> 'email', '')) = lower('seu@email.com'));

create or replace function public.is_email_approved(target_email text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.access_requests
    where lower(email) = lower(trim(target_email))
      and approved = true
  );
$$;

revoke all on function public.is_email_approved(text) from public;
grant execute on function public.is_email_approved(text) to anon, authenticated;

create or replace function public.mark_access_approved_at()
returns trigger
language plpgsql
as $$
begin
  if new.approved = true and old.approved = false then
    new.approved_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_access_approved_at on public.access_requests;
create trigger trg_access_approved_at
  before update on public.access_requests
  for each row execute function public.mark_access_approved_at();