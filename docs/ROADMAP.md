# NurseDose GH: build plan and to-do list
Updated 12 December 2026. App build 0.34 (training label drawings); V1.5 Days 1 to 5 done. Product detail and status live in `docs/PRD.md` (v4).

## Where we are
- **The MVP is complete.** Build 0.27 is live and matches the repository (checked 9 December 2026).
- We have moved from the MVP to the **expansion**. First the **UI redesign** (approved design system v1.0, plan in `docs/UI_REDESIGN_PLAN.md`), then V1.5 visual learning and reconstitution, then V2 Nursing and Pharmacy modes, then V2.5 interactive clinical learning and simulation.
- A "day" below is one build session, not a calendar date. Each day ends with all tests passing and a list of changed files (folder path beside each). Days can move if review feedback comes in.

## UI redesign (builds 0.28 to 0.31, approved 10 December 2026)
| Phase | Build | What gets built | Status |
|---|---|---|---|
| R1 | 0.28 | **Design foundation**: `css/tokens.css` (navy, blue, white, restrained gold; light and dark; contrast tested), `css/base.css`, `css/components.css`, every screen restyled, `docs/DESIGN_SYSTEM.md` | **Done** |
| R2 | 0.29 | **App shell**: desktop sidebar, top bar with search and account menu, mobile header, bottom tabs Home · Calculate · Learn · Practice · Me, tablet collapse, discipline selector (interface only). The Home tab holds Progress, Saved and Mistakes until the dashboard arrives in R3 | **Done** |
| R3 | 0.30 | **Home dashboard**: welcome with Dosi, quick access, continue learning, real progress, empty states. Students now open on Home | **Done** |
| R5 + R6 | 0.31 | **Learning screens in the new layout**, Simulation Lab "coming" state; full test at phone, tablet and desktop widths | **Built 11 Dec**, waiting for approval (`css/layout.css`, `index.html`, `js/menu.js`, `js/intro.js`, `js/discipline.js`, `manifest.json`, `sw.js`, `tests/learnlayout.test.js`); About and safety updated 12 Dec |
| R4 | later | **NurseDose Connect** (feed, communities, Talk Spaces, Campus Connect, Exam Circles, messages): backend design and safety first, separate approval | Not started |

