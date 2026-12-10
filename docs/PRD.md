# NurseDose GH: Product Requirements Document (v4)

**Product line:** Learn. Calculate. Practise.
**Direction:** One platform. Multiple disciplines. Connected healthcare learning.
**Company:** Frameworks x+ (FWXplus). Powered by FWXplus.
**Version:** v4, updated 9 December 2026. App build 0.28.

> **v4 changes:** the **MVP is complete** (section 4). NurseDose GH now grows from a nursing calculation app into a multi-discipline healthcare learning platform, in this order: visual learning and reconstitution (V1.5), then Nursing and Pharmacy modes (V2), then interactive clinical learning and simulation (V2.5). v4 adopts the new version numbers (section 5), which replace the v3 numbers. The detailed build plan, day by day, is in `docs/ROADMAP.md`. Status labels: **Done**, **Partly**, **Not started**.
>
> Companion documents: `docs/ARCHITECTURE.md` (how the app is built and how disciplines fit in), `docs/CONTENT_GOVERNANCE.md` (how content is reviewed and published).

---

## 1. Product summary
NurseDose GH is a mobile-first, offline-first healthcare education platform for Ghana. It started as a medication calculation app for nursing and midwifery students, and that remains its foundation.

It combines step-by-step calculation tools, structured lessons, practice questions, formula references, progress tracking and exam preparation. Next it adds visual learning (drawn training labels, vials, ampoules and syringes), a Pharmacy learning mode, and interactive clinical simulations.

**Philosophy:** learn the science, understand the practice, build confidence. The app does not simply give answers; it explains why an answer is right, how the knowledge is used, and when to ask a tutor, a pharmacist or the hospital protocol.

## 2. Problem statement
Nursing students in Ghana struggle with drug dosage calculations, unclear explanations, a lack of structured practice, offline learning limits and high failure rates in exams and practicals. They rely on PDFs on WhatsApp, data-heavy videos, and foreign apps that do not match Ghana exams. They also rarely get to see and handle medication packaging, vials and equipment before going on the wards. Pharmacy students face the same gap for pharmaceutical calculations and dispensing.

## 3. Target users
- **Primary now:** nursing students (Level 100 to 400), midwifery students, community health nursing students.
- **Primary from V2:** pharmacy students and pharmacy trainees (see section 5B).
- **Secondary:** newly qualified nurses and pharmacy staff (self-declared Professional mode, already built), tutors and schools (V5).
- **Later (V4):** dedicated Midwifery mode, Medical Laboratory Science, and other disciplines after research.
- Content for students must be kept apart from content for qualified professionals. Verified professional access is still a long-term item.

## 4. Core MVP: complete
**The MVP is finished.** Every item in the original core list is Done, as built and tested in builds 0.1 to 0.27 and reviewed by a nursing tutor and a pharmacist in December 2026. From v4, work moves to the expansion in section 5.

| Core MVP item | Status | Notes |
|---|---|---|
| Medication dose calculator | **Done** | Desired dose ÷ Dose on hand × Quantity (the Ghana textbook D/H × Q, written in full words), also called Ordered ÷ Stock × Volume. g, mg and mcg conversion. Every answer also shows ratio and proportion. |
| Tablet, liquid and injection calculations | **Done** | Tablets and capsules: Desired dose ÷ Dose on hand. |
| Step-by-step explanations | **Done** | Every step has a plain-English "why", and a "check it makes sense" step that works backwards. |
| Unit conversion tools | **Done** | mg and ml (with strengths and percentages), units (kg, g, mg, mcg, lb, grains, L, ml, cc, µL, teaspoons, tablespoons, ounces, cups, °C, °F), hours and minutes, half-life. |
| Medication calculation lessons | **Done** | 14 lessons (86 pages), each ending with "Practise this lesson". |
| Practice question bank | **Done** | 111 questions in 7 topics, including 6 multi-step questions answered part by part; 70 approved, 41 Draft awaiting tutor review. Fresh-number versions at three levels. |
| Formula library | **Done** | 33 formulas in four groups, searchable, each with a checked worked example. Full words, no letter abbreviations. |
| Mistake review | **Done** | Practice and Exam show what was missed. My mistakes keeps a history; "Master my mistakes" runs Mastery mode. |
| Bookmarks | **Done** | Saved items: star lessons, formulas and questions. |
| Basic learning progress | **Done** | Streak, exam readiness, accuracy by topic, common mistakes, recent results, backed up to the account. |
| Mobile-first responsive interface | **Done** | From 320 px wide, light and dark mode, tap targets at least 44 px. |
| Offline-capable core learning tools | **Done** | Internet-first service worker with a saved copy for offline use. |

