# Convention Hub — Dec 2, 2026 staff release: setup steps

About 35 minutes. Do these **in order**. Step 2 must happen before step 4, or nobody can sign in.

## 1. Make the GitHub repo private (2 min, recommended today)
The repo is public, and `src/App.jsx` has the budget built in.
GitHub → **convention-Hub-2** → **Settings** → **General** → scroll to **Danger Zone** → **Change visibility** → **Private**.
Netlify keeps deploying as long as its GitHub connection can still see the repo (check one deploy after).

## 2. Run the security SQL in Supabase (5 min)
1. Open `supabase/02_staff_signin.sql`. In step 5 near the bottom, check the two emails: yours
   (`thomas@deltasig.org`) and the shared login (`hub@deltasig.org`). Change them if needed.
2. Supabase → your project → **SQL Editor** → **New query** → paste the whole file → **Run**.
3. The last result lists the database rules on `kv`. You should see only four: *kv read, kv insert, kv update, kv delete*.
4. **New query** again → paste all of `supabase/03_ops_and_issues.sql` → **Run**. The result should list four
   `kv` rules and four `hub_issues` rules. (If you already ran 02 earlier, just run 03.)

From this moment the old live site can't read data without a sign-in, so do steps 3–4 right away.

## 3. Turn on email codes (5 min)
1. Supabase → **Authentication** → **URL Configuration**:
   - **Site URL:** `https://conventionhub.netlify.app`
   - **Redirect URLs:** add `https://conventionhub.netlify.app/**` and `https://*--conventionhub.netlify.app/**` (Netlify previews).
2. Supabase → **Authentication** → **Emails** → **Magic Link** template. Replace the body with:
   ```
   <h2>Your Convention Hub code</h2>
   <p>Enter this code in the Hub: <strong style="font-size:22px;letter-spacing:4px">{{ .Token }}</strong></p>
   <p>Or tap to sign in: <a href="{{ .ConfirmationURL }}">Sign in to the Convention Hub</a></p>
   ```
   Subject: `Your Convention Hub sign-in code`. **Save.**
3. **Before inviting staff:** Supabase's built-in email sender only allows a few emails per hour. Under
   **Authentication** → **Emails** → **SMTP Settings**, connect a real sender (your Google Workspace SMTP
   relay, or a service like Resend). Testing with just you is fine without it.

## 4. Upload the code to GitHub (10 min)
In GitHub Desktop (or the website), copy these into the repo, keeping the folders:
- Replace: `index.html`, `src/App.jsx`, `src/supabase.js`, `src/main.jsx`, `CHANGELOG.md`
- Add: `src/schedulePatchDec2.js`, `supabase/02_staff_signin.sql`, `supabase/03_ops_and_issues.sql`, `SETUP_Dec2026.md`,
  `public/sw.js`, `public/manifest.webmanifest`, `public/brand/` (4 images), `public/maps/` (2 images)
Commit → push. Netlify rebuilds in ~2 minutes.

## 5. First sign-in and setup (10 min)
1. Open the Hub → enter your email → enter the code. You land on **My Day**.
2. Top right → **Editing**. New admin tabs appear: **Budget** and **Access**.
3. **Schedule** → the gold **Dec 2, 2026 schedule update** banner → review → **Apply to live schedule**.
4. **Budget → Chapter Funds** → **Choose CSV** → pick `Chapter_Funds_Open_Chapters.csv` → check the counts
   (76 chapters, 18 HQ-run, 16 agreement outstanding) → **Apply to live data**.
5. **Ops → Attendees** → **Choose CSV** with the registration export (once registration opens) → check the
   column matches → **Sync**. Re-sync whenever you want fresh numbers.
6. **Ops → Vendors & Contracts** and **Event Orders** → fill in amounts and dates as contracts come in.
7. **Info → Staff Briefing** → review the seeded sections; fix anything that has changed.
8. **Access** → add people. Use the same name as their card in Contacts so My Day opens on their schedule.
   Paste a list with "Add a list at once" (`email, name, role` per line). Staff for most people;
   Editor for the few who change the schedule; Admin only for budget owners.

## If something goes wrong
- **"Couldn't check your access"** after signing in → step 2 hasn't been run.
- **"You're signed in, but not on the staff list"** → add that email in Access (or in the `hub_users` table).
- **No email arrives** → check spam; then step 3 (SMTP). Codes expire after an hour.
- **"Your last change … wasn't saved"** → someone else saved that area first. Their version is on screen; redo your change.
- **Issues tab says it can't load** → `03_ops_and_issues.sql` hasn't been run.
- **Staff see an old version after an update** → close and reopen the Hub once (the offline copy refreshes itself).
