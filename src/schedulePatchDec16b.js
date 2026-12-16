/* =====================================================================
   Schedule update — Dec 16, 2026, part 2 (dress codes, MODS 1:30,
   Singing Pilgrims for undergrads, committees, Resolutions on Saturday)
   ---------------------------------------------------------------------
   Runs after the Dec 16 website-names update. Safe to re-run; nothing is
   saved until "Apply to live schedule" (Schedule, admin, Editing mode).
   1. Dress code on every public event (new "Dress" field).
   2. Explore: coaches leave 12:45 PM for a 1:30 PM MODS start; back by 5.
   3. Apply: coaches leave 1:00 PM; the last hour is the drive back.
   4. Singing Pilgrims: Fri rehearsal moves to 7:45–8:30 AM and Sat to
      11:45 AM–12:30 PM, so undergrads (off-site 1–5 PM) can sing.
   5. Adds Wed 4–5 PM rehearsal, Sat 7:45 AM warm-up, Sat 6:30 PM sound check.
   6. Thursday committees: Credentials, Constitution, Nominations &
      Governance, Ritual, DEI (Resolutions comes off Thursday).
   7. Resolutions meets once: Sat 7:15–8:15 AM, before ICA Session 2.
   ===================================================================== */

export const PATCH_ID = "schedule-2026-12-16b";
export const PATCH_LABEL = "Dec 16, 2026 schedule update, part 2 (dress codes, MODS 1:30, rehearsals, committees)";

const THU = "2027-08-05", FRI = "2027-08-06", SAT = "2027-08-07", WED = "2027-08-04";
const norm = (s) => (s || "").toLowerCase();
const find = (ids, day, re) => (e) => ids.includes(e.id) || (re && re.test(norm(e.name)) && (day === "ongoing" ? e.ongoing : (!e.ongoing && (!day || e.date === day))));

const RC = "Resort casual", BC = "Business casual", URA = "Upscale resort attire", CA = "Come as you are";
const TOUR = "Light, comfortable clothes and walking shoes; hat and sunscreen";

/* [ids, day, name pattern, dress] */
const DRESS = [
  [["ev25"], "ongoing", /^check-in \+/, CA],
  [["ev7"], WED, /wheels down/, RC],
  [["evkrddra"], THU, /golf/, "Golf attire: collared shirt, golf shorts or pants, golf shoes or soft spikes"],
  [["ev10"], THU, /^check-in opens/, CA],
  [["ev12"], THU, /^committee meetings/, BC],
  [["ev14", "ev34", "ev48"], null, /^singing pilgrims/, CA],
  [["ev15"], THU, /alumni initiation/, BC],
  [["ev16"], THU, /^pilgrim degree/, BC],
  [["ev19"], THU, /plus-ones|guest reception/, RC],
  [["ev20"], THU, /welcome reception/, RC],
  [["ev66"], FRI, /^ica session 1/, BC],
  [[], FRI, /little havana|wynwood/, TOUR],
  [["ev31"], FRI, /food truck/, CA],
  [["ev32"], FRI, /explore/, "Business casual, with comfortable closed-toe shoes"],
  [["ev65"], FRI, /learning labs/, BC],
  [["ev36"], FRI, /^pillar street/, RC],
  [["ev47"], SAT, /^resolutions committee/, BC],
  [["ev45"], SAT, /bond eternal/, BC],
  [["ev46"], SAT, /^ica session 2/, BC],
  [[], SAT, /food truck saturday|saturday lunch/, CA],
  [["ev51"], SAT, /apply/, "Service clothes: closed-toe shoes, clothes that can get dirty; hat and sunscreen"],
  [["ev53"], SAT, /afternoon club|alumni experience/, RC],
  [["ev55"], SAT, /golden hour/, URA],
  [["ev56"], SAT, /group photo/, URA],
  [["ev57"], SAT, /banquet/, URA],
  [["ev58"], SAT, /after party/, URA],
];

const EXPLORE_DESC = "Undergraduates head off-site to the Museum of Discovery and Science in Fort Lauderdale for an afternoon of hands-on learning, the first of two education afternoons. Grab lunch at the food trucks, then coaches leave at 12:45 PM for a 1:30 PM start, and you're back at the resort by 5:00 PM. Attendance is tracked by QR scan.";
const APPLY_DESC = "Undergraduates put Friday's learning into action with a hands-on afternoon of service with a South Florida partner, the second of two education afternoons. Coaches leave at 1:00 PM, and you're back at the resort by 5:00 PM. Attendance is tracked by QR scan.";
const SP_DESC = "Lend your voice to the songs that carry our ceremonies and close the banquet. No experience needed, just a willingness to sing. One sign-up adds you to every rehearsal: a virtual run-through in July, then six sessions in Miami, from Wednesday afternoon to a sound check before the banquet.";
const COMMITTEE_NAME = "Committee Meetings (Credentials, Constitution, Nominations & Governance, Ritual, DEI)";
const COMMITTEE_DESC = "Five of Convention's committees meet in parallel, one room each, to prepare business for the ICA: Credentials (seats the voting delegates), Constitution, Nominations & Governance, Ritual and DEI. Resolutions meets Saturday morning. Members sign up with a checkbox at registration, and HQ sends assignments.";
const RES_DESC = "The Resolutions Committee's one meeting. It reviews resolutions submitted through Friday's ICA and reports them at ICA Session 2. Members sign up with the committee checkbox at registration.";

