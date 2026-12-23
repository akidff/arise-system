# Instructions for Claude

This project is worked on by **both Claude and Antigravity** (switching whenever one hits usage limits).

Before doing any work:
1. Read `HANDOFF.md` in the project root to see the current status, pending tasks, and what Antigravity did last.
2. Never put Supabase secret/`service_role` keys in `config.js`, docs, or commits (`config.js` is publishable/anon key only).
3. This is a static HTML/CSS/JS app with no build step (deployed directly to Vercel, preset: "Other").

When finishing work (or before running low on usage limit):
1. Update `HANDOFF.md` (check off completed items, list remaining TODOs, and append a short entry to **Handoff Log** with changed files and the next step).
2. If you only have chat access (Claude.ai web) and return updated files/zips, include a 5-line updated **Handoff Log** snippet the user can paste into `HANDOFF.md`.
