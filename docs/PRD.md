# NurseDose GH: Product Requirements Document (v3)

**Product line:** Calculate. Understand. Practice. Improve.
**Company:** Frameworks x+ (FWXplus). Powered by FWXplus.
**Version:** v3, updated 4 December 2026. App build 0.18, live on GitHub Pages.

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
| Medication dose calculator | **Done** | Ordered ÷ Stock × Volume, with g, mg and mcg conversion. |
| Tablet, liquid and injection calculations | **Done** | |
| Step-by-step explanations | **Done** | Every step has a plain-English "why", and a "check it makes sense" step that works backwards. |
| Unit conversion tools | **Done** | New: Convert units screen with **mg and ml** (needs the strength, including percentages), **units** (kg, g, mg, mcg, lb, L, ml, hours, minutes) and **hours and minutes**. |
| Medication calculation lessons | **Done** | **8 short lessons** (48 pages): units, the dose formula, hours and minutes, IV flow rate and time, drops per minute, mg and ml, weight-based doses, and checking an answer. Each has ideas, worked examples, common mistakes, "check yourself" questions, then buttons to try the tool and practise. All Draft. |
| Practice question bank | **Partly** | **54 questions**: 30 dose questions (tablets, syrups, injections) and 24 for the student-requested topics (weight-based, mg and ml, IV and time). All marked **Draft** until the tutor reviews them. |
| Formula library | **Done** | 20 formulas in four groups, searchable, each with a worked example. All Draft. |
| Mistake review | **Partly** | Practice and Exam mode show what was missed, with hints and steps. No saved history yet. |
| Bookmarks | **Not started** | |
| Basic learning progress | **Done** | **My progress** screen: lessons done, exams and practice rounds with averages, accuracy by topic, most common mistakes, and recent results. Saved on the device, and backed up to the account when signed in. |
| Mobile-first responsive interface | **Done** | Tested from 320 px wide, light and dark mode, tap targets at least 44 px. |
| Offline-capable core learning tools | **Done** | Service worker. Tested with the network off. |

## 5. Roadmap
| Version | Theme | Items and status |
|---|---|---|
| **V1.5** | Learning improvements | Expanded question bank (Not started). Advanced mistake review (Not started). Search and filtering (**Partly**: formula search, question filters). Personalised practice recommendations (Not started; Exam mode weak areas are the first step). |
| **V2** | Exam preparation | Timed exams (**Done**, built early). Mock examinations (**Partly**: mixed 20-question exam, no official mock papers). Exam readiness score (Not started). Advanced progress analytics (**Partly**: weak areas and common mistakes per exam). Study streaks and achievements (Not started). |
| **V3** | Intelligent learning | Advanced medication calculations (**Partly**: IV fluids, weight-based doses and finish times built early). AI nursing tutor, AI explanations, question generation, question scanning with user verification (Not started). |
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

**Still to confirm with a Ghanaian tutor:** whether Ghana exams use 2.2 for pounds to kg, which drop factors are common on Ghana giving sets, and whether exams expect the finish time. **24 practice and exam questions** were drafted for these topics (8 weight-based, 8 mg and ml, 8 IV and time). Each carries hints for the common wrong answers, such as forgetting to change pounds to kg, treating 0.75 hour as 75 minutes, or reading 2% as 2 mg per ml. All are **Draft** and listed in the tutor review addendum.

## 6A. Review round 1: tutor and pharmacist (December 2026)
Three reviews came back. The first two asked for deeper practice and local wording. A practising pharmacist added how these calculations are done in the field in Ghana. All items below are **Planned**. Items marked "needs Ghana input" wait for the materials listed in section 13.

| Feedback | Plan | Needs Ghana input |
|---|---|---|
| 3 to 4 questions per lesson is a good start, but students need much more practice after a lesson | A "Practise this lesson" set after every lesson, many more questions per topic | No |
| Easy, intermediate and more difficult questions | A level on every question. Students choose a level, and the app suggests the next level up | Tutor to confirm what counts as easy or hard |
| Randomized questions | Question templates with random numbers. Answers and wrong-answer hints are worked out by the calculators, so every attempt is new | No |
| Timed challenges | Short timed sets per topic, separate from the full Exam mode | No |
| Repeat wrong answers until mastered | Mastery mode: a missed question comes back until it is answered correctly twice, and mastered topics show in My progress | No |
| Use the words students are taught in class | **Done for now:** both names are shown (Ordered ÷ Stock × Volume, also written Desired ÷ Have × Quantity, D/H × Q) in the calculator steps, lesson 2 and the formula cards. A separate setting was dropped as unnecessary | **Yes**: which is taught, so the main wording can match |
| Ratio and proportion is how many students and pharmacists actually solve these | **Started:** an "Another way: ratio and proportion" step in the dose calculator and a worked example in lesson 2. To come: IV, weight-based and converter answers | Confirm the layout taught (for example 250 mg : 5 ml = 150 mg : x) |
| Weight-based dosing is mostly paediatric. Adults often use an estimated weight, sometimes ideal body weight (IBW) | A lesson on why doses depend on weight. Helpers for **ideal body weight** and **adjusted body weight**. An estimated-weight helper once the Ghana method is confirmed | **Yes**: which IBW formula, and how weight is estimated for children and for adults |
| The drop factor comes from the bag or giving set and varies, but the formula is the same | **Done:** an "Other" drop factor so any value on the packet can be typed | No |

