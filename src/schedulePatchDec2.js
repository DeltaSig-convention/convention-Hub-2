/* =====================================================================
   Schedule update — Dec 2, 2026 (descriptions + audience + Dec 2 changes)
   ---------------------------------------------------------------------
   Same mechanics as earlier updates: finds events by id (live Hub ids as of
   Dec 2) or by day + name, is safe to re-run, and nothing is saved until
   "Apply to live schedule" is clicked in Schedule (admin, Editing mode).
   Shows after the Nov 10 update has been applied.
   Sources: "Convention Hub Event Descriptions — Miami 2027" (Claude Doc)
   and Andrew's Dec 2 change list.
   ===================================================================== */

import { syncBlocks } from "./schedulePatch.js";

export const PATCH_ID = "schedule-2026-12-02";
export const PATCH_LABEL = "Dec 2, 2026 schedule update (descriptions + changes)";

const WED = "2027-08-04", THU = "2027-08-05", FRI = "2027-08-06", SAT = "2027-08-07";
const norm = (s) => (s || "").toLowerCase();
const rid = (p) => p + Math.random().toString(36).slice(2, 8);
const blank = (over) => ({
  id: rid("ev"), date: "", start: "", end: "", allDay: false, name: "", category: "", owner: "",
  rooms: [], setup: "", avNote: "", avCompany: "TBD / Not yet assigned", avItems: [], assignees: [],
  ongoing: false, ongoingDates: [], description: "", audience: "", ...over,
});
/* find by id first, then by day (or ongoing) + name pattern */
function finder(ids, day, re) {
  return (ev) => ev.filter((e) => ids.includes(e.id) || (re && re.test(norm(e.name)) && (day === "ongoing" ? e.ongoing : (!e.ongoing && (!day || e.date === day)))));
}
const STAFF = "Staff only", PRIVATE = "Private", INVITE = "Invitation only";

