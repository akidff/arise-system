# Arise System: setup

1. **Database:** create a free project at supabase.com, open SQL Editor, paste `schema.sql`, Run.
2. **Keys:** copy the Project URL and publishable (anon) key into `config.js`. Never use the secret or service_role key.
3. **Deploy:** create a GitHub repository and upload all files in this folder. At vercel.com choose Add New > Project, import it, preset "Other", Deploy.
4. **Auth URLs:** in Supabase > Authentication > URL Configuration, set Site URL to your Vercel address and add it to Redirect URLs.
5. **Email (required for the public):** Supabase's default mailer only sends to your own team's addresses. Set up custom SMTP (Authentication > SMTP). For a quick test you can instead turn off "Confirm email" (then anyone can sign up with an unverified address, and password reset emails will not reach the public).
6. **Privacy page:** add your contact email to `privacy.html` if you like.
7. **Phone:** open the site and choose "Add to Home screen". It needs internet.
8. **Move your old data:** in the Claude version, Settings > Download backup. In the new site, Settings > Restore. Then check your goal and targets.

Free-tier limits: an inactive Supabase project can be paused (restore it from the dashboard). Vercel's free Hobby plan is for non-commercial use.
