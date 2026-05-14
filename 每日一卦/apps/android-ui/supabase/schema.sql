-- 易览 Phase 5 Supabase schema
-- Apply in Supabase SQL editor before running src/lib/verifySupabase.ts.
-- Anonymous sign-ins must be enabled in Supabase Auth. Anonymous users are
-- still scoped by auth.uid(), so one install cannot read or overwrite another.

create table if not exists public.app_storage (
  user_id uuid not null default auth.uid(),
  key text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.app_storage
  add column if not exists user_id uuid default auth.uid();

update public.app_storage
  set user_id = '00000000-0000-0000-0000-000000000000'
  where user_id is null;

alter table public.app_storage
  alter column user_id set not null;

do $$
begin
  if exists (
    select 1
    from pg_constraint
    where conrelid = 'public.app_storage'::regclass
      and conname = 'app_storage_pkey'
  ) then
    alter table public.app_storage drop constraint app_storage_pkey;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.app_storage'::regclass
      and conname = 'app_storage_pkey'
  ) then
    alter table public.app_storage
      add constraint app_storage_pkey primary key (user_id, key);
  end if;
end $$;

create index if not exists app_storage_user_updated_idx
  on public.app_storage (user_id, updated_at desc);

alter table public.app_storage enable row level security;

drop policy if exists "app_storage_select_anon" on public.app_storage;
drop policy if exists "app_storage_insert_anon" on public.app_storage;
drop policy if exists "app_storage_update_anon" on public.app_storage;
drop policy if exists "app_storage_delete_anon" on public.app_storage;
drop policy if exists "app_storage_select_owner" on public.app_storage;
drop policy if exists "app_storage_insert_owner" on public.app_storage;
drop policy if exists "app_storage_update_owner" on public.app_storage;
drop policy if exists "app_storage_delete_owner" on public.app_storage;

create policy "app_storage_select_owner"
  on public.app_storage
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "app_storage_insert_owner"
  on public.app_storage
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "app_storage_update_owner"
  on public.app_storage
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "app_storage_delete_owner"
  on public.app_storage
  for delete
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.set_app_storage_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_app_storage_updated_at on public.app_storage;
create trigger trg_app_storage_updated_at
  before update on public.app_storage
  for each row
  execute function public.set_app_storage_updated_at();

-- Phase 6: accounts + AI readings
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  context_type text not null check (context_type in ('daily', 'manual', 'history')),
  hexagram_index integer not null check (hexagram_index between 1 and 64),
  date_str text,
  moving_line integer,
  question text,
  request_hash text not null,
  model text not null,
  reading jsonb not null,
  created_at timestamptz not null default now(),
  unique (user_id, request_hash)
);

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default current_date,
  request_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, usage_date)
);

create index if not exists ai_readings_user_created_idx
  on public.ai_readings (user_id, created_at desc);

create index if not exists ai_usage_user_date_idx
  on public.ai_usage (user_id, usage_date desc);

alter table public.profiles enable row level security;
alter table public.ai_readings enable row level security;
alter table public.ai_usage enable row level security;

drop policy if exists "profiles_select_owner" on public.profiles;
drop policy if exists "profiles_insert_owner" on public.profiles;
drop policy if exists "profiles_update_owner" on public.profiles;
drop policy if exists "ai_readings_select_owner" on public.ai_readings;
drop policy if exists "ai_readings_insert_owner" on public.ai_readings;
drop policy if exists "ai_usage_select_owner" on public.ai_usage;
drop policy if exists "ai_usage_insert_owner" on public.ai_usage;
drop policy if exists "ai_usage_update_owner" on public.ai_usage;

create policy "profiles_select_owner"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "profiles_insert_owner"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "profiles_update_owner"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "ai_readings_select_owner"
  on public.ai_readings
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "ai_readings_insert_owner"
  on public.ai_readings
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "ai_usage_select_owner"
  on public.ai_usage
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "ai_usage_insert_owner"
  on public.ai_usage
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "ai_usage_update_owner"
  on public.ai_usage
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.set_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.set_ai_usage_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_profiles_updated_at();

drop trigger if exists trg_ai_usage_updated_at on public.ai_usage;
create trigger trg_ai_usage_updated_at
  before update on public.ai_usage
  for each row
  execute function public.set_ai_usage_updated_at();