## V1.5 Visual learning and reconstitution (after the redesign, builds 0.32 to 0.35)
| Day | Build | What gets built | Done when |
|---|---|---|---|
| 1 | 0.32 | **Reconstitution logic** (`js/reconstitute.js`): Strength after mixing = Amount of drug in the vial ÷ Final volume; Volume to draw up = Desired dose ÷ Strength after mixing; units g, mg, mcg, units; final volume from the label when the powder adds volume. Steps with a "why", a backwards check, ratio and proportion | Tests pass for every worked example. **Done 11 Dec** (`js/reconstitute.js`, `tests/reconstitute.test.js`, 18 checks; no screen yet) |
| 2 | 0.32 | **Reconstitution screen**: new Calculate chip, the student types the numbers from the label (the app never supplies a diluent, volume or dose), a "missing information" warning. "Which formula do I use?" learns the new paths | Works at 320 px, offline, both themes. **Done 12 Dec** (`js/reconstitutescreen.js`, `tests/reconscreen.test.js`; Reconstitute chip in Calculate, share button, "Which formula?" path) |
| 3 | 0.33 | **Dilution logic and screen**: Stock strength × Stock volume = Final strength × Final volume, solved for whichever value is missing; percentages and ratio strengths; its own Dilute chip in the Calculate tab (not part of Convert) | Tests pass. **Done 12 Dec** (`js/dilute.js`, `js/dilutescreen.js`, `tests/dilute.test.js`, `tests/dilutescreen.test.js`; strengths as mg per ml, g per ml, mcg per ml, units per ml, % or 1 in N; finds any one of the four values and the diluent to add) |
| 4 | 0.33 | **Lessons 15 (Reconstitution) and 16 (Dilution)**, formulas, about 16 Draft questions in a new topic "Reconstitution and dilution" with fresh numbers and trap hints. The new question kinds are added to `js/qkinds.js` and `js/drills.js`, so the topic gets Easy, Intermediate and Difficult levels, fresh numbers, timed challenges and Mastery mode, as the reviewers asked. Supabase update 004 (new topic) | Lessons render; questions pass the question checks; the topic works in every practice style. **Done 12 Dec** (`data/questions/recon.json` r01–r16, all Draft, fictional "Drug A" names; lessons l15 and l16 Draft; formulas f34–f36 Draft; kinds `recon` and `dilute` in `js/qkinds.js`; levels and fresh numbers in `js/drills.js`, which never change the vial label or the stock strength; Supabase 004 applied; topic kept out of exam readiness until reviewed) |
| 5 | 0.34 | **Training label drawings**: an SVG builder for fictional vials, ampoules, powders and diluents, always marked "Training only". Tap a part (name, strength, volume, diluent, expiry, batch) to see what it means | Labels readable on a small phone; text descriptions present. **Done 12 Dec** (`js/labels.js` builds the SVG, `js/labelscreen.js` is the screen; new Labels chip in Learn, both modes; vial, ampoule, powder vial and diluent, 3 made-up examples each; every drawing marked TRAINING ONLY; tap or keyboard a part to see what it means and what to check; "Read this label as text"; `tests/labels.test.js`) |
| 6 | 0.34 | **Syringe picture**: shows how far to fill for an answer (1, 3, 5, 10 and 20 ml syringes, insulin syringe in units). Added to the dose and reconstitution answers | Pictures match the answers in tests |
| 7 | 0.35 | **Visual library**: new Learn chip "Visuals" with vials, ampoules, powders, syringes, giving sets and dosage forms; captions, text descriptions, review status. Stored in `data/visuals/` | Works offline; page stays light |
| 8 | 0.35 | **Label-reading questions**: new question kind "label" (read the strength, the volume after mixing, the expiry) in Practice and Exam. Added to `js/qkinds.js` and `js/drills.js`, so it gets levels, fresh numbers, timed challenges and Mastery mode | Grader and tests updated; works in every practice style |
| 9 | 0.35 | **Safety checkpoints and review pack**: "stop and check" prompts in reconstitution answers; tutor and pharmacist review pack (PDF) for days 1 to 8; PRD and README updated | Pack sent; release checked on a real phone |

**Carry-over: done in build 0.27.4** (saved items in Professional mode, WhatsApp sharing, optional daily study reminder). Still to slot in: achievements, mock papers (needs licensed past questions).

## V2 Nursing and Pharmacy modes (builds 0.36 to 0.40)
Starts after V1.5. Pharmacy content (days 15 to 18) starts only once a pharmacist reviewer agrees.

| Day | Build | What gets built |
|---|---|---|
| 10 | 0.36 | Tag every lesson, formula, question and visual with its **disciplines** (all current content: nursing; shared items: nursing and pharmacy). Filters read the tag. Nothing changes for users yet |
| 11 | 0.36 | **Discipline picker** at onboarding and on the Me screen; **switcher** in the header; active discipline kept on the phone |
| 12 | 0.37 | **Progress, saved items and mistakes per discipline** on the phone; existing data moved to Nursing without loss |
| 13 | 0.37 | **Supabase update 005**: discipline memberships, active discipline, a discipline column on results and saved items, with row-level security; backup and merge per discipline |
| 14 | 0.38 | **Pharmacy home and tabs** (its own layout, not a copy of Nursing) |
| 15 | 0.38 | **Pharmacy calculations 1**: percentage strength (weight in volume, weight in weight, volume in volume), ratio strength, quantity to dispense; tests |
| 16 | 0.39 | **Pharmacy calculations 2**: alligation, dilution and concentration for pharmacy; tests |
| 17 | 0.39 | **Pharmacy lessons and Draft questions** (calculations, dosage forms, prescription reading, labelling, medication safety) |
| 18 | 0.40 | Full switching test (nothing mixes, Nursing unchanged), pharmacist review pack, brand name decision, docs updated |

