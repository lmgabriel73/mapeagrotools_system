create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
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
