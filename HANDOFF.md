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
| `auth.js` | Supabase Auth overlay (`signInWithPassword`, `signUp`, password reset, recovery, sign out, delete account) + `window.claude` adapter for Supabase `docs` |
| `pro.css` | Pro dark theme layout, sidebar/bottom tabs, leaderboard table/podium, split auth screen |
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
- [ ] Run `leaderboard.sql` in **Supabase SQL Editor** (if not run yet — required for Leaderboard & Profile features).
- [ ] Connect **Vercel** and **Supabase** plugins / accounts (GitHub is connected; `gh` works via plugin launcher; `git`, `node`, `vercel`, `supabase`, `claude` CLIs are not installed locally).
- [ ] Verify live site: signup/login, profile creation, leaderboard loading, verified timer session badge, backup/restore, mobile layout.

## 4. Known Minor Notes (Optional Follow-ups)
- `index.html` line 137 has `max="1440"` on `#min`, while `pro.js` line 10 enforces max 4h (240 min) per entry and 16h (960 min) per day via JS alert.
- In `pro.js` line 10, editing an existing session checks `mins(date) + m > 960` without subtracting the edited session's previous minutes.
- `privacy.html` says "Contact the site owner." — optionally add a real contact email before public launch.
- Check Supabase Auth > URL Configuration (Site URL + Redirect URLs) matches the Vercel URL, and SMTP settings if opening signups to the public.

## 5. Rules for Both Assistants
1. **Always read this file first** before editing anything.
2. **Never copy secrets or `service_role` keys** into code, chat, or docs. `config.js` must contain only the public Supabase URL and publishable/anon key.
3. **Keep changes minimal and verified.** No build tool is used — keep HTML/CSS/JS working directly as static files.
4. **Before ending a turn where files changed**, update sections **3 (Current Status)** and **6 (Handoff Log)** below.

## 6. Handoff Log
- **2026-12-23 — Antigravity:** Merged `arise-system-web` and `arise-system-update` cleanly, verified all 13 file references and SQL/JS integration, connected GitHub (`akidff`), confirmed `akidff/arise-system` (`main`, base commit `a609bb4`) matched all 13 website files, and pushed `HANDOFF.md`, `CLAUDE.md`, `AGENTS.md`, and `.gitignore` to `main`.
  - **Next suggested action:** Connect **Supabase** & **Vercel** plugins to check `leaderboard.sql` and live deployment status; fix minor `pro.js` edit-cap bug if desired.
