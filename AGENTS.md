# Instructions for AI Assistants (Antigravity & Others)

This project is worked on by **both Claude and Antigravity** (switching whenever one hits usage limits).

Before doing any work:
1. Read `HANDOFF.md` in the project root to see the current status, pending tasks, and what the other assistant did last.
2. Do not overwrite or copy secrets (never put Supabase secret/`service_role` keys in `config.js`, docs, or commits).
3. This is a static HTML/CSS/JS app with no build step. Keep all changes compatible with direct deployment to Vercel (preset: "Other").

When finishing work:
1. Update `HANDOFF.md` (check off completed items, add new TODOs/notes, and append a short entry to **Handoff Log** with exact files changed and the next step).
2. If you changed database requirements, note clearly whether `schema.sql` or `leaderboard.sql` needs to be run in Supabase SQL Editor.
