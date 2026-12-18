# Dec 18, 2026 — QuickBooks categories, receipts, imports, monthly close

Replaces the earlier Dec 18 GL zip; upload this one only. **Run `supabase/04_finance_receipts.sql` once** (private receipts bucket).

- QuickBooks categories (GL lines): `src/qbCategories.js` lists the 31 categories with FY27 account numbers. Budget patch `budget-2026-12-18-qb` puts one on every budget line (FY26 Denver coding as precedent); class follows who pays (90 / 20 / 75).
- Budget → **By GL**: budget vs actual per category × class, line drill-down, CSV.
- Budget → **Finance & Monthly Report** (new, admin only, key `dsp_hub_finance_v3`):
  - **Add receipt**: date, vendor, total, budget line, category, photo/PDF (private bucket). Logs to the tracker as "Receipt · not in QB".
  - **Import QuickBooks**: Transaction Detail by Account CSV. Verifies matching receipts and logged entries (same amount, within 21 days), skips anything already imported, suggests budget lines (learns vendor → line), review table before anything saves.
  - **Import registrations**: Casey's full order export. Map ticket types to Income lines once (saved), refunds left out, fills Income actuals, saves a dated snapshot.
  - **Monthly report**: budget vs actual by category and class (month + to date), income by tier with purchase rates and sales pace, open items, transactions. Report (.doc), Print/PDF, CSV, copy-email. **Close month** locks that month's tracker entries; Reopen undoes it.
- Expense Tracker: QuickBooks Category dropdown, Source column (In QuickBooks / Receipt / Manual, receipt link, "QB coded differently"), filters for not-in-QB / no line / coded differently, "Fill blank QB categories from budget line".
- Service worker version `hub-2026-12-18`.

# Dec 16, 2026 (end of day) — kids/teens tickets + cleanup

- Budget part 4 (`budget-2026-12-16d`): Kids 4–12 $165 and Teens 13–18 $290 tickets (meals only, qty 0 to start); registration windows read "Jan 25 – Jun 15"; guest tours at website prices (Little Havana $100, Wynwood $125); Saturday wine tasting $250, same as cigar.
- Schedule part 4 (`schedule-2026-12-16d`): Michelle's Closet owner no longer names Men's Wearhouse; Explore setup note says coaches load at 12:45 PM for the 1:30 PM MODS start; Singing Pilgrims registration note lists the new rehearsal times; Saturday Afternoon Club $250 each for alumni and guests.
- Website: Saturday Afternoon Club shows $250.
- Service worker version `hub-2026-12-16d`.

# Dec 16, 2026 (late) — June 15 increase + Foundation budget kept separate

Replaces the part 2 zip; upload this one only.

- **Budget part 2 fixed:** registration is $650 (alumni, guests) / $600 (undergrads) *through June 15*. It no longer flattens the after-June-15 tiers.
- **Budget part 3 (new patch `budget-2026-12-16c`):**
  - After June 15: alumni and guests $975, undergraduates $800 (adds guest and undergrad late tiers at qty 0).
  - Pillar Street catering back to $95/person ($43,605), matching the Foundation budget approved Dec 16 (v6).
  - Foundation income kept out of convention income: paddle raise ($59,500) and silent auction ($35,000) recorded on the Foundation side; Saturday wine + cigar tickets moved from convention add-ons to the Foundation.
  - Foundation Reimbursement reset to every Foundation-tagged line except Michelle's Closet ($93,289), so the convention nets the Foundation to $0.
- **Foundation tab:** new "Foundation convention budget" card — money in, money out, profit to the Foundation, base/conservative toggle, compared with the approved v6 numbers. Editable budget and actual cells.
- **Website:** pricing table shows "Through June 15" and "After June 15" columns; FAQ and delegate table updated; undergrad rate confirmed at $600.
- Service worker version bumped to `hub-2026-12-16c`.

# Dec 16, 2026 (evening) — Phil's calls + finance meeting

**Upload:** `src/App.jsx` (replace; also fixes the blank Budget tab), `src/budgetPatchDec16b.js` (new),
`src/schedulePatchDec16c.js` (new) and `public/miami/index.html` (replace). No SQL.

