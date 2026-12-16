/* =====================================================================
   Budget update — Dec 16, 2026, part 2 (Phil + finance meeting)
   ---------------------------------------------------------------------
   1. One registration price through June 15 (Phil): alumni and guest tiers $650,
      undergraduate paid tiers $600. After-June-15 tiers are left alone (see Dec 16c).
      Discount tiers (former staff, host chapter, special, $0 delegates)
      are left alone.
   2. Fraternity grant from the Foundation set at $112,000 (Dec 16 finance
      meeting: Courtney, Patrick). Excludes Michelle's Closet.
   3. Michelle's Closet lines: marked pending Phil's February decision;
      funded only from the Michelle's Closet fund and must net to zero.
   ===================================================================== */

export const BUDGET_PATCH_ID = "budget-2026-12-16b";
export const BUDGET_PATCH_LABEL = "Dec 16, 2026 budget update, part 2 ($650 through June 15, $112K grant, Michelle's Closet note)";

const FLAT = { Alumni: 650, Guests: 650, Guest: 650, Undergraduate: 600 };
const PRICED_TIER = /early|^registration$|regular|standard|general/i; // after-June-15 tiers stay higher (Dec 16c)
const GRANT = 112000;
const MC_NOTE = "Pending Phil's decision (after January 2027). Funded only from the Michelle's Closet fund and must net to zero; not part of the $112K Fraternity grant (Courtney, Dec 16).";

const regTotal = (inc) => (inc.registration || []).reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.price) || 0), 0);

export function previewBudgetPatch(expenses, income, tracker) {
  let exp = expenses || [];
  let inc = income || {};
  const log = [];
  let dInc = 0;

  // 1. Flat registration pricing.
  const reg = inc.registration || [];
  let changed = 0;
  const nextReg = reg.map((r) => {
    const target = FLAT[r.group];
    if (!target || !PRICED_TIER.test(r.tier || "") || !(Number(r.price) > 0) || Number(r.price) === target) return r;
    changed++;
    return { ...r, price: target, window: r.window ? `${r.window} ($${target} through Jun 15)` : `$${target} through Jun 15` };
  });
  if (!reg.length) log.push({ n: 1, label: "Registration through June 15: alumni and guests $650, undergraduates $600", status: "not found" });
  else if (!changed) log.push({ n: 1, label: "Registration through June 15: alumni and guests $650, undergraduates $600", status: "already done" });
  else {
    const before = regTotal(inc);
    inc = { ...inc, registration: nextReg };
    dInc += regTotal(inc) - before;
    log.push({ n: 1, label: `Registration through June 15: alumni and guests $650, undergraduates $600 (${changed} tier${changed === 1 ? "" : "s"})`, status: "change" });
  }

  // 2. Fraternity grant $112K.
  const other = inc.other || [];
  const g = other.find((o) => /grant support|foundation grant/i.test(o.label || ""));
  if (!g) log.push({ n: 2, label: "Fraternity grant from the Foundation: $112,000", status: "not found" });
  else if (Number(g.budgeted) === GRANT) log.push({ n: 2, label: "Fraternity grant from the Foundation: $112,000", status: "already done" });
  else {
    dInc += GRANT - (Number(g.budgeted) || 0);
    inc = { ...inc, other: other.map((o) => o === g ? { ...o, budgeted: GRANT, note: "Set Dec 16, 2026 (Courtney, Patrick): $112K Fraternity grant; excludes Michelle's Closet" } : o) };
    log.push({ n: 2, label: `Fraternity grant from the Foundation: $112,000 (was $${(Number(g.budgeted) || 0).toLocaleString()})`, status: "change" });
  }

  // 3. Michelle's Closet note.
  const isMC = (r) => /michelle/i.test(r.item || "");
  const mc = exp.filter(isMC);
  if (!mc.length) log.push({ n: 3, label: "Michelle's Closet lines: pending February decision, fund-only", status: "not found" });
  else if (mc.every((r) => (r.description || "").includes("Pending Phil's decision"))) log.push({ n: 3, label: "Michelle's Closet lines: pending February decision, fund-only", status: "already done" });
  else {
    exp = exp.map((r) => isMC(r) && !(r.description || "").includes("Pending Phil's decision") ? { ...r, description: `${MC_NOTE} ${r.description || ""}`.trim(), grantable: false } : r);
    log.push({ n: 3, label: "Michelle's Closet lines: pending February decision, fund-only", status: "change" });
  }

  return { nextExpenses: exp, nextIncome: inc, log,
    pending: log.filter((l) => l.status === "change").length,
    delta: { expense: 0, income: dInc, net: dInc } };
}
