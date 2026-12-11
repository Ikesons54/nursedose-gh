# NurseDose GH: UI Redesign Plan (Phase 0 audit)

**Approved:** 10 December 2026. Follows the *Visual Design System & UI Implementation Specification v1.0*. The design rules themselves are in `docs/DESIGN_SYSTEM.md`.

## 1. The app before the redesign (build 0.27.4)
- Plain HTML, CSS and JavaScript progressive web app; no framework, no build step, no packages. Hosted on GitHub Pages; offline through `sw.js`.
- One `index.html` holds 20 screens as `<section data-view>`; `js/menu.js` switches them by the address hash.
- 44 modules in `js/`. Logic modules run in the browser and in Node (tested); screen modules draw the pages; all share `window.NurseDose`.
- One `css/styles.css`, single 34 rem column (a narrow strip on desktop), dark mode, system font.
- Navigation: bottom tabs (Calculate, Learn, Practice, Progress, Me), section chips, Browse side menu; Student and Professional modes.
- Supabase (London): `profiles`, `results`, `study_items`, all with row-level security; email sign-in; publishable key only. No social tables, file storage or server functions.
- 19 test files run with Node.

## 2. Must not change
- **Calculation engine:** `js/calculator.js`, `iv.js`, `drip.js`, `weight.js`, `safedose.js`, `childdose.js`, `convert.js`, `halflife.js`, `units.js`, `finder.js`.
- **Learning logic:** `js/qkinds.js`, `grader.js`, `drills.js`, `examlogic.js`, `practice.js`, `exam.js`, `lessons.js`, `formulas.js`, `questions.js`.
- **User data:** `js/results.js`, `saved.js`, `cloud.js`, `account.js` and every `nd_*` key on the phone.
- **Content:** everything in `data/`.
- Student and Professional modes, offline use, dark mode, WhatsApp sharing, the study reminder, the safety wording.

## 3. Decisions (10 December 2026)
| Question | Decision |
|---|---|
| Phone bottom tabs | **Home · Calculate · Learn · Practice · Me.** Connect replaces one of them only when it really works. |
| Order of work | Redesign phases R1, R2, R3, R5, R6 first; then V1.5 (reconstitution) is built straight into the new design. |
| Font | Keep the phone's own font (no download, works offline). Inter stays possible by changing one token. |
| Cleanup | Unused files removed from the repository (`js/kinds.js`, two test copies in `js/`, `tests/drill.test.js`, `data/questions/mgl.json`, `icons/prev.png`, folder placeholders). |
| NurseDose Connect | A separate project (R4) after the layout: database design, moderation, patient-privacy rules, protections for students under 18, privacy notice and a paid Supabase plan come first. |
| Fake data | Never: no invented percentages, member counts, likes or stock photos of real people. Real data or an empty state. |
| Premium | No "Upgrade" button until payments exist. |
| Simulation Lab | Shown only as an honest "coming in V2.5" state, never a dead link. |

## 4. Phases
| Phase | Build | Contents | Status |
|---|---|---|---|
| R1 Design foundation | 0.28 | `css/tokens.css`, `css/base.css`, `css/components.css`; screens restyled to navy, blue and gold; `docs/DESIGN_SYSTEM.md`; `tests/tokens.test.js` (contrast and token checks) | **Done** |
| R2 App shell | 0.29 | Desktop sidebar, top bar with search and account menu, mobile header, new bottom tabs, tablet collapse, discipline selector (interface only) | **Done** |
| R3 Home dashboard | 0.30 | Home screen: welcome with Dosi, quick access, continue learning, real progress, honest empty states | **Done** |
| R5 Learning integration | 0.31 | Lessons, calculators, practice and exams in the new layout; Simulation Lab placeholder | **Built 11 Dec**, waiting for approval |
| R6 Test and release | 0.31 | Phone, tablet and desktop widths, light and dark, accessibility, regression checks, docs | **Built 11 Dec**, waiting for approval |
| R4 NurseDose Connect | separate | Backend design first, then feed, communities, Talk Spaces, Campus Connect, Exam Circles, messages | Needs its own approval |

## 5. Files by phase
**R1 (done):** created `css/tokens.css`, `css/base.css`, `css/components.css`, `tests/tokens.test.js`, `docs/DESIGN_SYSTEM.md`, `docs/UI_REDESIGN_PLAN.md`; changed `css/styles.css`, `index.html` (stylesheet links, theme colour, version), `manifest.json`, `sw.js`.

**R2 (planned):** create `js/icons.js`, `js/shell.js`, `js/search.js`, `js/discipline.js`, `css/layout.css`, `tests/shell.test.js`, `tests/search.test.js`; change `index.html`, `js/menu.js`, `js/me.js`, `sw.js`.

**R3 (planned):** create `js/home.js`, `tests/home.test.js`; change `index.html`, `js/menu.js`, `js/app.js`, `js/progress.js` (read-only use of its numbers), `sw.js`.

**R5 and R6 (built 11 December 2026):** changed `css/layout.css` (new "Learning screens" section at the end, so `css/styles.css` stays as it was; old colour names replaced), `index.html` (Simulation Lab screen, version 0.31), `js/menu.js` (Simulation Lab route, students, Learn tab), `js/intro.js` (Dosi on the Simulation Lab page), `sw.js` (v31), `tests/tokens.test.js` (two new contrast pairs), `tests/shell.test.js` (version); created `tests/learnlayout.test.js`. On 12 December the About and safety page was updated to the v4 vision and safety points, and `js/discipline.js`, `js/intro.js` and `manifest.json` now say when each discipline is coming (service worker v31b). `js/mascot.js` needed no change. The calculation engine, learning logic, user data and content were not touched.

**R6 checks:** all test files pass; every screen has one focusable title, a route and real links; the live app was checked at phone, tablet and desktop widths. Dark mode is covered by the contrast tests in both themes.

## 6. Risks
1. The social network has no backend; building it is a separate project (R4).
2. `index.html` is large; changes to it are uploaded by hand or pushed in one commit with the files that depend on it.
3. The layout touches every screen: all tests and screenshots at phone, tablet and desktop widths, light and dark, after every phase.
4. Each phase keeps the live app working: files that depend on each other go to GitHub in the same commit.