**Beyond the MVP, also done:** timed exams with levels, timed challenges, exam readiness, study streak, IV fluids (7 jobs), drug drips, weight-based dose and safe dose check, child dose rules (Young, Fried, Clark, body surface area), "Which formula do I use?" problem solver, multi-step questions, half-life and temperature. Details in section 7.

## 5. Roadmap (new numbering, adopted in v4)
The v3 numbers (V2 exam preparation, V3 intelligent learning, V4 nursing platform) are retired. Finished v3 items now sit in V1. Unfinished v3 items have moved to the version shown.

| Version | Theme | Contents | Status |
|---|---|---|---|
| **V1** | Nursing calculation foundation | Everything in section 4 and section 7, plus (build 0.27.4) saved items in Professional mode, sharing answers and scores on WhatsApp, and an optional daily study reminder. Still to do (small, any time): achievements, mock papers from licensed past questions | **Done** (achievements and mock papers Not started) |
| **UI redesign** | Approved design system v1.0 (community-first, learning-balanced) | Design tokens and components (R1, done in 0.28), app shell with desktop sidebar and phone tabs Home · Calculate · Learn · Practice · Me (R2), Home dashboard (R3), learning screens in the new layout (R5, R6). Rules in `docs/DESIGN_SYSTEM.md`, plan in `docs/UI_REDESIGN_PLAN.md` | **In progress** |
| **V1.5** | Visual learning and reconstitution | Reconstitution calculator and lesson, dilution calculator and lesson, drawn training labels (vials, ampoules, powders, diluents), tap-to-explain label reading, syringe fill picture, visual library, label-reading questions, safety checkpoints | After the redesign |
| **V2** | Nursing and Pharmacy modes | One account, several disciplines, a discipline switcher, separate dashboards, progress, saved items and mistakes per discipline, shared calculators and lessons where they fit. Pharmacy first content: pharmaceutical calculations (percentage strength, ratio strength, alligation, mass and volume), dosage forms, dispensing basics, medication safety | Not started. Starts after V1.5, and pharmacy content starts only once a pharmacist reviewer agrees |
| **V2.5** | Interactive Clinical Learning and Simulation (ICLS) | Shared step engine, then the **Medication Preparation Lab** as the first full simulation. Then equipment assembly, first aid, CPR and AED learning, clinical decision scenarios, dispensing simulations | Not started |
| **V3** | Clinical scenario games and learning intelligence | Virtual patients, branching scenarios, scoring and feedback, adaptive difficulty, weak-topic recommendations. AI tutor and AI explanations, AI question drafts and question scanning, all with human review | Not started |
| **V4** | More disciplines and subjects | Midwifery mode (maternal and newborn care, labour and delivery scenarios), Medical Laboratory Science, more nursing subjects (pharmacology, clinical skills, anatomy and physiology, medical-surgical, community, mental health). Each needs its own short PRD, curriculum check and reviewers | Not started |
| **V5** | Tutors and institutions | Tutor accounts, classes, assignments, quizzes, reports, school dashboards | Not started |
| **V6+** | Community, careers, regions | Moderated study groups, career and professional development resources, Nigeria, Sierra Leone, Liberia, The Gambia after local review | Not started |