const OPS = [];
OPS.push({ label: "Dress code on every public event (new Dress field)", run: (ev) => {
  let hit = false;
  const out = ev.map((e) => { const d = DRESS.find(([ids, day, re]) => find(ids, day, re)(e)); if (!d) return e; hit = true; return e.dress === d[3] ? e : { ...e, dress: d[3] }; });
  return { events: out, missing: !hit };
} });

const setOne = (label, ids, day, re, fields) => OPS.push({ label, run: (ev) => {
  const f = find(ids, day, re); let hit = false;
  const out = ev.map((e) => { if (!f(e)) return e; hit = true; return { ...e, ...fields }; });
  return { events: out, missing: !hit };
} });

setOne("Explore: coaches leave 12:45 PM for a 1:30 PM MODS start; back by 5:00 PM", ["ev32"], FRI, /explore/, { start: "12:45", end: "17:00", description: EXPLORE_DESC });
setOne("Apply: coaches leave 1:00 PM; the last hour is the drive back", ["ev51"], SAT, /apply/, { description: APPLY_DESC });
setOne("Singing Pilgrims: Friday rehearsal moves to 7:45–8:30 AM (undergrads are off-site in the afternoon)", ["ev34"], FRI, /^singing pilgrims rehearsal/, { start: "07:45", end: "08:30", description: "Morning rehearsal before ICA Session 1, when undergraduates are on property." });
setOne("Singing Pilgrims: Saturday rehearsal moves to 11:45 AM–12:30 PM", ["ev48"], SAT, /^singing pilgrims rehearsal/, { start: "11:45", end: "12:30", description: "Full run-through of the banquet music, between ICA Session 2 and the afternoon buses, so undergraduates can sing too." });
setOne("Singing Pilgrims: Thursday rehearsal description (six sessions)", ["ev14"], THU, /^singing pilgrims rehearsal/, { description: SP_DESC });
setOne("Thursday committees: Credentials, Constitution, Nominations & Governance, Ritual, DEI", ["ev12"], THU, /^committee meetings/, { name: COMMITTEE_NAME, description: COMMITTEE_DESC, rooms: ["Palmetto 1–3 + two rooms TBD (one each)"] });
setOne("Resolutions meets once: Saturday 7:15–8:15 AM, Keys Boardroom, before ICA Session 2", ["ev47"], SAT, /^resolutions committee/, { start: "07:15", end: "08:15", rooms: ["Keys Boardroom"], description: RES_DESC });

/* New Singing Pilgrims sessions, cloned from an existing rehearsal. */
const NEW_SP = [
  { id: "evsp-wed", date: WED, start: "16:00", end: "17:00", name: "Singing Pilgrims Rehearsal", rooms: ["Palmetto 10"], description: "First in-person rehearsal, for early arrivals. Learn the weekend's music before Thursday's ceremonies. Confirm Palmetto 10 is held on Wednesday." },
  { id: "evsp-satam", date: SAT, start: "07:45", end: "08:15", name: "Singing Pilgrims Warm-Up", rooms: ["Majestic Ballroom (All)"], description: "A short warm-up on the stage before the Bond Eternal Ceremony." },
  { id: "evsp-check", date: SAT, start: "18:30", end: "18:50", name: "Singing Pilgrims Sound Check", rooms: ["Majestic Ballroom (All)"], description: "Straight from the group photo to the banquet stage for a quick sound check before doors open." },
];
for (const n of NEW_SP) OPS.push({ label: `Add ${n.name} (${n.date.slice(5)} ${n.start})`, run: (ev) => {
  if (ev.some((e) => e.id === n.id || (e.date === n.date && e.start === n.start && norm(e.name) === norm(n.name)))) return { events: ev };
  const tpl = ev.find((e) => /^singing pilgrims rehearsal/.test(norm(e.name))) || {};
  const { id, ...base } = tpl;
  return { events: [...ev, { ...base, assignees: [], ongoing: false, ongoingDates: [], allDay: false, ...n, dress: CA }] };
} });

const sig = (events) => JSON.stringify(events.map(({ id, ...rest }) => rest));

export function previewSchedulePatch(schedule, blocks) {
  let events = schedule;
  const log = [];
  OPS.forEach((op, i) => {
    const before = sig(events);
    const res = op.run(events);
    const changed = sig(res.events) !== before || res.events.length !== events.length;
    log.push({ n: i + 1, label: op.label, status: changed ? "change" : res.missing ? "not found" : "already done" });
    events = res.events;
  });
  const undescribed = events.filter((e) => !(e.description || "").trim()).map((e) => e.name);
  return { next: events, nextBlocks: blocks, unmatchedBlocks: [], undescribed, log,
    pending: log.filter((l) => l.status === "change").length };
}
