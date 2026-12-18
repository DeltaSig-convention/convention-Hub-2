# Convention Hub — Dec 18, 2026: Finance release

This replaces the earlier Dec 18 GL zip. Upload this one only.

## 1. Run one SQL file (about 2 minutes)
1. Supabase → **SQL Editor** → **New query**.
2. Paste all of `supabase/04_finance_receipts.sql` → **Run**.
3. The result should list four rules that start with "receipts admin". This creates a **private** bucket for receipt photos that only admins can open.

## 2. Upload the code to GitHub
Replace or add these files:
- `src/App.jsx` (replace)
- `src/supabase.js` (replace)
- `public/sw.js` (replace)
- `CHANGELOG.md` (replace)
- `src/qbCategories.js` (new)
- `src/budgetPatchDec18.js` (new)
- `src/financeLogic.js` (new)
- `supabase/04_finance_receipts.sql` (new, for the record)

Netlify rebuilds by itself. If the build fails, send me the Netlify deploy log.

## 3. One-time steps in the Hub
1. Admin → **Budget**. Apply the banner **"Dec 18, 2026 budget update (QuickBooks categories)"**. It puts a QuickBooks category on every line, with no dollar change.
2. Budget → **Expense Tracker** → **Fill blank QB categories from budget line**. Then fix the site-visit entries that QuickBooks coded to Airfare, Taxis, Car Rental or Parking. The next QuickBooks import also sorts these out.

## 4. The monthly cycle (Budget → Finance & Monthly Report)
| When | Step | Where |
|---|---|---|
| As you spend | Snap the receipt and log it: vendor, total, budget line, photo | **Add receipt** |
| ~3rd of the month, after Courtney's books are in | QuickBooks → Transaction Detail by Account, last month, Project = Miami 2027 Convention → Export to CSV → upload, check the review table → **Import** | **Import QuickBooks** |
| Same day | Casey's site → export **all orders to date** → upload. Match ticket types the first time; the Hub remembers them | **Import registrations** |
| Same day | Clear the open items (receipts QuickBooks hasn't matched, entries without a budget line) | **Monthly report** |
| Same day | Add a note → **Close month** → **Report (.doc)** + **CSV** → **Copy email** → send to Courtney | **Monthly report** |

How matching works:
- A receipt counts as verified when QuickBooks shows the same amount within 21 days. If you logged the same vendor twice for the same amount, the closer date wins.
- Re-importing a file never duplicates anything. Rows already in the tracker are skipped.
- Each time you pick a budget line for a vendor, the Hub remembers it. Next month that vendor is pre-filled.
- Closing a month locks its tracker entries. Use **Reopen month** if Courtney posts a late correction.
- Income "this month" is the change since the last import before the month started. Import registrations at least once a month so this stays accurate.

## Before launch (Jan 25)
Ask Casey for a sample of the order export from the new site. It needs these columns: ticket/product name, quantity, **amount actually paid** (matters for payment plans), payment status and order date. Run it through **Import registrations** once to confirm the mapping before real orders start.