**Priority rules**
1. Working features must not break. Every build keeps all tests passing.
2. Nursing stays the foundation.
3. Build one complete experience at a time, never several half-built ones.
4. Shared parts (discipline setup, step engine) are designed once and reused.
5. Every new discipline needs its own reviewers before its content is published.
6. A feature is finished only when it works on a phone, offline where it should, is tested, is documented, and its content is reviewed.

## 5A. V1.5 Visual learning and reconstitution (after the UI redesign)
**Reconstitution** (a powder made into a liquid). Not yet in the app. Students learn what it is and why some medicines need it, read a drawn training label, find the diluent and the volume to add from the product information, work out the resulting strength and the volume to draw up, and spot missing or unsafe information.
- Strength after mixing = Amount of drug in the vial ÷ Final volume. Where the label gives a final volume larger than the diluent added (the powder takes up space), the final volume from the label is used.
- Volume to draw up = Desired dose ÷ Strength after mixing.
- As with every calculator, the student types the numbers from the label. The app never supplies a diluent, a volume or a dose.

**Dilution.** The difference from reconstitution, stock strength, final strength, final volume. Stock strength × Stock volume = Final strength × Final volume, written in full words. Never one universal method for every medicine.

**Visual learning.** Drawn (SVG) training labels for fictional medicines, each marked "Training only". Tap a part of the label (name, strength, volume, diluent, expiry, batch) for an explanation. A syringe picture that shows how far to fill for an answer. A visual library of vials, ampoules, powders, syringes, giving sets and dosage forms, each with a caption and a text description for screen readers. Pictures support the written steps; they never replace them. No photographs of real products and no copies of real labels.

## 5B. V2 Nursing and Pharmacy modes
- At onboarding, and later from the Me screen, the user picks one or more disciplines: Nursing, Pharmacy. Midwifery and Medical Laboratory Science show as "coming later".
- A switcher changes the active discipline. Switching never creates a new account, deletes progress or mixes results.
- Each discipline has its own home, tabs, lesson list, question topics, progress, saved items and mistakes. Calculators and lessons that apply to both (unit conversion, the dose formula, medication safety, label reading) are shared, not copied.
- Pharmacy is a full discipline, not extra nursing lessons. First content: pharmaceutical calculations (percentage strength by weight in volume, weight in weight and volume in volume, ratio strength, alligation, dilution, mass and volume, quantity to dispense), dosage forms, prescription reading, labelling and counselling basics, medication safety. Later: pharmacology, pharmaceutics, compounding principles.
- The existing Professional mode stays. It is a level of content, not a discipline.
- **Open question:** whether the brand stays "NurseDose GH" once pharmacy and other disciplines arrive. To decide before V2 is released.

## 5C. V2.5 Interactive Clinical Learning and Simulation (ICLS)
**Principle:** don't just learn the procedure. Understand it, practise it, make decisions and learn from the outcome.

**Shared step engine (decided 9 December 2026):** one engine runs every simulation. It is designed as a shared part from the start, but only the first simulation is built at first. It grows from the multi-step question code already in the app (parts, each checked, with steps and feedback). It handles loading a scenario, steps, choices, ordering tasks, numbers checked by the tested calculators, safety checkpoints, scoring, feedback that explains why an answer is wrong, and a completion report.

**First flagship: Medication Preparation Lab.** Read a fictional medication order, inspect the training vial and label, find the product instructions, choose equipment, do the preparation steps in order, complete the calculation, spot the safety issues, get a detailed report.

**Then:** equipment identification and assembly, first aid (bleeding, burns, choking, fractures, recognising emergencies), CPR and AED learning (adult, child, infant; hand position, compression timing), clinical decision scenarios, pharmacy dispensing simulations.

**Three levels of learning (must be stated in the app):**
| Level | What it can show |
|---|---|
| Visual demonstration | Understanding of a procedure |
| Interactive simulation | Knowledge and decisions in a pretend setting |
| Hands-on practical training | Real skill, under supervision |

