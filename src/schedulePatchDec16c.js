/* =====================================================================
   Schedule update — Dec 16, 2026, part 3 (Michelle's Closet on hold)
   ---------------------------------------------------------------------
   Phil decides on Michelle's Closet and any Men's Wearhouse partnership
   after January, so setup and comms stay minimal until then. Renames the
   event back to "Michelle's Closet" and drops the partner name.
   ===================================================================== */

export const PATCH_ID = "schedule-2026-12-16c";
export const PATCH_LABEL = "Dec 16, 2026 schedule update, part 3 (Michelle's Closet on hold until February)";

const NAME = "Michelle's Closet";
const DESC = "Undergrads, need a suit or sport coat for Saturday night? Details on Michelle's Closet for Miami are coming this spring.";
const SHORT = "Undergrads: suits and sport coats for Saturday night. Details coming this spring.";

export function previewSchedulePatch(schedule, blocks) {
  let hit = false, changed = false;
  const next = schedule.map((e) => {
    if (!(e.id === "ev22" || /michelle/i.test(e.name || ""))) return e;
    hit = true;
    const reg = e.reg ? { ...e.reg, note: "On hold: Phil decides after January 2027. Keep setup and comms minimal." } : e.reg;
    const out = { ...e, name: NAME, description: DESC, shortDescription: SHORT, reg };
    if (JSON.stringify(out) !== JSON.stringify(e)) changed = true;
    return out;
  });
  const log = [{ n: 1, label: "Michelle's Closet: plain name, minimal description, on hold until Phil decides (after January)", status: changed ? "change" : hit ? "already done" : "not found" }];
  return { next, nextBlocks: blocks, unmatchedBlocks: [], undescribed: [], log, pending: changed ? 1 : 0 };
}
