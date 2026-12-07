# NurseDose GH: Product Requirements Document (v3)

**Product line:** Calculate. Understand. Practice. Improve.
**Company:** Frameworks x+ (FWXplus). Powered by FWXplus.
**Version:** v3, updated 7 December 2026. App build 0.27. Hosted on GitHub Pages (0.25 live on 7 December 2026).

> v3 adopts the new product definition and roadmap (V1.5 to V6+), keeps the v2 status tracking, and adds the first student feedback round. Status labels: **Done**, **Partly**, **Not started**.

---

## 1. Product summary
NurseDose GH is a mobile-first nursing education platform for Ghanaian nursing and midwifery students. It helps them learn, practise and master medication and drug calculations.

It combines step-by-step calculation tools, structured lessons, practice questions, formula references, progress tracking and exam preparation in one accessible experience. It is offline-first and built to grow from a focused medication-calculation tool into a broader nursing education platform.

**Philosophy:** the goal is not simply to give answers, but to help students understand the reasoning behind each calculation and gain confidence through structured practice. *Built for nursing students. Designed to grow into a nursing education ecosystem.*

## 2. Problem statement
Nursing students in Ghana struggle with drug dosage calculations, unclear explanations, a lack of structured practice, offline learning limits and high failure rates in exams and practicals. Today they rely on PDFs on WhatsApp, data-heavy videos, and foreign apps that do not match Ghana exams.

## 3. Target users
- **Primary:** nursing students (Level 100 to 400), midwifery students, community health nursing students.
- **Secondary:** nursing tutors and schools (V5).
- **Scope note (changed in v3):** the product definition now centres on nursing and midwifery students. A self-declared **Professional mode** was built earlier and stays as it is. **Pharmacy mode** and the wider "whole health sector" vision from v2 move to V6+ (professional development) and are **not being built now**. Verified professional access is a long-term item.

## 4. Core MVP
| Core MVP item | Status | Notes |
|---|---|---|
| Medication dose calculator | **Done** | Desired dose ÷ Dose on hand × Quantity (the Ghana textbook D/H × Q, written in full words), also called Ordered ÷ Stock × Volume. g, mg and mcg conversion. Every answer also shows ratio and proportion. |
| Tablet, liquid and injection calculations | **Done** | Tablets and capsules: Desired dose ÷ Dose on hand. |
| Step-by-step explanations | **Done** | Every step has a plain-English "why", and a "check it makes sense" step that works backwards. |
| Unit conversion tools | **Done** | mg and ml (with strengths and percentages), units (kg, g, mg, mcg, lb, grains, L, ml, cc, µL, teaspoons, tablespoons, ounces, cups, °C, °F), hours and minutes, half-life. |
| Medication calculation lessons | **Done** | **14 lessons** (86 pages): units, the dose formula, hours and minutes, IV rate and time, drops per minute, mg and ml, weight-based doses, child dose rules, body surface area, safe dose, drug drips, rounding rules, half-life, temperature and multi-step questions, and checking an answer. Each ends with "Practise this lesson". |
| Practice question bank | **Done** | **111 questions** in 7 topics, including 6 multi-step questions answered part by part; 70 approved, 41 Draft awaiting tutor review. Fresh-number versions of every question, at three levels. |
| Formula library | **Done** | **33 formulas** in four groups, searchable, each with a checked worked example. Written in full words, with no letter abbreviations. |
| Mistake review | **Done** | Practice and Exam show what was missed, with hints and steps. My mistakes keeps a history; "Master my mistakes" runs Mastery mode. |
| Bookmarks | **Done** | Saved items: star lessons, formulas and questions (Saved screen, Progress tab). |
| Basic learning progress | **Done** | My progress: study streak, exam readiness, lessons done, averages, accuracy by topic, common mistakes, recent results. On the device and backed up to the account. |
| Mobile-first responsive interface | **Done** | Tested from 320 px wide, light and dark mode, tap targets at least 44 px. |
| Offline-capable core learning tools | **Done** | Service worker: internet first for app files (so updates never mix), saved copy when offline. |

## 5. Roadmap
| Version | Theme | Items and status |
|---|---|---|
| **V1.5** | Learning improvements | Expanded question bank (**Done**: 100 questions plus fresh numbers). Advanced mistake review (**Done**: mistake history and Mastery mode). Search and filtering (**Partly**: formula search, question filters by topic and level). Personalised practice recommendations (**Partly**: readiness points to the weakest topic; Exam mode shows weak areas). |
| **V2** | Exam preparation | Timed exams (**Done**). Timed challenges per topic (**Done**). Mock examinations (**Partly**: mixed exam with levels; no official mock papers). Exam readiness score (**Done**). Advanced progress analytics (**Partly**). Study streaks (**Done**); achievements (Not started). |
| **V3** | Intelligent learning | Advanced medication calculations (**Done**: IV fluids, drug drips, weight-based, safe dose, child dose rules and BSA). "Which formula do I use?" helper (**Done**, 0.26). AI nursing tutor, AI explanations, AI question generation, question scanning with user verification (Not started). |
| **V4** | Nursing education platform | Pharmacology, clinical skills, anatomy and physiology, medical-surgical, community health, maternal and child health, mental health nursing, legally licensed or authorised past-question resources (Not started). |
| **V5** | Tutor and school platform | Tutor dashboards, student management, assignments, quizzes, class analytics, school dashboards (Not started). |
| **V6+** | Nursing ecosystem | Study groups, learning communities, career resources, professional development, country-specific curricula, West Africa expansion (Not started). |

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
Three reviews came back. The first two asked for deeper practice and local wording. A practising pharmacist added how these calculations are done in the field in Ghana. Items are **Planned** unless marked **Done**. Items marked "needs Ghana input" wait for the materials listed in section 13.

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
| Fast on low-end Android | **Partly** | Light page, no web fonts, older-phone fallbacks. Not yet timed on a real low-end phone. |
| No patient data stored | **Done** | No patient data anywhere. With an account: email, name, mode, scores, saved items and mistakes only. |
| Secure authentication | **Done** | Supabase email sign-in with row-level security. Dashboard setup (Site URL, email) still to do. |
| Offline-first with graceful errors | **Done** | |
| Accessibility | **Done** | Keyboard use, focus handling, contrast checked in light and dark. |