## V2.5 Interactive Clinical Learning and Simulation (planned; days set when V2 is done)
1. **Step engine** (`js/steps.js`), grown from the multi-step question code: scenario loading, steps, choices, ordering, numbers checked by the calculators, safety checkpoints, scoring, explained feedback, completion report. Multi-step questions move onto it.
2. **Medication Preparation Lab**: the first full simulation (order, vial, label, equipment, steps, calculation, safety issues, report).
3. Equipment identification and assembly.
4. First aid, CPR and AED learning (instructor review required).
5. Clinical decision scenarios and pharmacy dispensing simulations.

## Later (V3 to V6+)
- **V3:** virtual patients, branching scenarios, adaptive difficulty, weak-topic recommendations, AI tutor with human review
- **V4:** Midwifery mode, Medical Laboratory Science, more nursing subjects (each with its own short PRD and reviewers)
- **V5:** tutor and school tools
- **V6+:** moderated community, careers, other West African countries
- Also: sign-up profile, professional verification, delete-my-account button, achievements, privacy notice, premium plan and payments, pilot with real students

## Needs Ghana input (waiting for tutors, pharmacist and materials)
- Tutor to review the Draft questions: reconstitution and dilution (r01–r16, lessons 15 and 16, formulas f34–f36), child doses (c02–c04, c06–c08, c10, c11, c18–c20), safe dose (w11, w12), weight (w13, w14), IV and drips (v10, v12–v14, v17–v22), units (m09–m14, m16–m19), multi-step (x01–x06)
- Clark's rule with kg: divide by 68 (study guide) or change to pounds and divide by 150 (app shows both). Ghana's Standard Treatment Guidelines (2017) do not use Clark's rule; they give children's doses per kg and a weight-for-age table
- Estimated weight for age (STG 2017 Table 0-2), after tutor and pharmacist agree and reuse is checked
- Automatic levels: what counts as easy, intermediate, difficult
- Ideal and adjusted body weight helpers (formula to confirm)
- Reconstitution: which medicines Ghana students meet most often in class, so the fictional training labels feel familiar (new)
- A pharmacist reviewer for V2 Pharmacy content, and the pharmacy syllabus used in Ghana (new)
- Question style, level and lesson order to match Ghana class tests; common drop factors; ward drugs and strengths
- Midwifery calculators (for example expected delivery date), only if tutors want them
- Reference cards from the Ghana STG and Essential Medicines List, after clinician review and a reuse check
- Current reading lists with editions from Ghana nursing, midwifery, pharmacy and laboratory schools (the pasted list has old editions, for example Myles 2003), and the official Pharmacy Council practice standards document (new)

## You do (Supabase dashboard, see `docs/supabase/README.md`)
- Set the Site URL and Redirect URL to the live app address
- Decide on email confirmation, and add a custom email (SMTP) provider
- Move to a paid plan before a public launch