/* [label, ids, day, name pattern, fields to set] */
const EDITS = [
  // ---- Available all convention
  ["ICA / Business Meeting Room — description, open Thu–Sat", ["ev21"], "ongoing", /^ica \/ business meeting room/, { ongoingDates:[THU,FRI,SAT], audience:"",
    description:"The Majestic Ballroom, set for business sessions and ceremonies Thursday through Saturday morning. Home of the ICA, the Alumni Initiation, the Pilgrim Degree, Bond Eternal and the Closing Banquet." }],
  ["Registration Experience + Vendors — description, open Thu–Sat", ["ev25"], "ongoing", /^registration experience/, { ongoingDates:[THU,FRI,SAT], audience:"",
    description:"Your first stop. Check in, pick up your badge and Convention materials, shop Delta Sig gear and meet our partners. Questions about anything this weekend start here." }],
  ["Housing Experience + History Library — description", ["ev24"], "ongoing", /^housing experience/, { audience:"",
    description:"See what a Delta Sig chapter house can look like, alongside treasures from the Fraternity's History Library. Opens Friday right after the morning business session and stays open through Saturday. Undergrads have their own corner, and everyone is welcome to drop in during Pillar Street." }],
  ["No. 1 Pillar Street — description", ["ev683aq4"], "ongoing", /^no\. 1 pillar street/, { audience:"",
    description:"The Foundation's lounge all weekend. Stop in to say hello, see campaign progress and learn how your support reaches undergraduates." }],
  ["Business Operations — staff only, open Thu–Sat", ["ev23"], "ongoing", /^business operations/, { ongoingDates:[THU,FRI,SAT], audience:STAFF,
    description:"HQ workroom for the duration of Convention." }],
  ["Staff Office — staff only", ["ev26"], "ongoing", /^staff office/, { audience:STAFF,
    description:"Staff home base: storage, lost and found, first aid kit and vendor check-in." }],
  // ---- Wednesday
  ["Convention Set Up — staff only", ["ev1"], WED, /^convention set ?up/, { audience:STAFF,
    description:"Load-in day. Pixel Point builds the Majestic Ballroom; staff set signage, registration materials and storage." }],
  ["Hotel Pre-Con Walkthrough — staff only", ["ev2"], WED, /pre-con walkthrough/, { audience:STAFF,
    description:"Staff walk every space with the hotel event team to confirm room sets, food and beverage, AV handoffs and the Schedule of Events." }],
  ["High Level ICA Review — staff only", ["ev3"], WED, /ica review/, { audience:STAFF,
    description:"Run-through of the ICA agenda, scripts, voting process and floor logistics before delegates arrive." }],
  ["Staff Meal → 5:00–5:45 PM (fixes the ICA review overlap)", ["ev4"], WED, /^staff meal/, { start:"17:00", end:"17:45", audience:STAFF,
    description:"Staff dinner after the ICA review and before the evening's first events." }],
  ["Initial Staff Meeting & Walkthrough → 5:45–6:00 PM, Gold Office", ["ev5"], WED, /^initial staff meeting/, { start:"17:45", end:"18:00", rooms:["Gold Office"], audience:STAFF,
    description:"Kickoff briefing on roles, the Staff Plan, radios and escalation contacts before the Boards & Staff Welcome Reception." }],
  ["Boards & Staff Welcome Reception — private", ["ev6"], WED, /boards & staff welcome/, { audience:PRIVATE,
    description:"A private welcome for the Grand Council, Foundation board and HQ staff to open the week." }],
  ["Early Attendee Gathering — description", ["ev7"], WED, /early attendee/, { audience:"",
    description:"Arriving Wednesday? Meet brothers in the lobby bar for casual drinks and catching up. No program, just a chance to reconnect before Convention gets busy." }],
  // ---- Thursday
  ["Staff Morning Meetings (Thu–Sat) — staff only", ["ev8","ev27","ev44"], null, /^staff morning meeting/, { audience:STAFF,
    description:"Daily 30-minute huddle: the day's run-of-show, overnight changes, open issues and assignments." }],
  ["Pre-Con Golf Tournament — description + location", ["evkrddra"], THU, /golf/, { rooms:["Golf courses (on property)"], audience:"Paid add-on",
    description:"Start Convention on the course. Play a morning round on one of the resort's two championship courses with brothers from across the country, and finish in time for registration and the afternoon ceremonies. Paid add-on; space is limited." }],
  ["Grand Council Meeting — private", ["ev9"], THU, /^grand council/, { audience:PRIVATE,
    description:"Grand Council business session ahead of Convention." }],
  ["Registration Opens — Royal South Foyer only (History Library moved)", ["ev10"], THU, /registration opens/, { rooms:["Royal South Foyer"], audience:"",
    description:"Check in, pick up your badge and Convention materials, and get oriented. Registration is open Thursday from 10 AM to 4 PM." }],
  ["Foundation & Campaign Meeting — private", ["ev11"], THU, /foundation & campaign/, { audience:PRIVATE,
    description:"Foundation leadership meets on the campaign and the weekend's donor plan." }],
  ["Michelle's Closet — description", ["ev22"], THU, /michelle/, { audience:"Undergraduates",
    description:"Need something to wear for the Closing Banquet? Men's Wearhouse will be on site with suits and accessories for undergraduates, with need-based support available. No sign-up needed; stop by anytime from 10 AM to 6 PM." }],
  ["Committee Meetings — by sign-up", ["ev12"], THU, /^committee meetings/, { audience:"By sign-up; not listed publicly",
    description:"Standing committees meet in parallel, one room each, to prepare business for the ICA. Members sign up with a checkbox at registration, and HQ sends assignments." }],
  ["Housing Committee + Housing Board Meetings — private", ["evbt6jlf"], THU, /housing committee/, { audience:PRIVATE,
    description:"The Housing Committee and the Housing Corporation board meet at the same time as the other committees." }],
  ["Staff Lunches (Thu, Sat) — staff only", ["ev13","ev50"], null, /^staff lunch/, { audience:STAFF,
    description:"Staggered staff lunch; floating coverage stays on the radio." }],
  ["Singing Pilgrims Rehearsals (Thu, Fri) — participants only", ["ev14","ev34"], null, /^singing pilgrims rehearsal/, { audience:"Participants only",
    description:"The Singing Pilgrims rehearse for the weekend's ceremonies and the banquet." }, (e)=>e.date!==SAT],
  ["Singing Pilgrims Rehearsal (Sat) — final rehearsal", ["ev48"], SAT, /^singing pilgrims rehearsal/, { audience:"Participants only",
    description:"Final Singing Pilgrims rehearsal before the banquet." }],
  ["Alumni Initiation Ceremony — initiated members", ["ev15"], THU, /alumni initiation/, { audience:"Initiated members",
    description:"Welcome new brothers into Delta Sigma Phi. Chapters and alumni can nominate men who live our values to be initiated as alumni members at Convention by submitting an Alumni Initiate Application ($360) before Convention. The ceremony is open to initiated members." }],
  ["Pilgrim Degree — initiated members", ["ev16"], THU, /^pilgrim degree/, { audience:"Initiated members",
    description:"A Convention-only tradition since 1979. Teams of brothers race through stations led by alumni, testing what they know about Delta Sig's history and traditions, and finish with a lesson on lifelong membership. Complete the Degree to earn your fez. Pre-order your fez ($100) with your registration by June 1." }],
  ["Guest Reception — guests", ["ev19"], THU, /^guest reception/, { audience:"Guests",
    description:"Spouses and guests, start here. Meet the guest program team and other guests, and preview the week's guest events." }],
  ["Welcome Reception + Brotherhood Circles — new description (menu)", ["ev20"], THU, /^welcome reception/, { audience:"",
    description:"The official start of Convention. Reconnect over drinks and a spread of heavy hors d'oeuvres (sliders, quesadillas, empanadas, mac and cheese, Mexican street corn and dessert) indoors and out, see the first awards of the weekend, then join a Brotherhood Circle to meet brothers from other chapters." }],
  // ---- Friday
  ["ICA Session 1 — description", ["ev66"], FRI, /^ica session 1/, { audience:"",
    description:"The Fraternity's first business session. Hear reports on the state of Delta Sig, conduct Fraternity business through chapter delegates, and honor this year's Order of the Sphinx and chapter and undergraduate award recipients. Housing remarks at the close open the Housing Experience next door. Delegates attend; all members are welcome." }],
  ["Food Truck Friday → Porte Cochere + new description", ["ev31"], FRI, /food truck friday/, { rooms:["Porte Cochere"], audience:"",
    description:"Grab lunch from Miami food trucks parked at the porte cochere, steps from the ballroom, between the morning session and the afternoon programs. Pay as you go. The foyer is the backup if the weather turns." }],
  ["Alcove Society Reception & Lunch — invitation only", ["ev33"], FRI, /alcove/, { audience:INVITE,
    description:"A reception and seated lunch thanking members of the Alcove Society, Delta Sig's most generous donors." }],
  ["Undergraduate Education — Explore — draft description", ["ev32"], FRI, /explore/, { audience:"Undergraduates",
    description:"Draft: Undergraduates head off-site to the Museum of Discovery and Science in Fort Lauderdale for an afternoon of hands-on learning, the first half of eight hours of education across Friday and Saturday. Coaches leave the hotel before 1:00 PM and return by 5:00 PM. Attendance is tracked by QR scan. (Final title and description coming from Chris.)" }],
  ["Alumni Education Sessions — draft description", ["ev65"], FRI, /alumni education/, { audience:"",
    description:"Draft: Sessions for alumni volunteers on chapter advising, housing and alumni engagement, one session per room. Titles and presenters coming soon." }],
  ["Housing VIP Reception — invitation only", ["evllbwr3"], FRI, /housing vip/, { name:"Housing VIP Reception", audience:INVITE,
    description:"A private preview of the Housing Experience for ACBs and giving society donors: the next era of Delta Sig housing. A short thank-you with a cocktail or two, then guests walk straight to Pillar Street." }],
  ["Pillar Street — new description (menu)", ["ev36"], FRI, /pillar street — a foundation|^pillar street/, { audience:"",
    description:"The Foundation's Friday night. Stroll an indoor street of four storefronts, one for each of our pillars, and see what brothers have built, with live music and Miami street food: fajitas, street tacos and quesadillas, mini Cuban sandwiches and dessert. A short program includes the weekend's paddle raise. The silent auction is open all weekend." }],
  // ---- Saturday
  ["Bond Eternal Ceremony — description", ["ev45"], SAT, /bond eternal/, { audience:"",
    description:"A memorial ceremony honoring brothers who have entered the Bond Eternal since our last Convention." }],
  ["ICA Session 2 — description", ["ev46"], SAT, /^ica session/, { audience:"",
    description:"The second business session, with Fraternity business and an update from the Delta Sigma Phi Foundation. Delegates attend; all members are welcome." }],
  ["Resolutions Committee Meeting — committee members", ["ev47"], SAT, /resolutions committee/, { audience:"Committee members",
    description:"The Resolutions Committee meets to wrap up resolutions business." }],
  ["Board Meeting: Elections & Lunch — private", ["ev49"], SAT, /^board meeting/, { audience:PRIVATE,
    description:"Board meeting with elections, held over lunch." }],
  ["Undergraduate Education — Apply — draft description", ["ev51"], SAT, /apply/, { audience:"Undergraduates",
    description:"Draft: Undergraduates put Friday's learning into action with an afternoon of service alongside Hands On South Florida, the second half of eight hours of education. Coaches leave the hotel before 1:00 PM and return by 5:00 PM. Attendance is tracked by QR scan. (Final title and description coming from Chris.)" }],
  ["Saturday Alumni Experiences — description", ["ev53"], SAT, /alumni experience/, { audience:"Paid add-on",
    description:"Saturday afternoon, choose one: a private tasting with winemaker Justin Baldwin, with a cheese station, or a hands-on cigar rolling experience in the Magnolia Courtyard. Limited seats, first come, first served, with a waitlist. (Final details pending the Foundation's upgrade options.)" }],
  ["Pre-Dinner Reception — confirmed 5:30–6:30 PM", ["ev55"], SAT, /pre-dinner/, { start:"17:30", end:"18:30", audience:"",
    description:"Gather before the banquet for drinks and conversation. The all-attendee group photo happens during the reception." }],
  ["Group Photo — description", ["ev56"], SAT, /group photo/, { audience:"",
    description:"The official 66th National Convention photo. Head to the risers when called; it takes about 15 minutes." }],
  ["Closing Banquet — new description (plated dinner, entrées)", ["ev57"], SAT, /closing banquet/, { audience:"",
    description:"The finale of the 66th National Convention. Celebrate the close of the Foundation's campaign, honor this year's award recipients and toast the next era of Delta Sig over a plated dinner. Choose your entrée when you register: prosciutto-wrapped chicken, blackened salmon or braised short ribs. Dress is relaxed resort attire." }],
  ["Closing Dance Party → \"After Party\" (confirmed, 9–11 PM, Majestic South Foyer)", ["ev58"], SAT, /dance party|after party/, { name:"After Party", start:"21:00", end:"23:00", rooms:["Majestic South Foyer"], tentative:false, audience:"",
    description:"Keep the night going after the banquet with a DJ and a dance floor in the foyer." }],
  // ---- Sunday
  ["Load Out / Strike — staff only", ["ev64"], "2027-08-08", /load out/, { audience:STAFF,
    description:"Strike and load-out of all Convention spaces. Safe travels home." }],
];

