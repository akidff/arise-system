# Arise System — Shared Handoff (Claude ↔ Antigravity)

> **Single source of truth.** Both **Claude** and **Antigravity** read this file at the start of a session and update it before finishing, so switching between them when limits run out is seamless.

## 1. Project Overview
- **Name:** Arise System (gamified study tracker — XP, levels, ranks, focus timer, quests, journal, weekly leaderboard)
- **Stack:** Vanilla HTML / CSS / JS (no build step, static PWA)
- **Backend / Auth:** Supabase (`@supabase/supabase-js@2.45.4` via CDN; `docs` table + `profiles` table + `leaderboard()` & `delete_me()` RPCs)
- **GitHub Repo:** `https://github.com/akidff/arise-system` (public, branch `main`)
- **Hosting:** Vercel (preset: "Other") via GitHub repo
- **Sync:** Local merged copy kept outside Downloads; original zip backups untouched locally.

## 2. File Map
| File | Purpose |
| --- | --- |
| `index.html` | Main app UI, core state/XP/level/streak logic, focus timer, themes, analytics, Lucide icons, sound effects |
| `config.js` | `window.ARISE_CONFIG` (Supabase URL + **publishable/anon key only** — never `service_role`!) |
| `auth.js` | Minimalist **Command Gate** auth (Email/Password Sign In & Create Account, Forgot Password, direct **Google & Facebook OAuth**, show/hide password eye, friendly inline errors, custom in-app modals) + `window.claude` adapter for Supabase `docs` |
| `auth-gate.css` | Stripe/Linear/Arc matte obsidian `#08090D` Command Gate styling (hairline grid, `#11131A` card, `#38BDF8` CTA, monochrome status pill, zero orbs/neon) |
| `arise-icon.png`, `arise-logo.png` | Official optimized transparent Arise System icon mark (favicon, splash, Command Gate) & horizontal wordmark (sidebar `#brand`) |
| `pro.css` | macOS Sequoia Apple Silk Light Ribbons refraction tokens + Liquid Glass system (`rgba(14,20,34,0.56)`, `blur(24px) saturate(180%)`, `Hind Siliguri` Bengali font, sliding pills, iOS toggles, leaderboard shimmer, date switcher) |
| `features.css` | Matte/frosted dark styles for Profile Designer, avatars, track badges, Syllabus KPI/accordions, Exam countdowns, Study Plan Roadmap, and Focus Timer Studio layout |
| `responsive.css` | Full PC (`>=1024px`) / Tablet & Phone (`<1024px`) / iOS Safari (`<=767px`) responsive layer: `100dvh`, `env(safe-area-inset-*)`, `16px` no-zoom inputs, `overflow-x: clip`, bottom tab bar + `More` drawer, bottom-sheet calendar/modals, mobile card Leaderboard, and 60fps mobile GPU dial-down |
| `clear-glass.css` | Crystal-clear Apple Liquid Glass (`blur(10px) saturate(190%)`, asymmetric specular rims, zero glass-on-glass, `contain: layout style`, `CLS = 0` reserved heights, shimmer skeletons, sync pill, Command Palette, `prefers-reduced-transparency` fallback) |
| `craft.js` | Page Visibility animation pause, smart sync/offline dot pill, toggleable Web Audio micro-tick + Android haptic tap, `Ctrl+K` / `Cmd+K` Quick Command Palette (tab jump, timer actions, Bengali chapter search), Leaderboard shimmer skeleton |
| `mobile-nav.js` | `<1024px` bottom tab bar `More` drawer sheet (`Analytics`, `Journal`, `Settings`), short native tab labels (`Home`, `Focus`, `Rank`, `Syllabus`, `More`) via CSS `::after`, and lazy-loading for non-critical images |
| `timer-ui.js` | Redesigned Focus Timer Studio: Row 1 centered segmented mode bar with inline `Custom` toggle, Row 2 spacious linked Bengali Subject/Chapter picker (`max-width: 440px`), Row 3 hero countdown inside SVG circular progress ring |
| `profile.js` | Settings → Profile Designer (client-side 256×256 WebP/JPEG avatar upload, SSC/HSC track/group/year, bio, graceful pre-SQL fallback), Sidebar `#me` mini-card, Leaderboard avatars & `All`/`My Track` filter |
| `syllabus.js` | Complete official NCTB HSC Science (13 subjects / 114 chapters) & Commerce (`ব্যবসায় শিক্ষা`, 13 subjects / 121 chapters) Bengali syllabi, dual Liquid Glass group selector + confirm modal, Syllabus tab + Dashboard widgets, bulk chapter add, anti-farmed +25 XP, Exams D-Day countdown, Smart "What to Study Next", Auto Study Plan generator (18% revision buffer + Reschedule Missed + exam-delete clears linked/orphaned plan) |
| `liquid-glass.js` | Lightweight GPU-accelerated motion layer (visionOS pointer sheen, sliding capsule indicators, staggered card entrances, rolling numbers, floating `+XP` badges, breathing focus ring sync) |
| `security_lockdown.sql` | Production-grade idempotent Supabase lockdown: `FORCE ROW LEVEL SECURITY` on all public tables, `REVOKE ALL` from `anon`/`PUBLIC`, server-side anti-cheat triggers (`validate_doc`, `validate_profile`), hardened `get_leaderboard(timeframe, track_filter)` (`SET search_path = public, pg_temp`), and `avatars` Storage bucket policies (`<=1MB`, images only, folder-isolated by `auth.uid()`) |
| `vercel.json` | Security HTTP headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, `HSTS`) |
| `profile_upgrade.sql` | Idempotent Supabase migration adding `study_group`, `target_year`, `bio`, `avatar_url` to `public.profiles` and updating `public.leaderboard(since date)` to return them + count `awardedCh` chapter XP |
| `pro.js` | Adds `wordmark.png`, `90m` timer button, manual entry caps, verified session badge, Leaderboard tab, Profile & Privacy form |
| `schema.sql` | Base Supabase schema (`public.docs` table, RLS, `public.delete_me()`) |
| `leaderboard.sql` | New update schema (`public.profiles`, RLS, `arr()`, `num()`, `safe_day()`, `public.leaderboard(since date)`) |
| `manifest.webmanifest` | PWA manifest |
| `privacy.html` | Privacy policy page (updated for public leaderboard) |
| `icon-192.png`, `icon-512.png`, `wordmark.png` | App icons & wordmark |
| `README.md` | Original setup checklist |

