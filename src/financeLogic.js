/* =====================================================================
   Finance logic — Dec 18, 2026
   ---------------------------------------------------------------------
   Pure functions (no React) behind the Finance tab:
   1. QuickBooks import: parse a Transaction Detail CSV, find duplicates,
      match receipts already logged, suggest budget lines.
   2. Registration import: count Casey's site export by ticket type and
      fill the Income tab's actuals.
   3. Monthly report: budget vs actual by QuickBooks category and class,
      income by tier, open items. Builds the doc (HTML / Word) and CSV.
   ===================================================================== */
import { QB_CATEGORIES, QB_BY_CODE, qbLabel, qbClass } from "./qbCategories.js";

/* ---------------------------- CSV + small helpers ---------------------------- */
export function parseCSVText(text) {
  const rows = []; let row = [], cell = "", q = false;
  const s = String(text || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && s[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
export const csvCellOut = (x) => `"${String(x ?? "").replace(/"/g, '""')}"`;
export const money = (v) => {
  if (v === null || v === undefined) return 0;
  let t = String(v).trim(); if (!t) return 0;
  const neg = /^\(.*\)$/.test(t) || /^-/.test(t);
  t = t.replace(/[()$,\s-]/g, "");
  const n = parseFloat(t); return isNaN(n) ? 0 : (neg ? -n : n);
};
export function isoDate(v) {
  const t = String(v || "").trim(); if (!t) return "";
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m) { const y = m[3].length === 2 ? "20" + m[3] : m[3]; return `${y}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`; }
  const d = new Date(t); return isNaN(d) ? "" : d.toISOString().slice(0, 10);
}
const dayDiff = (a, b) => Math.abs((new Date(a + "T00:00:00") - new Date(b + "T00:00:00")) / 86400000);
export const monthOf = (d) => (d || "").slice(0, 7);
export const monthLabel = (m) => { if (!m) return ""; const [y, mo] = m.split("-").map(Number); return new Date(y, mo - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }); };
export function normVendor(v) {
  return String(v || "").toLowerCase()
    .replace(/\b(llc|inc|co|corp|corporation|ltd|the|com|www)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ").trim().split(" ").slice(0, 3).join(" ");
}
const tokens = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.length > 4 ? w.replace(/(es|s)$/, "") : w);
const STOP = new Set(["the", "and", "for", "with", "from", "convention", "miami", "2027", "inc", "llc", "payment", "deposit", "invoice", "bill"]);

/* ---------------------------- QuickBooks account → category ---------------------------- */
const ACCT_TO_CODE = Object.fromEntries(QB_CATEGORIES.filter((c) => c.acct && c.acct !== "6806").map((c) => [c.acct, c.code]));
const NAME_ALIASES = [
  [/vehicle rental|car rental/i, "5208"], [/taxi|shared ride|uber|lyft/i, "5207"], [/gas|mileage/i, "5213"],
  [/printing|photocop|copying/i, "6330"], [/shipping|postage/i, "6320"], [/board meeting/i, "6523"],
  [/memberships|dues/i, "6520"], [/advertis|social media/i, "6521"], [/software/i, "6515"], [/speaker/i, "6744"],
  [/recognition.*chapter/i, "6731"], [/recognition/i, "6730"], [/bonus|gift card/i, "5013"], [/retreat/i, "6810"],
  [/other supplies|decor/i, "6808"], [/travel meals/i, "5214"], [/per diem/i, "5212"], [/parking|toll/i, "5211"],
  [/hotel/i, "5206"], [/airfare/i, "5205"], [/other travel/i, "5210"], [/entertainment/i, "6742"],
  [/food & beverage|food and beverage/i, "6741"], [/office supplies/i, "6310"], [/initiation/i, "6710"],
  [/yitbox/i, "6715"], [/charter/i, "6720"], [/professional dev/i, "6550"],
];
export function qbCodeFromAccount(text) {
  const t = String(text || "");
  if (!t.trim()) return "";
  if (/location|lodging/i.test(t)) return "6806L";
  if (/activities/i.test(t)) return "6806A";
  if (/event.*travel|members.*staff/i.test(t)) return "6806T";
  const num = (t.match(/\b(\d{4})\b/) || [])[1];
  if (num && ACCT_TO_CODE[num]) return ACCT_TO_CODE[num];
  if (num === "6806") return "6806A";
  for (const [rx, code] of NAME_ALIASES) if (rx.test(t)) return code;
  const exact = QB_CATEGORIES.find((c) => c.name.toLowerCase() === t.toLowerCase().trim());
  return exact ? exact.code : "";
}
export const isExpenseAccount = (text) => { const n = (String(text).match(/\b(\d{4})\b/) || [])[1]; return !n || /^[5-6]/.test(n) || /^9[2-6]/.test(n); };

/* ---------------------------- 1. QuickBooks CSV ---------------------------- */
/* Works with QuickBooks Online "Transaction Detail by Account", "Transaction List by Date",
   "Expenses by Vendor Detail" and "Project profitability" detail exports (CSV). Finds the header row,
   reads the account from an Account column or from the section headings, skips totals. */
export function parseQuickBooks(text) {
  const raw = parseCSVText(text);
  const hi = raw.findIndex((r) => { const l = r.map((c) => String(c).toLowerCase().trim()); return l.includes("date") && (l.some((c) => c === "amount" || c === "debit")); });
  if (hi < 0) return { error: "Couldn't find a header row with Date and Amount. Export the QuickBooks report as CSV (Transaction Detail by Account works best).", rows: [] };
  const head = raw[hi].map((c) => String(c).toLowerCase().trim());
  const col = (...names) => { for (const n of names) { const i = head.indexOf(n); if (i >= 0) return i; } for (const n of names) { const i = head.findIndex((h) => h.includes(n)); if (i >= 0) return i; } return -1; };
  const c = {
    date: col("date", "transaction date"), type: col("transaction type", "type"), num: col("num", "no.", "ref no."),
    name: col("name", "payee", "vendor"), memo: col("memo/description", "memo", "description"),
    account: col("account", "account full name", "account name"), cls: col("class"), project: col("project", "customer"),
    amount: col("amount"), debit: col("debit"), credit: col("credit"),
  };
  let section = ""; const rows = []; let skipped = 0;
  for (let i = hi + 1; i < raw.length; i++) {
    const r = raw[i]; const first = String(r[0] ?? "").trim();
    const filled = r.filter((x) => String(x).trim() !== "").length;
    const dateCell = c.date >= 0 ? String(r[c.date] ?? "").trim() : "";
    if (/^total/i.test(first) || /^total/i.test(dateCell)) continue;
    if (!dateCell || !isoDate(dateCell)) { if (filled === 1 && first) section = first; else if (filled) skipped++; continue; }
    const amt = c.amount >= 0 ? money(r[c.amount]) : (money(r[c.debit]) - money(r[c.credit]));
    const account = (c.account >= 0 && String(r[c.account] ?? "").trim()) || section;
    rows.push({
      date: isoDate(dateCell), type: c.type >= 0 ? String(r[c.type] ?? "").trim() : "", num: c.num >= 0 ? String(r[c.num] ?? "").trim() : "",
      name: c.name >= 0 ? String(r[c.name] ?? "").trim() : "", memo: c.memo >= 0 ? String(r[c.memo] ?? "").trim() : "",
      account, cls: c.cls >= 0 ? String(r[c.cls] ?? "").trim() : "", project: c.project >= 0 ? String(r[c.project] ?? "").trim() : "",
      amount: Math.round(amt * 100) / 100,
    });
  }
  return { rows: rows.filter((r) => isExpenseAccount(r.account)), incomeRows: rows.filter((r) => !isExpenseAccount(r.account)).length, skipped };
}
export const qbKey = (r) => [r.date, r.num, normVendor(r.name), r.amount.toFixed(2), qbCodeFromAccount(r.account) || r.account].join("|");

/* vendor → budget line, learned from entries already tagged */
export function learnVendorRules(tracker, saved = {}) {
  const tally = {};
  (tracker || []).forEach((t) => { const v = normVendor(t.vendor); if (!v || !t.budgetLineId) return; (tally[v] = tally[v] || {})[t.budgetLineId] = (tally[v][t.budgetLineId] || 0) + 1; });
  const rules = { ...saved };
  Object.entries(tally).forEach(([v, m]) => { rules[v] = Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; });
  return rules;
}
export function suggestLine(row, expenses, rules) {
  const v = normVendor(row.name);
  if (v && rules[v] && expenses.some((e) => e.id === rules[v])) return { lineId: rules[v], why: "same vendor as before" };
  const words = new Set([...tokens(row.name), ...tokens(row.memo)]);
  const code = qbCodeFromAccount(row.account);
  let best = null;
  expenses.forEach((e) => {
    const lw = tokens(e.item + " " + (e.description || ""));
    let score = lw.filter((w) => words.has(w)).length * 2;
    if (code && e.qbCategory === code) score += 1;
    if (score > 0 && (!best || score > best.score)) best = { lineId: e.id, score };
  });
  if (best && best.score >= 3) return { lineId: best.lineId, why: "words in the memo match the line" };
  if (best && best.score >= 2) return { lineId: best.lineId, why: "possible match — check", weak: true };
  return { lineId: "", why: "" };
}

/* Proposes an action for every QuickBooks row. Nothing changes until applyQuickBooks. */
export function planQuickBooks(rows, tracker, expenses, savedRules = {}) {
  const rules = learnVendorRules(tracker, savedRules);
  const keys = new Set((tracker || []).map((t) => t.qbKey).filter(Boolean));
  const open = (tracker || []).filter((t) => !t.qbKey && t.date);
  const used = new Set();
  return rows.map((r, i) => {
    const key = qbKey(r); const code = qbCodeFromAccount(r.account);
    const base = { i, row: r, key, qbCategory: code };
    if (keys.has(key)) return { ...base, action: "skip", note: "already in the tracker" };
    let cand = open.filter((t) => !used.has(t.id) && Math.abs((t.cost || 0) - r.amount) < 0.01 && t.date && dayDiff(t.date, r.date) <= 21);
    if (cand.length > 1) { const v = normVendor(r.name); const byV = cand.filter((t) => v && normVendor(t.vendor).split(" ")[0] === v.split(" ")[0]); if (byV.length) cand = byV; }
    cand.sort((a, b) => dayDiff(a.date, r.date) - dayDiff(b.date, r.date));
    if (cand[0]) { used.add(cand[0].id); return { ...base, action: "match", receiptId: cand[0].id, lineId: cand[0].budgetLineId || suggestLine(r, expenses, rules).lineId, note: `verifies ${cand[0].source === "receipt" ? "receipt" : "logged entry"} “${cand[0].vendor}” (${cand[0].date})` }; }
    const s = suggestLine(r, expenses, rules);
    return { ...base, action: "new", lineId: s.lineId, note: s.why, weak: !!s.weak };
  });
}
export function applyQuickBooks(tracker, plan, uidFn, editor) {
  const now = new Date().toISOString().slice(0, 10);
  let next = [...(tracker || [])]; let added = 0, matched = 0;
  plan.forEach((p) => {
    if (p.action === "match") {
      next = next.map((t) => t.id !== p.receiptId ? t : { ...t, qbKey: p.key, verified: true, verifiedAt: now, account: p.qbCategory || t.account,
        qbAccountText: p.row.account, qbClassText: p.row.cls, budgetLineId: t.budgetLineId || p.lineId || "", pstatus: "Paid",
        qbDiff: (t.account && p.qbCategory && t.account !== p.qbCategory) ? `Receipt was coded ${qbLabel(t.account)}; QuickBooks has ${qbLabel(p.qbCategory)}` : "" });
      matched++;
    } else if (p.action === "new") {
      const r = p.row;
      next = [{ id: uidFn("t"), date: r.date, vendor: r.name || r.memo || "(no payee)", cost: r.amount, desc: r.memo, category: "", subcategory: "",
        dept: "DSP", project: "Miami 2027 Convention", account: p.qbCategory, method: /check/i.test(r.type) ? "Check" : (/credit card|expense/i.test(r.type) ? "Card" : "—"),
        pstatus: "Paid", requestedBy: "", approvedBy: "", approvalDate: "", contractReq: false, contractSigned: false, grantable: false, grantPct: 0,
        budgetLineId: p.lineId || "", source: "quickbooks", verified: true, verifiedAt: now, qbKey: p.key, qbAccountText: r.account, qbClassText: r.cls,
        addedBy: editor || "" }, ...next];
      added++;
    }
  });
  return { tracker: next, added, matched };
}

/* ---------------------------- 2. Registration / product export ---------------------------- */
export function parseExport(text) {
  const raw = parseCSVText(text).filter((r) => r.some((c) => String(c).trim() !== ""));
  if (raw.length < 2) return { error: "The file has no rows.", headers: [], rows: [] };
  return { headers: raw[0].map((h) => String(h).trim()), rows: raw.slice(1) };
}
export function guessColumns(headers) {
  const h = headers.map((x) => x.toLowerCase());
  const find = (...rx) => { for (const r of rx) { const i = h.findIndex((x) => r.test(x)); if (i >= 0) return i; } return -1; };
  return {
    ticket: find(/^ticket/, /ticket type|registration type|tier|^item|product|line item|^type$/),
    amount: find(/amount paid|paid/, /^total$|order total|line total/, /amount|price/),
    qty: find(/^qty$|quantity/),
    date: find(/order date|purchase date|registered|created/, /date/),
    status: find(/payment status|^status$|financial status/),
    id: find(/order id|order number|registration id|^id$|confirmation/),
  };
}
export const BAD_STATUS = /refund|cancel|void|fail|declin/i;
export const incomeTargets = (income) => [
  ...(income.registration || []).map((r) => ({ key: `registration:${r.id}`, label: `Registration · ${r.group} · ${r.tier}` })),
  ...(income.discounts || []).map((r) => ({ key: `discounts:${r.id}`, label: `Discount · ${r.label}` })),
  ...(income.addons || []).map((r) => ({ key: `addons:${r.id}`, label: `Add-on · ${r.event}` })),
  ...(income.items || []).map((r) => ({ key: `items:${r.id}`, label: `Product · ${r.item}` })),
];
/* best guess at which income row a ticket name belongs to */
export function guessTarget(value, income) {
  const v = tokens(value); if (!v.length) return "";
  let best = null;
  incomeTargets(income).forEach((t) => { const tw = [...new Set(tokens(t.label))]; const hit = v.filter((w) => tw.includes(w)).length; const s = hit - 0.1 * (tw.length - hit) - (/after june|preregistrant|grantable|budget hold/i.test(t.label) ? 0.5 : 0); if (hit && (!best || s > best.s)) best = { k: t.key, s }; });
  return best ? best.k : "";
}
export function aggregateExport(parsed, cols, mapping) {
  const out = {}; const unmapped = {}; let counted = 0, excluded = 0, total = 0;
  parsed.rows.forEach((r) => {
    const val = String(r[cols.ticket] ?? "").trim();
    if (cols.status >= 0 && BAD_STATUS.test(String(r[cols.status] ?? ""))) { excluded++; return; }
    const target = mapping[val];
    const qty = cols.qty >= 0 ? (money(r[cols.qty]) || 1) : 1;
    const amt = cols.amount >= 0 ? money(r[cols.amount]) : 0;
    if (!target) { if (val) unmapped[val] = (unmapped[val] || 0) + qty; return; }
    if (target === "ignore") return;
    const o = (out[target] = out[target] || { qty: 0, total: 0 }); o.qty += qty; o.total += amt; counted++; total += amt;
  });
  return { byTarget: out, unmapped, counted, excluded, total: Math.round(total * 100) / 100 };
}
/* Writes counts into Income. Rows the export doesn't touch keep their actuals. */
export function applyIncomeActuals(income, byTarget) {
  const next = { ...income };
  const put = (sec, qtyF, totF) => { next[sec] = (income[sec] || []).map((r) => { const a = byTarget[`${sec}:${r.id}`]; return a ? { ...r, [qtyF]: a.qty, [totF]: Math.round(a.total * 100) / 100 } : r; }); };
  put("registration", "actualQty", "actualTotal"); put("discounts", "actualQty", "actualTotal");
  put("addons", "actualAttendees", "actualRevenue"); put("items", "actualQty", "actualRevenue");
  return next;
}
export function incomeSnapshot(income) {
  const snap = {};
  (income.registration || []).forEach((r) => snap[`registration:${r.id}`] = { qty: r.actualQty || 0, total: r.actualTotal || 0 });
  (income.discounts || []).forEach((r) => snap[`discounts:${r.id}`] = { qty: r.actualQty || 0, total: r.actualTotal || 0 });
  (income.addons || []).forEach((r) => snap[`addons:${r.id}`] = { qty: r.actualAttendees || 0, total: r.actualRevenue || 0 });
  (income.items || []).forEach((r) => snap[`items:${r.id}`] = { qty: r.actualQty || 0, total: r.actualRevenue || 0 });
  return snap;
}

/* ---------------------------- 3. Monthly report ---------------------------- */
const CLS_ORDER = (c) => (/^90/.test(c) ? 0 : /^20/.test(c) ? 1 : 2);
const sumBy = (arr, f) => arr.reduce((a, x) => a + (f(x) || 0), 0);
export function buildMonthReport({ month, expenses, tracker, income, estimate, history = [], closes = {}, launchMonth = "2027-01", today = new Date().toISOString().slice(0, 10) }) {
  const lineById = Object.fromEntries((expenses || []).map((e) => [e.id, e]));
  const [yy, mm] = month.split("-").map(Number);
  const end = `${month}-${String(new Date(yy, mm, 0).getDate()).padStart(2, "0")}`;
  const inMonth = (tracker || []).filter((t) => monthOf(t.date) === month);
  const toDate = (tracker || []).filter((t) => t.date && t.date <= end);
  const codeOf = (t) => t.account || (lineById[t.budgetLineId] && lineById[t.budgetLineId].qbCategory) || "";
  const clsOf = (t) => lineById[t.budgetLineId] ? qbClass(lineById[t.budgetLineId].entity) : (/20|found/i.test(t.qbClassText || "") ? "20 Foundation" : /75|hous/i.test(t.qbClassText || "") ? "75 Housing" : "90 Convention");
  const gl = {};
  const g = (code, cls) => { const k = code + "|" + cls; return gl[k] || (gl[k] = { code, cls, budget: 0, month: 0, toDate: 0 }); };
  (expenses || []).forEach((e) => { g(e.qbCategory || "", qbClass(e.entity)).budget += estimate(e); });
  inMonth.forEach((t) => { g(codeOf(t), clsOf(t)).month += t.cost || 0; });
  toDate.forEach((t) => { g(codeOf(t), clsOf(t)).toDate += t.cost || 0; });
  const glRows = Object.values(gl).filter((r) => r.budget || r.month || r.toDate)
    .map((r) => ({ ...r, label: r.code ? qbLabel(r.code) : "No QuickBooks category", acct: (QB_BY_CODE[r.code] || {}).acct || "", remaining: r.budget - r.toDate }))
    .sort((a, b) => CLS_ORDER(a.cls) - CLS_ORDER(b.cls) || (a.acct || "9").localeCompare(b.acct || "9") || a.label.localeCompare(b.label));
  const byClass = {}; glRows.forEach((r) => { const c = (byClass[r.cls] = byClass[r.cls] || { budget: 0, month: 0, toDate: 0 }); c.budget += r.budget; c.month += r.month; c.toDate += r.toDate; });

  // income: actuals now vs. the last snapshot taken before this month started
  const prev = [...history].filter((h) => h.date < month + "-01").sort((a, b) => a.date.localeCompare(b.date)).pop();
  const atEnd = [...history].filter((h) => h.date <= end).sort((a, b) => a.date.localeCompare(b.date)).pop();
  const now = atEnd ? atEnd.snap : incomeSnapshot(income);
  const before = prev ? prev.snap : {};
  const inc = [];
  const add = (key, sec, r, label, bQty, bPrice) => { const k = `${key}:${r.id}`; const a = now[k] || { qty: 0, total: 0 }; const b = before[k] || { qty: 0, total: 0 };
    inc.push({ sec, label, budgetQty: bQty || 0, budgetTotal: (bQty || 0) * (bPrice || 0), paid: (bPrice || 0) > 0, qty: a.qty, total: a.total, monthQty: a.qty - b.qty, monthTotal: a.total - b.total }); };
  (income.registration || []).forEach((r) => add("registration", "Registration", r, `${r.group} · ${r.tier}`, r.qty, r.price));
  (income.discounts || []).forEach((r) => add("discounts", "Registration", r, `Discount · ${r.label}`, r.qty, r.price));
  (income.addons || []).forEach((r) => add("addons", "Add-ons", r, r.event, r.attendees, r.price));
  (income.items || []).forEach((r) => add("items", "Products", r, r.item, r.qty, r.price));
  const paidRegs = sumBy(inc.filter((x) => x.sec === "Registration" && x.paid), (x) => x.qty);
  const budPaidRegs = sumBy(inc.filter((x) => x.sec === "Registration" && x.paid), (x) => x.budgetQty);
  const attach = inc.filter((x) => x.sec !== "Registration").map((x) => ({ label: x.label, sec: x.sec,
    rate: paidRegs ? x.qty / paidRegs : 0, budgetRate: budPaidRegs ? x.budgetQty / budPaidRegs : 0 }));

  // pace: share of the sales window elapsed (launch → June 15) vs share of budgeted paid registrations sold
  const winStart = new Date(launchMonth + "-25T00:00:00"), winEnd = new Date("2027-06-15T00:00:00");
  const asOf = new Date(Math.min(new Date((end > today ? today : end) + "T00:00:00"), winEnd));
  const elapsed = Math.max(0, Math.min(1, (asOf - winStart) / (winEnd - winStart)));
  const sold = budPaidRegs ? paidRegs / budPaidRegs : 0;

  const open = {
    unverified: (tracker || []).filter((t) => t.source === "receipt" && !t.verified && t.date && t.date <= end),
    noLine: toDate.filter((t) => !t.budgetLineId),
    noCategory: toDate.filter((t) => !codeOf(t)),
    qbDiff: toDate.filter((t) => t.qbDiff),
  };
  const budget = sumBy(glRows, (r) => r.budget), spentMonth = sumBy(glRows, (r) => r.month), spentToDate = sumBy(glRows, (r) => r.toDate);
  const incBudget = sumBy(inc, (x) => x.budgetTotal), incToDate = sumBy(inc, (x) => x.total), incMonth = sumBy(inc, (x) => x.monthTotal);
  return { month, label: monthLabel(month), closed: closes[month] || null, glRows, byClass, budget, spentMonth, spentToDate,
    inc, incBudget, incToDate, incMonth, paidRegs, budPaidRegs, attach, pace: { elapsed, sold }, open,
    transactions: inMonth.slice().sort((a, b) => (a.date || "").localeCompare(b.date || "")), lineById, codeOf, clsOf, hasIncomeHistory: !!prev };
}

const $ = (n) => (n < 0 ? "-" : "") + "$" + Math.abs(Math.round(n || 0)).toLocaleString("en-US");
const $c = (n) => (n < 0 ? "-" : "") + "$" + Math.abs(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pc = (n) => (isFinite(n) ? Math.round(n * 100) : 0) + "%";
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* One self-contained HTML document: opens in Word (.doc) and prints to PDF. Convention brand. */
export function reportHTML(rep, { preparedBy = "Andrew Thomas", note = "" } = {}) {
  const css = `body{font-family:Calibri,Lato,Arial,sans-serif;color:#1f3936;font-size:11pt;margin:36px}h1,h2{font-family:Montserrat,Calibri,Arial,sans-serif;color:#0a3e3b;margin:0}
  h1{font-size:18pt}h2{font-size:13pt;margin-top:22px;border-bottom:2px solid #f7b691;padding-bottom:3px}.sub{color:#5c6f6c;font-size:10pt;margin-top:3px}
  table{border-collapse:collapse;width:100%;margin-top:8px;font-size:10pt}th{background:#0a3e3b;color:#fff;text-align:left;padding:5px 6px;font-weight:600}
  td{padding:4px 6px;border-bottom:1px solid #dfe8e6}td.n,th.n{text-align:right}tr.tot td{font-weight:700;background:#e8f0ef}.neg{color:#b3412b}
  .kpis{display:flex;gap:10px;margin-top:14px}.k{flex:1;border:1px solid #dfe8e6;border-radius:8px;padding:8px 10px}.k b{display:block;font-size:15pt;color:#0a3e3b}.k span{font-size:9pt;color:#5c6f6c;text-transform:uppercase}
  ul{margin:6px 0 0 18px;padding:0}li{margin:2px 0}.flag{color:#a4502a}`;
  const kp = (l, v, s) => `<td class="k" style="border:1px solid #dfe8e6;padding:8px"><span>${l}</span><b>${v}</b>${s ? `<div class="sub">${s}</div>` : ""}</td>`;
  const gl = rep.glRows.map((r) => `<tr><td>${esc(r.label)}</td><td>${esc(r.cls)}</td><td class="n">${$(r.budget)}</td><td class="n">${r.month ? $c(r.month) : "—"}</td><td class="n">${r.toDate ? $c(r.toDate) : "—"}</td><td class="n ${r.remaining < 0 ? "neg" : ""}">${$(r.remaining)}</td></tr>`).join("");
  const cls = Object.entries(rep.byClass).map(([c, v]) => `<tr><td>${esc(c)}</td><td class="n">${$(v.budget)}</td><td class="n">${$c(v.month)}</td><td class="n">${$c(v.toDate)}</td><td class="n">${$(v.budget - v.toDate)}</td></tr>`).join("");
  const incRows = (sec) => rep.inc.filter((x) => x.sec === sec && (x.budgetQty || x.qty)).map((x) => `<tr><td>${esc(x.label)}</td><td class="n">${x.budgetQty}</td><td class="n">${x.qty}</td><td class="n">${x.budgetQty ? pc(x.qty / x.budgetQty) : "—"}</td><td class="n">${$(x.budgetTotal)}</td><td class="n">${$c(x.total)}</td><td class="n">${rep.hasIncomeHistory ? $c(x.monthTotal) : "—"}</td></tr>`).join("");
  const incTable = (sec) => { const rows = incRows(sec); return rows ? `<table><tr><th>${sec}</th><th class="n">Budget qty</th><th class="n">Sold</th><th class="n">% of budget</th><th class="n">Budget $</th><th class="n">To date $</th><th class="n">This month $</th></tr>${rows}</table>` : ""; };
  const attach = rep.attach.filter((a) => a.budgetRate || a.rate).map((a) => `<tr><td>${esc(a.label)}</td><td class="n">${pc(a.budgetRate)}</td><td class="n">${pc(a.rate)}</td></tr>`).join("");
  const tx = rep.transactions.map((t) => { const ln = rep.lineById[t.budgetLineId]; return `<tr><td>${esc(t.date)}</td><td>${esc(t.vendor)}</td><td>${esc(qbLabel(rep.codeOf(t)) || "—")}</td><td>${esc(rep.clsOf(t))}</td><td>${esc(ln ? ln.item : "— not tagged —")}</td><td>${t.verified ? "QuickBooks" : (t.source === "receipt" ? "Receipt — not yet in QB" : "Manual")}</td><td class="n">${$c(t.cost)}</td></tr>`; }).join("");
  const o = rep.open; const items = [];
  if (o.unverified.length) items.push(`${o.unverified.length} receipt${o.unverified.length > 1 ? "s" : ""} not yet matched in QuickBooks (${$c(sumBy(o.unverified, (t) => t.cost))}): ${o.unverified.slice(0, 6).map((t) => esc(t.vendor)).join(", ")}${o.unverified.length > 6 ? "…" : ""}`);
  if (o.qbDiff.length) items.push(`${o.qbDiff.length} transaction${o.qbDiff.length > 1 ? "s" : ""} coded differently in QuickBooks than on the receipt: ${o.qbDiff.slice(0, 4).map((t) => esc(t.vendor)).join(", ")}`);
  if (o.noLine.length) items.push(`${o.noLine.length} transaction${o.noLine.length > 1 ? "s" : ""} not yet tied to a budget line (${$c(sumBy(o.noLine, (t) => t.cost))})`);
  if (o.noCategory.length) items.push(`${o.noCategory.length} without a QuickBooks category`);
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Convention monthly report — ${esc(rep.label)}</title><style>${css}</style></head><body>
  <h1>66th National Convention · Miami 2027 — Monthly Finance Report</h1>
  <div class="sub">${esc(rep.label)} · Prepared by ${esc(preparedBy)} for Courtney Williams · ${rep.closed ? `Closed ${esc(rep.closed.closedAt)}` : "Draft (month not closed)"}</div>
  ${note ? `<p>${esc(note)}</p>` : ""}
  <table style="margin-top:14px"><tr>${kp("Expense budget", $(rep.budget))}${kp("Spent this month", $c(rep.spentMonth))}${kp("Spent to date", $c(rep.spentToDate), pc(rep.budget ? rep.spentToDate / rep.budget : 0) + " of budget")}${kp("Income to date", $c(rep.incToDate), pc(rep.incBudget ? rep.incToDate / rep.incBudget : 0) + " of " + $(rep.incBudget) + " earned-income budget")}</tr></table>
  <h2>By class</h2><table><tr><th>Class</th><th class="n">Budget</th><th class="n">This month</th><th class="n">To date</th><th class="n">Remaining</th></tr>${cls}
  <tr class="tot"><td>Total</td><td class="n">${$(rep.budget)}</td><td class="n">${$c(rep.spentMonth)}</td><td class="n">${$c(rep.spentToDate)}</td><td class="n">${$(rep.budget - rep.spentToDate)}</td></tr></table>
  <h2>By QuickBooks category</h2><table><tr><th>Category</th><th>Class</th><th class="n">Budget</th><th class="n">This month</th><th class="n">To date</th><th class="n">Remaining</th></tr>${gl}</table>
  <h2>Income — registration and products</h2>
  <p class="sub">Paid registrations: <b>${rep.paidRegs}</b> of ${rep.budPaidRegs} budgeted (${pc(rep.pace.sold)}), with ${pc(rep.pace.elapsed)} of the Jan 25 – Jun 15 sales window gone.${!rep.hasIncomeHistory ? " This-month figures start after the first import." : ""}</p>
  ${incTable("Registration")}${incTable("Add-ons")}${incTable("Products")}
  ${attach ? `<h2>Purchase rates</h2><p class="sub">Buyers per paid registration, budget assumption vs actual.</p><table><tr><th>Item</th><th class="n">Budget rate</th><th class="n">Actual rate</th></tr>${attach}</table>` : ""}
  <h2>Open items</h2>${items.length ? `<ul>${items.map((x) => `<li class="flag">${x}</li>`).join("")}</ul>` : "<p>None — every transaction is matched, tagged and categorized.</p>"}
  <h2>Transactions — ${esc(rep.label)}</h2>${tx ? `<table><tr><th>Date</th><th>Vendor</th><th>QuickBooks category</th><th>Class</th><th>Budget line</th><th>Source</th><th class="n">Amount</th></tr>${tx}<tr class="tot"><td colspan="6">Total</td><td class="n">${$c(rep.spentMonth)}</td></tr></table>` : "<p>No transactions dated this month.</p>"}
  </body></html>`;
}
export function reportCSV(rep) {
  const L = [["Section", "QuickBooks account", "QuickBooks category", "Class", "Budget", "This month", "To date", "Remaining"].map(csvCellOut).join(",")];
  rep.glRows.forEach((r) => L.push(["By GL", r.acct, r.label, r.cls, Math.round(r.budget), r.month.toFixed(2), r.toDate.toFixed(2), Math.round(r.remaining)].map(csvCellOut).join(",")));
  L.push(""); L.push(["Section", "Date", "Vendor", "QuickBooks category", "Class", "Budget line", "Source", "Amount", "Memo"].map(csvCellOut).join(","));
  rep.transactions.forEach((t) => { const ln = rep.lineById[t.budgetLineId]; L.push(["Transaction", t.date, t.vendor, qbLabel(rep.codeOf(t)), rep.clsOf(t), ln ? ln.item : "", t.verified ? "QuickBooks" : (t.source || "manual"), (t.cost || 0).toFixed(2), t.desc].map(csvCellOut).join(",")); });
  L.push(""); L.push(["Section", "Income line", "Budget qty", "Sold", "Budget $", "To date $", "This month $"].map(csvCellOut).join(","));
  rep.inc.filter((x) => x.budgetQty || x.qty).forEach((x) => L.push([x.sec, x.label, x.budgetQty, x.qty, Math.round(x.budgetTotal), x.total.toFixed(2), x.monthTotal.toFixed(2)].map(csvCellOut).join(",")));
  return L.join("\n");
}