**Ideal body weight (Devine):** male = 50 kg + 2.3 kg for each inch over 5 feet. Female = 45.5 kg + 2.3 kg for each inch over 5 feet. In centimetres, add about 0.91 kg for each cm over 152.4. **Adjusted (dosing) weight** = IBW + 0.4 × (actual weight − IBW), and if the actual weight is below IBW, use the actual weight. The formula is unreliable below 5 feet. Other formulas exist (for example Robinson and Hamwi), so the one used in Ghana must be confirmed.

## 7. Platform features built (beyond the core list)
| Feature | Status | Notes |
|---|---|---|
| IV fluids | **Done** | ml per hour, drops per minute (drop factor 10, 15, 20, 60), time to finish with optional start time. |
| Practice mode | **Done** | 10 random questions (8 per new topic), hints for common mistakes, results, "practise the ones I missed". Works for every question kind. |
| Exam mode | **Done** | 90 seconds per question, jump grid, auto-submit, score, weak areas and common mistakes (now including weight, strength and time mistakes), review with steps, resume after reload. |
| Opening animation, mascot "Dosi", onboarding | **Done** | Original mascot design. Splash shows the product line. Intro can be replayed from About. |
| Student and Professional modes | **Partly** | Self-declared, no verification. |
| Sources screen | **Done** | Ghana STG (7th edition, 2017), Essential Medicines List (2017), FDA registry and recalls pages, marked "not yet used in app content". |
| About screen | **Done** | Product description, philosophy and "what is coming". |
| Navigation | **Done** | Chat-app style layout. **Bottom tabs**: Calculate, Learn, Practice, Progress, Me (Professional mode: Calculate, Reference, Me). **Chips under the header** switch screens inside a tab (Calculate: Dose, Weight, IV, Convert. Learn: Lessons, Formulas, Reference. Practice: Practice, Exam, Questions). **Me** is a settings-style list: profile card, Mode, Account, Backup, Install, Sources, About, Replay the intro. The **side menu is a Browse index**: jump straight to a lesson, a question topic or a formula group. The tab bar hides while the keyboard is open. |
| Install help | **Done** | iPhone and Android steps, one-tap install on Android. |

## 8. Non-functional requirements
| Requirement | Status | Notes |
|---|---|---|
| Fast on low-end Android | **Partly** | Light page, no web fonts, older-phone fallbacks. Not yet timed on a real low-end phone. |
| No patient data stored | **Done** | Nothing is collected. Mode choice and an in-progress exam are saved on the device only. |
| Secure authentication | **Not started** | Needed for progress sync and any paid plan. |
| Offline-first with graceful errors | **Done** | |
| Accessibility | **Done** | Keyboard use, focus handling, contrast checked in light and dark. |

## 9. Technical architecture
| Area | Built | Notes |
|---|---|---|
| Frontend | Progressive web app (HTML, CSS, JavaScript) | One build for iPhone and Android. Store apps can wrap it later. |
| Hosting | GitHub Pages | |
| Offline | Service worker (cache version 12) | Saves all files and data. |
| Content | Bundled JSON (`data/`) | Questions, formulas, lessons, sources. Questions have a **kind** (dose, weight, mgml, unit, time, iv), and each can list "trap" wrong answers with their own hints, so the question bank can grow without new code. |
| Logic | Small tested modules (`js/`) | Calculator, IV, weight, convert, grader, exam logic. Screens are separate from logic. |
| Backend | **Supabase project "NurseDose"** (London) | Schema applied and security-tested (`docs/supabase/`). The app talks to it over plain web requests with the publishable key only. |
| Tests | **199 automated checks across twelve test files** (including 53 lesson calculations and a pretend-internet test of every sign-in and backup request), plus real-browser tests with a pretend Supabase | |

## 10. Accounts and progress (built, setup pending)
**Built:** optional accounts on Supabase. Email sign-up and sign-in, password reset, a name and mode saved to the profile, automatic backup of practice and exam scores, and cloud scores merged onto a new phone. The app stays fully usable without an account and offline. Only email, name, mode and scores are stored. No patient data.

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
| Content accuracy | Tutor review of every question and formula | Review sheet sent, feedback awaited. New content (20 formulas, new tools) to be added to the review. |
| Clinical safety | Learning-aid wording, backwards check on every answer, the app never suggests doses or maximums | In place |
| Low adoption | Campus ambassadors, pilot with a few students | Not started |
| Source and licensing | Show source and edition, link to official pages, use only licensed or authorised past questions in V4 | Started |
| AI features (V3) | Human verification of scanned or generated questions, clear AI labelling | Not started |
| Professional access | Verification before any "strictly professional" claim | Deferred |