- **Budget → "Dec 16, 2026 budget update, part 2":** registration flat all year (alumni and guests $650,
  undergraduates $600; discount tiers untouched); Fraternity grant set to $112,000; Michelle's Closet lines marked
  on hold until Phil decides after January and funded only from the Michelle's Closet fund.
- **Schedule → "part 3":** Michelle's Closet renamed back to plain "Michelle's Closet" with a minimal description.
- **Website:** one flat price all year; delegate travel described accurately (chapters pay, often via CLF); CLF
  guidance for non-delegates (up to half of total cost, pending Courtney); Men's Wearhouse removed everywhere.

# Registration settings release — Dec 16, 2026

**Upload:** `src/App.jsx` (replace), `src/schedulePatchDec16.js` (new), `src/budgetPatchDec16.js` (new),
`src/schedulePatchDec16b.js` (new), `public/miami/index.html` (new) and `public/sw.js` (replace). No SQL to run. Keep every other file as is.

- **Schedule → "Dec 16, 2026 schedule update, part 2" banner (shows after part 1 is applied):** a dress code on every
  public event (new **Dress** field, shown under each event, editable in Edit event, and in the Registration sheet CSV);
  Explore leaves 12:45 PM for a 1:30 PM MODS start; Singing Pilgrims Friday rehearsal moves to 7:45 AM and Saturday to
  11:45 AM so undergrads can sing, plus new Wed 4 PM rehearsal, Sat 7:45 AM warm-up and Sat 6:30 PM sound check;
  Thursday committees are Credentials, Constitution, Nominations & Governance, Ritual and DEI; Resolutions meets once,
  Sat 7:15–8:15 AM, before ICA Session 2.
- **Website draft:** new "What to wear" section on the Travel page (men and women, three dress codes), updated FAQ.
- **Budget → "Dec 16, 2026 budget update" banner (admin, Editing mode):** MODS contract ($3,380) moves from
  Educational Sessions to the Friday Explore line (no net change), logs the $390 deposit paid Dec 15 in the
  Expense Tracker (tagged to that line; balance $2,990 due Jul 30, 2027), and renames the Saturday service line
  (HandsOn shelved, partner TBD). Budget patch banners can now add Expense Tracker entries.

- **Convention website draft at /miami/:** a standalone page (photos built in, hidden from search engines) for
  team review at conventionhub.netlify.app/miami/. It is not part of the Hub app and needs no sign-in. To update
  it, replace `public/miami/index.html` and commit.
- **Offline fix:** `public/sw.js` now skips /miami/ as well as /vendors/, so the Hub's offline copy is never
  replaced by the website draft.

- **Schedule → "Dec 16, 2026 schedule update" banner (admin, Editing mode):** applies the website names and
  descriptions from the Dec 15 voice & tone doc ("Wheels Down Happy Hour", "Tee Off: The Pre-Con Golf
  Scramble", "Golden Hour Reception" …), a one-line **short description** for the registration form, and
  **registration settings** on every public event. Staff-only and private events are untouched. Preview first;
  nothing saves until you apply.
- **Edit event:** new *Short description* field (with a character count; over ~110 may wrap on the form) and a
  *Registration settings* panel that mirrors Casey's session setup: shows on the form, track (one click adds a
  series) or group (pick only one), capacity, session cutoff, live stream, and the ticket matrix for Student,
  Alumni, Guest, Child, Staff and Vendor (Auto-registered / Free (opt-in) / Add-on $ / Not offered), plus notes.
- **Schedule list (admins):** a green "Registration:" line under each event summarizes its settings.
- **Schedule → Registration sheet:** downloads a CSV of every public event with short and full descriptions and
  registration settings, for Casey's staging sync. The Hub is now the place to change these; the Claude Sheet
  "Miami 2027 Registration Event Sheet" was built from the same data on Dec 16.

# Ops release — Dec 2, 2026 (add-on to the staff release below; same zip)

**Run `supabase/03_ops_and_issues.sql` after `02_staff_signin.sql`.** New files: `src/main.jsx` (replace),
`public/sw.js`, `public/manifest.webmanifest`, `supabase/03_ops_and_issues.sql`.

