# Dec 16 release: website draft + schedule update

This zip does two things in one upload:

1. Puts the convention website draft (with photos) at **conventionhub.netlify.app/miami/**, the same way the vendor page lives at /vendors/.
2. Adds the Dec 16 schedule update (website event names, short descriptions and registration settings) to the Hub.

No SQL to run.

## What's inside

| File | What it is |
|---|---|
| `public/miami/index.html` | The website draft, photos built in (new) |
| `public/sw.js` | One-line fix so the Hub's offline copy skips /miami/ (replaces the existing file) |
| `src/App.jsx` | Hub with the short description and registration settings fields (replaces the existing file) |
| `src/schedulePatchDec16.js` | The Dec 16 schedule update (new) |
| `src/budgetPatchDec16.js` | The Dec 16 budget update: MODS contract + $390 deposit (new) |
| `src/schedulePatchDec16b.js` | Dec 16 schedule update, part 2: dress codes, MODS 1:30, rehearsals, committees (new) |
| `CHANGELOG.md` | Release notes (replaces the existing file) |

## Upload (about 5 minutes)

1. Unzip this file. Open the `Convention_Hub_Dec16` folder.
2. In GitHub, open **DeltaSig-convention/convention-Hub-2**.
3. Click **Add file → Upload files**.
4. Drag in the **`public`** folder, the **`src`** folder and **`CHANGELOG.md`** together. GitHub keeps the folder paths and replaces matching files. Leave out this SETUP file.
5. Check the list GitHub shows: seven files, matching the table above.
6. Commit message: `Dec 16: website draft at /miami + schedule update`. Choose **Commit directly to the main branch**, then **Commit changes**.
7. Netlify rebuilds in 1–2 minutes.

## Check it

1. Open **conventionhub.netlify.app/miami/** in a private window. It should load without a sign-in, with the resort photo behind the headline.
2. Click through Home, Registration, Hotel, Travel, Guests, Undergrads, Sponsors and FAQ.
3. Open the Hub, sign in as an admin, go to **Schedule**, and switch on **Editing**.
4. You'll see the **"Dec 16, 2026 schedule update"** banner. Click **Preview**, look over the changes, then **Apply to live schedule**. A second banner, **"part 2"**, appears right after. Apply that one too.
5. Open any public event. You should see the new **Short description** field and the **Registration settings** panel.
6. Go to **Budget**. You'll see the **"Dec 16, 2026 budget update"** banner. Click **Apply to live budget**. Then open **Budget → Expense Tracker** and check that the $390 MODS deposit is there.

## Share with the team

Send **conventionhub.netlify.app/miami/**. The yellow tags mark open items; the **Hide review tags** button at the top shows the clean version.

The page is hidden from search engines, but anyone with the link can open it. The Hub repo is public, so the file is also readable on GitHub. Treat the draft's cost figures as visible to anyone who finds it.

## Updating later

Replace `public/miami/index.html` with a new version and commit. Nothing else changes.

## If something looks off

- **/miami/ opens the Hub instead of the website:** the upload missed `public/miami/index.html`. Check that it's in the repo at that exact path.
- **The Hub shows the website when offline:** the `public/sw.js` upload didn't go through. Upload it again, then reload the Hub twice.
- **No Dec 16 banner:** `src/schedulePatchDec16.js` is missing, or `src/App.jsx` wasn't replaced. Upload both again.