## 3. Current Status
- [x] Merged `arise-system-update` (2026-12-23 16:18) on top of `arise-system-web` (2026-12-23 04:16) into this clean folder.
- [x] Confirmed `config.js` already has Supabase URL and publishable key configured (keys intentionally not copied into docs).
- [x] Verified all local asset references in `index.html`, `auth.js`, `pro.js`, and `manifest.webmanifest` exist.
- [x] Created `HANDOFF.md`, `CLAUDE.md`, `AGENTS.md`, and `.gitignore`.
- [x] Verified `github` plugin connected as `akidff` and confirmed `akidff/arise-system` already matches all 13 local files byte-size for byte-size (base commit `a609bb4`).
- [x] Pushed `HANDOFF.md`, `CLAUDE.md`, `AGENTS.md`, and `.gitignore` to `akidff/arise-system` (`main`) so both Claude and Antigravity can read the same context from GitHub or locally.
- [x] Upgraded date navigation to an Apple Liquid Glass segmented pill + spring-animated frosted-glass calendar popover (`pro.css` + `index.html`).
- [x] Added strict local-timezone future-date locking (`localToday()`, `clampDate()`, disabled `›` & next-month button, disabled future days, URL `?date=` clamp, midnight rollover).
- [x] Added exact historical day rendering (per-day goal/off/habits/quests/XP pill `#dayxp`, zero bleed, history banner `#history-banner` with `Back to Today`, per-day mood/energy tags `#moods` saved inside `dYYYY-MM-DD.mood`, and guarded `xpDay()` for empty past dates).
- [x] Unified **Apple Liquid Glass** across **every screen & state** (`pro.css` + `liquid-glass.js`), including the **Command Gate** auth screen (`#auth` shared breathing aurora backdrop, smoked glass card, sliding **Sign in / Create account** segmented toggle, color-coded frosted status pill `#amsg`, zero changes to `auth.js` logic), Dashboard, Focus Timer, Leaderboard, Analytics (`#stats` rolling numbers), Journal (`#find`, `#notes` date/mood pills), Settings (Backup/Restore, `#bmsg`/`#pm` pills, crimson glass `#del`, `#pub` iOS toggle), Sidebar/Mobile Nav, `#cal-pop`, `#history-banner`, and `#toast`. *(Ready-to-use CSS primitives added for future `.oauth-btn` and `.syllabus-card` / `.chapter-row` — no fake OAuth buttons or unimplemented Syllabus tab added.)*
- [ ] Run `leaderboard.sql` and **`profile_upgrade.sql`** in **Supabase SQL Editor** (required for Leaderboard, public avatars/bio/group/year, and server-side chapter XP on Leaderboard).
- [x] Added **Profile Designer (`profile.js` + `profile_upgrade.sql`)**: client-side `256×256` WebP/JPEG avatar compressor + live preview, `SSC`/`HSC`/`Admission`/`University`/`Job Prep`/`Self-Study` track + conditional Group & Target Year, bio, sidebar mini-card, Leaderboard avatars & `All`/`My Track` filter.
- [x] Added **Apple Silk Light Ribbons** backdrop (`#silk-bg` + 2% film grain), `Hind Siliguri` Bengali font, **Focus Timer Studio** redesign (`timer-ui.js` — Row 1 mode pill + inline `Custom`, Row 2 linked Bengali Subject/Chapter picker `max-width: 440px`, Row 3 circular SVG hero ring), and complete official **Bangladesh NCTB HSC Science Bengali syllabus** (13 subjects / 114 chapters + reset/load button). Deployed to `akidff/arise-system` (`main`).
- [ ] Connect **Vercel** and **Supabase** plugins / accounts (GitHub is connected; `gh` works via plugin launcher; `git`, `node`, `vercel`, `supabase`, `claude` CLIs are not installed locally).
- [ ] Verify live site: signup/login, profile creation, leaderboard loading, verified timer session badge, backup/restore, mobile layout.

