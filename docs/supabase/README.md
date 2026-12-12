# NurseDose GH: Supabase notes

**Project:** NurseDose (free plan, London region `eu-west-2`).
**Project URL:** https://xvybwtkosrqdgfenhwpg.supabase.co
**In the app:** `js/config.js` holds the URL and the **publishable** key. The publishable key is meant to be public. Never put the secret or `service_role` key in the repo or the app.

## What is in the database (`001_accounts.sql`, applied)
- `profiles`: one row per account. People can change only `display_name` and `mode`. `plan` and `verified_professional` can only be changed from the dashboard.
- `professional_verifications`: a request with council, name and registration number. People can submit and read their own. You approve in the dashboard.
- `results`: practice and exam scores. People see, add and delete only their own.

## Tested after applying (rolled back, nothing left behind)
Own rows only; cannot change plan or verified status; cannot write for another user; bad categories and impossible scores are refused; cannot self-approve verification; one open request at a time; signed-out visitors can read nothing; approving a request switches `verified_professional` on. The Supabase security check shows no warnings.

## Do these in the Supabase dashboard (the app cannot do them)
1. **Authentication, URL Configuration:** set **Site URL** to your live app address (for example `https://<your-github-name>.github.io/nursedose-gh/`) and add the same address to **Redirect URLs**. Without this, the links in sign-up and password-reset emails will not bring people back to the app.
2. **Authentication, Providers, Email:** decide whether **Confirm email** is on.
   - On (recommended): people must click a link in an email before they can sign in.
   - Off: simpler for a small pilot, but anyone can sign up with any email address.
3. **Email sending:** as far as we know, the built-in email service is only for testing: it is rate-limited and may only send to your own team's addresses. Before real students sign up, add a **custom SMTP** provider under Authentication, SMTP settings.
4. **Before a public launch:** free projects pause after about a week of no use. Move this project to a paid plan so sign-in never fails because the project is paused.

## Day-to-day jobs (SQL editor)
Approve a professional:
```sql
update public.professional_verifications
set status = 'approved', reviewed_at = now(), reviewer_note = 'Checked with the council'
where id = '<request id>';
```
Give someone Premium until a date:
```sql
update public.profiles set plan = 'premium', premium_until = '2027-12-31' where id = '<user id>';
```

## 002_study_items.sql (applied 6 December 2026)

- Adds a `topics` column to `results` (topic scores from mixed practice and exams, used by Exam readiness).
- Adds `study_items`: one row per student with saved lessons, formulas and questions, the mistakes list and mastered counts. Row level security: each student can only read and change their own row. The row is deleted with the account.

## 003_child_category.sql (applied 6 December 2026)

- Lets saved scores use the new `child` topic (Young's and Clark's rules).

## 004_recon_category.sql (applied 12 December 2026)

- Lets saved scores use the new `recon` topic (Reconstitution and dilution, build 0.33). Only widens the allowed list; no rows change.