- **Tabs now:** My Day · Schedule · Map · Issues · Contacts · Info (Staff Briefing + FAQ) · Ops · Budget + Access (admin).
- **Ops → Run of Show:** for each event — doors, staff call, dress, good-to-know notes, minute-by-minute cues
  (time, cue, who, AV/mic, notes), the awards presented there in order, and the VIPs appearing. Print view for
  backstage. "Run of show" links on every Schedule event and on My Day.
- **Ops → Awards:** award, recipient, chapter, session, order, attending, presenter, certificate and plaque status.
- **Ops → VIPs & Speakers:** arrivals, flights, pickup, room, call time + green room, staff host, departure.
  "Only people I'm hosting" filter; hosts see their guests on My Day.
- **Ops → Shipping:** every box — contents, carrier + tracking link (UPS/FedEx/USPS), status, destination room.
- **Ops → Attendees:** sync the registration website's CSV (match columns once; it remembers nothing private
  beyond the list). Counts by type, delegates, chapters, banquet meals, add-ons, dietary needs; search;
  call/email; export. Each sync replaces the list and updates delegates registered in Chapter Funds (admin).
- **Ops → Vendors & Contracts (admin):** status, insurance certificate, contract total, deposit/balance due and
  paid, next deadline, budget line + variance, contract link. Seeded with the 7 known vendors (no amounts).
- **Ops → Event Orders (admin):** hotel orders per meal/reception — menu, count basis (live from attendees),
  guarantee, count due (defaults to 3 days before), price, service + tax, F&B minimum met/short.
- **Info → Staff Briefing:** editable sections of settled answers for member questions (seeded; pending
  items say so).
- **Issues:** anyone signed in reports a problem (where, category, urgent) from their phone; editors see it live,
  take it ("I'm on it") and mark it fixed with a note. Medical/safety shows the call-security-first reminder.
- **Offline:** the Hub opens and shows the last-loaded schedule, map, contacts, run of show, etc. when the wifi
  drops (never budget data); a banner says it's a saved copy. Add to home screen for an app-like icon.
- **Access rules are now one table** (`hub_key_access`): each data area's read/write role lives in a row, so
  future features don't need new policy SQL.

# Staff release — Dec 2, 2026 (convention brand, sign-in, My Day, map, Chapter Funds, schedule update)

**Do the steps in SETUP_Dec2026.md in order — run the SQL before uploading the code.**

**Files:** `index.html`, `src/App.jsx`, `src/supabase.js` (replace) · `src/schedulePatchDec2.js`,
`supabase/02_staff_signin.sql`, `public/brand/` (4 images), `public/maps/` (2 images) (new).
Keep every other file as is.

- **Convention brand:** Florida 2027 logo palette (deep teal, palm green, sage, seafoam, sunset peach on cream),
  Montserrat + Lato. Logo in the header, loading screen and sign-in; favicon + phone home-screen icon.
- **Sign-in for everyone:** emailed 6-digit code (or the link in the email); stays signed in on that phone.
  Only people on the new **Access** list (admin tab) get in. Roles: Staff (sees everything but the budget),
  Editor (+ edits schedule, staff plan, contacts, FAQ, map, announcements), Admin (everything).
  Old shared password still works as a fallback for admins.
- **Security fix:** database rules now block anyone who isn't signed in and on the list; budget, income,
  tracker, sponsors and Chapter Funds are admin-only. (Before: all Hub data, including the budget, was readable
  with the public key.)
- **Edit safety:** every save is version-checked. If someone else saved first, nothing is overwritten — their
  version loads and you're told to redo your change. Screens update live when someone saves.
- **Activity log** records each person's name (was always "Andrew"); directory/FAQ/map edits are logged too.
- **Tentative / internal** checkbox on events hides them from staff until confirmed. **Who it's for** label
  on events (Staff only, Private, Invitation only, Guests; $100 …).
- **My Day** (new home tab): pick your name once → right now / up next / your day, rooms open the map,
  add to calendar, what's happening in the hotel now, who to call, Staff Office.
