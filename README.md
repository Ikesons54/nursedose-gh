# NurseDose GH

<img src="icons/logo.svg" alt="NurseDose GH logo" width="420">

*Learn. Calculate. Practise.*

A mobile-first, offline-first web app (PWA) that teaches medication and drug calculations step by step to nursing and midwifery students in Ghana. It shows every step with the reason behind it, the way students are taught in class.

**One platform. Multiple disciplines. Connected healthcare learning.** The nursing calculation MVP is complete; NurseDose GH is now growing into a multi-discipline healthcare learning platform, starting with visual learning, then Nursing and Pharmacy modes, then interactive clinical simulations.

Powered by FWXplus (Frameworks x+).

**Build 0.29** · Live on GitHub Pages: https://ikesons54.github.io/nursedose-gh/

## What it does
- **Which formula do I use?** answer two questions (or search) and the app names the formula and opens the right calculator.
- **Calculate:** dose calculator (Desired dose ÷ Dose on hand × Quantity, with ratio and proportion), weight-based dose, safe dose check, child dose rules (Young, Fried, Clark, body surface area), IV fluids (flow rate, drops per minute, time, volume given), drug drips (units, mg, mcg, per kg, per minute), and unit converters (metric, grains, household measures, °C and °F, hours and minutes) and half-life.
- **Learn:** 14 short lessons and 33 formulas, each with checked worked examples.
- **Practice:** 111 questions in 7 topics (including multi-step questions answered part by part), Easy / Intermediate / Difficult levels, fresh numbers, Mastery mode, timed challenges and Exam mode.
- **Progress:** study streak, exam readiness, saved items and a mistake list, backed up to an optional account.
- **Share and remind:** share any worked answer or score on WhatsApp; optional daily study reminder (added to the phone's calendar, plus a note in the app).
- Works offline once opened. Student and Professional modes.

## Roadmap
| Version | Focus | Status |
|---|---|---|
| V1 | Nursing calculation foundation (the MVP and more) | Done |
| V1.5 | Visual learning, reconstitution and dilution | Next |
| V2 | Nursing and Pharmacy learning modes | Planned |
| V2.5 | Interactive Clinical Learning and Simulation (Medication Preparation Lab first) | Planned |
| V3 | Clinical scenario games and learning intelligence | Planned |
| V4 | Midwifery, Medical Laboratory Science, more nursing subjects | Planned |
| V5 | Tutors and institutions | Planned |
| V6+ | Community, careers, West Africa | Planned |

The day-by-day build plan is in [docs/ROADMAP.md](docs/ROADMAP.md).

## Content sources
- A Ghana nursing school textbook (dose calculation chapter: D/H × Q, Young’s and Clark’s rules).
- *Dosage Calculation – Study Guide*, Y. Obirikorang, Department of Nursing and Midwifery, Garden City University College.
- Reviewed by a nursing tutor and a pharmacist (round 1, December 2026). New questions show **Draft** until reviewed.

## Folders
| Folder | What is in it |
|---|---|
| root | `index.html` (the app), `sw.js` (offline cache, must stay in the root), `manifest.json`, `.nojekyll`, `README.md` |
| `js/` | Logic modules (calculator, iv, drip, weight, safedose, childdose, convert, grader, drills, results, saved, cloud), the app shell (icons, menu, shell, search, discipline) and screens. `config.js` holds the Supabase URL and the **publishable** key; the app needs it to load |
| `css/` | `tokens.css` (all colours and sizes), `base.css`, `components.css`, `styles.css` (screens), `layout.css` (sidebar, top bar, search). Rules in `docs/DESIGN_SYSTEM.md` |
| `data/` | `formulas.json`, `lessons.json`, `sources.json`, and `questions/` (one file per topic) |
| `icons/` | App icons and logo: `icon.svg` (app icon), `logo.svg` (full logo), PNG icons for phones (192, 512, maskable 512, iPhone 180) |
| `tests/` | Automatic tests (run with Node) |
| `docs/` | `PRD.md` (product requirements and status), `ROADMAP.md` (build plan and to-do list), `ARCHITECTURE.md` (how the app is built and how disciplines fit in), `CONTENT_GOVERNANCE.md` (how content is reviewed), `DESIGN_SYSTEM.md` (colours, type, components), `UI_REDESIGN_PLAN.md` (redesign phases), `REFERENCES.md` (sources reviewers use), `supabase/` (database setup and updates) |

## Run it
- **Online:** turn on GitHub Pages (Settings → Pages → Deploy from branch → `main` / root).
- **On a computer:** serve the folder, for example `python3 -m http.server`, then open http://localhost:8000. The offline cache and the data files need a web server.
- **Tests:** `for t in tests/*.test.js; do node $t; done` (needs Node.js; nothing else to install).

## Updating the app on GitHub
1. Upload all the changed files for a build at the same time (Add file → Upload files, one folder at a time).
2. Upload `index.html` and `sw.js` last.
3. Open the app twice with internet. The footer shows the build number (for example v0.25).
4. If a red notice says a file could not load, that file is missing or misspelt in the repo. Upload it again into the right folder.

## Accounts (optional)
Supabase project "NurseDose". The app uses only the publishable key in `js/config.js`, which is meant to be public; row level security protects each person’s data. **Never put the secret or `service_role` key in this repo.** Setup steps are in `docs/supabase/README.md`.

## Safety
For learning only. NurseDose GH never suggests a dose or a safe range: students type them from the drug reference, and the app does the arithmetic and explains it. Always check doses with a tutor, a second nurse and hospital protocol. No patient data is stored. Training labels are drawn for fictional medicines, and simulations teach knowledge and decisions, not hands-on competence or certification.
