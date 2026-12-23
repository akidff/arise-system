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
| `recall.css`, `recall.js` | **2-Minute Active Recall + Spaced Repetition** (`ACTIVE RECALL · বই বন্ধ করো`, `02:00` teal/amber timestamp countdown ring, auto-expanding brain dump textarea, Bengali prompt chips, gentle chime, confidence ratings `+15/+8/+5 XP` scheduling `7/3/1d` reviews, Dashboard `"আজকে রিভিশন বাকি (Due for Recall)"` strip, private chapter Recall Notes history drawer) |
| `bento.css`, `bento.js` | Swiss-grid precision Bento Dashboard: sticky `60px` topbar (`‹ Date ›`, `Search Ctrl K`, streak badge, sync pill, `Start Focus`), slim `My Targets` strip, equal-height 3-col KPI hero grid (`Today's Study`, `Level & Rank` with collapsible `View Ranks`, clickable `Live Rank`), `1.2fr / 0.8fr` Action Row, balanced 2-col Rows 4 & 5 |
| `typography.css` | Apple `SF Pro` → `Inter` UI stack, razor-sharp Bengali (`Hind Siliguri` → `Kohinoor Bangla` → `Noto Sans Bengali`, `letter-spacing: 0`, `line-height: 1.55`, min weight `500`/`600`, min size `14px–15px`), `JetBrains Mono` `tabular-nums`, `#F5F8FF` primary ink, `rgba(214,226,245,0.78)` muted ink |
| `admin_panel.sql`, `admin.css`, `admin.js` | **Owner-Only Admin Panel & Fair-Play Moderation**: locked `public.admin_users` table (client roles revoked), `is_me_admin()` & `get_admin_overview()` & `admin_set_leaderboard_visibility()` RPCs (`SECURITY DEFINER`, `SET search_path = public, pg_temp`, revoked from `anon`), 4 KPI cards, GPU-only 14-day trend chart, track breakdown, recent signups (no emails), anti-cheat flags + moderation toggle, hidden from non-admins & nested inside mobile `More` drawer |
| `mobile-nav.js` | `<1024px` bottom tab bar `More` drawer sheet (`Analytics`, `Journal`, `Settings`), short native tab labels (`Home`, `Focus`, `Rank`, `Syllabus`, `More`) via CSS `::after`, and lazy-loading for non-critical images |
| `timer-ui.js` | Redesigned Focus Timer Studio: Row 1 centered segmented mode bar with inline `Custom` toggle, Row 2 spacious linked Bengali Subject/Chapter picker (`max-width: 440px`), Row 3 hero countdown inside SVG circular progress ring |
| `profile.js` | Settings → Profile Designer (client-side 256×256 WebP/JPEG avatar upload, SSC/HSC track/group/year, bio, graceful pre-SQL fallback), Sidebar `#me` mini-card, Leaderboard avatars & `All`/`My Track` filter |
| `syllabus.js` | Complete official NCTB HSC Science (13 subjects / 114 chapters) & Commerce (`ব্যবসায় শিক্ষা`, 13 subjects / 121 chapters) Bengali syllabi, dual Liquid Glass group selector + confirm modal, Syllabus tab + Dashboard widgets, bulk chapter add, anti-farmed +25 XP, Exams D-Day countdown, Smart "What to Study Next", Auto Study Plan generator (18% revision buffer + Reschedule Missed + exam-delete clears linked/orphaned plan) |
| `liquid-glass.js` | Lightweight GPU-accelerated motion layer (visionOS pointer sheen, sliding capsule indicators, staggered card entrances, rolling numbers, floating `+XP` badges, breathing focus ring sync) |
| `security_lockdown.sql` | Production-grade idempotent Supabase lockdown: `FORCE ROW LEVEL SECURITY` on all public tables (plus optional split private tables), `REVOKE ALL` & default privileges from `anon`/`PUBLIC`, `admin_users` locked, anti-cheat triggers (`validate_doc` incl. `recallXp`/mood/note caps, `validate_profile` incl. track/group/year/avatar URL whitelists & `^[a-zA-Z0-9_]{3,24}$`), drops legacy `leaderboard(date)`, hardened `get_leaderboard` & `delete_me` (`SET search_path = public, pg_temp` + `auth.uid() IS NOT NULL`), and `avatars` Storage bucket policies (`<=1MB`, images only) |
| `vercel.json` | Production HTTP security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, `HSTS`, `Cross-Origin-Opener-Policy`, strict `Content-Security-Policy` for Supabase/Google Fonts/jsDelivr/analytics) |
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
- [ ] Run `leaderboard.sql`, **`profile_upgrade.sql`**, **`security_lockdown.sql`**, and **`admin_panel.sql`** (plus the 1-line promote query) in **Supabase SQL Editor** (required for Leaderboard, RLS lockdown, anti-cheat triggers, and Owner-Only Admin Panel).
- [x] Completed **Final End-to-End Security Hardening Pass**: hardened `security_lockdown.sql`, `admin_panel.sql`, `vercel.json` (strict CSP + COOP), XSS/CSV-formula/JSON-import escaping & validation across `syllabus.js`, `index.html`, `profile.js`, `pro.js`, `auth.js`, `admin.js`, and double-submit/anti-spam locks on `recall.js`, `profile.js`, `pro.js`, `admin.js`, `syllabus.js`, and `index.html` forms. Confirmed 0 secret / `service_role` hits across repo and git tree.
- [x] Added **Owner-Only Admin Panel** (`admin_panel.sql`, `admin.css`, `admin.js`) + non-blocking **Vercel / Cloudflare Web Analytics** hook comment in `index.html`.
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
- **2026-12-24 — Antigravity:** Shipped **Final End-to-End Security Hardening Pass** across SQL, headers, and frontend:
  - `security_lockdown.sql`: `FORCE ROW LEVEL SECURITY` on all `public` tables + conditional lock on split table names (`recall_notes`, `syllabus_subjects`, `syllabus_chapters`, `exams`, `study_plans`, `study_logs`, `daily_quests`, `goals`, `targets`, `journal_notes`), `REVOKE ALL` + `ALTER DEFAULT PRIVILEGES` from `public, anon`, `admin_users` locked from all client roles, `auth.uid() IS NOT NULL` guards inside `get_leaderboard` & `delete_me` (`SET search_path = public, pg_temp`), dropped legacy `public.leaderboard(date)`, `validate_doc` extended (`mood` whitelist, `note<=10000`, `sub<=120`, `text<=240`, `g2` 30..960, `targets<=20`, `recall<=300`, `recallXp` <=15 XP & <=10/day), `validate_profile` extended (`^[a-zA-Z0-9_]{3,24}$` lowercased, track/group/year whitelists, stricter `avatar_url`).
  - `admin_panel.sql`: explicit `auth.uid() IS NULL` guards across all 3 admin RPCs + `target_username` regex validation.
  - `vercel.json`: added `Cross-Origin-Opener-Policy: same-origin-allow-popups` and full `Content-Security-Policy` tailored to Supabase (`https://` + `wss://`), Google Fonts, jsDelivr, and Vercel/Cloudflare Analytics.
  - Frontend XSS/injection/double-submit hardening: escaped `sub.id`, `ex.id`, `s.id`, whitelisted `ch.prio`, `CSS.escape()` selector fix in `syllabus.js`; CSV formula-injection guard, strict JSON restore sanitization (2MB cap + field caps), `esc()` on quests, and `formLocks` debounce in `index.html`; `ratingLocked` anti-double-XP lock in `recall.js`; submit-locks, explicit column selects (no `select('*')`), `liveEl` `.is_current_user` fix, safe error sanitization, and `^[a-zA-Z0-9_]{3,24}$` pattern alignment across `profile.js`, `pro.js`, `auth.js`, and `admin.js`; OAuth redirect origin check + `ARISE_WIPE_ADMIN` on sign-out in `auth.js`.
  - Secret hygiene: 0 `service_role`/`sb_secret_`/JWT/private-key hits in workspace, 0 `.env`/secret files in GitHub tree, only `sb_publishable_` key in `config.js`.