- **Announcements:** editors post updates (optionally urgent) that show at the top for all staff.
- **Contacts:** tap to call or text.
- **Map rebuilt:** Conference Center floors 1–2 traced from the hotel plan; rooms light up with what's in
  them by day and time (or right now during the week); tap a room for its full day; search; "what's where"
  list; around-the-resort spots; the hotel's own floor plan and resort map.
- **Chapter Funds** (Budget → Chapter Funds, admin only): per open chapter — Jan 2027 membership, delegate
  allotment (auto 1/2/3 by size, override allowed), delegates registered, fund balance, available for
  grants, grant status, amount approved, flights, notes. Filters (ACB/HQ, grant status, agreement outstanding,
  has delegates registered), totals row, HQ-run chapters still needing the combined request, outstanding-
  agreement badge, CSV export. Rows come from a one-time CSV import banner — the CSV is never in the code.
  Money columns stay locked if the Hub detects the database is still readable without sign-in.
- **Schedule update (Dec 2)** — Apply banner in Schedule: descriptions + audience labels for every event
  (from the event descriptions doc); Staff Meal 5:00–5:45; Initial Staff Meeting 5:45–6:00 in Gold Office;
  Food Truck Friday → Porte Cochere; new Saturday Lunch — Food Trucks (12–1, Porte Cochere); Closing Dance Party
  → After Party (confirmed); Pre-Dinner Reception confirmed 5:30–6:30; new menu text for the Welcome Reception,
  Pillar Street and Closing Banquet; Friday guest excursion split into the Little Havana ($100) and Wynwood
  ($125) tours; ICA room, Business Operations and Registration Experience open Thu–Sat; Registration Opens
  drops the old History Library room; golf gets a location.

# Budget update — Nov 19, 2026 (grantability per J. Christopher call)

**Files:** `src/budgetPatchNov19.js` (new), `src/App.jsx`. Apply the banner in Admin → Budget. Only grant tiers change.

- **Method:** direct costs of educational segments = 100% ("Direct-Ed"); every other cost undergrads share in
  = undergrad share × educational % ("Program %", replaces "UG-Shared"). Foundation- and Housing-paid lines are
  funded directly and stay Non-grantable.
- **Educational %** is now set by hours in the Budget header: Educational hrs (default 8: Explore + Apply) and
  Fraternal hrs (default 7.75: ICA 1 + ICA 2 + Bond Eternal + Closing Banquet). 8 ÷ 15.75 = 51%. Set Fraternal
  hrs to 5.75 if counsel's letter leaves the banquet out (58%).
- Grant math uses each line's undergrad share (135 of 469 for "All" lines); Direct-Ed "All" lines (Headshots)
  count only the undergrad share. Expense Tracker grant column follows the same math.

# Budget follow-up — Nov 18, 2026 (b)

**Files:** `src/budgetPatchNov18b.js` (new), `src/App.jsx`. A small banner in Admin → Budget renames
"Undergraduate Travel Expense" to "Undergraduate Delegate Hotel & Meals" and removes any airfare line
(the first Nov 18 upload was applied before that step existed). The Overview card now compares the
Foundation **grant** (Grant Support) with grantable spend instead of Foundation Reimbursement.

# Budget update — Nov 18, 2026 (grantability per tax counsel)

**Files:** `src/budgetPatchNov18.js` (new), `src/App.jsx`. Admin → Budget shows the banner once the
Nov 10 budget update is applied; **Apply to live budget** saves it. Income is not changed.

- **Grant tiers** replace the grantable checkbox + %: Direct-Ed (100%), UG-Shared (× UG-Shared rate,
  editable in Budget, default 50%), Non-grantable. Staff-time lines count only when ticked "time-tracked".
  Lines saved before tiers fall back to their old grantable/grantPct.
- **Tagged:** Direct-Ed = Educational Sessions + six new $0 UG Ed lines (Explore/Museum of Discovery &
  Science, HandsOn South Florida supplies, facilitators + presenters, 305 buses, Palmetto room rental,
  Pinnacle education AV). UG-Shared = all Undergraduate Travel lines. Everything else Non-grantable.