The app must never present a finished simulation (CPR, medication preparation or delivery) as proof of competence or certification. CPR and first aid must follow current recognised resuscitation guidance and be reviewed by a certified instructor. Maternal and newborn scenarios need midwifery review. The virtual version never replaces practice on a manikin.

## 5D. Product pillars
1. Clinical knowledge and lessons.
2. Pharmaceutical and clinical calculations.
3. Visual learning.
4. Interactive clinical simulation.
5. Assessment and learning intelligence.

## 6. Student feedback round 1 (November 2026)
A student named three calculation difficulties. Each was researched and built.

| Difficulty | What we found | What was built |
|---|---|---|
| **Infusion time and hours** | Time = volume ÷ rate. The common slip is treating the decimal part of an hour as minutes (6.75 h is 6 h 45 min, not 6 h 75 min). Textbooks also teach reporting the finish time. | IV "How long" mode now takes an optional start time and gives the **finish time** on the 24-hour clock, including past midnight. New **hours and minutes converter** both ways, with steps. Formula cards added. |
| **Converting mg to ml** | There is no direct conversion. mg measures weight, ml measures volume, so the **strength** (mg per ml) is needed. Volume = dose ÷ strength. Percentages convert as x% = x × 10 mg per ml. | New **mg and ml converter** in both directions. Strength from the label (for example 250 mg in 5 ml) or as a percentage. The units converter refuses mg to ml and explains why. Formula cards added. |
| **Using weight to calculate dose** | Convert weight to kg (lb ÷ 2.2, g ÷ 1000). Dose = dose per kg × kg. For mg/kg/day, divide the daily amount between the doses. Then change mg to ml or tablets with the strength. Comparing with a recommended range or maximum is standard practice. | New **Weight-based dose** screen: weight in kg, lb or g, per dose or per day, optional change to ml or tablets, and an optional **maximum dose that the student types in** (the app does not know drug maximums, so it never suggests one). Warns if the answer exceeds the typed maximum. Formula card added. |

**Research basis:** overseas open teaching materials were used to check method and wording, for example OpenStax Clinical Nursing Skills (Dosing), the Wisconsin Technical College System nursing dosage calculations book, Open RN Nursing Skills (IV Completion Time), BCcampus Nursing Numeracy, the York St John University dosage-per-kg factsheet, the University of Essex drug calculations workbook and the RCN Safety in Numbers pages. The app's formulas are standard arithmetic.

**Still to confirm with a Ghanaian tutor:** whether Ghana exams use 2.2 for pounds to kg, which drop factors are common on Ghana giving sets, and whether exams expect the finish time. **24 practice and exam questions** were drafted for these topics (8 weight-based, 8 mg and ml, 8 IV and time). Each carries hints for the common wrong answers, such as forgetting to change pounds to kg, treating 0.75 hour as 75 minutes, or reading 2% as 2 mg per ml. Listed in the tutor review addendum and **approved** in December 2026.

## 6A. Review round 1: tutor and pharmacist (December 2026)

**Outcome (6 December 2026):** the reviewers confirmed the formulas, lessons and questions are right. All content is now marked approved. Rule from the review: write formulas in full words (Ordered, Stock, Volume, Desired, Have, Quantity), never as letters such as S or D/H. Units like mg, ml and kg stay as they are.
Three reviews came back. The first two asked for deeper practice and local wording. A practising pharmacist added how these calculations are done in the field in Ghana. Items are **Planned** unless marked **Done**. Items marked "needs Ghana input" wait for the materials listed under "Needs Ghana input" in `docs/ROADMAP.md`.