const OPS = [
  ...EDITS.map(([label, ids, day, re, fields, extra], i) => ({
    n: i + 1, label,
    run: (ev) => {
      let hits = finder(ids, day, re)(ev); if (extra) hits = hits.filter(extra);
      if (!hits.length) return { events: ev, missing: true };
      const set = new Set(hits);
      return { events: ev.map((e) => set.has(e) ? { ...e, ...fields } : e) };
    },
  })),
  {
    n: EDITS.length + 1, label: "Fri guest excursion → two tours: Little Havana ($100) + Wynwood ($125), 10:30 AM–1:00 PM",
    run: (ev) => {
      const old = ev.find((e) => e.id === "ev30" || (!e.ongoing && e.date === FRI && /guest event|offsite excursion/.test(norm(e.name))));
      const has = (re) => ev.some((e) => !e.ongoing && e.date === FRI && re.test(norm(e.name)));
      if (!old && has(/little havana/) && has(/wynwood/)) return { events: ev };
      const base = { date:FRI, start:"10:30", end:"13:00", category:old?.category||"Programming", owner:old?.owner||"Diane", rooms:["Offsite"], avCompany:"TBD / Not yet assigned", assignees:old?.assignees||[] };
      const add = [];
      if (!has(/little havana/)) add.push(blank({ ...base, name:"Guest Tour: Little Havana Food & Cultural Tour", audience:"Guests; $100", setup:"Meet at Tower Theatre, 1508 SW 8th St. Uber from the hotel included.",
        description:"Spend the morning in Miami's Cuban heart. A local guide leads you through Little Havana's family-owned favorites for tastings that add up to a full meal, with the neighborhood's history and culture along the way. About 2.5 hours, with Uber transportation from the hotel included." }));
      if (!has(/wynwood/)) add.push(blank({ ...base, name:"Guest Tour: Wynwood Food & Street Art Tour", audience:"Guests; $125", setup:"Meet at 311 NW 26th St, Wynwood. Uber from the hotel included.",
        description:"Walk Miami's most colorful neighborhood. This guided tour pairs Wynwood's famous murals and street art with tastings at its contemporary restaurants. About 2.5 hours, with Uber transportation from the hotel included." }));
      return { events: [...ev.filter((e) => e !== old), ...add] };
    },
  },
  {
    n: EDITS.length + 2, label: "ADD Sat \"Saturday Lunch — Food Trucks\", 12:00–1:00 PM, Porte Cochere, all attendees",
    run: (ev) => {
      if (ev.some((e) => !e.ongoing && e.date === SAT && /saturday lunch/.test(norm(e.name)))) return { events: ev };
      return { events: [...ev, blank({ date:SAT, start:"12:00", end:"13:00", name:"Saturday Lunch — Food Trucks", category:"Meal", owner:"Diane", rooms:["Porte Cochere"], audience:"All attendees",
        description:"Lunch is on your own Saturday. The food trucks return to the porte cochere (pay as you go), or try one of the resort's restaurants." })] };
    },
  },
];

const sig = (events) => JSON.stringify(events.map(({ id, ...rest }) => rest));

export function previewSchedulePatch(schedule, blocks) {
  let events = schedule;
  const log = [];
  for (const op of OPS) {
    const before = sig(events);
    const res = op.run(events);
    const changed = sig(res.events) !== before;
    log.push({ n: op.n, label: op.label, status: changed ? "change" : res.missing ? "not found" : "already done" });
    events = res.events;
  }
  const bs = syncBlocks(blocks, schedule, events);
  log.push({ n: OPS.length + 1, label: `Staff Plan: sync event blocks to new times/rooms${bs.unmatched.length ? ` (${bs.unmatched.length} block${bs.unmatched.length===1?"":"s"} need a manual look)` : ""}`, status: bs.changed ? "change" : "already done" });
  const undescribed = events.filter((e) => !(e.description || "").trim()).map((e) => e.name);
  return { next: events, nextBlocks: bs.blocks, unmatchedBlocks: bs.unmatched, undescribed, log,
    pending: log.filter((l) => l.status === "change").length };
}
