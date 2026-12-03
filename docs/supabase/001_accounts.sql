-- NurseDose GH: accounts, professional verification and results.
-- STATUS: APPLIED to the NurseDose Supabase project (London) as migration "nursedose_accounts_v1".
-- Security-tested after applying (see docs/supabase/README.md). Keep this file in step with the database.
-- No patient data is stored anywhere in this schema.
--
-- Safety rules built in:
--   * Row Level Security is ON for every table. A signed-in person only ever sees their own rows.
--   * People can NOT change their own plan or verified status. Only the dashboard / service role can.
--   * Self-declared mode ("professional") is allowed. Verified professional is a separate flag.

-- ---------------------------------------------------------------------------
-- 1. Profiles (one row per account, created automatically at sign-up)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 60),
  mode text not null default 'student' check (mode in ('student', 'professional', 'pharmacy')),
  plan text not null default 'free' check (plan in ('free', 'premium')),
  premium_until timestamptz,
  verified_professional boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Column-level rights: a person may change only display_name and mode.
revoke all on table public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, mode) on public.profiles to authenticated;

create function public.touch_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Create the profile automatically when someone signs up.
create function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 60));
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. Professional verification requests (reviewed by hand in the dashboard)
-- ---------------------------------------------------------------------------
create table public.professional_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  council text not null check (council in ('nursing_midwifery', 'medical_dental', 'pharmacy')),
  full_name text not null check (char_length(full_name) between 2 and 120),
  registration_number text not null check (char_length(registration_number) between 3 and 40),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewer_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index professional_verifications_user_idx on public.professional_verifications (user_id);

-- One open request per person at a time.
create unique index professional_verifications_one_pending
  on public.professional_verifications (user_id) where status = 'pending';

alter table public.professional_verifications enable row level security;

create policy "verifications: read own"
  on public.professional_verifications for select to authenticated
  using (user_id = (select auth.uid()));

create policy "verifications: submit own"
  on public.professional_verifications for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending');

-- A person can submit and read their own request. They cannot edit, delete, or set status.
revoke all on table public.professional_verifications from anon, authenticated;
grant select on public.professional_verifications to authenticated;
grant insert (user_id, council, full_name, registration_number) on public.professional_verifications to authenticated;

-- Keep profiles.verified_professional in step with the reviewed requests.
create function public.sync_verified_flag() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles p
  set verified_professional = exists (
    select 1 from public.professional_verifications v
    where v.user_id = new.user_id and v.status = 'approved'
  )
  where p.id = new.user_id;
  return new;
end;
$$;

revoke execute on function public.sync_verified_flag() from public, anon, authenticated;

create trigger verification_sync_flag
  after insert or update of status on public.professional_verifications
  for each row execute function public.sync_verified_flag();

-- ---------------------------------------------------------------------------
-- 3. Results (exam and practice scores, for progress tracking)
-- ---------------------------------------------------------------------------
create table public.results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('exam', 'practice')),
  category text not null check (category in ('all', 'tablets', 'syrups', 'injections', 'weight', 'mgml', 'iv')),
  total int not null check (total between 1 and 100),
  correct int not null check (correct >= 0),
  used_seconds int check (used_seconds between 0 and 86400),
  allowed_seconds int check (allowed_seconds between 0 and 86400),
  mistakes jsonb not null default '{}'::jsonb check (pg_column_size(mistakes) <= 2048),
  created_at timestamptz not null default now(),
  check (correct <= total)
);

create index results_user_created_idx on public.results (user_id, created_at desc);

alter table public.results enable row level security;

create policy "results: read own"
  on public.results for select to authenticated
  using (user_id = (select auth.uid()));

create policy "results: add own"
  on public.results for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "results: delete own"
  on public.results for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on table public.results from anon, authenticated;
grant select, insert, delete on public.results to authenticated;

-- ---------------------------------------------------------------------------
-- Not included on purpose (later stages): payments, rate limiting on inserts,
-- admin screens for approving verifications. For now approve in the Supabase dashboard
-- by changing status to 'approved' on a pending row.
-- ---------------------------------------------------------------------------