| Feedback | Plan | Needs Ghana input |
|---|---|---|
| 3 to 4 questions per lesson is a good start, but students need much more practice after a lesson | **Done (0.19):** "Practise this lesson" after every lesson: 5 questions with fresh numbers (2 easy, 2 intermediate, 1 difficult) on that lesson's topic | No |
| Easy, intermediate and more difficult questions | **Done (0.19):** every question has a level, worked out from what makes it harder (unit conversion, decimals, per-day doses, pounds or grams, drops, minutes). A tutor can set a level by hand. Students choose a level, and after a strong score the app offers the next level up | Tutor to confirm what counts as easy or hard |
| Randomized questions | **Done (0.19):** "Fresh numbers" makes new questions from the bank. The medicine, its stock strength and its dose per kg stay the same; only the ordered amount, weight, volume or time changes, so the app never invents a dose rule. Answers are worked out by the calculators and kept to sensible numbers (whole or half tablets, at most 2 decimal places) | No |
| Timed challenges | **Done (0.19):** timed challenge per topic and level (2 to 3 minutes), as many as you can with fresh numbers, best score kept on the phone | No |
| Repeat wrong answers until mastered | **Done (0.19):** Mastery mode: a missed question comes back two questions later and must be answered right twice. Exam and practice results offer "Master the ones I missed". The Mistakes screen shows how many questions are mastered in each topic (0.20) | No |
| Use the words students are taught in class | **Done for now:** both names are shown (Ordered ÷ Stock × Volume, also written Desired ÷ Have × Quantity) in the calculator steps, lesson 2 and the formula cards. A separate setting was dropped as unnecessary | **Yes**: which is taught, so the main wording can match |
| Ratio and proportion is how many students and pharmacists actually solve these | **Done (0.20):** an "Another way: ratio and proportion" step in every calculator answer (dose, IV rate, drops per minute, time, weight-based, mg and ml) and a worked example in lesson 2 | Confirm the layout taught (for example 250 mg : 5 ml = 150 mg : x) |
| Weight-based dosing is mostly paediatric. Adults often use an estimated weight, sometimes ideal body weight (IBW) | A lesson on why doses depend on weight. Helpers for **ideal body weight** and **adjusted body weight**. An estimated-weight helper once the Ghana method is confirmed | **Yes**: which IBW formula, and how weight is estimated for children and for adults |
| The drop factor comes from the bag or giving set and varies, but the formula is the same | **Done:** an "Other" drop factor so any value on the packet can be typed | No |

**Ideal body weight (Devine):** male = 50 kg + 2.3 kg for each inch over 5 feet. Female = 45.5 kg + 2.3 kg for each inch over 5 feet. In centimetres, add about 0.91 kg for each cm over 152.4. **Adjusted (dosing) weight** = IBW + 0.4 × (actual weight − IBW), and if the actual weight is below IBW, use the actual weight. The formula is unreliable below 5 feet. Other formulas exist (for example Robinson and Hamwi), so the one used in Ghana must be confirmed.

