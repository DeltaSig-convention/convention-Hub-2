/* =====================================================================
   Budget update — Dec 18, 2026 (QuickBooks categories)
   ---------------------------------------------------------------------
   Gives every budget line its QuickBooks category (GL line) and class.
   Lines that already have one are left alone, so this is safe to re-run.
   Expense Tracker entries are NOT changed here: use "Fill blanks from
   budget line" on the Expense Tracker (or set each entry by hand) so
   real transactions keep whatever QuickBooks actually coded them to.
   No dollar change.
   ===================================================================== */
import { QB_LINE_MAP, qbDefaultFor } from "./qbCategories.js";

export const BUDGET_PATCH_ID = "budget-2026-12-18-qb";
export const BUDGET_PATCH_LABEL = "Dec 18, 2026 budget update (QuickBooks categories)";

export function previewBudgetPatch(expenses, income) {
  let byId = 0, byCat = 0, none = 0;
  const next = (expenses || []).map((e) => {
    if (e.qbCategory) return e;
    const code = qbDefaultFor(e);
    if (!code) { none++; return e; }
    if (QB_LINE_MAP[e.id]) byId++; else byCat++;
    return { ...e, qbCategory: code };
  });
  const log = [
    { n: 1, label: `${byId} lines get their QuickBooks category from the Dec 18 mapping`, status: byId ? "change" : "already done" },
    { n: 2, label: `${byCat} lines added since get their budget category's default — check them on the By GL tab`, status: byCat ? "change" : "already done" },
  ];
  if (none) log.push({ n: 3, label: `${none} lines have no default; set them on the Budget tab`, status: "not found" });
  return { nextExpenses: next, nextIncome: income, log,
    pending: byId + byCat,
    delta: { expense: 0, income: 0, net: 0 } };
}