## Build history
- 0.33b (12 Dec): V1.5 Day 4. New topic "Reconstitution and dilution" in Questions, Practice, Exam, Browse and saved scores: 16 Draft questions (r01–r16) with trap hints, every level, fresh numbers, timed challenges and Mastery. Lessons 15 (Reconstitution) and 16 (Dilution), Draft. Formulas f34–f36. "Which formula do I use?" links the new lessons. Supabase update 004 (results accept the `recon` topic). Exam readiness leaves the topic out until a tutor approves it. Service worker v33b
- 0.34 (12 Dec): V1.5 Day 5. New Labels screen in Learn: made-up drawings of a liquid vial, an ampoule, a powder vial and a diluent, each marked TRAINING ONLY with invented "Drug A" names. Tap a part (name, form, strength, amount, diluent to add, volume after mixing, route, storage, expiry, batch) to see what it means and what to check. Text version for screen readers. Day 8 reuses `NS.labels.build()` for label-reading questions. Service worker v34
- 0.33 (12 Dec): V1.5 Day 3. Dilute screen in the Calculate tab: Stock strength × Stock volume = Final strength × Final volume, solved for whichever of the four the student chooses; strengths as mg, g, mcg or units per ml, a percentage or a ratio; shows the diluent to add; "Which formula do I use?" has a new path for dilution. The footer and About now say "Build 0.33" instead of "Version". Service worker v33
- 0.32 (12 Dec): V1.5 Days 1 and 2. Reconstitute screen in the Calculate tab: the student types the vial amount, the diluent or final volume and the ordered dose; the answer shows the volume to draw up and the strength after mixing, with steps, warnings and a share button. "Which formula do I use?" has a new path for powders. The app never supplies a diluent, volume or dose. Service worker v32
- 0.31.1 (12 Dec): discipline menu stays on screen on phones; open and home-screen apps check for updates and refresh themselves (never mid-exam or mid-practice; a Refresh bar appears instead); switching mode opens Home (student) or Calculate (professional); screens a mode cannot open fix the address. Every push must change VERSION in `sw.js`
- 0.31 update (12 Dec): About and safety page brought in line with the v4 vision (one platform, multiple disciplines; what is coming, version by version; safety points: you type the numbers, no patient data, training labels only, AI checked by people; three levels of learning), discipline menu and onboarding say when Pharmacy, Midwifery and Laboratory are coming, app description updated, service worker v31b
- 0.31 (11 Dec): learning screens in the new layout (R5 and R6): one page-header style, practice and exam set-up in a card, teal for right answers and finished lessons, red for mistakes, lessons in two columns on desktop, softer "Which formula?" card, Simulation Lab "coming in version 2.5" page (Learn tab, students), old colour names retired from layout.css, new layout and contrast tests
- 0.30 (11 Dec): Home dashboard (R3): welcome, continue learning, quick access, real progress tiles with empty states; students open on Home
- 0.29 (11 Dec): app shell (R2): desktop sidebar, slim rail on tablets, top bar with search, discipline menu (Nursing only, others shown as coming later) and account menu, Home tab replaces Progress tab, reference register added
- 0.28 (10 Dec): design foundation (R1): design tokens, navy, blue and gold look, shared components, contrast tests, DESIGN_SYSTEM.md; unused files removed
- 0.27.4 (9 Dec): Share on WhatsApp (calculator answers, practice and exam scores), optional daily study reminder (calendar event plus a note in the app), Saved in Professional mode
- 0.27.1 to 0.27.3 (9 Dec): new logo and icons, navy and teal look, "Learn. Calculate. Practise."
- **9 Dec: MVP declared complete; PRD v4 (multi-discipline direction, new version numbers, ICLS), ARCHITECTURE.md and CONTENT_GOVERNANCE.md added**
- 0.27 (7 Dec): multi-step questions, half-life calculator, °C and °F, lesson 14
- 0.26 (7 Dec): "Which formula do I use?" problem solver
- 0.25 (7 Dec): Garden City study guide match: Fried, Clark kg ÷ 68, BSA, safe dose check, more IV jobs, drug drips, grains and household measures, nearest-tenth marking
- 0.24 (6 Dec): Ghana textbook wording; Young's and Clark's rules; child topic
- 0.23: Calculate fix on phones, internet-first updates, file-failed notice
- 0.22: review round 1 approved; formulas in full words
- 0.21: exam levels, streak, exam readiness, account backup
- 0.20: ratio and proportion, Saved items, My mistakes
- 0.19: levels, fresh numbers, lesson practice, Mastery, timed challenges
- 0.18 and earlier: core calculators, lessons, question bank, Practice and Exam, progress, accounts, navigation

## Removed (decided not needed)
- A separate notation setting: replaced by showing both names everywhere
- A calculators hub page: replaced by the Calculate tab with chips
- Top toolbar icons and a profile pop-up: replaced by bottom tabs and the Me screen
- Home-screen shortcut cards: they repeated the tabs
- Drug interaction checker and pill identifier: they need large licensed datasets and carry real patient risk
- Copying any Medscape content: it is commercial, and based on US FDA approvals
- Photographs or copies of real medicine labels: replaced by drawn fictional training labels (v4)
- A full rewrite into a framework (React-style folders): the current plain HTML and JavaScript structure is kept (v4)