## 7. Platform features built (beyond the core list)
| Feature | Status | Notes |
|---|---|---|
| IV fluids | **Done** | ml per hour, drops per minute (drop factor 10, 15, 20, 60), time to finish with optional start time. |
| Practice mode | **Done** | Choose topic, level (Any, Easy, Intermediate, Difficult) and style: 10 questions, Mastery, or Timed challenge. Optional fresh numbers. Hints for common mistakes, results by type and by level, "Master the ones I missed", "Try the next level". Works for every question kind. |
| Exam mode | **Done** | 90 seconds per question, jump grid, auto-submit, score, weak areas and common mistakes (now including weight, strength and time mistakes), review with steps, resume after reload. |
| Opening animation, mascot "Dosi", onboarding | **Done** | Original mascot design. Splash shows the product line. Intro can be replayed from About. |
| Student and Professional modes | **Partly** | Self-declared, no verification. |
| Sources screen | **Done** | Ghana STG (7th edition, 2017), Essential Medicines List (2017), FDA registry and recalls pages, marked "not yet used in app content". |
| About screen | **Done** | Product description, philosophy and "what is coming". |
| Navigation | **Done** | Chat-app style layout. **Bottom tabs**: Calculate, Learn, Practice, Progress, Me (Professional mode: Calculate, Reference, Me). **Chips under the header** switch screens inside a tab (Calculate: Dose, Weight, IV, Convert. Learn: Lessons, Formulas, Reference. Practice: Practice, Exam, Questions. Progress: Progress, Saved, Mistakes). **Me** is a settings-style list: profile card, Mode, Account, Backup, Install, Sources, About, Replay the intro. The **side menu is a Browse index**: jump straight to a lesson, a question topic or a formula group. The tab bar hides while the keyboard is open. |
| Saved items | **Done (0.20)** | Star a lesson, formula or question. The Saved screen (Progress tab) opens them again offline and can practise saved questions. Kept on the phone and, when signed in, backed up to the account (0.21). |
| Mistake history | **Done (0.20)** | Every wrong answer in Practice and Exam mode goes to My mistakes, with what you typed, the answer and the steps. "Master my mistakes" runs Mastery mode; a question leaves the list once it is right twice. Backed up to the account when signed in (0.21). |
| Exam mode levels | **Done (0.21)** | Exam mode has the same level choice and Fresh numbers switch as Practice mode. Exams with fresh numbers still resume after a reload. |
| Study streak and exam readiness | **Done (0.21)** | My progress shows days in a row with a practice round or exam, and Exam readiness: the average accuracy across the 6 topics over the last 3 sets each, in the last 30 days (untried topics count 0), with a button to practise the weakest topic. Described as a guide, not a predicted mark. |
| Reliable updates | **Done (0.23)** | When online, the app always loads the newest page, scripts and data (internet first, saved copy only offline), so an update never mixes old and new files. A file that fails to load shows a notice with a reload button. Number boxes accept a comma or a point for decimals. |
| Ghana textbook wording | **Done (0.24)** | A Ghana nursing school textbook (page 44) uses D/H × Q: Desired dose, Dose on hand, Quantity. The app now writes this in full words as the main formula: Desired dose ÷ Dose on hand × Quantity (tablets and capsules: Desired dose ÷ Dose on hand), with Ordered ÷ Stock × Volume as "also called". Calculator labels, steps, hints, questions, formulas and lesson 2 updated. |
| Child dose rules | **Done (0.24)** | From the same textbook: Young’s rule (Child dose = Age in years ÷ (Age in years + 12) × Adult dose) and Clark’s rule (Child dose = Weight in pounds ÷ 150 × Adult dose, 1 kg = 2.2 pounds). New calculator screen (Calculate tab, Child chip), lesson 9, formulas f21 and f22, 8 questions (topic "Child dose rules" in Practice, Exam, fresh numbers and readiness, now 7 topics). Every answer carries a note that these rules are for class and exams and that ward doses come from the dose per kg. |
| Study guide match | **Done (0.25)** | Built from the Garden City University College "Dosage Calculation – Study Guide" (Y. Obirikorang, Department of Nursing and Midwifery). Every worked example in the guide is reproduced by the app and checked by automatic tests. |
| Child dose rules, full set | **Done (0.25)** | Young (1–12 years), Fried (under 1 year: Age in months ÷ 150 × Average adult dose), Clark (pounds ÷ 150, or kg ÷ 68), and body surface area: BSA = √(kg × cm ÷ 3600) or √(pounds × inches ÷ 3131), Child dose = BSA ÷ 1.73 × Average adult dose, Dose = Dose per m² × BSA. Feet and inches, metres and mixed units handled. |
| Safe dose check | **Done (0.25)** | Weight screen, second part. The student types the safe range from the drug reference; the app works out the range for the weight, per day and per dose (24 ÷ hours between doses), changes the order to the same unit, compares, and says within, below or above (and checks an optional daily maximum). The app still never supplies a dose or a range. |
| More IV jobs and drug drips | **Done (0.25)** | IV screen: drops per minute from ml per hour (× drop factor ÷ 60), volume given from ml per hour or from drops per minute, time from drops per minute. Drug drips part: pump rate in ml per hour from a dose in units, mg or mcg, per hour or per minute, per kg or not; and the dose being given from a pump rate, with per kg per hour. Rounded to the nearest tenth for pumps. |
| Units from the conversion table | **Done (0.25)** | Grains (1 grain = 60 mg; 15 grains = 1 g, with a note that the two rules differ), cc, microlitres, teaspoons, tablespoons, ounces, cups, with a reminder to use an oral syringe. |
| Rounding rules | **Done (0.25)** | The guide's rules are taught in lesson 13 (nearest tenth, whole drops, a zero before the point, no trailing zeros, commas from 1,000, always the unit). Practice and Exam mark an answer rounded to the nearest tenth as correct. |
| Which formula do I use? | **Done (0.26)** | Problem solver on the Calculate tab (chip and a shortcut on the dose calculator). Step 1: what the question asks (8 choices). Step 2: what it gives. Result: the formula in full words, why it fits, a "watch out", an example, and buttons to open the right calculator already set to the job and to read the lesson. A search box finds the tool from words such as heparin, pounds or months. 22 paths, all tested. |
| Clark’s rule check | **Done (7 Dec)** | Both versions are published: pounds ÷ 150 and kg ÷ 68 (StatPearls). Ghana’s Standard Treatment Guidelines (7th edition, 2017) do not use Clark’s rule; they give children’s doses per kg, with a weight-for-age table. The app teaches both versions for exams and points to the STG for ward practice. |
| Multi-step questions | **Done (0.27)** | Questions in parts (a), (b), (c), as in the study guide exercises (for example: highest safe dose, then ml per dose, then the total over 48 hours). Practice mode asks one part at a time, checks each part, shows its steps, and gives the right answer to carry into the next part. The question counts as right only when every part is right. Kept out of Exam mode and timed challenges, which take one answer per question. |
| Half-life and temperature | **Done (0.27)** | Half-life tab in Convert: number of half-lives = time ÷ half-life, then the dose halved that many times (or the power formula for part half-lives), with mixed time units. °C and °F in the unit converter: °F = (°C × 9 ÷ 5) + 32. Lesson 14, 2 formulas, questions with fresh numbers. |
| Install help | **Done** | iPhone and Android steps, one-tap install on Android. |

