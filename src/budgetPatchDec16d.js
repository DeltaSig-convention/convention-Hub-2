/* =====================================================================
   Budget update — Dec 16, 2026, part 4 (end-of-day check)
   1. Adds the kids and teens tickets (meals only), qty 0 until we have
      an estimate: Kids 4–12 $165, Teens 13–18 $290. Under 4 free.
   2. Registration windows read "Jan 25 – Jun 15" (launch date) instead of
      "12/10 - 6/15".
   3. Guest tours priced as on the website: Little Havana $100, Wynwood $125.
   4. Saturday wine tasting ticket $250, same as cigar rolling (Foundation tickets).
   ===================================================================== */

export const BUDGET_PATCH_ID = "budget-2026-12-16d";
export const BUDGET_PATCH_LABEL = "Dec 16, 2026 budget update, part 4 (kids and teens tickets, windows, tour and Saturday prices)";

const KIDS = [
  { id: "r-kids", group: "Guests", tier: "Kids 4–12 (meals only)", qty: 0, price: 165, actualQty: 0, actualTotal: 0, window: "All year · Welcome Reception + kids' banquet plate" },
  { id: "r-teens", group: "Guests", tier: "Teens 13–18 (meals only)", qty: 0, price: 290, actualQty: 0, actualTotal: 0, window: "All year · Welcome Reception + banquet entrée" },
];
const WIN = "Jan 25 – Jun 15";

export function previewBudgetPatch(expenses, income) {
  let inc = income || {};
  const reg = inc.registration || [];
  const log = [];
  const missing = KIDS.filter((k) => !reg.some((r) => r.id === k.id || /kids|teens/i.test(r.tier || "")));
  let nextReg = [...reg, ...missing];
  log.push({ n: 1, label: "Kids 4–12 $165 and Teens 13–18 $290 tickets (meals only, qty 0 to start)", status: missing.length ? "change" : "already done" });
  let w = 0;
  nextReg = nextReg.map((r) => {
    const main = /^registration$/i.test(r.tier || "") || (r.group === "Undergraduate" && /^undergraduate$/i.test(r.tier || ""));
    if (!main || r.window === WIN) return r;
    w++; return { ...r, window: WIN };
  });
  log.push({ n: 2, label: `Registration windows read "${WIN}"`, status: w ? "change" : "already done" });
  if (missing.length || w) inc = { ...inc, registration: nextReg };

  const TOURS = [[/little havana/i, 100], [/wynwood/i, 125]];
  let tc = 0;
  const addons = (inc.addons || []).map((a) => {
    const hit = TOURS.find(([rx]) => rx.test(a.event || ""));
    if (!hit || Number(a.price) === hit[1]) return a;
    tc++; return { ...a, price: hit[1] };
  });
  if (tc) inc = { ...inc, addons };
  log.push({ n: 3, label: "Guest tours: Little Havana $100, Wynwood $125 (website prices)", status: tc ? "change" : "already done" });

  const f = inc.foundation || {};
  let wc = 0;
  const tickets = (f.tickets || []).map((t) => {
    if (!/wine/i.test(t.event || "") || Number(t.price) === 250) return t;
    wc++; return { ...t, price: 250 };
  });
  if (wc) inc = { ...inc, foundation: { ...f, tickets } };
  log.push({ n: 4, label: "Saturday wine tasting ticket $250, same as cigar rolling (Foundation side)", status: wc ? "change" : (f.tickets ? "already done" : "not found") });
  return { nextExpenses: expenses, nextIncome: inc, log,
    pending: log.filter((l) => l.status === "change").length,
    delta: { expense: 0, income: 0, net: 0 } };
}
