-- NurseDose GH - 002: back up saved items, mistakes and topic scores (build 0.21)
-- Applied to the project on 6 December 2026. Safe to read; do not run twice.

-- 1. Topic scores for mixed practice rounds and exams (used by Exam readiness).
alter table public.results
  add column if not exists topics jsonb not null default '{}'::jsonb
  check (pg_column_size(topics) <= 1024);

-- 2. One row per student: saved lessons/formulas/questions, mistake list, mastered counts.
create table if not exists public.study_items (
  user_id uuid primary key references auth.users (id) on delete cascade,
  saved jsonb not null default '{}'::jsonb check (pg_column_size(saved) <= 65536),
  mistakes jsonb not null default '[]'::jsonb check (pg_column_size(mistakes) <= 131072),
  mastered jsonb not null default '{}'::jsonb check (pg_column_size(mastered) <= 2048),
  updated_at timestamptz not null default now()
);

alter table public.study_items enable row level security;

create policy "study items: read own"
  on public.study_items for select to authenticated
  using (user_id = (select auth.uid()));

create policy "study items: add own"
  on public.study_items for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "study items: update own"
  on public.study_items for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "study items: delete own"
  on public.study_items for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on table public.study_items from anon, authenticated;
grant select, insert, update, delete on public.study_items to authenticated;
