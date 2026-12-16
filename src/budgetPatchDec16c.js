/* =====================================================================
   Budget update — Dec 16, 2026, part 3 (Andrew's follow-up)
   ---------------------------------------------------------------------
   1. Prices still go up after June 15: alumni and guests $975,
      undergraduates $800. Adds the guest and undergraduate late tiers
      (qty 0) if they don't exist; resets the alumni late tier if part 2
      flattened it.
   2. Pillar Street catering back to $95/person ($43,605), matching the
      Foundation budget approved Dec 16 (v6).
   3. Foundation money is kept apart from convention income:
      - Saturday wine + cigar tickets move out of convention add-ons into
        income.foundation.tickets (the Foundation keeps that revenue).
      - The paddle raise ($59,500) and silent auction ($35,000) are
        recorded in income.foundation.lines.
      income.foundation is not part of computeIncome, so none of it counts
      toward convention income.
   4. Foundation Reimbursement = every Foundation-tagged expense line
      except Michelle's Closet (that has its own fund line), so the
      convention nets the Foundation to $0.
   ===================================================================== */

export const BUDGET_PATCH_ID = "budget-2026-12-16c";
export const BUDGET_PATCH_LABEL = "Dec 16, 2026 budget update, part 3 (June 15 increase, $95 catering, Foundation budget kept separate)";

const LATE = { Alumni: 975, Guests: 975, Undergraduate: 800 };
const isLate = (t) => /after june|late/i.test(t || "");
const isSat = (a) => /wine|cigar/i.test(a.event || "");
const isMC = (r) => /michelle/i.test(r.item || "");
const isCatering = (r) => r.entity === "Foundation" && /pillar street catering/i.test(r.item || "");
const est = (r) => (r.quantity > 0 && r.unitCost > 0) ? r.quantity * r.unitCost : (r.estimated || 0);

const FDN_LINES = [
  { id: "f-paddle", label: "Paddle raise (Friday, one ask)", budgeted: 59500, conservative: 44625, actual: 0, note: "157 hands, $10K lead gift down to $25 undergrad tier. Approved Dec 16, 2026 (Foundation budget v6)." },
  { id: "f-auction", label: "Silent auction (donated items only)", budgeted: 35000, conservative: 26250, actual: 0, note: "Silent only. Patrick + Nathan checking inventory; Visitors Bureau for South Florida donations." },
];

export function previewBudgetPatch(expenses, income) {
  let exp = expenses || [];
  let inc = income || {};
  const log = [];
  let dInc = 0, dExp = 0;

  // 1. After-June-15 prices.
  const reg = inc.registration || [];
  let nextReg = reg.map((r) => {
    const target = LATE[r.group];
    if (!target || !isLate(r.tier) || Number(r.price) === target) return r;
    return { ...r, price: target, window: "After Jun 15" };
  });
  ["Guests", "Undergraduate"].forEach((g) => {
    if (!nextReg.some((r) => r.group === g && isLate(r.tier)))
      nextReg = [...nextReg, { id: `r-late-${g.toLowerCase()}`, group: g, tier: "After June 15", qty: 0, price: LATE[g], actualQty: 0, actualTotal: 0, window: "After Jun 15" }];
  });
  const changedReg = JSON.stringify(nextReg) !== JSON.stringify(reg);
  const regLabel = "After June 15: alumni and guests $975, undergraduates $800";
  if (!reg.length) log.push({ n: 1, label: regLabel, status: "not found" });
  else if (!changedReg) log.push({ n: 1, label: regLabel, status: "already done" });
  else {
    const t = (a) => a.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.price) || 0), 0);
    dInc += t(nextReg) - t(reg);
    inc = { ...inc, registration: nextReg };
    log.push({ n: 1, label: regLabel, status: "change" });
  }

  // 2. Catering $95.
  const cat = exp.find(isCatering);
  if (!cat) log.push({ n: 2, label: "Pillar Street catering at $95/person", status: "not found" });
  else if (Number(cat.unitCost) === 95) log.push({ n: 2, label: "Pillar Street catering at $95/person", status: "already done" });
  else {
    const before = est(cat);
    const next = { ...cat, unitCost: 95, estimated: (Number(cat.quantity) || 0) * 95 };
    dExp += est(next) - before;
    exp = exp.map((r) => r === cat ? next : r);
    log.push({ n: 2, label: `Pillar Street catering at $95/person (${cat.quantity} guests, was $${cat.unitCost})`, status: "change" });
  }

  // 3. Foundation income kept separate.
  const addons = inc.addons || [];
  const sat = addons.filter(isSat);
  const f = inc.foundation || {};
  const hasLines = (f.lines || []).some((l) => l.id === "f-paddle");
  if (!sat.length && hasLines) log.push({ n: 3, label: "Foundation income kept separate (paddle raise, silent auction, Saturday tickets)", status: "already done" });
  else {
    const satRev = sat.reduce((s, a) => s + (a.attendees || 0) * (a.price || 0), 0);
    dInc -= satRev;
    inc = { ...inc,
      addons: addons.filter((a) => !isSat(a)),
      foundation: { ...f,
        lines: hasLines ? f.lines : [...(f.lines || []), ...FDN_LINES],
        tickets: [...(f.tickets || []), ...sat],
        approved: f.approved || { date: "2026-12-16", totalIn: 122250, totalOut: 99671, net: 22579, conservativeNet: -6044, source: "Foundation_Convention_Budget_2027_v6.xlsx" } } };
    log.push({ n: 3, label: `Foundation income kept separate: paddle $59,500 + silent auction $35,000 recorded on the Foundation side; Saturday tickets (${sat.length}, $${satRev.toLocaleString()}) moved out of convention add-ons`, status: "change" });
  }

  // 4. Foundation Reimbursement = Foundation-tagged lines except Michelle's Closet.
  const owed = Math.round(exp.filter((r) => r.entity === "Foundation" && !isMC(r)).reduce((s, r) => s + est(r), 0));
  const other = inc.other || [];
  const fr = other.find((o) => /foundation reimbursement/i.test(o.label || ""));
  if (!fr) log.push({ n: 4, label: "Foundation Reimbursement matches Foundation-tagged costs", status: "not found" });
  else if (Number(fr.budgeted) === owed) log.push({ n: 4, label: `Foundation Reimbursement $${owed.toLocaleString()}`, status: "already done" });
  else {
    dInc += owed - (Number(fr.budgeted) || 0);
    inc = { ...inc, other: other.map((o) => o === fr ? { ...o, budgeted: owed, note: "Every Foundation-tagged line except Michelle's Closet (own fund line). Nets the Foundation to $0 in the convention budget. Foundation income (paddle, auction, Saturday tickets) is tracked on the Foundation tab, not here." } : o) };
    log.push({ n: 4, label: `Foundation Reimbursement $${owed.toLocaleString()} (was $${(Number(fr.budgeted) || 0).toLocaleString()})`, status: "change" });
  }

  return { nextExpenses: exp, nextIncome: inc, log,
    pending: log.filter((l) => l.status === "change").length,
    delta: { expense: dExp, income: dInc, net: dInc - dExp } };
}
