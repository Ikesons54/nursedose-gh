# NurseDose GH: Design System

**Version:** 1.2, build 0.31 (11 December 2026). Implements the approved *Visual Design System & UI Implementation Specification v1.0* (Concept B, community-first, learning-balanced).

## 1. Files
| File | What it holds | Rule |
|---|---|---|
| `css/tokens.css` | Every colour, type size, weight, spacing step, corner radius and shadow, for light and dark | The **only** file that sets colours. Checked by `tests/tokens.test.js`. |
| `css/base.css` | Page basics: reset, typography, links, focus outline, screen-reader text, reduced motion | No screen-specific rules |
| `css/components.css` | Shared parts: buttons, inputs, cards, chips, badges, tabs, empty, error, loading and toast states | Reuse these before writing new styles |
| `css/styles.css` | Screen-specific layout only | Uses tokens; never sets its own colours |
| `css/layout.css` | App shell: sidebar rail and full sidebar, top bar actions, search panel, pop-up menus | Uses tokens; loads last |

The five files load in that order in `index.html`. The older names (`--green`, `--paper`, `--ink`, `--muted`, `--line`, `--card`, `--gold`, `--error`) are no longer used in `base.css`, `components.css` or `layout.css` (tested since build 0.31). They are still defined at the end of `tokens.css` for the older `styles.css` and inline styles in `js/me.js`. New code uses the `--color-*` names.

## 2. Colours
| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-primary-navy` | #09264C | (same) | Sidebar, brand areas, strong headings |
| `--color-deep-navy` | #061B36 | (same) | Dark navigation, splash in dark mode |
| `--color-primary` | #1769E0 | #5B9BFF | Primary buttons, active states, links |
| `--color-light-blue` / `--color-surface-soft` | #EAF2FF | #16345C | Selected cards, soft panels |
| `--color-background` | #F5F8FD | #0B1F3A | Page |
| `--color-surface` | #FFFFFF | #10294A | Cards, bars |
| `--color-border` | #E1E8F2 | #22405F | Dividers, card edges |
| `--color-border-input` | #71839C | #6A84A0 | Input outlines (3 to 1 contrast) |
| `--color-text-primary` | #15243B | #E8F0F6 | Main text |
| `--color-text-secondary` | #5D6B82 | #A6B8C6 | Supporting text |
| `--color-heading` | #09264C | #CFE0FF | Headings |
| `--color-brand-gold` | #F6C445 | (same) | Restrained brand accent; always with navy text |
| `--color-success` / `--color-success-text` | #12A889 / #0B7F69 | #3FD0B0 | Learning success: fills and icons / text |
| `--color-accent-purple` | #8055D9 | (same) | Secondary category accent, used sparingly |
| `--color-danger` / `--color-danger-text` | #D94343 / #B3261E | #FF8A80 | Errors, destructive actions |
| `--color-warning-text` on `--color-warning-bg` | #9A5B00 on #FFF4D6 | #F2C14E on #3A2E0E | Warnings |

**Changes from the spec, for accessibility:** supporting text is #5D6B82 (the spec's #65748B falls just under 4.5 to 1 on the page background); teal and red **text** use darker versions of the brand teal and red. The brand values themselves are unchanged.

**Rules (spec 3.3):** navy and blue carry the identity; gold is a small accent, never a large fill; teal means learning success; purple only for category labels. Never use colour alone: success, errors and categories always have a word or an icon too.

## 3. Typography
- **Font:** the phone's own font (`--font-sans`: system-ui, San Francisco, Roboto, Segoe UI). Decided 10 December 2026: no download, instant, works offline. Switching to Inter later means changing `--font-sans` only.
- **Sizes:** `--text-xs` .72rem (metadata), `--text-sm` .85rem (supporting), `--text-md` 1rem (body), `--text-lg` 1.15rem (card heading), `--text-xl` 1.35rem (section heading), `--text-2xl` 1.75rem (page title). The root size is 17 px on phones and 16 px from 768 px.
- **Weights:** 400 normal, 500 medium, 600 semibold (headings), 700 bold (page titles and key numbers only).

## 4. Spacing, shape and depth
- Spacing in 4 px steps: `--space-1` (.25rem) to `--space-8` (2rem).
- Corners: cards 16 px, buttons and inputs 10 px, chips and badges fully rounded.
- Shadows: `--shadow-card` for cards, `--shadow-raised` for menus and toasts.
- Tap targets at least 44 px (`--tap-min`).

## 5. Components (css/components.css)
| Component | Classes |
|---|---|
| Buttons | `.primary` / `.btn-primary` (blue), `.ghost` / `.btn-secondary` (white with border), `.btn-gold`, `.btn-danger` |
| Inputs | all text, number, email, password, search inputs, `select`, `textarea`: 3 rem high, 2 px outline, blue focus ring |
| Cards | `.card`, `.card-soft`, and existing cards (`.calc`, `.pm-card`, `.set-group`, `details.q` and others) share one look |
| Chips | `.chip`; selected with `aria-pressed="true"` or `aria-current="page"` |
| Badges | `.badge`, `.badge-gold`, `.badge-teal`, `.badge-danger`, `.badge-count` (real counts only) |
| Tabs | `.tabs` with `[role="tab"]` and `aria-selected` |
| States | `.empty-state`, `.error-state`, `.skeleton` (loading), `.toast` |

## 5A. Learning screens (build 0.31)
- **Page header:** every screen opens with one `h1` (`.view-title`, `--text-2xl`, bold) and one supporting line (`.muted`, up to 40 rem wide). The calculator's intro uses the same sizes.
- **Set-up in a card:** Practice and Exam options sit in one card; each group has a small upper-case label with a divider; the summary ("10 questions from the bank") sits in a soft panel above Start.
- **Answer colours:** right answers and finished lessons use teal (`--color-success`, text `--color-success-text`); mistakes use red (`--color-danger`, text `--color-danger-text`) on a light red tint; "close" uses gold on the warning background. A word always goes with the colour.
- **Help card:** "Which formula?" is a soft panel (`--color-surface-soft`), not a dashed outline.
- **Desktop:** lessons show in two columns from 1024 px.
- **Coming features:** shown as an honest page with a gold "Coming in version 2.5" badge, Dosi, what it will include and links to what works now (the Simulation Lab). Never a dead link.

## 6. Breakpoints
Small phone 320 to 480 px · large phone 481 to 767 px · tablet 768 to 1023 px · desktop 1024 to 1439 px · wide 1440 px and up. Build 0.29 (R2): phones use the header and bottom tabs; from 640 px a slim sidebar rail replaces the bottom tabs; from 1024 px the full sidebar shows and content widens to 48 rem. The rail starts at 640 px (not 768 px) so large phones in landscape get it too. Layout rules are in `css/layout.css`.

## 7. Dark mode
The app already followed the phone's dark setting, so dark values are part of every token. Every text pair is tested at 4.5 to 1 and every outline at 3 to 1 in both themes (`tests/tokens.test.js`).

## 8. Not allowed
- Colours anywhere except `tokens.css` (tested).
- Fake numbers, member counts, engagement figures or stock photos of real people. Use real data, an empty state, Dosi or a drawn illustration.
- A second copy of any token.
