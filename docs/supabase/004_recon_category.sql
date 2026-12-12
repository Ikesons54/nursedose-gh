-- NurseDose GH - 004: allow the new "recon" topic (Reconstitution and dilution) in saved scores (build 0.33, V1.5 Day 4)
-- Applied to the project on 12 December 2026. Only widens the allowed list; no rows change. Safe to read; do not run twice.
alter table public.results drop constraint if exists results_category_check;
alter table public.results add constraint results_category_check
  check (category = any (array['all','tablets','syrups','injections','weight','mgml','iv','child','recon']));
