/* =====================================================================
   Schedule update — Dec 16, 2026, part 4 (end-of-day check)
   1. Michelle's Closet owner: drop the partner name (on hold).
   2. Explore setup note: coaches load at 12:45 PM for the 1:30 PM MODS start.
   3. Singing Pilgrims registration note lists the new rehearsal times.
   4. Saturday Afternoon Club: $250 each (wine or cigar), alumni and guests.
   ===================================================================== */

export const PATCH_ID = "schedule-2026-12-16d";
export const PATCH_LABEL = "Dec 16, 2026 schedule update, part 4 (end-of-day cleanup)";

const SP_NOTE = "Track: one checkbox adds every rehearsal: Wed 4–5 PM, Thu 12–1, Fri 7:45–8:30 AM, Sat 7:45 AM warm-up, Sat 11:45 AM–12:30 PM and the Sat 6:30 PM sound check, plus a July virtual run-through.";
const EXPLORE_SETUP = "Off-site experiential block. Coaches (305 Transportation) load at the hotel at 12:45 PM for the 1:30 PM start at the Museum of Discovery and Science and return by 5:00 PM.";

export function previewSchedulePatch(schedule, blocks) {
  const st = { 1: [false, false], 2: [false, false], 3: [false, false], 4: [false, false] };
  const next = schedule.map((e) => {
    let out = e;
    if (e.id === "ev22" || /michelle/i.test(e.name || "")) {
      st[1][0] = true;
      if (/wearhouse/i.test(e.owner || "")) { out = { ...out, owner: "Andrew (on hold until Phil decides)" }; st[1][1] = true; }
    }
    if (e.id === "ev32") {
      st[2][0] = true;
      if (e.setup !== EXPLORE_SETUP) { out = { ...out, setup: EXPLORE_SETUP }; st[2][1] = true; }
    }
    if (e.reg && /singing pilgrims/i.test(e.reg.track || "")) {
      st[3][0] = true;
      if (e.reg.note !== SP_NOTE) { out = { ...out, reg: { ...out.reg, note: SP_NOTE } }; st[3][1] = true; }
    }
    if (e.id === "ev53" || /saturday afternoon club/i.test(e.name || "")) {
      st[4][0] = true;
      const reg = e.reg ? { ...e.reg,
        note: "Two registration sessions in one group (pick one): Wine Tasting with Justin Baldwin (Palmetto 7, cap 50) and Cigar Rolling (Magnolia Courtyard, cap 50). $250 each. 21+.",
        matrix: { ...(e.reg.matrix || {}), alumni: "addon:250", guest: "addon:250" } } : e.reg;
      const setup = String(e.setup || "").replace(/Working price[^.]*\(was \$500 \/ \$250\)\./, "$250 each, first come first served with a waitlist.");
      const o2 = { ...out, reg, setup };
      if (JSON.stringify(o2) !== JSON.stringify(out)) { out = o2; st[4][1] = true; }
    }
    return out;
  });
  const labels = { 1: "Michelle's Closet owner: partner name removed", 2: "Explore setup note: coaches at 12:45 PM for the 1:30 PM MODS start", 3: "Singing Pilgrims registration note: new rehearsal times", 4: "Saturday Afternoon Club: $250 each for wine or cigar (alumni and guests)" };
  const log = [1, 2, 3, 4].map((n) => ({ n, label: labels[n], status: st[n][1] ? "change" : st[n][0] ? "already done" : "not found" }));
  return { next, nextBlocks: blocks, unmatchedBlocks: [], undescribed: [], log, pending: log.filter((l) => l.status === "change").length };
}