- **2026-12-23 — Antigravity:** Shipped **Owner-Only Admin Panel** (`admin_panel.sql`, `admin.css`, `admin.js`) + non-blocking **Vercel / Cloudflare Web Analytics** `<head>` comment hook in `index.html`. Locked `public.admin_users` table (all client roles revoked), `is_me_admin()` / `get_admin_overview()` / `admin_set_leaderboard_visibility()` RPCs (`SECURITY DEFINER`, `SET search_path = public, pg_temp`, first-line `Unauthorized` check, revoked from `public, anon`, zero emails/notes/passwords returned). UI shows `Admin` ONLY when verified server-side, redirects non-admins to `Dashboard`, stays inside mobile `More` drawer on `<1024px`, cleans up on `SIGNED_OUT`, and uses GPU-only `scaleY` bars with Clear Liquid Glass styling.
  - **Next suggested action:** Run `security_lockdown.sql` (if not yet applied) and `admin_panel.sql` + the 1-line `insert into public.admin_users` snippet in Supabase → SQL Editor.
- **2026-12-23 — Antigravity:** Shipped **Swiss-Grid Bento Dashboard** (`bento.css`, `bento.js`), **Apple SF Pro + Crisp Bengali Typography** (`typography.css`, Google Fonts `Hind Siliguri` & `Noto Sans Bengali` weights `400–700`, `JetBrains Mono` `500–700`), and **mobile bottom-nav `aria-label` accessibility fix** (`mobile-nav.js`): sticky `60px` topbar, slim `My Targets` bar, equal-height 3-col KPI hero grid with collapsible `View Ranks ▾` stepper (no scrollbar clipping), clickable `Live Rank` card, `1.2fr/0.8fr` Action Row, balanced 2-col Rows 4 & 5, `letter-spacing: 0` + `line-height: 1.55` + min `500/600` weight + min `14px–15px` Bengali, `#F5F8FF` primary / `rgba(214,226,245,0.78)` muted ink, and `optimizeLegibility` smoothing. Deployed to `akidff/arise-system` (`main`).
  - **Next suggested action:** Hard-refresh live Vercel site (and preview `http://127.0.0.1:4173/`) to verify the aligned Bento Dashboard and razor-sharp Bengali typography across desktop & mobile.
