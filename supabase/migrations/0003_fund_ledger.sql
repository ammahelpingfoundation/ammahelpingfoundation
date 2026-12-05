-- Public fund ledger: every published row is visible on /accountability.
-- Admins add, edit, publish and delete entries; members and visitors only read
-- published rows. Donor contact details never belong in this table.

do $$ begin
  create type public.fund_entry_kind as enum ('received', 'spent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.fund_cause as enum (
    'medical',
    'special_needs',
    'orphanage',
    'food',
    'education',
    'shelter',
    'operations',
    'other'
  );
exception when duplicate_object then null; end $$;

create table if not exists public.fund_transactions (
  id uuid primary key default gen_random_uuid(),
  entry_date date not null,
  kind public.fund_entry_kind not null,
  cause public.fund_cause not null default 'other',
  amount numeric(12, 2) not null check (amount > 0),
  title text not null,
  description text,
  -- Public label only: "Anonymous donor", a consented name, or a company.
  donor_label text,
  receipt_url text,
  receipt_public_id text,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.fund_transactions enable row level security;

create index if not exists fund_transactions_public_idx
  on public.fund_transactions (is_published, entry_date desc);
create index if not exists fund_transactions_cause_idx
  on public.fund_transactions (cause, entry_date desc);

drop trigger if exists fund_transactions_set_updated_at on public.fund_transactions;
create trigger fund_transactions_set_updated_at
  before update on public.fund_transactions
  for each row execute function public.set_updated_at();

drop policy if exists "fund_transactions_select_published" on public.fund_transactions;
create policy "fund_transactions_select_published" on public.fund_transactions
  for select using (is_published = true);

drop policy if exists "fund_transactions_admin_all" on public.fund_transactions;
create policy "fund_transactions_admin_all" on public.fund_transactions
  for all using (public.is_admin()) with check (public.is_admin());