## 13. Next steps
1. **Review round 1 received** (tutor and pharmacist, section 6A). Collect the Ghana materials (class notes, past questions, syllabus, ward practice), then apply the changes and mark approved items. The live to-do list is `docs/ROADMAP.md`.
2. **Tutor review addendum** (24 new questions, 6 new formulas, and the questions for the tutor about Ghana practice) sent back for feedback.
3. **Lessons review:** add the 8 lessons to the tutor review, then write the next lessons (for example tablets and syrups, conversions of strengths, and paediatric safety).
4. **Supabase dashboard setup** (Site URL, email confirmation, custom email), then bookmarks, saved mistake history and a professional verification screen.
5. **V1.5:** bigger question bank, advanced mistake review, personalised practice.
6. **Pilot** with real students, then measure.
## 5. Roadmap
| Version | Theme | Items and status |
|---|---|---|
| **V1.5** | Learning improvements | Expanded question bank (Not started). Advanced mistake review (Not started). Search and filtering (**Partly**: formula search, question filters). Personalised practice recommendations (Not started; Exam mode weak areas are the first step). |
| **V2** | Exam preparation | Timed exams (**Done**, built early). Mock examinations (**Partly**: mixed 20-question exam, no official mock papers). Exam readiness score (Not started). Advanced progress analytics (**Partly**: weak areas and common mistakes per exam). Study streaks and achievements (Not started). |
| **V3** | Intelligent learning | Advanced medication calculations (**Partly**: IV fluids, weight-based doses and finish times built early). AI nursing tutor, AI explanations, question generation, question scanning with user verification (Not started). |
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

**Still to confirm with a Ghanaian tutor:** whether Ghana exams use 2.2 for pounds to kg, which drop factors are common on Ghana giving sets, and whether exams expect the finish time. **24 practice and exam questions** were drafted for these topics (8 weight-based, 8 mg and ml, 8 IV and time). Each carries hints for the common wrong answers, such as forgetting to change pounds to kg, treating 0.75 hour as 75 minutes, or reading 2% as 2 mg per ml. All are **Draft** and listed in the tutor review addendum.

## 6A. Review round 1: tutor and pharmacist (December 2026)
Three reviews came back. The first two asked for deeper practice and local wording. A practising pharmacist added how these calculations are done in the field in Ghana. All items below are **Planned**. Items marked "needs Ghana input" wait for the materials listed in section 13.

| Feedback | Plan | Needs Ghana input |
|---|---|---|
| 3 to 4 questions per lesson is a good start, but students need much more practice after a lesson | A "Practise this lesson" set after every lesson, many more questions per topic | No |
| Easy, intermediate and more difficult questions | A level on every question. Students choose a level, and the app suggests the next level up | Tutor to confirm what counts as easy or hard |
| Randomized questions | Question templates with random numbers. Answers and wrong-answer hints are worked out by the calculators, so every attempt is new | No |
| Timed challenges | Short timed sets per topic, separate from the full Exam mode | No |
| Repeat wrong answers until mastered | Mastery mode: a missed question comes back until it is answered correctly twice, and mastered topics show in My progress | No |
| Use the words students are taught in class | A setting for the notation (**Ordered ÷ Stock × Volume** or **Desired ÷ Have × Quantity, D/H × Q**) used across lessons, steps and formula cards | **Yes**: which is taught, and the default |
| Ratio and proportion is how many students and pharmacists actually solve these | A "Ratio and proportion" view beside the formula in every step-by-step answer and in the lessons | Confirm the layout taught (for example 250 mg : 5 ml = 150 mg : x) |
| Weight-based dosing is mostly paediatric. Adults often use an estimated weight, sometimes ideal body weight (IBW) | A lesson on why doses depend on weight. Helpers for **ideal body weight** and **adjusted body weight**. An estimated-weight helper once the Ghana method is confirmed | **Yes**: which IBW formula, and how weight is estimated for children and for adults |
| The drop factor comes from the bag or giving set and varies, but the formula is the same | Add an "Other" drop factor so any value on the packet can be typed | No |

**Ideal body weight (Devine):** male = 50 kg + 2.3 kg for each inch over 5 feet. Female = 45.5 kg + 2.3 kg for each inch over 5 feet. In centimetres, add about 0.91 kg for each cm over 152.4. **Adjusted (dosing) weight** = IBW + 0.4 × (actual weight − IBW), and if the actual weight is below IBW, use the actual weight. The formula is unreliable below 5 feet. Other formulas exist (for example Robinson and Hamwi), so the one used in Ghana must be confirmed.

