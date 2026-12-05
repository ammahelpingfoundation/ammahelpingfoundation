-- AHF core schema: profiles, volunteers, blood donors, blood requests, gallery, blog.
-- Run with: supabase db push   (or paste into the Supabase SQL editor)

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

do $$ begin
  create type public.user_role as enum ('user', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.blood_group as enum ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.request_status as enum ('pending', 'in_review', 'matched', 'fulfilled', 'rejected', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.urgency_level as enum ('normal', 'urgent', 'critical');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.post_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  role public.user_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Security definer avoids recursive RLS lookups on public.profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Only admins can change profile roles';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Volunteers
-- ---------------------------------------------------------------------------

create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  city text not null,
  area_of_interest text,
  availability text,
  message text,
  consent_at timestamptz not null,
  consent_version text not null,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.volunteers enable row level security;

create index if not exists volunteers_user_id_idx on public.volunteers (user_id);

drop trigger if exists volunteers_set_updated_at on public.volunteers;
create trigger volunteers_set_updated_at
  before update on public.volunteers
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Blood donors
-- ---------------------------------------------------------------------------

create table if not exists public.blood_donors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  blood_group public.blood_group not null,
  city text not null,
  pincode text,
  last_donation_date date,
  is_available boolean not null default true,
  admin_verified boolean not null default false,
  consent_at timestamptz not null,
  consent_version text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

alter table public.blood_donors enable row level security;

create index if not exists blood_donors_match_idx
  on public.blood_donors (blood_group, city, is_available);
create index if not exists blood_donors_user_id_idx on public.blood_donors (user_id);

drop trigger if exists blood_donors_set_updated_at on public.blood_donors;
create trigger blood_donors_set_updated_at
  before update on public.blood_donors
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Blood requests (tickets)
-- ---------------------------------------------------------------------------

create table if not exists public.blood_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  patient_name text not null,
  patient_age integer check (patient_age between 0 and 120),
  blood_group public.blood_group not null,
  units_needed integer not null default 1 check (units_needed between 1 and 20),
  hospital_name text not null,
  city text not null,
  contact_phone text not null,
  needed_by date,
  urgency public.urgency_level not null default 'normal',
  notes text,
  status public.request_status not null default 'pending',
  admin_notes text,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.blood_requests enable row level security;

create index if not exists blood_requests_requester_idx
  on public.blood_requests (requester_id, created_at desc);
create index if not exists blood_requests_status_idx
  on public.blood_requests (status, created_at desc);

create table if not exists public.blood_request_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.blood_requests(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  from_status public.request_status,
  to_status public.request_status not null,
  note text,
  created_at timestamptz not null default now()
);

alter table public.blood_request_events enable row level security;

create index if not exists blood_request_events_request_idx
  on public.blood_request_events (request_id, created_at);

drop trigger if exists blood_requests_set_updated_at on public.blood_requests;
create trigger blood_requests_set_updated_at
  before update on public.blood_requests
  for each row execute function public.set_updated_at();

-- Users may cancel a pending request, but only admins can change status/notes.
create or replace function public.protect_request_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.requester_id is distinct from old.requester_id then
      raise exception 'Request ownership cannot be changed';
    end if;

    if new.admin_notes is distinct from old.admin_notes then
      raise exception 'Admin notes cannot be changed by users';
    end if;

    if new.status is distinct from old.status
       and not (old.status = 'pending' and new.status = 'cancelled') then
      raise exception 'Users may only cancel a pending request';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_request_fields on public.blood_requests;
create trigger protect_request_fields
  before update on public.blood_requests
  for each row execute function public.protect_request_fields();

-- ---------------------------------------------------------------------------
-- Gallery (public-facing)
-- ---------------------------------------------------------------------------

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text,
  alt_text text not null,
  image_url text not null,
  public_id text not null,
  width integer,
  height integer,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.gallery_images enable row level security;

create index if not exists gallery_published_idx
  on public.gallery_images (is_published, sort_order, created_at desc);

drop trigger if exists gallery_set_updated_at on public.gallery_images;
create trigger gallery_set_updated_at
  before update on public.gallery_images
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Blog (Milestone 2, schema included now)
-- ---------------------------------------------------------------------------

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  content_html text,
  content_json jsonb,
  cover_image_url text,
  cover_public_id text,
  status public.post_status not null default 'draft',
  author_id uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.blog_posts enable row level security;

create index if not exists blog_status_published_idx
  on public.blog_posts (status, published_at desc);

drop trigger if exists blog_set_updated_at on public.blog_posts;
create trigger blog_set_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS policies
-- ---------------------------------------------------------------------------

-- profiles -------------------------------------------------------------------
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());

drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin" on public.profiles
  for select using (public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- volunteers -----------------------------------------------------------------
drop policy if exists "volunteers_select_own_or_admin" on public.volunteers;
create policy "volunteers_select_own_or_admin" on public.volunteers
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "volunteers_insert_own" on public.volunteers;
create policy "volunteers_insert_own" on public.volunteers
  for insert with check (user_id = auth.uid());

drop policy if exists "volunteers_update_own_or_admin" on public.volunteers;
create policy "volunteers_update_own_or_admin" on public.volunteers
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "volunteers_delete_own_or_admin" on public.volunteers;
create policy "volunteers_delete_own_or_admin" on public.volunteers
  for delete using (user_id = auth.uid() or public.is_admin());

-- blood donors --------------------------------------------------------------
drop policy if exists "donors_select_own_or_admin" on public.blood_donors;
create policy "donors_select_own_or_admin" on public.blood_donors
  for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "donors_insert_own" on public.blood_donors;
create policy "donors_insert_own" on public.blood_donors
  for insert with check (user_id = auth.uid());

drop policy if exists "donors_update_own_or_admin" on public.blood_donors;
create policy "donors_update_own_or_admin" on public.blood_donors
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "donors_delete_own_or_admin" on public.blood_donors;
create policy "donors_delete_own_or_admin" on public.blood_donors
  for delete using (user_id = auth.uid() or public.is_admin());

-- blood requests ------------------------------------------------------------
drop policy if exists "requests_select_own_or_admin" on public.blood_requests;
create policy "requests_select_own_or_admin" on public.blood_requests
  for select using (requester_id = auth.uid() or public.is_admin());

drop policy if exists "requests_insert_own" on public.blood_requests;
create policy "requests_insert_own" on public.blood_requests
  for insert with check (requester_id = auth.uid());

drop policy if exists "requests_update_own_or_admin" on public.blood_requests;
create policy "requests_update_own_or_admin" on public.blood_requests
  for update using (requester_id = auth.uid() or public.is_admin())
  with check (requester_id = auth.uid() or public.is_admin());

drop policy if exists "requests_delete_admin" on public.blood_requests;
create policy "requests_delete_admin" on public.blood_requests
  for delete using (public.is_admin());

-- request events ------------------------------------------------------------
drop policy if exists "request_events_select_own_or_admin" on public.blood_request_events;
create policy "request_events_select_own_or_admin" on public.blood_request_events
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.blood_requests r
      where r.id = request_id and r.requester_id = auth.uid()
    )
  );

drop policy if exists "request_events_insert_own_or_admin" on public.blood_request_events;
create policy "request_events_insert_own_or_admin" on public.blood_request_events
  for insert with check (
    public.is_admin()
    or exists (
      select 1 from public.blood_requests r
      where r.id = request_id and r.requester_id = auth.uid()
    )
  );

-- gallery -------------------------------------------------------------------
drop policy if exists "gallery_select_published" on public.gallery_images;
create policy "gallery_select_published" on public.gallery_images
  for select using (is_published = true);

drop policy if exists "gallery_admin_all" on public.gallery_images;
create policy "gallery_admin_all" on public.gallery_images
  for all using (public.is_admin()) with check (public.is_admin());

-- blog ----------------------------------------------------------------------
drop policy if exists "blog_select_published" on public.blog_posts;
create policy "blog_select_published" on public.blog_posts
  for select using (status = 'published');

drop policy if exists "blog_admin_all" on public.blog_posts;
create policy "blog_admin_all" on public.blog_posts
  for all using (public.is_admin()) with check (public.is_admin());
