-- NurseDose GH - 003: allow the new "child" topic (Young's and Clark's rules) in saved scores (build 0.24)
-- Applied to the project on 6 December 2026. Safe to read; do not run twice.
do $$
declare c text;
begin
  select conname into c from pg_constraint
  where conrelid = 'public.results'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%category%';
  if c is not null then execute format('alter table public.results drop constraint %I', c); end if;
end $$;
alter table public.results add constraint results_category_check
  check (category = any (array['all','tablets','syrups','injections','weight','mgml','iv','child']));
