# NurseDose GH: System Architecture

**Version:** 1.1, 10 December 2026. Matches app build 0.28.
**Purpose:** explain how the app is built today and how it grows into a multi-discipline platform without a rewrite.

---

## 1. Rules
1. **Grow the current app; do not rewrite it.** It is plain HTML, CSS and JavaScript on GitHub Pages, with no framework and no build step. That stays.
2. **One app, several disciplines.** Nursing, Pharmacy and later Midwifery and Medical Laboratory Science share one codebase, one account and one set of calculators.
3. **Calculators are separate from screens.** Every calculation lives in a small module that runs in the browser and in Node, with tests. Screens only collect numbers and show results.
4. **The app never supplies clinical numbers.** Doses, ranges, diluents and volumes are typed by the student from a label or reference. AI never does the arithmetic.
5. **Working features must not break.** Every change keeps all test files passing.

## 2. Layers as they are today
| Layer | Where | What it holds |
|---|---|---|
| Page and screens | `index.html`, `js/*screen.js`, `js/app.js`, `js/menu.js`, `js/me.js` | Bottom tabs (Calculate, Learn, Practice, Progress, Me), chips inside each tab, Browse side menu |
| Calculation engine | `js/calculator.js`, `iv.js`, `drip.js`, `weight.js`, `safedose.js`, `childdose.js`, `convert.js`, `halflife.js`, `units.js` | Deterministic, tested arithmetic with steps, a "why" for each step, a backwards check, ratio and proportion |
| Learning services | `js/lessons.js`, `formulas.js`, `questions.js`, `qkinds.js`, `practice.js`, `exam.js`, `examlogic.js`, `drills.js`, `grader.js`, `finder.js` | Lessons, formula library, question kinds, practice, exams, levels, fresh numbers, mastery, grading, the "Which formula do I use?" problem solver |
| Progress and saved items | `js/results.js`, `progress.js`, `saved.js`, `savedscreen.js` | Streak, readiness, topic accuracy, saved items, mistakes, stored on the phone |
| Accounts and sync | `js/config.js` (publishable key only), `cloud.js`, `account.js` | Supabase over plain web requests; row-level security on every table |
| Content | `data/lessons.json`, `formulas.json`, `sources.json`, `data/questions/*.json` | All teaching content as JSON, so content grows without new code |
| Styling | `css/tokens.css`, `base.css`, `components.css`, `styles.css` | One set of design tokens (colours, type, spacing) for light and dark; rules in `docs/DESIGN_SYSTEM.md`, tested by `tests/tokens.test.js` |
| Offline | `sw.js` (root) | Internet first for app files, saved copy offline; the version number goes up with each build |
| Tests | `tests/*.test.js` | Run with Node: `for t in tests/*.test.js; do node $t; done` |

## 3. What gets added, and where
| Version | New part | Planned files |
|---|---|---|
| V1.5 | Reconstitution and dilution calculators | `js/reconstitute.js`, `js/dilution.js`, their screens, `tests/reconstitute.test.js` |
| V1.5 | Training label and syringe drawings (SVG, made in code, small) | `js/labels.js`, `js/syringe.js` |
| V1.5 | Visual library | `data/visuals/visuals.json` plus any SVG files in `data/visuals/`, `js/visualscreen.js` |
| V1.5 | Label-reading questions | New question kind "label" in `js/qkinds.js` and `js/grader.js` |
| V2 | Disciplines | `js/discipline.js` (memberships, active discipline, filters), `data/disciplines.json` |
| V2 | Pharmacy calculations | `js/pharmcalc.js` (percentage strength, ratio strength, alligation, quantity to dispense) |
| V2 | Pharmacy content | `data/pharmacy/` or a `disciplines` tag on items in the shared files |
| V2.5 | Step engine and simulations | `js/steps.js`, `js/simscreen.js`, `data/scenarios/*.json` |

## 4. Disciplines (V2)
- Every content item gets a `disciplines` list, for example `["nursing"]` or `["nursing", "pharmacy"]`. Shared items (unit conversion, the dose formula, medication safety, label reading) are listed once, not copied. Where the learning goals differ, each discipline keeps its own version.
- The user has one account with one or more **memberships**. The **active discipline** is a preference. It decides which home, tabs, lessons and question topics show.
- Switching changes the active discipline only. It never creates an account, deletes progress, mixes results or unlocks content the user has not joined.
- On the phone, progress, saved items and mistakes are stored under a key per discipline. Existing data moves to Nursing on the first run of V2, with nothing lost.

### Supabase update 005 (planned)
Adapted to the tables that exist now (`profiles`, `results`, `study_items`):

| Change | Detail |
|---|---|
| `disciplines` table | `slug` (nursing, pharmacy, midwifery, medical-laboratory-science), `name`, `status` (live or coming later); readable by everyone |
| `user_disciplines` table | `user_id`, `discipline` slug, `joined_at`; one row per user and discipline (unique); row-level security: own rows only |
| `profiles.active_discipline` | Must be one of the user's memberships |
| `results.discipline`, `study_items.discipline` | Default `nursing`, so all current rows stay correct |

Questions and lessons stay in JSON in the app, not in the database, so they work offline. A content database is only considered for V5 (tutor tools).

## 5. Visual learning (V1.5)
- Pictures are drawn as SVG (made in code or kept as small files), not photographs, so they are light on data, sharp on any screen, and work offline.
- Every training label is a **fictional medicine** and carries "Training only". No real product names, logos or copies of real labels.
- Each picture record holds: id, title, type (label, vial, ampoule, syringe, equipment, dosage form, diagram), the file or drawing function, a caption, a text description for screen readers, its learning purpose, source and licence, review status and review date.
- Tap areas on a label name a part (name, strength, volume, diluent, expiry, batch) and open an explanation.

## 6. Step engine (V2.5)
One engine runs every simulation, so the Medication Preparation Lab, first aid, CPR and later midwifery scenarios share the same code.
- **Grows from** the multi-step question code in `js/practice.js` and `js/qkinds.js` (parts asked one at a time, each checked, steps shown, the right answer carried forward).
- **Scenario file** (`data/scenarios/*.json`): id, title, disciplines, level, review status, and a list of steps.
- **Step types:** read (information or a picture), choose (one or several answers), order (put actions in sequence), number (checked by a calculator module, never by AI), checkpoint (a safety question that must be right to continue).
- **Engine jobs:** load the scenario, track the step, check each answer, explain why a wrong answer is wrong, score accuracy, sequence and safety separately, save progress per discipline, and produce a completion report.
- The report states that a simulation shows knowledge and decisions only, not hands-on competence.

## 7. Content governance metadata
Every lesson, question, picture and scenario carries a review status: Draft, Pending review, Approved, Needs revision, Archived. Medication and procedure content also records its source, country, source date, reviewer type (nursing tutor, pharmacist, certified instructor, midwife) and review date. Only Approved items lose the Draft badge. Rules are in `docs/CONTENT_GOVERNANCE.md`.

## 8. Offline
- Calculators, lessons, formulas, questions and pictures all work offline after the first visit.
- The service worker version goes up with every build, and the footer shows the build number.
- Sync with an account: changes on the phone are kept, merged with the account copy, and never lost when two phones disagree (the existing merge rules in `js/cloud.js`).

## 9. Ready for multi-discipline when
- One account can join several disciplines and switch between them.
- Each discipline has its own home, tabs, progress, saved items and mistakes.
- Shared content shows in both disciplines without copies.
- Every Nursing feature works exactly as before, offline included.
- Row-level security covers the new tables.
- All calculation tests pass.
