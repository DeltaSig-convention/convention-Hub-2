# Vendor product page on the Convention Hub (Dec 14, 2026)

Adds a public page at **conventionhub.netlify.app/vendors/** for the three swag vendors.
It is a standalone file: it does not load the Hub app, does not talk to Supabase, and shows no Hub data.
Anyone who goes to the Hub's main address still hits the normal staff sign-in.

## Upload to GitHub (DeltaSig-convention/convention-Hub-2, main)
1. **Add file → Upload files.** Drag in the `public` folder from this zip (it holds two files):
   - `public/vendors/index.html`: the product brief, with its images built in (new file)
   - `public/sw.js`: one-line fix so the Hub's offline copy is never replaced by the vendor page (replaces the existing file)
2. Commit to `main`. Netlify rebuilds on its own (about 1–2 minutes).
3. Open conventionhub.netlify.app/vendors/ in a private window to confirm it loads without a sign-in.

## Notes
- The page is marked `noindex`, so search engines won't list it. It's still visible to anyone who has the link.
- To update the page later, replace `public/vendors/index.html` and commit again.
