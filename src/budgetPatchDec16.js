/* =====================================================================
   Budget update — Dec 16, 2026 (MODS contract + deposit)
   ---------------------------------------------------------------------
   MODS (Museum of Discovery and Science), Order #14739595:
   Friday Explore program, Aug 6, 2027, 1:00 PM, 130 undergraduates.
   Contract total $3,380. $390 deposit paid by phone Dec 15, 2026.
   $2,990 balance due 7 days before the visit (Jul 30, 2027).
   Final headcount due Jul 23, 2027.

   1. Sets the "UG Ed — Friday Explore" line to $3,380.
   2. Takes the same $3,380 out of "Educational Sessions" so it isn't
      counted twice (as that line's note asks).
   3. Logs the $390 deposit in the Expense Tracker, tagged to the
      Explore line, so it shows as spend to date.
   4. Renames the Saturday service line: HandsOn South Florida was
      shelved Dec 16, partner TBD.
   ===================================================================== */

export const BUDGET_PATCH_ID = "budget-2026-12-16";
export const BUDGET_PATCH_LABEL = "Dec 16, 2026 budget update (MODS contract + $390 deposit)";

const MODS_TOTAL = 3380;
const MODS_DEPOSIT = 390;
const MODS_NOTE = "MODS Order #14739595 — Fri Aug 6, 2027, 1:00 PM, 130 undergrads. Contract $3,380 signed Dec 15, 2026. $390 deposit paid Dec 15, 2026; $2,990 balance due Jul 30, 2027 (7 days before). Final headcount due Jul 23. Contact: Megan Speck. Program lead: Chris Williams.";

const norm = (s) => (s || "").toLowerCase();
const est = (r) => ((r.quantity > 0 && r.unitCost > 0) ? r.quantity * r.unitCost : (r.estimated || 0));
const isExplore = (r) => r.id === "e200" || /^ug ed — friday explore/.test(norm(r.item));
const isEdEnvelope = (r) => /^educational sessions/.test(norm(r.item));
const isSatService = (r) => r.id === "e201" || /^ug ed — saturday service/.test(norm(r.item));
const isModsDeposit = (t) => /mods|museum of discovery/i.test(t.vendor || "") && Number(t.cost) === MODS_DEPOSIT;

function setAmount(r, amount) {
  const q = r.quantity > 0 ? r.quantity : 1;
  return { ...r, quantity: q, unitCost: amount / q, estimated: amount };
}

export function previewBudgetPatch(expenses, income, tracker, estimator = est) {
  let exp = expenses || [];
  let trk = tracker || [];
  const log = [];
  let dExp = 0;

  // 1 + 2. MODS line to $3,380, and the same amount out of the envelope.
  const explore = exp.find(isExplore);
  const envelope = exp.find(isEdEnvelope);
  if (!explore) {
    log.push({ n: 1, label: "Set “UG Ed — Friday Explore (MODS)” to $3,380 with the contract terms", status: "not found" });
    log.push({ n: 2, label: "Take $3,380 out of “Educational Sessions” so it isn't counted twice", status: "not found" });
  } else if (estimator(explore) === MODS_TOTAL) {
    log.push({ n: 1, label: "Set “UG Ed — Friday Explore (MODS)” to $3,380 with the contract terms", status: "already done" });
    log.push({ n: 2, label: "Take $3,380 out of “Educational Sessions” so it isn't counted twice", status: "already done" });
  } else {
    const before = estimator(explore);
    exp = exp.map((r) => isExplore(r)
      ? { ...setAmount(r, MODS_TOTAL), item: "UG Ed — Friday Explore program (Museum of Discovery & Science)", description: MODS_NOTE, approval: "Approved", approver: r.approver || "Andrew Thomas" }
      : r);
    dExp += MODS_TOTAL - before;
    log.push({ n: 1, label: "Set “UG Ed — Friday Explore (MODS)” to $3,380 with the contract terms", status: "change" });
    if (envelope) {
      const cut = MODS_TOTAL - before;
      const next = Math.max(0, Math.round(estimator(envelope) - cut));
      dExp -= estimator(envelope) - next;
      exp = exp.map((r) => isEdEnvelope(r)
        ? { ...setAmount(r, next), description: `${(r.description || "").replace(/\s*MODS \$3,380 moved.*$/, "")} MODS $3,380 moved to its own line Dec 16, 2026.`.trim() }
        : r);
      log.push({ n: 2, label: `Take $3,380 out of “Educational Sessions” so it isn't counted twice (now ${"$" + next.toLocaleString()})`, status: "change" });
    } else {
      log.push({ n: 2, label: "Take $3,380 out of “Educational Sessions” so it isn't counted twice", status: "not found" });
    }
  }

  // 3. Log the deposit in the Expense Tracker.
  if (trk.some(isModsDeposit)) {
    log.push({ n: 3, label: "Log the $390 MODS deposit (paid Dec 15) in the Expense Tracker", status: "already done" });
  } else {
    const line = exp.find(isExplore);
    trk = [{
      id: "t-mods-deposit", date: "2026-12-15", vendor: "Museum of Discovery and Science (MODS)", cost: MODS_DEPOSIT,
      desc: "Deposit, Order #14739595 — Friday Explore program, Aug 6, 2027 (130 undergrads). Balance $2,990 due Jul 30, 2027.",
      category: line ? line.category : "Event Production & General Program Needs", subcategory: "Undergraduate Education",
      dept: "DSP", project: "Miami 2027 Convention", account: "", method: "Card", pstatus: "Paid",
      requestedBy: "Chris Williams", approvedBy: "Andrew Thomas", approvalDate: "2026-12-15",
      contractReq: true, contractSigned: true, grantable: true, grantPct: 100, budgetLineId: line ? line.id : "",
    }, ...trk];
    log.push({ n: 3, label: "Log the $390 MODS deposit (paid Dec 15) in the Expense Tracker", status: "change" });
  }

  // 4. Saturday service line rename.
  const sat = exp.find(isSatService);
  if (!sat) log.push({ n: 4, label: "Rename the Saturday service line (HandsOn shelved; partner TBD)", status: "not found" });
  else if (/partner tbd/i.test(sat.item)) log.push({ n: 4, label: "Rename the Saturday service line (HandsOn shelved; partner TBD)", status: "already done" });
  else {
    exp = exp.map((r) => isSatService(r) ? { ...r, item: "UG Ed — Saturday service project (partner TBD)",
      description: "HandsOn South Florida shelved Dec 16, 2026 ($16K–$20K+ quote). ~$12K Saturday budget incl. buses; Chris and Andrew sourcing a partner by Jan 25." } : r);
    log.push({ n: 4, label: "Rename the Saturday service line (HandsOn shelved; partner TBD)", status: "change" });
  }

  return { nextExpenses: exp, nextIncome: income || {}, nextTracker: trk, log,
    pending: log.filter((l) => l.status === "change").length,
    delta: { expense: dExp, income: 0, net: -dExp } };
}