- **Staff Ed Time** ($0, Direct-Ed, needs daily time records) and **Direct Mail – Alumni Registration
  Drive** ($3,000, Fraternity, Non-grantable) added.
- **Overview:** "Grantable vs. eligible pool" KPI with % of total budget as the secondary stat (old target
  text removed); Foundation reimbursement vs. grantable variance card (also on the Foundation tab);
  editable Notes field with the J. Christopher 11/17/26 note.
- **Undergrad travel:** the Fraternity no longer pays it, so any airfare line is removed and the category is
  renamed "Undergraduate Delegate Hotel & Meals" (hotel + meals stay, UG-Shared).
- **Foundation grant card** compares grantable spend with the grant line ("Grant Support") in Income, not
  Foundation Reimbursement, which now nets the Foundation's own event costs to $0.
- **Expense Tracker** grant column now follows the tagged budget line's tier.
- Seed expenses regenerated with the patch applied.

# Schedule + budget update — Nov 10, 2026 (Housing + Foundation meetings)

**Files:** `src/App.jsx` (changed), `src/schedulePatchNov10.js` (new), `src/budgetPatchNov10.js` (new).
Keep `src/schedulePatch.js` and `src/budgetPatch.js` from Nov 5 (unchanged, included). No Supabase schema change.

**How it applies:** updates now run in order. After deploy, Admin → Schedule shows the Nov 5
banner first if it hasn't been applied yet; once it is, the Nov 10 banner appears. Same for
Admin → Budget. Nothing is saved until you click Apply.

**Schedule (7 edits)**
1. History Library + Housing Experience combined → "Housing Experience + History Library",
   Palmetto 11, open Fri–Sat, owners Amy Poklinkoski / Elizabeth Allouche. TV added to AV.
2. Singing Pilgrims rehearsals (Thu/Fri/Sat) → Palmetto 10, since Palmetto 11 is now the
   Housing Experience all weekend.
3. Thu 11 AM → "Housing Committee + Housing Board Meetings" at the same time (Keys Boardroom + Palmetto 4).
4. ICA Session 1 description notes Ken's housing remarks launching the room.
5. New: Housing VIP Reception, Fri 5:00–5:45 PM, Palmetto 11 (private, sponsor-paid, Housing-led).
6. Pillar Street setup: paddle raise is the only ask; silent auction runs all weekend; no live auction.
7. Saturday Alumni Experiences setup: ~$50 each, first come first served + waitlist (pending Phil/Justin).

**Budget (3 edits)**
1. New Housing line: "Housing Experience + History Library — room build (Palmetto 11)", $5,000.
2. History Library line renamed as the archive display inside that room (stays $1,000, Fraternity).
3. Income: Housing Corp Reimbursement = all Housing-tagged lines, so Housing nets to $0.

Not included (waiting on decisions, final by Jan 19): Saturday ticket prices in the Income tab,
catering per person, 1899/giving society event, Michelle's Closet.

# Budget update — Nov 5, 2026