## 8. Non-functional requirements
| Requirement | Status | Notes |
|---|---|---|
| Fast on low-end Android | **Partly** | Light page, no web fonts, older-phone fallbacks. Not yet timed on a real low-end phone. Pictures must be drawn (SVG) and small, so the app stays light on data. |
| No patient data stored | **Done** | No patient data anywhere. Scenario patients are always fictional. |
| Secure authentication | **Done** | Supabase email sign-in with row-level security. Dashboard setup still to do. |
| Offline-first with graceful errors | **Done** | Offline content shows its build number. |
| Accessibility | **Done** | Keyboard use, focus handling, contrast checked. Every picture needs a text description. |

## 9. Technical architecture
Summary only; the full plan is in `docs/ARCHITECTURE.md`.

| Area | Built | Notes |
|---|---|---|
| Frontend | Progressive web app (plain HTML, CSS, JavaScript) | One build for iPhone and Android. No framework, and no rewrite planned. |
| Hosting | GitHub Pages | Repository Ikesons54/nursedose-gh. |
| Offline | Service worker (cache nursedose-v23) | Internet first for app files; saved copy offline. |
| Content | Bundled JSON (`data/`) | Questions have a **kind** (dose, weight, mgml, unit, time, iv, child, safe, drip, halflife, arith, multi). From V2 each item also lists its **disciplines**; from V1.5 pictures live in `data/visuals/` with captions and review status. |
| Logic | Small tested modules (`js/`) | Calculators stay separate from screens. New: reconstitution and dilution (V1.5), discipline setup (V2), step engine (V2.5). |
| Backend | Supabase project "NurseDose" (London) | Updates 001 to 003 applied. Planned: 004 (reconstitution topic), 005 (disciplines: memberships, active discipline, a discipline column on results and saved items). |
| Tests | Over 320 automated checks in 17 test files | Every new calculator gets tests before its screen is built. |

