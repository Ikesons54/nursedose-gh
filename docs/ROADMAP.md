# NurseDose GH: to-do list
Updated 5 December 2026. App build 0.20. Detail and status live in `docs/PRD.md`.

## Done
- Core: dose calculator (tablets, liquids, injections), step-by-step tutor with "why" and a backwards check, formula library (20), offline mode, install help
- Tools: IV fluids (ml/hr, drops per minute with any drop factor, time and finish time), weight-based dose, unit converters (mg and ml, units, hours and minutes)
- Learn: 8 lessons, ratio and proportion shown beside the formula
- Practice: 54 draft questions, Practice mode with hints, Exam mode with weak areas, My progress
- Practice 0.19: Easy / Intermediate / Difficult levels on every question, fresh-number questions, "Practise this lesson" (5 questions after each lesson), Mastery mode, timed challenges per topic with best scores
- 0.20: "Another way: ratio and proportion" step in every calculator answer (dose, IV rate, drops, time, weight, mg and ml); Saved items (star lessons, formulas, questions); My mistakes list (from Practice and Exam, leaves when mastered); mastered count per topic
- Fix 0.19: page no longer shows two calculators if index.html was pasted twice; menu closes when you change screen
- Platform: opening animation, mascot, onboarding, Student and Professional modes, Sources screen, accounts and backup on Supabase (schema applied and security-tested)
- Navigation: bottom tabs, chips under the header, Me settings screen, Browse side menu
- Tutor and pharmacist review round 1 received

## Next up (nothing blocking)
1. Levels and fresh numbers in Exam mode
2. Study streaks and a simple exam readiness score in My progress
3. Back up saved items and mistakes to the account (they stay on the phone for now)
4. Saved formulas and Saved screen for Professional mode

## Needs Ghana input (waiting for tutors, pharmacist and materials)
- Tutor to check the automatic levels (what counts as easy, intermediate, difficult); a level can be set by hand per question
- Confirm the main wording: Ordered / Stock / Volume or Desired / Have / Quantity
- Ideal body weight and adjusted body weight helpers (formula to confirm), and the estimated-weight method for children and adults
- Tutor review: change Draft to approved (30 dose questions, 24 topic questions, 20 formulas, 8 lessons)
- Match question style, level and lesson order to Ghana class tests and the syllabus
- Common drop factors and the drugs and strengths used on the wards
- Midwifery calculators (for example expected delivery date), only if tutors want them
- Short reference cards from the Ghana STG and Essential Medicines List, after clinician review and a check of the reuse rules
- A "Formula, notes and source" panel on each calculator, once real Ghana sources are chosen

## You do (Supabase dashboard, see `docs/supabase/README.md`)
- Set the Site URL and Redirect URL to the live app address
- Decide on email confirmation, and add a custom email (SMTP) provider
- Move to a paid plan before a public launch

## Later
- Sign-up profile (profession, school or workplace, level) to personalise the home
- Professional verification screen (council registration, approved by hand)
- Delete-my-account button (needs a small server function)
- Privacy notice and data-protection advice for Ghana
- Premium plan and payments
- Pilot with a few real students, then measure
- V3 and beyond: AI tutor, more nursing subjects, tutor and school tools, community

## Removed (decided not needed)
- A separate notation setting: replaced by showing both names everywhere
- A calculators hub page: replaced by the Calculate tab with chips
- Top toolbar icons and a profile pop-up: replaced by bottom tabs and the Me screen
- Home-screen shortcut cards: they repeated the tabs
- Drug interaction checker and pill identifier: they need large licensed datasets and carry real patient risk
- Copying any Medscape content: it is commercial, and based on US FDA approvals