## 9. Technical architecture
| Area | Built | Notes |
|---|---|---|
| Frontend | Progressive web app (HTML, CSS, JavaScript) | One build for iPhone and Android. Store apps can wrap it later. |
| Hosting | GitHub Pages | |
| Offline | Service worker (cache version 21) | Internet first for the page, scripts and data; the saved copy is used offline. Icons saved first. |
| Content | Bundled JSON (`data/`) | Questions, formulas, lessons, sources. Questions have a **kind** (dose, weight, mgml, unit, time, iv, child, safe, drip, halflife, arith, multi), and each can list "trap" wrong answers with their own hints, so the question bank can grow without new code. |
| Logic | Small tested modules (`js/`) | Calculator, IV, drip, weight, safe dose, child dose (Young, Fried, Clark, BSA), convert, grader, exam logic, drills (levels, fresh numbers, mastery), results, saved items. Screens are separate from logic. |
| Backend | **Supabase project "NurseDose"** (London) | Database updates 001 (accounts), 002 (saved items, mistakes, topic scores) and 003 (child topic) applied and security-checked (`docs/supabase/`). The app talks to it over plain web requests with the publishable key only. |
| Tests | **Over 320 automated checks across seventeen test files**: every study-guide and textbook worked example, 86 lesson calculations, over 3,000 fresh-number questions, and a pretend-internet test of every sign-in and backup request. Plus real-browser tests at phone sizes with a pretend Supabase. | |

## 10. Accounts and progress (built, setup pending)
**Built:** optional accounts on Supabase. Email sign-up and sign-in, password reset, a name and mode saved to the profile, automatic backup of scores (with topic scores), saved items, mistakes and mastered counts, all merged onto a new phone. The app stays fully usable without an account and offline. No patient data.

**Security (tested):** row-level security on every table. People see only their own rows, cannot change their own plan or verified status, cannot write for others, and signed-out visitors see nothing.

**Still to do before real students sign up:**
1. In the Supabase dashboard: set the Site URL and Redirect URL to the live app address, choose whether email confirmation is on, and add a custom email (SMTP) provider (see `docs/supabase/README.md`).
2. Move the project to a paid plan before a public launch (free projects pause when unused).
3. Take advice on Ghana's Data Protection Act (2012) and publish a short privacy notice.
4. A button to delete the whole account (needs a small server function).
5. A professional verification screen (the table exists; approvals are done by hand in the dashboard).

## 11. Monetisation
Unchanged and **not yet implemented**. Free: calculators, formula library and limited practice. Premium: full question bank, exams, progress and offline packs. Suggested 15 to 30 cedis a month. Needs accounts and a payment route first.

## 12. Risks and mitigation
| Risk | Mitigation | Status |
|---|---|---|
| Content accuracy | Tutor and pharmacist review; every worked example re-checked by tests; new content marked Draft until reviewed | Round 1 approved. 31 Draft questions waiting. |
| Clinical safety | Learning-aid wording, backwards check on every answer, the app never suggests doses or safe ranges (the student types them), ward notes on Young, Fried and Clark | In place |
| Partial uploads | Internet-first service worker, a notice when a file fails to load, and a full file list for each update | In place |
| Low adoption | Campus ambassadors, pilot with a few students | Not started |
| Source and licensing | Sources screen credits the Ghana textbook and the Garden City study guide; questions in the app's own words; licensed past questions only (V4) | Started |
| AI features (V3) | Human verification of scanned or generated questions, clear AI labelling | Not started |
| Professional access | Verification before any "strictly professional" claim | Deferred |

## 13. Next steps
1. **Check the live site shows v0.25** after the 7 December upload, and test it on a real phone (iPhone Safari and an Android phone).
2. **Tutor review round 2:** the 31 Draft questions (list in `docs/ROADMAP.md`), the automatic levels, Clark’s rule with kg (÷ 68 or pounds ÷ 150) and the two grain rules.
3. **Next build:** saved items in Professional mode, WhatsApp result card, optional study reminder.
4. **Supabase dashboard setup** (Site URL, email confirmation, custom email), then a delete-my-account button.
5. **Pilot** with a few real students, then measure.
