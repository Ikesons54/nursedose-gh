# NurseDose GH: to-do list
Updated 7 December 2026. App build 0.27. Detail and status live in `docs/PRD.md`.

## Release status
- Build 0.27 is the newest. Upload the 0.26 and 0.27 files together if 0.26 is not live yet, and check the footer reads v0.27.

## Done (what the app has now)
- **Calculate:** dose calculator (Desired dose ÷ Dose on hand × Quantity, with ratio and proportion), weight-based dose and **Safe dose check**, **Child dose rules** (Young, Fried, Clark in pounds or kg, body surface area with BSA rule and dose per m²), **IV fluids** (7 jobs: ml/hr, drops/min from volume or from ml/hr, time from ml/hr or drops, volume given from ml/hr or drops, finish time), **Drug drips** (units, mg, mcg; per hour or minute; per kg; both directions), unit converter (metric, grains, household measures, cc, µL, °C and °F), mg and ml, hours and minutes, half-life
- **Learn:** 14 lessons, 33 formulas, rounding rules, Sources screen (Ghana textbook and Garden City study guide)
- **Practice:** 111 questions in 7 topics (70 approved), including 6 multi-step questions, levels, fresh numbers, Practise this lesson, Mastery, timed challenges, Exam mode with levels, answers to the nearest tenth accepted
- **Progress:** streak, exam readiness, My progress, Saved items, My mistakes, mastered counts; all backed up to the account
- **Platform:** offline app with reliable updates, accounts on Supabase, Student and Professional modes, onboarding and mascot, bottom tabs, chips, Me screen, Browse menu

### Build history
- 0.27 (7 Dec): multi-step questions in Practice (answer part by part, each part checked; 6 questions from the study guide’s question types); half-life calculator (Half-life tab in Convert); °C and °F in the unit converter; 2 formulas; lesson 14; 6 more questions; finder covers half-life and temperature
- 0.26 (7 Dec): "Which formula do I use?" problem solver: two questions (what it asks, what it gives) or a search box lead to the formula in full words, why it fits, what to watch out for, and a button that opens the right calculator already set to the job, plus the lesson. Ward note now points to Ghana’s Standard Treatment Guidelines
- 0.25 (7 Dec): matched to the Garden City University College study guide: Fried, Clark kg ÷ 68, BSA, safe dose check, 4 more IV jobs, drug drips, grains and household measures, nearest-tenth marking, 9 formulas, lessons 10–13, 38 questions
- 0.24 (6 Dec): Ghana textbook wording (Desired dose ÷ Dose on hand × Quantity); Young’s and Clark’s rules; lesson 9; child topic (database update 003)
- 0.23: Calculate fix on phones (comma decimals), internet-first updates, file-failed notice
- 0.22: review round 1 approved; formulas in full words
- 0.21: exam levels, streak, exam readiness, account backup of saved items and mistakes (database update 002)
- 0.20: ratio and proportion in every answer, Saved items, My mistakes
- 0.19: levels, fresh numbers, lesson practice, Mastery, timed challenges; double-page fix
- 0.18 and earlier: core calculators, lessons, question bank, Practice and Exam, progress, accounts, navigation

## Next up (nothing blocking)
1. Saved screen and stars for Professional mode
2. WhatsApp result card (score and topic)
3. Optional daily study reminder to keep the streak
4. More multi-step questions once the tutor shares past questions

## Needs Ghana input (waiting for tutors, pharmacist and materials)
- Tutor to review the Draft questions: child doses (c02–c04, c06–c08, c10, c11, c18–c20), safe dose (w11, w12), weight (w13, w14), IV and drips (v10, v12–v14, v17–v22), units (m09–m14, m16–m19), multi-step (x01–x06)
- Confirm with the tutor: Clark’s rule with kg — divide by 68 (study guide) or change to pounds and divide by 150 (app shows both). Checked 7 December 2026: both versions are published (StatPearls gives pounds ÷ 150 and kg ÷ 68); Ghana’s Standard Treatment Guidelines (2017) do not use Clark’s rule at all — they give children’s doses per kg and a weight-for-age table
- Estimated weight for age: the Standard Treatment Guidelines 2017 (Table 0-2) list average weights from newborn 3.5 kg to 12 years 39 kg. Could become an “estimated weight” helper after the tutor and pharmacist agree, with the reuse of the table checked
- Tutor to check the automatic levels (what counts as easy, intermediate, difficult); a level can be set by hand per question
- Ideal body weight and adjusted body weight helpers (formula to confirm), and the estimated-weight method for children and adults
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
- Achievements (badges)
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