## 10. Accounts and progress (built, setup pending)
**Built:** optional accounts on Supabase. Email sign-up and sign-in, password reset, a name and mode saved to the profile, automatic backup of scores (with topic scores), saved items, mistakes and mastered counts, all merged onto a new phone. The app stays fully usable without an account and offline. From V2, progress is kept per discipline.

**Security (tested):** row-level security on every table. People see only their own rows, cannot change their own plan or verified status, cannot write for others, and signed-out visitors see nothing.

**Still to do before real students sign up:**
1. In the Supabase dashboard: set the Site URL and Redirect URL, choose whether email confirmation is on, add a custom email (SMTP) provider (see `docs/supabase/README.md`).
2. Move the project to a paid plan before a public launch.
3. Take advice on Ghana's Data Protection Act (2012) and publish a short privacy notice.
4. A button to delete the whole account (needs a small server function).
5. A professional verification screen.

## 11. Monetisation
**Not yet implemented.** Freemium:
- **Free:** calculators, formula library, selected lessons and visuals, limited practice.
- **NurseDose Plus:** full question banks, exams, progress analytics, all visual lessons and simulations, offline packs. Suggested 15 to 30 cedis a month.
- **Discipline packs:** Nursing pack, Pharmacy pack, later packs.
- **Institutions (V5):** tutor accounts, classes, assignments, reports.

Prices must be tested with Ghanaian students first. Needs accounts and a payment route (for example mobile money) first.

## 12. Risks and mitigation
| Risk | Mitigation | Status |
|---|---|---|
| Content accuracy | Tutor and pharmacist review; every worked example re-checked by tests; new content marked Draft until reviewed (`docs/CONTENT_GOVERNANCE.md`) | Round 1 approved. 41 Draft questions waiting. |
| Clinical safety | Learning-aid wording, backwards check on every answer, the app never suggests doses, ranges, diluents or volumes (the student types them), ward notes, fictional training labels only | In place, extended for V1.5 |
| Review bottleneck | Each new discipline brings its own reviewer before content is published; one discipline at a time | New in v4 |
| Doing too much at once | One complete experience at a time; day-by-day plan in `docs/ROADMAP.md` | New in v4 |
| Simulation mistaken for competence | The three-levels table shown in the app; no certificates; CPR and first aid reviewed by a certified instructor | New in v4 |
| Images and copyright | Drawn fictional labels only, no photos of real products, a source and licence recorded for every picture | New in v4 |
| Brand fit for other disciplines | Name decision before V2 is released | Open |
| Partial uploads | Internet-first service worker, failed-file notice, a full file list per update | In place |
| Low adoption | Campus ambassadors, pilot with a few students | Not started |
| Source and licensing | Sources screen credits the Ghana textbook and the Garden City study guide; questions in the app's own words | Started |
| AI features (V3) | Human review of generated or scanned questions; AI never does the arithmetic | Not started |

## 13. Success measures
- Active learners per discipline, lessons completed, practice sessions, return visits, offline use.
- Content quality: review completion, reported errors, question accuracy, student feedback.
- Completion percentages are learning measures, never a measure of clinical competence.

## 14. Next steps
1. Approve these documents, then start V1.5 Day 1 in `docs/ROADMAP.md` (reconstitution calculator).
2. Tutor review round 2: the 41 Draft questions, the automatic levels, Clark's rule with kg, the two grain rules.
3. Find a pharmacist reviewer for V2 Pharmacy content (the round 1 pharmacist may agree).
4. Supabase dashboard setup, then a delete-my-account button.
5. Test on a real phone (iPhone Safari and Android), then a pilot with a few students.