**Files:** `src/budgetPatch.js` (new), `src/App.jsx`. Admin → Budget shows a gold banner with
17 line edits and the net effect on the convention budget; **Apply to live budget** saves them.
Covers Foundation budget v6 (Pillar Street catering at $95 × 459, auction vendor, storefronts,
AV, MC split, Alcove, No. 1 Pillar Street, Saturday wine + cigar), Michelle's Closet
(Men's Wearhouse kits + Thursday tailoring, Foundation fund), 1899 Society removed, bourbon
dropped, and the Foundation Reimbursement recalculated to match. Lines with Expense Tracker
actuals are zeroed, never deleted.

**Schedule v3:** room decisions folded into the schedule update (Alcove → Palmetto 7, Alumni Ed
→ Palmetto 1–3, food trucks outdoors by the Majestic, No. 1 Pillar Street + dance party +
pre-dinner reception in the Majestic Foyer, Pilgrim Degree ballroom-only) and AV companies
aligned to rooms (Pixel Point = Majestic Ballroom, Pinnacle Live = everything else).

# Schedule update — Nov 5, 2026

**Files:** `src/App.jsx` (changed), `src/schedulePatch.js` (new). No Supabase schema change.

The live schedule is stored in Supabase, so the edits ship as a one-time update you
apply from the Hub. After deploy, open the Hub → Admin → Schedule. A gold banner lists
all 15 edits with a status for each ("change", "already done", or "not found"). Click
**Apply to live schedule** to save them (logged in Activity). The banner then disappears.

**v2 additions (same banner):** ICA titles (Session 1: Next Era in Action · Session 2:
Next Era of Value), Saturday evening times (reception 5:30–6:30, banquet 7–9), Closing
Dance Party 9–11 (tentative), Welcome Reception awards notes, No. 1 Pillar Street
stewardship station (ongoing Wed–Sat), and a description on every event.

**Descriptions:** events now have a Description field (edit modal). It shows under the
event name in List and Hour-by-hour, in the Day-of hover, and is searchable. The update
only fills descriptions that are blank, so anything you've typed is kept.

**Staff Plan sync:** event blocks pick up this update's changes (times, rooms, names) only
where the block still matched the old event, so deliberate early arrivals stay put.
Duty/floating blocks aren't touched. Event blocks with no matching event are listed in the
banner for a manual look; nothing is deleted.

Seed data in `App.jsx` was regenerated with the same edits, and "Hotel Lobby Bar" was
added to the room picker.

# Convention Hub — refinement pass (Staff Plan, Calendar, Budget)

This update adds five requested features. **No Supabase schema change is needed** —
the new fields live inside the existing JSON blobs, so you can deploy this exactly
like before (push to GitHub → Netlify rebuilds). Existing saved data stays intact.

## 1. Staff Plan — bulk upload
- **Template** button downloads `staff_plan_template.csv` (columns: person, date,
  start, end, room, kind, label) pre-filled with three example rows.
- **Bulk upload CSV** parses a filled-in sheet and creates every block at once.
  - Accepts 24h (`14:00`) or 12h (`2:00 PM`) times, and `YYYY-MM-DD` or `M/D/YYYY` dates.
  - Multiple rooms in one cell: separate with `;`.
  - `kind` accepts event / duty / floating (anything else defaults to duty).
  - Rows missing a person or date are skipped, and you get a summary of how many
    were added vs. skipped.

## 2. Staff Plan — add to calendar (.ics)
- **Per block** — each block row has a "Calendar" button that downloads a single `.ics`.
- **Per day** — each day header has "Add day to calendar."
- **Whole plan** — "Add full plan to calendar" exports everything for the selected person.
- `.ics` is the universal format — opens in Apple Calendar, Google Calendar, Outlook,
  etc., no login or API connection required. Times are written as local time (Eastern
  on-site in Miami).

## 3. Budget — Overview dashboard
- New **Overview** sub-tab (now the default landing tab in Budget).
- Projected income vs. projected expense, net position (surplus/shortfall),
  grantable spend vs. target.
- Income-vs-expense chart + expense-by-category chart.
- An "Actuals — tracking against projections" strip: income to date, spend to date,
  net to date, and registration progress, each with a progress bar.

## 4. Budget — actuals locked, estimates stay editable
- The **Actual** column on the Budget tab is now **read-only**. It rolls up from
  Expense Tracker entries tagged to that line — real transactions drive actuals
  instead of hand-typed numbers.
- The **Expense Tracker** has a new **"Budget Line"** column: tag each logged
  expense to the budget line it belongs to, and it flows into that line's Actual,
  the category subtotal, the Overview "spend to date," and the Foundation
  reconciliation. A KPI shows how many entries are still untagged.
- **Estimates stay fully editable** — type a flat amount, or set qty × unit and flip
  on "scales" for lines that follow the attendee count. (The `scales` flag is the
  one to review per line for flat-cost items that shouldn't move with registration.)

## 5. Schedule — view options
- Toggle between **List** (the original), **Hour-by-hour** (a time-rail agenda), and
  **Day-of** (a calendar-style day grid with time-scaled, overlap-packed event blocks).
- All existing filters (by event / by person, day, search) apply to every view.

## Consistency note
- The Foundation reconciliation tab's "paid / settled" now also reads from the
  tracker rollup, so it stays consistent with the new actuals model.
