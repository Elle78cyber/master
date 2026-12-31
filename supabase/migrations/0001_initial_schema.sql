begin;
-- The 2027 Project: initial private schema.
-- Run in Supabase SQL Editor after creating your project.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  primary_currency text not null default 'TTD' check (primary_currency in ('TTD','CAD','USD','GBP')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.life_areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null,
  name text not null,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, slug)
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  life_area_id uuid references public.life_areas(id) on delete set null,
  title text not null,
  description text,
  metric_type text not null default 'completion',
  target_value numeric,
  current_value numeric not null default 0,
  unit text,
  start_date date,
  due_date date,
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed','paused','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  life_area_id uuid references public.life_areas(id) on delete set null,
  title text not null,
  description text,
  budget numeric,
  currency text not null default 'TTD',
  start_date date,
  due_date date,
  status text not null default 'not_started' check (status in ('not_started','in_progress','completed','on_hold','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid references public.goals(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  title text not null,
  due_at timestamptz,
  completed_at timestamptz,
  status text not null default 'open' check (status in ('open','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.financial_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  transaction_date date not null,
  transaction_type text not null check (transaction_type in ('income','expense','transfer','debt_payment','savings_contribution')),
  category text,
  description text,
  original_amount numeric(14,2) not null check (original_amount >= 0),
  original_currency text not null default 'TTD',
  exchange_rate_to_ttd numeric(18,8) not null default 1,
  amount_ttd numeric(14,2) not null,
  is_internal_transfer boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  entry_type text not null default 'reflection',
  title text,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_name text not null,
  log_date date not null default current_date,
  completed boolean not null default false,
  notes text,
  unique(user_id, habit_name, log_date)
);

create table if not exists public.care_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  category text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.reading_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text,
  category text not null check (category in ('wealth','faith','it','other')),
  status text not null default 'planned' check (status in ('planned','reading','completed','paused')),
  started_on date,
  completed_on date,
  notes text,
  created_at timestamptz not null default now()
);

-- Enable row-level security and restrict each row to its owner.
do $$ declare t text; begin
  foreach t in array array['life_areas','goals','projects','tasks','financial_transactions','journal_entries','habit_logs','care_logs','reading_items'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', 'Users manage own ' || t, t);
    execute format('create policy %I on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)', 'Users manage own ' || t, t);
  end loop;
end $$;

-- Profiles use the authenticated user's ID as the row owner.
alter table public.profiles enable row level security;
drop policy if exists "Users manage own profile" on public.profiles;
create policy "Users manage own profile" on public.profiles for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Seed the six areas and initial goals for each new account from the app onboarding flow.

commit;