## 7. Platform features built (beyond the core list)
| Feature | Status | Notes |
|---|---|---|
| IV fluids | **Done** | ml per hour, drops per minute (drop factor 10, 15, 20, 60), time to finish with optional start time. |
| Practice mode | **Done** | 10 random questions (8 per new topic), hints for common mistakes, results, "practise the ones I missed". Works for every question kind. |
| Exam mode | **Done** | 90 seconds per question, jump grid, auto-submit, score, weak areas and common mistakes (now including weight, strength and time mistakes), review with steps, resume after reload. |
| Opening animation, mascot "Dosi", onboarding | **Done** | Original mascot design. Splash shows the product line. Intro can be replayed from About. |
| Student and Professional modes | **Partly** | Self-declared, no verification. |
| Sources screen | **Done** | Ghana STG (7th edition, 2017), Essential Medicines List (2017), FDA registry and recalls pages, marked "not yet used in app content". |
| About screen | **Done** | Product description, philosophy and "what is coming". |
| Navigation | **Done** | Side menu with two drop-down groups (**Calculators**: dose, weight-based, convert units, IV fluids; **Question bank**: all, tablets, syrups, injections, weight-based, mg and ml, IV and time). Toolbar icons for quick links, which follow the mode (Student: calculator, lessons, practice; Professional: calculator, IV fluids, formulas). |
| Install help | **Done** | iPhone and Android steps, one-tap install on Android. |

## 8. Non-functional requirements
| Requirement | Status | Notes |
|---|---|---|
| Fast on low-end Android | **Partly** | Light page, no web fonts, older-phone fallbacks. Not yet timed on a real low-end phone. |
| No patient data stored | **Done** | Nothing is collected. Mode choice and an in-progress exam are saved on the device only. |
| Secure authentication | **Not started** | Needed for progress sync and any paid plan. |
| Offline-first with graceful errors | **Done** | |
| Accessibility | **Done** | Keyboard use, focus handling, contrast checked in light and dark. |

## 9. Technical architecture
| Area | Built | Notes |
|---|---|---|
| Frontend | Progressive web app (HTML, CSS, JavaScript) | One build for iPhone and Android. Store apps can wrap it later. |
| Hosting | GitHub Pages | |
| Offline | Service worker (cache version 12) | Saves all files and data. |
| Content | Bundled JSON (`data/`) | Questions, formulas, lessons, sources. Questions have a **kind** (dose, weight, mgml, unit, time, iv), and each can list "trap" wrong answers with their own hints, so the question bank can grow without new code. |
| Logic | Small tested modules (`js/`) | Calculator, IV, weight, convert, grader, exam logic. Screens are separate from logic. |
| Backend | **Supabase project "NurseDose"** (London) | Schema applied and security-tested (`docs/supabase/`). The app talks to it over plain web requests with the publishable key only. |
| Tests | **199 automated checks across twelve test files** (including 53 lesson calculations and a pretend-internet test of every sign-in and backup request), plus real-browser tests with a pretend Supabase | |

## 10. Accounts and progress (built, setup pending)
**Built:** optional accounts on Supabase. Email sign-up and sign-in, password reset, a name and mode saved to the profile, automatic backup of practice and exam scores, and cloud scores merged onto a new phone. The app stays fully usable without an account and offline. Only email, name, mode and scores are stored. No patient data.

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
| Content accuracy | Tutor review of every question and formula | Review sheet sent, feedback awaited. New content (20 formulas, new tools) to be added to the review. |
| Clinical safety | Learning-aid wording, backwards check on every answer, the app never suggests doses or maximums | In place |
| Low adoption | Campus ambassadors, pilot with a few students | Not started |
| Source and licensing | Show source and edition, link to official pages, use only licensed or authorised past questions in V4 | Started |
| AI features (V3) | Human verification of scanned or generated questions, clear AI labelling | Not started |
| Professional access | Verification before any "strictly professional" claim | Deferred |

## 13. Next steps
1. **Review round 1 received** (tutor and pharmacist, section 6A). Collect the Ghana materials (class notes, past questions, syllabus, ward practice), then apply the changes and mark approved items.
2. **Tutor review addendum** (24 new questions, 6 new formulas, and the questions for the tutor about Ghana practice) sent back for feedback.
3. **Lessons review:** add the 8 lessons to the tutor review, then write the next lessons (for example tablets and syrups, conversions of strengths, and paediatric safety).
4. **Supabase dashboard setup** (Site URL, email confirmation, custom email), then bookmarks, saved mistake history and a professional verification screen.
5. **V1.5:** bigger question bank, advanced mistake review, personalised practice.
6. **Pilot** with real students, then measure.