## 4. Known Minor Notes (Optional Follow-ups)
- `index.html` line 137 `#min` supports decimal hours via the `min`/`hr` unit selector; `pro.js` enforces max 4h/entry and 16h/day while subtracting the edited session's old minutes.
- `privacy.html` says "Contact the site owner." — optionally add a real contact email before public launch.
- Check Supabase Auth > URL Configuration (Site URL + Redirect URLs) matches the Vercel URL, and SMTP settings if opening signups to the public.

## 5. Rules for Both Assistants
1. **Always read this file first** before editing anything.
2. **Never copy secrets or `service_role` keys** into code, chat, or docs. `config.js` must contain only the public Supabase URL and publishable/anon key.
3. **Keep changes minimal and verified.** No build tool is used — keep HTML/CSS/JS working directly as static files.
4. **Before ending a turn where files changed**, update sections **3 (Current Status)** and **6 (Handoff Log)** below.

## 6. Handoff Log
- **2026-12-23 — Antigravity:** Completed deep **production security & anti-cheat hardening pass**: upgraded `security_lockdown.sql` with `FORCE ROW LEVEL SECURITY` on all `public` tables, `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM public, anon`, `SET search_path = public, pg_temp`, anti-cheat triggers (`trg_validate_doc`: blocks >240m/entry, >960m/day, future dates, XP outside `0..35`, >250 chapters, array floods; `trg_validate_profile`: enforces `username` regex, length caps, safe `avatar_url`, immutable `user_id`), hardened `get_leaderboard()`, and `avatars` Storage bucket policies (`<=1MB`, JPEG/PNG/WebP, `auth.uid()` folder isolation). Fixed CSS/HTML attribute XSS vectors (`safeColor()` + escaped IDs in `syllabus.js`, `esc(r.rank_tier)` in `profile.js`), added `vercel.json` security headers, and added `.env.local` to `.gitignore`. Deployed to `akidff/arise-system` (`main`).
  - **Next suggested action:** Copy-paste & Run updated `security_lockdown.sql` in **Supabase → SQL Editor** to activate RLS, anti-cheat triggers, `get_leaderboard()`, and `avatars` bucket rules.
