import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { LayoutDashboard, Wallet, CalendarClock, HelpCircle, Map as MapIcon, Users, Search, Plus, Trash2, X, ChevronDown, MapPin, Phone, FileText, FileSpreadsheet, Upload, Image as ImageIcon, ArrowLeftRight, User, CalendarDays, Pencil, Check, Loader2, RefreshCw, Download, Copy, ExternalLink, History, ShieldCheck, AlertTriangle, Handshake, Building2, GraduationCap, Clock, Tv, Mail, MessageSquare, Megaphone, Navigation, Coffee, Info, LogOut } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie, CartesianGrid } from "recharts";
import { supabase, sget, sset, kload, ksave, subscribeKV, anonCanRead, sendCode, verifyCode, signInWithPassword, signOut, getSession, getMe, uploadReceipt, receiptLink, listUsers, saveUser, deleteUser, uploadMapImage, listIssues, addIssue, updateIssue, subscribeIssues, cacheSave, cacheLoad, meCacheSave, meCacheLoad } from "./supabase.js";
import * as SchedNov5 from "./schedulePatch.js";
import * as SchedNov10 from "./schedulePatchNov10.js";
import * as SchedDec2 from "./schedulePatchDec2.js";
import * as SchedDec16 from "./schedulePatchDec16.js";
import * as SchedDec16b from "./schedulePatchDec16b.js";
import * as SchedDec16c from "./schedulePatchDec16c.js";
import * as SchedDec16d from "./schedulePatchDec16d.js";
import * as BudgetNov5 from "./budgetPatch.js";
import * as BudgetNov10 from "./budgetPatchNov10.js";
import * as BudgetNov18 from "./budgetPatchNov18.js";
import * as BudgetNov18b from "./budgetPatchNov18b.js";
import * as BudgetNov19 from "./budgetPatchNov19.js";
import * as BudgetDec16 from "./budgetPatchDec16.js";
import * as BudgetDec16b from "./budgetPatchDec16b.js";
import * as BudgetDec16c from "./budgetPatchDec16c.js";
import * as BudgetDec16d from "./budgetPatchDec16d.js";
import * as BudgetDec18 from "./budgetPatchDec18.js";
import { QB_CATEGORIES, QB_BY_CODE, qbLabel, qbClass, qbDefaultFor, qbNoteFor } from "./qbCategories.js";
import * as FIN from "./financeLogic.js";
/* One-time updates, applied in order. Each banner appears only after the ones before it are applied. */
const SCHEDULE_PATCHES = [
  { id: SchedNov5.PATCH_ID, label: SchedNov5.PATCH_LABEL, preview: SchedNov5.previewSchedulePatch },
  { id: SchedNov10.PATCH_ID, label: SchedNov10.PATCH_LABEL, preview: SchedNov10.previewSchedulePatch },
  { id: SchedDec2.PATCH_ID, label: SchedDec2.PATCH_LABEL, preview: SchedDec2.previewSchedulePatch },
  { id: SchedDec16.PATCH_ID, label: SchedDec16.PATCH_LABEL, preview: SchedDec16.previewSchedulePatch },
  { id: SchedDec16b.PATCH_ID, label: SchedDec16b.PATCH_LABEL, preview: SchedDec16b.previewSchedulePatch },
  { id: SchedDec16c.PATCH_ID, label: SchedDec16c.PATCH_LABEL, preview: SchedDec16c.previewSchedulePatch },
  { id: SchedDec16d.PATCH_ID, label: SchedDec16d.PATCH_LABEL, preview: SchedDec16d.previewSchedulePatch },
];
const BUDGET_PATCHES = [
  { id: BudgetNov5.BUDGET_PATCH_ID, label: BudgetNov5.BUDGET_PATCH_LABEL, preview: BudgetNov5.previewBudgetPatch,
    blurb: "Lines up the budget with Foundation budget v6, the Michelle's Closet proposal and the new schedule. Nothing is saved until you apply. Lines with tracked actuals are zeroed, never deleted." },
  { id: BudgetNov10.BUDGET_PATCH_ID, label: BudgetNov10.BUDGET_PATCH_LABEL, preview: BudgetNov10.previewBudgetPatch,
    blurb: "Adds the $5K Housing Experience + History Library line (Housing pays, NHC reimburses) and nets Housing to $0. Saturday pricing, catering and other Foundation numbers wait for the Foundation team. Nothing is saved until you apply." },
  { id: BudgetNov18.BUDGET_PATCH_ID, label: BudgetNov18.BUDGET_PATCH_LABEL, preview: BudgetNov18.previewBudgetPatch,
    blurb: "Grantability per tax counsel (J. Christopher, 11/17/26): every line gets a tier (Direct-Ed 100%, UG-Shared at the UG-Shared rate, Non-grantable), adds the $0 undergrad education lines and Staff Ed Time, and adds the $3,000 alumni direct mail line. Income is not changed." },
  { id: BudgetNov18b.BUDGET_PATCH_ID, label: BudgetNov18b.BUDGET_PATCH_LABEL, preview: BudgetNov18b.previewBudgetPatch,
    blurb: "The Fraternity no longer pays undergrad travel: removes any airfare line and renames the category to “Undergraduate Delegate Hotel & Meals”. No dollar change." },
  { id: BudgetNov19.BUDGET_PATCH_ID, label: BudgetNov19.BUDGET_PATCH_LABEL, preview: BudgetNov19.previewBudgetPatch,
    blurb: "J. Christopher's method (call 11/19/26): direct costs of educational segments at 100%; every other undergrad cost at the educational % of programming proper (Fri 9 AM–Sat 5 PM, meals and breaks excluded). Foundation-paid lines are funded directly and stay out. Income is not changed." },
  { id: BudgetDec16.BUDGET_PATCH_ID, label: BudgetDec16.BUDGET_PATCH_LABEL, preview: BudgetDec16.previewBudgetPatch,
    blurb: "MODS contract signed Dec 15 ($3,380; $390 deposit paid, $2,990 due Jul 30, 2027). Moves the $3,380 from Educational Sessions to the Explore line (no net change), logs the deposit in the Expense Tracker, and renames the Saturday service line (HandsOn shelved). Nothing is saved until you apply." },
  { id: BudgetDec16b.BUDGET_PATCH_ID, label: BudgetDec16b.BUDGET_PATCH_LABEL, preview: BudgetDec16b.previewBudgetPatch,
    blurb: "From Phil and the Dec 16 finance meeting: registration is one price through June 15 (alumni and guests $650, undergraduates $600), the Fraternity grant is $112,000, and the Michelle's Closet lines are marked as on hold until Phil decides after January and funded only from the Michelle's Closet fund. Nothing is saved until you apply." },
  { id: BudgetDec16c.BUDGET_PATCH_ID, label: BudgetDec16c.BUDGET_PATCH_LABEL, preview: BudgetDec16c.previewBudgetPatch,
    blurb: "Prices still rise after June 15 (alumni and guests $975, undergraduates $800). Pillar Street catering back to $95/person to match the Foundation budget approved Dec 16. Foundation money stays out of convention income: the paddle raise and silent auction are recorded on the Foundation tab, the Saturday wine and cigar tickets move there too, and the Foundation Reimbursement is reset to cover every Foundation-tagged line except Michelle's Closet. Nothing is saved until you apply." },
  { id: BudgetDec16d.BUDGET_PATCH_ID, label: BudgetDec16d.BUDGET_PATCH_LABEL, preview: BudgetDec16d.previewBudgetPatch,
    blurb: "Adds the kids (4–12, $165) and teens (13–18, $290) tickets, which cover only their meals, at qty 0 until there's an estimate. Registration windows now read Jan 25 – Jun 15. Guest tours match the website ($100 Little Havana, $125 Wynwood), and the Saturday wine tasting is $250 like cigar rolling. Nothing is saved until you apply." },
  { id: BudgetDec18.BUDGET_PATCH_ID, label: BudgetDec18.BUDGET_PATCH_LABEL, preview: BudgetDec18.previewBudgetPatch,
    blurb: "Gives every budget line its QuickBooks category (GL line), using the FY26 Denver coding as precedent. Class follows who pays (Fraternity 90, Foundation 20, Housing 75). No dollar change. Expense Tracker entries are not touched." }
];
/* First patch in the list that isn't applied yet (patches with nothing to change count as done). */
function nextPatch(list, meta, pendingOf){
  const applied=(meta&&meta.appliedPatches)||[];
  for(const p of list){ if(applied.includes(p.id)) continue; if(pendingOf(p)>0) return p; }
  return null;
}

/* Storage + auth + image uploads come from Supabase. See src/supabase.js */
/* Storage + auth + image uploads now come from Supabase. See src/supabase.js */

/* ----------------------------- brand palette ----------------------------- */
/* Convention brand — Delta Sigma Phi Convention Florida 2027 logo palette:
   deep teal #22423f (type), darkest teal #0a3e3b (header/nav), palm green #4e7260, sage #8c9a78,
   seafoam #b9cdcc, sunset peach #f7b691, Florida cream #fff8f2. Montserrat + Lato for UI text
   (same pairing as the convention-branded sponsorship packet). "gold" is the peach highlight —
   use it on dark backgrounds or as a fill; goldInk is the readable version for text on light. */
const C = { ink:"#1f3936", paper:"#fffaf4", card:"#ffffff", line:"#dfe8e6", deep:"#0a3e3b", teal:"#22423f", nile:"#4e7260", sage:"#8c9a78", seafoam:"#b9cdcc", gold:"#f7b691", goldInk:"#a4502a", goldSoft:"#fdeee3", pos:"#2f7a5c", warn:"#b7791f", neg:"#b3412b", muted:"#5c6f6c", chip:"#e8f0ef" };
const HEAD = "Montserrat, system-ui, sans-serif";
const BODY = "Lato, system-ui, sans-serif";
const CAT_COLORS = ["#0a3e3b","#4e7260","#6f8060","#c06a3c","#4f7a78","#22423f","#b3412b","#a4502a","#5f7f4f","#3f6b67","#9a5f3a"];
const ENTITY_COLORS = { Fraternity:"#22423f", Foundation:"#e0895a", Housing:"#8c9a78" };
const ATTENDEE_TYPES = ["All","Students","Alumni","Guests","Individual","Foundation","Staff"];
const ENTITIES = ["Fraternity","Foundation","Housing"];
const APPROVAL = ["Draft","Submitted","Approved","Rejected"];
const APPROVAL_COLOR = { Draft:C.muted, Submitted:C.warn, Approved:C.pos, Rejected:C.neg };
const PAY_STATUS = ["Not started","Requested","Approved","Paid","Reimbursed"];
const PAY_METHOD = ["—","ACH/Wire","Card","Check","Invoice","Reimbursement"];
const SPONSOR_STAGES = ["Prospect","Contacted","Committed","Invoiced","Paid"];
const STAGE_COLOR = { Prospect:"#9aa39a", Contacted:"#5b8c7b", Committed:C.goldInk, Invoiced:C.nile, Paid:C.pos };
const BLOCK_KIND_COLOR = { event:C.nile, duty:C.goldInk, floating:"#6f8060" };

/* ----------------------------- room & AV reference lists ----------------------------- */
const ROOM_LIST = [
  "Banyan",
  "Cascata Pool",
  "Common Areas / Foyers",
  "Corsair Restaurant (Private Space)",
  "Garden 1",
  "Garden 2",
  "Garden Foyer",
  "Gold Office",
  "Golf courses (on property)",
  "History Library",
  "Hotel Lobby Bar",
  "Jenkins Suite",
  "Keys Boardroom",
  "King Ballroom 1",
  "King Ballroom 2",
  "King Ballroom 3",
  "King Ballroom South Foyer",
  "King East Foyer",
  "Magnolia Courtyard",
  "Majestic Ballroom (All)",
  "Majestic Ballroom 1",
  "Majestic Ballroom 2",
  "Majestic Ballroom 3",
  "Majestic Ballroom 4",
  "Majestic Ballroom 5",
  "Majestic Ballroom 6",
  "Majestic Ballroom 7",
  "Majestic Ballroom 8",
  "Majestic Corridor",
  "Majestic East Foyer",
  "Majestic South Foyer",
  "Majestic West Foyer",
  "North Convention Lobby",
  "Offsite",
  "Palmetto 1",
  "Palmetto 10",
  "Palmetto 11",
  "Palmetto 2",
  "Palmetto 3",
  "Palmetto 4",
  "Palmetto 5",
  "Palmetto 6",
  "Palmetto 7",
  "Palmetto 8",
  "Palmetto 9",
  "Pool / Tidal Cove / Beach",
  "Porte Cochere",
  "Royal East Foyer",
  "Royal South Foyer",
  "Sabal 1",
  "Sabal 2",
  "Sabal 3",
  "Sabal 4",
  "Sabal Foyer",
  "Veranda 1",
  "Veranda 2"
];
const AV_COMPANIES = ["Pixel Point LLC", "Pinnacle Live (in-house)", "TBD / Not yet assigned"];
const AV_ITEMS = ["Podium mic", "Wireless mic(s)", "Floor/delegate mics on stands", "Lavalier mic", "Full audio mix", "Background music speaker", "Outdoor/weatherproof speakers", "Distributed foyer speakers", "Large projection screen(s)", "Projector(s)", "Confidence monitor", "Podium display", "Teleprompter", "IMAG (image magnification)", "Flat screen / TV (content loop)", "Full stage lighting", "Uplighting", "Canned lighting", "Branded gobos", "Spotlight", "Ceremony/dramatic lighting", "Outdoor lighting", "Live stream", "Recording / archive capture", "Stage backdrop drape", "Banner prints", "Podium/banner", "Power distribution", "AV load-in / setup crew", "AV strike / de-rig"];

/* ----------------------------- seed data ----------------------------- */
const SEED_SCHEDULE = [
    {
        "id": "ev1",
        "date": "2027-08-04",
        "start": "08:00",
        "end": "17:00",
        "allDay": false,
        "name": "Convention Set Up",
        "category": "Logistics",
        "owner": "Diane / Venue",
        "rooms": [
            "Majestic Ballroom (All)",
            "Foyers"
        ],
        "setup": "Load-In",
        "avNote": "N/A",
        "avCompany": "Pixel Point LLC",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Load-in day. Pixel Point builds the Majestic Ballroom; staff stage signage, registration materials and storage."
    },
    {
        "id": "ev2",
        "date": "2027-08-04",
        "start": "14:00",
        "end": "15:30",
        "allDay": false,
        "name": "Hotel Pre-Con Walkthrough",
        "category": "Logistics",
        "owner": "Andrew / Diane",
        "rooms": [],
        "setup": "Walkthrough",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Walk every space with the hotel event team to confirm sets, F&B, AV hand-offs and the Schedule of Events."
    },
    {
        "id": "ev3",
        "date": "2027-08-04",
        "start": "15:30",
        "end": "17:00",
        "allDay": false,
        "name": "High Level ICA Review",
        "category": "Logistics",
        "owner": "Andrew",
        "rooms": [
            "Gold Office"
        ],
        "setup": "Staff only",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Staff run-through of the ICA agenda, scripts, voting process and floor logistics before delegates arrive."
    },
    {
        "id": "ev4",
        "date": "2027-08-04",
        "start": "15:30",
        "end": "17:00",
        "allDay": false,
        "name": "Staff Meal",
        "category": "Logistics",
        "owner": "Diane",
        "rooms": [],
        "setup": "",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Staff dinner before the evening's first events."
    },
    {
        "id": "ev5",
        "date": "2027-08-04",
        "start": "17:00",
        "end": "18:00",
        "allDay": false,
        "name": "Initial Staff Meeting & Walkthrough",
        "category": "Logistics",
        "owner": "Andrew",
        "rooms": [
            "Gold Office"
        ],
        "setup": "Conference",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Kickoff briefing: roles, the Staff Plan, radios/communication, escalation contacts and a walk of the key rooms."
    },
    {
        "id": "ev6",
        "date": "2027-08-04",
        "start": "18:00",
        "end": "18:30",
        "allDay": false,
        "name": "Boards & Staff Welcome Reception",
        "category": "Social/Reception",
        "owner": "Andrew",
        "rooms": [
            "Keys Boardroom"
        ],
        "setup": "Reception / Cocktail",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Private welcome for Grand Council, Foundation board and HQ staff to open the week."
    },
    {
        "id": "ev7",
        "date": "2027-08-04",
        "start": "18:30",
        "end": "20:30",
        "allDay": false,
        "name": "Early Attendee Gathering",
        "category": "Social/Reception",
        "owner": "Andrew",
        "rooms": [
            "Hotel Lobby Bar"
        ],
        "setup": "Reception / Casual (hotel lobby bar)",
        "avNote": "None — hotel bar ambient",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Casual meet-up for brothers arriving Wednesday. No program; a chance to reconnect before things get busy."
    },
    {
        "id": "ev8",
        "date": "2027-08-05",
        "start": "07:00",
        "end": "07:30",
        "allDay": false,
        "name": "Staff Morning Meeting",
        "category": "Logistics",
        "owner": "Andrew",
        "rooms": [
            "Gold Office"
        ],
        "setup": "Conference",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Daily 30-minute staff huddle: the day's run-of-show, changes overnight, open issues and assignments."
    },
    {
        "id": "ev9",
        "date": "2027-08-05",
        "start": "09:00",
        "end": "10:00",
        "allDay": false,
        "name": "Grand Council Meeting",
        "category": "Logistics",
        "owner": "Grand Council",
        "rooms": [
            "Keys Boardroom"
        ],
        "setup": "U-Shape",
        "avNote": "Projection",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Large projection screen(s)"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Grand Council business session ahead of convention."
    },
    {
        "id": "ev10",
        "date": "2027-08-05",
        "start": "10:00",
        "end": "16:00",
        "allDay": false,
        "name": "Convention Registration Opens",
        "category": "Logistics",
        "owner": "Staff",
        "rooms": [
            "Royal South Foyer",
            "History Library"
        ],
        "setup": "Exhibit / Tables",
        "avNote": "Music",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Attendees check in, pick up badges and convention materials, and get oriented."
    },
    {
        "id": "ev11",
        "date": "2027-08-05",
        "start": "10:00",
        "end": "11:00",
        "allDay": false,
        "name": "Foundation & Campaign Meeting",
        "category": "Logistics",
        "owner": "Foundation",
        "rooms": [
            "Keys Boardroom"
        ],
        "setup": "Conference",
        "avNote": "Projection",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Large projection screen(s)"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Foundation leadership meeting on the campaign and the weekend's donor plan."
    },
    {
        "id": "ev12",
        "date": "2027-08-05",
        "start": "11:00",
        "end": "12:00",
        "allDay": false,
        "name": "Committee Meetings (Ritual, DEI, Resolutions)",
        "category": "Logistics",
        "owner": "Board",
        "rooms": [
            "Palmetto 1–3 (one each)"
        ],
        "setup": "U-Shape",
        "avNote": "Projection per room",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Large projection screen(s)"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Standing committees (Ritual, DEI, Resolutions) meet in parallel, one room each, to prepare business for the ICA."
    },
    {
        "id": "ev13",
        "date": "2027-08-05",
        "start": "11:30",
        "end": "13:00",
        "allDay": false,
        "name": "Staff Lunch",
        "category": "Logistics",
        "owner": "Diane",
        "rooms": [],
        "setup": "",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Staggered staff lunch; floating coverage stays on the radio."
    },
    {
        "id": "ev14",
        "date": "2027-08-05",
        "start": "12:00",
        "end": "13:00",
        "allDay": false,
        "name": "Singing Pilgrims Rehearsal",
        "category": "Logistics",
        "owner": "Singing Pilgrims",
        "rooms": [
            "Palmetto 10"
        ],
        "setup": "Open / Special",
        "avNote": "Speaker / Music",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Singing Pilgrims rehearse for upcoming ceremonies and the banquet."
    },
    {
        "id": "ev15",
        "date": "2027-08-05",
        "start": "13:00",
        "end": "14:30",
        "allDay": false,
        "name": "Alumni Initiation Ceremony",
        "category": "Ceremony",
        "owner": "Andrew",
        "rooms": [
            "Majestic Ballroom (All)",
            "Jenkins Suite"
        ],
        "setup": "Special / Empty",
        "avNote": "Projection + Audio",
        "avCompany": "Pixel Point LLC",
        "avItems": [
            "Large projection screen(s)",
            "Full audio mix"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Ceremony initiating alumni initiates into Delta Sigma Phi. Ritual setting; room closed to non-members."
    },
    {
        "id": "ev16",
        "date": "2027-08-05",
        "start": "15:00",
        "end": "17:00",
        "allDay": false,
        "name": "Pilgrim Degree",
        "category": "Ceremony",
        "owner": "Andrew",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "setup": "Special / Empty",
        "avNote": "Projection + Audio",
        "avCompany": "Pixel Point LLC",
        "avItems": [
            "Large projection screen(s)",
            "Full audio mix"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Pilgrim Degree ceremony. Ritual setting; room closed to non-members."
    },
    {
        "id": "ev19",
        "date": "2027-08-05",
        "start": "17:00",
        "end": "18:00",
        "allDay": false,
        "name": "Guest Reception",
        "category": "Programming",
        "owner": "Andrew",
        "rooms": [
            "Jenkins Suite"
        ],
        "setup": "",
        "avNote": "",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Welcome reception for spouses and guests: meet the guest program team and preview the week's guest events."
    },
    {
        "id": "ev20",
        "date": "2027-08-05",
        "start": "18:00",
        "end": "20:30",
        "allDay": false,
        "name": "Welcome Reception + Brotherhood Circles",
        "category": "Social/Reception",
        "owner": "Andrew",
        "rooms": [
            "Majestic South Foyer",
            "Porte Cochere"
        ],
        "setup": "Reception (indoor/outdoor) with a short stage moment: four Next Era awards, Order of the Sphinx, Next Era chapter awards. Brotherhood Circles follow.",
        "avNote": "Music + Live Music Setup",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Official program kickoff, including for undergraduate delegates. Short stage moment for the four Next Era awards, Order of the Sphinx and Next Era chapter awards, then Brotherhood Circles."
    },
    {
        "id": "ev21",
        "date": null,
        "start": null,
        "end": null,
        "allDay": true,
        "name": "ICA / Business Meeting Room",
        "category": "Logistics",
        "owner": "Staff",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "setup": "Full ICA Setup",
        "avNote": "Full A/V, Projection, Audio",
        "avCompany": "Pixel Point LLC",
        "avItems": [
            "Large projection screen(s)",
            "Projector(s)",
            "Full audio mix",
            "Full stage lighting"
        ],
        "assignees": [],
        "ongoing": true,
        "ongoingDates": [
            "2027-08-05",
            "2027-08-06"
        ],
        "description": "The Majestic Ballroom in ICA configuration for business sessions and ceremonies, Thursday through Saturday morning."
    },
    {
        "id": "ev22",
        "date": "2027-08-05",
        "start": "10:00",
        "end": "18:00",
        "allDay": false,
        "name": "Michelle's Closet — presented by Men's Wearhouse",
        "category": "Programming",
        "owner": "Men's Wearhouse (on site) / Andrew",
        "rooms": [
            "Palmetto 7"
        ],
        "setup": "Fitting room: 2 pipe-and-drape fitting booths, full-length mirrors, tie & shoe table, steamer power, lockable overnight storage. Kits bought on site: need-based at no cost, or $100 buy-in with the Foundation Michelle's Closet fund covering the rest. No rentals.",
        "avNote": "Pipe & drape for 2 fitting booths; power for steamer",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Men's Wearhouse fits undergraduates for convention attire on site. Need-based students are outfitted at no cost; others can buy a suit for $100, with the Foundation's Michelle's Closet fund covering the balance."
    },
    {
        "id": "ev23",
        "date": null,
        "start": null,
        "end": null,
        "allDay": true,
        "name": "Business Operations",
        "category": "Logistics",
        "owner": "Staff",
        "rooms": [
            "Palmetto 8"
        ],
        "setup": "Exhibit",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": true,
        "ongoingDates": [
            "2027-08-05",
            "2027-08-06"
        ],
        "description": "HQ business operations workroom for the duration of convention."
    },
    {
        "id": "ev24",
        "date": null,
        "start": null,
        "end": null,
        "allDay": true,
        "name": "Housing Experience + History Library",
        "category": "Programming",
        "owner": "Amy Poklinkoski / Elizabeth Allouche (Housing)",
        "rooms": [
            "Palmetto 11"
        ],
        "setup": "Future of Housing: museum artifacts + a mock chapter house front entry and living room. Green door and house sign outside; logo mat, etched mirror, branded chapter chairs, backlit trophy case (museum items + sponsor logos), couch/coffee table/rug; separate undergrad corner with the neon sign. Two doors for in/out flow; wall dividers. Sponsor-funded ($10–12K target); furniture returns to HQ.",
        "avNote": "TV for the housing video loop; power for neon sign and sconces",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Flat screen / TV (content loop)"
        ],
        "assignees": [],
        "ongoing": true,
        "ongoingDates": [
            "2027-08-06",
            "2027-08-07"
        ],
        "description": "Opens Friday right after Ken's housing remarks in ICA Session 1 and stays open through Saturday. A walk-through of what a Delta Sig chapter house can look like, combined with the History Library's archive displays. Property management packets and giving society information on hand. Undergrads are welcome during Pillar Street."
    },
    {
        "id": "ev25",
        "date": null,
        "start": null,
        "end": null,
        "allDay": true,
        "name": "Registration Experience + Vendors",
        "category": "Logistics",
        "owner": "Staff",
        "rooms": [
            "Royal South Foyer",
            "Majestic South Foyer"
        ],
        "setup": "Exhibit / Tables",
        "avNote": "Music",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": true,
        "ongoingDates": [
            "2027-08-05",
            "2027-08-07"
        ],
        "description": "Registration desk and vendor/sponsor area. First stop for attendee questions."
    },
    {
        "id": "ev26",
        "date": null,
        "start": null,
        "end": null,
        "allDay": true,
        "name": "Staff Office",
        "category": "Logistics",
        "owner": "Staff",
        "rooms": [
            "Gold Office"
        ],
        "setup": "Conference / Storage",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": true,
        "ongoingDates": [
            "2027-08-05",
            "2027-08-06",
            "2027-08-07"
        ],
        "description": "Staff home base: storage, lost & found, first aid kit, vendor check-in."
    },
    {
        "id": "ev27",
        "date": "2027-08-06",
        "start": "07:00",
        "end": "07:30",
        "allDay": false,
        "name": "Staff Morning Meeting",
        "category": "Logistics",
        "owner": "Andrew",
        "rooms": [
            "Gold Office"
        ],
        "setup": "Conference",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Daily 30-minute staff huddle: the day's run-of-show, changes overnight, open issues and assignments."
    },
    {
        "id": "ev30",
        "date": "2027-08-06",
        "start": "10:00",
        "end": "12:00",
        "allDay": false,
        "name": "Guest Event — Offsite Excursion",
        "category": "Guest Event",
        "owner": "Andrew / Diane",
        "rooms": [
            "Offsite"
        ],
        "setup": "N/A",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Off-site excursion for spouses and guests while delegates are in the ICA."
    },
    {
        "id": "ev31",
        "date": "2027-08-06",
        "start": "12:00",
        "end": "13:00",
        "allDay": false,
        "name": "Food Truck Friday — Lunch",
        "category": "Meal",
        "owner": "",
        "rooms": [
            "Outdoors — outside Majestic Ballroom & Foyer"
        ],
        "setup": "Food trucks parked outside the Majestic Ballroom & Foyer; shaded seating + weather call by 9 AM (backup: foyer). Promote it: menu reveal in pre-con comms, signage, music.",
        "avNote": "Background music",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Food Truck Friday: food trucks just outside the Majestic Ballroom and Foyer, lunch for all attendees between the ICA and afternoon programming."
    },
    {
        "id": "ev32",
        "date": "2027-08-06",
        "start": "13:00",
        "end": "17:00",
        "allDay": false,
        "name": "Undergraduate Education — Explore (Off-site)",
        "category": "Programming",
        "owner": "Andrew",
        "rooms": [
            "Offsite"
        ],
        "setup": "Off-site experiential block. Coaches (305 Transportation) load at the hotel before 1:00 PM and return by 5:00 PM.",
        "avNote": "N/A — partner venues",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [
            "Large projection screen(s)"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Explore: off-site experiential learning for undergraduate delegates. Part of 8 hours of education across Friday and Saturday; attendance tracked by QR scan."
    },
    {
        "id": "ev33",
        "date": "2027-08-06",
        "start": "12:30",
        "end": "14:00",
        "allDay": false,
        "name": "Alcove Society Reception & Lunch",
        "category": "Donor/Society",
        "owner": "Foundation",
        "rooms": [
            "Palmetto 7"
        ],
        "setup": "Reception into seated lunch, rounds; top-donor stewardship. Michelle's Closet (Thu) and the wine tasting (Sat) use the same room.",
        "avNote": "Music",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Reception and seated lunch thanking Alcove Society members, Delta Sig's top donors. Invitation only."
    },
    {
        "id": "ev34",
        "date": "2027-08-06",
        "start": "16:00",
        "end": "17:00",
        "allDay": false,
        "name": "Singing Pilgrims Rehearsal",
        "category": "Logistics",
        "owner": "Singing Pilgrims",
        "rooms": [
            "Palmetto 10"
        ],
        "setup": "Open / Special",
        "avNote": "Speaker / Music",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Singing Pilgrims rehearse for upcoming ceremonies and the banquet."
    },
    {
        "id": "ev36",
        "date": "2027-08-06",
        "start": "18:00",
        "end": "20:00",
        "allDay": false,
        "name": "Pillar Street — A Foundation Block Party",
        "category": "Donor/Society",
        "owner": "Foundation",
        "rooms": [
            "Majestic South Foyer"
        ],
        "setup": "Indoor street in the Majestic Foyer: stage + live music at one end, four pillar storefronts (video, a student story, an activity), passports, heavy hors d'oeuvres. ~75 min on the street, then ~20 min program incl. a 15-min paddle raise (unrestricted, MC-led) — the only live ask. Silent auction runs all weekend. No live auction. Watch music volume around speaking moments.",
        "avNote": "Stage + band sound, 4 storefront screens, giving-tower lighting, paddle-raise audio",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Large projection screen(s)",
            "Projector(s)",
            "Full audio mix",
            "Full stage lighting",
            "Podium/banner"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "The Foundation's Friday night: an indoor street of four pillar storefronts telling the story of what brothers have built, followed by a short program and the weekend's only paddle raise."
    },
    {
        "id": "ev44",
        "date": "2027-08-07",
        "start": "07:00",
        "end": "07:30",
        "allDay": false,
        "name": "Staff Morning Meeting",
        "category": "Logistics",
        "owner": "Andrew",
        "rooms": [
            "Gold Office"
        ],
        "setup": "Conference",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Daily 30-minute staff huddle: the day's run-of-show, changes overnight, open issues and assignments."
    },
    {
        "id": "ev45",
        "date": "2027-08-07",
        "start": "08:30",
        "end": "09:15",
        "allDay": false,
        "name": "Bond Eternal Ceremony",
        "category": "Ceremony",
        "owner": "Andrew",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "setup": "Special / Empty",
        "avNote": "Projection + Audio",
        "avCompany": "Pixel Point LLC",
        "avItems": [
            "Large projection screen(s)",
            "Full audio mix"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Memorial ceremony honoring brothers who have entered the Bond Eternal."
    },
    {
        "id": "ev46",
        "date": "2027-08-07",
        "start": "09:30",
        "end": "11:30",
        "allDay": false,
        "name": "ICA Session 2: Next Era of Value",
        "category": "Programming",
        "owner": "Andrew",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "setup": "Full ICA Setup",
        "avNote": "Full A/V",
        "avCompany": "Pixel Point LLC",
        "avItems": [
            "Large projection screen(s)",
            "Projector(s)",
            "Full audio mix",
            "Full stage lighting"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Business session two, including a 20–25 minute Foundation segment announcing the new giving societies and alumni associations."
    },
    {
        "id": "ev47",
        "date": "2027-08-07",
        "start": "11:30",
        "end": "12:00",
        "allDay": false,
        "name": "Resolutions Committee Meeting",
        "category": "Logistics",
        "owner": "Board",
        "rooms": [
            "Keys Boardroom"
        ],
        "setup": "U-Shape",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Resolutions Committee meets to wrap up resolutions business."
    },
    {
        "id": "ev48",
        "date": "2027-08-07",
        "start": "13:00",
        "end": "14:00",
        "allDay": false,
        "name": "Singing Pilgrims Rehearsal",
        "category": "Logistics",
        "owner": "Singing Pilgrims",
        "rooms": [
            "Palmetto 10"
        ],
        "setup": "Open / Special",
        "avNote": "Speaker / Music",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Singing Pilgrims rehearse for upcoming ceremonies and the banquet."
    },
    {
        "id": "ev49",
        "date": "2027-08-07",
        "start": "12:00",
        "end": "13:00",
        "allDay": false,
        "name": "Board Meeting: Elections & Lunch",
        "category": "Logistics",
        "owner": "Board",
        "rooms": [
            "Keys Boardroom"
        ],
        "setup": "Conference Table",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Board meeting with elections, held over lunch."
    },
    {
        "id": "ev50",
        "date": "2027-08-07",
        "start": "12:00",
        "end": "13:00",
        "allDay": false,
        "name": "Staff Lunch",
        "category": "Logistics",
        "owner": "Diane",
        "rooms": [],
        "setup": "",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Staggered staff lunch; floating coverage stays on the radio."
    },
    {
        "id": "ev51",
        "date": "2027-08-07",
        "start": "13:00",
        "end": "17:00",
        "allDay": false,
        "name": "Undergraduate Education — Apply (Off-site)",
        "category": "Programming",
        "owner": "Andrew",
        "rooms": [
            "Offsite"
        ],
        "setup": "Off-site experiential block. Coaches (305 Transportation) load at the hotel before 1:00 PM and return by 5:00 PM.",
        "avNote": "N/A — partner venues",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [
            "Large projection screen(s)"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Apply: off-site block for undergraduate delegates, building on Friday's Explore. Attendance tracked by QR scan."
    },
    {
        "id": "ev53",
        "date": "2027-08-07",
        "start": "15:00",
        "end": "16:30",
        "allDay": false,
        "name": "Saturday Alumni Experiences (Paid Add-On)",
        "category": "Donor/Society",
        "owner": "Foundation / Andrew",
        "rooms": [
            "Palmetto 7",
            "Magnolia Courtyard"
        ],
        "setup": "Pick one: (1) Justin Baldwin Wine Tasting — Palmetto 7, ~50 seats; (2) Cigar Rolling — Magnolia Courtyard (Corsair lawn backup). Working price ~$50 each, first come first served with a waitlist (was $500 / $250). Pending Phil's conversation with Justin; possible Jim Larson sponsorship for cigars. Final by Jan 19.",
        "avNote": "Wine: light AV only (no décor/AV package). Cigar: outdoor speaker optional.",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Paid add-on for alumni and guests; pick one. Justin Baldwin Wine Tasting (Palmetto 7, with a cheese station) or Cigar Rolling with ETHOS (Magnolia Courtyard)."
    },
    {
        "id": "ev55",
        "date": "2027-08-07",
        "start": "17:30",
        "end": "18:30",
        "allDay": false,
        "name": "Pre-Dinner Reception",
        "category": "Social/Reception",
        "owner": "Andrew",
        "rooms": [
            "Majestic South Foyer"
        ],
        "setup": "High Tops",
        "avNote": "Music Setup",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [
            "Background music speaker"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Cocktail reception before the Closing Banquet; the group photo happens during it."
    },
    {
        "id": "ev56",
        "date": "2027-08-07",
        "start": "18:00",
        "end": "18:30",
        "allDay": false,
        "name": "Group Photo",
        "category": "Logistics",
        "owner": "Andrew",
        "rooms": [
            "Porte Cochere",
            "South Foyer Area"
        ],
        "setup": "Risers",
        "avNote": "N/A",
        "avCompany": "TBD / Not yet assigned",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "All-attendee convention photo on the risers."
    },
    {
        "id": "ev57",
        "date": "2027-08-07",
        "start": "19:00",
        "end": "21:00",
        "allDay": false,
        "name": "Closing Banquet + Campaign Celebration",
        "category": "Social/Reception",
        "owner": "Andrew",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "setup": "Rounds of 12",
        "avNote": "Full A/V + Lighting",
        "avCompany": "Pixel Point LLC",
        "avItems": [
            "Large projection screen(s)",
            "Projector(s)",
            "Full audio mix",
            "Full stage lighting"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "The convention finale: about five major alumni-weighted awards and the $40M campaign reveal. Pure celebration, no solicitation."
    },
    {
        "id": "ev58",
        "date": "2027-08-07",
        "start": "21:00",
        "end": "23:00",
        "allDay": false,
        "name": "Closing Dance Party (Tentative)",
        "category": "Social/Reception",
        "owner": "Andrew",
        "rooms": [
            "Majestic South Foyer"
        ],
        "setup": "DJ + dance floor in the foyer; ballroom stays in banquet set",
        "avNote": "DJ support + dance lighting",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Closing dance party in the Majestic Foyer right after the banquet. Tentative."
    },
    {
        "id": "ev64",
        "date": "2027-08-08",
        "start": "08:00",
        "end": "11:00",
        "allDay": false,
        "name": "Load Out / Strike",
        "category": "Logistics",
        "owner": "Diane / Venue",
        "rooms": [
            "Majestic Ballroom (All)",
            "Foyers"
        ],
        "setup": "Strike / Load-Out",
        "avNote": "N/A",
        "avCompany": "Pixel Point LLC",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Strike and load-out of all convention spaces."
    },
    {
        "id": "ev65",
        "date": "2027-08-06",
        "start": "14:00",
        "end": "16:00",
        "allDay": false,
        "name": "Alumni Education Sessions",
        "category": "Programming",
        "owner": "",
        "rooms": [
            "Palmetto 1",
            "Palmetto 2",
            "Palmetto 3"
        ],
        "setup": "Classroom; one session per room",
        "avNote": "Projection per room",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Alumni education sessions on fraternity operations, such as chapter advising, housing and alumni engagement."
    },
    {
        "id": "ev66",
        "date": "2027-08-06",
        "start": "09:00",
        "end": "12:00",
        "allDay": false,
        "name": "ICA Session 1: Next Era in Action",
        "category": "Programming",
        "owner": "Andrew",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "setup": "Full ICA Setup",
        "avNote": "Full A/V",
        "avCompany": "Pixel Point LLC",
        "avItems": [
            "Large projection screen(s)",
            "Projector(s)",
            "Full audio mix",
            "Full stage lighting"
        ],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Business session one: reports and the state of the board, with operations and voting held to about an hour. Order of the Sphinx and chapter/undergraduate awards are presented here. Ken's housing remarks launch the Housing Experience (Palmetto 11), open right after the session."
    },
    {
        "id": "ev200",
        "date": "2027-08-05",
        "start": "11:00",
        "end": "12:00",
        "allDay": false,
        "name": "Housing Committee + Housing Board Meetings",
        "category": "Logistics",
        "owner": "Amy Poklinkoski (Housing)",
        "rooms": [
            "Keys Boardroom",
            "Palmetto 4"
        ],
        "setup": "Two meetings at the same time: Housing Board (Keys Boardroom, boardroom set) and Housing Committee (Palmetto 4, conference set).",
        "avNote": "Projection in each room",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Housing Committee and Housing Corporation board meet at the same time as the other committees."
    },
    {
        "id": "ev201",
        "date": "",
        "start": "",
        "end": "",
        "allDay": true,
        "name": "No. 1 Pillar Street — Foundation Stewardship Station",
        "category": "Donor/Society",
        "owner": "Foundation",
        "rooms": [
            "Majestic South Foyer"
        ],
        "setup": "Staffed lounge: hotel lounge furniture, rugs and plants; Next Era wall; campaign progress on a screen",
        "avNote": "1 screen for campaign progress",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [],
        "assignees": [],
        "ongoing": true,
        "ongoingDates": [
            "2027-08-04",
            "2027-08-05",
            "2027-08-06",
            "2027-08-07"
        ],
        "description": "The Foundation's staffed stewardship lounge all weekend: a place for donors to stop in, be thanked, and see campaign progress."
    },
    {
        "id": "ev-housing-vip",
        "date": "2027-08-06",
        "start": "17:00",
        "end": "17:45",
        "allDay": false,
        "name": "Housing VIP Reception (Private, Invite Only)",
        "category": "Donor/Society",
        "owner": "Amy Poklinkoski (Housing)",
        "rooms": [
            "Palmetto 11"
        ],
        "setup": "Reception in the Housing Experience room: a cocktail or two, short remarks (Patrick, Nathan White). Invite list: ACBs + giving society donors. Paid by a sponsor (cocktail prospects: Upper Crust, Gil Grilling). 45 minutes max, then guests walk to Pillar Street.",
        "avNote": "Handheld mic; TV loop already in room",
        "avCompany": "Pinnacle Live (in-house)",
        "avItems": [],
        "assignees": [],
        "ongoing": false,
        "ongoingDates": [],
        "description": "Private preview of the Housing Experience for ACBs and giving society donors: the next era of housing, \"open for business.\" Sponsor-paid and Housing-led. A thank-you, not an ask; it flows straight into Pillar Street at 6."
    }
];
const SEED_PEOPLE = [
  {
    "name": "AJ Martlock",
    "role": "Senior Growth Coordinator",
    "dept": "Membership Growth",
    "contact": "",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Alejandro Sanchez",
    "role": "Coordinator of Membership Growth",
    "dept": "Membership Growth",
    "contact": "",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Andrew Thomas",
    "role": "Director of Membership Experience & Events",
    "dept": "Membership Experience",
    "contact": "260-668-5081",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Arianna Nutile",
    "role": "Chapter Leadership and Advising Coordinator",
    "dept": "Chapter Operations",
    "contact": "",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Aubrey Cala",
    "role": "Director of Health & Safety",
    "dept": "Health and Safety",
    "contact": "573-999-0757",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Brandon Garfinkel",
    "role": "Coordinator of Membership Growth",
    "dept": "Membership Growth",
    "contact": "",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Courtney Williams",
    "role": "Chief Financial Officer",
    "dept": "Executive",
    "contact": "317-313-5885",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Diane Larson",
    "role": "Special Projects Coordinator",
    "dept": "Membership Experience",
    "contact": "317-679-5525",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Elizabeth Allouche",
    "role": "Director of Communications",
    "dept": "Communications",
    "contact": "463-204-9466",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Emily Dudgeon",
    "role": "Accounting Specialist",
    "dept": "Finance",
    "contact": "317-679-8243",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Jorge Ochoa",
    "role": "Director of Chapter Business Operations",
    "dept": "Chapter Operations",
    "contact": "832-332-2415",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Kaitie Ferencik",
    "role": "Associate Creative Director",
    "dept": "Communications",
    "contact": "",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Laura Miller",
    "role": "Accounting Manager",
    "dept": "Finance",
    "contact": "317-426-0368",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Max Laux",
    "role": "Coordinator of Membership Growth",
    "dept": "Membership Growth",
    "contact": "",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Michaela Arthur",
    "role": "Associate Director of Health & Safety",
    "dept": "Health and Safety",
    "contact": "",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Mike VanOsdol",
    "role": "Accounting Manager",
    "dept": "Finance",
    "contact": "",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Nathan Stromberg",
    "role": "Chapter & Alumni Communications Coordinator",
    "dept": "Communications",
    "contact": "",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Nicholas Rodabaugh",
    "role": "Coordinator of Membership Growth",
    "dept": "Membership Growth",
    "contact": "425-409-4382",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Phil Rodriguez",
    "role": "Executive Director",
    "dept": "Executive",
    "contact": "618-971-8508",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Ry Beck",
    "role": "Assistant Executive Director",
    "dept": "Executive",
    "contact": "317-617-3792",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Sally Klimek",
    "role": "Associate Director of Health & Safety",
    "dept": "Health and Safety",
    "contact": "574-386-9074",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Tyler Gunn",
    "role": "Director of Growth",
    "dept": "Membership Growth",
    "contact": "318-837-0400",
    "leadership": true,
    "type": "Staff"
  },
  {
    "name": "Tyler Weiss",
    "role": "Associate Director of Technology",
    "dept": "Technology",
    "contact": "863-712-2766",
    "leadership": false,
    "type": "Staff"
  },
  {
    "name": "Brendan O'Connor",
    "role": "Registration",
    "dept": "Volunteer",
    "contact": "",
    "leadership": false,
    "type": "Volunteer"
  },
  {
    "name": "Casey Dwyer",
    "role": "Technology",
    "dept": "Volunteer",
    "contact": "",
    "leadership": false,
    "type": "Volunteer"
  },
  {
    "name": "Chris Williams",
    "role": "Education",
    "dept": "Volunteer",
    "contact": "",
    "leadership": false,
    "type": "Volunteer"
  },
  {
    "name": "Joe Falter",
    "role": "Excursions",
    "dept": "Volunteer",
    "contact": "",
    "leadership": false,
    "type": "Volunteer"
  },
  {
    "name": "Wyatt Young",
    "role": "Ritual",
    "dept": "Volunteer",
    "contact": "",
    "leadership": false,
    "type": "Volunteer"
  }
];
const SEED_BLOCKS = [
    {
        "id": "b8a4f27b3",
        "person": "Andrew Thomas",
        "date": "2027-08-06",
        "start": "08:30",
        "end": "09:00",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "kind": "duty",
        "label": "AV check-in before Keynote",
        "eventId": null
    },
    {
        "id": "b2ec1ccaa",
        "person": "Andrew Thomas",
        "date": "2027-08-06",
        "start": "09:00",
        "end": "10:00",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "kind": "event",
        "label": "Keynote Speaker",
        "eventId": "ev28"
    },
    {
        "id": "b49c566cc",
        "person": "Andrew Thomas",
        "date": "2027-08-06",
        "start": "10:00",
        "end": "12:00",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "kind": "event",
        "label": "ICA Session 2",
        "eventId": "ev29"
    },
    {
        "id": "b26f90178",
        "person": "Andrew Thomas",
        "date": "2027-08-06",
        "start": "12:00",
        "end": "13:00",
        "rooms": [
            ""
        ],
        "kind": "duty",
        "label": "Staff lunch / floating check-ins",
        "eventId": null
    },
    {
        "id": "b8a0c6052",
        "person": "Andrew Thomas",
        "date": "2027-08-06",
        "start": "14:00",
        "end": "17:00",
        "rooms": [
            ""
        ],
        "kind": "floating",
        "label": "Floating — available for any issue",
        "eventId": null
    },
    {
        "id": "bfeebedce",
        "person": "Diane Larson",
        "date": "2027-08-05",
        "start": "12:30",
        "end": "13:00",
        "rooms": [
            "Majestic Ballroom (All)",
            "Jenkins Suite"
        ],
        "kind": "duty",
        "label": "Pre-ceremony room check",
        "eventId": null
    },
    {
        "id": "b0b484ccb",
        "person": "Diane Larson",
        "date": "2027-08-05",
        "start": "13:00",
        "end": "14:30",
        "rooms": [
            "Majestic Ballroom (All)",
            "Jenkins Suite"
        ],
        "kind": "event",
        "label": "Alumni Initiation Ceremony",
        "eventId": "ev15"
    },
    {
        "id": "bd52a1ad7",
        "person": "Diane Larson",
        "date": "2027-08-05",
        "start": "15:00",
        "end": "17:00",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "kind": "event",
        "label": "Pilgrim Degree",
        "eventId": "ev16"
    },
    {
        "id": "bb8b1de9c",
        "person": "Brendan O'Connor",
        "date": "2027-08-05",
        "start": "09:45",
        "end": "10:00",
        "rooms": [
            "Royal South Foyer + History Library"
        ],
        "kind": "duty",
        "label": "Registration desk setup",
        "eventId": null
    },
    {
        "id": "bf7cd5ebd",
        "person": "Brendan O'Connor",
        "date": "2027-08-05",
        "start": "10:00",
        "end": "16:00",
        "rooms": [
            "Royal South Foyer + History Library"
        ],
        "kind": "event",
        "label": "Registration desk coverage",
        "eventId": "ev10"
    },
    {
        "id": "b107c4d76",
        "person": "Brendan O'Connor",
        "date": "2027-08-05",
        "start": "16:00",
        "end": "16:30",
        "rooms": [
            ""
        ],
        "kind": "floating",
        "label": "Floating — wrap-up / help where needed",
        "eventId": null
    },
    {
        "id": "bb812fb07",
        "person": "Casey Dwyer",
        "date": "2027-08-06",
        "start": "08:30",
        "end": "09:00",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "kind": "duty",
        "label": "AV/tech double-check before Keynote",
        "eventId": null
    },
    {
        "id": "b047061ce",
        "person": "Casey Dwyer",
        "date": "2027-08-06",
        "start": "09:00",
        "end": "12:00",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "kind": "duty",
        "label": "On-call tech support — Keynote + ICA 2",
        "eventId": null
    },
    {
        "id": "b4ac71194",
        "person": "Casey Dwyer",
        "date": "2027-08-06",
        "start": "13:00",
        "end": "17:00",
        "rooms": [
            "Palmetto rooms (TBD)"
        ],
        "kind": "duty",
        "label": "Tech support — Educational Sessions",
        "eventId": null
    },
    {
        "id": "b09aca120",
        "person": "Chris Williams",
        "date": "2027-08-06",
        "start": "13:00",
        "end": "17:00",
        "rooms": [
            "Offsite"
        ],
        "kind": "event",
        "label": "Undergraduate Education — Explore (Off-site)",
        "eventId": "ev32"
    },
    {
        "id": "b45742a8f",
        "person": "Wyatt Young",
        "date": "2027-08-05",
        "start": "13:00",
        "end": "14:30",
        "rooms": [
            "Majestic Ballroom (All)",
            "Jenkins Suite"
        ],
        "kind": "event",
        "label": "Alumni Initiation Ceremony",
        "eventId": "ev15"
    },
    {
        "id": "b95321946",
        "person": "Wyatt Young",
        "date": "2027-08-05",
        "start": "15:00",
        "end": "17:00",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "kind": "event",
        "label": "Pilgrim Degree",
        "eventId": "ev16"
    },
    {
        "id": "b0ffd88e8",
        "person": "Wyatt Young",
        "date": "2027-08-07",
        "start": "08:00",
        "end": "09:15",
        "rooms": [
            "Majestic Ballroom (All)"
        ],
        "kind": "event",
        "label": "Bond Eternal Ceremony",
        "eventId": "ev45"
    },
    {
        "id": "bdb0b9a23",
        "person": "Joe Falter",
        "date": "2027-08-06",
        "start": "09:30",
        "end": "12:00",
        "rooms": [
            "Offsite"
        ],
        "kind": "event",
        "label": "Guest Event — Offsite Excursion",
        "eventId": "ev30"
    },
    {
        "id": "b492dd6a1",
        "person": "Joe Falter",
        "date": "2027-08-06",
        "start": "12:00",
        "end": "13:00",
        "rooms": [
            ""
        ],
        "kind": "floating",
        "label": "Floating — available after excursion return",
        "eventId": null
    }
];
const SEED_VENDORS = [{"id": "v1", "name": "Pixel Point LLC", "type": "Vendor", "category": "AV \u2014 Majestic Ballroom only", "contact": "Marcus Reyes", "phone": "(305) 555-0142", "note": "Outside AV restricted to Majestic Ballroom per hotel contract. All other rooms use in-house AV."}, {"id": "v2", "name": "Pinnacle Live", "type": "Vendor", "category": "AV \u2014 in-house, all other rooms", "contact": "Fiaz Hassan", "phone": "(305) 555-0177", "note": "Covers Palmetto rooms, Keys Boardroom, and all breakout/reception spaces."}, {"id": "v3", "name": "305 Transportation", "type": "Vendor", "category": "Ground transportation", "contact": "Ashley Salcedo", "phone": "(305) 555-0118", "note": "Bus staging for excursions and Foundation Reception shuttles."}, {"id": "v4", "name": "Ethos Event Collective", "type": "Vendor", "category": "DMC / excursions", "contact": "Jenni Ginepri", "phone": "(305) 555-0193", "note": "Guest excursions \u2014 Little Havana & Wynwood tracks."}, {"id": "v5", "name": "Miami Culinary Tours", "type": "Vendor", "category": "Guest excursion alternative", "contact": "\u2014", "phone": "\u2014", "note": "Alternative to Ethos for guest excursion programming."}, {"id": "v6", "name": "JW Marriott Turnberry \u2014 Lana Sokoloff", "type": "Hotel", "category": "Event Manager", "contact": "Lana Sokoloff", "phone": "(305) 555-0110", "note": "Primary contact for room holds, BEOs, F&B minimums."}, {"id": "v7", "name": "JW Marriott Turnberry \u2014 Nataly Puente", "type": "Hotel", "category": "Sales contact", "contact": "Nataly Puente", "phone": "(305) 555-0121", "note": "Contract terms, space negotiation."}];
const SEED_DOCS = [
  {
    "id": "d1",
    "name": "AV Needs 2027 Convention (v3)",
    "type": "xlsx",
    "category": "AV",
    "updated": "Jun 2026",
    "owner": "Andrew Thomas",
    "url": ""
  },
  {
    "id": "d2",
    "name": "Hotel BEO \u2014 Schedule of Events",
    "type": "pdf",
    "category": "Hotel",
    "updated": "May 2026",
    "owner": "Lana Sokoloff",
    "url": ""
  },
  {
    "id": "d3",
    "name": "Catering Menus (reference)",
    "type": "pdf",
    "category": "F&B",
    "updated": "Sep 2024",
    "owner": "Diane Larson",
    "url": ""
  },
  {
    "id": "d4",
    "name": "Site Visit Recap \u2014 May 2026",
    "type": "pdf",
    "category": "Venue",
    "updated": "May 2026",
    "owner": "Andrew Thomas",
    "url": ""
  },
  {
    "id": "d5",
    "name": "Convention Website Roadmap",
    "type": "xlsx",
    "category": "Technology",
    "updated": "Jun 2026",
    "owner": "Casey",
    "url": ""
  }
];
const SEED_FAQ = [{"id": "f1", "q": "A guest needs the hotel wifi password", "a": "Network: JWTurnberry-Guest. Password is posted at every registration desk and on the room key sleeve. Staff wifi is separate \u2014 ask any Staff badge holder."}, {"id": "f2", "q": "Someone's locked out of their room", "a": "Direct them to the Front Desk in the main lobby with photo ID. Staff cannot issue room keys."}, {"id": "f3", "q": "A session room's AV isn't working", "a": "Majestic Ballroom \u2192 contact Pixel Point. Every other room \u2192 contact Pinnacle Live (Fiaz Hassan). Numbers are in the Directory tab."}, {"id": "f4", "q": "Where's Lost & Found", "a": "Staff Room (every day). Hand off any found item to whoever's at the Staff Room desk."}, {"id": "f5", "q": "A vendor or delivery shows up unannounced", "a": "Have them check in at the Staff Room \u2014 don't direct them straight to a ballroom. Confirm against the vendor directory first."}, {"id": "f6", "q": "Someone needs medical attention", "a": "For anything serious, call hotel security/front desk immediately (dial 0 from any house phone) and notify Diane Larson or Andrew Thomas. The Staff Room has a basic first aid kit."}];
const SEED_MAP = { imageUrl:"", note:"JW Marriott Turnberry — Conference Center, Floors 1 & 2. Majestic Ballroom 1-8 are Floor 1, off the Majestic corridor. Palmetto 1-8 and Keys Boardroom are Floor 2." };

/* ----------------------------- budget seed data (from Budget Hub artifact) ----------------------------- */
const SEED_EXPENSES = [{"category":"Staff & Volunteer Operations","item":"Staff Transportation","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":17.78,"estimated":8000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e1","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Staff Lodging","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":66.67,"estimated":30000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e2","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Staff Per Diem","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":15.56,"estimated":7000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e3","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Staff Appreciation Gift","attendeeType":"All","entity":"Fraternity","description":"???","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e4","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Volunteer Room Blocks","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":8.89,"estimated":4000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e5","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Staff & Volunteer Clothing (Polos, Name Badges)","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":4.44,"estimated":2000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e6","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Tipping (hotel staff, drivers)","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e7","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Volunteer Training Materials","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":0.22,"estimated":100,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e8","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Staff Transportation (Ground)","attendeeType":"All","entity":"Fraternity","description":"Ubers to and from airport","quantity":450,"unitCost":2.22,"estimated":1000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e9","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Valet at Hotel","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":2.22,"estimated":1000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e10","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Preperation Costs","attendeeType":"All","entity":"Fraternity","description":"Covers site visit travel and expenses","quantity":450,"unitCost":4.44,"estimated":2000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e11","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Staff Compensation","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":13.33,"estimated":6000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e12","grantTier":"Program %"},{"category":"Staff & Volunteer Operations","item":"Truck Driving/Logistics","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":4.44,"estimated":2000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e13","grantTier":"Program %"},{"category":"Convention Technology & Digital Infrastructure","item":"Website and Attendee Hub","attendeeType":"All","entity":"Fraternity","description":"Event App or Microsite Development","quantity":450,"unitCost":75.56,"estimated":34000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e14","grantTier":"Program %"},{"category":"Convention Technology & Digital Infrastructure","item":"Badge Printing Technology and Registration","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":20,"estimated":9000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e15","grantTier":"Program %"},{"category":"Convention Technology & Digital Infrastructure","item":"Onsite Wi-Fi/Tech Rentals","attendeeType":"All","entity":"Fraternity","description":"Encore Fees and Wifi","quantity":450,"unitCost":33.33,"estimated":15000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e16","grantTier":"Program %"},{"category":"Convention Technology & Digital Infrastructure","item":"AV for Main Programming","attendeeType":"All","entity":"Fraternity","description":"Pixel Point","quantity":450,"unitCost":122.22,"estimated":55000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e17","grantTier":"Program %"},{"category":"Attendee Experience & Gift Materials","item":"Convention Gift Bag Items (Socks, Notebook, Pen, Pin, Stickers)","attendeeType":"All","entity":"Fraternity","description":"No Tshirt","quantity":450,"unitCost":35,"estimated":18900,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e18","grantTier":"Program %"},{"category":"Attendee Experience & Gift Materials","item":"Product Orders (Fez, Badge, etc)","attendeeType":"Individual","entity":"Fraternity","description":"","quantity":100,"unitCost":50,"estimated":5000,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e19","grantTier":"Non-grantable"},{"category":"Attendee Experience & Gift Materials","item":"Lanyards, Nametags, Ribbons","attendeeType":"All","entity":"Fraternity","description":"2300 for 550","quantity":450,"unitCost":7,"estimated":3780,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e20","grantTier":"Program %"},{"category":"Attendee Experience & Gift Materials","item":"DSP Chapter Flags","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":2.22,"estimated":1000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e21","grantTier":"Program %"},{"category":"Attendee Experience & Gift Materials","item":"Main Area Decor","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":22.22,"estimated":10000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e22","grantTier":"Program %"},{"category":"Attendee Experience & Gift Materials","item":"Guest Gift Bags","attendeeType":"Guests","entity":"Fraternity","description":"","quantity":70,"unitCost":50,"estimated":3500,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e23","grantTier":"Non-grantable"},{"category":"Event Production & General Program Needs","item":"Pre Con Golf Tournament","attendeeType":"Individual","entity":"Fraternity","description":"","quantity":25,"unitCost":150,"estimated":3750,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e24","grantTier":"Non-grantable"},{"category":"Event Production & General Program Needs","item":"Pilgrim’s Degree Supplies","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e25","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"Brotherhood Circles","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e26","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"Welcome Night Decor","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e27","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"Singing Pilgrims Support (accompanist, supplies)","attendeeType":"All","entity":"Fraternity","description":"Sam Wayne Attendence","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e28","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"Guest Experience Activities (Day 1/Day 2 Events)","attendeeType":"Guests","entity":"Fraternity","description":"","quantity":70,"unitCost":100,"estimated":7000,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e29","grantTier":"Non-grantable"},{"category":"Event Production & General Program Needs","item":"Professional MC, Thu–Sat (Fraternity 50%)","attendeeType":"All","entity":"Fraternity","description":"One voice Thu–Sat: fee, 3 nights, airfare ($3,900), split 50/50 with the Foundation. No keynote this year.","quantity":1,"unitCost":1950,"estimated":1950,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":false,"id":"e30","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"Educational Sessions","attendeeType":"Students","entity":"Fraternity","description":"Off-site Explore (Fri) + Apply (Sat) partner fees and 305 Transportation coaches.","quantity":130,"unitCost":192.31,"estimated":25000,"actual":0,"grantable":true,"grantPct":100,"approval":"Draft","approver":"","scales":false,"id":"e31","grantTier":"Direct-Ed"},{"category":"Event Production & General Program Needs","item":"Pillar Street — Silent auction vendor (Qtego)","attendeeType":"Foundation","entity":"Foundation","description":"Qtego fee ~$4,620 + ~$1,500 staff travel; items donated only. Lever: Givebutter instead saves the full $6,120.","quantity":1,"unitCost":6120,"estimated":6120,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e33","grantTier":"Non-grantable"},{"category":"Event Production & General Program Needs","item":"Saturday Alumni Experiences — fixed costs (wine + cigar)","attendeeType":"Foundation","entity":"Foundation","description":"Wine: Justin honorarium $1,500, screen + mic $800 (only if he presents), tablescape $500. Cigar: Miami Tobacco Traders quote $973.70 + ~$150 ashtrays. Per-guest costs sit on the Income add-ons.","quantity":1,"unitCost":3924,"estimated":3924,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e34","grantTier":"Non-grantable"},{"category":"Event Production & General Program Needs","item":"Closing Dance Party (tentative) — DJ & lighting","attendeeType":"All","entity":"Fraternity","description":"Sat 9–11 PM, Majestic Foyer. Tentative.","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e35","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"Banquet Decor","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":6.67,"estimated":3000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e36","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"History Library — archive display (in the Housing Experience room)","attendeeType":"All","entity":"Fraternity","description":"Museum/archive pieces for the combined Housing Experience + History Library room (Palmetto 11).","quantity":450,"unitCost":2.22,"estimated":1000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e37","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"Michelle's Closet — Men's Wearhouse kits (fund cost)","attendeeType":"Students","entity":"Foundation","description":"135 kits @ $464.49 = $62,706, less $100 buy-ins paid at checkout. Base case 50 need-based (range $52.7K–$56.2K). Paid from the Foundation's Michelle's Closet fund; Courtney to confirm balance + billing.","quantity":1,"unitCost":54206,"estimated":54206,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e38","grantTier":"Non-grantable"},{"category":"Food & Beverage (F&B)","item":"Board Meeting Meals","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":55.56,"estimated":25000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e39","grantTier":"Program %"},{"category":"Food & Beverage (F&B)","item":"Welcome Night Reception","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":75,"estimated":40500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e40","grantTier":"Program %"},{"category":"Food & Beverage (F&B)","item":"Coffee & Snack Stations","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":12,"estimated":12000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e41","grantTier":"Program %"},{"category":"Food & Beverage (F&B)","item":"Guest Reception","attendeeType":"Guests","entity":"Fraternity","description":"","quantity":70,"unitCost":28.57,"estimated":2000,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e42","grantTier":"Non-grantable"},{"category":"Food & Beverage (F&B)","item":"Alcove Society Reception & Lunch (Palmetto 7)","attendeeType":"Foundation","entity":"Foundation","description":"Friday 12:30–2:00, reception into seated lunch. $5,000 per Foundation budget v6; 2025's top-donor event ran $10,000, so watch this once it's a full lunch.","quantity":1,"unitCost":5000,"estimated":5000,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e43","grantTier":"Non-grantable"},{"category":"Food & Beverage (F&B)","item":"Pillar Street Catering (Majestic Foyer food stations)","attendeeType":"Foundation","entity":"Foundation","description":"In-house food stations, Majestic Foyer (not off-site). $95/person per Foundation budget v6; Diane + Lana to confirm menu. Counts toward the hotel F&B minimum.","quantity":459,"unitCost":95,"estimated":43605,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e45","grantTier":"Non-grantable"},{"category":"Food & Beverage (F&B)","item":"Final Night Banquet","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":190,"estimated":86400,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e47","grantTier":"Program %"},{"category":"Ceremony, Awards & Recognition","item":"Pilgrim Certificates","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":0.44,"estimated":200,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e48","grantTier":"Program %"},{"category":"Ceremony, Awards & Recognition","item":"Carnations for Bond Eternal","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e49","grantTier":"Program %"},{"category":"Ceremony, Awards & Recognition","item":"Color Guard Honorarium & Parking","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":0.44,"estimated":200,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e50","grantTier":"Program %"},{"category":"Marketing, Media & Promotions","item":"Photographer & Videographer","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":8.89,"estimated":4000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e51","grantTier":"Program %"},{"category":"Marketing, Media & Promotions","item":"Headshots","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":11.11,"estimated":5000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e52","grantTier":"Program %"},{"category":"Governance & Board Meetings","item":"Board Meeting AV","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e53","grantTier":"Program %"},{"category":"Governance & Board Meetings","item":"Foundation Board Room Costs","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e54","grantTier":"Program %"},{"category":"Governance & Board Meetings","item":"Board Requests","attendeeType":"All","entity":"Fraternity","description":"Tom Archer's water","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e55","grantTier":"Program %"},{"category":"Governance & Board Meetings","item":"Housing Corp Meeting Expenses","attendeeType":"All","entity":"Housing","description":"","quantity":450,"unitCost":1.11,"estimated":500,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":true,"id":"e56","grantTier":"Non-grantable"},{"category":"Governance & Board Meetings","item":"Board Meeting Products (Swag)","attendeeType":"All","entity":"Fraternity","description":"","quantity":40,"unitCost":50,"estimated":2000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":false,"id":"e57","grantTier":"Program %"},{"category":"Foundation Stewardship & Advancement","item":"No. 1 Pillar Street — lounge furniture & décor","attendeeType":"Foundation","entity":"Foundation","description":"Hotel lounge furniture + rugs and plants, Majestic Foyer, Wed–Sat.","quantity":1,"unitCost":1500,"estimated":1500,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e58","grantTier":"Non-grantable"},{"category":"Foundation Stewardship & Advancement","item":"Campaign Celebration","attendeeType":"All","entity":"Foundation","description":"","quantity":0,"unitCost":0,"estimated":0,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e59","grantTier":"Non-grantable"},{"category":"Foundation Stewardship & Advancement","item":"No. 1 Pillar Street — Next Era wall, signage, coffee & water","attendeeType":"Foundation","entity":"Foundation","description":"One printed Next Era wall ($1,000); campaign progress on a screen; morning coffee + water ($1,500).","quantity":1,"unitCost":2500,"estimated":2500,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e60","grantTier":"Non-grantable"},{"category":"Foundation Stewardship & Advancement","item":"Room Drops for Donors","attendeeType":"Foundation","entity":"Foundation","description":"???","quantity":0,"unitCost":0,"estimated":1000,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e61","grantTier":"Non-grantable"},{"category":"Foundation Stewardship & Advancement","item":"Paddles + donor ribbons","attendeeType":"Foundation","entity":"Foundation","description":"","quantity":1,"unitCost":500,"estimated":500,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e62","grantTier":"Non-grantable"},{"category":"Shipping, Supplies & Miscellaneous Logistics","item":"General Shipping & Storage","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":8.89,"estimated":4000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e63","grantTier":"Program %"},{"category":"Shipping, Supplies & Miscellaneous Logistics","item":"AV Equipment Rentals (if not attached to sessions)","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":4.44,"estimated":2000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e64","grantTier":"Program %"},{"category":"Shipping, Supplies & Miscellaneous Logistics","item":"Miscellaneous","attendeeType":"All","entity":"Fraternity","description":"","quantity":450,"unitCost":22.22,"estimated":10000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":true,"id":"e65","grantTier":"Program %"},{"category":"Undergraduate Delegate Hotel & Meals","item":"Hotel","attendeeType":"Students","entity":"Fraternity","description":"","quantity":130,"unitCost":200,"estimated":26000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":false,"id":"e66","grantTier":"Program %"},{"category":"Undergraduate Delegate Hotel & Meals","item":"Meals","attendeeType":"Students","entity":"Fraternity","description":"","quantity":130,"unitCost":100,"estimated":13000,"actual":0,"grantable":true,"grantPct":50,"approval":"Draft","approver":"","scales":false,"id":"e67","grantTier":"Program %"},{"category":"Event Production & General Program Needs","item":"Pillar Street — storefronts, passports & activities","attendeeType":"Foundation","entity":"Foundation","description":"4 pillar storefronts @ $750 ($3,000), passport cards + prizes ($1,000), storefront activities ($1,500). Per Foundation budget v6.","quantity":1,"unitCost":5500,"estimated":5500,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e100","grantTier":"Non-grantable"},{"category":"Convention Technology & Digital Infrastructure","item":"AV — Foundation (Pinnacle foyer package, Friday half + evening operator)","attendeeType":"Foundation","entity":"Foundation","description":"From the Pinnacle Live quote; Courtney + tax counsel to confirm the allocation.","quantity":1,"unitCost":6381,"estimated":6381,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e101","grantTier":"Non-grantable"},{"category":"Foundation Stewardship & Advancement","item":"Professional MC, Thu–Sat (Foundation 50%)","attendeeType":"Foundation","entity":"Foundation","description":"Foundation half of the $3,900 MC.","quantity":1,"unitCost":1950,"estimated":1950,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e102","grantTier":"Non-grantable"},{"category":"Event Production & General Program Needs","item":"Michelle's Closet — tailoring (Thursday)","attendeeType":"Students","entity":"Foundation","description":"~4 tailors × 8 hrs @ $100/hr, Thursday 10–6 only.","quantity":1,"unitCost":3200,"estimated":3200,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e103","grantTier":"Non-grantable"},{"category":"Foundation Stewardship & Advancement","item":"Foundation staff expense","attendeeType":"Foundation","entity":"Foundation","description":"","quantity":1,"unitCost":3000,"estimated":3000,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e104","grantTier":"Non-grantable"},{"category":"Foundation Stewardship & Advancement","item":"Donor thank-yous — framed portraits (top 20)","attendeeType":"Foundation","entity":"Foundation","description":"","quantity":20,"unitCost":60,"estimated":1200,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e105","grantTier":"Non-grantable"},{"category":"Foundation Stewardship & Advancement","item":"Foundation budget v6 — other lines (signage, donor gifts, fees, contingency)","attendeeType":"Foundation","entity":"Foundation","description":"Brings Foundation spend (excluding Michelle's Closet, including Saturday per-guest costs) to the v6 base total of $99,671. Replace with itemized lines from Foundation_Convention_Budget_2027_v6.xlsx.","quantity":1,"unitCost":11109,"estimated":11109,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e106","grantTier":"Non-grantable"},{"category":"Event Production & General Program Needs","item":"Housing Experience + History Library — room build (Palmetto 11)","attendeeType":"All","entity":"Housing","description":"Convention's $5K line for the combined room; NHC reimburses it from FY28, so it nets to $0. Full build target $10–12K is sponsor/in-kind funded (Liz, Mark Kittenbrink, CSL; Lauren). Lookbook furniture returns to HQ after convention.","quantity":1,"unitCost":5000,"estimated":5000,"actual":0,"grantable":false,"grantPct":0,"approval":"Draft","approver":"","scales":false,"id":"e107","grantTier":"Non-grantable"},{"category":"Event Production & General Program Needs","item":"UG Ed — Friday Explore program (Museum of Discovery & Science)","attendeeType":"Students","entity":"Fraternity","description":"Amount TBD. When the quote lands, enter it here and take the same amount out of “Educational Sessions” so it isn't counted twice.","quantity":1,"unitCost":0,"estimated":0,"actual":0,"grantTier":"Direct-Ed","grantable":true,"grantPct":100,"staffTime":false,"timeTracked":false,"approval":"Draft","approver":"","scales":false,"id":"e200"},{"category":"Event Production & General Program Needs","item":"UG Ed — Saturday service project supplies (HandsOn South Florida)","attendeeType":"Students","entity":"Fraternity","description":"Amount TBD. When the quote lands, enter it here and take the same amount out of “Educational Sessions” so it isn't counted twice.","quantity":1,"unitCost":0,"estimated":0,"actual":0,"grantTier":"Direct-Ed","grantable":true,"grantPct":100,"staffTime":false,"timeTracked":false,"approval":"Draft","approver":"","scales":false,"id":"e201"},{"category":"Event Production & General Program Needs","item":"UG Ed — Education facilitators + roundtable presenters","attendeeType":"Students","entity":"Fraternity","description":"Amount TBD. When the quote lands, enter it here and take the same amount out of “Educational Sessions” so it isn't counted twice.","quantity":1,"unitCost":0,"estimated":0,"actual":0,"grantTier":"Direct-Ed","grantable":true,"grantPct":100,"staffTime":false,"timeTracked":false,"approval":"Draft","approver":"","scales":false,"id":"e202"},{"category":"Event Production & General Program Needs","item":"UG Ed — Undergrad buses (305 Transportation)","attendeeType":"Students","entity":"Fraternity","description":"Amount TBD. When the quote lands, enter it here and take the same amount out of “Educational Sessions” so it isn't counted twice.","quantity":1,"unitCost":0,"estimated":0,"actual":0,"grantTier":"Direct-Ed","grantable":true,"grantPct":100,"staffTime":false,"timeTracked":false,"approval":"Draft","approver":"","scales":false,"id":"e203"},{"category":"Event Production & General Program Needs","item":"UG Ed — Palmetto breakout room rental (education sessions)","attendeeType":"Students","entity":"Fraternity","description":"Amount TBD. When the quote lands, enter it here and take the same amount out of “Educational Sessions” so it isn't counted twice.","quantity":1,"unitCost":0,"estimated":0,"actual":0,"grantTier":"Direct-Ed","grantable":true,"grantPct":100,"staffTime":false,"timeTracked":false,"approval":"Draft","approver":"","scales":false,"id":"e204"},{"category":"Convention Technology & Digital Infrastructure","item":"UG Ed — Pinnacle Live AV, education breakouts","attendeeType":"Students","entity":"Fraternity","description":"Amount TBD. When Pinnacle splits out the education-breakout AV, enter it here and take the same amount out of “AV - Fraternity”.","quantity":1,"unitCost":0,"estimated":0,"actual":0,"grantTier":"Direct-Ed","grantable":true,"grantPct":100,"staffTime":false,"timeTracked":false,"approval":"Draft","approver":"","scales":false,"id":"e205"},{"category":"Staff & Volunteer Operations","item":"Staff Ed Time","attendeeType":"Students","entity":"Fraternity","description":"Requires daily time records. Leave at $0 until the records process exists, then tick “time-tracked”.","quantity":1,"unitCost":0,"estimated":0,"actual":0,"grantTier":"Direct-Ed","grantable":true,"grantPct":100,"staffTime":true,"timeTracked":false,"approval":"Draft","approver":"","scales":false,"id":"e206"},{"category":"Marketing, Media & Promotions","item":"Direct Mail – Alumni Registration Drive","attendeeType":"Alumni","entity":"Fraternity","description":"2 drops (~700 pcs each): Jan 19 launch + spring reminder. Pledgemine @ $1.04/unit, billed to Fraternity (not Foundation contract). Track w/ unique QR/promo code.","quantity":1,"unitCost":3000,"estimated":3000,"actual":0,"grantTier":"Non-grantable","grantable":false,"grantPct":0,"staffTime":false,"timeTracked":false,"approval":"Draft","approver":"","scales":false,"id":"e207"}];
const SEED_INCOME = {"registration":[{"group":"Undergraduate","tier":"Preregistrants (grantable)","qty":130,"price":0,"actualQty":0,"actualTotal":0,"window":"Grant-covered","id":"r1"},{"group":"Undergraduate","tier":"Early Bird","qty":0,"price":650,"actualQty":0,"actualTotal":0,"window":"Jan 25 – Apr 1","id":"r2"},{"group":"Undergraduate","tier":"Registration","qty":0,"price":750,"actualQty":0,"actualTotal":0,"window":"Apr 1 – Jun 15","id":"r3"},{"group":"Undergraduate","tier":"After June 15","qty":0,"price":950,"actualQty":0,"actualTotal":0,"window":"After Jun 15","id":"r4"},{"group":"Undergraduate","tier":"Host Chapter Discount","qty":0,"price":600,"actualQty":0,"actualTotal":0,"window":"Iota Eps, Alpha Chi, Beta Zeta","id":"r5"},{"group":"Alumni","tier":"Early Bird","qty":125,"price":900,"actualQty":0,"actualTotal":0,"window":"Jan 25 – Apr 1","id":"r6"},{"group":"Alumni","tier":"Registration","qty":100,"price":900,"actualQty":0,"actualTotal":0,"window":"Apr 1 – Jun 15","id":"r7"},{"group":"Alumni","tier":"After June 15","qty":0,"price":1000,"actualQty":0,"actualTotal":0,"window":"After Jun 15","id":"r8"},{"group":"Alumni","tier":"Former Staff","qty":20,"price":600,"actualQty":0,"actualTotal":0,"window":"All times","id":"r9"},{"group":"Guests","tier":"Early Bird","qty":45,"price":900,"actualQty":0,"actualTotal":0,"window":"Jan 25 – Apr 1","id":"r10"},{"group":"Guests","tier":"Registration","qty":30,"price":900,"actualQty":0,"actualTotal":0,"window":"Apr 1 – Jun 15","id":"r11"},{"group":"Guests","tier":"After June 15","qty":0,"price":1000,"actualQty":0,"actualTotal":0,"window":"After Jun 15","id":"r12"}],"discounts":[{"label":"Discounted Attendance","qty":5,"price":400,"actualQty":0,"actualTotal":0,"id":"d1"},{"label":"Staff Discount Guest","qty":4,"price":0,"actualQty":0,"actualTotal":0,"id":"d2"}],"addons":[{"event":"Golf Tournament","attendees":25,"cost":150,"price":200,"actualAttendees":0,"actualRevenue":0,"id":"a1"},{"event":"Wine Tasting — Justin Baldwin (Sat, Palmetto 7)","attendees":34,"cost":170,"price":500,"actualAttendees":0,"actualRevenue":0,"id":"a2"},{"event":"Final Night Banquet (upgrade)","attendees":30,"cost":175,"price":300,"actualAttendees":0,"actualRevenue":0,"id":"a3"},{"event":"Guest Excursion – Little Havana","attendees":0,"cost":0,"price":0,"actualAttendees":0,"actualRevenue":0,"id":"a5"},{"event":"Guest Excursion – Wynwood Food & Art","attendees":0,"cost":0,"price":0,"actualAttendees":0,"actualRevenue":0,"id":"a6"},{"id":"a20","actualAttendees":0,"actualRevenue":0,"event":"Cigar Rolling — Miami Tobacco Traders (Sat, Magnolia Courtyard)","attendees":43,"cost":14,"price":250}],"items":[{"item":"Budget hold","qty":0,"cost":2500,"price":5000,"actualQty":0,"actualRevenue":0,"id":"i1"},{"item":"Fez","qty":40,"cost":75,"price":100,"actualQty":0,"actualRevenue":0,"id":"i2"},{"item":"Golf Polo","qty":0,"cost":0,"price":0,"actualQty":0,"actualRevenue":0,"id":"i3"},{"item":"Standard Jeweled Badge","qty":10,"cost":60,"price":100,"actualQty":0,"actualRevenue":0,"id":"i4"},{"item":"10K Gold Jeweled Badge","qty":2,"cost":400,"price":625,"actualQty":0,"actualRevenue":0,"id":"i5"},{"item":"Necktie","qty":50,"cost":14.5,"price":30,"actualQty":0,"actualRevenue":0,"id":"i6"},{"item":"Hawaiian Shirt","qty":0,"cost":0,"price":0,"actualQty":0,"actualRevenue":0,"id":"i7"}],"other":[{"label":"Fraternity Funding","budgeted":150000,"actual":0,"note":"HQ undergraduate delegate funding","id":"o1"},{"label":"FY26 Grant Support","budgeted":81995,"actual":0,"note":"$200K grant model slice","id":"o2"},{"label":"Foundation Reimbursement","budgeted":129327,"actual":0,"note":"Foundation-tagged costs minus Saturday wine/cigar surplus (ticket revenue is the Foundation's)","id":"o3"},{"label":"Foundation – CVI Sponsorship","budgeted":0,"actual":0,"note":"Discuss with CW","id":"o4"},{"id":"o5","label":"Housing Corp Reimbursement","actual":0,"budgeted":5500,"note":"All Housing-tagged costs, incl. the $5K Housing Experience line (NHC reimburses from FY28)"}]};
const SEED_TRACKER = [];
/* Finance: vendor rules, ticket mapping for the registration export, income snapshots, closed months. */
const SEED_FIN = { vendorRules:{}, ticketMap:{}, incomeHistory:[], closes:{}, imports:[] };
const DEFAULT_GRANT_NOTE = "Grantability per J. Christopher 11/17/26 — opinion pending review of final agendas, facilitator outlines, presenter bios, partner agreements. Fraternity must submit written grant request to Foundation; Foundation disburses after documented costs or under grant agreement w/ return-of-funds clause.";
const SEED_BUDGET_SETTINGS = { grantTarget:0.40, grantPool:200000, varianceThreshold:0.85, ugSharedRate:0.50, eduHours:8, fratHours:7.75, overviewNote:DEFAULT_GRANT_NOTE };
const SEED_SPONSORS = [
  { id:"s1", name:"Regional Bank Partner", tier:"Gold", amount:10000, stage:"Committed", contact:"", note:"Carry-over from prior cycle" },
  { id:"s2", name:"Insurance Group", tier:"Silver", amount:5000, stage:"Contacted", contact:"", note:"" },
  { id:"s3", name:"Alumni-owned Firm", tier:"Bronze", amount:2500, stage:"Prospect", contact:"", note:"" },
];

const KEYS = {
  sched:"dsp_hub_schedule_v3", people:"dsp_hub_people_v3", blocks:"dsp_hub_blocks_v3",
  vendors:"dsp_hub_vendors_v3", docs:"dsp_hub_docs_v3", faq:"dsp_hub_faq_v3", map:"dsp_hub_map_v3",
  exp:"dsp_hub_expenses_v3", inc:"dsp_hub_income_v3", tracker:"dsp_hub_tracker_v3",
  bset:"dsp_hub_budgetsettings_v3", spon:"dsp_hub_sponsors_v3", audit:"dsp_hub_audit_v3", meta:"dsp_hub_meta_v3", announce:"dsp_hub_announce_v3", cfunds:"dsp_hub_chapterfunds_v3",
  briefing:"dsp_hub_briefing_v3", ros:"dsp_hub_ros_v3", awards:"dsp_hub_awards_v3", vips:"dsp_hub_vips_v3", shipping:"dsp_hub_shipping_v3", attendees:"dsp_hub_attendees_v3", contracts:"dsp_hub_contracts_v3", beo:"dsp_hub_beo_v3", fin:"dsp_hub_finance_v3",
};

const usd = (n)=> (n<0?"-":"")+"$"+Math.abs(Math.round(n||0)).toLocaleString();
const pct = (n)=> (isFinite(n)?Math.round(n*100):0)+"%";
const uid = (p)=> p+Math.random().toString(36).slice(2,8);
const initials = (name)=> name.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const tstr = (ts)=> new Date(ts).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
function timeToMin(t){ if(!t) return 9999; const [h,m]=t.split(":").map(Number); return h*60+m; }
function fmtTime(t){ if(!t) return "—"; const [h,m]=t.split(":").map(Number); const ap=h>=12?"PM":"AM"; const h12=h%12===0?12:h%12; return `${h12}:${String(m).padStart(2,"0")} ${ap}`; }
function fmtRange(a,b){ if(!a) return "All day"; return `${fmtTime(a)}${b?" – "+fmtTime(b):""}`; }
function fmtDate(d){ if(!d) return ""; const dt=new Date(d+"T00:00:00"); return dt.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"}); }
function fmtDateShort(d){ if(!d) return ""; const dt=new Date(d+"T00:00:00"); return dt.toLocaleDateString(undefined,{weekday:"short"}); }
function ongoingRangeLabel(ev,allDates){
  const rng = ev.ongoingDates||[];
  if(rng.length===0 || (allDates && rng.length>=allDates.length)) return "Runs all convention";
  const sorted=[...rng].sort();
  return sorted.length===1 ? fmtDateShort(sorted[0]) : `${fmtDateShort(sorted[0])}–${fmtDateShort(sorted[sorted.length-1])}`;
}

/* ============================== budget helper functions (from Budget Hub) ============================== */
function computeHeadcount(income){
  const reg = income.registration||[];
  const s = (g)=> reg.filter(r=>r.group===g).reduce((a,r)=>a+(r.qty||0),0);
  const sa = (g)=> reg.filter(r=>r.group===g).reduce((a,r)=>a+(r.actualQty||0),0);
  const undergrad=s("Undergraduate"), alumni=s("Alumni"), guest=s("Guests");
  const disc=(income.discounts||[]).reduce((a,r)=>a+(r.qty||0),0);
  const actual=reg.reduce((a,r)=>a+(r.actualQty||0),0)+(income.discounts||[]).reduce((a,r)=>a+(r.actualQty||0),0);
  return { undergrad, alumni, guest, disc, total:undergrad+alumni+guest+disc, students:undergrad, actual,
           actualUndergrad:sa("Undergraduate"), actualAlumni:sa("Alumni"), actualGuest:sa("Guests") };
}
function headPop(type, s){
  const hc=s._hc||{}; const t=(type||"").toLowerCase();
  if(t.startsWith("student")) return hc.students||0;
  if(t==="guests") return hc.guest||0;
  if(t==="alumni") return hc.alumni||0;
  if(t==="all"||t==="staff"||t==="individual") return hc.total||0;
  return 0;
}
function rowEstimated(r){ if((r.quantity>0)&&(r.unitCost>0)) return r.quantity*r.unitCost; return r.estimated||0; }
function effQty(r,s){ if(!r.scales) return r.quantity; const p=headPop(r.attendeeType,s); return p>0?p:r.quantity; }
function effEstimated(r,s){ const base=rowEstimated(r); if(!r.scales) return base; const p=headPop(r.attendeeType,s); return (p>0 && r.unitCost>0)? r.unitCost*p : base; }
/* Grantability — J. Christopher method (call 11/19/26):
   1. Direct costs of a fully educational segment (Explore/Apply partner fees, buses, paid presenters) = 100%.
   2. Every other undergrad cost (the undergrad share of each line) × the educational % of programming proper.
      Educational % = educational hours ÷ (educational + fraternal hours), Fri 9 AM–Sat 5 PM, meals/breaks excluded.
      Costs of excluded time (receptions, meals) still count in the base; only the % is set by programming time.
   3. Foundation-paid lines (Pillar Street, Michelle's Closet) are funded by the Foundation directly — Non-grantable here.
   Staff-time lines count only when time-tracked. Legacy tier "UG-Shared" reads as "Program %". */
const GRANT_TIERS = ["Direct-Ed","Program %","Non-grantable"];
const TIER_COLOR = { "Direct-Ed":C.pos, "Program %":C.goldInk, "Non-grantable":C.muted };
function grantTier(r){ const t=r.grantTier==="UG-Shared"?"Program %":r.grantTier; if(GRANT_TIERS.includes(t)) return t; if(!r.grantable) return "Non-grantable"; return (r.grantPct||0)>=100?"Direct-Ed":"Program %"; }
function eduHrs(s){ const e=Number(s&&s.eduHours), f=Number(s&&s.fratHours); return (e>0&&f>=0)?{e,f}:null; }
function ugRate(s){ const h=eduHrs(s); if(h) return h.e/(h.e+h.f); const v=s&&s.ugSharedRate; return (typeof v==="number"&&v>=0&&v<=1)?v:0.5; }
function grantCounts(r){ return grantTier(r)!=="Non-grantable" && (!r.staffTime || !!r.timeTracked); }
function grantRate(r,s){ if(!grantCounts(r)) return 0; return grantTier(r)==="Direct-Ed"?1:ugRate(s); }
function grantBase(r,s){ return studentShare(r,s); }
function grantDollars(r,s){ return grantBase(r,s)*grantRate(r,s); }
function eligibleDollars(r,s){ return grantCounts(r)?grantBase(r,s):0; }
function grantFrac(r,s){ const e=effEstimated(r,s); return e>0?grantDollars(r,s)/e:grantRate(r,s); }
function tierPatch(tier){ return { grantTier:tier, grantable:tier!=="Non-grantable", grantPct:tier==="Direct-Ed"?100:(tier==="Program %"?50:0) }; }
function studentShare(r,s){
  const est=effEstimated(r,s); const at=(r.attendeeType||"").toLowerCase();
  if(at.startsWith("student")) return est;
  if(at==="all") return s.totalAttendees>0 ? est*((s.studentCount||0)/s.totalAttendees) : 0;
  return 0;
}

/* ============================== income rollup (shared by Overview) ============================== */
function computeIncome(income, sponsors){
  const reg=income.registration||[], add=income.addons||[], items=income.items||[], other=income.other||[], spon=sponsors||[];
  const regTotal=reg.reduce((a,r)=>a+(r.qty||0)*(r.price||0),0);
  const addonRev=add.reduce((a,r)=>a+(r.attendees||0)*(r.price||0),0);
  const itemRev=items.reduce((a,r)=>a+(r.qty||0)*(r.price||0),0);
  const otherBud=other.reduce((a,r)=>a+(r.budgeted||0),0);
  const sponCommitted=spon.filter(s=>["Committed","Invoiced","Paid"].includes(s.stage)).reduce((a,s)=>a+(s.amount||0),0);
  const sponPaid=spon.filter(s=>s.stage==="Paid").reduce((a,s)=>a+(s.amount||0),0);
  const actualIncome = reg.reduce((a,r)=>a+(r.actualTotal||0),0) + add.reduce((a,r)=>a+(r.actualRevenue||0),0)
    + items.reduce((a,r)=>a+(r.actualRevenue||0),0) + other.reduce((a,r)=>a+(r.actual||0),0) + sponPaid;
  const grand=regTotal+addonRev+itemRev+otherBud+sponCommitted;
  return { regTotal, addonRev, itemRev, otherBud, sponCommitted, sponPaid, actualIncome, grand };
}

/* ============================== category color (stable hash → palette) ============================== */
function catColor(cat){ const s=String(cat||""); let h=0; for(let i=0;i<s.length;i++){ h=(h*31+s.charCodeAt(i))>>>0; } return CAT_COLORS[h%CAT_COLORS.length]; }

/* ============================== CSV helpers (Staff Plan mass-upload) ============================== */
const BLOCK_TEMPLATE_HEADER=["person","date","start","end","room","kind","label"];
function csvCell(x){ const s=String(x??""); return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s; }
function buildBlockTemplateCSV(people){
  const name=people[0]?.name||"Jane Doe";
  const rows=[
    [name,"2027-08-05","08:00","09:00","Majestic Ballroom (All)","duty","Registration desk setup"],
    [name,"2027-08-05","09:00","10:30","Majestic Ballroom (All)","event","Opening ICA Session"],
    [name,"2027-08-05","12:00","13:00","","floating","Floating — available for anything"],
  ];
  return [BLOCK_TEMPLATE_HEADER.join(","),...rows.map(r=>r.map(csvCell).join(","))].join("\r\n");
}
function parseCSV(text){
  const rows=[]; let row=[], cur="", inQ=false;
  for(let i=0;i<text.length;i++){ const ch=text[i];
    if(inQ){ if(ch==='"'){ if(text[i+1]==='"'){cur+='"';i++;} else inQ=false; } else cur+=ch; }
    else { if(ch==='"') inQ=true; else if(ch===","){ row.push(cur); cur=""; }
      else if(ch==="\n"){ row.push(cur); rows.push(row); row=[]; cur=""; }
      else if(ch==="\r"){} else cur+=ch; }
  }
  if(cur!==""||row.length){ row.push(cur); rows.push(row); }
  return rows;
}
function normDate(s){ s=String(s||"").trim(); if(!s) return "";
  let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); if(m) return `${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;
  m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/); if(m){ let y=m[3]; if(y.length===2) y="20"+y; return `${y}-${m[1].padStart(2,"0")}-${m[2].padStart(2,"0")}`; }
  return s; }
function normTime(s){ s=String(s||"").trim(); if(!s) return "";
  let m=s.match(/^(\d{1,2}):(\d{2})\s*([ap]m)?$/i);
  if(m){ let h=+m[1]; const mm=m[2]; if(m[3]){ h=h%12; if(/p/i.test(m[3])) h+=12; } return String(h).padStart(2,"0")+":"+mm; }
  m=s.match(/^(\d{1,2})\s*([ap]m)$/i); if(m){ let h=+m[1]%12; if(/p/i.test(m[2])) h+=12; return String(h).padStart(2,"0")+":00"; }
  return s; }
function normKind(s){ s=String(s||"").trim().toLowerCase(); return ["event","duty","floating"].includes(s)?s:"duty"; }
function parseBlocksFromCSV(text){
  const rows=parseCSV(text).filter(r=>r.some(c=>String(c).trim()!==""));
  if(rows.length===0) return {blocks:[],skipped:0,error:"That file looks empty."};
  const header=rows[0].map(h=>h.trim().toLowerCase());
  const idx=k=>header.indexOf(k);
  const iP=idx("person"),iD=idx("date"),iS=idx("start"),iE=idx("end"),iR=idx("room"),iK=idx("kind"),iL=idx("label");
  if(iP<0||iD<0) return {blocks:[],skipped:0,error:"The CSV needs at least 'person' and 'date' column headers. Start from the template."};
  const blocks=[]; let skipped=0;
  for(let i=1;i<rows.length;i++){ const r=rows[i];
    const person=(r[iP]||"").trim(); const date=normDate(r[iD]||"");
    if(!person||!date){ skipped++; continue; }
    const rooms=(iR>=0?(r[iR]||""):"").split(/[;|]/).map(x=>x.trim()).filter(Boolean);
    blocks.push({ id:uid("b"), person, date, start:iS>=0?normTime(r[iS]):"", end:iE>=0?normTime(r[iE]):"",
      rooms, kind:normKind(iK>=0?r[iK]:""), label:iL>=0?(r[iL]||"").trim():"", eventId:null });
  }
  return {blocks,skipped,error:null};
}

/* ============================== .ics calendar export (Staff Plan) ============================== */
function addMin(t,mins){ const m=timeToMin(t)+mins; const h=Math.floor(m/60)%24; const mm=m%60; return String(h).padStart(2,"0")+":"+String(mm).padStart(2,"0"); }
function icsEscape(s){ return String(s||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n"); }
function icsDateTime(date,time){ return date.replace(/-/g,"")+"T"+(time||"00:00").replace(":","")+"00"; }
function blockToVEVENT(b){
  const uidStr=(b.id||uid("b"))+"@conventionhub.deltasig";
  const stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+Z$/,"Z");
  const summary=(b.label||"Convention block")+(b.person?` — ${b.person}`:"");
  const loc=(b.rooms||[]).join(", ");
  const kindLabel={event:"Event",duty:"Duty",floating:"Floating / Available"}[b.kind]||b.kind||"";
  const desc=`${kindLabel}${b.person?` · ${b.person}`:""} · Delta Sigma Phi 66th National Convention · Miami 2027`;
  const lines=["BEGIN:VEVENT",`UID:${uidStr}`,`DTSTAMP:${stamp}`];
  if(b.start){ const end=b.end||addMin(b.start,60);
    lines.push(`DTSTART:${icsDateTime(b.date,b.start)}`,`DTEND:${icsDateTime(b.date,end)}`); }
  else { lines.push(`DTSTART;VALUE=DATE:${b.date.replace(/-/g,"")}`); }
  lines.push(`SUMMARY:${icsEscape(summary)}`);
  if(loc) lines.push(`LOCATION:${icsEscape(loc)}`);
  lines.push(`DESCRIPTION:${icsEscape(desc)}`,"END:VEVENT");
  return lines.join("\r\n");
}
function downloadFile(content, filename, mime){
  const blob=new Blob([content],{type:mime}); const u=URL.createObjectURL(blob);
  const a=document.createElement("a"); a.href=u; a.download=filename; a.click(); URL.revokeObjectURL(u);
}
function downloadICS(blocks, filename){
  const body=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Delta Sigma Phi//Convention Hub//EN","CALSCALE:GREGORIAN",
    ...blocks.map(blockToVEVENT),"END:VCALENDAR"].join("\r\n");
  downloadFile(body, filename, "text/calendar");
}
function safeName(s){ return String(s||"plan").replace(/[^a-z0-9]+/gi,"_").replace(/^_+|_+$/g,"").toLowerCase()||"plan"; }

/* ---- "Add to calendar" with a choice of provider ---- */
/* Apple Calendar (macOS/iOS) opens a downloaded .ics file directly.
   Outlook desktop imports the same .ics via File > Open & Export > Import/Export.
   Google Calendar doesn't support opening a local .ics via a link, so we
   download the file AND open Google's Import page so the person can pick it
   up from there in one extra click. */
function CalendarExportMenu({getBlocks, filenameBase, label="Add to calendar", compact=false}){
  const [open,setOpen]=useState(false);
  const doDownload=()=>{ const blocks=getBlocks(); if(!blocks || blocks.length===0) return; downloadICS(blocks, `${filenameBase}.ics`); };
  const choose=(provider)=>{
    doDownload();
    if(provider==="google") window.open("https://calendar.google.com/calendar/u/0/r/settings/export","_blank");
    if(provider==="microsoft") window.open("https://outlook.live.com/calendar/0/options/calendar/import","_blank");
    setOpen(false);
  };
  return <div className="relative inline-block">
    <button onClick={()=>setOpen(!open)} className={compact?"text-xs font-semibold flex items-center gap-1":"flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold"}
      style={compact?{color:C.nile}:{background:C.chip,color:C.deep}}>
      <CalendarDays size={compact?12:15}/>{label}<ChevronDown size={compact?11:13}/>
    </button>
    {open && <div className="absolute z-30 mt-1 rounded-md shadow-lg overflow-hidden" style={{background:"#fff",border:`1px solid ${C.line}`,minWidth:180,right:0}}>
      <button onClick={()=>choose("google")} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50">Google Calendar</button>
      <button onClick={()=>choose("apple")} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50">Apple Calendar</button>
      <button onClick={()=>choose("microsoft")} className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50">Outlook / Microsoft</button>
    </div>}
  </div>;
}

/* ============================== ROOT ==================================== */
const ROLE_RANK = { staff:0, editor:1, admin:2 };
const ROLE_LABEL = { staff:"Staff", editor:"Editor", admin:"Admin" };
/* Which saved keys each role loads. Budget keys are admin-only (enforced again by Supabase RLS). */
const STAFF_PARTS = ["sched","people","blocks","vendors","docs","faq","map","announce","briefing","ros","awards","vips","shipping","attendees"];
const EDITOR_PARTS = [...STAFF_PARTS,"audit"];
const ADMIN_PARTS = [...EDITOR_PARTS,"exp","inc","tracker","bset","spon","cfunds","contracts","beo","fin"];
const PART_LABEL = { fin:"Finance (imports, monthly close)", sched:"Schedule", people:"Directory (people)", blocks:"Staff Plan", vendors:"Directory (vendors)", docs:"Directory (documents)", faq:"FAQ", map:"Map", announce:"Announcements", exp:"Budget", inc:"Income", tracker:"Expense Tracker", bset:"Budget settings", spon:"Sponsors", audit:"Activity log", cfunds:"Chapter Funds", briefing:"Staff Briefing", ros:"Run of Show", awards:"Awards", vips:"VIPs & Speakers", shipping:"Shipping", attendees:"Attendees", contracts:"Vendors & Contracts", beo:"Event Orders" };
const SEED_ANNOUNCE = { items:[] };

function Hub({session, me}){
  const role = me.role || "staff";
  const canEditRole = ROLE_RANK[role] >= 1;
  const isAdminRole = role === "admin";
  const EDITOR = me.name || me.email;
  const [mode,setMode]=useState("view"); // view | edit — editors/admins start in view, like staff
  const edit = canEditRole && mode==="edit";
  const [tab,setTab]=useState("myday");
  const [mapFocus,setMapFocus]=useState(null);
  const [loaded,setLoaded]=useState(false);

  const [schedule,setSchedule]=useState(SEED_SCHEDULE);
  const [people,setPeople]=useState(SEED_PEOPLE);
  const [blocks,setBlocks]=useState(SEED_BLOCKS);
  const [vendors,setVendors]=useState(SEED_VENDORS);
  const [docs,setDocs]=useState(SEED_DOCS);
  const [faq,setFaq]=useState(SEED_FAQ);
  const [map,setMap]=useState(SEED_MAP);
  const [announce,setAnnounce]=useState(SEED_ANNOUNCE);

  const [expenses,setExpenses]=useState(SEED_EXPENSES);
  const [income,setIncome]=useState(SEED_INCOME);
  const [tracker,setTracker]=useState(SEED_TRACKER);
  const [budgetSettings,setBudgetSettings]=useState(SEED_BUDGET_SETTINGS);
  const [sponsors,setSponsors]=useState(SEED_SPONSORS);
  const [audit,setAudit]=useState([]);
  const [funds,setFundsState]=useState({rows:[]});
  const [briefing,setBriefing]=useState(SEED_BRIEFING);
  const [ros,setRos]=useState({events:{}});
  const [awards,setAwards]=useState({rows:[]});
  const [vips,setVips]=useState({rows:[]});
  const [shipping,setShipping]=useState({rows:[]});
  const [attendees,setAttendees]=useState({rows:[]});
  const [contracts,setContracts]=useState(SEED_CONTRACTS);
  const [beo,setBeo]=useState({rows:[],settings:{}});
  const [fin,setFin]=useState(SEED_FIN);
  const [opsSub,setOpsSub]=useState("ros");
  const [rosEvent,setRosEvent]=useState(null);
  const [openIssues,setOpenIssues]=useState(null);
  const [offlineAt,setOfflineAt]=useState(null);

  const [status,setStatus]=useState("idle");
  const [conflict,setConflict]=useState(null);
  const [loadError,setLoadError]=useState("");
  const saveTimers=useRef({});
  const inflight=useRef({});
  const pending=useRef({});   // part -> true while a local change is waiting to save
  const versions=useRef({});  // part -> version number last read/saved
  const auditRef=useRef([]); auditRef.current=audit;
  const logGate=useRef({});

  const parts = isAdminRole ? ADMIN_PARTS : canEditRole ? EDITOR_PARTS : STAFF_PARTS;
  const SETTERS = { sched:setSchedule, people:setPeople, blocks:setBlocks, vendors:setVendors, docs:setDocs, faq:setFaq, map:setMap, announce:setAnnounce,
    exp:setExpenses, inc:setIncome, tracker:setTracker, bset:(v)=>setBudgetSettings({...SEED_BUDGET_SETTINGS,...v}), spon:setSponsors, audit:setAudit, cfunds:setFundsState,
    briefing:setBriefing, ros:setRos, awards:setAwards, vips:setVips, shipping:setShipping, attendees:setAttendees, contracts:setContracts, beo:setBeo, fin:(v)=>setFin({...SEED_FIN,...(v||{})}) };
  const partOfKey = useMemo(()=>{ const m={}; Object.entries(KEYS).forEach(([p,k])=>{ m[k]=p; }); return m; },[]);

  const applyRows=useCallback((rows)=>{
    Object.entries(rows).forEach(([key,row])=>{ const part=partOfKey[key]; if(!part || !SETTERS[part]) return;
      if(pending.current[part]) return; // don't stomp on a change this person is still typing
      versions.current[part]=row.version||0; if(row.value!==null && row.value!==undefined) SETTERS[part](row.value); });
  },[partOfKey]);

  const reloadAll = useCallback(async()=>{
    const { rows, error } = await kload(parts.map(p=>KEYS[p]));
    if(error){ const c=cacheLoad(me.email);
      if(c){ applyRows(c.rows); setOfflineAt(c.at); setLoadError(""); }
      else setLoadError("Couldn't reach the Hub's database. Check your connection and tap the refresh button.");
      return; }
    setLoadError(""); setOfflineAt(null); applyRows(rows);
    /* keep an offline copy on this phone — never the admin-only (budget / money) data */
    const keep={}; Object.entries(rows).forEach(([k,r])=>{ if(STAFF_PARTS.includes(partOfKey[k])) keep[k]=r; }); cacheSave(me.email, keep);
  },[parts.join(","), applyRows]);

  useEffect(()=>{ (async()=>{ await reloadAll(); setLoaded(true); })(); },[]);
  /* Live updates while the Hub is open, plus a refresh whenever the phone/tab comes back into view. */
  useEffect(()=>{ const off=subscribeKV(row=>{ const part=partOfKey[row.key]; if(!part||!parts.includes(part)) return;
      if(pending.current[part]) return; if((row.version||0) <= (versions.current[part]??-1)) return; applyRows({[row.key]:row}); });
    const onVis=()=>{ if(document.visibilityState==="visible") reloadAll(); };
    window.addEventListener("online",reloadAll);
    document.addEventListener("visibilitychange",onVis); const t=setInterval(reloadAll, 5*60*1000);
    return ()=>{ off(); document.removeEventListener("visibilitychange",onVis); window.removeEventListener("online",reloadAll); clearInterval(t); };
  },[reloadAll]);

  /* Each data key gets its own debounce timer and its own save queue, and every save is
     version-checked: if someone else saved that key first, nothing is overwritten — the
     newer version is loaded and the person is told their change needs redoing. */
  const persist=useCallback((part,val)=>{ setStatus("saving"); const token=Date.now()+Math.random(); pending.current[part]=token;
    if(saveTimers.current[part])clearTimeout(saveTimers.current[part]);
    saveTimers.current[part]=setTimeout(()=>{
      inflight.current[part]=(inflight.current[part]||Promise.resolve()).then(async()=>{
        const res=await ksave(KEYS[part], val, versions.current[part], EDITOR);
        if(res.ok){ versions.current[part]=res.version; }
        else if(res.conflict && res.row){ versions.current[part]=res.row.version||0; if(SETTERS[part]) SETTERS[part](res.row.value);
          setConflict({part, by:res.row.updated_by||"someone else", at:res.row.updated_at}); }
        else { setConflict({part, error:true}); }
        if(pending.current[part]===token){ pending.current[part]=false; }
        if(!Object.values(pending.current).some(Boolean)){ setStatus("saved"); setTimeout(()=>setStatus("idle"),1200); }
      });
    },600);
  },[EDITOR]);

  const log=useCallback((summary)=>{ if(!canEditRole) return; const entry={id:uid("au"),ts:Date.now(),editor:EDITOR,summary};
    const next=[entry,...auditRef.current].slice(0,500); setAudit(next); persist("audit",next); },[persist,EDITOR,canEditRole]);
  /* For typing-style edits (directory cards, FAQ, map notes): one log line per area every 10 minutes. */
  const logOnce=useCallback((tag,summary)=>{ const now=Date.now(); if(now-(logGate.current[tag]||0)<10*60*1000) return; logGate.current[tag]=now; log(summary); },[log]);

  const upd = {
    schedule:(v,note)=>{ setSchedule(v); persist("sched",v); if(note)log(note); },
    people:(v,note)=>{ setPeople(v); persist("people",v); note?log(note):logOnce("people","Edited the Directory (people)"); },
    blocks:(v,note)=>{ setBlocks(v); persist("blocks",v); if(note)log(note); },
    vendors:(v)=>{ setVendors(v); persist("vendors",v); logOnce("vendors","Edited the Directory (vendors)"); },
    docs:(v)=>{ setDocs(v); persist("docs",v); logOnce("docs","Edited the Directory (documents)"); },
    faq:(v,note)=>{ setFaq(v); persist("faq",v); note?log(note):logOnce("faq","Edited the FAQ"); },
    map:(v,note)=>{ setMap(v); persist("map",v); note?log(note):logOnce("map","Edited the Map"); },
    announce:(v,note)=>{ setAnnounce(v); persist("announce",v); if(note)log(note); },
    expenses:(v,note)=>{ setExpenses(v); persist("exp",v); if(note)log(note); },
    income:(v,note)=>{ setIncome(v); persist("inc",v); if(note)log(note); },
    tracker:(v,note)=>{ setTracker(v); persist("tracker",v); if(note)log(note); },
    budgetSettings:(v,note)=>{ setBudgetSettings(v); persist("bset",v); if(note)log(note); },
    sponsors:(v,note)=>{ setSponsors(v); persist("spon",v); if(note)log(note); },
    funds:(v,note)=>{ setFundsState(v); persist("cfunds",v); note?log(note):logOnce("cfunds","Edited Chapter Funds"); },
    briefing:(v,note)=>{ setBriefing(v); persist("briefing",v); note?log(note):logOnce("briefing","Edited the Staff Briefing"); },
    ros:(v,note)=>{ setRos(v); persist("ros",v); note?log(note):logOnce("ros","Edited a run of show"); },
    awards:(v,note)=>{ setAwards(v); persist("awards",v); note?log(note):logOnce("awards","Edited Awards"); },
    vips:(v,note)=>{ setVips(v); persist("vips",v); note?log(note):logOnce("vips","Edited VIPs & Speakers"); },
    shipping:(v,note)=>{ setShipping(v); persist("shipping",v); note?log(note):logOnce("shipping","Edited Shipping"); },
    attendees:(v,note)=>{ setAttendees(v); persist("attendees",v); if(note)log(note); },
    contracts:(v,note)=>{ setContracts(v); persist("contracts",v); note?log(note):logOnce("contracts","Edited Vendors & Contracts"); },
    beo:(v,note)=>{ setBeo(v); persist("beo",v); note?log(note):logOnce("beo","Edited Event Orders"); },
    fin:(v,note)=>{ setFin(v); persist("fin",v); if(note)log(note); },
  };

  useEffect(()=>{ if(!(isAdminRole && edit) && (tab==="budget"||tab==="access")) setTab("myday"); },[edit, tab, isAdminRole]);

  if(!loaded) return <Splash/>;

  /* Tentative events stay hidden from anyone who isn't in edit mode. */
  const visibleSchedule = edit ? schedule : schedule.filter(e=>!e.tentative);
  const headcount = computeHeadcount(income);
  const budgetCtx = {...budgetSettings, totalAttendees:headcount.total, studentCount:headcount.students, _hc:headcount};
  const goMap = (room)=>{ setMapFocus(room||null); setTab("map"); window.scrollTo({top:0,behavior:"smooth"}); };

  const goRos = (eventId)=>{ setRosEvent(eventId); setOpsSub("ros"); setTab("ops"); window.scrollTo({top:0,behavior:"smooth"}); };
  const myName = matchPerson(people,me) || (()=>{ try{ return localStorage.getItem("hub_myname")||""; }catch(e){ return ""; } })();
  const TABS = [
    {id:"myday",label:"My Day",icon:User},
    {id:"schedule",label:"Schedule",icon:CalendarClock},
    {id:"map",label:"Map",icon:MapIcon},
    {id:"issues",label:openIssues?`Issues (${openIssues})`:"Issues",icon:AlertTriangle},
    {id:"directory",label:"Contacts",icon:Users},
    {id:"info",label:"Info",icon:Info},
    {id:"ops",label:"Ops",icon:FileText},
    ...(isAdminRole && edit ? [{id:"budget",label:"Budget",icon:Wallet},{id:"access",label:"Access",icon:ShieldCheck}] : []),
  ];
  const activeAnn = (announce.items||[]).filter(a=>!a.archived);

  return (
    <div style={{background:C.paper,color:C.ink,fontFamily:BODY,minHeight:"100vh"}}>
      <header style={{background:C.paper,borderBottom:`1px solid ${C.line}`}} className="px-4 sm:px-6 py-3">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <img src="/brand/convention-florida-2027.png" alt="Delta Sigma Phi Convention — Florida 2027" className="h-14 sm:h-[76px] w-auto flex-shrink-0"/>
            <div className="min-w-0">
              <div style={{color:C.goldInk,letterSpacing:".16em",fontFamily:HEAD}} className="text-[9px] sm:text-[10px] font-bold">66TH NATIONAL CONVENTION · NEXT ERA IN ACTION</div>
              <h1 style={{fontFamily:HEAD,fontWeight:800,color:C.teal,letterSpacing:"-.01em"}} className="text-xl sm:text-2xl leading-tight">Convention Hub</h1>
              <div className="text-[12px] sm:text-[13px]" style={{color:C.muted}}>Aug 4–8, 2027 · JW Marriott Turnberry, Miami</div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {canEditRole && <SaveDot status={status}/>}
            <button onClick={reloadAll} title="Get the latest" className="px-2.5 py-1.5 rounded-md text-xs font-semibold" style={{background:C.chip,color:C.teal}}><RefreshCw size={13}/></button>
            {canEditRole && <div className="flex items-center rounded-md overflow-hidden" style={{border:`1px solid ${C.line}`}}>
              <button onClick={()=>setMode("view")} className="px-3 py-1.5 text-xs font-semibold" style={{background:mode==="view"?C.deep:"#fff",color:mode==="view"?"#fff":C.teal}}>Viewing</button>
              <button onClick={()=>setMode("edit")} className="px-3 py-1.5 text-xs font-semibold flex items-center gap-1" style={{background:mode==="edit"?C.deep:"#fff",color:mode==="edit"?"#fff":C.teal}}><Pencil size={11}/>Editing</button>
            </div>}
          </div>
        </div>
      </header>
      <nav className="sticky top-0 z-40" style={{background:C.deep,boxShadow:"0 2px 8px #0a3e3b33"}}>
        <div className="max-w-[1200px] mx-auto px-2 sm:px-4 flex gap-0.5 overflow-x-auto">
          {TABS.map(t=>{ const A=t.icon; const on=tab===t.id;
            return <button key={t.id} onClick={()=>{ setTab(t.id); if(t.id!=="map") setMapFocus(null); }} className="flex items-center gap-2 px-3 sm:px-4 py-3 text-sm font-semibold whitespace-nowrap" style={{fontFamily:HEAD,color:on?"#fff":"#b9cdcc",borderBottom:`3px solid ${on?C.gold:"transparent"}`}}><A size={16}/>{t.label}</button>; })}
        </div>
      </nav>
      {edit && <div className="text-center text-xs font-semibold py-1.5" style={{background:C.goldSoft,color:C.goldInk}}>Editing — changes save for everyone. Tentative events are shown to you but hidden from staff.</div>}
      <main className="max-w-[1200px] mx-auto px-4 sm:px-5 py-6 sm:py-7">
        {loadError && <div className="mb-4 text-sm px-4 py-3 rounded-lg flex items-center gap-2" style={{background:"#fdf0ea",color:C.neg}}><AlertTriangle size={16}/>{loadError}</div>}
        <Announcements announce={announce} setAnnounce={upd.announce} edit={edit} editor={EDITOR} active={activeAnn}/>
        {offlineAt && <div className="mb-4 text-sm px-4 py-3 rounded-lg flex items-center gap-2" style={{background:C.goldSoft,color:C.goldInk}}><AlertTriangle size={16}/>No connection — showing the copy saved on this device at {tstr(offlineAt)}. Changes can't be saved until you're back online.</div>}
        {tab==="myday" && <MyDay me={me} people={people} blocks={blocks} schedule={visibleSchedule} vendors={vendors} goMap={goMap} go={(t)=>{ if(t==="vips"){ setOpsSub("vips"); setTab("ops"); } else setTab(t==="faq"?"info":t); }} edit={edit} ros={ros} vips={vips} goRos={goRos}/>}
        {tab==="issues" && <IssuesView me={me} edit={edit} canEditRole={canEditRole} goMap={goMap} onCount={setOpenIssues}/>}
        {tab==="info" && <InfoSection briefing={briefing} setBriefing={upd.briefing} faq={faq} setFaq={upd.faq} edit={edit} editor={EDITOR}/>}
        {tab==="ops" && <OpsSection sub={opsSub} setSub={setOpsSub} isAdmin={isAdminRole} edit={edit} schedule={visibleSchedule} people={people} goMap={goMap} myName={myName}
          ros={ros} setRos={upd.ros} rosEvent={rosEvent} setRosEvent={setRosEvent} awards={awards} setAwards={upd.awards} vips={vips} setVips={upd.vips} shipping={shipping} setShipping={upd.shipping}
          attendees={attendees} setAttendees={upd.attendees} funds={funds} setFunds={upd.funds} blocks={blocks} setBlocks={upd.blocks}
          contracts={contracts} setContracts={upd.contracts} beo={beo} setBeo={upd.beo} expenses={expenses}/>}
        {tab==="schedule" && <Schedule schedule={edit?schedule:visibleSchedule} setSchedule={upd.schedule} people={people} blocks={blocks} setBlocks={upd.blocks} admin={edit} canPatch={isAdminRole} goMap={goMap} goRos={goRos}/>}
        {tab==="budget" && isAdminRole && edit && <BudgetSection expenses={expenses} setExpenses={upd.expenses} income={income} setIncome={upd.income} settings={budgetCtx} setSettings={upd.budgetSettings} sponsors={sponsors} setSponsors={upd.sponsors} audit={audit} tracker={tracker} setTracker={upd.tracker} editor={EDITOR} headcount={headcount} funds={funds} setFunds={upd.funds} fin={fin} setFin={upd.fin}/>}
        {tab==="access" && isAdminRole && edit && <AccessAdmin me={me} people={people} audit={audit}/>}
        {tab==="directory" && <Directory people={people} setPeople={upd.people} vendors={vendors} setVendors={upd.vendors} docs={docs} setDocs={upd.docs} admin={edit}/>}
        {tab==="map" && <HotelMap map={map} setMap={upd.map} admin={edit} schedule={visibleSchedule} focus={mapFocus} setFocus={setMapFocus}/>}
      </main>
      <footer className="text-center text-xs py-6 px-4" style={{color:C.muted}}>
        Delta Sigma Phi · 66th National Convention — Miami 2027 · Internal staff workspace
        <div className="mt-2">Signed in as <b>{EDITOR}</b> ({ROLE_LABEL[role]}) · <button onClick={()=>signOut()} className="underline" style={{color:C.muted}}>Sign out</button></div>
      </footer>
      {conflict && <div className="fixed left-1/2 -translate-x-1/2 bottom-4 z-50 w-[min(560px,calc(100%-24px))] rounded-xl px-4 py-3 shadow-lg flex items-start gap-3" style={{background:C.deep,color:"#fff"}}>
        <AlertTriangle size={18} style={{color:C.gold,flexShrink:0,marginTop:2}}/>
        <div className="text-sm flex-1">{conflict.error
          ? <>Your last change to <b>{PART_LABEL[conflict.part]}</b> didn't save. Check your connection, tap Sync, and make the change again.</>
          : <>Your last change to <b>{PART_LABEL[conflict.part]}</b> wasn't saved — <b>{conflict.by}</b> saved a newer version{conflict.at?` at ${tstr(new Date(conflict.at).getTime())}`:""}. Their version is on screen now; please make your change again.</>}</div>
        <button onClick={()=>setConflict(null)}><X size={16}/></button>
      </div>}
    </div>
  );
}
function matchPerson(people, me){ const n=String(me?.name||"").trim().toLowerCase(); const hit=people.find(p=>p.name.trim().toLowerCase()===n); return hit?hit.name:""; }
function Splash({text="Loading the Convention Hub…"}){ return <div style={{background:C.paper,minHeight:"100vh"}} className="flex flex-col items-center justify-center gap-5 px-6"><img src="/brand/convention-florida-2027.png" alt="Delta Sigma Phi Convention — Florida 2027" style={{height:150,width:"auto"}}/><div className="flex items-center gap-3" style={{color:C.muted}}><Loader2 className="animate-spin" size={18}/><span style={{fontFamily:HEAD,fontWeight:600}} className="text-sm tracking-wide">{text}</span></div></div>; }
function SaveDot({status}){ if(status==="saving") return <span className="flex items-center gap-1.5 text-xs" style={{color:C.muted}}><Loader2 size={13} className="animate-spin"/>Saving…</span>;
  if(status==="saved") return <span className="flex items-center gap-1.5 text-xs" style={{color:C.pos}}><Check size={13}/>Saved</span>;
  return <span className="text-xs" style={{color:C.muted}}>Auto-save</span>; }

/* ============================== shared bits ==================================== */
function Card({children,pad=true,style}){ return <div style={{background:C.card,border:`1px solid ${C.line}`,borderRadius:14,...style}} className={pad?"p-5":""}>{children}</div>; }
function SectionTitle({children,sub,right}){ return <div className="mb-5 flex items-start justify-between flex-wrap gap-3"><div><h2 style={{fontFamily:"Montserrat, sans-serif",fontWeight:600}} className="text-xl">{children}</h2>{sub&&<p className="text-sm mt-0.5" style={{color:C.muted}}>{sub}</p>}</div>{right}</div>; }
function Pill({text,color}){ return <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap" style={{background:color+"22",color}}>{text}</span>; }
function Avatar({name,size=30}){ return <div style={{width:size,height:size,borderRadius:size/2,background:C.deep,color:C.gold}} className="flex items-center justify-center text-[11px] font-semibold flex-shrink-0">{initials(name)}</div>; }
function TxtCell({value,onChange,w=140,placeholder}){ return <input value={value||""} placeholder={placeholder} onChange={e=>onChange(e.target.value)} className="px-2 py-1 text-sm outline-none rounded-md" style={{border:`1px solid ${C.line}`,background:"#fff",width:w}}/>; }
function NumCell({value,onChange,prefix,w=90,step="1"}){ return <div className="inline-flex items-center rounded-md" style={{border:`1px solid ${C.line}`,background:"#fff"}}>{prefix&&<span className="pl-2 text-xs" style={{color:C.muted}}>{prefix}</span>}<input type="number" step={step} value={value===0?0:value||""} onChange={e=>onChange(e.target.value===""?0:parseFloat(e.target.value))} className="px-2 py-1 text-sm outline-none bg-transparent text-right" style={{width:w}}/></div>; }
function Select({value,onChange,options,w=120,color}){ return <select value={value} onChange={e=>onChange(e.target.value)} className="px-2 py-1 text-sm outline-none rounded-md font-medium" style={{border:`1px solid ${C.line}`,background:"#fff",width:w,color:color||C.ink}}>{options.map(o=><option key={o} value={o}>{o}</option>)}</select>; }
function Stat({label,value,tone,accent,sub}){ return <div style={{background:accent?tone:C.card,border:`1px solid ${accent?tone:C.line}`,borderRadius:14}} className="p-4">
  <div className="text-[11px] font-semibold uppercase tracking-wide" style={{color:accent?"#ffffffcc":C.muted}}>{label}</div>
  <div style={{fontFamily:"Montserrat,sans-serif",fontWeight:700,color:accent?"#fff":tone}} className="text-[26px] leading-tight mt-1">{value}</div>
  {sub&&<div className="text-xs mt-0.5" style={{color:accent?"#ffffffcc":C.muted}}>{sub}</div>}</div>; }
function Field({label,children}){ return <div><div className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{color:C.muted}}>{label}</div>{children}</div>; }
function Kpi({label,value,sub,tone,accent}){ return <div style={{background:accent?tone:C.card,border:`1px solid ${accent?tone:C.line}`,borderRadius:14}} className="p-4"><div className="text-[11px] font-semibold uppercase tracking-wide" style={{color:accent?"#ffffffcc":C.muted}}>{label}</div><div style={{fontFamily:"Montserrat,sans-serif",fontWeight:700,color:accent?"#fff":tone}} className="text-[26px] leading-tight mt-1">{value}</div>{sub&&<div className="text-xs mt-0.5" style={{color:accent?"#ffffffcc":C.muted}}>{sub}</div>}</div>; }
function ReadField({label,value,sub}){ return <div><div className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{color:C.muted}}>{label}</div><div style={{fontFamily:"Montserrat,sans-serif",fontWeight:700,color:C.deep}} className="text-lg leading-none">{value}</div>{sub&&<div className="text-[10px] mt-0.5" style={{color:C.muted}}>{sub}</div>}</div>; }

/* ============================== multi-select control (rooms / AV items) ============================== */
function MultiSelect({values, onChange, options, placeholder, w=260}){
  const [open,setOpen]=useState(false);
  const toggle=(opt)=> onChange(values.includes(opt) ? values.filter(v=>v!==opt) : [...values, opt]);
  return <div className="relative" style={{width:w}}>
    <button onClick={()=>setOpen(!open)} className="w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between" style={{border:`1px solid ${C.line}`,background:"#fff"}}>
      <span className="truncate" style={{color:values.length?C.ink:C.muted}}>{values.length ? values.join(", ") : (placeholder||"Select…")}</span>
      <ChevronDown size={14} style={{color:C.muted,flexShrink:0}}/>
    </button>
    {open && <div className="absolute z-20 mt-1 w-full rounded-md shadow-lg overflow-y-auto" style={{background:"#fff",border:`1px solid ${C.line}`,maxHeight:260}}>
      {options.map(opt=> <label key={opt} className="flex items-center gap-2 px-3 py-1.5 text-sm cursor-pointer hover:bg-gray-50">
        <input type="checkbox" checked={values.includes(opt)} onChange={()=>toggle(opt)} style={{accentColor:C.deep}}/>{opt}
      </label>)}
      <div className="px-3 py-1.5"><button onClick={()=>setOpen(false)} className="text-xs font-semibold" style={{color:C.nile}}>Done</button></div>
    </div>}
  </div>;
}

/* ============================== SCHEDULE ================================ */
/* ============================== one-time schedule update (see src/schedulePatch.js) ============================== */
function SchedulePatchBanner({schedule,setSchedule,blocks,setBlocks}){
  const [meta,setMeta]=useState(null);
  const [open,setOpen]=useState(true);
  useEffect(()=>{ (async()=>{ setMeta((await sget(KEYS.meta))||{}); })(); },[]);
  const previews=useMemo(()=>Object.fromEntries(SCHEDULE_PATCHES.map(p=>[p.id,p.preview(schedule,blocks)])),[schedule,blocks]);
  if(!meta || !open) return null;
  const patch=nextPatch(SCHEDULE_PATCHES, meta, p=>previews[p.id].pending);
  if(!patch) return null;
  const preview=previews[patch.id], PATCH_ID=patch.id, PATCH_LABEL=patch.label;
  const tone={ "change":C.nile, "already done":C.pos, "not found":C.warn };
  const apply=async()=>{
    setSchedule(preview.next, `Applied ${PATCH_LABEL} (${preview.pending} changes)`);
    if(setBlocks && JSON.stringify(preview.nextBlocks)!==JSON.stringify(blocks)) setBlocks(preview.nextBlocks, "Synced Staff Plan event blocks to the updated schedule");
    const fresh=(await sget(KEYS.meta))||{};
    const m={...fresh, appliedPatches:[...(fresh.appliedPatches||[]), PATCH_ID]};
    await sset(KEYS.meta,m); setMeta(m);
  };
  return <Card style={{borderColor:C.gold,background:C.goldSoft}}>
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div>
        <h3 className="font-semibold" style={{fontFamily:"Montserrat,sans-serif"}}>{PATCH_LABEL}: {preview.pending} change{preview.pending===1?"":"s"} ready</h3>
        <p className="text-xs mt-0.5" style={{color:C.muted}}>Preview of the edits against the live schedule. Nothing is saved until you apply. "Not found" means no matching event exists, so that edit is skipped.</p>
      </div>
      <div className="flex gap-2">
        <button onClick={()=>setOpen(false)} className="px-3 py-2 rounded-md text-sm font-semibold" style={{border:`1px solid ${C.line}`,background:"#fff"}}>Not now</button>
        <button onClick={apply} className="px-3 py-2 rounded-md text-sm font-semibold text-white" style={{background:C.deep}}>Apply to live schedule</button>
      </div>
    </div>
    <ul className="mt-3 space-y-1">
      {preview.log.map(l=><li key={l.n} className="flex items-center gap-2 text-sm"><span className="w-5 text-right" style={{color:C.muted}}>{l.n}.</span><Pill text={l.status} color={tone[l.status]}/><span>{l.label}</span></li>)}
    </ul>
    {preview.unmatchedBlocks.length>0 && <div className="mt-3 text-xs" style={{color:C.muted}}><b style={{color:C.ink}}>Staff Plan blocks to review by hand</b> (no matching event, left as-is): {preview.unmatchedBlocks.join(" · ")}</div>}
    {preview.undescribed.length>0 && <div className="mt-2 text-xs" style={{color:C.muted}}><b style={{color:C.ink}}>Events still without a description</b> (add in Edit): {preview.undescribed.join(" · ")}</div>}
  </Card>;
}

function Schedule({schedule,setSchedule,people,blocks,setBlocks,admin,canPatch,goMap,goRos}){
  const [filterMode,setFilterMode]=useState("event");
  const [person,setPerson]=useState("");
  const [dayFilter,setDayFilter]=useState("All days");
  const [q,setQ]=useState("");
  const [view,setView]=useState("list"); // list | timeline | calendar
  const [editing,setEditing]=useState(null);
  const [adding,setAdding]=useState(false);

  const dates = useMemo(()=>Array.from(new Set(schedule.filter(e=>!e.ongoing).map(e=>e.date))).sort(),[schedule]);
  const allNames = useMemo(()=>{ const s=new Set(); schedule.forEach(e=>(e.assignees||[]).forEach(n=>s.add(n))); people.forEach(p=>s.add(p.name)); return Array.from(s).sort(); },[schedule,people]);

  const searchFiltered = useMemo(()=>{
    let list = [...schedule];
    if(filterMode==="person" && person) list = list.filter(e=>(e.assignees||[]).includes(person));
    if(q) list = list.filter(e=>(e.name+" "+(e.description||"")+(e.rooms||[]).join(" ")+(e.assignees||[]).join(" ")+e.category).toLowerCase().includes(q.toLowerCase()));
    return list;
  },[schedule,filterMode,person,q]);

  const ongoingEvents = useMemo(()=>{
    let list = searchFiltered.filter(e=>e.ongoing);
    if(dayFilter!=="All days") list = list.filter(e=>!e.ongoingDates || e.ongoingDates.length===0 || e.ongoingDates.includes(dayFilter));
    return list;
  },[searchFiltered,dayFilter]);

  const filtered = useMemo(()=>{
    let list = searchFiltered.filter(e=>!e.ongoing);
    if(dayFilter!=="All days") list = list.filter(e=>e.date===dayFilter);
    return list.sort((a,b)=> a.date===b.date ? timeToMin(a.start)-timeToMin(b.start) : a.date.localeCompare(b.date));
  },[searchFiltered,dayFilter]);

  const grouped = useMemo(()=>{ const g={}; filtered.forEach(e=>{(g[e.date]=g[e.date]||[]).push(e);}); return g; },[filtered]);

  const save=(ev)=>{ if(ev.id && schedule.some(x=>x.id===ev.id)){ setSchedule(schedule.map(x=>x.id===ev.id?ev:x), `Updated "${ev.name}"`); } else { setSchedule([...schedule, {...ev, id:uid("ev")}], `Added "${ev.name}"`); } setEditing(null); setAdding(false); };
  const del=(ev)=> setSchedule(schedule.filter(x=>x.id!==ev.id), `Deleted "${ev.name}"`);

  return <div className="space-y-5">
    <SectionTitle sub="One schedule — room, AV company &amp; items, and who's responsible all live on each event." right={admin && <div className="flex items-center gap-2"><button onClick={()=>exportRegistrationSheet(schedule)} title="Public events with short descriptions and registration settings, for Casey" className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold" style={{background:C.chip,color:C.deep}}><Download size={15}/>Registration sheet</button><button onClick={()=>setAdding(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add event</button></div>}>Schedule</SectionTitle>

    {admin && canPatch && <SchedulePatchBanner schedule={schedule} setSchedule={setSchedule} blocks={blocks} setBlocks={setBlocks}/>}

    <Card>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-md overflow-hidden" style={{border:`1px solid ${C.line}`}}>
          <button onClick={()=>setFilterMode("event")} className="px-3 py-2 text-sm font-semibold flex items-center gap-1.5" style={{background:filterMode==="event"?C.deep:"#fff",color:filterMode==="event"?"#fff":C.ink}}><CalendarDays size={14}/>By event</button>
          <button onClick={()=>setFilterMode("person")} className="px-3 py-2 text-sm font-semibold flex items-center gap-1.5" style={{background:filterMode==="person"?C.deep:"#fff",color:filterMode==="person"?"#fff":C.ink}}><User size={14}/>By person</button>
        </div>
        {filterMode==="person" && <Select value={person} onChange={setPerson} options={["",...allNames]} w={200}/>}
        <Select value={dayFilter} onChange={setDayFilter} options={["All days",...dates]} w={170}/>
        <div className="flex items-center gap-2 px-3 py-2 rounded-md flex-1 min-w-[180px]" style={{background:"#fff",border:`1px solid ${C.line}`}}><Search size={15} style={{color:C.muted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search event, room, or name…" className="outline-none text-sm flex-1"/></div>
        <div className="flex items-center rounded-md overflow-hidden" style={{border:`1px solid ${C.line}`}}>
          {[["list","List",CalendarDays],["timeline","Hour-by-hour",Clock],["calendar","Day-of",CalendarClock]].map(([id,lbl,Ic])=>
            <button key={id} onClick={()=>setView(id)} className="px-3 py-2 text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap" style={{background:view===id?C.nile:"#fff",color:view===id?"#fff":C.ink}}><Ic size={14}/>{lbl}</button>)}
        </div>
      </div>
      {filterMode==="person" && !person && <p className="text-xs mt-2" style={{color:C.muted}}>Pick a name above to see everything that person is responsible for.</p>}
    </Card>

    {Object.keys(grouped).length===0 && ongoingEvents.length===0 && <Card><p className="text-sm" style={{color:C.muted}}>No events match. {filterMode==="person" && person ? `${person} has nothing assigned in this range.` : ""}</p></Card>}

    {ongoingEvents.length>0 && <div>
      <h3 className="text-sm font-bold uppercase tracking-wide mb-2 flex items-center gap-2" style={{color:C.nile}}>Available all convention <span className="text-[10px] font-medium normal-case" style={{color:C.muted}}>— no need to add these per day</span></h3>
      <div className="space-y-2">{ongoingEvents.map(ev=><EventRow key={ev.id} ev={ev} admin={admin} goMap={goMap} goRos={goRos} onEdit={()=>setEditing(ev)} onDelete={()=>del(ev)}/>)}</div>
    </div>}

    {view==="list" && Object.entries(grouped).map(([date,evs])=>
      <div key={date}>
        <h3 className="text-sm font-bold uppercase tracking-wide mb-2" style={{color:C.nile}}>{fmtDate(date)}</h3>
        <div className="space-y-2">{evs.map(ev=><EventRow key={ev.id} ev={ev} admin={admin} goMap={goMap} goRos={goRos} onEdit={()=>setEditing(ev)} onDelete={()=>del(ev)}/>)}</div>
      </div>
    )}
    {view==="timeline" && Object.entries(grouped).map(([date,evs])=>
      <ScheduleTimeline key={date} date={date} evs={evs} admin={admin} onEdit={setEditing}/>
    )}
    {view==="calendar" && Object.entries(grouped).map(([date,evs])=>
      <ScheduleCalendar key={date} date={date} evs={evs} admin={admin} onEdit={setEditing}/>
    )}
    {(editing||adding) && <EventModal ev={editing} people={people} dates={dates} onClose={()=>{setEditing(null);setAdding(false);}} onSave={save}/>}
  </div>;
}
/* ---------- registration settings (mirror of Casey's session setup on the convention site) ---------- */
const REG_TYPES=[["student","Student"],["alumni","Alumni"],["guest","Guest"],["child","Child"],["staff","Staff"],["vendor","Vendor"]];
const REG_MODES=[["auto","Auto-registered"],["free","Free (opt-in)"],["addon","Add-on $"],["no","Not offered"]];
const BLANK_REG={registrable:false,track:"",group:"",capacity:"",cutoff:"",livestream:false,matrix:{student:"no",alumni:"no",guest:"no",child:"no",staff:"no",vendor:"no"},note:""};
function regModeOf(v){ return (v||"no").startsWith("addon")?"addon":(v||"no"); }
function regPriceOf(v){ return (v||"").startsWith("addon:")?v.slice(6):""; }
function regCellLabel(v){ const m=regModeOf(v); if(m==="addon"){ const p=regPriceOf(v); return p&&p!=="TBD"?`Add-on $${p}`:"Add-on $TBD"; } return (REG_MODES.find(x=>x[0]===m)||["","Not offered"])[1]; }
function regSummary(r){
  if(!r || !r.registrable) return "";
  const bits=[];
  if(r.track) bits.push(`Track: ${r.track}`);
  if(r.group) bits.push(`Group: ${r.group}`);
  const who=REG_TYPES.filter(([k])=>regModeOf(r.matrix?.[k])!=="no").map(([k,l])=>`${l} ${regCellLabel(r.matrix[k]).replace("Auto-registered","auto").replace("Free (opt-in)","opt-in").replace("Add-on ","")}`);
  if(who.length) bits.push(who.join(", "));
  if(r.capacity) bits.push(`cap ${r.capacity}`);
  if(r.cutoff) bits.push(`cutoff ${r.cutoff}`);
  if(r.livestream) bits.push("live stream");
  return bits.join(" · ");
}
function exportRegistrationSheet(schedule){
  const cols=["Session","Day","Start","End","Location","On registration form","Track","Group (pick one)",...REG_TYPES.map(([,l])=>l),"Capacity","Session cutoff","Live stream","Dress","Short description","Full description","Notes"];
  const rows=[...schedule].filter(e=>!/staff only|private|invitation/i.test(e.audience||"")).sort((a,b)=>(a.ongoing?"0":a.date+a.start).localeCompare(b.ongoing?"0":b.date+b.start)).map(e=>{ const r=e.reg||BLANK_REG; return [
    e.name, e.ongoing?"All convention":e.date, e.ongoing?"":e.start, e.ongoing?"":e.end, (e.rooms||[]).join("; "), r.registrable?"Yes":"No (info only)", r.track, r.group,
    ...REG_TYPES.map(([k])=>r.registrable?regCellLabel(r.matrix?.[k]):""), r.capacity, r.cutoff, r.livestream?"Yes":"", e.dress||"", e.shortDescription||"", e.description||"", r.note||"" ]; });
  const cell=(v)=>{ const t=String(v??""); return /[",\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t; };
  downloadFile([cols,...rows].map(r=>r.map(cell).join(",")).join("\n"), `registration_event_sheet_${new Date().toISOString().slice(0,10)}.csv`, "text/csv");
}
function RegSettings({f,setF}){
  const r={...BLANK_REG,...(f.reg||{}),matrix:{...BLANK_REG.matrix,...((f.reg||{}).matrix||{})}};
  const set=(patch)=>setF({...f,reg:{...r,...patch}});
  const setCell=(k,mode,price)=>set({matrix:{...r.matrix,[k]:mode==="addon"?`addon:${price||"TBD"}`:mode}});
  const inp="w-full px-3 py-2 rounded-md text-sm outline-none";
  return <div className="mt-1 mb-3 px-3 py-3 rounded-md" style={{border:`1px solid ${C.line}`,background:"#fafafa"}}>
    <div className="text-[11px] font-semibold uppercase tracking-wide mb-2" style={{color:C.muted}}>Registration settings (what Casey sets up on the convention site)</div>
    <label className="flex items-center gap-2 text-sm mb-2"><input type="checkbox" checked={r.registrable} onChange={e=>set({registrable:e.target.checked})} style={{accentColor:C.deep}}/>Shows on the registration form</label>
    {r.registrable && <>
      <div className="grid grid-cols-2 gap-3 mb-2">
        <Field label="Track (one click adds a series)"><input value={r.track} disabled={!!r.group} onChange={e=>set({track:e.target.value})} placeholder="e.g. Singing Pilgrims" className={inp} style={{border:`1px solid ${C.line}`,opacity:r.group?0.5:1}}/></Field>
        <Field label="Group (pick only one)"><input value={r.group} disabled={!!r.track} onChange={e=>set({group:e.target.value})} placeholder="e.g. Friday Guest Tours" className={inp} style={{border:`1px solid ${C.line}`,opacity:r.track?0.5:1}}/></Field>
        <Field label="Capacity"><input value={r.capacity} onChange={e=>set({capacity:e.target.value})} placeholder="blank = no cap" className={inp} style={{border:`1px solid ${C.line}`}}/></Field>
        <Field label="Session cutoff"><input type="date" value={r.cutoff} onChange={e=>set({cutoff:e.target.value})} className={inp} style={{border:`1px solid ${C.line}`}}/></Field>
      </div>
      <label className="flex items-center gap-2 text-sm mb-2"><input type="checkbox" checked={r.livestream} onChange={e=>set({livestream:e.target.checked})} style={{accentColor:C.deep}}/>Offered on the live stream</label>
      <div className="grid gap-1.5 mb-2">{REG_TYPES.map(([k,l])=>{ const v=r.matrix[k]; const m=regModeOf(v); return <div key={k} className="flex items-center gap-2 text-sm">
        <span className="w-16" style={{color:C.ink}}>{l}</span>
        <select value={m} onChange={e=>setCell(k,e.target.value,regPriceOf(v))} className="px-2 py-1.5 rounded-md text-sm" style={{border:`1px solid ${C.line}`,background:"#fff"}}>{REG_MODES.map(([id,lbl])=><option key={id} value={id}>{lbl}</option>)}</select>
        {m==="addon" && <input value={regPriceOf(v)==="TBD"?"":regPriceOf(v)} onChange={e=>setCell(k,"addon",e.target.value)} placeholder="TBD" className="w-20 px-2 py-1.5 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/>}
      </div>; })}</div>
    </>}
    <Field label="Registration notes / open decisions"><input value={r.note} onChange={e=>set({note:e.target.value})} className={inp} style={{border:`1px solid ${C.line}`}}/></Field>
  </div>;
}
function EventRow({ev,admin,onEdit,onDelete,goMap,goRos}){
  return <Card>
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div className="flex-1 min-w-[240px]">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>{ev.name}</span>
          {ev.audience && <Pill text={ev.audience} color={/staff only|private|invitation|sign-up/i.test(ev.audience)?C.muted:C.nile}/>}
          {ev.tentative && <Pill text="Tentative — hidden from staff" color={C.goldInk}/>}
        </div>
        {ev.description && <p className="text-sm mt-1" style={{color:C.ink}}>{ev.description}</p>}
        {ev.dress && <p className="text-xs mt-1" style={{color:C.muted}}><b>Dress:</b> {ev.dress}</p>}
        {admin && regSummary(ev.reg) && <p className="text-xs mt-1" style={{color:C.nile}}><b>Registration:</b> {regSummary(ev.reg)}</p>}
        <div className="flex items-center gap-3 text-xs mt-1 flex-wrap" style={{color:C.muted}}>
          <span className="flex items-center gap-1"><CalendarClock size={12}/>{ev.ongoing?ongoingRangeLabel(ev):ev.allDay?"All day":fmtRange(ev.start,ev.end)}</span>
          {(ev.rooms||[]).map(r=> goMap && roomZones(r).length ? <button key={r} onClick={()=>goMap(r)} className="flex items-center gap-1 underline decoration-dotted underline-offset-2" style={{color:C.nile}}><MapPin size={12}/>{r}</button> : <span key={r} className="flex items-center gap-1"><MapPin size={12}/>{r}</span>)}
        </div>
        {(ev.avCompany || (ev.avItems||[]).length>0) && <div className="text-xs mt-1.5 grid gap-0.5" style={{color:C.muted}}>
          {ev.avCompany && <div><b style={{color:C.ink}}>AV company:</b> {ev.avCompany}</div>}
          {(ev.avItems||[]).length>0 && <div><b style={{color:C.ink}}>AV items:</b> {ev.avItems.join(", ")}</div>}
          {ev.setup && <div><b style={{color:C.ink}}>Setup:</b> {ev.setup}</div>}
        </div>}
      </div>
      <div className="text-right flex flex-col items-end gap-2">
        {(ev.assignees||[]).length>0 ?
          <div className="flex items-center gap-1.5 flex-wrap justify-end max-w-[180px]">{ev.assignees.map(n=><span key={n} className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full" style={{background:C.chip}}><Avatar name={n} size={18}/>{n}</span>)}</div>
          : <Pill text="Unassigned" color={C.muted}/>}
        {goRos && !ev.ongoing && <button onClick={()=>goRos(ev.id)} className="text-xs font-semibold flex items-center gap-1" style={{color:C.nile}}><FileText size={12}/>Run of show</button>}
        {admin && <div className="flex items-center gap-2 mt-1"><button onClick={onEdit} className="text-xs font-semibold flex items-center gap-1" style={{color:C.nile}}><Pencil size={12}/>Edit</button><button onClick={onDelete} style={{color:C.muted}}><Trash2 size={14}/></button></div>}
      </div>
    </div>
  </Card>;
}
function EventModal({ev,people,dates,onClose,onSave}){
  const [f,setF]=useState(ev || {date:"",start:"",end:"",allDay:false,ongoing:false,ongoingDates:[],name:"",description:"",category:"",owner:"",rooms:[],setup:"",avNote:"",avCompany:"TBD / Not yet assigned",avItems:[],assignees:[]});
  const [newAssignee,setNewAssignee]=useState("");
  const addAssignee=()=>{ if(newAssignee && !f.assignees.includes(newAssignee)){ setF({...f,assignees:[...f.assignees,newAssignee]}); setNewAssignee(""); } };
  const removeAssignee=(n)=> setF({...f,assignees:f.assignees.filter(x=>x!==n)});
  return <div className="fixed inset-0 flex items-center justify-center px-4 py-8" style={{background:"#00000066",zIndex:50}}>
    <div style={{maxHeight:"90vh",overflowY:"auto"}} className="w-full">
    <Card style={{maxWidth:560,width:"100%",margin:"0 auto"}}>
      <div className="flex items-center justify-between mb-4"><h3 className="font-semibold" style={{fontFamily:"Montserrat,sans-serif"}}>{ev?"Edit event":"Add event"}</h3><button onClick={onClose}><X size={18} style={{color:C.muted}}/></button></div>
      {!f.ongoing && <div className="grid grid-cols-2 gap-3 mb-3">
        <Field label="Date"><input type="date" value={f.date||""} onChange={e=>setF({...f,date:e.target.value})} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
        <div/>
        <Field label="Start time"><input type="time" disabled={f.allDay} value={f.start||""} onChange={e=>setF({...f,start:e.target.value})} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`,opacity:f.allDay?0.5:1}}/></Field>
        <Field label="End time"><input type="time" disabled={f.allDay} value={f.end||""} onChange={e=>setF({...f,end:e.target.value})} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`,opacity:f.allDay?0.5:1}}/></Field>
      </div>}
      <label className="flex items-center gap-2 text-sm mb-2"><input type="checkbox" checked={f.ongoing} onChange={e=>setF({...f,ongoing:e.target.checked,allDay:e.target.checked?true:f.allDay,date:e.target.checked?"":f.date,ongoingDates:e.target.checked?(f.ongoingDates&&f.ongoingDates.length?f.ongoingDates:dates):f.ongoingDates})} style={{accentColor:C.deep}}/>Runs the whole convention — not tied to one day (e.g. Housing Experience, Business Operations)</label>
      {f.ongoing && <div className="mb-3"><Field label="Which days does this run?"><MultiSelect values={f.ongoingDates||[]} onChange={v=>setF({...f,ongoingDates:v})} options={dates} w="100%" placeholder="Select day(s)…"/></Field></div>}
      <label className="flex items-start gap-2 text-sm mb-3 px-3 py-2 rounded-md" style={{background:C.goldSoft}}><input type="checkbox" checked={!!f.tentative} onChange={e=>setF({...f,tentative:e.target.checked})} style={{accentColor:C.goldInk,marginTop:3}}/><span><b>Tentative / internal</b> — hide this from staff until it's confirmed (pending decisions, private meetings)</span></label>
      {!f.ongoing && <label className="flex items-center gap-2 text-sm mb-3"><input type="checkbox" checked={f.allDay} onChange={e=>setF({...f,allDay:e.target.checked})} style={{accentColor:C.deep}}/>All day</label>}
      <Field label="Who it's for (shows as a label)"><input value={f.audience||""} onChange={e=>setF({...f,audience:e.target.value})} placeholder="Leave blank for all attendees, or e.g. Staff only, Private, Invitation only, Guests; $100" list="audiencelist" className="w-full mb-3 px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/><datalist id="audiencelist">{["Staff only","Private","Invitation only","Participants only","Initiated members","Guests","Undergraduates","Committee members","Paid add-on","By sign-up; not listed publicly"].map(a=><option key={a} value={a}/>)}</datalist></Field>
      <Field label="Event name"><input value={f.name} onChange={e=>setF({...f,name:e.target.value})} className="w-full mb-3 px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
      <Field label="Description"><textarea value={f.description||""} onChange={e=>setF({...f,description:e.target.value})} rows={3} placeholder="What it is, who it's for, anything staff should know" className="w-full mb-3 px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
      <Field label="Dress code"><input value={f.dress||""} onChange={e=>setF({...f,dress:e.target.value})} list="dress-codes" placeholder="Resort casual · Business casual · Upscale resort attire · Come as you are" className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/><datalist id="dress-codes"><option value="Come as you are"/><option value="Resort casual"/><option value="Business casual"/><option value="Upscale resort attire"/></datalist></Field>
      <Field label="Short description (registration form: 1–2 sentences, one line)"><textarea value={f.shortDescription||""} onChange={e=>setF({...f,shortDescription:e.target.value})} rows={2} placeholder="The one-line version members see when they register" className="w-full mb-1 px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
      <div className="text-[11px] mb-3" style={{color:(f.shortDescription||"").length>110?C.warn:C.muted}}>{(f.shortDescription||"").length} characters{(f.shortDescription||"").length>110?" — may wrap past one line on the form":""}</div>
      <RegSettings f={f} setF={setF}/>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <Field label="Category"><input value={f.category} onChange={e=>setF({...f,category:e.target.value})} placeholder="e.g. Ceremony" className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
        <Field label="Owner"><input value={f.owner} onChange={e=>setF({...f,owner:e.target.value})} placeholder="e.g. Andrew" className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
      </div>
      <Field label="Room(s) — multi-select"><MultiSelect values={f.rooms} onChange={v=>setF({...f,rooms:v})} options={ROOM_LIST} w="100%" placeholder="Select room(s)…"/></Field>
      <div className="mt-3"><Field label="Setup / layout"><input value={f.setup} onChange={e=>setF({...f,setup:e.target.value})} placeholder="e.g. Theater seating, rounds of 12" className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field></div>
      <div className="grid grid-cols-2 gap-3 mt-3">
        <Field label="AV company"><Select value={f.avCompany} onChange={v=>setF({...f,avCompany:v})} options={AV_COMPANIES} w="100%"/></Field>
        <Field label="AV items — multi-select"><MultiSelect values={f.avItems} onChange={v=>setF({...f,avItems:v})} options={AV_ITEMS} w="100%" placeholder="Select AV items…"/></Field>
      </div>
      <div className="mt-3"><Field label="Assigned to">
        <div className="flex gap-2 mb-2"><input value={newAssignee} onChange={e=>setNewAssignee(e.target.value)} placeholder="Type a name…" className="flex-1 px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}} list="peoplenames"/>
          <datalist id="peoplenames">{people.map(p=><option key={p.name} value={p.name}/>)}</datalist>
          <button onClick={addAssignee} className="px-3 py-2 rounded-md text-sm font-semibold" style={{background:C.chip,color:C.deep}}>Add</button></div>
        <div className="flex flex-wrap gap-1.5">{f.assignees.map(n=><span key={n} className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full" style={{background:C.chip}}>{n}<button onClick={()=>removeAssignee(n)}><X size={12}/></button></span>)}</div>
      </Field></div>
      <button onClick={()=>onSave(f)} className="w-full mt-4 py-2.5 rounded-md text-white font-semibold text-sm" style={{background:C.deep}}>{ev?"Save changes":"Add event"}</button>
    </Card></div>
  </div>;
}

/* ---- Schedule: hour-by-hour agenda (time rail) ---- */
function ScheduleTimeline({date,evs,admin,onEdit}){
  const sorted=[...evs].sort((a,b)=>timeToMin(a.start)-timeToMin(b.start));
  return <div>
    <h3 className="text-sm font-bold uppercase tracking-wide mb-2" style={{color:C.nile}}>{fmtDate(date)}</h3>
    <Card pad={false}>
      <div className="divide-y" style={{borderColor:C.line}}>
        {sorted.map(ev=>{ const col=catColor(ev.category);
          return <div key={ev.id} className="flex items-stretch gap-3 px-3 py-2.5" style={{borderColor:C.line}}>
            <div className="flex-shrink-0 text-right pt-0.5" style={{width:104}}>
              <div className="text-sm font-semibold" style={{color:C.ink,fontFamily:"Montserrat,sans-serif"}}>{ev.allDay?"All day":fmtTime(ev.start)}</div>
              {!ev.allDay && ev.end && <div className="text-[11px]" style={{color:C.muted}}>to {fmtTime(ev.end)}</div>}
            </div>
            <div className="w-1 rounded-full flex-shrink-0" style={{background:col}}/>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>{ev.name}</span>
                {admin && <button onClick={()=>onEdit(ev)} className="text-[11px] font-semibold flex items-center gap-1" style={{color:C.nile}}><Pencil size={11}/>Edit</button>}
              </div>
              <div className="flex items-center gap-3 text-xs mt-0.5 flex-wrap" style={{color:C.muted}}>
                {ev.category && <span className="font-medium" style={{color:col}}>{ev.category}</span>}
                {(ev.rooms||[]).map(r=><span key={r} className="flex items-center gap-1"><MapPin size={11}/>{r}</span>)}
                {(ev.assignees||[]).length>0 && <span className="flex items-center gap-1"><User size={11}/>{ev.assignees.join(", ")}</span>}
              </div>
              {ev.description && <p className="text-xs mt-1" style={{color:C.ink}}>{ev.description}</p>}
            </div>
          </div>; })}
      </div>
    </Card>
  </div>;
}

/* ---- Schedule: day-of calendar (time-scaled columns) ---- */
function ScheduleCalendar({date,evs,admin,onEdit}){
  const PXPM=0.85; // px per minute
  const timed=evs.filter(e=>!e.allDay && e.start);
  const untimed=evs.filter(e=>e.allDay || !e.start);
  // layout: column packing for overlaps
  const items=timed.map(e=>({ev:e,s:timeToMin(e.start),e2:(e.end?timeToMin(e.end):timeToMin(e.start)+60)})).sort((a,b)=>a.s-b.s||a.e2-b.e2);
  const colEnds=[];
  items.forEach(it=>{ let placed=false; for(let c=0;c<colEnds.length;c++){ if(colEnds[c]<=it.s){ it.col=c; colEnds[c]=it.e2; placed=true; break; } } if(!placed){ it.col=colEnds.length; colEnds.push(it.e2); } });
  const ncols=Math.max(1,colEnds.length);
  const starts=items.map(i=>i.s), ends=items.map(i=>i.e2);
  const dayMin=items.length?Math.floor(Math.min(...starts)/60)*60:8*60;
  const dayMax=items.length?Math.ceil(Math.max(...ends)/60)*60:18*60;
  const height=Math.max(120,(dayMax-dayMin)*PXPM);
  const hours=[]; for(let m=dayMin;m<=dayMax;m+=60) hours.push(m);
  return <div>
    <h3 className="text-sm font-bold uppercase tracking-wide mb-2" style={{color:C.nile}}>{fmtDate(date)}</h3>
    {untimed.length>0 && <div className="flex flex-wrap gap-2 mb-2">{untimed.map(ev=>
      <span key={ev.id} onClick={()=>admin&&onEdit(ev)} className="text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5" style={{background:catColor(ev.category)+"22",color:catColor(ev.category),cursor:admin?"pointer":"default"}}><CalendarDays size={11}/>{ev.name}{ev.allDay?" · all day":""}</span>)}</div>}
    <Card pad={false}>
      <div className="overflow-x-auto p-3">
        <div className="flex" style={{minWidth:Math.max(320,140+ncols*150)}}>
          <div className="flex-shrink-0" style={{width:56,position:"relative",height}}>
            {hours.map(m=><div key={m} className="absolute text-[10px] font-semibold" style={{top:(m-dayMin)*PXPM-6,right:8,color:C.muted}}>{fmtTime(`${String(Math.floor(m/60)).padStart(2,"0")}:${String(m%60).padStart(2,"0")}`)}</div>)}
          </div>
          <div className="relative flex-1" style={{height,borderLeft:`1px solid ${C.line}`}}>
            {hours.map(m=><div key={m} className="absolute left-0 right-0" style={{top:(m-dayMin)*PXPM,borderTop:`1px solid ${C.line}`}}/>)}
            {items.map(it=>{ const ev=it.ev; const col=catColor(ev.category); const top=(it.s-dayMin)*PXPM; const h=Math.max(22,(it.e2-it.s)*PXPM-2);
              const widthPct=100/ncols; const leftPct=it.col*widthPct;
              return <div key={ev.id} onClick={()=>admin&&onEdit(ev)} title={`${ev.name} · ${fmtRange(ev.start,ev.end)}${ev.description?"\n\n"+ev.description:""}`}
                className="absolute rounded-md px-2 py-1 overflow-hidden" style={{top,height:h,left:`calc(${leftPct}% + 4px)`,width:`calc(${widthPct}% - 8px)`,background:col+"1f",borderLeft:`3px solid ${col}`,cursor:admin?"pointer":"default"}}>
                <div className="text-[11px] font-semibold leading-tight truncate" style={{color:C.ink}}>{ev.name}</div>
                <div className="text-[10px] truncate" style={{color:C.muted}}>{fmtRange(ev.start,ev.end)}</div>
                {h>54 && (ev.rooms||[]).length>0 && <div className="text-[10px] truncate flex items-center gap-1 mt-0.5" style={{color:col}}><MapPin size={9}/>{ev.rooms[0]}{ev.rooms.length>1?` +${ev.rooms.length-1}`:""}</div>}
              </div>; })}
            {items.length===0 && <div className="absolute inset-0 flex items-center justify-center text-sm" style={{color:C.muted}}>No timed events this day.</div>}
          </div>
        </div>
      </div>
    </Card>
  </div>;
}
function StaffPlan({people,blocks,setBlocks,schedule,admin,defaultPerson}){
  const [person,setPerson]=useState(()=>{ let saved=""; try{ saved=localStorage.getItem("hub_myname")||""; }catch(e){} return defaultPerson||(people.some(p=>p.name===saved)?saved:"")||people[0]?.name||""; });
  const [editing,setEditing]=useState(null);
  const [adding,setAdding]=useState(false);
  const [importMsg,setImportMsg]=useState(null);
  const fileRef=useRef(null);

  const myBlocks = useMemo(()=>blocks.filter(b=>b.person===person).sort((a,b)=> a.date===b.date? timeToMin(a.start)-timeToMin(b.start) : a.date.localeCompare(b.date)),[blocks,person]);
  const grouped = useMemo(()=>{ const g={}; myBlocks.forEach(b=>{(g[b.date]=g[b.date]||[]).push(b);}); return g; },[myBlocks]);

  const save=(b)=>{ if(b.id && blocks.some(x=>x.id===b.id)){ setBlocks(blocks.map(x=>x.id===b.id?b:x), `Updated ${b.person}'s plan`); } else { setBlocks([...blocks, {...b, id:uid("b"), person}], `Added a block for ${person}`); } setEditing(null); setAdding(false); };
  const del=(b)=> setBlocks(blocks.filter(x=>x.id!==b.id), `Removed a block for ${person}`);

  const downloadTemplate=()=> downloadFile(buildBlockTemplateCSV(people), "staff_plan_template.csv", "text/csv");
  const onFile=(e)=>{ const f=e.target.files?.[0]; if(!f){ return; } const rd=new FileReader();
    rd.onload=()=>{ const {blocks:nb,skipped,error}=parseBlocksFromCSV(String(rd.result||""));
      if(error){ setImportMsg({type:"error",text:error}); return; }
      if(nb.length===0){ setImportMsg({type:"error",text:`No valid rows found.${skipped?` ${skipped} row(s) skipped — each needs a person and a date.`:""}`}); return; }
      setBlocks([...blocks,...nb], `Imported ${nb.length} staff-plan block(s) via CSV`);
      const ppl=Array.from(new Set(nb.map(b=>b.person)));
      setImportMsg({type:"ok",text:`Added ${nb.length} block(s) across ${ppl.length} ${ppl.length===1?"person":"people"}.${skipped?` ${skipped} row(s) skipped (missing person or date).`:""}`});
    };
    rd.readAsText(f); e.target.value="";
  };
  return <div className="space-y-5">
    <SectionTitle sub="Hour-by-hour: where each person needs to be, whether that's a specific event, a duty, or floating/available time.">Staff Plan</SectionTitle>
    <Card>
      <div className="flex flex-wrap items-center gap-3">
        <Select value={person} onChange={setPerson} options={people.map(p=>p.name)} w={220}/>
        {admin && <button onClick={()=>setAdding(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add block</button>}
        {myBlocks.length>0 && <CalendarExportMenu getBlocks={()=>myBlocks} filenameBase={`${safeName(person)}_convention_plan`} label="Add full plan to calendar"/>}
        {admin && <div className="ml-auto flex items-center gap-2">
          <button onClick={downloadTemplate} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold" style={{background:C.chip,color:C.deep}}><Download size={15}/>Template</button>
          <button onClick={()=>fileRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold" style={{background:C.gold,color:C.deep}}><Upload size={15}/>Bulk upload CSV</button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={onFile} style={{display:"none"}}/>
        </div>}
      </div>
      {admin && <p className="text-[11px] mt-2" style={{color:C.muted}}>Template columns: <b>person, date, start, end, room, kind, label</b>. Use 24h or “2:00 PM” times; separate multiple rooms with “;”. <b>kind</b> is event, duty, or floating. Rows without a person and date are skipped.</p>}
      {importMsg && <div className="mt-2 text-xs font-semibold px-3 py-2 rounded-md flex items-center justify-between gap-3" style={{background:importMsg.type==="ok"?"#e8f1ef":"#fdf0ea",color:importMsg.type==="ok"?C.pos:C.neg}}><span>{importMsg.text}</span><button onClick={()=>setImportMsg(null)}><X size={14}/></button></div>}
    </Card>
    {Object.keys(grouped).length===0 && <Card><p className="text-sm" style={{color:C.muted}}>No plan built for {person} yet.{admin? " Add a block, or bulk-upload a CSV to build several at once.":""}</p></Card>}
    {Object.entries(grouped).map(([date,bs])=>
      <div key={date}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold uppercase tracking-wide" style={{color:C.nile}}>{fmtDate(date)}</h3>
          <CalendarExportMenu getBlocks={()=>bs} filenameBase={`${safeName(person)}_${date}`} label="Add day to calendar" compact/>
        </div>
        <div className="space-y-2">{bs.map(b=><BlockRow key={b.id} b={b} admin={admin} onEdit={()=>setEditing(b)} onDelete={()=>del(b)}/>)}</div>
      </div>
    )}
    {(editing||adding) && <BlockModal b={editing} person={person} schedule={schedule} onClose={()=>{setEditing(null);setAdding(false);}} onSave={save}/>}
  </div>;
}
function BlockRow({b,admin,onEdit,onDelete}){
  const kindLabel = {event:"Event",duty:"Duty",floating:"Floating / Available"}[b.kind]||b.kind;
  return <Card style={{borderLeft:`4px solid ${BLOCK_KIND_COLOR[b.kind]||C.muted}`}}>
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div>
        <div className="flex items-center gap-2"><Pill text={kindLabel} color={BLOCK_KIND_COLOR[b.kind]||C.muted}/><span className="font-semibold text-sm">{b.label}</span></div>
        <div className="flex items-center gap-3 text-xs mt-1.5 flex-wrap" style={{color:C.muted}}>
          <span className="flex items-center gap-1"><Clock size={12}/>{fmtRange(b.start,b.end)}</span>
          {(b.rooms||[]).map(r=><span key={r} className="flex items-center gap-1"><MapPin size={12}/>{r}</span>)}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <CalendarExportMenu getBlocks={()=>[b]} filenameBase={`${safeName(b.person)}_${safeName(b.label||"block")}`} label="Calendar" compact/>
        {admin && <><button onClick={onEdit} className="text-xs font-semibold flex items-center gap-1" style={{color:C.nile}}><Pencil size={12}/>Edit</button><button onClick={onDelete} style={{color:C.muted}}><Trash2 size={14}/></button></>}
      </div>
    </div>
  </Card>;
}
function BlockModal({b,person,schedule,onClose,onSave}){
  const [f,setF]=useState(b || {date:schedule[0]?.date||"",start:"",end:"",rooms:[],kind:"duty",label:"",eventId:null,person});
  const linkEvent=(evId)=>{ const ev=schedule.find(e=>e.id===evId); if(ev){ setF({...f,kind:"event",eventId:ev.id,label:ev.name,date:ev.date,start:ev.start||f.start,end:ev.end||f.end,rooms:ev.rooms||f.rooms}); } else { setF({...f,eventId:null}); } };
  return <div className="fixed inset-0 flex items-center justify-center px-4 py-8" style={{background:"#00000066",zIndex:50}}>
    <div style={{maxHeight:"90vh",overflowY:"auto"}} className="w-full">
    <Card style={{maxWidth:480,width:"100%",margin:"0 auto"}}>
      <div className="flex items-center justify-between mb-4"><h3 className="font-semibold" style={{fontFamily:"Montserrat,sans-serif"}}>{b?"Edit block":"Add block"} — {person}</h3><button onClick={onClose}><X size={18} style={{color:C.muted}}/></button></div>
      <Field label="Block type">
        <div className="flex gap-2 mt-1">
          {["event","duty","floating"].map(k=><button key={k} onClick={()=>setF({...f,kind:k, eventId: k==="event"?f.eventId:null})} className="px-3 py-1.5 rounded-md text-xs font-semibold capitalize" style={{background:f.kind===k?BLOCK_KIND_COLOR[k]:C.chip,color:f.kind===k?"#fff":C.ink}}>{k==="floating"?"Floating":k}</button>)}
        </div>
      </Field>
      {f.kind==="event" && <div className="mt-3"><Field label="Link to schedule event">
        <select value={f.eventId||""} onChange={e=>linkEvent(e.target.value)} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}>
          <option value="">— choose event —</option>
          {schedule.map(ev=><option key={ev.id} value={ev.id}>{fmtDate(ev.date)} · {ev.name}</option>)}
        </select></Field></div>}
      <div className="grid grid-cols-2 gap-3 mt-3">
        <Field label="Date"><input type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
        <div/>
        <Field label="Start"><input type="time" value={f.start||""} onChange={e=>setF({...f,start:e.target.value})} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
        <Field label="End"><input type="time" value={f.end||""} onChange={e=>setF({...f,end:e.target.value})} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
      </div>
      <div className="mt-3"><Field label="Label / description"><input value={f.label} onChange={e=>setF({...f,label:e.target.value})} placeholder={f.kind==="floating"?"e.g. Floating — available for anything":"e.g. Registration desk support"} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field></div>
      <div className="mt-3"><Field label="Room(s) — multi-select"><MultiSelect values={f.rooms} onChange={v=>setF({...f,rooms:v})} options={ROOM_LIST} w="100%" placeholder="Select room(s)…"/></Field></div>
      <button onClick={()=>onSave(f)} className="w-full mt-4 py-2.5 rounded-md text-white font-semibold text-sm" style={{background:C.deep}}>{b?"Save changes":"Add block"}</button>
    </Card></div>
  </div>;
}

/* ============================== DIRECTORY ================================ */
function Directory({people,setPeople,vendors,setVendors,docs,setDocs,admin}){
  const [tab,setTab]=useState("people");
  const [q,setQ]=useState("");
  const patchPerson=(i,f,v)=> setPeople(people.map((p,idx)=>idx===i?{...p,[f]:v}:p));
  const addPerson=()=> setPeople([...people,{name:"New person",role:"",dept:"",contact:"",leadership:false,type:"Staff"}]);
  const delPerson=(i)=> setPeople(people.filter((_,idx)=>idx!==i));
  const patchVendor=(id,f,v)=> setVendors(vendors.map(x=>x.id===id?{...x,[f]:v}:x));
  const addVendor=()=> setVendors([...vendors,{id:uid("v"),name:"New contact",type:"Vendor",category:"",contact:"",phone:"",note:""}]);
  const delVendor=(id)=> setVendors(vendors.filter(x=>x.id!==id));
  const patchDoc=(id,f,v)=> setDocs(docs.map(x=>x.id===id?{...x,[f]:v}:x));
  const addDoc=()=> setDocs([...docs,{id:uid("d"),name:"New document",type:"link",category:"",updated:"",owner:"",url:""}]);
  const delDoc=(id)=> setDocs(docs.filter(x=>x.id!==id));

  const fPeople = people.filter(p=>q===""||p.name.toLowerCase().includes(q.toLowerCase())||p.role.toLowerCase().includes(q.toLowerCase()));
  const fVendors = vendors.filter(v=>q===""||v.name.toLowerCase().includes(q.toLowerCase())||v.category.toLowerCase().includes(q.toLowerCase()));
  const staffList = fPeople.filter(p=>p.type==="Staff"); const volList = fPeople.filter(p=>p.type==="Volunteer");

  return <div className="space-y-5">
    <SectionTitle sub="Staff, volunteer, vendor, and hotel contacts — everything you'd need to call someone, in one searchable place">Directory</SectionTitle>
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-md overflow-hidden" style={{border:`1px solid ${C.line}`}}>
        {["people","vendors","documents"].map(t=><button key={t} onClick={()=>setTab(t)} className="px-3 py-2 text-sm font-semibold capitalize" style={{background:tab===t?C.deep:"#fff",color:tab===t?"#fff":C.ink}}>{t}</button>)}
      </div>
      <div className="flex items-center gap-2 px-3 py-2 rounded-md flex-1 min-w-[180px]" style={{background:"#fff",border:`1px solid ${C.line}`}}><Search size={15} style={{color:C.muted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search…" className="outline-none text-sm flex-1"/></div>
      {admin && tab==="people" && <button onClick={addPerson} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add person</button>}
      {admin && tab==="vendors" && <button onClick={addVendor} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add contact</button>}
      {admin && tab==="documents" && <button onClick={addDoc} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add document</button>}
    </div>

    {tab==="people" && <>
      {staffList.length>0 && <div><h3 className="text-sm font-bold uppercase tracking-wide mb-2" style={{color:C.nile}}>HQ Staff</h3>
        <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))"}}>{staffList.map(p=><PersonCard key={p.name} p={p} idx={people.indexOf(p)} admin={admin} patch={patchPerson} del={delPerson}/>)}</div></div>}
      {volList.length>0 && <div><h3 className="text-sm font-bold uppercase tracking-wide mb-2 mt-2" style={{color:C.nile}}>Convention Volunteers</h3>
        <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))"}}>{volList.map(p=><PersonCard key={p.name} p={p} idx={people.indexOf(p)} admin={admin} patch={patchPerson} del={delPerson}/>)}</div></div>}
    </>}

    {tab==="vendors" && <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))"}}>
      {fVendors.map(v=><Card key={v.id}>
        {!admin ? <>
          <div className="flex items-start justify-between gap-2"><div><h3 className="font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>{v.name}</h3><div className="text-xs" style={{color:C.muted}}>{v.category}</div></div><Pill text={v.type} color={v.type==="Hotel"?C.goldInk:C.nile}/></div>
          <div className="text-sm mt-3" style={{color:C.ink}}>{v.contact}</div>
          <ContactLinks phone={v.phone}/>
          {v.note && <div className="text-xs mt-2 px-2.5 py-2 rounded-md" style={{background:C.paper,color:C.muted}}>{v.note}</div>}
        </> : <div className="space-y-2">
          <div className="flex items-center justify-between"><TxtCell value={v.name} onChange={val=>patchVendor(v.id,"name",val)} w={160}/><button onClick={()=>delVendor(v.id)} style={{color:C.muted}}><Trash2 size={14}/></button></div>
          <Select value={v.type} onChange={val=>patchVendor(v.id,"type",val)} options={["Vendor","Hotel"]} w={200}/>
          <TxtCell value={v.category} onChange={val=>patchVendor(v.id,"category",val)} placeholder="Category" w={200}/>
          <TxtCell value={v.contact} onChange={val=>patchVendor(v.id,"contact",val)} placeholder="Contact name" w={200}/>
          <TxtCell value={v.phone} onChange={val=>patchVendor(v.id,"phone",val)} placeholder="Phone" w={200}/>
          <textarea value={v.note} onChange={e=>patchVendor(v.id,"note",e.target.value)} placeholder="Note" rows={2} className="w-full text-sm px-2 py-1 rounded-md outline-none" style={{border:`1px solid ${C.line}`}}/>
        </div>}
      </Card>)}
    </div>}

    {tab==="documents" && <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))"}}>
      {docs.map(d=><Card key={d.id}>
        {!admin ? <div className="flex items-start gap-3"><div className="p-2 rounded-md" style={{background:C.chip}}>{d.type==="xlsx"?<FileSpreadsheet size={18} style={{color:C.pos}}/>:<FileText size={18} style={{color:C.neg}}/>}</div>
          <div className="flex-1"><div className="font-medium text-sm">{d.name}</div><div className="text-xs mt-1" style={{color:C.muted}}>{d.category} · updated {d.updated}</div><div className="text-xs mt-0.5" style={{color:C.muted}}>Owner: {d.owner}</div>
          {d.url ? <a href={d.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-2 text-xs font-semibold" style={{color:C.nile}}>Open <ExternalLink size={12}/></a> : <div className="text-xs mt-2" style={{color:C.muted}}>No link attached yet</div>}</div></div>
        : <div className="space-y-2">
          <div className="flex items-center justify-between"><TxtCell value={d.name} onChange={v=>patchDoc(d.id,"name",v)} w={170}/><button onClick={()=>delDoc(d.id)} style={{color:C.muted}}><Trash2 size={14}/></button></div>
          <Select value={d.type} onChange={v=>patchDoc(d.id,"type",v)} options={["xlsx","pdf","docx","link"]} w={200}/>
          <TxtCell value={d.category} onChange={v=>patchDoc(d.id,"category",v)} placeholder="Category" w={200}/>
          <TxtCell value={d.owner} onChange={v=>patchDoc(d.id,"owner",v)} placeholder="Owner" w={200}/>
          <TxtCell value={d.updated} onChange={v=>patchDoc(d.id,"updated",v)} placeholder="Updated (e.g. Jun 2026)" w={200}/>
          <input value={d.url} onChange={e=>patchDoc(d.id,"url",e.target.value)} placeholder="https://drive.google.com/..." className="w-full text-sm px-2 py-1 rounded-md outline-none" style={{border:`1px solid ${C.line}`}}/>
        </div>}
      </Card>)}
    </div>}
  </div>;
}
function PersonCard({p,idx,admin,patch,del}){
  return <Card>
    {!admin ? <>
      <div className="flex items-center gap-3"><Avatar name={p.name}/><div><div className="font-semibold text-sm">{p.name}</div><div className="text-xs" style={{color:C.muted}}>{p.role}{p.dept?" · "+p.dept:""}</div></div></div>
      {p.contact && <ContactLinks phone={p.contact}/>}
    </> : <div className="space-y-2">
      <div className="flex items-center justify-between"><TxtCell value={p.name} onChange={v=>patch(idx,"name",v)} w={150}/><button onClick={()=>del(idx)} style={{color:C.muted}}><Trash2 size={14}/></button></div>
      <Select value={p.type} onChange={v=>patch(idx,"type",v)} options={["Staff","Volunteer"]} w={200}/>
      <TxtCell value={p.role} onChange={v=>patch(idx,"role",v)} placeholder="Role" w={200}/>
      <TxtCell value={p.dept} onChange={v=>patch(idx,"dept",v)} placeholder="Department" w={200}/>
      <TxtCell value={p.contact} onChange={v=>patch(idx,"contact",v)} placeholder="Phone" w={200}/>
    </div>}
  </Card>;
}

function telHref(p){ const d=String(p||"").replace(/[^\d+]/g,""); return d.replace(/\D/g,"").length>=7?d:""; }
function ContactLinks({phone}){ const t=telHref(phone); if(!t) return phone && phone!=="\u2014" ? <div className="text-sm mt-2" style={{color:C.muted}}>{phone}</div> : null;
  return <div className="flex items-center gap-2 mt-2 flex-wrap">
    <a href={`tel:${t}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold" style={{background:C.deep,color:"#fff"}}><Phone size={13}/>{phone}</a>
    <a href={`sms:${t}`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold" style={{background:C.chip,color:C.teal}}><MessageSquare size={13}/>Text</a>
  </div>; }

/* ============================== HOTEL MAP ================================ */
/* Conference Center floor plan, traced from the hotel's plan (coordinates match
   "3. JW Marriott Conference Center Floor Plan.pdf" rendered at 110 dpi).
   Rooms light up with whatever is happening in them on the chosen day/time. */
const MAP_ZONES = [
  // ---- Floor 1 · Conference Center South (Majestic + Royal)
  {id:"mwf",label:"Majestic West Foyer",short:"West Foyer",f:1,x:55,y:636,w:25,h:172,k:"foyer",vert:true},
  {id:"mb1",label:"Majestic Ballroom 1",short:"Majestic 1",f:1,x:80,y:636,w:87,h:54,k:"room"},
  {id:"mb2",label:"Majestic Ballroom 2",short:"Majestic 2",f:1,x:80,y:690,w:87,h:55,k:"room"},
  {id:"mb3",label:"Majestic Ballroom 3",short:"Majestic 3",f:1,x:80,y:745,w:87,h:55,k:"room"},
  {id:"mb4",label:"Majestic Ballroom 4",short:"Majestic 4",f:1,x:167,y:636,w:90,h:164,k:"room"},
  {id:"mcor",label:"Majestic Corridor",short:"Corridor",f:1,x:257,y:636,w:18,h:164,k:"foyer",vert:true},
  {id:"mb5",label:"Majestic Ballroom 5",short:"Majestic 5",f:1,x:275,y:636,w:90,h:164,k:"room"},
  {id:"mb6",label:"Majestic Ballroom 6",short:"Majestic 6",f:1,x:365,y:636,w:90,h:54,k:"room"},
  {id:"mb7",label:"Majestic Ballroom 7",short:"Majestic 7",f:1,x:365,y:690,w:90,h:55,k:"room"},
  {id:"mb8",label:"Majestic Ballroom 8",short:"Majestic 8",f:1,x:365,y:745,w:90,h:55,k:"room"},
  {id:"mef",label:"Majestic East Foyer",short:"East Foyer",f:1,x:455,y:636,w:22,h:172,k:"foyer",vert:true},
  {id:"msf",label:"Majestic South Foyer",short:"Majestic South Foyer",f:1,x:80,y:808,w:398,h:36,k:"foyer"},
  {id:"rb1",label:"Royal Ballroom 1",short:"Royal 1",f:1,x:510,y:605,w:118,h:63,k:"room"},
  {id:"rb2",label:"Royal Ballroom 2",short:"Royal 2",f:1,x:510,y:668,w:118,h:67,k:"room"},
  {id:"rb3",label:"Royal Ballroom 3",short:"Royal 3",f:1,x:510,y:735,w:58,h:65,k:"room"},
  {id:"rb4",label:"Royal Ballroom 4",short:"Royal 4",f:1,x:568,y:735,w:60,h:65,k:"room"},
  {id:"silver",label:"Silver Office",short:"Silver Office",f:1,x:628,y:605,w:34,h:30,k:"room"},
  {id:"ref",label:"Royal East Foyer",short:"Royal East Foyer",f:1,x:632,y:640,w:56,h:150,k:"foyer",vert:true},
  {id:"rsf",label:"Royal South Foyer",short:"Royal South Foyer",f:1,x:478,y:802,w:122,h:42,k:"foyer"},
  {id:"porte",label:"Porte Cochere (entrance)",short:"Porte Cochere · Entrance",f:1,x:180,y:856,w:200,h:30,k:"outdoor"},
  {id:"magnolia",label:"Magnolia Courtyard",short:"Magnolia Courtyard",f:1,x:695,y:560,w:165,h:66,k:"outdoor"},
  // ---- Floor 1 · Conference Center North (King, Garden, Sabal, Veranda, Banyan)
  {id:"kb3",label:"King Ballroom 3",short:"King 3",f:1,x:380,y:262,w:110,h:158,k:"room"},
  {id:"kb1",label:"King Ballroom 1",short:"King 1",f:1,x:490,y:262,w:100,h:78,k:"room"},
  {id:"kb2",label:"King Ballroom 2",short:"King 2",f:1,x:490,y:340,w:100,h:80,k:"room"},
  {id:"ksf",label:"King Ballroom South Foyer",short:"King South Foyer",f:1,x:375,y:420,w:217,h:46,k:"foyer"},
  {id:"kef",label:"King East Foyer",short:"King East Foyer",f:1,x:592,y:255,w:42,h:340,k:"foyer",vert:true},
  {id:"bizc",label:"Business Center",short:"Business Ctr",f:1,x:528,y:472,w:62,h:18,k:"service"},
  {id:"g2",label:"Garden 2",short:"Garden 2",f:1,x:638,y:255,w:97,h:105,k:"room"},
  {id:"g1",label:"Garden 1",short:"Garden 1",f:1,x:735,y:255,w:97,h:105,k:"room"},
  {id:"gf",label:"Garden Foyer",short:"Garden Foyer",f:1,x:638,y:360,w:212,h:58,k:"foyer"},
  {id:"banyan",label:"Banyan",short:"Banyan",f:1,x:868,y:358,w:62,h:62,k:"room"},
  {id:"s3",label:"Sabal 3",short:"Sabal 3",f:1,x:690,y:420,w:49,h:48,k:"room"},
  {id:"s2",label:"Sabal 2",short:"Sabal 2",f:1,x:739,y:420,w:49,h:48,k:"room"},
  {id:"s1",label:"Sabal 1",short:"Sabal 1",f:1,x:788,y:420,w:49,h:48,k:"room"},
  {id:"sf",label:"Sabal Foyer",short:"Sabal Foyer",f:1,x:638,y:468,w:200,h:26,k:"foyer"},
  {id:"s7",label:"Sabal 7",short:"Sabal 7",f:1,x:638,y:494,w:50,h:50,k:"room"},
  {id:"s6",label:"Sabal 6",short:"Sabal 6",f:1,x:688,y:494,w:50,h:50,k:"room"},
  {id:"s5",label:"Sabal 5",short:"Sabal 5",f:1,x:738,y:494,w:50,h:50,k:"room"},
  {id:"s4",label:"Sabal 4",short:"Sabal 4",f:1,x:788,y:494,w:50,h:50,k:"room"},
  {id:"v2",label:"Veranda 2",short:"Veranda 2",f:1,x:698,y:112,w:52,h:93,k:"room"},
  {id:"v1",label:"Veranda 1",short:"Veranda 1",f:1,x:750,y:112,w:50,h:93,k:"room"},
  {id:"wc1",label:"Restrooms",short:"WC",f:1,x:58,y:808,w:22,h:16,k:"wc"},
  {id:"wc2",label:"Restrooms",short:"WC",f:1,x:602,y:800,w:28,h:30,k:"wc"},
  {id:"wc3",label:"Restrooms",short:"WC",f:1,x:534,y:520,w:54,h:34,k:"wc"},
  {id:"wc4",label:"Restrooms",short:"WC",f:1,x:700,y:205,w:45,h:30,k:"wc"},
  {id:"link1",label:"Corridor to Royal East Foyer",short:"",f:1,x:634,y:545,w:58,h:95,k:"foyer",deco:true},
  // ---- Floor 2 · Palmetto + Keys
  {id:"phall1",label:"Palmetto Foyer",short:"Palmetto Foyer",f:2,x:958,y:640,w:172,h:28,k:"foyer"},
  {id:"phall2",label:"Palmetto Foyer",short:"",f:2,x:1060,y:668,w:38,h:144,k:"foyer",deco:true},
  {id:"phall3",label:"Palmetto Foyer",short:"",f:2,x:900,y:795,w:160,h:17,k:"foyer",deco:true},
  {id:"p1",label:"Palmetto 1",short:"P1",f:2,x:960,y:583,w:41,h:57,k:"room"},
  {id:"p2",label:"Palmetto 2",short:"P2",f:2,x:1001,y:583,w:42,h:57,k:"room"},
  {id:"p3",label:"Palmetto 3",short:"P3",f:2,x:1043,y:583,w:44,h:57,k:"room"},
  {id:"p4",label:"Palmetto 4",short:"P4",f:2,x:1088,y:583,w:42,h:57,k:"room"},
  {id:"p11",label:"Palmetto 11",short:"P11",f:2,x:1017,y:668,w:40,h:72,k:"room"},
  {id:"p9",label:"Palmetto 9",short:"P9",f:2,x:960,y:745,w:47,h:50,k:"room"},
  {id:"p10",label:"Palmetto 10",short:"P10",f:2,x:1010,y:742,w:42,h:53,k:"room"},
  {id:"p5",label:"Palmetto 5",short:"P5",f:2,x:1100,y:668,w:65,h:48,k:"room"},
  {id:"p6",label:"Palmetto 6",short:"P6",f:2,x:1100,y:716,w:65,h:47,k:"room"},
  {id:"p7",label:"Palmetto 7",short:"P7",f:2,x:1100,y:763,w:65,h:47,k:"room"},
  {id:"gold",label:"Gold Office",short:"Gold Office",f:2,x:866,y:795,w:34,h:24,k:"room"},
  {id:"p8",label:"Palmetto 8",short:"P8",f:2,x:995,y:812,w:45,h:53,k:"room"},
  {id:"keys",label:"Keys Boardroom",short:"Keys",f:2,x:1045,y:812,w:45,h:53,k:"room"},
  {id:"pter",label:"Palmetto Terrace",short:"Terrace",f:2,x:1120,y:812,w:38,h:24,k:"outdoor"},
  {id:"wc5",label:"Restrooms",short:"WC",f:2,x:966,y:672,w:20,h:68,k:"wc",vert:true},
];

const MAP_AREAS = {
  all:   { label:"Whole conference center", vb:[40,98,1140,800] },
  south: { label:"Majestic + Royal · Floor 1", vb:[45,592,655,302] },
  north: { label:"King, Garden + Sabal · Floor 1", vb:[365,100,580,460] },
  f2:    { label:"Palmetto + Keys · Floor 2", vb:[855,572,318,300] },
};
function zoneArea(z){ return z.f===2?"f2":(z.y<555?"north":"south"); }
const ZONE_BY_ID = Object.fromEntries(MAP_ZONES.map(z=>[z.id,z]));
const ROOM_ALIASES = {
  "majestic ballroom (all)":["mb1","mb2","mb3","mb4","mcor","mb5","mb6","mb7","mb8"],
  "majestic corridor":["mcor"], "majestic east foyer":["mef"], "majestic south foyer":["msf"], "majestic west foyer":["mwf"],
  "south foyer area":["msf"], "foyers":["msf","rsf"], "common areas / foyers":["msf","rsf"], "majestic foyer":["msf"],
  "outdoors — outside majestic ballroom & foyer":["porte"], "porte cochere":["porte"],
  "royal east foyer":["ref"], "royal south foyer":["rsf"], "palmetto 1–3 (one each)":["p1","p2","p3"],
  "history library":["p11"], "keys boardroom":["keys"], "gold office":["gold"], "silver office":["silver"], "magnolia courtyard":["magnolia"],
  "king ballroom south foyer":["ksf"], "king east foyer":["kef"], "sabal foyer":["sf"], "garden foyer":["gf"], "banyan":["banyan"],
  "palmetto terrace":["pter"], "business center":["bizc"],
};
function roomZones(name){
  const n=String(name||"").trim().toLowerCase(); if(!n) return [];
  if(ROOM_ALIASES[n]) return ROOM_ALIASES[n];
  let m;
  if((m=n.match(/^majestic ballroom (\d)/))) return ["mb"+m[1]];
  if((m=n.match(/^royal ballroom (\d)/))) return ["rb"+m[1]];
  if((m=n.match(/^king ballroom (\d)/))) return ["kb"+m[1]];
  if((m=n.match(/^palmetto (\d+)/))) return ZONE_BY_ID["p"+m[1]]?["p"+m[1]]:[];
  if((m=n.match(/^sabal (\d)/))) return ["s"+m[1]];
  if((m=n.match(/^garden (\d)/))) return ["g"+m[1]];
  if((m=n.match(/^veranda (\d)/))) return ["v"+m[1]];
  if(n.includes("majestic")) return ["mb1","mb2","mb3","mb4","mcor","mb5","mb6","mb7","mb8"];
  return [];
}
/* Places outside the conference center. Numbers match the hotel's resort map. */
const RESORT_SPOTS = [
  { name:"Main Lobby & Valet", match:["hotel lobby","lobby bar","main lobby"], where:"Resort main entrance (#5 on the resort map). Front desk, valet, Turnberry News retail." },
  { name:"Hotel Lobby Bar", match:["hotel lobby bar"], where:"In the main lobby building (#5). Soff's Lounge (#11) is nearby." },
  { name:"Corsair Kitchen & Bar", match:["corsair"], where:"#9 on the resort map, by the golf courses. Corsair Lawn is #33." },
  { name:"Jenkins Suite", match:["jenkins"], where:"Hotel suite — get the room number from the Staff Office (Gold Office, Floor 2)." },
  { name:"Cascata Adult Pool", match:["cascata"], where:"#15 on the resort map." },
  { name:"Pools, Tidal Cove & beach", match:["pool / tidal","tidal cove","beach"], where:"Tidal Cove entrance is #16; Laguna, Oasis and lazy river #19–21." },
  { name:"Off-site (buses)", match:["offsite","off-site"], where:"305 Transportation coaches load at the Porte Cochere by the Conference Center entrance." },
  { name:"Golf courses + Pro Shop", match:["golf"], where:"Miller Course (#26) and Soffer Course (#27); Pro Shop is #29 and the starter booth #28 on the resort map." },
  { name:"Starbucks", match:["starbucks"], where:"#12 on the resort map, by Conference Center North." },
  { name:"FedEx Office / Business Center", match:["fedex","business center"], where:"#35 — inside the Conference Center, off the King East Foyer." },
];
function resortSpot(room){ const n=String(room||"").toLowerCase(); return RESORT_SPOTS.find(s=>s.match.some(m=>n.includes(m))); }
function todayISO(){ const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function nowHHMM(){ const d=new Date(); return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }
function convDates(schedule){ return Array.from(new Set(schedule.filter(e=>!e.ongoing&&e.date).map(e=>e.date))).sort(); }
function eventOnDay(e,day){ return e.ongoing ? (!e.ongoingDates||e.ongoingDates.length===0||e.ongoingDates.includes(day)) : e.date===day; }
function eventAt(e,day,t){ if(!eventOnDay(e,day)) return false; if(t==="all"||e.ongoing||e.allDay||!e.start) return true; const m=timeToMin(t); return timeToMin(e.start)<=m && m<(e.end?timeToMin(e.end):timeToMin(e.start)+60); }
const TIME_OPTS = Array.from({length:36},(_,i)=>{ const m=6*60+i*30; return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0"); });

function HotelMap({map,setMap,admin,schedule,focus,setFocus}){
  const dates = useMemo(()=>convDates(schedule),[schedule]);
  const today = todayISO(); const isLive = dates.includes(today);
  const [day,setDay]=useState(isLive?today:(dates.find(d=>d.endsWith("-05"))||dates[0]||""));
  const [time,setTime]=useState(isLive?"now":"all");
  const narrow = typeof window!=="undefined" && window.innerWidth<760;
  const [area,setArea]=useState(narrow?"south":"all");
  const [view,setView]=useState("plan"); // plan | resort | official
  const [sel,setSel]=useState(null); // {label, zones:[ids], room?}
  const [q,setQ]=useState("");
  const [tick,setTick]=useState(0);
  useEffect(()=>{ if(time!=="now") return; const t=setInterval(()=>setTick(x=>x+1),60000); return ()=>clearInterval(t); },[time]);
  const t = time==="now" ? nowHHMM() : time;

  /* Coming from another tab with a room in hand */
  useEffect(()=>{ if(!focus) return; const zs=roomZones(focus);
    if(zs.length){ setSel({label:focus, zones:zs, room:focus}); setView("plan"); setArea(a=> narrow ? zoneArea(ZONE_BY_ID[zs[0]]) : (a==="all"?"all":zoneArea(ZONE_BY_ID[zs[0]]))); }
    else { setView("resort"); setSel({label:focus, zones:[], room:focus}); }
  },[focus]);

  const inScope = useMemo(()=>schedule.filter(e=>eventAt(e,day,t)),[schedule,day,t,tick]);
  const zoneEvents = useMemo(()=>{ const m={}; inScope.forEach(e=>(e.rooms||[]).forEach(r=>roomZones(r).forEach(z=>{ (m[z]=m[z]||[]).push(e); }))); 
    Object.values(m).forEach(l=>l.sort((a,b)=>(a.ongoing?1:0)-(b.ongoing?1:0)||timeToMin(a.start)-timeToMin(b.start))); return m; },[inScope]);
  const elsewhere = useMemo(()=>inScope.filter(e=>(e.rooms||[]).length===0 || (e.rooms||[]).every(r=>roomZones(r).length===0)),[inScope]);
  const listed = useMemo(()=>{ const ql=q.trim().toLowerCase();
    const rows=[]; inScope.forEach(e=>{ const rooms=(e.rooms||[]).length?e.rooms:["(room TBD)"]; rooms.forEach(r=>rows.push({e,r})); });
    return rows.filter(({e,r})=>!ql||(e.name+" "+r+" "+(e.category||"")).toLowerCase().includes(ql))
      .sort((a,b)=>(a.e.ongoing?1:0)-(b.e.ongoing?1:0)||timeToMin(a.e.start)-timeToMin(b.e.start)||a.r.localeCompare(b.r)); },[inScope,q]);
  const roomHits = useMemo(()=>{ const ql=q.trim().toLowerCase(); if(ql.length<2) return [];
    const seen=new Set(); return MAP_ZONES.filter(z=>!z.deco&&z.k!=="wc"&&z.label.toLowerCase().includes(ql)&&!seen.has(z.label)&&seen.add(z.label)).slice(0,6); },[q]);

  const selSet = new Set(sel?.zones||[]);
  const selEventsDay = useMemo(()=>{ if(!sel) return []; const zs=new Set(sel.zones);
    return schedule.filter(e=>eventOnDay(e,day) && (e.rooms||[]).some(r=> sel.zones.length? roomZones(r).some(z=>zs.has(z)) : r===sel.room))
      .sort((a,b)=>(a.ongoing?1:0)-(b.ongoing?1:0)||timeToMin(a.start)-timeToMin(b.start)); },[sel,schedule,day]);
  const pick=(z)=>{ if(z.deco) return; setSel(s=> s&&s.zones.length===1&&s.zones[0]===z.id ? null : {label:z.label, zones:[z.id]}); };
  const vb = MAP_AREAS[area].vb;
  const zonesShown = MAP_ZONES.filter(z=> area==="all" || zoneArea(z)===area || (area==="south"&&z.id==="link1"));

  const timeLabel = time==="all" ? "all day" : time==="now" ? `right now (${fmtTime(t)})` : `at ${fmtTime(t)}`;
  const chip=(on)=>({background:on?C.deep:"#fff",color:on?"#fff":C.teal,border:`1px solid ${on?C.deep:C.line}`});

  return <div className="space-y-4">
    <SectionTitle sub="What's where — rooms light up with what's happening in them. Tap a room for its full day.">Map</SectionTitle>

    <Card>
      <div className="flex flex-wrap items-center gap-2">
        {dates.map(d=><button key={d} onClick={()=>{setDay(d); if(time==="now"&&d!==today) setTime("all");}} className="px-3 py-1.5 rounded-full text-sm font-semibold" style={chip(day===d)}>{fmtDateShort(d)} {Number(d.slice(8))}{d===today?" · Today":""}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-3">
        {isLive && day===today && <button onClick={()=>setTime("now")} className="px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5" style={chip(time==="now")}><Navigation size={13}/>Right now</button>}
        <button onClick={()=>setTime("all")} className="px-3 py-1.5 rounded-full text-sm font-semibold" style={chip(time==="all")}>All day</button>
        <select value={time==="all"||time==="now"?"":time} onChange={e=>setTime(e.target.value||"all")} className="px-3 py-1.5 rounded-full text-sm font-semibold outline-none" style={{...chip(time!=="all"&&time!=="now"),appearance:"auto"}}>
          <option value="">Pick a time…</option>{TIME_OPTS.map(o=><option key={o} value={o}>{fmtTime(o)}</option>)}
        </select>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full flex-1 min-w-[200px]" style={{background:"#fff",border:`1px solid ${C.line}`}}><Search size={14} style={{color:C.muted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a room or event…" className="outline-none text-sm flex-1 bg-transparent"/>{q&&<button onClick={()=>setQ("")}><X size={13} style={{color:C.muted}}/></button>}</div>
      </div>
      {roomHits.length>0 && <div className="flex flex-wrap gap-2 mt-2">{roomHits.map(z=><button key={z.id} onClick={()=>{ const zs=MAP_ZONES.filter(x=>x.label===z.label).map(x=>x.id); setSel({label:z.label,zones:zs}); setView("plan"); if(area!=="all"||narrow) setArea(zoneArea(z)); }} className="px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1" style={{background:C.goldSoft,color:C.goldInk}}><MapPin size={11}/>{z.label} · Floor {z.f}</button>)}</div>}
    </Card>

    <div className="flex flex-wrap items-center gap-1 rounded-lg p-1" style={{background:C.chip,width:"fit-content",maxWidth:"100%"}}>
      {[["plan","Conference Center"],["resort","Around the resort"],["official","Hotel's floor plan"]].map(([id,l])=><button key={id} onClick={()=>setView(id)} className="px-3 py-1.5 rounded-md text-sm font-semibold whitespace-nowrap" style={{background:view===id?"#fff":"transparent",color:C.teal,boxShadow:view===id?"0 1px 2px #0002":"none"}}>{l}</button>)}
    </div>

    {view==="plan" && <div className="grid gap-4 lg:grid-cols-[1fr_340px] items-start">
      <div className="min-w-0"><Card pad={false}>
        <div className="flex gap-1.5 px-4 pt-4 overflow-x-auto">
          {Object.entries(MAP_AREAS).map(([id,a])=><button key={id} onClick={()=>setArea(id)} className="px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap" style={chip(area===id)}>{a.label}</button>)}
        </div>
        <div className="overflow-auto px-2 pb-2 pt-1" style={{WebkitOverflowScrolling:"touch"}}>
          <svg viewBox={vb.join(" ")} style={{width:"100%",minWidth:area==="f2"?300:Math.min(vb[2],area==="all"?900:640),maxWidth:area==="all"?"none":(area==="f2"?560:860),margin:"0 auto",display:"block"}} role="img" aria-label={`Conference Center map, ${timeLabel}`}>
            <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#c9d6c0" strokeWidth="2"/></pattern></defs>
            {area==="all" && <>
              <text x={60} y={590} fontFamily={HEAD} fontSize="13" fontWeight="800" fill={C.muted} letterSpacing="2">FLOOR 1</text>
              <text x={960} y={566} fontFamily={HEAD} fontSize="13" fontWeight="800" fill={C.muted} letterSpacing="2">FLOOR 2</text>
              <line x1={935} y1={560} x2={935} y2={890} stroke={C.line} strokeDasharray="4 4"/>
            </>}
            {zonesShown.map(z=>{ const evs=zoneEvents[z.id]||[]; const busy=evs.length>0; const on=selSet.has(z.id);
              const ongoingOnly=busy&&evs.every(e=>e.ongoing);
              const fill = z.k==="wc"?"#e3ecea": busy ? (ongoingOnly?C.seafoam:C.teal) : z.k==="outdoor"?"url(#hatch)": z.k==="foyer"?"#eef3f2": z.k==="service"?"#f1f4f3":"#ffffff";
              const txt = busy&&!ongoingOnly?"#fff":C.ink;
              const fs = Math.max(7.5, Math.min(11, z.w/7));
              const lines=[]; const maxCh=Math.floor((z.vert?z.h:z.w)/ (fs*0.56));
              const clip=(s)=> s.length>maxCh ? s.slice(0,Math.max(3,maxCh-1))+"…" : s;
              if(z.k==="wc") lines.push({t:"WC",b:true});
              else if(z.short){ lines.push({t:clip(z.short),b:true}); if(busy && !z.vert && z.h>=40){ lines.push({t:clip(evs[0].name)}); if(evs.length>1 && z.h>=62) lines.push({t:`+${evs.length-1} more`}); } }
              const cx=z.x+z.w/2, cy=z.y+z.h/2;
              return <g key={z.id} onClick={()=>pick(z)} style={{cursor:z.deco?"default":"pointer"}}>
                <title>{z.label}{busy?" — "+evs.map(e=>e.name).join(" · "):""}</title>
                <rect x={z.x} y={z.y} width={z.w} height={z.h} rx={z.k==="room"?3:2} fill={fill} stroke={on?C.gold:(z.k==="outdoor"?C.sage:"#9fb8b6")} strokeWidth={on?3.5:0.9} strokeDasharray={z.k==="outdoor"?"4 3":undefined}/>
                {lines.length>0 && <text x={cx} y={cy-(lines.length-1)*fs*0.62} textAnchor="middle" dominantBaseline="middle" fontFamily={HEAD} fill={z.k==="outdoor"&&!busy?C.nile:txt} transform={z.vert?`rotate(-90 ${cx} ${cy})`:undefined} style={{pointerEvents:"none"}}>
                  {lines.map((l,i)=><tspan key={i} x={cx} dy={i===0?0:fs*1.25} fontSize={l.b?fs:fs*0.88} fontWeight={l.b?700:500} opacity={l.b||!busy?1:0.92}>{l.t}</tspan>)}
                </text>}
              </g>; })}
            {(area==="all"||area==="f2") && <g style={{pointerEvents:"none"}}><circle cx={883} cy={784} r={8} fill={C.gold}/><text x={883} y={785} textAnchor="middle" dominantBaseline="middle" fontSize="10" fontWeight="800" fill={C.deep}>★</text><text x={883} y={832} textAnchor="middle" fontFamily={HEAD} fontSize="8.5" fontWeight="700" fill={C.goldInk}>Staff Office</text></g>}
            {(area==="all"||area==="south") && <g style={{pointerEvents:"none"}}><path d="M 168 896 L 168 874" stroke={C.goldInk} strokeWidth="2.5"/><polygon points="161,876 175,876 168,866" fill={C.goldInk}/></g>}
          </svg>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 px-4 pb-4 text-[11px]" style={{color:C.muted}}>
          <span className="flex items-center gap-1.5"><span style={{width:12,height:12,borderRadius:3,background:C.teal,display:"inline-block"}}/>In use {timeLabel}</span>
          <span className="flex items-center gap-1.5"><span style={{width:12,height:12,borderRadius:3,background:C.seafoam,display:"inline-block"}}/>Open all convention</span>
          <span className="flex items-center gap-1.5"><span style={{width:12,height:12,borderRadius:3,background:"#fff",border:"1px solid #9fb8b6",display:"inline-block"}}/>Free</span>
          <span className="flex items-center gap-1.5"><span style={{width:12,height:12,borderRadius:3,background:"#eef3f2",border:"1px solid #9fb8b6",display:"inline-block"}}/>Foyer / hallway</span>
          <span className="flex items-center gap-1.5"><span style={{color:C.goldInk,fontWeight:800}}>★</span>Staff Office (Gold Office)</span>
          <span className="flex items-center gap-1.5"><span style={{color:C.goldInk,fontWeight:800}}>▲</span>Conference Center entrance</span>
        </div>
      </Card></div>

      <div className="space-y-4">
        {sel && <Card style={{borderColor:C.gold,borderWidth:2}}>
          <div className="flex items-start justify-between gap-2">
            <div><div className="text-[11px] font-bold uppercase tracking-wide" style={{color:C.goldInk}}>{sel.zones.length?`Floor ${ZONE_BY_ID[sel.zones[0]].f}`:"Around the resort"} · {fmtDateShort(day)} {Number(day.slice(8))}</div>
              <h3 className="font-bold text-lg leading-tight" style={{fontFamily:HEAD,color:C.teal}}>{sel.label}</h3></div>
            <button onClick={()=>{setSel(null); setFocus&&setFocus(null);}}><X size={18} style={{color:C.muted}}/></button>
          </div>
          {!sel.zones.length && resortSpot(sel.room) && <p className="text-sm mt-2" style={{color:C.muted}}>{resortSpot(sel.room).where}</p>}
          <div className="mt-3 space-y-2">
            {selEventsDay.length===0 && <p className="text-sm" style={{color:C.muted}}>Nothing scheduled here this day.</p>}
            {selEventsDay.map(e=>{ const live=eventAt(e,day,t)&&time!=="all"; return <div key={e.id} className="rounded-lg px-3 py-2" style={{background:live?C.goldSoft:C.chip}}>
              <div className="text-xs font-semibold flex items-center gap-1.5" style={{color:live?C.goldInk:C.muted}}>{live&&<span className="inline-block w-2 h-2 rounded-full" style={{background:C.goldInk}}/>}{e.ongoing?"Open all day":e.allDay?"All day":fmtRange(e.start,e.end)}{live?" · happening now":""}</div>
              <div className="text-sm font-semibold" style={{color:C.ink}}>{e.name}</div>
              {(e.setup||(e.assignees||[]).length>0) && <div className="text-xs mt-0.5" style={{color:C.muted}}>{e.setup?`Setup: ${e.setup}`:""}{e.setup&&(e.assignees||[]).length?" · ":""}{(e.assignees||[]).length?`Staff: ${e.assignees.join(", ")}`:""}</div>}
            </div>; })}
          </div>
        </Card>}

        <Card>
          <h3 className="font-bold text-sm mb-1" style={{fontFamily:HEAD,color:C.teal}}>What's where {timeLabel}</h3>
          <p className="text-xs mb-3" style={{color:C.muted}}>{fmtDate(day)} · tap a line to find it on the map</p>
          {listed.length===0 && <p className="text-sm" style={{color:C.muted}}>{q?"No matches.":"Nothing scheduled at this time."}</p>}
          <div className="space-y-1 max-h-[520px] overflow-auto -mx-1 px-1">
            {listed.map(({e,r},i)=>{ const zs=roomZones(r); const spot=!zs.length&&resortSpot(r);
              return <button key={e.id+r+i} onClick={()=>{ if(zs.length){ setSel({label:r,zones:zs,room:r}); setView("plan"); if(area!=="all"||narrow) setArea(zoneArea(ZONE_BY_ID[zs[0]])); } else { setSel({label:r,zones:[],room:r}); } }} className="w-full text-left rounded-lg px-2.5 py-2 flex items-start gap-2.5 hover:bg-gray-50">
                <span className="text-[11px] font-semibold w-[62px] flex-shrink-0 pt-0.5" style={{color:C.muted}}>{e.ongoing||e.allDay?"All day":fmtTime(e.start)}</span>
                <span className="flex-1 min-w-0"><span className="block text-sm font-semibold leading-snug" style={{color:C.ink}}>{e.name}</span>
                  <span className="text-xs flex items-center gap-1" style={{color:zs.length?C.nile:C.muted}}><MapPin size={11}/>{r}{zs.length?` · Floor ${ZONE_BY_ID[zs[0]].f}`:spot?" · see Around the resort":""}</span></span>
              </button>; })}
          </div>
        </Card>
      </div>
    </div>}

    {view==="resort" && <div className="grid gap-4 lg:grid-cols-[1fr_360px] items-start">
      <Card><img src="/maps/resort-map.png" alt="JW Marriott Turnberry resort map" className="w-full rounded-lg" style={{border:`1px solid ${C.line}`}}/>
        <p className="text-xs mt-2" style={{color:C.muted}}>Hotel's resort map (April 2026). The Conference Center is #31 (North) and #32 (South), entrance at the bottom right.</p></Card>
      <div className="space-y-3">
        {sel && !sel.zones.length && <Card style={{borderColor:C.gold,borderWidth:2}}><h3 className="font-bold" style={{fontFamily:HEAD,color:C.teal}}>{sel.label}</h3>
          <p className="text-sm mt-1" style={{color:C.muted}}>{resortSpot(sel.room)?.where||"Not on the conference center plan — check the event details or ask the Staff Office."}</p>
          {selEventsDay.map(e=><div key={e.id} className="text-sm mt-2"><b>{e.ongoing||e.allDay?"All day":fmtRange(e.start,e.end)}</b> · {e.name}</div>)}</Card>}
        <Card><h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>Places outside the Conference Center</h3>
          <div className="space-y-2.5">{RESORT_SPOTS.map(s=><div key={s.name}><div className="text-sm font-semibold">{s.name}</div><div className="text-xs" style={{color:C.muted}}>{s.where}</div></div>)}</div></Card>
      </div>
    </div>}

    {view==="official" && <Card>
      <img src={map.imageUrl&&map.imageUrl!=="/floorplan-seed.png"?map.imageUrl:"/maps/conference-center.png"} alt="JW Marriott Turnberry Conference Center floor plan" className="w-full rounded-lg" style={{border:`1px solid ${C.line}`}}/>
      {map.note && <p className="text-sm mt-3" style={{color:C.muted}}>{map.note}</p>}
      {admin && <HotelMapAdmin map={map} setMap={setMap}/>}
    </Card>}
  </div>;
}
function HotelMapAdmin({map,setMap}){
  const fileRef=useRef(); const [uploading,setUploading]=useState(false);
  const onFile=async(file)=>{ setUploading(true); const url = await uploadMapImage(file); setUploading(false); if(url) setMap({...map, imageUrl:url},"Replaced the hotel floor plan image"); else alert("Upload failed — check your connection and try again."); };
  return <div className="mt-4 pt-4 space-y-3" style={{borderTop:`1px solid ${C.line}`}}>
    <div className="flex items-center gap-3 flex-wrap">
      <button onClick={()=>fileRef.current.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}>{uploading?<Loader2 size={15} className="animate-spin"/>:<Upload size={15}/>}Replace floor plan image</button>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e=>{ if(e.target.files[0]) onFile(e.target.files[0]); }}/>
      {map.imageUrl && map.imageUrl!=="/floorplan-seed.png" && <button onClick={()=>setMap({...map,imageUrl:""},"Reset the hotel floor plan image")} className="text-xs font-semibold" style={{color:C.neg}}>Use the built-in plan</button>}
    </div>
    <textarea value={map.note||""} onChange={e=>setMap({...map,note:e.target.value})} placeholder="Notes under the floor plan" rows={2} className="w-full text-sm px-3 py-2 rounded-md outline-none" style={{border:`1px solid ${C.line}`}}/>
    <p className="text-[11px]" style={{color:C.muted}}>Rooms on the interactive map light up from each event's Room(s) field — keep using the room names in the event editor.</p>
  </div>;
}

/* ============================== FAQ ================================== */
function Faq({faq,setFaq,admin}){
  const [q,setQ]=useState(""); const [adding,setAdding]=useState(false);
  const filtered = faq.filter(f=>q===""||f.q.toLowerCase().includes(q.toLowerCase())||f.a.toLowerCase().includes(q.toLowerCase()));
  const patch=(id,field,v)=> setFaq(faq.map(f=>f.id===id?{...f,[field]:v}:f));
  const del=(id)=> setFaq(faq.filter(f=>f.id!==id));
  const add=(item)=>{ setFaq([...faq,{id:uid("f"),...item}]); setAdding(false); };
  return <div className="space-y-5">
    <SectionTitle sub="Scenario-based answers staff can search fast, on their phone" right={admin && <button onClick={()=>setAdding(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add FAQ</button>}>What do I do if…</SectionTitle>
    <div className="flex items-center gap-2 px-3 py-2 rounded-md" style={{background:"#fff",border:`1px solid ${C.line}`,maxWidth:360}}><Search size={15} style={{color:C.muted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search a scenario…" className="outline-none text-sm flex-1"/></div>
    <div className="space-y-2">{filtered.map(f=><Card key={f.id}>
      {!admin ? <><div className="font-semibold text-sm flex items-center gap-2"><HelpCircle size={15} style={{color:C.goldInk}}/>{f.q}</div><div className="text-sm mt-2" style={{color:C.muted}}>{f.a}</div></>
      : <div className="space-y-2">
          <div className="flex items-center gap-2"><TxtCell value={f.q} onChange={v=>patch(f.id,"q",v)} w={420}/><button onClick={()=>del(f.id)} style={{color:C.muted}}><Trash2 size={14}/></button></div>
          <textarea value={f.a} onChange={e=>patch(f.id,"a",e.target.value)} rows={2} className="w-full text-sm px-3 py-2 rounded-md outline-none" style={{border:`1px solid ${C.line}`}}/>
        </div>}
    </Card>)}</div>
    {adding && <FaqModal onClose={()=>setAdding(false)} onSave={add}/>}
  </div>;
}
function FaqModal({onClose,onSave}){
  const [q,setQ]=useState(""); const [a,setA]=useState("");
  return <div className="fixed inset-0 flex items-center justify-center px-4" style={{background:"#00000066",zIndex:50}}>
    <Card style={{maxWidth:440,width:"100%"}}>
      <div className="flex items-center justify-between mb-3"><h3 className="font-semibold" style={{fontFamily:"Montserrat,sans-serif"}}>Add FAQ item</h3><button onClick={onClose}><X size={18} style={{color:C.muted}}/></button></div>
      <Field label="Scenario / question"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="e.g. A guest needs a wheelchair" className="w-full mb-3 px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
      <Field label="Answer"><textarea value={a} onChange={e=>setA(e.target.value)} rows={3} className="w-full mb-3 px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`}}/></Field>
      <button onClick={()=>onSave({q,a})} className="w-full py-2.5 rounded-md text-white font-semibold text-sm" style={{background:C.deep}}>Add</button>
    </Card>
  </div>;
}

/* ============================== BUDGET (full Budget Hub, rolled in) ============================== */
/* ============================== one-time budget update (see src/budgetPatch.js) ============================== */
function BudgetPatchBanner({expenses,setExpenses,income,setIncome,tracker,setTracker,settings}){
  const [meta,setMeta]=useState(null);
  const [open,setOpen]=useState(true);
  useEffect(()=>{ (async()=>{ setMeta((await sget(KEYS.meta))||{}); })(); },[]);
  const previews=useMemo(()=>Object.fromEntries(BUDGET_PATCHES.map(p=>[p.id,p.preview(expenses,income,tracker,(r)=>effEstimated(r,settings))])),[expenses,income,tracker,settings]);
  if(!meta || !open) return null;
  const patch=nextPatch(BUDGET_PATCHES, meta, p=>previews[p.id].pending);
  if(!patch) return null;
  const preview=previews[patch.id], BUDGET_PATCH_ID=patch.id, BUDGET_PATCH_LABEL=patch.label;
  const tone={ "change":C.nile, "already done":C.pos, "not found":C.warn };
  const sgn=(n)=>(n>=0?"+":"")+usd(n);
  const apply=async()=>{
    setExpenses(preview.nextExpenses, `Applied ${BUDGET_PATCH_LABEL} — expenses`);
    setIncome(preview.nextIncome, `Applied ${BUDGET_PATCH_LABEL} — income`);
    if(preview.nextTracker && setTracker) setTracker(preview.nextTracker, `Applied ${BUDGET_PATCH_LABEL} — expense tracker`);
    const fresh=(await sget(KEYS.meta))||{};
    const m={...fresh, appliedPatches:[...(fresh.appliedPatches||[]), BUDGET_PATCH_ID]};
    await sset(KEYS.meta,m); setMeta(m);
  };
  return <Card style={{borderColor:C.gold,background:C.goldSoft}}>
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div>
        <h3 className="font-semibold" style={{fontFamily:"Montserrat,sans-serif"}}>{BUDGET_PATCH_LABEL}: {preview.pending} change{preview.pending===1?"":"s"} ready</h3>
        <p className="text-xs mt-0.5" style={{color:C.muted}}>{patch.blurb}</p>
        <p className="text-sm mt-2"><b>Effect on the convention budget:</b> expense {sgn(preview.delta.expense)} · income {sgn(preview.delta.income)} · <b style={{color:preview.delta.net>=0?C.pos:C.neg}}>net {sgn(preview.delta.net)}</b></p>
      </div>
      <div className="flex gap-2">
        <button onClick={()=>setOpen(false)} className="px-3 py-2 rounded-md text-sm font-semibold" style={{border:`1px solid ${C.line}`,background:"#fff"}}>Not now</button>
        <button onClick={apply} className="px-3 py-2 rounded-md text-sm font-semibold text-white" style={{background:C.deep}}>Apply to live budget</button>
      </div>
    </div>
    <ul className="mt-3 space-y-1">
      {preview.log.map(l=><li key={l.n} className="flex items-center gap-2 text-sm"><span className="w-5 text-right" style={{color:C.muted}}>{l.n}.</span><Pill text={l.status} color={tone[l.status]}/><span>{l.label}</span></li>)}
    </ul>
  </Card>;
}

function BudgetSection({expenses,setExpenses,income,setIncome,settings,setSettings,sponsors,setSponsors,audit,tracker,setTracker,editor,headcount,funds,setFunds,fin,setFin}){
  const [sub,setSub]=useState("overview");
  const SUBS=[{id:"overview",label:"Overview"},{id:"budget",label:"Budget"},{id:"tracker",label:"Expense Tracker"},{id:"gl",label:"By GL"},{id:"finance",label:"Finance & Monthly Report"},{id:"income",label:"Income"},{id:"foundation",label:"Foundation"},{id:"housing",label:"Housing"},{id:"cashflow",label:"Cash Flow"},{id:"chapters",label:"Chapter Funds"},{id:"activity",label:"Activity"}];
  return <div className="space-y-5">
    <div className="flex items-center rounded-md overflow-x-auto max-w-full w-fit" style={{border:`1px solid ${C.line}`}}>
      {SUBS.map(s=><button key={s.id} onClick={()=>setSub(s.id)} className="px-4 py-2 text-sm font-semibold whitespace-nowrap" style={{background:sub===s.id?C.deep:"#fff",color:sub===s.id?"#fff":C.ink}}>{s.label}</button>)}
    </div>
    {sub!=="chapters" && <BudgetPatchBanner expenses={expenses} setExpenses={setExpenses} income={income} setIncome={setIncome} tracker={tracker} setTracker={setTracker} settings={settings}/>}
    {sub==="chapters" && <ChapterFunds funds={funds} setFunds={setFunds}/>}
    {sub==="overview" && <BudgetOverview expenses={expenses} income={income} tracker={tracker} settings={settings} setSettings={setSettings} sponsors={sponsors} headcount={headcount} go={setSub}/>}
    {sub==="budget" && <Budget expenses={expenses} setExpenses={setExpenses} settings={settings} setSettings={setSettings} editor={editor} tracker={tracker}/>}
    {sub==="tracker" && <Tracker tracker={tracker} setTracker={setTracker} expenses={expenses} settings={settings} closes={(fin&&fin.closes)||{}}/>}
    {sub==="finance" && <Finance expenses={expenses} income={income} setIncome={setIncome} tracker={tracker} setTracker={setTracker} settings={settings} fin={fin} setFin={setFin} editor={editor} go={setSub}/>}
    {sub==="gl" && <GLView expenses={expenses} setExpenses={setExpenses} tracker={tracker} settings={settings} go={setSub}/>}
    {sub==="income" && <Income income={income} setIncome={setIncome} sponsors={sponsors} setSponsors={setSponsors} headcount={headcount}/>}
    {sub==="foundation" && <Foundation expenses={expenses} income={income} setIncome={setIncome} settings={settings} tracker={tracker}/>}
    {sub==="housing" && <Housing expenses={expenses} income={income} settings={settings} tracker={tracker}/>}
    {sub==="cashflow" && <CashFlow expenses={expenses} income={income} sponsors={sponsors} settings={settings} tracker={tracker}/>}
    {sub==="activity" && <Activity audit={audit} expenses={expenses} setExpenses={setExpenses} editor={editor}/>}
  </div>;
}

/* ============================== CHAPTER FUNDS (admin) ===================== */
/* Per open chapter: delegate allotment, delegates registered, and whether the Chapter
   Leadership Fund can cover travel + where the grant request stands. Admin only — stored
   under its own key, which row-level security limits to admins. Rows arrive through a
   one-time CSV import (Apply banner), never from the code. */
const CF_RO = ["chapter","institution","chapter_status","fund_accounts","run_by","agreement_status","travel_available","fund_notes"];
const CF_EDIT = ["membership_jan2027","delegate_allotment","delegates_registered","approx_balance_nov30","available_for_grants","grant_request_status","grant_amount_approved","flights_booked_via","notes"];
const CF_MONEY = ["approx_balance_nov30","available_for_grants","grant_amount_approved"];
const CF_NUM = ["membership_jan2027","delegate_allotment","delegates_registered",...CF_MONEY];
const GRANT_STATUSES = ["Not started","Requested","Approved","Denied","Paid"];
const FLIGHT_OPTS = ["Not booked","Navan (HQ)","Chapter"];
const CF_PATCH_ID = "chapterfunds-2026-12-02";
const CF_SOURCE = "Courtney's Chapter Leadership Fund report, 12/2/26 (open chapters + colonies)";
function autoAllot(m){ const n=Number(m); if(!(n>0)) return null; return n<=50?1:n<=99?2:3; }
function cfAllot(r){ return (r.delegate_allotment!==null&&r.delegate_allotment!==undefined&&r.delegate_allotment!=="") ? Number(r.delegate_allotment) : (autoAllot(r.membership_jan2027)||0); }
function cfOutstanding(r){ return /agreement outstanding/i.test(r.travel_available||""); }
function cfNum(v){ if(v===null||v===undefined) return null; const s=String(v).replace(/[$,\s]/g,""); if(s==="") return null; const n=Number(s); return isFinite(n)?n:null; }
function parseChapterCSV(text, keepMoney){
  const rows=parseCSV(text.replace(/^﻿/,"")).filter(r=>r.some(c=>String(c).trim()!==""));
  if(rows.length<2) return { error:"That file has no rows." };
  const head=rows[0].map(h=>String(h).trim().toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,""));
  if(!head.includes("chapter")) return { error:"Couldn't find a \"chapter\" column — is this Chapter_Funds_Open_Chapters.csv?" };
  const out=rows.slice(1).map((r,i)=>{ const o={id:"cf"+i}; head.forEach((h,j)=>{ if([...CF_RO,...CF_EDIT].includes(h)) o[h]=String(r[j]??"").trim(); });
    CF_NUM.forEach(k=>{ o[k]=cfNum(o[k]); });
    if(!keepMoney) CF_MONEY.forEach(k=>{ o[k]=null; });
    if(!GRANT_STATUSES.includes(o.grant_request_status)) o.grant_request_status="Not started";
    if(!FLIGHT_OPTS.includes(o.flights_booked_via)) o.flights_booked_via= /navan|hq/i.test(o.flights_booked_via||"")?"Navan (HQ)": /chapter/i.test(o.flights_booked_via||"")?"Chapter":"Not booked";
    if(o.delegate_allotment!==null && o.delegate_allotment===autoAllot(o.membership_jan2027)) o.delegate_allotment=null; // keep auto unless it truly differs
    o.notes=o.notes||""; return o; }).filter(o=>o.chapter);
  const missing=[...CF_RO,...CF_EDIT].filter(k=>!head.includes(k));
  return { rows:out, missing };
}

function ChapterFundsImport({funds,setFunds,securityLive}){
  const [meta,setMeta]=useState(null); const [preview,setPreview]=useState(null); const [err,setErr]=useState(""); const fileRef=useRef();
  useEffect(()=>{ (async()=>{ setMeta((await sget(KEYS.meta))||{}); })(); },[]);
  const applied=(meta?.appliedPatches||[]).includes(CF_PATCH_ID);
  const hasRows=(funds?.rows||[]).length>0;
  if(!meta || (applied && hasRows && !preview)) return null;
  const onFile=(f)=>{ const rd=new FileReader(); rd.onload=()=>{ const res=parseChapterCSV(String(rd.result||""), securityLive===true); if(res.error){ setErr(res.error); setPreview(null); } else { setErr(""); setPreview({...res, name:f.name}); } }; rd.readAsText(f); };
  const apply=async()=>{
    /* Re-import keeps anything already typed into the editable columns. */
    const old=Object.fromEntries((funds?.rows||[]).map(r=>[r.chapter.toLowerCase(),r]));
    const rows=preview.rows.map(r=>{ const o=old[r.chapter.toLowerCase()]; if(!o) return r; const keep={}; CF_EDIT.forEach(k=>{ if(o[k]!==null&&o[k]!==undefined&&o[k]!==""&&o[k]!=="Not started"&&o[k]!=="Not booked") keep[k]=o[k]; }); return {...r,...keep,id:o.id}; });
    setFunds({ rows, importedAt:Date.now(), source:CF_SOURCE, file:preview.name }, `Imported Chapter Funds: ${rows.length} chapters from ${preview.name}`);
    const fresh=(await sget(KEYS.meta))||{}; const m={...fresh, appliedPatches:Array.from(new Set([...(fresh.appliedPatches||[]), CF_PATCH_ID]))}; await sset(KEYS.meta,m); setMeta(m); setPreview(null);
  };
  const hq=preview?preview.rows.filter(r=>/hq/i.test(r.run_by)).length:0, out=preview?preview.rows.filter(cfOutstanding).length:0;
  return <Card style={{borderColor:C.gold,background:C.goldSoft}}>
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div>
        <h3 className="font-semibold" style={{fontFamily:HEAD}}>Chapter Funds import (Dec 2, 2026){preview?`: ${preview.rows.length} chapters ready`:""}</h3>
        <p className="text-xs mt-0.5" style={{color:C.muted}}>Choose <b>Chapter_Funds_Open_Chapters.csv</b> ({CF_SOURCE}). The file is read on this computer and saved only to the Hub's admin-only data — it never goes into the code. Nothing saves until you apply. Re-importing keeps what you've typed in the editable columns.</p>
      </div>
      <div className="flex gap-2">
        <button onClick={()=>fileRef.current.click()} className="px-3 py-2 rounded-md text-sm font-semibold flex items-center gap-1.5" style={{border:`1px solid ${C.line}`,background:"#fff"}}><Upload size={14}/>{preview?"Choose a different file":"Choose CSV"}</button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={e=>{ if(e.target.files[0]) onFile(e.target.files[0]); e.target.value=""; }}/>
        {preview && <button onClick={apply} className="px-3 py-2 rounded-md text-sm font-semibold text-white" style={{background:C.deep}}>Apply to live data</button>}
      </div>
    </div>
    {err && <div className="text-sm mt-2" style={{color:C.neg}}>{err}</div>}
    {securityLive===false && <div className="text-xs mt-2 font-semibold" style={{color:C.neg}}>Sign-in security isn't live yet (Hub data is still readable without a sign-in), so balance and grant amounts are left out of this import. Run the Dec 2026 SQL, then re-import to add them.</div>}
    {preview && <ul className="mt-3 text-sm space-y-0.5">
      <li>• <b>{preview.rows.length}</b> chapters/colonies · <b>{hq}</b> HQ-run · <b>{out}</b> with agreement outstanding</li>
      <li>• Delegate allotment auto-calculated from Jan 2027 membership (≤50 = 1, 51–99 = 2, 100+ = 3) where the file doesn't override it</li>
      {preview.missing.length>0 && <li style={{color:C.warn}}>• Columns not in the file (left blank): {preview.missing.join(", ")}</li>}
    </ul>}
  </Card>;
}

function ChapterFunds({funds,setFunds}){
  const rows=funds?.rows||[];
  const [runBy,setRunBy]=useState("All"); const [gs,setGs]=useState("All"); const [outOnly,setOutOnly]=useState(false); const [regOnly,setRegOnly]=useState(false); const [q,setQ]=useState("");
  const [securityLive,setSecurityLive]=useState(null);
  useEffect(()=>{ anonCanRead(KEYS.exp).then(exposed=>setSecurityLive(!exposed)); },[]);
  const patch=(id,f,v)=> setFunds({...funds, rows:rows.map(r=>r.id===id?{...r,[f]:v}:r)});
  const filtered=rows.filter(r=>(runBy==="All"||new RegExp(runBy,"i").test(r.run_by||""))&&(gs==="All"||r.grant_request_status===gs)&&(!outOnly||cfOutstanding(r))&&(!regOnly||(r.delegates_registered||0)>0)
    &&(!q||(r.chapter+" "+r.institution).toLowerCase().includes(q.toLowerCase())));
  const sum=(list,f)=>list.reduce((a,r)=>a+(Number(f(r))||0),0);
  const hqNeeding=rows.filter(r=>/hq/i.test(r.run_by||"")&&!["Requested","Approved","Paid"].includes(r.grant_request_status)).length;
  const exportCSV=()=>{ const cols=[...CF_RO,...CF_EDIT]; const lines=[cols.join(","),...filtered.map(r=>cols.map(c=>csvCell(c==="delegate_allotment"?cfAllot(r):r[c])).join(","))];
    downloadFile(lines.join("\n"), `chapter_funds_${todayISO()}.csv`, "text/csv"); };
  const moneyOff = securityLive===false;
  const th="px-2.5 py-2 text-left text-[10px] uppercase tracking-wide whitespace-nowrap";
  return <div className="space-y-4">
    <SectionTitle sub="Open chapters and colonies: delegate allotment, who's registered, and whether the Chapter Leadership Fund covers travel. Admin only.">Chapter Funds</SectionTitle>
    <ChapterFundsImport funds={funds} setFunds={setFunds} securityLive={securityLive}/>
    {rows.length===0 ? <Card><p className="text-sm" style={{color:C.muted}}>No chapter data yet — import the CSV above.</p></Card> : <>
    <div className="grid gap-3 grid-cols-2 md:grid-cols-5">
      <Kpi label="Chapters" value={filtered.length} sub={filtered.length!==rows.length?`of ${rows.length}`:"open + colonies"} tone={C.teal}/>
      <Kpi label="Delegate allotment" value={sum(filtered,cfAllot)} tone={C.nile}/>
      <Kpi label="Delegates registered" value={sum(filtered,r=>r.delegates_registered)} sub={`${pct(sum(filtered,r=>r.delegates_registered)/Math.max(1,sum(filtered,cfAllot)))} of allotment`} tone={C.nile}/>
      <Kpi label="Grants approved" value={moneyOff?"—":usd(sum(filtered,r=>r.grant_amount_approved))} tone={C.goldInk}/>
      <Kpi label="HQ-run needing request" value={hqNeeding} sub={`of ${rows.filter(r=>/hq/i.test(r.run_by||"")).length} HQ-run · combined HQ request`} tone={hqNeeding?C.neg:C.pos}/>
    </div>
    {moneyOff && <div className="text-xs px-3 py-2 rounded-md" style={{background:"#fdf0ea",color:C.neg}}>Balance and grant amounts are locked until sign-in security is live.</div>}
    <Card>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md flex-1 min-w-[180px]" style={{border:`1px solid ${C.line}`}}><Search size={14} style={{color:C.muted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Chapter or school…" className="outline-none text-sm flex-1"/></div>
        <Select value={runBy} onChange={setRunBy} options={["All","ACB","HQ"]} w={90}/>
        <Select value={gs} onChange={setGs} options={["All",...GRANT_STATUSES]} w={130}/>
        <label className="text-xs flex items-center gap-1.5"><input type="checkbox" checked={outOnly} onChange={e=>setOutOnly(e.target.checked)} style={{accentColor:C.deep}}/>Agreement outstanding</label>
        <label className="text-xs flex items-center gap-1.5"><input type="checkbox" checked={regOnly} onChange={e=>setRegOnly(e.target.checked)} style={{accentColor:C.deep}}/>Has delegates registered</label>
        <button onClick={exportCSV} className="ml-auto px-3 py-1.5 rounded-md text-sm font-semibold flex items-center gap-1.5" style={{background:C.chip,color:C.teal}}><Download size={14}/>Export CSV</button>
      </div>
    </Card>
    <Card pad={false}><div className="overflow-x-auto"><table className="w-full text-sm">
      <thead><tr style={{background:C.deep,color:"#dfe9e8"}}>
        <th className={th}>Chapter</th><th className={th}>Run by</th><th className={th}>Travel / agreement</th><th className={th}>Members Jan 27</th><th className={th}>Allot.</th><th className={th}>Reg'd</th>
        <th className={th}>Bal. Nov 30</th><th className={th}>Avail. grants</th><th className={th}>Grant status</th><th className={th}>Approved</th><th className={th}>Flights</th><th className={th}>Notes</th></tr></thead>
      <tbody>{filtered.map(r=>{ const auto=autoAllot(r.membership_jan2027); const overridden=r.delegate_allotment!==null&&r.delegate_allotment!==undefined&&r.delegate_allotment!=="";
        return <tr key={r.id} style={{borderTop:`1px solid ${C.line}`}} className="align-top">
        <td className="px-2.5 py-2 min-w-[170px]"><div className="font-semibold">{r.chapter}</div><div className="text-xs" style={{color:C.muted}}>{r.institution}{r.chapter_status&&r.chapter_status!=="Open"?` · ${r.chapter_status}`:""}</div>{r.fund_accounts&&<div className="text-[10px]" style={{color:C.muted}}>{r.fund_accounts}</div>}</td>
        <td className="px-2.5 py-2"><Pill text={r.run_by||"—"} color={/hq/i.test(r.run_by||"")?C.nile:C.muted}/></td>
        <td className="px-2.5 py-2 min-w-[150px] text-xs">{cfOutstanding(r)?<Pill text="Agreement outstanding" color={C.neg}/>:<span>{r.travel_available||"—"}</span>}<div className="mt-1" style={{color:C.muted}}>{r.agreement_status}</div>{r.fund_notes&&<div className="mt-0.5" style={{color:C.muted}}>{r.fund_notes}</div>}</td>
        <td className="px-2.5 py-2"><NumCell value={r.membership_jan2027??""} onChange={v=>patch(r.id,"membership_jan2027",v)} w={56}/></td>
        <td className="px-2.5 py-2 whitespace-nowrap"><NumCell value={cfAllot(r)} onChange={v=>patch(r.id,"delegate_allotment",v===auto?null:v)} w={40}/>{overridden&&<button onClick={()=>patch(r.id,"delegate_allotment",null)} title={`Back to auto (${auto??"—"})`} className="block text-[10px] mt-0.5 underline" style={{color:C.goldInk}}>override · reset</button>}</td>
        <td className="px-2.5 py-2"><NumCell value={r.delegates_registered??0} onChange={v=>patch(r.id,"delegates_registered",v)} w={40}/></td>
        <td className="px-2.5 py-2">{moneyOff?<span style={{color:C.muted}}>—</span>:<NumCell value={r.approx_balance_nov30??""} onChange={v=>patch(r.id,"approx_balance_nov30",v)} prefix="$" w={70}/>}</td>
        <td className="px-2.5 py-2">{moneyOff?<span style={{color:C.muted}}>—</span>:<NumCell value={r.available_for_grants??""} onChange={v=>patch(r.id,"available_for_grants",v)} prefix="$" w={70}/>}</td>
        <td className="px-2.5 py-2"><Select value={r.grant_request_status||"Not started"} onChange={v=>setFunds({...funds,rows:rows.map(x=>x.id===r.id?{...x,grant_request_status:v}:x)},`Chapter Funds: ${r.chapter} grant → ${v}`)} options={GRANT_STATUSES} w={115} color={{Approved:C.pos,Paid:C.pos,Denied:C.neg,Requested:C.warn}[r.grant_request_status]}/></td>
        <td className="px-2.5 py-2">{moneyOff?<span style={{color:C.muted}}>—</span>:<NumCell value={r.grant_amount_approved??""} onChange={v=>patch(r.id,"grant_amount_approved",v)} prefix="$" w={70}/>}</td>
        <td className="px-2.5 py-2"><Select value={r.flights_booked_via||"Not booked"} onChange={v=>patch(r.id,"flights_booked_via",v)} options={FLIGHT_OPTS} w={110}/></td>
        <td className="px-2.5 py-2"><textarea value={r.notes||""} onChange={e=>patch(r.id,"notes",e.target.value)} rows={1} className="text-xs px-2 py-1 rounded-md outline-none min-w-[150px]" style={{border:`1px solid ${C.line}`}}/></td>
      </tr>; })}</tbody>
      <tfoot><tr style={{background:C.chip,borderTop:`2px solid ${C.line}`}} className="font-semibold">
        <td className="px-2.5 py-2">{filtered.length} chapters</td><td/><td className="px-2.5 py-2 text-xs">{filtered.filter(cfOutstanding).length} outstanding</td>
        <td className="px-2.5 py-2">{sum(filtered,r=>r.membership_jan2027)}</td><td className="px-2.5 py-2">{sum(filtered,cfAllot)}</td><td className="px-2.5 py-2">{sum(filtered,r=>r.delegates_registered)}</td>
        <td className="px-2.5 py-2">{moneyOff?"—":usd(sum(filtered,r=>r.approx_balance_nov30))}</td><td className="px-2.5 py-2">{moneyOff?"—":usd(sum(filtered,r=>r.available_for_grants))}</td><td/>
        <td className="px-2.5 py-2">{moneyOff?"—":usd(sum(filtered,r=>r.grant_amount_approved))}</td><td/><td/></tr></tfoot>
    </table></div></Card></>}
  </div>;
}

/* Foundation grant income line vs. calculated grantable spend. Read-only: never changes Income.
   Uses the grant line ("Grant Support"); falls back to "Foundation Reimbursement" if there is none.
   (Foundation Reimbursement now nets the Foundation's own event costs, so it is not the grant.) */
function GrantVsReimbursement({expenses,income,settings,grantable}){
  const g=grantable ?? expenses.reduce((a,r)=>a+grantDollars(r,settings),0);
  const other=income.other||[];
  const row=other.find(o=>/grant support|foundation grant/i.test(o.label||"")) || other.find(o=>/foundation reimbursement/i.test(o.label||""));
  const budgeted=row?(row.budgeted||0):0;
  const gap=g-budgeted;
  return <Card>
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div>
        <h3 className="text-sm font-bold" style={{fontFamily:"Montserrat,sans-serif"}}>Foundation grant vs. grantable spend</h3>
        <p className="text-xs mt-0.5" style={{color:C.muted}}>Compares the grant line in Income with the grantable spend calculated from the budget tiers. Income is not changed here; update it in Income once the written grant request is set.</p>
      </div>
    </div>
    <div className="grid gap-3 mt-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))"}}>
      <OvCell label="Grant in Income" value={usd(budgeted)} sub={row?row.label:"No grant line in Income"} tone={C.nile}/>
      <OvCell label="Calculated grantable" value={usd(g)} sub="Direct-Ed + UG-Shared × rate + time-tracked staff" tone={C.goldInk}/>
      <OvCell label="Variance" value={(gap>=0?"+":"")+usd(gap)} sub={gap>=0?"Grantable exceeds the income line":"Income line exceeds grantable spend"} tone={C.ink}/>
    </div>
  </Card>;
}

/* ============================== BUDGET OVERVIEW (dashboard) ============================== */
function BudgetOverview({expenses,income,tracker,settings,setSettings,sponsors,headcount,go}){
  const inc=useMemo(()=>computeIncome(income,sponsors),[income,sponsors]);
  const totalEst=useMemo(()=>expenses.reduce((a,r)=>a+effEstimated(r,settings),0),[expenses,settings]);
  const actualSpend=useMemo(()=>(tracker||[]).reduce((a,t)=>a+(t.cost||0),0),[tracker]);
  const byCat=useMemo(()=>{ const g={}; expenses.forEach(r=>{ g[r.category]=(g[r.category]||0)+effEstimated(r,settings); });
    return Object.entries(g).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value); },[expenses,settings]);
  const grantable=useMemo(()=>expenses.reduce((a,r)=>a+grantDollars(r,settings),0),[expenses,settings]);
  const net=inc.grand-totalEst;
  const actualNet=inc.actualIncome-actualSpend;
  const eligible=useMemo(()=>expenses.reduce((a,r)=>a+eligibleDollars(r,settings),0),[expenses,settings]);
  const grantOfEligible=eligible>0?grantable/eligible:0;
  const grantOfBudget=totalEst>0?grantable/totalEst:0;
  const note=settings.overviewNote ?? DEFAULT_GRANT_NOTE;
  const incExp=[{name:"Income",Income:inc.grand,Expense:0},{name:"Expense",Income:0,Expense:totalEst}];

  return <div className="space-y-5">
    <SectionTitle sub="Budget vs. income at a glance — projected position now, and how actuals are tracking as real transactions get logged.">Budget Overview</SectionTitle>

    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))"}}>
      <Kpi label="Projected income" value={usd(inc.grand)} tone={C.pos}/>
      <Kpi label="Projected expense" value={usd(totalEst)} tone={C.neg}/>
      <Kpi label="Net position" value={usd(net)} sub={net>=0?"Surplus":"Shortfall"} tone={net>=0?C.pos:C.neg} accent/>
      <Kpi label="Grantable vs. eligible pool" value={usd(grantable)} sub={`${pct(grantOfEligible)} of ${usd(eligible)} eligible · ${pct(grantOfBudget)} of total budget`} tone={C.goldInk}/>
    </div>

    <GrantVsReimbursement expenses={expenses} income={income} settings={settings} grantable={grantable}/>

    <Card>
      <h3 className="text-sm font-bold mb-1" style={{fontFamily:"Montserrat,sans-serif"}}>Notes</h3>
      <textarea value={note} onChange={e=>setSettings&&setSettings({...realSettings(settings),overviewNote:e.target.value})} rows={3} className="w-full px-3 py-2 rounded-md text-sm outline-none" style={{border:`1px solid ${C.line}`,background:"#fafafa"}}/>
    </Card>

    <div className="grid gap-4" style={{gridTemplateColumns:"repeat(auto-fit,minmax(320px,1fr))"}}>
      <Card>
        <h3 className="text-sm font-bold mb-1" style={{fontFamily:"Montserrat,sans-serif"}}>Income vs. expense</h3>
        <p className="text-xs mb-3" style={{color:C.muted}}>Projected totals. The gap is your net {net>=0?"surplus":"shortfall"} of <b style={{color:net>=0?C.pos:C.neg}}>{usd(Math.abs(net))}</b>.</p>
        <ResponsiveContainer width="100%" height={210}>
          <BarChart data={incExp} margin={{top:6,right:8,left:8,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.line}/>
            <XAxis dataKey="name" tick={{fontSize:12,fill:C.muted}}/>
            <YAxis tickFormatter={v=>"$"+(v/1000)+"k"} tick={{fontSize:11,fill:C.muted}} width={48}/>
            <Tooltip formatter={v=>usd(v)}/>
            <Bar dataKey="Income" stackId="a" fill={C.pos} radius={[4,4,0,0]}/>
            <Bar dataKey="Expense" stackId="a" fill={C.neg} radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card>
        <h3 className="text-sm font-bold mb-1" style={{fontFamily:"Montserrat,sans-serif"}}>Expense by category</h3>
        <p className="text-xs mb-3" style={{color:C.muted}}>Where the projected budget concentrates.</p>
        <ResponsiveContainer width="100%" height={210}>
          <BarChart data={byCat} layout="vertical" margin={{top:0,right:12,left:8,bottom:0}}>
            <XAxis type="number" tickFormatter={v=>"$"+(v/1000)+"k"} tick={{fontSize:10,fill:C.muted}}/>
            <YAxis type="category" dataKey="name" width={2} tick={false}/>
            <Tooltip formatter={v=>usd(v)}/>
            <Bar dataKey="value" radius={[0,4,4,0]}>{byCat.map((e,i)=><Cell key={i} fill={catColor(e.name)}/>)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>

    <Card pad={false}>
      <Bar2 title="Actuals — tracking against projections" right={`${usd(actualSpend)} logged`} action={<button onClick={()=>go&&go("tracker")} className="text-xs flex items-center gap-1 font-semibold" style={{color:C.goldInk}}>Open tracker<ExternalLink size={12}/></button>}/>
      <div className="grid gap-px p-px" style={{gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",background:C.line}}>
        <OvCell label="Income to date" value={usd(inc.actualIncome)} sub={`of ${usd(inc.grand)} projected`} bar={inc.grand>0?inc.actualIncome/inc.grand:0} tone={C.pos}/>
        <OvCell label="Spend to date" value={usd(actualSpend)} sub={`of ${usd(totalEst)} budgeted`} bar={totalEst>0?actualSpend/totalEst:0} tone={C.neg}/>
        <OvCell label="Net to date" value={usd(actualNet)} sub={actualNet>=0?"Surplus so far":"Shortfall so far"} tone={actualNet>=0?C.pos:C.neg}/>
        <OvCell label="Registered" value={headcount.actual} sub={`of ${headcount.total} expected`} bar={headcount.total>0?headcount.actual/headcount.total:0} tone={C.nile}/>
      </div>
      <div className="px-4 py-2.5 text-[11px]" style={{color:C.muted}}>Spend to date rolls up from Expense Tracker entries tagged to a budget line. Tag each logged transaction to its line so per-line actuals stay accurate.</div>
    </Card>
  </div>;
}
function OvCell({label,value,sub,bar,tone}){ return <div className="px-4 py-3" style={{background:C.card}}>
  <div className="text-[11px] font-semibold uppercase tracking-wide" style={{color:C.muted}}>{label}</div>
  <div style={{fontFamily:"Montserrat,sans-serif",fontWeight:700,color:tone}} className="text-2xl leading-tight mt-0.5">{value}</div>
  {sub&&<div className="text-[11px] mt-0.5" style={{color:C.muted}}>{sub}</div>}
  {bar!==undefined&&<div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{background:C.chip}}><div style={{width:`${Math.min(100,Math.max(0,bar*100))}%`,height:"100%",background:tone}}/></div>}
</div>; }

function Budget({expenses,setExpenses,settings,setSettings,editor,tracker}){
  const [q,setQ]=useState(""); const [catFilter,setCatFilter]=useState("All categories"); const [apprFilter,setApprFilter]=useState("All");
  const cats=useMemo(()=>["All categories",...Array.from(new Set(expenses.map(e=>e.category)))],[expenses]);
  const hc=settings._hc;
  const actualByLine=useMemo(()=>{ const m={}; (tracker||[]).forEach(t=>{ if(t.budgetLineId){ m[t.budgetLineId]=(m[t.budgetLineId]||0)+(t.cost||0); } }); return m; },[tracker]);
  const lineActual=(r)=>actualByLine[r.id]||0;
  const patch=(id,field,val)=> setExpenses(expenses.map(r=>r.id===id?{...r,[field]:val}:r));
  const setApproval=(r,val)=> setExpenses(expenses.map(x=>x.id===r.id?{...x,approval:val,approver:(val==="Approved"||val==="Rejected")?(editor||"Team member"):x.approver}:x), `${val} budget line “${r.item}”`);
  const addRow=(cat)=>{ const c=cat==="All categories"?(cats[1]||"New"):cat; setExpenses([...expenses,{id:uid("e"),category:c,item:"New line item",attendeeType:"All",entity:"Fraternity",description:"",quantity:0,unitCost:0,estimated:0,actual:0,...tierPatch("Non-grantable"),approval:"Draft",approver:"",scales:false,qbCategory:qbDefaultFor({category:c})}], `Added budget line in ${c}`); };
  const dupRow=(r)=> setExpenses([...expenses, {...r, id:uid("e"), item:r.item+" (copy)", approval:"Draft", approver:""}], `Duplicated line “${r.item}”`);
  const delRow=(r)=> setExpenses(expenses.filter(x=>x.id!==r.id), `Deleted budget line “${r.item}”`);

  const filtered=expenses.filter(r=>(catFilter==="All categories"||r.category===catFilter)&&(apprFilter==="All"||r.approval===apprFilter)&&(q===""||(r.item+r.description+r.attendeeType+r.entity).toLowerCase().includes(q.toLowerCase())));
  const groups=useMemo(()=>{ const g={}; filtered.forEach(r=>{(g[r.category]=g[r.category]||[]).push(r);}); return g; },[filtered]);
  const totalEst=filtered.reduce((a,r)=>a+effEstimated(r,settings),0);
  const totalStudent=filtered.reduce((a,r)=>a+studentShare(r,settings),0);
  const totalGrant=filtered.reduce((a,r)=>a+grantDollars(r,settings),0);
  const totalEligible=filtered.reduce((a,r)=>a+eligibleDollars(r,settings),0);

  return <div className="space-y-5">
    <SectionTitle sub="Estimates are editable — type a flat amount, or set qty × unit and turn on “scales” to track attendee count from Income. Actuals are read-only here; they roll up from Expense Tracker entries tagged to each line.">Budget — Master Expenses</SectionTitle>
    <Card>
      <div className="flex flex-wrap items-end gap-6">
        <ReadField label="Total attendees" value={hc.total} sub="from Income"/>
        <ReadField label="Undergrad members" value={hc.students} sub="from Income"/>
        <Field label="Educational hrs"><NumCell value={settings.eduHours??8} onChange={v=>setSettings({...realSettings(settings),eduHours:Math.max(0,v||0)})} w={56} step="0.25"/></Field>
        <Field label="Fraternal hrs"><NumCell value={settings.fratHours??7.75} onChange={v=>setSettings({...realSettings(settings),fratHours:Math.max(0,v||0)})} w={56} step="0.25"/></Field>
        <ReadField label="Educational %" value={pct(ugRate(settings))} sub="programming proper"/>
        <Field label="Variance flag %"><NumCell value={Math.round(settings.varianceThreshold*100)} onChange={v=>setSettings({...realSettings(settings),varianceThreshold:(v||0)/100})} w={64}/></Field>
        <Field label="Grant pool"><NumCell value={settings.grantPool} onChange={v=>setSettings({...realSettings(settings),grantPool:v})} prefix="$" w={110}/></Field>
        <div className="ml-auto text-right"><div className="text-xs" style={{color:C.muted}}>Filtered estimate</div>
          <div style={{fontFamily:"Montserrat,sans-serif",fontWeight:700,color:C.deep}} className="text-2xl">{usd(totalEst)}</div>
          <div className="text-xs" style={{color:C.goldInk}}>{usd(totalStudent)} students · {usd(totalGrant)} grantable of {usd(totalEligible)} eligible</div></div>
      </div>
    </Card>
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 px-3 py-2 rounded-md" style={{background:"#fff",border:`1px solid ${C.line}`}}><Search size={15} style={{color:C.muted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search line items…" className="outline-none text-sm" style={{width:190}}/></div>
      <Select value={catFilter} onChange={setCatFilter} options={cats} w={220}/>
      <Select value={apprFilter} onChange={setApprFilter} options={["All",...APPROVAL]} w={130}/>
      <button onClick={()=>addRow(catFilter)} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add line</button>
    </div>
    {Object.entries(groups).map(([cat,rows])=>{
      const sub=rows.reduce((a,r)=>a+effEstimated(r,settings),0); const act=rows.reduce((a,r)=>a+lineActual(r),0); const used=sub>0?act/sub:0; const over=act>sub;
      return <Card key={cat} pad={false}>
        <div className="flex items-center justify-between px-4 py-3" style={{background:C.deep,borderRadius:"14px 14px 0 0"}}>
          <h3 className="text-white font-semibold text-sm">{cat}</h3>
          <div className="flex items-center gap-3">{act>0 && <span className="text-[11px] font-semibold" style={{color:over?"#f0a58c":(used>=settings.varianceThreshold?C.gold:"#a9c3c1")}}>{pct(used)} used</span>}<span style={{color:C.gold}} className="font-semibold text-sm">{usd(sub)}</span></div>
        </div>
        <div className="overflow-x-auto"><table className="w-full text-sm" style={{borderCollapse:"collapse"}}>
          <thead><tr style={{color:C.muted}} className="text-[11px] uppercase tracking-wide">{["Line item","Serves","Pays","QB category","Qty","Unit","Estimate","Actual ⤵ tracker","Remaining","Grant","Approval","To students",""].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
          <tbody>{rows.map(r=>{ const eff=effEstimated(r,settings); const act=lineActual(r); const rem=eff-act; const ss=studentShare(r,settings); const lineOver=act>eff; const scaledQty=effQty(r,settings);
            return <tr key={r.id} style={{borderBottom:`1px solid ${C.line}`,background:lineOver?"#fdf3ef":"transparent"}}>
              <td className="px-3 py-2"><TxtCell value={r.item} onChange={v=>patch(r.id,"item",v)} w={180}/>
                <div className="flex items-center gap-2 mt-1"><input value={r.description||""} placeholder="note" onChange={e=>patch(r.id,"description",e.target.value)} className="text-xs outline-none px-2 py-0.5 rounded" style={{color:C.muted,border:`1px solid ${C.line}`,width:118,background:"#fafafa"}}/>
                  <label className="flex items-center gap-1 text-[10px] cursor-pointer" style={{color:r.scales?C.nile:C.muted}} title="Scales with attendee count from Income"><input type="checkbox" checked={!!r.scales} onChange={e=>patch(r.id,"scales",e.target.checked)} style={{accentColor:C.nile}}/>scales</label></div></td>
              <td className="px-3 py-2"><Select value={r.attendeeType} onChange={v=>patch(r.id,"attendeeType",v)} options={ATTENDEE_TYPES} w={98}/></td>
              <td className="px-3 py-2"><Select value={r.entity} onChange={v=>patch(r.id,"entity",v)} options={ENTITIES} w={108} color={ENTITY_COLORS[r.entity]}/></td>
              <td className="px-3 py-2"><QbSelect value={r.qbCategory||""} onChange={v=>patch(r.id,"qbCategory",v)} w={170}/><div className="text-[10px]" style={{color:C.muted}}>{qbClass(r.entity)}</div></td>
              <td className="px-3 py-2">{r.scales ? <span title="Tracks attendee count from Income" className="inline-flex items-center gap-1 text-sm font-medium" style={{color:C.nile}}><Users size={12}/>{scaledQty}</span> : <NumCell value={r.quantity} onChange={v=>patch(r.id,"quantity",v)} w={60}/>}</td>
              <td className="px-3 py-2"><NumCell value={r.unitCost} onChange={v=>patch(r.id,"unitCost",v)} prefix="$" w={74} step="0.01"/></td>
              <td className="px-3 py-2">{(r.scales&&r.unitCost>0) ? <span className="font-semibold" style={{color:C.nile}}>{usd(eff)}</span> : ((r.quantity>0&&r.unitCost>0)?<span className="font-semibold">{usd(rowEstimated(r))}</span>:<NumCell value={r.estimated} onChange={v=>patch(r.id,"estimated",v)} prefix="$" w={88}/>)}</td>
              <td className="px-3 py-2" title="Read-only — rolls up from Expense Tracker entries tagged to this line">{act>0 ? <span className="font-semibold" style={{color:lineOver?C.neg:C.ink}}>{usd(act)}</span> : <span style={{color:C.muted}}>—</span>}</td>
              <td className="px-3 py-2 font-semibold" style={{color:rem<0?C.neg:C.ink}}>{usd(rem)}</td>
              <td className="px-3 py-2"><Select value={grantTier(r)} onChange={v=>setExpenses(expenses.map(x=>x.id===r.id?{...x,...tierPatch(v)}:x))} options={GRANT_TIERS} w={128} color={TIER_COLOR[grantTier(r)]}/>
                {r.staffTime&&<label className="flex items-center gap-1 text-[10px] mt-1 cursor-pointer" style={{color:r.timeTracked?C.pos:C.warn}} title="Staff time counts only with daily time records"><input type="checkbox" checked={!!r.timeTracked} onChange={e=>patch(r.id,"timeTracked",e.target.checked)} style={{accentColor:C.pos}}/>time-tracked</label>}
                {grantTier(r)!=="Non-grantable"&&<div className="text-[10px]" style={{color:C.goldInk}}>{grantCounts(r)?usd(grantDollars(r,settings)):"needs time records"}</div>}</td>
              <td className="px-3 py-2"><Select value={r.approval} onChange={v=>setApproval(r,v)} options={APPROVAL} w={108} color={APPROVAL_COLOR[r.approval]}/>{r.approver&&<div className="text-[10px]" style={{color:C.muted}}>by {r.approver}</div>}</td>
              <td className="px-3 py-2" style={{color:C.goldInk}}>{ss>0?usd(ss):"—"}</td>
              <td className="px-2 py-2"><div className="flex items-center gap-1"><button onClick={()=>dupRow(r)} title="Duplicate" style={{color:C.muted}}><Copy size={14}/></button><button onClick={()=>delRow(r)} title="Delete" style={{color:C.muted}}><Trash2 size={15}/></button></div></td>
            </tr>; })}</tbody>
        </table></div>
      </Card>; })}
  </div>;
}
/* strip derived fields before saving settings */
function realSettings(s){ const {totalAttendees,studentCount,_hc,...rest}=s; return rest; }

/* ============================== FINANCE: receipts, imports, monthly close ====================== */
const todayISO2=()=>new Date().toISOString().slice(0,10);
function SourceBadge({r,locked}){
  const open=async()=>{ const u=await receiptLink(r.receiptPath); if(u) window.open(u,"_blank","noopener"); else window.alert("Couldn't open the receipt. Check that supabase/04_finance_receipts.sql has been run."); };
  const pill=r.verified?{t:"In QuickBooks",c:C.pos}:(r.source==="receipt"?{t:"Receipt · not in QB",c:C.warn}:{t:"Manual · not in QB",c:C.muted});
  return <div className="flex flex-col gap-0.5">
    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full w-fit" style={{background:pill.c+"1f",color:pill.c}}>{r.verified&&<Check size={11} style={{display:"inline",marginRight:3}}/>}{pill.t}</span>
    {r.receiptPath&&<button onClick={open} className="text-[11px] font-semibold text-left flex items-center gap-1" style={{color:C.nile}}><FileText size={11}/>Receipt</button>}
    {r.qbDiff&&<span className="text-[10px] flex items-center gap-1" style={{color:C.goldInk}} title={r.qbDiff}><AlertTriangle size={11}/>QB coded differently</span>}
    {locked&&<span className="text-[10px]" style={{color:C.muted}}>Month closed</span>}
  </div>;
}
function LineSelect({expenses,value,onChange,w=230}){
  const byCat=useMemo(()=>{ const g={}; (expenses||[]).forEach(e=>{(g[e.category]=g[e.category]||[]).push(e);}); return g; },[expenses]);
  return <select value={value||""} onChange={e=>onChange(e.target.value)} className="px-2 py-1 text-sm outline-none rounded-md" style={{border:`1px solid ${value?C.line:C.warn}`,background:"#fff",width:w,color:value?C.ink:C.warn}}>
    <option value="">— budget line —</option>
    {Object.entries(byCat).map(([cat,rows])=><optgroup key={cat} label={cat}>{rows.map(e=><option key={e.id} value={e.id}>{e.item}</option>)}</optgroup>)}
  </select>;
}
function Finance({expenses,income,setIncome,tracker,setTracker,settings,fin,setFin,editor,go}){
  const [view,setView]=useState("report");
  const F=fin||SEED_FIN;
  const lastOf=(type)=>(F.imports||[]).filter(i=>i.type===type).sort((a,b)=>b.at.localeCompare(a.at))[0];
  const pendingReceipts=(tracker||[]).filter(t=>t.source==="receipt"&&!t.verified).length;
  const VIEWS=[{id:"report",label:"Monthly report"},{id:"receipt",label:"Add receipt"},{id:"qb",label:"Import QuickBooks"},{id:"reg",label:"Import registrations"}];
  const lq=lastOf("quickbooks"), lr=lastOf("registration");
  return <div className="space-y-5">
    <SectionTitle sub="The monthly cycle: log receipts as you spend, import the QuickBooks export to verify them and pick up everything else, import Casey's registration export, clear the open items, then close the month and send Courtney the report.">Finance &amp; Monthly Report</SectionTitle>
    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))"}}>
      <Kpi label="Receipts waiting on QuickBooks" value={pendingReceipts} sub={pendingReceipts?"verified at the next QB import":"none"} tone={pendingReceipts?C.warn:C.pos}/>
      <Kpi label="Last QuickBooks import" value={lq?lq.at.slice(0,10):"—"} sub={lq?`${lq.added} added · ${lq.matched} matched`:"not yet"} tone={C.nile}/>
      <Kpi label="Last registration import" value={lr?lr.at.slice(0,10):"—"} sub={lr?`${lr.counted} orders counted`:"not yet"} tone={C.nile}/>
      <Kpi label="Months closed" value={Object.keys(F.closes||{}).length} sub={Object.keys(F.closes||{}).sort().slice(-1)[0]?`latest ${FIN.monthLabel(Object.keys(F.closes).sort().slice(-1)[0])}`:"none yet"} tone={C.deep}/>
    </div>
    <div className="flex items-center rounded-md overflow-x-auto max-w-full w-fit" style={{border:`1px solid ${C.line}`}}>
      {VIEWS.map(v=><button key={v.id} onClick={()=>setView(v.id)} className="px-4 py-2 text-sm font-semibold whitespace-nowrap" style={{background:view===v.id?C.nile:"#fff",color:view===v.id?"#fff":C.ink}}>{v.label}</button>)}
    </div>
    {view==="report"&&<MonthlyReport expenses={expenses} income={income} tracker={tracker} settings={settings} fin={F} setFin={setFin} editor={editor} go={go}/>}
    {view==="receipt"&&<ReceiptForm expenses={expenses} tracker={tracker} setTracker={setTracker} closes={F.closes||{}} editor={editor}/>}
    {view==="qb"&&<QuickBooksImport expenses={expenses} tracker={tracker} setTracker={setTracker} fin={F} setFin={setFin} editor={editor} go={go}/>}
    {view==="reg"&&<RegistrationImport income={income} setIncome={setIncome} fin={F} setFin={setFin}/>}
  </div>;
}

function ReceiptForm({expenses,tracker,setTracker,closes,editor}){
  const empty={date:todayISO2(),vendor:"",cost:0,desc:"",budgetLineId:"",account:"",method:"Card",requestedBy:editor||""};
  const [f,setF]=useState(empty); const [file,setFile]=useState(null); const [busy,setBusy]=useState(false); const [msg,setMsg]=useState("");
  const fileRef=useRef(null);
  const line=(expenses||[]).find(e=>e.id===f.budgetLineId);
  const set=(k,v)=>setF(p=>{ const n={...p,[k]:v}; if(k==="budgetLineId"&&!p.accountTouched){ const ln=(expenses||[]).find(e=>e.id===v); n.account=(ln&&ln.qbCategory)||""; } if(k==="account") n.accountTouched=true; return n; });
  const ok=f.date&&f.vendor.trim()&&f.cost>0&&!closes[FIN.monthOf(f.date)];
  const save=async()=>{
    if(!ok) return; setBusy(true); setMsg("");
    let receiptPath="";
    if(file){ const up=await uploadReceipt(file); if(up.error){ setBusy(false); setMsg(`The receipt file didn't upload (${up.error}). Run supabase/04_finance_receipts.sql, or save without the file.`); return; } receiptPath=up.path; }
    const entry={id:uid("t"),date:f.date,vendor:f.vendor.trim(),cost:Number(f.cost)||0,desc:f.desc,category:line?line.category:"",subcategory:"",dept:"DSP",project:"Miami 2027 Convention",
      account:f.account,method:f.method,pstatus:f.method==="Reimbursement"?"Requested":"Paid",requestedBy:f.requestedBy,approvedBy:"",approvalDate:"",contractReq:false,contractSigned:false,
      grantable:false,grantPct:0,budgetLineId:f.budgetLineId,source:"receipt",verified:false,receiptPath,addedBy:editor||""};
    setTracker([entry,...(tracker||[])], `Logged receipt: ${entry.vendor} ${usd(entry.cost)}`);
    setF({...empty,date:f.date,method:f.method}); setFile(null); if(fileRef.current) fileRef.current.value=""; setBusy(false);
    setMsg(`Saved. ${entry.vendor} is in the Expense Tracker as “Receipt · not in QB” until the QuickBooks import matches it.`);
  };
  const recent=(tracker||[]).filter(t=>t.source==="receipt").slice(0,8);
  return <div className="space-y-4">
    <Card>
      <div className="grid gap-4" style={{gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))"}}>
        <Field label="Date on receipt"><input type="date" value={f.date} onChange={e=>set("date",e.target.value)} className="px-2 py-1.5 text-sm rounded-md outline-none w-full" style={{border:`1px solid ${C.line}`}}/></Field>
        <Field label="Vendor / payee"><input value={f.vendor} onChange={e=>set("vendor",e.target.value)} placeholder="As it'll appear in QuickBooks" className="px-2 py-1.5 text-sm rounded-md outline-none w-full" style={{border:`1px solid ${C.line}`}}/></Field>
        <Field label="Total"><NumCell value={f.cost} onChange={v=>set("cost",v)} prefix="$" w={140} step="0.01"/></Field>
        <Field label="Paid with"><Select value={f.method} onChange={v=>set("method",v)} options={PAY_METHOD} w={180}/></Field>
        <Field label="Budget line"><LineSelect expenses={expenses} value={f.budgetLineId} onChange={v=>set("budgetLineId",v)} w={260}/></Field>
        <Field label="QuickBooks category"><QbSelect value={f.account} onChange={v=>set("account",v)} w={260}/></Field>
        <Field label="What it was for"><input value={f.desc} onChange={e=>set("desc",e.target.value)} placeholder="e.g. Site visit Uber, MIA → hotel" className="px-2 py-1.5 text-sm rounded-md outline-none w-full" style={{border:`1px solid ${C.line}`}}/></Field>
        <Field label="Receipt (photo or PDF)"><input ref={fileRef} type="file" accept="image/*,application/pdf" onChange={e=>setFile(e.target.files[0]||null)} className="text-sm"/></Field>
      </div>
      {closes[FIN.monthOf(f.date)]&&<p className="text-sm mt-3" style={{color:C.neg}}>{FIN.monthLabel(FIN.monthOf(f.date))} is closed. Reopen it under Monthly report, or date the receipt in an open month.</p>}
      <div className="flex items-center gap-3 mt-4">
        <button disabled={!ok||busy} onClick={save} className="px-4 py-2 rounded-md text-sm font-semibold text-white flex items-center gap-2" style={{background:ok?C.deep:C.seafoam}}>{busy?<Loader2 size={15} className="animate-spin"/>:<Plus size={15}/>}Save receipt</button>
        {msg&&<span className="text-sm" style={{color:msg.startsWith("Saved")?C.pos:C.neg}}>{msg}</span>}
      </div>
    </Card>
    {recent.length>0&&<Card pad={false}>
      <Bar2 title="Recent receipts" right={`${recent.filter(r=>!r.verified).length} not yet in QuickBooks`}/>
      <table className="w-full text-sm" style={{borderCollapse:"collapse"}}><tbody>{recent.map(r=><tr key={r.id} style={{borderBottom:`1px solid ${C.line}`}}>
        <td className="px-4 py-2">{r.date}</td><td className="px-3 py-2 font-medium">{r.vendor}</td><td className="px-3 py-2">{usd(r.cost)}</td><td className="px-3 py-2" style={{color:C.muted}}>{qbLabel(r.account)}</td><td className="px-3 py-2"><SourceBadge r={r}/></td></tr>)}</tbody></table>
    </Card>}
  </div>;
}

function QuickBooksImport({expenses,tracker,setTracker,fin,setFin,editor,go}){
  const [parsed,setParsed]=useState(null); const [plan,setPlan]=useState([]); const [classes,setClasses]=useState({}); const [err,setErr]=useState(""); const [done,setDone]=useState(null); const [fname,setFname]=useState("");
  const fileRef=useRef(null);
  const closes=fin.closes||{};
  const onFile=(f)=>{ setDone(null); setErr(""); setFname(f.name); const rd=new FileReader(); rd.onload=()=>{
    const res=FIN.parseQuickBooks(String(rd.result||"")); if(res.error){ setErr(res.error); setParsed(null); return; }
    if(!res.rows.length){ setErr("No expense transactions found in that file."); setParsed(null); return; }
    const cls={}; res.rows.forEach(r=>{ cls[r.cls||"(no class)"]=true; }); setClasses(cls); setParsed(res);
    setPlan(FIN.planQuickBooks(res.rows,tracker,expenses,fin.vendorRules||{}).map(p=>closes[FIN.monthOf(p.row.date)]&&p.action!=="skip"?{...p,action:"skip",note:"month is closed"}:p)); }; rd.readAsText(f); };
  const shown=plan.filter(p=>classes[p.row.cls||"(no class)"]);
  const edit=(i,k,v)=>setPlan(plan.map(p=>p.i===i?{...p,[k]:v}:p));
  const counts={new:shown.filter(p=>p.action==="new").length,match:shown.filter(p=>p.action==="match").length,skip:shown.filter(p=>p.action==="skip").length};
  const noLine=shown.filter(p=>p.action==="new"&&!p.lineId).length;
  const run=()=>{
    const use=shown.filter(p=>p.action!=="skip");
    const res=FIN.applyQuickBooks(tracker,use,uid,editor);
    setTracker(res.tracker, `QuickBooks import (${fname}): ${res.added} added, ${res.matched} receipts verified`);
    const rules={...(fin.vendorRules||{})}; use.forEach(p=>{ const v=FIN.normVendor(p.row.name); if(v&&p.lineId) rules[v]=p.lineId; });
    setFin({...fin,vendorRules:rules,imports:[...(fin.imports||[]),{type:"quickbooks",at:new Date().toISOString(),file:fname,added:res.added,matched:res.matched,by:editor||""}].slice(-60)}, `Saved QuickBooks import log + vendor rules`);
    setDone(res); setParsed(null); setPlan([]); if(fileRef.current) fileRef.current.value="";
  };
  const ACT_COLOR={new:C.nile,match:C.pos,skip:C.muted};
  return <div className="space-y-4">
    <Card style={{borderColor:C.seafoam}}>
      <h3 className="font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>Export from QuickBooks</h3>
      <ol className="text-sm mt-2 space-y-1 list-decimal pl-5" style={{color:C.ink}}>
        <li>Reports → <b>Transaction Detail by Account</b>.</li>
        <li>Report period: the month you're closing (or "This fiscal year to date"; re-imports skip what's already here).</li>
        <li>Filter → <b>Project</b> (or Customer) = Miami 2027 Convention. If you don't use projects, filter <b>Class</b> = 90-Convention, plus 20-Foundation / 75-Housing for their convention lines.</li>
        <li>Add the <b>Class</b> column if it's hidden, run it, then Export → <b>Export to CSV</b>.</li>
      </ol>
      <div className="flex items-center gap-3 mt-3">
        <button onClick={()=>fileRef.current&&fileRef.current.click()} className="px-3 py-2 rounded-md text-sm font-semibold flex items-center gap-1.5 text-white" style={{background:C.deep}}><Upload size={15}/>Choose QuickBooks CSV</button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={e=>{ if(e.target.files[0]) onFile(e.target.files[0]); }}/>
        <span className="text-xs" style={{color:C.muted}}>Read on this computer. Nothing changes until you press Import.</span>
      </div>
      {err&&<p className="text-sm mt-2" style={{color:C.neg}}>{err}</p>}
      {done&&<p className="text-sm mt-2" style={{color:C.pos}}>Imported: {done.added} new entries, {done.matched} receipts or logged entries verified. <button className="font-semibold underline" onClick={()=>go&&go("tracker")}>Open the Expense Tracker</button></p>}
    </Card>
    {parsed&&<>
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span className="font-semibold">{fname}</span>
        <span>Classes:</span>{Object.keys(classes).map(c=><label key={c} className="flex items-center gap-1.5"><input type="checkbox" checked={classes[c]} onChange={e=>setClasses({...classes,[c]:e.target.checked})} style={{accentColor:C.deep}}/>{c}</label>)}
        {parsed.incomeRows>0&&<span style={{color:C.muted}}>{parsed.incomeRows} income rows ignored (income comes from the registration import)</span>}
      </div>
      <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))"}}>
        <Kpi label="New entries" value={counts.new} sub={noLine?`${noLine} need a budget line`:"all have a line"} tone={noLine?C.warn:C.nile}/>
        <Kpi label="Verify existing" value={counts.match} sub="receipts / logged entries" tone={C.pos}/>
        <Kpi label="Skip" value={counts.skip} sub="already imported or closed month" tone={C.muted}/>
      </div>
      <Card pad={false} style={{overflow:"hidden"}}>
        <div className="overflow-x-auto"><table className="text-sm" style={{borderCollapse:"collapse",minWidth:1200}}>
          <thead><tr style={{background:C.deep,color:"#dfe9e8"}} className="text-[11px] uppercase tracking-wide">{["Action","Date","Payee","Memo","Class","QuickBooks category","Budget line","Amount","Why"].map(h=><th key={h} className="text-left font-semibold px-3 py-2 whitespace-nowrap">{h}</th>)}</tr></thead>
          <tbody>{shown.map(p=><tr key={p.i} style={{borderBottom:`1px solid ${C.line}`,opacity:p.action==="skip"?0.55:1}}>
            <td className="px-3 py-2"><select value={p.action} onChange={e=>edit(p.i,"action",e.target.value)} className="px-2 py-1 text-sm rounded-md font-semibold" style={{border:`1px solid ${C.line}`,color:ACT_COLOR[p.action]}}>
              <option value="new">Add new</option>{p.receiptId&&<option value="match">Verify match</option>}<option value="skip">Skip</option></select></td>
            <td className="px-3 py-2 whitespace-nowrap">{p.row.date}</td>
            <td className="px-3 py-2 font-medium">{p.row.name||"—"}</td>
            <td className="px-3 py-2" style={{color:C.muted,maxWidth:220}}>{p.row.memo}</td>
            <td className="px-3 py-2 whitespace-nowrap" style={{color:C.muted}}>{p.row.cls||"—"}</td>
            <td className="px-3 py-2"><QbSelect value={p.qbCategory} onChange={v=>edit(p.i,"qbCategory",v)} w={210} warnBlank/>{!p.qbCategory&&<div className="text-[10px]" style={{color:C.warn}}>QB account: {p.row.account}</div>}</td>
            <td className="px-3 py-2">{p.action==="skip"?<span style={{color:C.muted}}>—</span>:<LineSelect expenses={expenses} value={p.lineId} onChange={v=>edit(p.i,"lineId",v)} w={230}/>}</td>
            <td className="px-3 py-2 font-semibold whitespace-nowrap" style={{color:p.row.amount<0?C.pos:C.ink}}>{p.row.amount<0?"−":""}${Math.abs(p.row.amount).toLocaleString(undefined,{minimumFractionDigits:2})}</td>
            <td className="px-3 py-2 text-[12px]" style={{color:p.weak?C.warn:C.muted}}>{p.note}</td>
          </tr>)}</tbody>
        </table></div>
      </Card>
      <div className="flex items-center gap-3">
        <button onClick={run} disabled={!counts.new&&!counts.match} className="px-4 py-2 rounded-md text-sm font-semibold text-white flex items-center gap-2" style={{background:(counts.new||counts.match)?C.deep:C.seafoam}}><Check size={15}/>Import {counts.new} new · verify {counts.match}</button>
        <button onClick={()=>{ setParsed(null); setPlan([]); }} className="px-3 py-2 rounded-md text-sm font-semibold" style={{border:`1px solid ${C.line}`,background:"#fff"}}>Cancel</button>
        {noLine>0&&<span className="text-sm" style={{color:C.warn}}>Entries without a budget line still import; tag them later in the tracker.</span>}
      </div>
    </>}
  </div>;
}

function RegistrationImport({income,setIncome,fin,setFin}){
  const [parsed,setParsed]=useState(null); const [cols,setCols]=useState({}); const [map,setMap]=useState({}); const [err,setErr]=useState(""); const [done,setDone]=useState(""); const [fname,setFname]=useState("");
  const fileRef=useRef(null);
  const targets=useMemo(()=>FIN.incomeTargets(income||{}),[income]);
  const onFile=(f)=>{ setDone(""); setErr(""); setFname(f.name); const rd=new FileReader(); rd.onload=()=>{
    const p=FIN.parseExport(String(rd.result||"")); if(p.error){ setErr(p.error); return; }
    const c=FIN.guessColumns(p.headers); setParsed(p); setCols(c); }; rd.readAsText(f); };
  const values=useMemo(()=>{ if(!parsed||cols.ticket<0) return []; const m={}; parsed.rows.forEach(r=>{ const v=String(r[cols.ticket]??"").trim(); if(v) m[v]=(m[v]||0)+1; }); return Object.entries(m).sort((a,b)=>b[1]-a[1]); },[parsed,cols.ticket]);
  useEffect(()=>{ const saved=fin.ticketMap||{}; const m={}; values.forEach(([v])=>{ m[v]=saved[v]!==undefined?saved[v]:FIN.guessTarget(v,income||{}); }); setMap(m); },[values]);
  const agg=useMemo(()=>parsed&&cols.ticket>=0?FIN.aggregateExport(parsed,cols,map):null,[parsed,cols,map]);
  const colSel=(k,label)=><Field label={label}><select value={cols[k]??-1} onChange={e=>setCols({...cols,[k]:Number(e.target.value)})} className="px-2 py-1 text-sm rounded-md" style={{border:`1px solid ${C.line}`,width:190}}><option value={-1}>— none —</option>{parsed.headers.map((h,i)=><option key={i} value={i}>{h}</option>)}</select></Field>;
  const curOf=(key)=>{ const [sec,id]=key.split(":"); const r=(income[sec]||[]).find(x=>x.id===id)||{}; return sec==="addons"?{qty:r.actualAttendees||0,total:r.actualRevenue||0}:sec==="items"?{qty:r.actualQty||0,total:r.actualRevenue||0}:{qty:r.actualQty||0,total:r.actualTotal||0}; };
  const unm=agg?Object.keys(agg.unmapped).length:0;
  const run=()=>{
    const next=FIN.applyIncomeActuals(income,agg.byTarget);
    setIncome(next, `Registration import (${fname}): ${agg.counted} orders, ${usd(agg.total)}`);
    const date=todayISO2(); const hist=(fin.incomeHistory||[]).filter(h=>h.date!==date).concat([{date,snap:FIN.incomeSnapshot(next)}]).slice(-400);
    setFin({...fin,ticketMap:{...(fin.ticketMap||{}),...map},incomeHistory:hist,imports:[...(fin.imports||[]),{type:"registration",at:new Date().toISOString(),file:fname,counted:agg.counted,total:agg.total}].slice(-60)}, "Saved registration import snapshot + ticket mapping");
    setDone(`Income actuals updated from ${agg.counted} orders (${usd(agg.total)}). Today's snapshot is saved for the monthly report.`); setParsed(null); if(fileRef.current) fileRef.current.value="";
  };
  return <div className="space-y-4">
    <Card style={{borderColor:C.seafoam}}>
      <h3 className="font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>Import Casey's registration / order export</h3>
      <p className="text-sm mt-1">Use the <b>full export of all orders to date</b>, every time. The Hub recounts each ticket type and replaces the actuals on the Income tab. Refunded, cancelled and failed orders are left out. Each import saves a dated snapshot, which is how the monthly report shows what sold during the month.</p>
      <div className="flex items-center gap-3 mt-3">
        <button onClick={()=>fileRef.current&&fileRef.current.click()} className="px-3 py-2 rounded-md text-sm font-semibold flex items-center gap-1.5 text-white" style={{background:C.deep}}><Upload size={15}/>Choose export CSV</button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={e=>{ if(e.target.files[0]) onFile(e.target.files[0]); }}/>
      </div>
      {err&&<p className="text-sm mt-2" style={{color:C.neg}}>{err}</p>}
      {done&&<p className="text-sm mt-2" style={{color:C.pos}}>{done}</p>}
    </Card>
    {parsed&&<>
      <Card>
        <h3 className="font-semibold text-sm mb-3" style={{fontFamily:"Montserrat,sans-serif"}}>1. Which columns are which ({parsed.rows.length} rows in {fname})</h3>
        <div className="flex flex-wrap gap-4">{colSel("ticket","Ticket / product")}{colSel("amount","Amount paid")}{colSel("qty","Quantity")}{colSel("status","Payment status")}{colSel("date","Order date")}</div>
        {cols.amount>=0&&/total|price/i.test(parsed.headers[cols.amount]||"")&&<p className="text-xs mt-2" style={{color:C.warn}}>If people are on payment plans, pick the column with the amount actually paid, not the order total.</p>}
      </Card>
      {cols.ticket>=0&&<Card pad={false}>
        <Bar2 title="2. Match each ticket type to an Income line" right={unm?`${unm} not matched yet`:"all matched"}/>
        <table className="w-full text-sm" style={{borderCollapse:"collapse"}}>
          <thead><tr className="text-[11px] uppercase tracking-wide" style={{color:C.muted}}>{["In the export","Rows","Counts toward","Sold (new)","Now on Income tab"].map(h=><th key={h} className="text-left font-semibold px-4 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
          <tbody>{values.map(([v,n])=>{ const t=map[v]||""; const a=t&&t!=="ignore"&&agg?agg.byTarget[t]:null; const cur=t&&t!=="ignore"?curOf(t):null;
            return <tr key={v} style={{borderBottom:`1px solid ${C.line}`}}>
              <td className="px-4 py-2 font-medium">{v}</td><td className="px-4 py-2">{n}</td>
              <td className="px-4 py-2"><select value={t} onChange={e=>setMap({...map,[v]:e.target.value})} className="px-2 py-1 text-sm rounded-md" style={{border:`1px solid ${t?C.line:C.warn}`,width:330,color:t?C.ink:C.warn}}>
                <option value="">— choose —</option><option value="ignore">Ignore (not income we track)</option>{targets.map(x=><option key={x.key} value={x.key}>{x.label}</option>)}</select></td>
              <td className="px-4 py-2">{a?`${a.qty} · ${usd(a.total)}`:"—"}</td>
              <td className="px-4 py-2" style={{color:C.muted}}>{cur?`${cur.qty} · ${usd(cur.total)}`:"—"}</td>
            </tr>; })}</tbody>
        </table>
      </Card>}
      {agg&&<div className="flex items-center gap-3 flex-wrap">
        <button onClick={run} className="px-4 py-2 rounded-md text-sm font-semibold text-white flex items-center gap-2" style={{background:C.deep}}><Check size={15}/>Update Income actuals ({agg.counted} orders · {usd(agg.total)})</button>
        <span className="text-sm" style={{color:C.muted}}>{agg.excluded} refunded/cancelled left out{unm?` · ${unm} ticket type${unm>1?"s":""} not matched (left out)`:""}</span>
      </div>}
    </>}
  </div>;
}

function MonthlyReport({expenses,income,tracker,settings,fin,setFin,editor,go}){
  const months=useMemo(()=>{ const out=[]; let d=new Date(2026,6,1); const stop=new Date(2027,8,1); while(d<=stop){ out.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`); d=new Date(d.getFullYear(),d.getMonth()+1,1); } return out; },[]);
  const cur=todayISO2().slice(0,7);
  const [month,setMonth]=useState(months.includes(cur)?cur:months[months.length-1]);
  const [note,setNote]=useState((fin.notes||{})[month]||"");
  useEffect(()=>{ setNote((fin.notes||{})[month]||""); },[month]);
  const rep=useMemo(()=>FIN.buildMonthReport({month,expenses,tracker,income,estimate:(e)=>effEstimated(e,settings),history:fin.incomeHistory||[],closes:fin.closes||{}}),[month,expenses,tracker,income,settings,fin]);
  const html=()=>FIN.reportHTML(rep,{preparedBy:editor||"Andrew Thomas",note});
  const fname=`Convention Monthly Report ${month}`;
  const saveNote=()=>setFin({...fin,notes:{...(fin.notes||{}),[month]:note}});
  const print=()=>{ const w=window.open("","_blank"); if(!w){ window.alert("Allow pop-ups for the Hub to print the report."); return; } w.document.write(html()); w.document.close(); setTimeout(()=>w.print(),400); };
  const openCount=rep.open.unverified.length+rep.open.noLine.length+rep.open.noCategory.length;
  const close=()=>{ if(openCount&&!window.confirm(`${openCount} open item${openCount>1?"s":""} remain for ${rep.label}. Close the month anyway?`)) return;
    const monthEnd=`${month}-${String(new Date(+month.slice(0,4),+month.slice(5,7),0).getDate()).padStart(2,"0")}`;
    const has=(fin.incomeHistory||[]).some(h=>h.date.slice(0,7)===month);
    const hist=has?(fin.incomeHistory||[]):[...(fin.incomeHistory||[]),{date:todayISO2()<monthEnd?todayISO2():monthEnd,snap:FIN.incomeSnapshot(income)}];
    setFin({...fin,incomeHistory:hist,notes:{...(fin.notes||{}),[month]:note},closes:{...(fin.closes||{}),[month]:{closedAt:todayISO2(),by:editor||"",spentMonth:rep.spentMonth,spentToDate:rep.spentToDate,incToDate:rep.incToDate}}}, `Closed ${rep.label}`); };
  const reopen=()=>{ if(!window.confirm(`Reopen ${rep.label}? Its tracker entries become editable again.`)) return; const c={...(fin.closes||{})}; delete c[month]; setFin({...fin,closes:c}, `Reopened ${rep.label}`); };
  const emailText=`Hi Courtney,\n\nAttached is the Miami 2027 convention finance report for ${rep.label}.\n\n• Spent this month: ${usd(rep.spentMonth)} · to date ${usd(rep.spentToDate)} of ${usd(rep.budget)} (${pct(rep.budget?rep.spentToDate/rep.budget:0)})\n• Income to date: ${usd(rep.incToDate)} of ${usd(rep.incBudget)} earned-income budget; ${rep.paidRegs} of ${rep.budPaidRegs} paid registrations\n• Open items: ${openCount?`${rep.open.unverified.length} receipts not yet in QuickBooks, ${rep.open.noLine.length} untagged`:"none"}\n${note?`\n${note}\n`:""}\nThe CSV has the GL-level detail and the month's transactions.\n\nAndrew`;
  const btn="px-3 py-2 rounded-md text-sm font-semibold flex items-center gap-1.5";
  return <div className="space-y-4">
    <Card>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Month"><Select value={month} onChange={setMonth} options={months} w={130}/></Field>
        <div className="text-sm"><b>{rep.label}</b> {rep.closed?<Pill text={`Closed ${rep.closed.closedAt}`} color={C.pos}/>:<Pill text="Open" color={C.warn}/>}</div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button onClick={()=>downloadFile(html(),`${fname}.doc`,"application/msword")} className={btn} style={{background:C.deep,color:"#fff"}}><FileText size={15}/>Report (.doc)</button>
          <button onClick={print} className={btn} style={{background:C.chip,color:C.deep}}><Download size={15}/>Print / PDF</button>
          <button onClick={()=>downloadFile(FIN.reportCSV(rep),`${fname}.csv`,"text/csv")} className={btn} style={{background:C.chip,color:C.deep}}><FileSpreadsheet size={15}/>CSV</button>
          <button onClick={()=>{ navigator.clipboard&&navigator.clipboard.writeText(emailText); }} className={btn} style={{background:C.chip,color:C.deep}} title={emailText}><Mail size={15}/>Copy email</button>
          {rep.closed?<button onClick={reopen} className={btn} style={{border:`1px solid ${C.line}`,background:"#fff"}}>Reopen month</button>
            :<button onClick={close} className={btn} style={{background:C.gold,color:C.deep}}><Check size={15}/>Close month</button>}
        </div>
      </div>
      <div className="mt-3"><Field label="Note for Courtney (prints at the top)"><textarea value={note} onChange={e=>setNote(e.target.value)} onBlur={saveNote} rows={2} className="w-full px-2 py-1.5 text-sm rounded-md outline-none" style={{border:`1px solid ${C.line}`}} placeholder="e.g. JW Marriott 2nd deposit posts in February; MODS balance due Jul 30."/></Field></div>
    </Card>
    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))"}}>
      <Kpi label="Spent this month" value={usd(rep.spentMonth)} tone={C.deep}/>
      <Kpi label="Spent to date" value={usd(rep.spentToDate)} sub={`${pct(rep.budget?rep.spentToDate/rep.budget:0)} of ${usd(rep.budget)}`} tone={C.nile}/>
      <Kpi label="Income to date" value={usd(rep.incToDate)} sub={`${usd(rep.incMonth)} this month${rep.hasIncomeHistory?"":" (after 1st import)"}`} tone={C.pos}/>
      <Kpi label="Paid registrations" value={`${rep.paidRegs} / ${rep.budPaidRegs}`} sub={`${pct(rep.pace.sold)} sold · ${pct(rep.pace.elapsed)} of sales window gone`} tone={rep.pace.sold+0.05<rep.pace.elapsed?C.warn:C.goldInk}/>
    </div>
    {openCount+rep.open.qbDiff.length>0&&<Card style={{borderColor:C.gold,background:C.goldSoft}}>
      <h3 className="font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>Open items before you close {rep.label}</h3>
      <ul className="text-sm mt-2 space-y-1 list-disc pl-5">
        {rep.open.unverified.length>0&&<li>{rep.open.unverified.length} receipt{rep.open.unverified.length>1?"s":""} not yet matched in QuickBooks ({usd(rep.open.unverified.reduce((a,t)=>a+(t.cost||0),0))}). Run the QuickBooks import.</li>}
        {rep.open.noLine.length>0&&<li>{rep.open.noLine.length} transaction{rep.open.noLine.length>1?"s":""} without a budget line. <button className="font-semibold underline" onClick={()=>go&&go("tracker")}>Tag them</button></li>}
        {rep.open.noCategory.length>0&&<li>{rep.open.noCategory.length} without a QuickBooks category.</li>}
        {rep.open.qbDiff.length>0&&<li>{rep.open.qbDiff.length} coded differently in QuickBooks than on the receipt. Check with Courtney which is right.</li>}
      </ul>
    </Card>}
    <Card pad={false} style={{overflow:"hidden"}}>
      <Bar2 title="By QuickBooks category" right={`${usd(rep.spentMonth)} this month`}/>
      <div className="overflow-x-auto"><table className="w-full text-sm" style={{borderCollapse:"collapse"}}>
        <thead><tr className="text-[11px] uppercase tracking-wide" style={{color:C.muted}}>{["Category","Class","Budget","This month","To date","Remaining"].map(h=><th key={h} className="text-left font-semibold px-4 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{rep.glRows.map(r=><tr key={r.code+r.cls} style={{borderBottom:`1px solid ${C.line}`}}>
          <td className="px-4 py-1.5">{r.label}</td><td className="px-4 py-1.5" style={{color:C.muted}}>{r.cls}</td><td className="px-4 py-1.5">{usd(r.budget)}</td>
          <td className="px-4 py-1.5 font-semibold">{r.month?usd(r.month):"—"}</td><td className="px-4 py-1.5">{r.toDate?usd(r.toDate):"—"}</td>
          <td className="px-4 py-1.5 font-semibold" style={{color:r.remaining<0?C.neg:C.ink}}>{usd(r.remaining)}</td></tr>)}</tbody>
      </table></div>
    </Card>
    <Card pad={false} style={{overflow:"hidden"}}>
      <Bar2 title="Income — registration and products" right={`${usd(rep.incToDate)} of ${usd(rep.incBudget)}`}/>
      <div className="overflow-x-auto"><table className="w-full text-sm" style={{borderCollapse:"collapse"}}>
        <thead><tr className="text-[11px] uppercase tracking-wide" style={{color:C.muted}}>{["Line","Budget qty","Sold","% of budget","Rate per paid reg (budget → actual)","To date","This month"].map(h=><th key={h} className="text-left font-semibold px-4 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{rep.inc.filter(x=>x.budgetQty||x.qty).map((x,i)=>{ const a=rep.attach.find(z=>z.label===x.label&&z.sec===x.sec);
          return <tr key={i} style={{borderBottom:`1px solid ${C.line}`}}>
          <td className="px-4 py-1.5"><span className="text-[10px] uppercase mr-2" style={{color:C.muted}}>{x.sec}</span>{x.label}</td><td className="px-4 py-1.5">{x.budgetQty}</td><td className="px-4 py-1.5 font-semibold">{x.qty}</td>
          <td className="px-4 py-1.5">{x.budgetQty?pct(x.qty/x.budgetQty):"—"}</td><td className="px-4 py-1.5" style={{color:C.muted}}>{a?`${pct(a.budgetRate)} → ${pct(a.rate)}`:""}</td>
          <td className="px-4 py-1.5">{usd(x.total)}</td><td className="px-4 py-1.5">{rep.hasIncomeHistory?usd(x.monthTotal):"—"}</td></tr>; })}</tbody>
      </table></div>
    </Card>
  </div>;
}

/* ============================== QUICKBOOKS / BY GL ====================== */
function QbSelect({value,onChange,w=180,warnBlank}){
  const known=!value||QB_BY_CODE[value];
  const blank=!value;
  return <select value={value||""} onChange={e=>onChange(e.target.value)} title={value?qbLabel(value):"No QuickBooks category"} className="px-2 py-1 text-sm outline-none rounded-md font-medium" style={{border:`1px solid ${blank&&warnBlank?C.warn:C.line}`,background:"#fff",width:w,color:blank?(warnBlank?C.warn:C.muted):C.ink}}>
    <option value="">— QuickBooks category —</option>
    {!known&&<option value={value}>{value} (typed, not in list)</option>}
    {QB_CATEGORIES.map(c=><option key={c.code} value={c.code}>{qbLabel(c.code)}</option>)}
  </select>;
}
const GL_CLASSES=["90 Convention","20 Foundation","75 Housing"];
function GLView({expenses,setExpenses,tracker,settings,go}){
  const [open,setOpen]=useState({}); const [showEmpty,setShowEmpty]=useState(false);
  const lineById=useMemo(()=>Object.fromEntries((expenses||[]).map(e=>[e.id,e])),[expenses]);
  const data=useMemo(()=>{
    const rows={}; const get=(code)=>rows[code]||(rows[code]={code,bud:{},act:{},lines:[],entries:[],inherited:0});
    (expenses||[]).forEach(e=>{ const code=e.qbCategory||"__none"; const r=get(code); const cls=qbClass(e.entity); const est=effEstimated(e,settings); r.bud[cls]=(r.bud[cls]||0)+est; r.lines.push(e); });
    (tracker||[]).forEach(t=>{ const ln=lineById[t.budgetLineId]; const code=t.account||(ln&&ln.qbCategory)||"__none"; const r=get(code); const cls=ln?qbClass(ln.entity):"90 Convention"; r.act[cls]=(r.act[cls]||0)+(t.cost||0); r.entries.push(t); if(!t.account&&ln&&ln.qbCategory) r.inherited++; });
    const order=[...QB_CATEGORIES.map(c=>c.code)]; Object.keys(rows).forEach(k=>{ if(!order.includes(k)) order.push(k); });
    return order.map(k=>rows[k]||{code:k,bud:{},act:{},lines:[],entries:[],inherited:0});
  },[expenses,tracker,settings,lineById]);
  const sum=(o)=>Object.values(o).reduce((a,b)=>a+b,0);
  const totB=data.reduce((a,r)=>a+sum(r.bud),0), totA=data.reduce((a,r)=>a+sum(r.act),0);
  const unmapped=(expenses||[]).filter(e=>!e.qbCategory).length;
  const entriesBlank=(tracker||[]).filter(t=>!t.account).length;
  const mismatched=(tracker||[]).filter(t=>{ const ln=lineById[t.budgetLineId]; return t.account&&ln&&ln.qbCategory&&ln.qbCategory!==t.account; }).length;
  const shown=data.filter(r=>showEmpty||r.lines.length||r.entries.length);
  const label=(code)=>code==="__none"?"No QuickBooks category yet":qbLabel(code);
  const patchLine=(id,v)=>setExpenses(expenses.map(e=>e.id===id?{...e,qbCategory:v}:e), `Set QuickBooks category on “${lineById[id]?.item||id}”`);
  const exportCSV=()=>{
    const q=(x)=>`"${String(x??"").replace(/"/g,'""')}"`;
    const head=["Account","QuickBooks Category","Class","Budget line","Budget category","Estimate","Actual (tracker)","Note"];
    const out=[head.join(",")];
    data.forEach(r=>{ const c=QB_BY_CODE[r.code];
      r.lines.forEach(e=>{ const act=(tracker||[]).filter(t=>t.budgetLineId===e.id&&(t.account||e.qbCategory)===r.code).reduce((a,t)=>a+(t.cost||0),0);
        out.push([c?c.acct:"",label(r.code),qbClass(e.entity),e.item,e.category,Math.round(effEstimated(e,settings)),act.toFixed(2),qbNoteFor(e)].map(q).join(",")); });
      r.entries.filter(t=>{ const ln=lineById[t.budgetLineId]; return !ln||(ln.qbCategory||"__none")!==r.code; }).forEach(t=>{ const ln=lineById[t.budgetLineId];
        out.push([c?c.acct:"",label(r.code),ln?qbClass(ln.entity):"90 Convention",`Tracker: ${t.vendor||""} ${t.date||""}`,ln?`(line: ${ln.item})`:"(no budget line)",0,(t.cost||0).toFixed(2),"Coded differently from its budget line"].map(q).join(",")); });
    });
    downloadFile(out.join("\n"),"convention_budget_by_GL.csv","text/csv"); };
  return <div className="space-y-5">
    <SectionTitle sub="Every budget line carries a QuickBooks category (GL line); class follows who pays. Budget rolls up by category from the lines. Actuals roll up from Expense Tracker entries by their own QuickBooks Category — a blank entry counts under its budget line's category until you set it.">Budget by GL (QuickBooks)</SectionTitle>
    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))"}}>
      <Kpi label="Budget" value={usd(totB)} tone={C.deep}/><Kpi label="Actual logged" value={usd(totA)} tone={C.nile}/>
      <Kpi label="Lines without a category" value={unmapped} sub={unmapped?"set below or apply the Dec 18 update":"all mapped"} tone={unmapped?C.warn:C.pos}/>
      <Kpi label="Tracker entries, category blank" value={entriesBlank} sub={entriesBlank?"counted under line default":"all set"} tone={entriesBlank?C.warn:C.pos}/>
      <Kpi label="Entries coded off their line" value={mismatched} sub="fine if QuickBooks coded it that way" tone={C.goldInk}/>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold" style={{background:C.chip,color:C.deep}}><Download size={15}/>Export CSV for Courtney</button>
      <label className="flex items-center gap-2 text-sm" style={{color:C.muted}}><input type="checkbox" checked={showEmpty} onChange={e=>setShowEmpty(e.target.checked)} style={{accentColor:C.deep}}/>Show categories with no lines</label>
      {entriesBlank>0&&<button onClick={()=>go&&go("tracker")} className="text-sm font-semibold" style={{color:C.nile}}>Set tracker categories →</button>}
    </div>
    <Card pad={false} style={{overflow:"hidden"}}>
      <div className="overflow-x-auto"><table className="w-full text-sm" style={{borderCollapse:"collapse",minWidth:980}}>
        <thead><tr style={{background:C.deep,color:"#dfe9e8"}} className="text-[11px] uppercase tracking-wide">
          {["QuickBooks category",...GL_CLASSES,"Budget","Actual","Remaining","Lines"].map(h=><th key={h} className="text-left font-semibold px-3 py-2 whitespace-nowrap">{h}</th>)}</tr></thead>
        <tbody>{shown.map(r=>{ const b=sum(r.bud), a=sum(r.act), rem=b-a, isOpen=!!open[r.code];
          return <React.Fragment key={r.code}>
            <tr onClick={()=>setOpen({...open,[r.code]:!isOpen})} className="cursor-pointer" style={{borderBottom:`1px solid ${C.line}`,background:r.code==="__none"?"#fdf6e9":(a>b&&b>0?"#fdf3ef":"transparent")}}>
              <td className="px-3 py-2 font-semibold whitespace-nowrap"><ChevronDown size={13} style={{display:"inline",transform:isOpen?"none":"rotate(-90deg)",color:C.muted}}/> {label(r.code)}</td>
              {GL_CLASSES.map(c=><td key={c} className="px-3 py-2" style={{color:r.bud[c]?C.ink:C.muted}}>{r.bud[c]?usd(r.bud[c]):"—"}</td>)}
              <td className="px-3 py-2 font-semibold">{usd(b)}</td>
              <td className="px-3 py-2">{a?usd(a):<span style={{color:C.muted}}>—</span>}{r.inherited>0&&<span className="text-[10px] ml-1" style={{color:C.warn}} title="Entries with a blank QuickBooks Category, counted under their line's category">({r.inherited} inherited)</span>}</td>
              <td className="px-3 py-2 font-semibold" style={{color:rem<0?C.neg:C.ink}}>{usd(rem)}</td>
              <td className="px-3 py-2" style={{color:C.muted}}>{r.lines.length}{r.entries.length?` · ${r.entries.length} entries`:""}</td>
            </tr>
            {isOpen&&r.lines.map(e=><tr key={e.id} style={{borderBottom:`1px solid ${C.line}`,background:"#fafcfb"}}>
              <td className="pl-8 pr-3 py-1.5" colSpan={2}><div className="font-medium">{e.item}</div><div className="text-[11px]" style={{color:C.muted}}>{e.category} · {qbClass(e.entity)}{qbNoteFor(e)?` · ${qbNoteFor(e)}`:""}</div></td>
              <td className="px-3 py-1.5" colSpan={2}><span onClick={ev=>ev.stopPropagation()}><QbSelect value={e.qbCategory||""} onChange={v=>patchLine(e.id,v)} w={230}/></span></td>
              <td className="px-3 py-1.5">{usd(effEstimated(e,settings))}</td>
              <td className="px-3 py-1.5" colSpan={3} style={{color:C.muted}}>{(()=>{ const act=(tracker||[]).filter(t=>t.budgetLineId===e.id).reduce((a,t)=>a+(t.cost||0),0); return act?`${usd(act)} logged on this line`:""; })()}</td>
            </tr>)}
            {isOpen&&r.entries.filter(t=>{ const ln=lineById[t.budgetLineId]; return !ln||(ln.qbCategory||"__none")!==r.code; }).map(t=><tr key={t.id} style={{borderBottom:`1px solid ${C.line}`,background:"#fffaf4"}}>
              <td className="pl-8 pr-3 py-1.5 text-[12px]" colSpan={5}>Tracker: {t.vendor||"(no vendor)"} {t.date?`· ${t.date}`:""} <span style={{color:C.muted}}>· {lineById[t.budgetLineId]?`line “${lineById[t.budgetLineId].item}” is ${qbLabel(lineById[t.budgetLineId].qbCategory)||"unmapped"}`:"not tagged to a budget line"}</span></td>
              <td className="px-3 py-1.5" colSpan={3}>{usd(t.cost)}</td>
            </tr>)}
          </React.Fragment>; })}
          <tr style={{background:C.chip}} className="font-semibold"><td className="px-3 py-2">Total</td>{GL_CLASSES.map(c=><td key={c} className="px-3 py-2">{usd(data.reduce((a,r)=>a+(r.bud[c]||0),0))}</td>)}<td className="px-3 py-2">{usd(totB)}</td><td className="px-3 py-2">{usd(totA)}</td><td className="px-3 py-2">{usd(totB-totA)}</td><td></td></tr>
        </tbody>
      </table></div>
    </Card>
    <Card style={{borderColor:C.gold,background:C.goldSoft}}>
      <h3 className="font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>Open items for Courtney</h3>
      <ul className="text-sm mt-2 space-y-1 list-disc pl-5">
        <li>No budget line codes to <b>6731 Recognition-Chapter</b>. Denver budgeted $8,000 for chapter awards there. Add an awards line if awards are paid from convention.</li>
        <li>Stripe / card processing fees (<b>6620 Merchant Account Fees</b>) aren't in the category list or the budget. Denver ran $6,528.</li>
        <li>Denver coded board-meeting lines to class <b>10 GA</b>, not 90 Convention. Confirm the class for Governance & Board Meetings and Board Meeting Meals.</li>
        <li>Staff Compensation ($6K) sits on Staff Bonus (Gift Cards). Confirm, or move it to payroll.</li>
      </ul>
    </Card>
  </div>;
}

/* ============================== TRACKER ================================= */
const TRK_COLS=[["date","Date","date",120],["vendor","Vendor / Payee","txt",150],["cost","Total Cost","num",100],["desc","Description","txt",180],["category","Category","txt",150],["subcategory","Subcategory","txt",130],["dept","Dept","txt",90],["project","Project","txt",110],["account","QuickBooks Category","qb",200],["method","Payment Method","sel",140],["pstatus","Payment Status","sel",140],["requestedBy","Requested By","txt",120],["approvedBy","Approved By","txt",120],["approvalDate","Approval Date","date",120],["contractReq","Contract Req?","chk",90],["contractSigned","Signed?","chk",80],["grantable","Grantable?","chk",90],["grantPct","Grant %","num",80]];
function Tracker({tracker,setTracker,expenses,settings,closes={}}){
  const [q,setQ]=useState(""); const [statusF,setStatusF]=useState("All"); const [srcF,setSrcF]=useState("All entries");
  const locked=(r)=>!!(r&&r.date&&closes[FIN.monthOf(r.date)]);
  const lockMsg=(r)=>window.alert(`${FIN.monthLabel(FIN.monthOf(r.date))} is closed, so its entries are locked. Reopen the month under Finance & Monthly Report to change it.`);
  const blank=()=>({id:uid("t"),date:"",vendor:"",cost:0,desc:"",category:"",subcategory:"",dept:"DSP",project:"Miami 2027 Convention",account:"",method:"—",pstatus:"Not started",requestedBy:"",approvedBy:"",approvalDate:"",contractReq:false,contractSigned:false,grantable:false,grantPct:0,budgetLineId:""});
  const add=()=> setTracker([blank(),...tracker], "Added expense-tracker entry");
  const patch=(id,f,v)=>{ const cur=tracker.find(r=>r.id===id); if(locked(cur)){ lockMsg(cur); return; } if(f==="date"&&closes[FIN.monthOf(v)]){ window.alert(`${FIN.monthLabel(FIN.monthOf(v))} is closed. Pick a date in an open month.`); return; } setTracker(tracker.map(r=>r.id===id?{...r,[f]:v}:r)); };
  const del=(r)=>{ if(locked(r)){ lockMsg(r); return; } setTracker(tracker.filter(x=>x.id!==r.id), `Deleted tracker entry ${r.vendor||""}`); };
  const expList=expenses||[];
  const lineLabel=(id)=>{ const e=expList.find(x=>x.id===id); return e?`${e.item}`:""; };
  const byCat=useMemo(()=>{ const g={}; expList.forEach(e=>{(g[e.category]=g[e.category]||[]).push(e);}); return g; },[expList]);
  const SRC_FILTERS={"All entries":()=>true,"Not yet in QuickBooks":r=>!r.verified,"No budget line":r=>!r.budgetLineId,"QuickBooks coded differently":r=>!!r.qbDiff};
  const filtered=tracker.filter(r=>SRC_FILTERS[srcF](r)&&(statusF==="All"||r.pstatus===statusF)&&(q===""||(r.vendor+r.desc+r.category+r.account+lineLabel(r.budgetLineId)).toLowerCase().includes(q.toLowerCase())));
  const spent=filtered.reduce((a,r)=>a+(r.cost||0),0); const lineById=Object.fromEntries((expenses||[]).map(e=>[e.id,e])); const trkGrant=(r)=>{ const ln=lineById[r.budgetLineId]; if(ln) return (r.cost||0)*grantFrac(ln,settings||{}); return r.grantable?(r.cost||0)*(r.grantPct||0)/100:0; }; const grantAmt=filtered.reduce((a,r)=>a+trkGrant(r),0);
  const untagged=tracker.filter(r=>!r.budgetLineId).length;
  const lineQb=(r)=>{ const ln=expList.find(x=>x.id===r.budgetLineId); return ln?ln.qbCategory||"":""; };
  const blankQb=tracker.filter(r=>!r.account&&lineQb(r)).length;
  const fillQb=()=> setTracker(tracker.map(r=>(!r.account&&lineQb(r))?{...r,account:lineQb(r)}:r), `Filled ${blankQb} blank QuickBooks categories from their budget lines`);
  const exportCSV=()=>{ const head=["Date","Vendor","Total Cost","Description","Category","Subcategory","Dept","Project","QuickBooks Category","QB Class","Payment Method","Payment Status","Requested By","Approved By","Approval Date","Contract Req","Contract Signed","Grantable","Grant %","Grant Amount","Budget Line"];
    const lines=[head.join(",")].concat(tracker.map(r=>[r.date,r.vendor,r.cost,r.desc,r.category,r.subcategory,r.dept,r.project,qbLabel(r.account),(lineById[r.budgetLineId]?qbClass(lineById[r.budgetLineId].entity):""),r.method,r.pstatus,r.requestedBy,r.approvedBy,r.approvalDate,r.contractReq?"Yes":"No",r.contractSigned?"Yes":"No",r.grantable?"Yes":"No",r.grantPct,(r.grantable?(r.cost*r.grantPct/100):0).toFixed(2),lineLabel(r.budgetLineId)].map(x=>`"${String(x??"").replace(/"/g,'""')}"`).join(",")));
    downloadFile(lines.join("\n"),"convention_expense_tracker.csv","text/csv"); };
  return <div className="space-y-5">
    <SectionTitle sub="Log every committed cost, then tag it to a budget line so it rolls up into that line's Actual on the Budget tab. Grant amount follows the tagged budget line’s grant tier and undergrad share.">Expense Tracker</SectionTitle>
    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))"}}>
      <Kpi label="Logged spend" value={usd(spent)} tone={C.deep}/><Kpi label="Entries" value={filtered.length} tone={C.nile}/><Kpi label="Grant-eligible $" value={usd(grantAmt)} tone={C.goldInk}/><Kpi label="Untagged to a line" value={untagged} sub={untagged?"won't roll into Budget":"all tagged"} tone={untagged?C.warn:C.pos}/>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 px-3 py-2 rounded-md" style={{background:"#fff",border:`1px solid ${C.line}`}}><Search size={15} style={{color:C.muted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search vendor, item, account…" className="outline-none text-sm" style={{width:220}}/></div>
      <Select value={statusF} onChange={setStatusF} options={["All",...PAY_STATUS]} w={150}/>
      <Select value={srcF} onChange={setSrcF} options={Object.keys(SRC_FILTERS)} w={210}/>
      <button onClick={add} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add expense</button>
      <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold" style={{background:C.chip,color:C.deep}}><Download size={15}/>Export CSV</button>
      {blankQb>0&&<button onClick={fillQb} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-semibold" style={{background:C.goldSoft,color:C.goldInk,border:`1px solid ${C.gold}`}} title="Sets each blank QuickBooks Category to its budget line's category. Check against how QuickBooks actually coded the transaction.">Fill {blankQb} blank QB categor{blankQb===1?"y":"ies"} from budget line</button>}
    </div>
    <Card pad={false} style={{overflow:"hidden"}}>
      <div className="overflow-x-auto"><table className="text-sm" style={{borderCollapse:"collapse",minWidth:2120}}>
        <thead><tr style={{background:C.deep,color:"#dfe9e8"}} className="text-[11px] uppercase tracking-wide">{TRK_COLS.map(c=><th key={c[0]} className="text-left font-semibold px-3 py-2 whitespace-nowrap">{c[1]}</th>)}<th className="px-3 py-2 text-left font-semibold whitespace-nowrap">Source</th><th className="px-3 py-2 text-left font-semibold whitespace-nowrap">Budget Line ⤴</th><th className="px-3 py-2 text-left font-semibold whitespace-nowrap">Grant $</th><th></th></tr></thead>
        <tbody>
          {filtered.length===0 && <tr><td colSpan={TRK_COLS.length+4} className="px-4 py-10 text-center" style={{color:C.muted}}>No expenses logged yet. Add your first committed cost to start tracking.</td></tr>}
          {filtered.map(r=><tr key={r.id} style={{borderBottom:`1px solid ${C.line}`,background:locked(r)?"#f6f8f7":"transparent"}}>
            {TRK_COLS.map(c=><td key={c[0]} className="px-3 py-2 whitespace-nowrap">
              {c[2]==="txt"&&<TxtCell value={r[c[0]]} onChange={v=>patch(r.id,c[0],v)} w={c[3]}/>}
              {c[2]==="num"&&<NumCell value={r[c[0]]} onChange={v=>patch(r.id,c[0],v)} prefix={c[0]==="cost"?"$":""} w={c[3]} step="0.01"/>}
              {c[2]==="date"&&<input type="date" value={r[c[0]]||""} onChange={e=>patch(r.id,c[0],e.target.value)} className="px-2 py-1 text-sm rounded-md outline-none" style={{border:`1px solid ${C.line}`,width:c[3]}}/>}
              {c[2]==="sel"&&<Select value={r[c[0]]} onChange={v=>patch(r.id,c[0],v)} options={c[0]==="method"?PAY_METHOD:PAY_STATUS} w={c[3]}/>}
              {c[2]==="qb"&&<div><QbSelect value={r.account||""} onChange={v=>patch(r.id,"account",v)} w={c[3]} warnBlank/>{!r.account&&lineQb(r)&&<div className="text-[10px]" style={{color:C.muted}}>line default: {qbLabel(lineQb(r))}</div>}</div>}
              {c[2]==="chk"&&<input type="checkbox" checked={!!r[c[0]]} onChange={e=>patch(r.id,c[0],e.target.checked)} style={{width:16,height:16,accentColor:C.deep}}/>}
            </td>)}
            <td className="px-3 py-2 whitespace-nowrap"><SourceBadge r={r} locked={locked(r)}/></td>
            <td className="px-3 py-2 whitespace-nowrap">
              <select value={r.budgetLineId||""} onChange={e=>{ if(locked(r)){ lockMsg(r); return; } const id=e.target.value; const ln=expList.find(x=>x.id===id); setTracker(tracker.map(x=>x.id===r.id?{...x,budgetLineId:id,account:x.account||(ln&&ln.qbCategory)||""}:x)); }} className="px-2 py-1 text-sm outline-none rounded-md font-medium" style={{border:`1px solid ${r.budgetLineId?C.line:C.warn}`,background:"#fff",width:210,color:r.budgetLineId?C.ink:C.warn}}>
                <option value="">— tag to a budget line —</option>
                {Object.entries(byCat).map(([cat,rows])=><optgroup key={cat} label={cat}>{rows.map(e=><option key={e.id} value={e.id}>{e.item}</option>)}</optgroup>)}
              </select>
            </td>
            <td className="px-3 py-2 font-semibold whitespace-nowrap" style={{color:C.goldInk}}>{trkGrant(r)>0?usd(trkGrant(r)):"—"}</td>
            <td className="px-2 py-2"><button onClick={()=>del(r)} style={{color:C.muted}}><Trash2 size={15}/></button></td>
          </tr>)}
        </tbody>
      </table></div>
    </Card>
  </div>;
}

/* ============================== INCOME + SPONSORS ====================== */
function Income({income,setIncome,sponsors,setSponsors,headcount}){
  const set=(section,arr,note)=> setIncome({...income,[section]:arr}, note);
  const patch=(section,id,f,v)=> set(section,income[section].map(r=>r.id===id?{...r,[f]:v}:r));
  const del=(section,id)=> set(section,income[section].filter(r=>r.id!==id),"Removed an income line");
  const groups=["Undergraduate","Alumni","Guests"]; const regBy=g=>income.registration.filter(r=>r.group===g);
  const regTotal=income.registration.reduce((a,r)=>a+r.qty*r.price,0);
  const addonRev=income.addons.reduce((a,r)=>a+r.attendees*r.price,0); const addonSurplus=income.addons.reduce((a,r)=>a+r.attendees*(r.price-r.cost),0);
  const itemRev=income.items.reduce((a,r)=>a+r.qty*r.price,0); const itemSurplus=income.items.reduce((a,r)=>a+r.qty*(r.price-r.cost),0);
  const otherBud=income.other.reduce((a,r)=>a+(r.budgeted||0),0);
  const sponCommitted=sponsors.filter(s=>["Committed","Invoiced","Paid"].includes(s.stage)).reduce((a,s)=>a+(s.amount||0),0);
  const sponPaid=sponsors.filter(s=>s.stage==="Paid").reduce((a,s)=>a+(s.amount||0),0); const sponPipeline=sponsors.reduce((a,s)=>a+(s.amount||0),0);
  const grand=regTotal+addonRev+itemRev+otherBud+sponCommitted; const hc=headcount;
  const sPatch=(id,f,v)=> setSponsors(sponsors.map(s=>s.id===id?{...s,[f]:v}:s));
  const sStage=(s,v)=> setSponsors(sponsors.map(x=>x.id===s.id?{...x,stage:v}:x), `Sponsor “${s.name}” → ${v}`);
  const sAdd=()=> setSponsors([...sponsors,{id:uid("s"),name:"New sponsor",tier:"Bronze",amount:0,stage:"Prospect",contact:"",note:""}], "Added sponsor to pipeline");
  const sDel=(s)=> setSponsors(sponsors.filter(x=>x.id!==s.id), `Removed sponsor “${s.name}”`);

  return <div className="space-y-6">
    <SectionTitle sub="This tab drives everything. Registration quantities below set your total headcount — which every per-head expense and the student-attribution math reads from.">Income</SectionTitle>

    <div className="flex flex-wrap items-center gap-5 px-5 py-4 rounded-xl" style={{background:C.deep,color:"#fff"}}>
      <div className="flex items-center gap-2"><Users size={20} style={{color:C.gold}}/><div><div style={{fontFamily:"Montserrat,sans-serif",fontWeight:700}} className="text-2xl leading-none">{hc.total}</div><div className="text-[11px]" style={{color:"#a9c3c1"}}>total attendees expected</div></div></div>
      <div className="h-9 w-px" style={{background:"#2f5753"}}/>
      <HcChip label="Undergrad" v={hc.undergrad} a={hc.actualUndergrad}/><HcChip label="Alumni" v={hc.alumni} a={hc.actualAlumni}/><HcChip label="Guests" v={hc.guest} a={hc.actualGuest}/><HcChip label="Discounted" v={hc.disc}/>
      <div className="ml-auto text-right"><div className="text-[11px]" style={{color:"#a9c3c1"}}>Registered so far</div><div style={{fontFamily:"Montserrat,sans-serif",fontWeight:700,color:C.gold}} className="text-xl">{hc.actual}</div></div>
    </div>

    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(165px,1fr))"}}>
      <Kpi label="Projected income" value={usd(grand)} tone={C.pos} accent/><Kpi label="Registration" value={usd(regTotal)} tone={C.deep}/><Kpi label="Sponsorship committed" value={usd(sponCommitted)} sub={usd(sponPaid)+" paid"} tone={C.goldInk}/><Kpi label="Add-ons + items surplus" value={usd(addonSurplus+itemSurplus)} tone={C.nile}/>
    </div>

    <Card pad={false}>
      <Bar2 title="Registration pricing — sets your headcount" right={usd(regTotal)} action={<button onClick={()=>set("registration",[...income.registration,{id:uid("r"),group:"Alumni",tier:"New tier",qty:0,price:0,actualQty:0,actualTotal:0,window:""}])} className="text-xs flex items-center gap-1 font-semibold" style={{color:C.gold}}><Plus size={13}/>Add tier</button>}/>
      {groups.map(g=> regBy(g).length>0 && <div key={g}>
        <div className="px-4 pt-3 pb-1 text-xs font-bold uppercase tracking-wide" style={{color:C.nile}}>{g} · {regBy(g).reduce((a,r)=>a+(r.qty||0),0)} expected</div>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Group","Tier","Window","Proj. qty","Price","Projected","Actual qty","Actual $",""].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-1.5" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
          <tbody>{regBy(g).map(r=><tr key={r.id} style={{borderBottom:`1px solid ${C.line}`}}>
            <td className="px-3 py-2"><select value={r.group||""} onChange={e=>patch("registration",r.id,"group",e.target.value)} className="text-sm px-2 py-1" style={{border:`1px solid ${C.line}`,borderRadius:6}}>{groups.map(g=><option key={g} value={g}>{g}</option>)}</select></td><td className="px-3 py-2"><TxtCell value={r.tier} onChange={v=>patch("registration",r.id,"tier",v)} w={170}/></td>
            <td className="px-3 py-2"><TxtCell value={r.window} onChange={v=>patch("registration",r.id,"window",v)} w={150}/></td>
            <td className="px-3 py-2"><NumCell value={r.qty} onChange={v=>patch("registration",r.id,"qty",v)} w={62}/></td>
            <td className="px-3 py-2"><NumCell value={r.price} onChange={v=>patch("registration",r.id,"price",v)} prefix="$" w={82}/></td>
            <td className="px-3 py-2 font-semibold">{usd(r.qty*r.price)}</td>
            <td className="px-3 py-2"><NumCell value={r.actualQty} onChange={v=>patch("registration",r.id,"actualQty",v)} w={62}/></td>
            <td className="px-3 py-2"><NumCell value={r.actualTotal} onChange={v=>patch("registration",r.id,"actualTotal",v)} prefix="$" w={90}/></td>
            <td className="px-2 py-2"><button onClick={()=>del("registration",r.id)} style={{color:C.muted}}><Trash2 size={14}/></button></td>
          </tr>)}</tbody></table></div></div>)}
    </Card>

    <Card pad={false}>
      <Bar2 title="Sponsorship pipeline" right={`${usd(sponCommitted)} committed · ${usd(sponPipeline)} pipeline`} action={<button onClick={sAdd} className="text-xs flex items-center gap-1 font-semibold" style={{color:C.goldInk}}><Plus size={13}/>Add sponsor</button>}/>
      <div className="flex gap-2 px-4 pt-3 flex-wrap">{SPONSOR_STAGES.map(st=>{ const tot=sponsors.filter(s=>s.stage===st).reduce((a,s)=>a+(s.amount||0),0); const ct=sponsors.filter(s=>s.stage===st).length;
        return <div key={st} className="px-3 py-2 rounded-lg text-center" style={{background:STAGE_COLOR[st]+"18",minWidth:96}}><div className="text-[10px] font-semibold uppercase" style={{color:STAGE_COLOR[st]}}>{st}</div><div className="font-semibold text-sm">{usd(tot)}</div><div className="text-[10px]" style={{color:C.muted}}>{ct} sponsor{ct!==1?"s":""}</div></div>; })}</div>
      <div className="overflow-x-auto mt-2"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Sponsor","Tier","Amount","Stage","Contact","Note",""].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{sponsors.map(s=><tr key={s.id} style={{borderBottom:`1px solid ${C.line}`}}>
          <td className="px-3 py-2"><TxtCell value={s.name} onChange={v=>sPatch(s.id,"name",v)} w={170}/></td>
          <td className="px-3 py-2"><TxtCell value={s.tier} onChange={v=>sPatch(s.id,"tier",v)} w={80}/></td>
          <td className="px-3 py-2"><NumCell value={s.amount} onChange={v=>sPatch(s.id,"amount",v)} prefix="$" w={96}/></td>
          <td className="px-3 py-2"><Select value={s.stage} onChange={v=>sStage(s,v)} options={SPONSOR_STAGES} w={120} color={STAGE_COLOR[s.stage]}/></td>
          <td className="px-3 py-2"><TxtCell value={s.contact} onChange={v=>sPatch(s.id,"contact",v)} w={130}/></td>
          <td className="px-3 py-2"><TxtCell value={s.note} onChange={v=>sPatch(s.id,"note",v)} w={170}/></td>
          <td className="px-2 py-2"><button onClick={()=>sDel(s)} style={{color:C.muted}}><Trash2 size={14}/></button></td>
        </tr>)}</tbody></table></div>
      <div className="px-4 py-2 text-[11px]" style={{color:C.muted}}>Committed + Invoiced + Paid flows into projected income. Prospect and Contacted are upside, not yet counted.</div>
    </Card>

    <Card pad={false}>
      <Bar2 title="Add-on revenue (assumptions → actuals)" right={`${usd(addonRev)} rev · ${usd(addonSurplus)} surplus`} action={<button onClick={()=>set("addons",[...income.addons,{id:uid("a"),event:"New add-on",attendees:0,cost:0,price:0,actualAttendees:0,actualRevenue:0}])} className="text-xs flex items-center gap-1 font-semibold" style={{color:C.gold}}><Plus size={13}/>Add</button>}/>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Event","Proj. #","Unit cost","Sale price","Surplus","Actual #","Actual rev",""].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{income.addons.map(r=><tr key={r.id} style={{borderBottom:`1px solid ${C.line}`}}>
          <td className="px-3 py-2"><TxtCell value={r.event} onChange={v=>patch("addons",r.id,"event",v)} w={210}/></td>
          <td className="px-3 py-2"><NumCell value={r.attendees} onChange={v=>patch("addons",r.id,"attendees",v)} w={58}/></td>
          <td className="px-3 py-2"><NumCell value={r.cost} onChange={v=>patch("addons",r.id,"cost",v)} prefix="$" w={76}/></td>
          <td className="px-3 py-2"><NumCell value={r.price} onChange={v=>patch("addons",r.id,"price",v)} prefix="$" w={76}/></td>
          <td className="px-3 py-2 font-semibold" style={{color:C.pos}}>{usd(r.attendees*(r.price-r.cost))}</td>
          <td className="px-3 py-2"><NumCell value={r.actualAttendees} onChange={v=>patch("addons",r.id,"actualAttendees",v)} w={58}/></td>
          <td className="px-3 py-2"><NumCell value={r.actualRevenue} onChange={v=>patch("addons",r.id,"actualRevenue",v)} prefix="$" w={90}/></td>
          <td className="px-2 py-2"><button onClick={()=>del("addons",r.id)} style={{color:C.muted}}><Trash2 size={14}/></button></td>
        </tr>)}</tbody></table></div>
    </Card>

    <Card pad={false}>
      <Bar2 title="Items sold (assumptions → actuals)" right={`${usd(itemRev)} rev · ${usd(itemSurplus)} surplus`} action={<button onClick={()=>set("items",[...income.items,{id:uid("i"),item:"New item",qty:0,cost:0,price:0,actualQty:0,actualRevenue:0}])} className="text-xs flex items-center gap-1 font-semibold" style={{color:C.gold}}><Plus size={13}/>Add</button>}/>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Item","Proj. qty","Unit cost","Sale price","Surplus","Actual qty","Actual rev",""].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{income.items.map(r=><tr key={r.id} style={{borderBottom:`1px solid ${C.line}`}}>
          <td className="px-3 py-2"><TxtCell value={r.item} onChange={v=>patch("items",r.id,"item",v)} w={190}/></td>
          <td className="px-3 py-2"><NumCell value={r.qty} onChange={v=>patch("items",r.id,"qty",v)} w={58}/></td>
          <td className="px-3 py-2"><NumCell value={r.cost} onChange={v=>patch("items",r.id,"cost",v)} prefix="$" w={76}/></td>
          <td className="px-3 py-2"><NumCell value={r.price} onChange={v=>patch("items",r.id,"price",v)} prefix="$" w={76}/></td>
          <td className="px-3 py-2 font-semibold" style={{color:C.pos}}>{usd(r.qty*(r.price-r.cost))}</td>
          <td className="px-3 py-2"><NumCell value={r.actualQty} onChange={v=>patch("items",r.id,"actualQty",v)} w={58}/></td>
          <td className="px-3 py-2"><NumCell value={r.actualRevenue} onChange={v=>patch("items",r.id,"actualRevenue",v)} prefix="$" w={90}/></td>
          <td className="px-2 py-2"><button onClick={()=>del("items",r.id)} style={{color:C.muted}}><Trash2 size={14}/></button></td>
        </tr>)}</tbody></table></div>
    </Card>

    <Card pad={false}>
      <Bar2 title="Funding & other income (budget → actual)" right={usd(otherBud)} action={<button onClick={()=>set("other",[...income.other,{id:uid("o"),label:"New source",budgeted:0,actual:0,note:""}])} className="text-xs flex items-center gap-1 font-semibold" style={{color:C.gold}}><Plus size={13}/>Add</button>}/>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Source","Budgeted","Actual","Variance","Note",""].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{income.other.map(r=><tr key={r.id} style={{borderBottom:`1px solid ${C.line}`}}>
          <td className="px-3 py-2"><TxtCell value={r.label} onChange={v=>patch("other",r.id,"label",v)} w={200}/></td>
          <td className="px-3 py-2"><NumCell value={r.budgeted} onChange={v=>patch("other",r.id,"budgeted",v)} prefix="$" w={104}/></td>
          <td className="px-3 py-2"><NumCell value={r.actual} onChange={v=>patch("other",r.id,"actual",v)} prefix="$" w={104}/></td>
          <td className="px-3 py-2 font-semibold" style={{color:(r.actual-r.budgeted)>=0?C.pos:C.neg}}>{usd((r.actual||0)-(r.budgeted||0))}</td>
          <td className="px-3 py-2"><TxtCell value={r.note} onChange={v=>patch("other",r.id,"note",v)} w={210}/></td>
          <td className="px-2 py-2"><button onClick={()=>del("other",r.id)} style={{color:C.muted}}><Trash2 size={14}/></button></td>
        </tr>)}</tbody></table></div>
    </Card>
  </div>;
}
function HcChip({label,v,a}){ return <div className="text-center"><div className="text-[10px] uppercase tracking-wide" style={{color:"#a9c3c1"}}>{label}</div><div className="font-semibold text-white">{v}{a!==undefined&&<span className="text-[11px]" style={{color:C.gold}}> / {a}</span>}</div></div>; }
function Bar2({title,right,action}){ return <div className="flex items-center justify-between px-4 py-3 flex-wrap gap-2" style={{background:C.deep,borderRadius:"14px 14px 0 0"}}><h3 className="text-white font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>{title}</h3><div className="flex items-center gap-4"><span style={{color:C.gold}} className="font-semibold text-sm">{right}</span>{action}</div></div>; }

function CashFlow({expenses,income,settings,tracker,sponsors}){
  const MONTHS=["2026-12","2027-01","2027-02","2027-03","2027-04","2027-05","2027-06","2027-07","2027-08","2027-09"];
  const MLABEL={"2026-12":"Dec '26","2027-01":"Jan '27","2027-02":"Feb '27","2027-03":"Mar '27","2027-04":"Apr '27","2027-05":"May '27","2027-06":"Jun '27","2027-07":"Jul '27","2027-08":"Aug '27","2027-09":"Sep '27"};
  const EVENT="2027-08";
  const actualByLine=useMemo(()=>{const m={};(tracker||[]).forEach(t=>{if(t.budgetLineId){m[t.budgetLineId]=(m[t.budgetLineId]||0)+(t.cost||0);}});return m;},[tracker]);
  const b={}; MONTHS.forEach(m=>b[m]={in:0,out:0,inAct:0,outAct:0});

  // ---- OUTFLOWS ----
  // Hotel master account (F&B + lodging) paid on the JW deposit schedule, balance at settlement
  const isHotel=(r)=> r.category==="Food & Beverage (F&B)" || /lodging/i.test(r.item||"");
  const DEPOSITS=[["2026-12",5000],["2027-02",50000],["2027-04",50000],["2027-06",50000]];
  let hotelTotal=0, hotelAct=0;
  expenses.forEach(r=>{ if(isHotel(r)){ hotelTotal+=effEstimated(r,settings); hotelAct+=(actualByLine[r.id]||0);} });
  let dep=0; DEPOSITS.forEach(([m,amt])=>{ const a=Math.min(amt,Math.max(0,hotelTotal-dep)); b[m].out+=a; dep+=a; });
  b[EVENT].out+=Math.max(0,hotelTotal-dep);
  b[EVENT].outAct+=hotelAct;
  // Everything else by category rule (default = event month)
  const CAT_MONTH={"Marketing, Media & Promotions":"2027-04","Convention Technology & Digital Infrastructure":"2027-05","Attendee Experience & Gift Materials":"2027-07","Governance & Board Meetings":"2027-06","Shipping, Supplies & Miscellaneous Logistics":"2027-07"};
  expenses.forEach(r=>{ if(isHotel(r))return; const m=r.cashMonth||CAT_MONTH[r.category]||EVENT; if(!b[m])return; b[m].out+=effEstimated(r,settings); b[m].outAct+=(actualByLine[r.id]||0); });

  // ---- INFLOWS ----
  // Registration spread evenly across the Dec–Jun registration window
  const REGM=["2026-12","2027-01","2027-02","2027-03","2027-04","2027-05","2027-06"];
  const regTotal=(income.registration||[]).reduce((a,r)=>a+(r.qty||0)*(r.price||0),0);
  const regAct=(income.registration||[]).reduce((a,r)=>a+(r.actualTotal||0),0);
  REGM.forEach(m=>{ b[m].in+=regTotal/REGM.length; b[m].inAct+=regAct/REGM.length; });
  // Add-ons + items collected at the event (net of their cost)
  const addNet=(income.addons||[]).reduce((a,r)=>a+(r.attendees||0)*((r.price||0)-(r.cost||0)),0);
  const itemNet=(income.items||[]).reduce((a,r)=>a+(r.qty||0)*((r.price||0)-(r.cost||0)),0);
  const addAct=(income.addons||[]).reduce((a,r)=>a+(r.actualRevenue||0),0)+(income.items||[]).reduce((a,r)=>a+(r.actualRevenue||0),0);
  b[EVENT].in+=addNet+itemNet; b[EVENT].inAct+=addAct;
  // Sponsors: committed pipeline lands mid-cycle; paid = actual
  const spon=sponsors||[];
  const sponProj=spon.filter(s=>["Committed","Invoiced","Paid"].includes(s.stage)).reduce((a,s)=>a+(s.amount||0),0);
  const sponPaid=spon.filter(s=>s.stage==="Paid").reduce((a,s)=>a+(s.amount||0),0);
  b["2027-04"].in+=sponProj; b["2027-04"].inAct+=sponPaid;
  // Other funding by label: grants pre-event, reimbursements post-event, HQ funding just before
  (income.other||[]).forEach(r=>{ let m="2027-07"; if(/grant/i.test(r.label))m="2027-03"; else if(/reimburse/i.test(r.label))m="2027-09"; b[m].in+=(r.budgeted||0); b[m].inAct+=(r.actual||0); });

  // ---- ROLLUP ----
  let bal=0, balA=0;
  const rows=MONTHS.map(m=>{ const x=b[m]; const net=x.in-x.out; bal+=net; const netA=x.inAct-x.outAct; balA+=netA; return {m,label:MLABEL[m],...x,net,bal,netA,balA}; });
  const low=rows.reduce((lo,r)=>r.bal<lo.bal?r:lo,rows[0]);
  const totIn=rows.reduce((a,r)=>a+r.in,0), totOut=rows.reduce((a,r)=>a+r.out,0);
  const totInA=rows.reduce((a,r)=>a+r.inAct,0), totOutA=rows.reduce((a,r)=>a+r.outAct,0);
  const end=rows[rows.length-1].bal;

  return <div className="space-y-5">
    <SectionTitle sub="Projected cash in vs. out by month with a running balance. Timing is automated — hotel spend on the JW deposit schedule (5K signing · 50K Feb/Apr/Jun · balance at settlement), registration across its window, everything else by category. Actuals auto-pull from the Expense Tracker and income actuals. Starting balance assumed $0.">Cash Flow Projection</SectionTitle>
    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))"}}>
      <Kpi label="Projected cash in" value={usd(totIn)} sub={usd(totInA)+" actual to date"} tone={C.nile}/>
      <Kpi label="Projected cash out" value={usd(totOut)} sub={usd(totOutA)+" actual to date"} tone={C.goldInk}/>
      <Kpi label="Ending balance" value={usd(end)} tone={end>=0?C.pos:C.neg} accent/>
      <Kpi label="Lowest point" value={usd(low.bal)} sub={low.label} tone={low.bal>=0?C.deep:C.neg}/>
    </div>
    <Card>
      <div style={{height:240}}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows.map(r=>({name:r.label,balance:Math.round(r.bal)}))} margin={{top:8,right:8,left:8,bottom:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.line}/>
            <XAxis dataKey="name" tick={{fontSize:11}}/>
            <YAxis tick={{fontSize:11}} tickFormatter={v=>"$"+Math.round(v/1000)+"k"}/>
            <Tooltip formatter={v=>usd(v)}/>
            <Bar dataKey="balance">{rows.map((r,i)=><Cell key={i} fill={r.bal>=0?C.nile:C.neg}/>)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
    <Card pad={false}>
      <div className="px-4 py-3" style={{background:C.deep,borderRadius:"14px 14px 0 0"}}><h3 className="text-white font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>Monthly cash flow</h3></div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Month","Cash in","Cash out","Net","Running balance","Actual in","Actual out"].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{rows.map(r=><tr key={r.m} style={{borderBottom:`1px solid ${C.line}`,background:r.m===low.m?C.goldSoft:"transparent"}}>
          <td className="px-3 py-2 font-medium">{r.label}</td>
          <td className="px-3 py-2">{r.in?usd(r.in):"—"}</td>
          <td className="px-3 py-2">{r.out?usd(r.out):"—"}</td>
          <td className="px-3 py-2" style={{color:r.net>=0?C.pos:C.neg}}>{usd(r.net)}</td>
          <td className="px-3 py-2 font-semibold" style={{color:r.bal>=0?C.ink:C.neg}}>{usd(r.bal)}</td>
          <td className="px-3 py-2" style={{color:C.muted}}>{r.inAct?usd(r.inAct):"—"}</td>
          <td className="px-3 py-2" style={{color:C.muted}}>{r.outAct?usd(r.outAct):"—"}</td>
        </tr>)}</tbody></table></div>
    </Card>
  </div>;
}


function Housing({expenses,income,settings,tracker}){
  // actuals roll up from Expense Tracker entries tagged to each line (same as Foundation)
  const actualByLine=useMemo(()=>{ const m={}; (tracker||[]).forEach(t=>{ if(t.budgetLineId){ m[t.budgetLineId]=(m[t.budgetLineId]||0)+(t.cost||0); } }); return m; },[tracker]);
  const la=(r)=>actualByLine[r.id]||0;

  // ---- (2) HOUSING-ENTITY RECONCILIATION: mirror of Foundation -----------------------
  const hLines=expenses.filter(r=>r.entity==="Housing");
  const obligation=hLines.reduce((a,r)=>a+effEstimated(r,settings),0);
  const paid=hLines.reduce((a,r)=>a+la(r),0);
  const reimb=income.other.filter(r=>/housing/i.test(r.label)).reduce((a,r)=>a+(r.budgeted||0),0);
  const reimbActual=income.other.filter(r=>/housing/i.test(r.label)).reduce((a,r)=>a+(r.actual||0),0);
  const variance=reimb-obligation;

  return <div className="space-y-5">

    {/* ===== Housing Corp reimbursement reconciliation (mirrors Foundation) ===== */}
    <SectionTitle sub="Everything tagged “Housing” as the paying entity (Housing Corp), netted against the Housing reimbursement budgeted in Income. Paid amounts roll up from Expense Tracker entries tagged to each line.">Housing Corp Reimbursement Reconciliation</SectionTitle>
    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))"}}>
      <Kpi label="Housing obligation" value={usd(obligation)} sub="Housing-tagged expense" tone={C.goldInk}/>
      <Kpi label="Reimbursement budgeted" value={usd(reimb)} sub={usd(reimbActual)+" received"} tone={C.nile}/>
      <Kpi label="Coverage variance" value={usd(variance)} tone={variance>=0?C.pos:C.neg} accent/>
      <Kpi label="Actually paid out" value={usd(paid)} sub={pct(obligation?paid/obligation:0)+" of obligation"} tone={C.deep}/>
    </div>
    <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-lg" style={{background:variance>=0?C.goldSoft:"#fdf3ef",color:variance>=0?C.warn:C.neg}}>
      {variance>=0 ? <><ShieldCheck size={16}/>Reimbursement budget covers the Housing obligation with {usd(variance)} of headroom.</> : <><AlertTriangle size={16}/>The Fraternity is fronting {usd(-variance)} more than the Housing reimbursement covers. Confirm the gap with Housing Corp.</>}
    </div>
    <Card pad={false}>
      <div className="px-4 py-3" style={{background:C.deep,borderRadius:"14px 14px 0 0"}}><h3 className="text-white font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>Housing-paid line items</h3></div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Category","Line item","Estimate","Actual","Status"].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{hLines.map(r=>{ const eff=effEstimated(r,settings); const a=la(r); const st=a>=eff&&eff>0?"Settled":(a>0?"Partial":"Outstanding");
          return <tr key={r.id} style={{borderBottom:`1px solid ${C.line}`}}><td className="px-3 py-2" style={{color:C.muted}}>{r.category.slice(0,28)}</td><td className="px-3 py-2 font-medium">{r.item}</td><td className="px-3 py-2">{usd(eff)}</td><td className="px-3 py-2">{a>0?usd(a):"—"}</td><td className="px-3 py-2"><Pill text={st} color={st==="Settled"?C.pos:(st==="Partial"?C.warn:C.muted)}/></td></tr>; })}
          {hLines.length===0 && <tr><td colSpan={5} className="px-4 py-8 text-center" style={{color:C.muted}}>No lines are tagged to Housing yet. Set a line's “Pays” to Housing in the Budget tab.</td></tr>}
          <tr style={{background:C.paper}}><td className="px-3 py-2 font-bold" colSpan={2}>Total</td><td className="px-3 py-2 font-bold">{usd(obligation)}</td><td className="px-3 py-2 font-bold">{paid>0?usd(paid):"—"}</td><td className="px-3 py-2"></td></tr>
        </tbody></table></div>
    </Card>

  </div>;
}


/* Foundation convention budget — the Foundation's own P&L for Convention.
   Lives in income.foundation, which computeIncome ignores, so none of it
   counts toward convention income. Money out = Foundation-tagged lines
   (except Michelle's Closet, which has its own fund) + Saturday per-guest costs. */
function FoundationBudget({expenses,income,setIncome,settings}){
  const f=income.foundation||{}; const lines=f.lines||[]; const tickets=f.tickets||[]; const ap=f.approved;
  const [cons,setCons]=useState(false);
  const save=(next,note)=> setIncome && setIncome({...income,foundation:{...f,...next}}, note);
  const pl=(id,k,v)=> save({lines:lines.map(l=>l.id===id?{...l,[k]:v}:l)});
  const pt=(id,k,v)=> save({tickets:tickets.map(t=>t.id===id?{...t,[k]:v}:t)});
  const isMC=r=>/michelle/i.test(r.item||"");
  const out=expenses.filter(r=>r.entity==="Foundation"&&!isMC(r));
  const fixedOut=out.reduce((a,r)=>a+effEstimated(r,settings),0);
  const satFactor=cons?0.6/0.85:1;
  const tSeats=t=>Math.round((t.attendees||0)*satFactor);
  const tRev=tickets.reduce((a,t)=>a+tSeats(t)*(t.price||0),0);
  const tCost=tickets.reduce((a,t)=>a+tSeats(t)*(t.cost||0),0);
  const lineIn=lines.reduce((a,l)=>a+(cons?(l.conservative??l.budgeted):l.budgeted||0),0);
  const totalIn=lineIn+tRev, totalOut=fixedOut+tCost, net=totalIn-totalOut;
  const actualIn=lines.reduce((a,l)=>a+(l.actual||0),0)+tickets.reduce((a,t)=>a+(t.actualRevenue||0),0);
  if(!lines.length && !tickets.length) return <Card><h3 className="font-semibold mb-1" style={{fontFamily:"Montserrat,sans-serif"}}>Foundation convention budget</h3><p className="text-sm" style={{color:C.muted}}>Not set up yet. Apply the Dec 16 budget update, part 3, to add the approved Foundation budget.</p></Card>;
  const th=(h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>;
  return <Card pad={false}>
    <div className="px-4 py-3 flex items-center justify-between gap-3 flex-wrap" style={{background:C.deep,borderRadius:"14px 14px 0 0"}}>
      <h3 className="text-white font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>Foundation convention budget (separate from convention income)</h3>
      <div className="flex rounded-md overflow-hidden text-xs font-semibold" style={{border:"1px solid rgba(255,255,255,.4)"}}>
        {[["Base",false],["Conservative",true]].map(([l,v])=><button key={l} onClick={()=>setCons(v)} className="px-3 py-1" style={{background:cons===v?"#fff":"transparent",color:cons===v?C.deep:"#fff"}}>{l}</button>)}
      </div>
    </div>
    <div className="p-4 space-y-4">
      <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))"}}>
        <Kpi label="Money in" value={usd(totalIn)} sub={usd(actualIn)+" received"} tone={C.nile}/>
        <Kpi label="Money out" value={usd(totalOut)} sub="Foundation-tagged lines + Saturday per-guest" tone={C.goldInk}/>
        <Kpi label="Profit to the Foundation" value={usd(net)} tone={net>=0?C.pos:C.neg} accent/>
        {ap && <Kpi label={"Approved "+ap.date} value={usd(cons?ap.conservativeNet:ap.net)} sub={(cons?"conservative":"base")+" profit in v6"} tone={C.muted}/>}
      </div>
      <p className="text-xs" style={{color:C.muted}}>None of this counts toward convention income. The convention side only carries the Foundation-tagged costs and the Foundation Reimbursement that covers them. Conservative = paddle and auction at 75%, Saturday seats at 60% sold instead of 85%.</p>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Money in","Base","Conservative","Actual","Note"].map(th)}</tr></thead>
        <tbody>{lines.map(l=><tr key={l.id} style={{borderBottom:`1px solid ${C.line}`}}>
          <td className="px-3 py-2 font-medium">{l.label}</td>
          <td className="px-3 py-2"><NumCell value={l.budgeted} onChange={v=>pl(l.id,"budgeted",v)} prefix="$" w={90}/></td>
          <td className="px-3 py-2"><NumCell value={l.conservative} onChange={v=>pl(l.id,"conservative",v)} prefix="$" w={90}/></td>
          <td className="px-3 py-2"><NumCell value={l.actual} onChange={v=>pl(l.id,"actual",v)} prefix="$" w={90}/></td>
          <td className="px-3 py-2 text-xs" style={{color:C.muted}}>{l.note}</td></tr>)}
        </tbody></table></div>
      {tickets.length>0 && <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Saturday tickets","Seats","Price","Cost / guest","Revenue","Actual"].map(th)}</tr></thead>
        <tbody>{tickets.map(t=><tr key={t.id} style={{borderBottom:`1px solid ${C.line}`}}>
          <td className="px-3 py-2 font-medium">{t.event}</td>
          <td className="px-3 py-2"><NumCell value={t.attendees} onChange={v=>pt(t.id,"attendees",v)} w={58}/>{cons&&<span className="text-xs ml-1" style={{color:C.muted}}>→ {tSeats(t)}</span>}</td>
          <td className="px-3 py-2"><NumCell value={t.price} onChange={v=>pt(t.id,"price",v)} prefix="$" w={76}/></td>
          <td className="px-3 py-2"><NumCell value={t.cost} onChange={v=>pt(t.id,"cost",v)} prefix="$" w={76}/></td>
          <td className="px-3 py-2">{usd(tSeats(t)*(t.price||0))}</td>
          <td className="px-3 py-2"><NumCell value={t.actualRevenue} onChange={v=>pt(t.id,"actualRevenue",v)} prefix="$" w={90}/></td></tr>)}
        </tbody></table></div>}
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm px-3 py-2 rounded-lg" style={{background:C.paper}}>
        <span>Foundation-tagged lines (no Michelle's Closet): <b>{usd(fixedOut)}</b></span>
        <span>Saturday per-guest costs: <b>{usd(tCost)}</b></span>
        <span>Total out: <b>{usd(totalOut)}</b></span>
      </div>
    </div>
  </Card>;
}

function Foundation({expenses,income,setIncome,settings,tracker}){
  const fLines=expenses.filter(r=>r.entity==="Foundation");
  const actualByLine=useMemo(()=>{ const m={}; (tracker||[]).forEach(t=>{ if(t.budgetLineId){ m[t.budgetLineId]=(m[t.budgetLineId]||0)+(t.cost||0); } }); return m; },[tracker]);
  const la=(r)=>actualByLine[r.id]||0;
  const obligation=fLines.reduce((a,r)=>a+effEstimated(r,settings),0); const paid=fLines.reduce((a,r)=>a+la(r),0);
  const reimb=income.other.filter(r=>/foundation/i.test(r.label)).reduce((a,r)=>a+(r.budgeted||0),0);
  const reimbActual=income.other.filter(r=>/foundation/i.test(r.label)).reduce((a,r)=>a+(r.actual||0),0);
  const variance=reimb-obligation;
  return <div className="space-y-5">
    <SectionTitle sub="Everything tagged “Foundation” as the paying entity, netted against the Foundation reimbursement budgeted in Income. Paid amounts roll up from Expense Tracker entries tagged to each line.">Foundation Reimbursement Reconciliation</SectionTitle>
    <div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))"}}>
      <Kpi label="Foundation obligation" value={usd(obligation)} sub="Foundation-tagged expense" tone={C.goldInk}/><Kpi label="Reimbursement budgeted" value={usd(reimb)} sub={usd(reimbActual)+" received"} tone={C.nile}/><Kpi label="Coverage variance" value={usd(variance)} tone={variance>=0?C.pos:C.neg} accent/><Kpi label="Actually paid out" value={usd(paid)} sub={pct(obligation?paid/obligation:0)+" of obligation"} tone={C.deep}/>
    </div>
    <div className="flex items-center gap-2 text-sm px-4 py-3 rounded-lg" style={{background:variance>=0?C.goldSoft:"#fdf3ef",color:variance>=0?C.warn:C.neg}}>
      {variance>=0 ? <><ShieldCheck size={16}/>Reimbursement budget covers the Foundation obligation with {usd(variance)} of headroom.</> : <><AlertTriangle size={16}/>The Fraternity is fronting {usd(-variance)} more than the Foundation reimbursement covers. Confirm the gap with the Foundation.</>}
    </div>
    <FoundationBudget expenses={expenses} income={income} setIncome={setIncome} settings={settings}/>
    <GrantVsReimbursement expenses={expenses} income={income} settings={settings}/>
    <Card pad={false}>
      <div className="px-4 py-3" style={{background:C.deep,borderRadius:"14px 14px 0 0"}}><h3 className="text-white font-semibold text-sm" style={{fontFamily:"Montserrat,sans-serif"}}>Foundation-paid line items</h3></div>
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{color:C.muted}} className="text-[11px] uppercase">{["Category","Line item","Estimate","Actual","Status"].map((h,i)=><th key={i} className="text-left font-semibold px-3 py-2" style={{borderBottom:`1px solid ${C.line}`}}>{h}</th>)}</tr></thead>
        <tbody>{fLines.map(r=>{ const eff=effEstimated(r,settings); const a=la(r); const st=a>=eff&&eff>0?"Settled":(a>0?"Partial":"Outstanding");
          return <tr key={r.id} style={{borderBottom:`1px solid ${C.line}`}}><td className="px-3 py-2" style={{color:C.muted}}>{r.category.slice(0,28)}</td><td className="px-3 py-2 font-medium">{r.item}</td><td className="px-3 py-2">{usd(eff)}</td><td className="px-3 py-2">{a>0?usd(a):"—"}</td><td className="px-3 py-2"><Pill text={st} color={st==="Settled"?C.pos:(st==="Partial"?C.warn:C.muted)}/></td></tr>; })}
          {fLines.length===0 && <tr><td colSpan={5} className="px-4 py-8 text-center" style={{color:C.muted}}>No lines are tagged to the Foundation yet. Set a line's “Pays” to Foundation in the Budget tab.</td></tr>}
          <tr style={{background:C.paper}}><td className="px-3 py-2 font-bold" colSpan={2}>Total</td><td className="px-3 py-2 font-bold">{usd(obligation)}</td><td className="px-3 py-2 font-bold">{usd(paid)}</td><td></td></tr>
        </tbody></table></div>
    </Card>
  </div>;
}

/* ============================== ACTIVITY =============================== */
function Activity({audit,expenses,setExpenses,editor}){
  const pending=expenses.filter(e=>e.approval==="Submitted");
  const decide=(r,val)=> setExpenses(expenses.map(x=>x.id===r.id?{...x,approval:val,approver:editor||"Team member"}:x), `${val} budget line “${r.item}”`);
  const kindColor=k=>({approval:C.pos,system:C.muted,edit:C.goldInk}[k]||C.goldInk);
  return <div className="space-y-5">
    <SectionTitle sub="Pending finance-committee approvals and a running log of every change made by the team.">Activity & Approvals</SectionTitle>
    <Card>
      <h3 className="font-semibold mb-3 flex items-center gap-2" style={{fontFamily:"Montserrat,sans-serif"}}><ShieldCheck size={18} style={{color:C.goldInk}}/>Pending approvals {pending.length>0&&<Pill text={pending.length+" waiting"} color={C.warn}/>}</h3>
      {pending.length===0 ? <p className="text-sm" style={{color:C.muted}}>Nothing awaiting sign-off. Submit a budget line for approval from the Budget tab.</p> :
        <div className="space-y-2">{pending.map(r=><div key={r.id} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg" style={{background:C.paper}}>
          <div><div className="font-medium text-sm">{r.item}</div><div className="text-xs" style={{color:C.muted}}>{r.category.slice(0,30)} · {usd(rowEstimated(r))}</div></div>
          <div className="flex gap-2"><button onClick={()=>decide(r,"Approved")} className="px-3 py-1.5 rounded-md text-white text-xs font-semibold" style={{background:C.pos}}>Approve</button><button onClick={()=>decide(r,"Rejected")} className="px-3 py-1.5 rounded-md text-xs font-semibold" style={{background:C.chip,color:C.neg}}>Reject</button></div></div>)}</div>}
    </Card>
    <Card>
      <h3 className="font-semibold mb-3 flex items-center gap-2" style={{fontFamily:"Montserrat,sans-serif"}}><History size={18} style={{color:C.nile}}/>Audit trail</h3>
      {audit.length===0 ? <p className="text-sm" style={{color:C.muted}}>No activity logged yet. Changes will appear here with who made them and when.</p> :
        <div className="space-y-0">{audit.map((a,i)=><div key={a.id} className="flex items-start gap-3 py-2" style={{borderBottom:i<audit.length-1?`1px solid ${C.line}`:"none"}}>
          <span style={{width:8,height:8,borderRadius:4,background:kindColor(a.kind),marginTop:6,flexShrink:0}}/><div className="flex-1"><div className="text-sm">{a.summary}</div><div className="text-[11px]" style={{color:C.muted}}>{a.editor} · {tstr(a.ts)}</div></div></div>)}</div>}
      <p className="text-[11px] mt-3 pt-2" style={{color:C.muted,borderTop:`1px solid ${C.line}`}}>Keeps the most recent 500 changes. Set your name in the header so edits are attributed to you.</p>
    </Card>
  </div>;
}


/* ============================== AUTH GATE ============================== */
/* Staff view needs no login at all. Only switching into Admin prompts for
   the team password (Andrew only), via a modal rather than a full-page gate. */
function injectFonts(){ if(document.getElementById("dsp-fonts")) return;
  const l=document.createElement("link"); l.id="dsp-fonts"; l.rel="stylesheet";
  l.href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Lato:ital,wght@0,400;0,700;0,900;1,400&display=swap";
  document.head.appendChild(l); }
/* ============================== OPS: shared record table ================== */
/* One editable table used by Vendors & Contracts, Event Orders, Awards, VIPs and Shipping.
   Desktop = table, phone = cards. Column types: text, long, num, money, select, date, time,
   check, event, person, room, url. `show(row)` overrides the read-only display. */
function shortDate(d){ if(!d) return ""; return new Date(d+"T00:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric"}); }
function eventLabel(e){ if(!e) return ""; return `${e.ongoing?"All conv.":fmtDateShort(e.date)+" "+(e.allDay?"":fmtTime(e.start))} · ${e.name}`; }
function RecInput({c,v,onChange,ctx}){
  const st={border:`1px solid ${C.line}`,background:"#fff"}; const cls="px-2 py-1 text-sm rounded-md outline-none w-full";
  if(c.type==="long") return <textarea value={v||""} onChange={e=>onChange(e.target.value)} rows={2} className={cls} style={{...st,minWidth:c.w||160}}/>;
  if(c.type==="num"||c.type==="money") return <NumCell value={v??""} onChange={onChange} prefix={c.type==="money"?"$":undefined} w={c.w||80}/>;
  if(c.type==="check") return <input type="checkbox" checked={!!v} onChange={e=>onChange(e.target.checked)} style={{accentColor:C.deep,width:16,height:16}}/>;
  if(c.type==="date") return <input type="date" value={v||""} onChange={e=>onChange(e.target.value)} className={cls} style={{...st,minWidth:130}}/>;
  if(c.type==="time") return <input type="time" value={v||""} onChange={e=>onChange(e.target.value)} className={cls} style={{...st,minWidth:100}}/>;
  if(c.type==="select") return <select value={v||c.opts[0]} onChange={e=>onChange(e.target.value)} className={cls} style={{...st,minWidth:c.w||120}}>{c.opts.map(o=><option key={o} value={o}>{o}</option>)}</select>;
  if(c.type==="event") return <select value={v||""} onChange={e=>onChange(e.target.value)} className={cls} style={{...st,minWidth:200}}><option value="">—</option>{(ctx.schedule||[]).slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")||timeToMin(a.start)-timeToMin(b.start)).map(e=><option key={e.id} value={e.id}>{eventLabel(e)}</option>)}</select>;
  if(c.type==="person"||c.type==="room"){ const id=`dl-${c.type}`; return <><input value={v||""} onChange={e=>onChange(e.target.value)} list={id} className={cls} style={{...st,minWidth:c.w||140}}/>
    <datalist id={id}>{(c.type==="person"?(ctx.people||[]).map(p=>p.name):ROOM_LIST).map(n=><option key={n} value={n}/>)}</datalist></>; }
  return <input value={v||""} onChange={e=>onChange(e.target.value)} placeholder={c.ph||""} className={cls} style={{...st,minWidth:c.w||120}}/>;
}
function RecShow({c,r,ctx}){
  const v=r[c.k]; if(c.show) return c.show(r,ctx);
  if(v===null||v===undefined||v===""||v===false) return <span style={{color:"#b5c2bf"}}>—</span>;
  if(c.type==="money") return usd(v);
  if(c.type==="check") return <Check size={15} style={{color:C.pos}}/>;
  if(c.type==="date") return shortDate(v);
  if(c.type==="time") return fmtTime(v);
  if(c.type==="event"){ const e=(ctx.schedule||[]).find(x=>x.id===v); return e?eventLabel(e):<span style={{color:C.muted}}>(event removed)</span>; }
  if(c.type==="url") return <a href={v} target="_blank" rel="noreferrer" className="underline" style={{color:C.nile}}>Open</a>;
  if(c.type==="long") return <span className="whitespace-pre-wrap">{v}</span>;
  return String(v);
}
function RecordTable({rows,setRows,cols,edit,newRow,addLabel="Add",empty="Nothing here yet.",ctx={},title,logName}){
  const patch=(id,k,v)=> setRows(rows.map(r=>r.id===id?{...r,[k]:v}:r));
  const add=()=> setRows([{id:uid("r"),...newRow()},...rows], `${logName||title||"Ops"}: added a row`);
  const del=(r)=>{ if(window.confirm("Delete this row?")) setRows(rows.filter(x=>x.id!==r.id), `${logName||title||"Ops"}: deleted "${r[cols[0].k]||"row"}"`); };
  const vis=cols.filter(c=>!c.editOnly||edit);
  return <div className="space-y-3">
    {edit && <button onClick={add} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>{addLabel}</button>}
    {rows.length===0 && <Card><p className="text-sm" style={{color:C.muted}}>{empty}</p></Card>}
    {rows.length>0 && <>
      <Card pad={false} style={{}}><div className="hidden md:block overflow-x-auto"><table className="w-full text-sm">
        <thead><tr style={{background:C.chip,color:C.muted}}>{vis.map(c=><th key={c.k} className="px-3 py-2 text-left text-[10px] uppercase tracking-wide whitespace-nowrap">{c.label}</th>)}{edit&&<th/>}</tr></thead>
        <tbody>{rows.map(r=><tr key={r.id} className="align-top" style={{borderTop:`1px solid ${C.line}`,background:ctx.rowTone?ctx.rowTone(r):undefined}}>
          {vis.map((c,i)=><td key={c.k} className={`px-3 py-2 ${i===0?"font-semibold":""}`} style={{maxWidth:c.max||260}}>{edit&&!c.ro?<RecInput c={c} v={r[c.k]} onChange={v=>patch(r.id,c.k,v)} ctx={ctx}/>:<RecShow c={c} r={r} ctx={ctx}/>}</td>)}
          {edit&&<td className="px-2 py-2"><button onClick={()=>del(r)} style={{color:C.muted}}><Trash2 size={14}/></button></td>}
        </tr>)}</tbody></table></div>
      <div className="md:hidden divide-y" style={{borderColor:C.line}}>{rows.map(r=><div key={r.id} className="p-4 space-y-1.5" style={{background:ctx.rowTone?ctx.rowTone(r):undefined}}>
        {vis.map((c,i)=>{ const val=edit&&!c.ro?<RecInput c={c} v={r[c.k]} onChange={v=>patch(r.id,c.k,v)} ctx={ctx}/>:<RecShow c={c} r={r} ctx={ctx}/>;
          if(i===0) return <div key={c.k} className="font-semibold" style={{fontFamily:HEAD,color:C.teal}}>{val}</div>;
          if(!edit && (r[c.k]===""||r[c.k]===null||r[c.k]===undefined||r[c.k]===false) && !c.show) return null;
          return <div key={c.k} className="flex gap-3 text-sm"><span className="w-[38%] flex-shrink-0 text-xs pt-0.5" style={{color:C.muted}}>{c.label}</span><span className="flex-1 min-w-0">{val}</span></div>; })}
        {edit&&<button onClick={()=>del(r)} className="text-xs flex items-center gap-1" style={{color:C.neg}}><Trash2 size={12}/>Delete</button>}
      </div>)}</div></Card></>}
  </div>;
}
function trackHref(carrier,t){ const n=String(t||"").trim(); if(!n) return ""; const c=String(carrier||"").toLowerCase();
  if(c.includes("ups")||/^1Z/i.test(n)) return `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`;
  if(c.includes("fedex")) return `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`;
  if(c.includes("usps")) return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(n)}`;
  return ""; }
function daysUntil(d){ if(!d) return null; const t=new Date(todayISO()+"T00:00:00"), x=new Date(d+"T00:00:00"); return Math.round((x-t)/86400000); }
function DueTag({d}){ const n=daysUntil(d); if(n===null) return null; const col=n<0?C.neg:n<=14?C.warn:C.muted; return <span className="text-[11px] font-semibold" style={{color:col}}>{n<0?`${-n}d overdue`:n===0?"today":`in ${n}d`}</span>; }

/* ---------------- Vendors & contracts (admin) ---------------- */
const CONTRACT_STATUS=["Not started","Proposal in hand","Sent for signature","Signed","Countersigned"];
const SEED_CONTRACTS={ rows:[
  {id:"c1",vendor:"JW Marriott Turnberry",service:"Hotel — meeting space, room block, F&B minimum",owner:"Andrew Thomas",status:"Countersigned",coi:"Not needed"},
  {id:"c2",vendor:"Pixel Point LLC",service:"AV — Majestic Ballroom",owner:"Andrew Thomas",status:"Proposal in hand",coi:"Requested"},
  {id:"c3",vendor:"Pinnacle Live",service:"AV — breakouts, foyer, outside production",owner:"Andrew Thomas",status:"Proposal in hand",coi:"Not needed"},
  {id:"c4",vendor:"ETHOS Event Collective",service:"DMC — guest tours, undergrad off-site",owner:"Diane Larson",status:"Not started",coi:"Requested"},
  {id:"c5",vendor:"305 Transportation",service:"Coaches — undergrad education Fri + Sat",owner:"Andrew Thomas",status:"Not started",coi:"Requested"},
  {id:"c6",vendor:"Men's Wearhouse (Tailored Brands)",service:"Michelle's Closet suits + Thursday tailoring",owner:"Andrew Thomas",status:"Not started",coi:"Requested"},
  {id:"c7",vendor:"Miami Tobacco Traders",service:"Saturday cigar rolling",owner:"Joe Falter",status:"Proposal in hand",coi:"Requested"},
]};
function ContractsView({data,setData,edit,ctx,expenses}){
  const rows=data.rows||[]; const setRows=(r,n)=>setData({...data,rows:r},n);
  const paid=r=>(r.depositPaid?Number(r.deposit)||0:0)+(r.balancePaid?Math.max(0,(Number(r.total)||0)-(Number(r.deposit)||0)):0);
  const total=rows.reduce((a,r)=>a+(Number(r.total)||0),0), pd=rows.reduce((a,r)=>a+paid(r),0);
  const upcoming=[]; rows.forEach(r=>{ if(r.depositDue&&!r.depositPaid) upcoming.push({d:r.depositDue,t:`${r.vendor} — deposit ${r.deposit?usd(r.deposit):""}`}); if(r.balanceDue&&!r.balancePaid) upcoming.push({d:r.balanceDue,t:`${r.vendor} — balance ${r.total?usd(Math.max(0,(r.total||0)-(r.deposit||0))):""}`}); if(r.nextDate) upcoming.push({d:r.nextDate,t:`${r.vendor} — ${r.nextWhat||"deadline"}`}); });
  upcoming.sort((a,b)=>a.d.localeCompare(b.d));
  const lineOpts=["",...(expenses||[]).map(e=>e.item)];
  const cols=[
    {k:"vendor",label:"Vendor"},{k:"service",label:"What for",w:200},{k:"owner",label:"Owner",type:"person"},
    {k:"status",label:"Contract",type:"select",opts:CONTRACT_STATUS},{k:"coi",label:"Insurance cert",type:"select",opts:["Requested","Received","Not needed"]},
    {k:"total",label:"Contract total",type:"money",w:90},
    {k:"deposit",label:"Deposit",type:"money",w:80},{k:"depositDue",label:"Deposit due",type:"date",show:r=>r.depositDue?<span>{shortDate(r.depositDue)} {!r.depositPaid&&<DueTag d={r.depositDue}/>}</span>:"—"},{k:"depositPaid",label:"Dep. paid",type:"check"},
    {k:"balanceDue",label:"Balance due",type:"date",show:r=>r.balanceDue?<span>{shortDate(r.balanceDue)} {!r.balancePaid&&<DueTag d={r.balanceDue}/>}</span>:"—"},{k:"balancePaid",label:"Bal. paid",type:"check"},
    {k:"nextDate",label:"Next deadline",type:"date",show:r=>r.nextDate?<span>{shortDate(r.nextDate)} <DueTag d={r.nextDate}/></span>:"—"},{k:"nextWhat",label:"What's due",w:160},
    {k:"budgetLine",label:"Budget line",type:"select",opts:lineOpts,w:180,show:r=>{ if(!r.budgetLine) return "—"; const e=(expenses||[]).find(x=>x.item===r.budgetLine); const est=e?effEstimated(e,{}):0; const v=(Number(r.total)||0)-est; return <span>{r.budgetLine}{e&&r.total?<span className="block text-[11px]" style={{color:v>0?C.neg:C.pos}}>{v>0?"+":""}{usd(v)} vs budget</span>:null}</span>; }},
    {k:"link",label:"Contract file",type:"url",ph:"Drive link"},{k:"notes",label:"Notes",type:"long"},
  ];
  return <div className="space-y-4">
    <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
      <Kpi label="Contracted" value={usd(total)} sub={`${rows.length} vendors`} tone={C.teal}/>
      <Kpi label="Paid" value={usd(pd)} sub={`${usd(total-pd)} still to pay`} tone={C.pos}/>
      <Kpi label="Not signed yet" value={rows.filter(r=>!["Signed","Countersigned"].includes(r.status)).length} tone={C.goldInk}/>
      <Kpi label="Insurance certs missing" value={rows.filter(r=>r.coi==="Requested").length} tone={C.neg}/>
    </div>
    {upcoming.length>0 && <Card><h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>Coming up</h3>
      <div className="space-y-1">{upcoming.slice(0,8).map((u,i)=><div key={i} className="flex justify-between gap-3 text-sm"><span>{u.t}</span><span className="whitespace-nowrap">{shortDate(u.d)} <DueTag d={u.d}/></span></div>)}</div></Card>}
    <RecordTable rows={rows} setRows={setRows} cols={cols} edit={edit} ctx={ctx} addLabel="Add vendor" logName="Vendors & contracts" newRow={()=>({vendor:"New vendor",status:"Not started",coi:"Requested"})}/>
  </div>;
}

/* ---------------- Hotel event orders / F&B (admin) ---------------- */
const BEO_STATUS=["Not started","Menu draft","Sent to hotel","Signed"];
const COUNT_BASIS=["Manual","All attendees","Alumni + guests","Undergraduates","Banquet registrants"];
function attendeeCount(att,basis){ const rows=att?.rows||[]; const t=r=>String(r.type||"").toLowerCase();
  if(basis==="All attendees") return rows.length;
  if(basis==="Alumni + guests") return rows.filter(r=>/alum|guest/.test(t(r))).length;
  if(basis==="Undergraduates") return rows.filter(r=>/under|student|delegate/.test(t(r))||r.delegate).length;
  if(basis==="Banquet registrants") return rows.filter(r=>String(r.meal||"").trim()&&!/none|no /i.test(r.meal)).length;
  return null; }
function BeoView({data,setData,edit,ctx,attendees}){
  const rows=data.rows||[]; const s={serviceCharge:25,tax:7,fbMinimum:0,...(data.settings||{})};
  const setRows=(r,n)=>setData({...data,rows:r},n); const setS=(k,v)=>setData({...data,settings:{...s,[k]:v}});
  const sub=r=>(Number(r.guarantee)||0)*(Number(r.price)||0); const tot=r=>sub(r)*(1+(Number(s.serviceCharge)||0)/100)*(1+(Number(s.tax)||0)/100);
  const subAll=rows.reduce((a,r)=>a+sub(r),0), totAll=rows.reduce((a,r)=>a+tot(r),0);
  const evOf=r=>(ctx.schedule||[]).find(e=>e.id===r.event);
  const dueOf=r=>{ if(r.countDue) return r.countDue; const e=evOf(r); if(!e||!e.date) return ""; const d=new Date(e.date+"T00:00:00"); d.setDate(d.getDate()-3); return d.toISOString().slice(0,10); };
  const meals={}; (attendees?.rows||[]).forEach(a=>{ const m=String(a.meal||"").trim(); if(m) meals[m]=(meals[m]||0)+1; });
  const cols=[
    {k:"event",label:"Event",type:"event"},{k:"beoNo",label:"BEO #",w:70},{k:"status",label:"Status",type:"select",opts:BEO_STATUS},
    {k:"menu",label:"Menu",type:"long",max:280},
    {k:"basis",label:"Count from",type:"select",opts:COUNT_BASIS,show:r=>{ const n=attendeeCount(attendees,r.basis); return <span>{r.basis||"Manual"}{n!==null?<span className="block text-[11px]" style={{color:C.nile}}>{n} registered now</span>:null}</span>; }},
    {k:"guarantee",label:"Guarantee",type:"num",w:70},
    {k:"countDue",label:"Count due to hotel",type:"date",show:r=>{ const d=dueOf(r); return d?<span>{shortDate(d)}{!r.countDue&&<span className="text-[10px]" style={{color:C.muted}}> (3 days before)</span>} <DueTag d={d}/></span>:"—"; }},
    {k:"price",label:"Price / person",type:"money",w:70},
    {k:"_sub",label:"Food subtotal",ro:true,show:r=>usd(sub(r))},{k:"_tot",label:`Est. w/ ${s.serviceCharge}% svc + ${s.tax}% tax`,ro:true,show:r=><b>{usd(tot(r))}</b>},
    {k:"notes",label:"Notes",type:"long"},
  ];
  const sorted=rows.slice().sort((a,b)=>{ const ea=evOf(a), eb=evOf(b); return ((ea?.date||"")+(ea?.start||"")).localeCompare((eb?.date||"")+(eb?.start||"")); });
  return <div className="space-y-4">
    <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
      <Kpi label="Food & beverage subtotal" value={usd(subAll)} sub="counts toward the hotel minimum" tone={C.teal}/>
      <Kpi label="With service + tax" value={usd(totAll)} tone={C.nile}/>
      <Kpi label="Hotel F&B minimum" value={s.fbMinimum?usd(s.fbMinimum):"—"} sub={s.fbMinimum?(subAll>=s.fbMinimum?`Met (+${usd(subAll-s.fbMinimum)})`:`${usd(s.fbMinimum-subAll)} short`):"Set it below"} tone={s.fbMinimum&&subAll<s.fbMinimum?C.neg:C.pos}/>
      <Kpi label="Counts due in 14 days" value={rows.filter(r=>{ const n=daysUntil(dueOf(r)); return n!==null&&n>=0&&n<=14; }).length} tone={C.goldInk}/>
    </div>
    <Card><div className="flex flex-wrap items-end gap-4">
      <Field label="Service charge %">{edit?<NumCell value={s.serviceCharge} onChange={v=>setS("serviceCharge",v)} w={60}/>:<b>{s.serviceCharge}%</b>}</Field>
      <Field label="Tax %">{edit?<NumCell value={s.tax} onChange={v=>setS("tax",v)} step="0.1" w={60}/>:<b>{s.tax}%</b>}</Field>
      <Field label="F&B minimum (contract)">{edit?<NumCell value={s.fbMinimum} onChange={v=>setS("fbMinimum",v)} prefix="$" w={100}/>:<b>{s.fbMinimum?usd(s.fbMinimum):"—"}</b>}</Field>
      <p className="text-[11px] flex-1 min-w-[200px]" style={{color:C.muted}}>Confirm service charge, tax and minimum against the hotel contract. Count due dates default to 3 days before the event unless you set one.</p>
    </div>
    {Object.keys(meals).length>0 && <div className="mt-3 text-sm"><b>Meal choices from registration:</b> {Object.entries(meals).sort((a,b)=>b[1]-a[1]).map(([m,n])=>`${m} ${n}`).join(" · ")}</div>}</Card>
    <RecordTable rows={sorted} setRows={setRows} cols={cols} edit={edit} ctx={ctx} addLabel="Add event order" logName="Event orders" newRow={()=>({status:"Not started",basis:"Manual"})} empty="No event orders yet. Add one per meal or reception."/>
  </div>;
}

/* ---------------- Awards ---------------- */
function AwardsView({data,setData,edit,ctx}){
  const rows=(data.rows||[]).slice().sort((a,b)=>{ const ea=(ctx.schedule||[]).find(e=>e.id===a.event), eb=(ctx.schedule||[]).find(e=>e.id===b.event);
    return ((ea?.date||"z")+(ea?.start||"")).localeCompare((eb?.date||"z")+(eb?.start||"")) || (Number(a.order)||99)-(Number(b.order)||99); });
  const setRows=(r,n)=>setData({...data,rows:r},n);
  const cols=[{k:"award",label:"Award"},{k:"recipient",label:"Recipient"},{k:"chapter",label:"Chapter / affiliation"},{k:"event",label:"Presented at",type:"event"},{k:"order",label:"Order",type:"num",w:50},
    {k:"attending",label:"Attending?",type:"select",opts:["Unknown","Yes","No"]},{k:"presenter",label:"Presenter",type:"person"},
    {k:"certificate",label:"Certificate",type:"select",opts:["Not started","Ordered","Printed","Signed"]},{k:"plaque",label:"Plaque / gift",type:"select",opts:["N/A","Ordered","Received"]},{k:"notes",label:"Notes",type:"long"}];
  const ready=rows.filter(r=>r.certificate==="Signed"&&(r.plaque==="N/A"||r.plaque==="Received"||!r.plaque)).length;
  return <div className="space-y-4">
    <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
      <Kpi label="Awards" value={rows.length} tone={C.teal}/><Kpi label="Recipient confirmed attending" value={rows.filter(r=>r.attending==="Yes").length} tone={C.pos}/>
      <Kpi label="Not assigned to a session" value={rows.filter(r=>!r.event).length} tone={C.goldInk}/><Kpi label="Ready (signed + plaque)" value={ready} sub={`of ${rows.length}`} tone={C.nile}/>
    </div>
    <RecordTable rows={rows} setRows={setRows} cols={cols} edit={edit} ctx={{...ctx,rowTone:r=>r.attending==="No"?"#fdf3ef":undefined}} addLabel="Add award" logName="Awards" newRow={()=>({award:"New award",attending:"Unknown",certificate:"Not started",plaque:"N/A"})}
      empty="No awards yet. Each award shows up in the run of show for the session it's presented at."/>
  </div>;
}

/* ---------------- VIPs & speakers ---------------- */
function VipsView({data,setData,edit,ctx}){
  const me=ctx.myName||""; const [mine,setMine]=useState(false);
  const all=(data.rows||[]).slice().sort((a,b)=>((a.arriveDate||"z")+(a.arriveTime||"")).localeCompare((b.arriveDate||"z")+(b.arriveTime||"")));
  const rows=mine?all.filter(r=>r.assigned===me||r.pickupBy===me):all;
  const setRows=(r,n)=>setData({...data,rows:mine?[...r,...all.filter(x=>!rows.includes(x))]:r},n);
  const cols=[{k:"name",label:"Name"},{k:"role",label:"Role at Convention",w:160},{k:"phone",label:"Phone",show:r=>r.phone?<a href={`tel:${telHref(r.phone)}`} className="underline" style={{color:C.nile}}>{r.phone}</a>:"—"},
    {k:"arriveDate",label:"Arrives",type:"date"},{k:"arriveTime",label:"Time",type:"time"},{k:"arriveFlight",label:"Flight / airport",ph:"AA 1234 · MIA"},
    {k:"transport",label:"Getting to the hotel",type:"select",opts:["Not set","Self / Uber","Staff pickup","305 Transportation","Hotel car","Driving"]},{k:"pickupBy",label:"Pickup by",type:"person"},
    {k:"room",label:"Hotel room / conf.",w:110},{k:"callTime",label:"Call time + green room",w:160,ph:"6:15 PM · Palmetto 9"},{k:"events",label:"Speaks / appears at",w:180},
    {k:"assigned",label:"Staff host",type:"person"},{k:"departDate",label:"Departs",type:"date"},{k:"departTime",label:"Time",type:"time"},{k:"departFlight",label:"Flight out"},{k:"notes",label:"Notes",type:"long"}];
  return <div className="space-y-4">
    <div className="flex items-center gap-3 flex-wrap">
      {me && <label className="text-sm flex items-center gap-2"><input type="checkbox" checked={mine} onChange={e=>setMine(e.target.checked)} style={{accentColor:C.deep}}/>Only people I'm hosting or picking up ({me})</label>}
      <span className="text-xs" style={{color:C.muted}}>{all.filter(r=>r.arriveDate===todayISO()).length? `${all.filter(r=>r.arriveDate===todayISO()).length} arriving today`:""}</span>
    </div>
    <RecordTable rows={rows} setRows={setRows} cols={cols} edit={edit} ctx={ctx} addLabel="Add VIP / speaker" logName="VIPs & speakers" newRow={()=>({name:"New guest",transport:"Not set"})}
      empty="No VIPs or speakers yet — the MC, presenters, Justin Baldwin, board members, special guests."/>
  </div>;
}

/* ---------------- Shipping ---------------- */
const SHIP_STATUS=["Not shipped","In transit","At hotel","In room","Return shipped"];
function ShippingView({data,setData,edit,ctx}){
  const rows=data.rows||[]; const setRows=(r,n)=>setData({...data,rows:r},n);
  const cols=[{k:"box",label:"Box / label",w:90},{k:"contents",label:"What's inside",type:"long",max:240},{k:"from",label:"Shipped from"},
    {k:"carrier",label:"Carrier",type:"select",opts:["UPS","FedEx","USPS","Freight","Hand-carry"]},
    {k:"tracking",label:"Tracking #",show:r=>{ const h=trackHref(r.carrier,r.tracking); return r.tracking?(h?<a href={h} target="_blank" rel="noreferrer" className="underline" style={{color:C.nile}}>{r.tracking}</a>:r.tracking):"—"; }},
    {k:"shipDate",label:"Ship date",type:"date"},{k:"status",label:"Status",type:"select",opts:SHIP_STATUS,show:r=><Pill text={r.status||"Not shipped"} color={{"In room":C.pos,"At hotel":C.nile,"In transit":C.warn}[r.status]||C.muted}/>},
    {k:"room",label:"Goes to",type:"room",show:r=>r.room?<button onClick={()=>ctx.goMap&&ctx.goMap(r.room)} className="underline decoration-dotted" style={{color:C.nile}}>{r.room}</button>:"—"},
    {k:"owner",label:"Owner",type:"person"},{k:"notes",label:"Notes",type:"long"}];
  const by=s=>rows.filter(r=>(r.status||"Not shipped")===s).length;
  return <div className="space-y-4">
    <div className="grid gap-3 grid-cols-2 md:grid-cols-5">{SHIP_STATUS.map(s=><Kpi key={s} label={s} value={by(s)} tone={{"In room":C.pos,"At hotel":C.nile,"In transit":C.warn}[s]||C.muted}/>)}</div>
    <p className="text-xs" style={{color:C.muted}}>Check the hotel's shipping instructions (receiving dates, labeling, storage fees) before anything ships.</p>
    <RecordTable rows={rows} setRows={setRows} cols={cols} edit={edit} ctx={ctx} addLabel="Add box" logName="Shipping" newRow={()=>({box:`Box ${rows.length+1}`,status:"Not shipped",carrier:"UPS"})} empty="No boxes logged yet."/>
  </div>;
}

/* ---------------- Attendees (registration CSV sync) ---------------- */
const ATT_FIELDS = [
  ["regId","Registration ID",["registration id","reg id","order id","order number","confirmation","confirmation number","id"]],
  ["first","First name",["first name","first","fname","given name"]],
  ["last","Last name",["last name","last","lname","surname","family name"]],
  ["name","Full name",["full name","name","attendee name","attendee"]],
  ["email","Email",["email","email address","e-mail"]],
  ["phone","Phone",["phone","mobile","cell","phone number","mobile phone"]],
  ["type","Attendee type",["attendee type","registration type","ticket type","type","ticket","category","member type"]],
  ["chapter","Chapter",["chapter","chapter name","home chapter","chapter affiliation"]],
  ["delegate","Delegate (yes/no)",["delegate","is delegate","chapter delegate","official delegate"]],
  ["status","Status",["registration status","status","payment status"]],
  ["meal","Banquet meal",["banquet meal","meal choice","entree","entrée","meal","dinner choice"]],
  ["dietary","Dietary needs",["dietary needs","dietary restrictions","dietary","allergies"]],
  ["addons","Add-ons",["add-ons","addons","add ons","extras","options","add on"]],
  ["guestOf","Guest of",["guest of","attending with","guest"]],
];
const normH=h=>String(h||"").trim().toLowerCase().replace(/[_\-]+/g," ").replace(/\s+/g," ");
function guessMap(head){ const nh=head.map(normH); const m={}; const used=new Set();
  ATT_FIELDS.forEach(([k,,syn])=>{ let i=nh.findIndex((h,j)=>!used.has(j)&&syn.includes(h)); if(i<0) i=nh.findIndex((h,j)=>!used.has(j)&&syn.some(s=>s.length>3&&h.includes(s))); if(i>=0){ m[k]=i; used.add(i); } });
  return m; }
const yes=v=>/^(y|yes|true|1|x|delegate)$/i.test(String(v||"").trim());
const normChapter=s=>String(s||"").toLowerCase().replace(/\bchapter\b|\bcolony\b/g,"").replace(/[^a-z0-9]/g,"");
function AttendeesView({data,setData,edit,isAdmin,funds,setFunds}){
  const rows=data.rows||[];
  const [q,setQ]=useState(""); const [type,setType]=useState("All"); const [del,setDel]=useState(false);
  const [imp,setImp]=useState(null); const [msg,setMsg]=useState(""); const fileRef=useRef();
  const types=Array.from(new Set(rows.map(r=>r.type||"(none)"))).sort();
  const filtered=rows.filter(r=>(type==="All"||(r.type||"(none)")===type)&&(!del||r.delegate)&&(!q||[r.name,r.email,r.chapter,r.regId].join(" ").toLowerCase().includes(q.toLowerCase())));
  const count=(f)=>{ const m={}; rows.forEach(r=>{ f(r).forEach(v=>{ if(v) m[v]=(m[v]||0)+1; }); }); return Object.entries(m).sort((a,b)=>b[1]-a[1]); };
  const meals=count(r=>[String(r.meal||"").trim()]), addons=count(r=>String(r.addons||"").split(/[;|\n]+|,\s(?=[A-Z])/).map(x=>x.trim())), byType=count(r=>[r.type||"(none)"]);
  const dietary=rows.filter(r=>String(r.dietary||"").trim()&&!/^(none|n\/a|no)$/i.test(String(r.dietary).trim()));
  const onFile=(f)=>{ const rd=new FileReader(); rd.onload=()=>{ const all=parseCSV(String(rd.result||"").replace(/^﻿/,"")).filter(r=>r.some(c=>String(c).trim())); if(all.length<2){ setMsg("That file has no rows."); return; } setMsg(""); setImp({name:f.name, head:all[0], body:all.slice(1), map:guessMap(all[0])}); }; rd.readAsText(f); };
  const build=()=>{ const {head,body,map}=imp; const g=(r,k)=>map[k]===undefined||map[k]===""?"":String(r[map[k]]??"").trim();
    return body.map((r,i)=>{ const first=g(r,"first"), last=g(r,"last"); const name=g(r,"name")||[first,last].filter(Boolean).join(" ");
      const type=g(r,"type"); const o={ id:g(r,"regId")||g(r,"email")||("a"+i), regId:g(r,"regId"), name, first, last, email:g(r,"email"), phone:g(r,"phone"), type, chapter:g(r,"chapter"),
        delegate: map.delegate!==undefined&&map.delegate!=="" ? yes(g(r,"delegate")) : /delegate/i.test(type), status:g(r,"status"), meal:g(r,"meal"), dietary:g(r,"dietary"), addons:g(r,"addons"), guestOf:g(r,"guestOf") };
      return o; }).filter(o=>o.name||o.email); };
  const apply=()=>{ const next=build(); const before=new Set(rows.map(r=>r.id)), after=new Set(next.map(r=>r.id));
    const added=next.filter(r=>!before.has(r.id)).length, removed=rows.filter(r=>!after.has(r.id)).length;
    setData({rows:next, importedAt:Date.now(), file:imp.name, map:imp.map}, `Synced attendees from ${imp.name}: ${next.length} people (+${added} new, −${removed} gone)`);
    let extra="";
    if(isAdmin && setFunds && (funds?.rows||[]).length){ const c={}; next.filter(r=>r.delegate).forEach(r=>{ const k=normChapter(r.chapter); if(k) c[k]=(c[k]||0)+1; });
      let matched=0; const fr=funds.rows.map(fr=>{ const k=normChapter(fr.chapter); const n=c[k]||0; if(c[k]!==undefined) matched++; return {...fr, delegates_registered:n}; });
      const unmatched=Object.keys(c).filter(k=>!funds.rows.some(fr=>normChapter(fr.chapter)===k)).length;
      setFunds({...funds, rows:fr}, `Chapter Funds: delegates registered updated from attendee sync`); extra=` Chapter Funds updated: ${matched} chapters with delegates${unmatched?`, ${unmatched} chapter name(s) didn't match — check spelling`:""}.`; }
    setMsg(`Synced ${next.length} attendees (+${added} new, −${removed} no longer in the file).${extra}`); setImp(null); };
  const fieldSel=(k)=> <select value={imp.map[k]??""} onChange={e=>setImp({...imp,map:{...imp.map,[k]:e.target.value===""?"":Number(e.target.value)}})} className="px-2 py-1 text-xs rounded-md outline-none w-full" style={{border:`1px solid ${C.line}`}}><option value="">— not in file —</option>{imp.head.map((h,i)=><option key={i} value={i}>{h}</option>)}</select>;
  return <div className="space-y-4">
    {edit && <Card style={{borderColor:C.gold,background:C.goldSoft}}>
      <div className="flex items-start justify-between gap-3 flex-wrap"><div><h3 className="font-semibold" style={{fontFamily:HEAD}}>Sync from the registration website</h3>
        <p className="text-xs mt-0.5" style={{color:C.muted}}>Export the attendee CSV from the registration site and choose it here. Each sync replaces the list (the website is the source of truth){isAdmin?" and updates delegates registered in Chapter Funds":""}. The file stays on this computer until you apply.</p></div>
        <div className="flex gap-2"><button onClick={()=>fileRef.current.click()} className="px-3 py-2 rounded-md text-sm font-semibold flex items-center gap-1.5" style={{border:`1px solid ${C.line}`,background:"#fff"}}><Upload size={14}/>Choose CSV</button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={e=>{ if(e.target.files[0]) onFile(e.target.files[0]); e.target.value=""; }}/>
          {imp && <button onClick={apply} className="px-3 py-2 rounded-md text-sm font-semibold text-white" style={{background:C.deep}}>Sync {imp.body.length} rows</button>}</div></div>
      {imp && <div className="mt-3"><div className="text-xs font-semibold mb-2" style={{color:C.ink}}>Match the columns (we guessed — fix any that are wrong):</div>
        <div className="grid gap-2 grid-cols-2 md:grid-cols-4">{ATT_FIELDS.map(([k,l])=><div key={k}><div className="text-[10px] uppercase tracking-wide mb-0.5" style={{color:C.muted}}>{l}</div>{fieldSel(k)}</div>)}</div></div>}
      {msg && <div className="text-sm mt-2 font-semibold" style={{color:C.nile}}>{msg}</div>}
      {data.importedAt && <div className="text-[11px] mt-2" style={{color:C.muted}}>Last sync: {tstr(data.importedAt)} from {data.file}</div>}
    </Card>}
    {rows.length===0 ? <Card><p className="text-sm" style={{color:C.muted}}>No attendee list yet.{edit?" Sync the registration CSV above.":" An editor syncs it from the registration website."}</p></Card> : <>
    <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
      <Kpi label="Registered" value={rows.length} sub={data.importedAt?`as of ${tstr(data.importedAt)}`:""} tone={C.teal}/>
      <Kpi label="Delegates" value={rows.filter(r=>r.delegate).length} sub={`${new Set(rows.filter(r=>r.delegate).map(r=>normChapter(r.chapter))).size} chapters`} tone={C.nile}/>
      <Kpi label="Chapters represented" value={new Set(rows.map(r=>normChapter(r.chapter)).filter(Boolean)).size} tone={C.nile}/>
      <Kpi label="Dietary needs" value={dietary.length} tone={C.goldInk}/>
    </div>
    <div className="grid gap-3 md:grid-cols-3">
      <Card><h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>By type</h3>{byType.map(([k,n])=><div key={k} className="flex justify-between text-sm"><span>{k}</span><b>{n}</b></div>)}</Card>
      <Card><h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>Banquet meals</h3>{meals.length?meals.map(([k,n])=><div key={k} className="flex justify-between text-sm"><span>{k}</span><b>{n}</b></div>):<p className="text-sm" style={{color:C.muted}}>No meal column synced.</p>}</Card>
      <Card><h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>Add-ons</h3>{addons.length?addons.slice(0,10).map(([k,n])=><div key={k} className="flex justify-between text-sm gap-2"><span className="truncate">{k}</span><b>{n}</b></div>):<p className="text-sm" style={{color:C.muted}}>No add-ons column synced.</p>}</Card>
    </div>
    {dietary.length>0 && <Card><h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>Dietary needs ({dietary.length}) — share with the hotel</h3>
      <div className="grid gap-1 md:grid-cols-2 text-sm">{dietary.map(r=><div key={r.id}><b>{r.name}</b> <span style={{color:C.muted}}>· {r.dietary}{r.meal?` · ${r.meal}`:""}</span></div>)}</div></Card>}
    <Card>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md flex-1 min-w-[180px]" style={{border:`1px solid ${C.line}`}}><Search size={14} style={{color:C.muted}}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Name, email, chapter…" className="outline-none text-sm flex-1"/></div>
        <Select value={type} onChange={setType} options={["All",...types]} w={170}/>
        <label className="text-xs flex items-center gap-1.5"><input type="checkbox" checked={del} onChange={e=>setDel(e.target.checked)} style={{accentColor:C.deep}}/>Delegates only</label>
        <button onClick={()=>{ const cols=["name","type","chapter","delegate","status","meal","dietary","addons","email","phone","regId"]; downloadFile([cols.join(","),...filtered.map(r=>cols.map(c=>csvCell(r[c])).join(","))].join("\n"),`attendees_${todayISO()}.csv`,"text/csv"); }} className="ml-auto px-3 py-1.5 rounded-md text-sm font-semibold flex items-center gap-1.5" style={{background:C.chip,color:C.teal}}><Download size={14}/>Export</button>
      </div>
      <div className="mt-3 divide-y" style={{borderColor:C.line}}>{filtered.slice(0,250).map(r=><div key={r.id} className="py-2 flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0"><div className="font-semibold text-sm">{r.name} {r.delegate&&<Pill text="Delegate" color={C.nile}/>}</div>
          <div className="text-xs" style={{color:C.muted}}>{[r.type,r.chapter,r.status,r.meal&&`Meal: ${r.meal}`,r.guestOf&&`Guest of ${r.guestOf}`].filter(Boolean).join(" · ")}</div>
          {(r.dietary||r.addons) && <div className="text-xs" style={{color:C.muted}}>{[r.dietary&&`Dietary: ${r.dietary}`,r.addons&&`Add-ons: ${r.addons}`].filter(Boolean).join(" · ")}</div>}</div>
        <div className="flex gap-2 text-xs">{telHref(r.phone)&&<a href={`tel:${telHref(r.phone)}`} className="px-2.5 py-1 rounded-full font-semibold" style={{background:C.chip,color:C.teal}}>Call</a>}{r.email&&<a href={`mailto:${r.email}`} className="px-2.5 py-1 rounded-full font-semibold" style={{background:C.chip,color:C.teal}}>Email</a>}</div>
      </div>)}</div>
      {filtered.length>250 && <p className="text-xs mt-2" style={{color:C.muted}}>Showing 250 of {filtered.length} — search to narrow it down.</p>}
    </Card></>}
  </div>;
}

/* ---------------- Staff Briefing ---------------- */
const SEED_BRIEFING = { sections:[
  {id:"b1",title:"The basics",body:"66th National Convention · Next Era in Action\nAug 4–8, 2027 · JW Marriott Turnberry Resort & Spa, Miami\nWebsite + registration open Jan 25, 2027.\nUndergrad questions → membershipexperience@deltasig.org"},
  {id:"b2",title:"Undergraduate delegates",body:"Delegates per chapter, by membership (active + new members) as of January 2027: 50 and under = 1 · 51–99 = 2 · 100+ = 3.\nThe National Fraternity covers delegate registration, hotel and food. Chapters cover travel — the Chapter Leadership Fund can help (ask HQ).\nFly into FLL (closer) or MIA.\nUndergrads beyond the delegate allotment can apply to attend for a flat $600; hotel is not included.\nThe $100 gift card is for delegates only."},
  {id:"b3",title:"Alumni registration",body:"Registration price: confirm before quoting (being finalized).\nPayment plan: no-interest automatic payments, paid in full by July 1 (pending final approval).\nFirst 100 alumni registrants get a special gift. No group discounts."},
  {id:"b4",title:"Add-ons and extras",body:"Pre-Con Golf Tournament — Thursday morning, paid add-on, limited space.\nSaturday Alumni Experiences — wine tasting with Justin Baldwin or cigar rolling; limited seats, first come first served + waitlist.\nGuest tours Friday — Little Havana ($100) or Wynwood ($125).\nFez pre-order — $100 with registration, by June 1.\nAlumni Initiate application — $360, submitted before Convention."},
  {id:"b5",title:"Dress and what to pack",body:"Closing Banquet: relaxed resort attire.\nUndergrads who need a suit: Michelle's Closet with Men's Wearhouse, Thursday 10–6 in Palmetto 7 (need-based support available)."},
]};
function BriefingView({data,setData,edit,editor}){
  const secs=data.sections||[];
  const set=(s,note)=>setData({...data,sections:s,updatedBy:editor,updatedAt:Date.now()},note);
  const patch=(id,k,v)=>set(secs.map(x=>x.id===id?{...x,[k]:v}:x));
  const move=(i,d)=>{ const a=secs.slice(); const j=i+d; if(j<0||j>=a.length) return; [a[i],a[j]]=[a[j],a[i]]; set(a); };
  return <div className="space-y-4">
    <p className="text-sm" style={{color:C.muted}}>What every staff member should be able to tell a member. If it's not settled, it says so — don't guess.{data.updatedAt?` Last updated ${tstr(data.updatedAt)} by ${data.updatedBy}.`:""}</p>
    {edit && <button onClick={()=>set([...secs,{id:uid("b"),title:"New section",body:""}],"Briefing: added a section")} className="flex items-center gap-1.5 px-3 py-2 rounded-md text-white text-sm font-semibold" style={{background:C.deep}}><Plus size={15}/>Add section</button>}
    <div className="grid gap-3 md:grid-cols-2">{secs.map((x,i)=><Card key={x.id}>
      {edit ? <div className="space-y-2">
        <div className="flex gap-2 items-center"><input value={x.title} onChange={e=>patch(x.id,"title",e.target.value)} className="flex-1 px-2 py-1 rounded-md font-semibold outline-none" style={{border:`1px solid ${C.line}`}}/>
          <button onClick={()=>move(i,-1)} className="text-xs px-1.5" style={{color:C.muted}}>↑</button><button onClick={()=>move(i,1)} className="text-xs px-1.5" style={{color:C.muted}}>↓</button>
          <button onClick={()=>{ if(window.confirm("Delete this section?")) set(secs.filter(y=>y.id!==x.id),`Briefing: removed "${x.title}"`); }} style={{color:C.muted}}><Trash2 size={14}/></button></div>
        <textarea value={x.body} onChange={e=>patch(x.id,"body",e.target.value)} rows={6} className="w-full text-sm px-2 py-1.5 rounded-md outline-none" style={{border:`1px solid ${C.line}`}}/></div>
      : <><h3 className="font-bold mb-2" style={{fontFamily:HEAD,color:C.teal}}>{x.title}</h3>
        <ul className="space-y-1.5">{String(x.body||"").split("\n").filter(l=>l.trim()).map((l,j)=><li key={j} className="text-sm flex gap-2"><span style={{color:C.goldInk}}>•</span><span>{l}</span></li>)}</ul></>}
    </Card>)}</div>
  </div>;
}

/* ---------------- Run of show + good to know ---------------- */
function RunOfShowView({data,setData,edit,schedule,awards,vips,focusEvent,setFocusEvent,goMap}){
  const evs=useMemo(()=>schedule.filter(e=>!e.ongoing).sort((a,b)=>a.date.localeCompare(b.date)||timeToMin(a.start)-timeToMin(b.start)),[schedule]);
  const sel=evs.find(e=>e.id===focusEvent)||null;
  const all=data.events||{}; const cur=(sel&&all[sel.id])||{cues:[]};
  const setCur=(v,note)=>setData({...data,events:{...all,[sel.id]:v}},note);
  const cues=(cur.cues||[]).slice().sort((a,b)=>timeToMin(a.time)-timeToMin(b.time));
  const setCues=(c,note)=>setCur({...cur,cues:c},note);
  const evAwards=(awards?.rows||[]).filter(a=>a.event===sel?.id).sort((a,b)=>(Number(a.order)||99)-(Number(b.order)||99));
  const evVips=(vips?.rows||[]).filter(v=>sel&&String(v.events||"").toLowerCase().includes(sel.name.toLowerCase().slice(0,12)));
  const byDay={}; evs.forEach(e=>{ (byDay[e.date]=byDay[e.date]||[]).push(e); });
  const has=e=>{ const x=all[e.id]; return x&&((x.cues||[]).length||x.goodToKnow||x.doors||x.dress||x.staffCall); };
  const print=()=>{ const w=window.open("","_blank"); if(!w) return; const esc=s=>String(s||"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
    w.document.write(`<html><head><title>Run of show — ${esc(sel.name)}</title><style>body{font-family:Lato,Arial,sans-serif;color:#1f3936;padding:24px}h1{font-family:Montserrat,Arial;margin:0}table{border-collapse:collapse;width:100%;margin-top:12px}td,th{border:1px solid #ccd;padding:6px;font-size:12px;text-align:left;vertical-align:top}th{background:#e8f0ef}.k{color:#5c6f6c;font-size:12px}</style></head><body>
      <div class="k">66th National Convention · Run of show</div><h1>${esc(sel.name)}</h1><div class="k">${esc(fmtDate(sel.date))} · ${esc(fmtRange(sel.start,sel.end))} · ${esc((sel.rooms||[]).join(", "))}</div>
      <p><b>Doors:</b> ${esc(cur.doors)} &nbsp; <b>Staff call:</b> ${esc(cur.staffCall)} &nbsp; <b>Dress:</b> ${esc(cur.dress)}</p><p style="white-space:pre-wrap">${esc(cur.goodToKnow)}</p>
      <table><tr><th>Time</th><th>Cue</th><th>Who</th><th>AV / mic</th><th>Notes</th></tr>${cues.map(c=>`<tr><td>${esc(fmtTime(c.time))}</td><td>${esc(c.cue)}</td><td>${esc(c.who)}</td><td>${esc(c.av)}</td><td>${esc(c.notes)}</td></tr>`).join("")}</table>
      ${evAwards.length?`<h3>Awards (in order)</h3><ol>${evAwards.map(a=>`<li><b>${esc(a.award)}</b> — ${esc(a.recipient)} ${a.chapter?`(${esc(a.chapter)})`:""} · presenter: ${esc(a.presenter)} · attending: ${esc(a.attending)}</li>`).join("")}</ol>`:""}
      </body></html>`); w.document.close(); setTimeout(()=>w.print(),300); };
  const inp="w-full px-2 py-1.5 text-sm rounded-md outline-none"; const st={border:`1px solid ${C.line}`};
  return <div className="grid gap-4 lg:grid-cols-[300px_1fr] items-start">
    <div className="min-w-0"><Card pad={false}><div className="max-h-[70vh] overflow-auto p-2">{Object.entries(byDay).map(([d,list])=><div key={d} className="mb-2">
      <div className="text-[11px] font-bold uppercase tracking-wide px-2 py-1" style={{color:C.nile}}>{fmtDate(d)}</div>
      {list.map(e=><button key={e.id} onClick={()=>setFocusEvent(e.id)} className="w-full text-left px-2 py-1.5 rounded-md text-sm flex items-start gap-2" style={{background:sel?.id===e.id?C.chip:"transparent"}}>
        <span className="w-[54px] flex-shrink-0 text-xs pt-0.5" style={{color:C.muted}}>{fmtTime(e.start)}</span><span className="flex-1">{e.name}</span>{has(e)&&<span className="w-2 h-2 rounded-full mt-1.5" style={{background:C.goldInk}} title="Has a run of show"/>}</button>)}
    </div>)}</div></Card></div>
    {!sel ? <Card><p className="text-sm" style={{color:C.muted}}>Pick an event to see its run of show and good-to-know notes. A dot means it has one.</p></Card> :
    <div className="space-y-4 min-w-0">
      <Card>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div><div className="text-[11px] font-bold uppercase tracking-wide" style={{color:C.goldInk}}>{fmtDate(sel.date)} · {fmtRange(sel.start,sel.end)}</div>
            <h3 className="text-xl font-extrabold" style={{fontFamily:HEAD,color:C.teal}}>{sel.name}</h3>
            <div className="flex flex-wrap gap-1.5 mt-1">{(sel.rooms||[]).map(r=><button key={r} onClick={()=>goMap(r)} className="text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1" style={{background:C.chip,color:C.nile}}><MapPin size={11}/>{r}</button>)}</div></div>
          <button onClick={print} className="px-3 py-1.5 rounded-md text-sm font-semibold flex items-center gap-1.5" style={{background:C.chip,color:C.teal}}><FileText size={14}/>Print</button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 mt-4">
          {[["doors","Doors open"],["staffCall","Staff call time"],["dress","Dress"]].map(([k,l])=><Field key={k} label={l}>{edit?<input value={cur[k]||""} onChange={e=>setCur({...cur,[k]:e.target.value})} className={inp} style={st}/>:<div className="text-sm font-semibold">{cur[k]||"—"}</div>}</Field>)}
        </div>
        <div className="mt-3"><Field label="Good to know">{edit?<textarea value={cur.goodToKnow||""} onChange={e=>setCur({...cur,goodToKnow:e.target.value})} rows={4} placeholder="Where staff stand, who to call, what attendees ask, setup reminders…" className={inp} style={st}/>
          :<p className="text-sm whitespace-pre-wrap">{cur.goodToKnow||<span style={{color:C.muted}}>Nothing added yet.</span>}</p>}</Field></div>
        {sel.description && <p className="text-xs mt-3" style={{color:C.muted}}>{sel.description}</p>}
      </Card>
      <Card>
        <div className="flex items-center justify-between mb-2"><h3 className="font-bold text-sm" style={{fontFamily:HEAD,color:C.teal}}>Run of show</h3>
          {edit&&<button onClick={()=>setCues([...(cur.cues||[]),{id:uid("q"),time:sel.start||"",cue:"",who:"",av:"",notes:""}],`Run of show: added a cue to ${sel.name}`)} className="text-xs font-semibold flex items-center gap-1" style={{color:C.nile}}><Plus size={13}/>Add cue</button>}</div>
        {cues.length===0 && <p className="text-sm" style={{color:C.muted}}>No cues yet.</p>}
        <div className="space-y-1.5">{cues.map(c=> edit ? <div key={c.id} className="grid gap-1.5 grid-cols-[90px_1fr] md:grid-cols-[90px_2fr_1fr_1fr_1fr_24px] items-start">
            <input type="time" value={c.time||""} onChange={e=>setCues(cues.map(x=>x.id===c.id?{...x,time:e.target.value}:x))} className={inp} style={st}/>
            {["cue","who","av","notes"].map(k=><input key={k} value={c[k]||""} placeholder={{cue:"What happens",who:"Who",av:"AV / mic / music",notes:"Notes"}[k]} onChange={e=>setCues(cues.map(x=>x.id===c.id?{...x,[k]:e.target.value}:x))} className={inp} style={st}/>)}
            <button onClick={()=>setCues(cues.filter(x=>x.id!==c.id))} style={{color:C.muted}}><Trash2 size={14}/></button></div>
          : <div key={c.id} className="flex gap-3 py-1.5" style={{borderTop:`1px solid ${C.line}`}}><span className="w-[64px] flex-shrink-0 text-xs font-bold pt-0.5" style={{color:C.goldInk,fontFamily:HEAD}}>{fmtTime(c.time)}</span>
              <div className="flex-1"><div className="text-sm font-semibold">{c.cue}</div><div className="text-xs" style={{color:C.muted}}>{[c.who,c.av,c.notes].filter(Boolean).join(" · ")}</div></div></div>)}</div>
      </Card>
      {evAwards.length>0 && <Card><h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>Awards presented here (in order)</h3>
        <ol className="space-y-1.5 text-sm list-decimal pl-5">{evAwards.map(a=><li key={a.id}><b>{a.award}</b> — {a.recipient||"TBD"}{a.chapter?` (${a.chapter})`:""}<span className="text-xs" style={{color:C.muted}}> · presenter {a.presenter||"TBD"} · attending: {a.attending||"Unknown"}{a.certificate?` · certificate ${a.certificate.toLowerCase()}`:""}</span></li>)}</ol></Card>}
      {evVips.length>0 && <Card><h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>VIPs / speakers</h3>{evVips.map(v=><div key={v.id} className="text-sm"><b>{v.name}</b> <span style={{color:C.muted}}>· {v.role} · {v.callTime||"call time TBD"}{v.assigned?` · host ${v.assigned}`:""}</span></div>)}</Card>}
    </div>}
  </div>;
}

/* ---------------- Issue log ---------------- */
const ISSUE_CATS=["AV / tech","Room setup","Food & beverage","Temperature","Cleaning","Attendee need","Medical / safety","Other"];
function IssuesView({me,edit,canEditRole,goMap,onCount}){
  const [issues,setIssues]=useState(null); const [err,setErr]=useState(""); const [filter,setFilter]=useState("Open");
  const [form,setForm]=useState({title:"",room:"",category:"AV / tech",priority:"Normal",details:""}); const [busy,setBusy]=useState(false); const [ok,setOk]=useState("");
  const load=async()=>{ const {issues,error}=await listIssues(); if(error) setErr("Couldn't load issues — check your connection, or the Dec 2026 Ops SQL hasn't been run yet."); else { setErr(""); setIssues(issues); } };
  useEffect(()=>{ load(); const off=subscribeIssues(()=>load()); return off; },[]);
  useEffect(()=>{ if(issues&&onCount) onCount(issues.filter(i=>i.status!=="Fixed").length); },[issues]);
  const submit=async()=>{ if(!form.title.trim()) return; setBusy(true); setOk("");
    const {error}=await addIssue({...form,title:form.title.trim(),reporter:me.name||me.email}); setBusy(false);
    if(error){ setErr(navigator.onLine?"Couldn't send that — try again.":"No connection — your report is still here. Send it when you're back online."); return; }
    setForm({title:"",room:"",category:form.category,priority:"Normal",details:""}); setOk("Reported. Editors see it right away."); load(); };
  const upd=async(i,f)=>{ const {error}=await updateIssue(i.id,f); if(error) setErr("Couldn't update that issue."); else load(); };
  const mine=i=>String(i.created_by||"").toLowerCase()===String(me.email||"").toLowerCase();
  const list=(issues||[]).filter(i=>filter==="All"?true:filter==="Mine"?mine(i):filter==="Open"?i.status!=="Fixed":i.status===filter)
    .sort((a,b)=>(a.status==="Fixed")-(b.status==="Fixed")||(b.priority==="Urgent")-(a.priority==="Urgent")||new Date(b.created_at)-new Date(a.created_at));
  const ago=t=>{ const m=Math.round((Date.now()-new Date(t).getTime())/60000); return m<1?"just now":m<60?`${m} min ago`:m<1440?`${Math.round(m/60)} hr ago`:tstr(new Date(t).getTime()); };
  const inp="w-full px-3 py-2 rounded-lg text-sm outline-none"; const st={border:`1px solid ${C.line}`,background:"#fff"};
  return <div className="space-y-4">
    <SectionTitle sub="Something broken, missing or wrong? Report it here — editors see it instantly and mark it fixed.">Issues</SectionTitle>
    {err && <div className="text-sm px-4 py-2.5 rounded-lg" style={{background:"#fdf0ea",color:C.neg}}>{err}</div>}
    <Card>
      <h3 className="font-bold text-sm mb-3" style={{fontFamily:HEAD,color:C.teal}}>Report an issue</h3>
      {form.category==="Medical / safety" && <div className="text-sm font-semibold px-3 py-2 rounded-md mb-3" style={{background:"#fdf0ea",color:C.neg}}>For anything serious, call hotel security first — dial 0 from any house phone — then notify Diane Larson or Andrew Thomas.</div>}
      <div className="grid gap-2 md:grid-cols-2">
        <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="What's wrong? (e.g. Projector out in Palmetto 3)" className={inp} style={st}/>
        <input value={form.room} onChange={e=>setForm({...form,room:e.target.value})} placeholder="Where?" list="issue-rooms" className={inp} style={st}/>
        <datalist id="issue-rooms">{ROOM_LIST.map(r=><option key={r} value={r}/>)}</datalist>
        <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className={inp} style={st}>{ISSUE_CATS.map(c=><option key={c}>{c}</option>)}</select>
        <div className="flex rounded-lg overflow-hidden" style={{border:`1px solid ${C.line}`}}>{["Normal","Urgent"].map(p=><button key={p} onClick={()=>setForm({...form,priority:p})} className="flex-1 py-2 text-sm font-semibold" style={{background:form.priority===p?(p==="Urgent"?C.neg:C.deep):"#fff",color:form.priority===p?"#fff":C.teal}}>{p}</button>)}</div>
        <textarea value={form.details} onChange={e=>setForm({...form,details:e.target.value})} rows={2} placeholder="Details (optional)" className={inp+" md:col-span-2"} style={st}/>
      </div>
      <div className="flex items-center gap-3 mt-3"><button onClick={submit} disabled={busy||!form.title.trim()} className="px-4 py-2.5 rounded-lg text-sm font-semibold text-white flex items-center gap-2" style={{background:C.deep,opacity:form.title.trim()?1:.5}}>{busy?<Loader2 size={15} className="animate-spin"/>:<Megaphone size={15}/>}Report</button>{ok&&<span className="text-sm" style={{color:C.pos}}>{ok}</span>}</div>
    </Card>
    <div className="flex gap-1.5 flex-wrap">{["Open","In progress","Fixed","Mine","All"].map(f=><button key={f} onClick={()=>setFilter(f)} className="px-3 py-1.5 rounded-full text-sm font-semibold" style={{background:filter===f?C.deep:"#fff",color:filter===f?"#fff":C.teal,border:`1px solid ${filter===f?C.deep:C.line}`}}>{f}{f==="Open"&&issues?` (${issues.filter(i=>i.status!=="Fixed").length})`:""}</button>)}</div>
    {!issues ? <Card><div className="text-sm flex items-center gap-2" style={{color:C.muted}}><Loader2 size={15} className="animate-spin"/>Loading…</div></Card> :
     list.length===0 ? <Card><p className="text-sm" style={{color:C.muted}}>Nothing here.</p></Card> :
     <div className="space-y-2">{list.map(i=>{ const can=canEditRole||mine(i);
      return <Card key={i.id} style={{borderLeft:`4px solid ${i.status==="Fixed"?C.pos:i.priority==="Urgent"?C.neg:C.gold}`}}>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap"><span className="font-semibold">{i.title}</span>{i.priority==="Urgent"&&<Pill text="Urgent" color={C.neg}/>}<Pill text={i.status} color={{Fixed:C.pos,"In progress":C.warn}[i.status]||C.goldInk}/></div>
            <div className="text-xs mt-0.5 flex items-center gap-2 flex-wrap" style={{color:C.muted}}>{i.room&&<button onClick={()=>goMap(i.room)} className="flex items-center gap-1 underline decoration-dotted" style={{color:C.nile}}><MapPin size={11}/>{i.room}</button>}<span>{i.category}</span><span>· {i.reporter||i.created_by} · {ago(i.created_at)}</span>{i.assigned_to&&<span>· on it: <b>{i.assigned_to}</b></span>}</div>
            {i.details && <p className="text-sm mt-1.5 whitespace-pre-wrap">{i.details}</p>}
            {i.resolution && <p className="text-sm mt-1.5" style={{color:C.pos}}>Fixed: {i.resolution}{i.resolved_by?` — ${i.resolved_by}`:""}</p>}
          </div>
          {can && i.status!=="Fixed" && <div className="flex flex-col gap-1.5 items-end">
            {canEditRole && !i.assigned_to && <button onClick={()=>upd(i,{assigned_to:me.name||me.email,status:"In progress"})} className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{background:C.chip,color:C.teal}}>I'm on it</button>}
            <button onClick={()=>{ const r=window.prompt("What fixed it? (optional)")||""; upd(i,{status:"Fixed",resolution:r,resolved_by:me.name||me.email,resolved_at:new Date().toISOString()}); }} className="text-xs font-semibold px-2.5 py-1 rounded-full text-white" style={{background:C.pos}}>Mark fixed</button>
          </div>}
          {can && i.status==="Fixed" && <button onClick={()=>upd(i,{status:"Open",resolution:null,resolved_at:null})} className="text-xs underline" style={{color:C.muted}}>Reopen</button>}
        </div>
      </Card>; })}</div>}
  </div>;
}

/* ---------------- Containers: Info + Ops ---------------- */
function SubTabs({subs,sub,setSub}){ return <div className="flex gap-1 overflow-x-auto rounded-lg p-1 mb-5" style={{background:C.chip,width:"fit-content",maxWidth:"100%"}}>
  {subs.map(s=><button key={s.id} onClick={()=>setSub(s.id)} className="px-3 py-1.5 rounded-md text-sm font-semibold whitespace-nowrap" style={{background:sub===s.id?"#fff":"transparent",color:C.teal,boxShadow:sub===s.id?"0 1px 2px #0002":"none"}}>{s.label}</button>)}</div>; }
function InfoSection({briefing,setBriefing,faq,setFaq,edit,editor}){
  const [sub,setSub]=useState("briefing");
  return <div>
    <SubTabs subs={[{id:"briefing",label:"Staff Briefing"},{id:"faq",label:"FAQ — on site"}]} sub={sub} setSub={setSub}/>
    {sub==="briefing" && <><SectionTitle sub="Settled answers for member questions — read before the February prep meetings.">Staff Briefing</SectionTitle><BriefingView data={briefing} setData={setBriefing} edit={edit} editor={editor}/></>}
    {sub==="faq" && <Faq faq={faq} setFaq={setFaq} admin={edit}/>}
  </div>;
}
function OpsSection(p){
  const subs=[{id:"ros",label:"Run of Show"},{id:"awards",label:"Awards"},{id:"vips",label:"VIPs & Speakers"},{id:"shipping",label:"Shipping"},{id:"attendees",label:"Attendees"},{id:"staffplan",label:"Staff Plan"},
    ...(p.isAdmin?[{id:"contracts",label:"Vendors & Contracts"},{id:"beo",label:"Event Orders"}]:[])];
  const sub=p.sub, setSub=p.setSub;
  const ctx={schedule:p.schedule, people:p.people, goMap:p.goMap, myName:p.myName};
  const T={ros:["Run of Show","Minute-by-minute cues, good-to-know notes and the awards for each event. Print one for backstage."],awards:["Awards","Every award, its recipient, when it's presented and whether it's ready."],
    vips:["VIPs & Speakers","Arrivals, rooms, pickups, call times and who's hosting each guest."],shipping:["Shipping","Every box: what's in it, where it is, where it goes."],attendees:["Attendees","Synced from the registration website."],
    staffplan:["",""],contracts:["Vendors & Contracts","Contract status, deposits, insurance certificates and the next deadline for each vendor. Admin only."],beo:["Event Orders","Hotel food and beverage orders: menus, guarantees, count deadlines and the F&B minimum. Admin only."]};
  return <div>
    <SubTabs subs={subs} sub={sub} setSub={setSub}/>
    {sub!=="staffplan" && <SectionTitle sub={T[sub][1]}>{T[sub][0]}</SectionTitle>}
    {sub==="ros" && <RunOfShowView data={p.ros} setData={p.setRos} edit={p.edit} schedule={p.schedule} awards={p.awards} vips={p.vips} focusEvent={p.rosEvent} setFocusEvent={p.setRosEvent} goMap={p.goMap}/>}
    {sub==="awards" && <AwardsView data={p.awards} setData={p.setAwards} edit={p.edit} ctx={ctx}/>}
    {sub==="vips" && <VipsView data={p.vips} setData={p.setVips} edit={p.edit} ctx={ctx}/>}
    {sub==="shipping" && <ShippingView data={p.shipping} setData={p.setShipping} edit={p.edit} ctx={ctx}/>}
    {sub==="attendees" && <AttendeesView data={p.attendees} setData={p.setAttendees} edit={p.edit} isAdmin={p.isAdmin} funds={p.funds} setFunds={p.setFunds}/>}
    {sub==="staffplan" && <StaffPlan people={p.people} blocks={p.blocks} setBlocks={p.setBlocks} schedule={p.schedule} admin={p.edit} defaultPerson={p.myName}/>}
    {sub==="contracts" && p.isAdmin && <ContractsView data={p.contracts} setData={p.setContracts} edit={p.edit} ctx={ctx} expenses={p.expenses}/>}
    {sub==="beo" && p.isAdmin && <BeoView data={p.beo} setData={p.setBeo} edit={p.edit} ctx={ctx} attendees={p.attendees}/>}
  </div>;
}

/* ============================== MY DAY ================================== */
/* The staff home screen for convention week: pick your name once, then see
   right now / up next / the rest of your day, with rooms that open the map. */
function MyDay({me,people,blocks,schedule,vendors,goMap,go,edit,ros,vips,goRos}){
  const names = useMemo(()=>people.map(p=>p.name).sort(),[people]);
  const [person,setPerson]=useState(()=>{ const m=matchPerson(people,me); if(m) return m; try{ const s=localStorage.getItem("hub_myname"); if(s&&people.some(p=>p.name===s)) return s; }catch(e){} return ""; });
  const choose=(n)=>{ setPerson(n); try{ localStorage.setItem("hub_myname",n); }catch(e){} };
  const dates = useMemo(()=>convDates(schedule),[schedule]);
  const today = todayISO(); const isLive = dates.includes(today);
  const [day,setDay]=useState(isLive?today:(dates[0]||""));
  const [tick,setTick]=useState(0); useEffect(()=>{ const t=setInterval(()=>setTick(x=>x+1),60000); return ()=>clearInterval(t); },[]);
  const now = nowHHMM();

  const items = useMemo(()=>{ if(!person) return [];
    const bl = blocks.filter(b=>b.person===person && b.date===day).map(b=>({id:b.id,kind:b.kind||"duty",label:b.label||"(untitled)",start:b.start,end:b.end,rooms:(b.rooms||[]).filter(r=>String(r).trim()),src:"plan",eventId:b.eventId||(schedule.find(e=>!e.ongoing&&e.date===day&&e.name.trim().toLowerCase()===String(b.label||"").trim().toLowerCase())||{}).id}));
    const labels = new Set(bl.map(b=>b.label.trim().toLowerCase()+"|"+b.start));
    const ev = schedule.filter(e=>!e.ongoing && e.date===day && (e.assignees||[]).includes(person))
      .filter(e=>!labels.has(e.name.trim().toLowerCase()+"|"+e.start))
      .map(e=>({id:e.id,kind:"event",label:e.name,start:e.start,end:e.end,rooms:(e.rooms||[]).filter(r=>String(r).trim()),allDay:e.allDay,src:"event",note:e.setup,eventId:e.id}));
    return [...bl,...ev].sort((a,b)=>timeToMin(a.start)-timeToMin(b.start));
  },[person,day,blocks,schedule]);
  const live = isLive && day===today;
  const m = timeToMin(now);
  const current = live ? items.filter(i=>!i.allDay && timeToMin(i.start)<=m && m<(i.end?timeToMin(i.end):timeToMin(i.start)+30)) : [];
  const next = live ? items.find(i=>!i.allDay && timeToMin(i.start)>m) : null;
  const ongoingMine = schedule.filter(e=>e.ongoing && eventOnDay(e,day) && (e.assignees||[]).includes(person));
  const hotelNow = live ? schedule.filter(e=>!e.ongoing && e.date===today && eventAt(e,today,now)) : [];
  const staffOffice = schedule.find(e=>/staff office/i.test(e.name));
  const keyPeople = people.filter(p=>p.leadership && telHref(p.contact)).slice(0,5);
  const hotelContacts = vendors.filter(v=>v.type==="Hotel" && telHref(v.phone)).slice(0,2);
  const hasRos=(id)=>{ const x=(ros?.events||{})[id]; return !!(x&&((x.cues||[]).length||x.goodToKnow)); };
  const myVips=(vips?.rows||[]).filter(v=>person&&(v.assigned===person||v.pickupBy===person));
  const until=(t)=>{ const d=timeToMin(t)-m; return d<60?`in ${d} min`:`in ${Math.floor(d/60)} hr${d%60?` ${d%60} min`:""}`; };

  const RoomLinks=({rooms})=> <div className="flex flex-wrap gap-1.5 mt-1.5">{rooms.map(r=> roomZones(r).length||resortSpot(r)
    ? <button key={r} onClick={()=>goMap(r)} className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full" style={{background:C.chip,color:C.nile}}><MapPin size={11}/>{r}</button>
    : <span key={r} className="flex items-center gap-1 text-xs px-2 py-1 rounded-full" style={{background:C.chip,color:C.muted}}><MapPin size={11}/>{r}</span>)}</div>;
  const Row=({i,hl})=> <div className="flex gap-3 py-3" style={{borderTop:`1px solid ${C.line}`}}>
    <div className="w-[68px] flex-shrink-0 text-xs font-bold pt-0.5" style={{color:hl?C.goldInk:C.muted,fontFamily:HEAD}}>{i.allDay?"All day":fmtTime(i.start)}{i.end&&!i.allDay&&<div className="font-medium" style={{color:C.muted}}>– {fmtTime(i.end)}</div>}</div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 flex-wrap"><span className="font-semibold text-sm" style={{color:C.ink}}>{i.label}</span><Pill text={{event:"Event",duty:"Duty",floating:"Floating"}[i.kind]||i.kind} color={BLOCK_KIND_COLOR[i.kind]||C.muted}/>{hl&&<Pill text="Now" color={C.goldInk}/>}</div>
      {i.note && <div className="text-xs mt-0.5" style={{color:C.muted}}>Setup: {i.note}</div>}
      {i.rooms.length>0 && <RoomLinks rooms={i.rooms}/>}
      {i.eventId && goRos && <button onClick={()=>goRos(i.eventId)} className="mt-1.5 text-xs font-semibold flex items-center gap-1" style={{color:C.nile}}><FileText size={12}/>{hasRos(i.eventId)?"Run of show + good to know":"Event details"}</button>}
    </div></div>;

  return <div className="space-y-5">
    <div className="flex items-end justify-between flex-wrap gap-3">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wide" style={{color:C.goldInk,fontFamily:HEAD}}>{live?"Today":"Convention week"}{live?` · ${fmtTime(now)}`:""}</div>
        <h2 className="text-2xl font-extrabold leading-tight" style={{fontFamily:HEAD,color:C.teal}}>{person?`${person.split(" ")[0]}'s day`:"My Day"}</h2>
      </div>
      <Select value={person} onChange={choose} options={["",...names]} w={220}/>
    </div>

    {!person && <Card><p className="text-sm" style={{color:C.ink}}>Pick your name above to see where you need to be. We'll remember it on this phone.</p></Card>}

    {person && <>
      <div className="flex gap-2 overflow-x-auto pb-1">{dates.map(d=><button key={d} onClick={()=>setDay(d)} className="px-3 py-2 rounded-xl text-sm font-semibold flex-shrink-0 text-center leading-tight" style={{background:day===d?C.deep:"#fff",color:day===d?"#fff":C.teal,border:`1px solid ${day===d?C.deep:C.line}`,minWidth:64}}><div className="text-[11px] opacity-80">{fmtDateShort(d)}</div>{d===today?"Today":`Aug ${Number(d.slice(8))}`}</button>)}</div>

      {live && <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl p-4" style={{background:C.deep,color:"#fff"}}>
          <div className="text-[11px] font-bold uppercase tracking-wide" style={{color:C.gold,fontFamily:HEAD}}>Right now</div>
          {current.length? current.map(i=><div key={i.id} className="mt-1 mb-2"><div className="text-lg font-bold leading-snug" style={{fontFamily:HEAD}}>{i.label}</div><div className="text-sm" style={{color:"#b9cdcc"}}>{fmtRange(i.start,i.end)}</div>
            <div className="flex flex-wrap gap-1.5 mt-2">{i.rooms.map(r=><button key={r} onClick={()=>goMap(r)} className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full" style={{background:C.gold,color:C.deep}}><MapPin size={11}/>{r}</button>)}</div></div>)
            : <div className="text-lg font-bold mt-1" style={{fontFamily:HEAD}}>Nothing assigned</div>}
        </div>
        <div className="rounded-2xl p-4" style={{background:C.goldSoft}}>
          <div className="text-[11px] font-bold uppercase tracking-wide" style={{color:C.goldInk,fontFamily:HEAD}}>Up next{next?` · ${until(next.start)}`:""}</div>
          {next? <div className="mt-1"><div className="text-lg font-bold leading-snug" style={{fontFamily:HEAD,color:C.teal}}>{next.label}</div><div className="text-sm" style={{color:C.muted}}>{fmtRange(next.start,next.end)}</div>{next.rooms.length>0&&<RoomLinks rooms={next.rooms}/>}</div>
            : <div className="text-lg font-bold mt-1" style={{fontFamily:HEAD,color:C.teal}}>You're done for today</div>}
        </div>
      </div>}

      <Card>
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-bold" style={{fontFamily:HEAD,color:C.teal}}>{fmtDate(day)}</h3>
          {items.length>0 && <CalendarExportMenu getBlocks={()=>items.filter(i=>!i.allDay).map(i=>({person,date:day,start:i.start,end:i.end,label:i.label,rooms:i.rooms,kind:i.kind}))} filenameBase={`${safeName(person)}_${day}`} label="Add to calendar" compact/>}
        </div>
        {items.length===0 && <p className="text-sm mt-2" style={{color:C.muted}}>Nothing assigned to you this day. Check with the Staff Office if that seems wrong.</p>}
        <div className="mt-1">{items.map(i=><Row key={i.id+i.src} i={i} hl={current.includes(i)}/>)}</div>
        {ongoingMine.length>0 && <div className="mt-3 pt-3" style={{borderTop:`1px solid ${C.line}`}}><div className="text-[11px] font-bold uppercase tracking-wide mb-1" style={{color:C.muted}}>You also cover (open all day)</div>
          {ongoingMine.map(e=><div key={e.id} className="text-sm py-1"><b>{e.name}</b>{(e.rooms||[]).length>0&&<RoomLinks rooms={e.rooms}/>}</div>)}</div>}
      </Card>

      {myVips.length>0 && <Card>
        <h3 className="font-bold text-sm mb-2" style={{fontFamily:HEAD,color:C.teal}}>Guests you're hosting or picking up</h3>
        <div className="space-y-2">{myVips.map(v=><div key={v.id} className="text-sm flex items-start justify-between gap-3"><div><b>{v.name}</b> <span style={{color:C.muted}}>· {v.role}</span>
          <div className="text-xs" style={{color:C.muted}}>{[v.arriveDate&&`Arrives ${shortDate(v.arriveDate)}${v.arriveTime?" "+fmtTime(v.arriveTime):""}`,v.arriveFlight,v.pickupBy===person&&"You're picking up",v.callTime&&`Call: ${v.callTime}`,v.room&&`Room ${v.room}`].filter(Boolean).join(" · ")}</div></div>
          {telHref(v.phone)&&<a href={`tel:${telHref(v.phone)}`} className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 flex-shrink-0" style={{background:C.deep,color:"#fff"}}><Phone size={12}/>Call</a>}</div>)}</div>
        <button onClick={()=>go("vips")} className="text-xs font-semibold mt-2" style={{color:C.nile}}>All VIPs & speakers →</button>
      </Card>}

      {live && hotelNow.length>0 && <Card>
        <div className="flex items-center justify-between"><h3 className="font-bold text-sm" style={{fontFamily:HEAD,color:C.teal}}>Happening in the hotel right now</h3><button onClick={()=>goMap(null)} className="text-xs font-semibold flex items-center gap-1" style={{color:C.nile}}><MapIcon size={13}/>Open map</button></div>
        <div className="mt-2 space-y-1.5">{hotelNow.map(e=><div key={e.id} className="text-sm flex items-start justify-between gap-3"><span><b>{e.name}</b> <span style={{color:C.muted}}>· until {fmtTime(e.end)}</span></span><span className="text-xs text-right" style={{color:C.muted}}>{(e.rooms||[]).join(", ")}</span></div>)}</div>
      </Card>}
    </>}

    <div className="grid gap-3 sm:grid-cols-2">
      <Card>
        <h3 className="font-bold text-sm mb-2 flex items-center gap-2" style={{fontFamily:HEAD,color:C.teal}}><Phone size={15}/>Who to call</h3>
        {keyPeople.length===0 && hotelContacts.length===0 && <p className="text-sm" style={{color:C.muted}}>Phone numbers are in Contacts.</p>}
        <div className="space-y-2.5">
          {keyPeople.map(p=><div key={p.name} className="flex items-center justify-between gap-2"><div className="min-w-0"><div className="text-sm font-semibold truncate">{p.name}</div><div className="text-xs truncate" style={{color:C.muted}}>{p.role}</div></div><a href={`tel:${telHref(p.contact)}`} className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 flex-shrink-0" style={{background:C.deep,color:"#fff"}}><Phone size={12}/>Call</a></div>)}
          {hotelContacts.map(v=><div key={v.id} className="flex items-center justify-between gap-2"><div className="min-w-0"><div className="text-sm font-semibold truncate">{v.contact}</div><div className="text-xs truncate" style={{color:C.muted}}>Hotel · {v.category}</div></div><a href={`tel:${telHref(v.phone)}`} className="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 flex-shrink-0" style={{background:C.deep,color:"#fff"}}><Phone size={12}/>Call</a></div>)}
        </div>
        <button onClick={()=>go("directory")} className="text-xs font-semibold mt-3 flex items-center gap-1" style={{color:C.nile}}>All contacts<ExternalLink size={11}/></button>
      </Card>
      <Card>
        <h3 className="font-bold text-sm mb-2 flex items-center gap-2" style={{fontFamily:HEAD,color:C.teal}}><Info size={15}/>Good to know</h3>
        <div className="space-y-2 text-sm">
          <button onClick={()=>goMap(staffOffice?.rooms?.[0]||"Gold Office")} className="w-full text-left flex items-start gap-2"><span style={{color:C.goldInk}}>★</span><span><b>Staff Office</b> — {(staffOffice?.rooms||["Gold Office"]).join(", ")}, Floor 2. First aid kit, lost & found, supplies.</span></button>
          <button onClick={()=>go("faq")} className="w-full text-left flex items-start gap-2"><HelpCircle size={15} style={{color:C.nile,flexShrink:0,marginTop:2}}/><span><b>Something came up?</b> Wi-Fi, lockouts, AV problems, medical — see the FAQ.</span></button>
          <button onClick={()=>goMap(null)} className="w-full text-left flex items-start gap-2"><MapIcon size={15} style={{color:C.nile,flexShrink:0,marginTop:2}}/><span><b>Where is it?</b> The map shows what's in every room, by day and time.</span></button>
        </div>
      </Card>
    </div>
  </div>;
}

/* ============================== ANNOUNCEMENTS ============================ */
function Announcements({announce,setAnnounce,edit,editor,active}){
  const [txt,setTxt]=useState(""); const [urgent,setUrgent]=useState(false);
  const post=()=>{ if(!txt.trim()) return; const item={id:uid("an"),text:txt.trim(),urgent,by:editor,ts:Date.now()};
    setAnnounce({...announce,items:[item,...(announce.items||[])].slice(0,50)},`Posted an update: "${txt.trim().slice(0,60)}"`); setTxt(""); setUrgent(false); };
  const archive=(id)=> setAnnounce({...announce,items:(announce.items||[]).map(a=>a.id===id?{...a,archived:true}:a)},"Took down an update");
  if(!edit && active.length===0) return null;
  return <div className="mb-5 space-y-2">
    {active.slice(0,3).map(a=><div key={a.id} className="rounded-xl px-4 py-3 flex items-start gap-3" style={{background:a.urgent?"#fdf0ea":C.goldSoft,border:`1px solid ${a.urgent?"#f0b9a6":"#f6d3bd"}`}}>
      <Megaphone size={17} style={{color:a.urgent?C.neg:C.goldInk,flexShrink:0,marginTop:2}}/>
      <div className="flex-1 min-w-0"><div className="text-sm font-semibold whitespace-pre-wrap" style={{color:C.ink}}>{a.text}</div><div className="text-[11px] mt-0.5" style={{color:C.muted}}>{a.by} · {tstr(a.ts)}</div></div>
      {edit && <button onClick={()=>archive(a.id)} title="Take down" style={{color:C.muted}}><X size={15}/></button>}
    </div>)}
    {edit && <div className="flex gap-2 flex-wrap items-center">
      <input value={txt} onChange={e=>setTxt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&post()} placeholder="Post an update for all staff (e.g. Banquet doors open 6:45, not 7:00)" className="flex-1 min-w-[220px] px-3 py-2 rounded-lg text-sm outline-none" style={{border:`1px solid ${C.line}`,background:"#fff"}}/>
      <label className="text-xs flex items-center gap-1.5" style={{color:C.muted}}><input type="checkbox" checked={urgent} onChange={e=>setUrgent(e.target.checked)} style={{accentColor:C.neg}}/>Urgent</label>
      <button onClick={post} className="px-3 py-2 rounded-lg text-sm font-semibold text-white flex items-center gap-1.5" style={{background:C.deep}}><Megaphone size={14}/>Post</button>
    </div>}
  </div>;
}

/* ============================== ACCESS (admin) =========================== */
function AccessAdmin({me,people,audit}){
  const [users,setUsers]=useState(null); const [err,setErr]=useState(""); const [busy,setBusy]=useState(false);
  const [nu,setNu]=useState({email:"",name:"",role:"staff"}); const [bulk,setBulk]=useState("");
  const load=async()=>{ const {users,error}=await listUsers(); if(error) setErr("Couldn't load the access list — has the Dec 2026 SQL been run?"); else { setErr(""); setUsers(users); } };
  useEffect(()=>{ load(); },[]);
  const save=async(u)=>{ setBusy(true); const {error}=await saveUser(u); setBusy(false); if(error) setErr(error.message||"Save failed"); else load(); };
  const add=async()=>{ if(!/.+@.+\..+/.test(nu.email)) return setErr("Enter a valid email."); await save(nu); setNu({email:"",name:"",role:"staff"}); };
  const addBulk=async()=>{ const rows=bulk.split(/\n+/).map(l=>l.split(/[,\t]/).map(x=>x.trim())).filter(r=>/.+@.+/.test(r[0]||r[1]||""));
    setBusy(true); for(const r of rows){ const email=r.find(x=>/@/.test(x)); const name=r.find(x=>x&&!/@/.test(x)&&!["staff","editor","admin"].includes(x.toLowerCase()))||""; const role=(r.find(x=>["staff","editor","admin"].includes((x||"").toLowerCase()))||"staff").toLowerCase(); await saveUser({email,name,role}); }
    setBusy(false); setBulk(""); load(); };
  const del=async(u)=>{ if(u.email===me.email) return setErr("You can't remove yourself."); if(!window.confirm(`Remove ${u.name||u.email}? They'll lose access right away.`)) return; const {error}=await deleteUser(u.email); if(error) setErr(error.message); else load(); };
  const counts = users ? ["admin","editor","staff"].map(r=>users.filter(u=>u.role===r&&u.active!==false).length) : [0,0,0];
  const inp="px-2.5 py-2 rounded-md text-sm outline-none";
  return <div className="space-y-5">
    <SectionTitle sub="Who can sign in. Staff see everything except the budget. Editors can also change the schedule, staff plan, contacts, FAQ, map and announcements. Admins can do everything.">Access</SectionTitle>
    {err && <div className="text-sm px-4 py-2.5 rounded-lg" style={{background:"#fdf0ea",color:C.neg}}>{err}</div>}
    <div className="grid grid-cols-3 gap-3"><Kpi label="Admins" value={counts[0]} tone={C.teal}/><Kpi label="Editors" value={counts[1]} tone={C.nile}/><Kpi label="Staff" value={counts[2]} tone={C.goldInk}/></div>
    <Card>
      <h3 className="font-bold text-sm mb-3" style={{fontFamily:HEAD,color:C.teal}}>Add someone</h3>
      <div className="flex flex-wrap gap-2">
        <input value={nu.email} onChange={e=>setNu({...nu,email:e.target.value})} placeholder="email@deltasig.org" className={inp+" flex-1 min-w-[200px]"} style={{border:`1px solid ${C.line}`}}/>
        <input value={nu.name} onChange={e=>setNu({...nu,name:e.target.value})} placeholder="Name (as in Contacts)" list="accessnames" className={inp+" flex-1 min-w-[180px]"} style={{border:`1px solid ${C.line}`}}/>
        <datalist id="accessnames">{people.map(p=><option key={p.name} value={p.name}/>)}</datalist>
        <Select value={nu.role} onChange={v=>setNu({...nu,role:v})} options={["staff","editor","admin"]} w={110}/>
        <button onClick={add} disabled={busy} className="px-4 py-2 rounded-md text-sm font-semibold text-white" style={{background:C.deep}}>Add</button>
      </div>
      <p className="text-[11px] mt-2" style={{color:C.muted}}>Use the same name as their card in Contacts so My Day and the Staff Plan open on their schedule automatically.</p>
      <details className="mt-3"><summary className="text-xs font-semibold cursor-pointer" style={{color:C.nile}}>Add a list at once</summary>
        <textarea value={bulk} onChange={e=>setBulk(e.target.value)} rows={5} placeholder={"One per line: email, name, role\nkyle@deltasig.org, Kyle Smith, staff\nbroc710@gmail.com, Brendan O'Connor, editor"} className="w-full mt-2 text-sm px-3 py-2 rounded-md outline-none font-mono" style={{border:`1px solid ${C.line}`}}/>
        <button onClick={addBulk} disabled={busy||!bulk.trim()} className="mt-2 px-3 py-2 rounded-md text-sm font-semibold" style={{background:C.chip,color:C.teal}}>{busy?"Adding…":"Add all"}</button></details>
    </Card>
    <Card pad={false}>
      {!users ? <div className="p-5 text-sm flex items-center gap-2" style={{color:C.muted}}><Loader2 size={15} className="animate-spin"/>Loading…</div> :
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr style={{background:C.chip,color:C.muted}} className="text-left text-[11px] uppercase tracking-wide"><th className="px-4 py-2.5">Name</th><th className="px-4 py-2.5">Email</th><th className="px-4 py-2.5">Role</th><th className="px-4 py-2.5">Active</th><th/></tr></thead>
        <tbody>{users.map(u=><tr key={u.email} style={{borderTop:`1px solid ${C.line}`,opacity:u.active===false?.55:1}}>
          <td className="px-4 py-2"><input defaultValue={u.name||""} onBlur={e=>e.target.value!==(u.name||"")&&save({...u,name:e.target.value})} className="px-2 py-1 rounded outline-none w-full min-w-[140px]" style={{border:`1px solid ${C.line}`}}/></td>
          <td className="px-4 py-2 whitespace-nowrap" style={{color:C.muted}}>{u.email}</td>
          <td className="px-4 py-2"><Select value={u.role} onChange={v=>save({...u,role:v})} options={["staff","editor","admin"]} w={100}/></td>
          <td className="px-4 py-2"><input type="checkbox" checked={u.active!==false} onChange={e=>save({...u,active:e.target.checked})} style={{accentColor:C.deep}}/></td>
          <td className="px-4 py-2 text-right"><button onClick={()=>del(u)} style={{color:C.muted}} title="Remove"><Trash2 size={14}/></button></td>
        </tr>)}</tbody></table></div>}
    </Card>
  </div>;
}

/* ============================== SIGN-IN ================================== */
function SignInScreen(){
  const [step,setStep]=useState("email"); // email | code | password
  const [email,setEmail]=useState(()=>{ try{ return localStorage.getItem("hub_email")||""; }catch(e){ return ""; } });
  const [code,setCode]=useState(""); const [pw,setPw]=useState("");
  const [busy,setBusy]=useState(false); const [err,setErr]=useState("");
  const send=async()=>{ if(!/.+@.+\..+/.test(email)){ setErr("Enter the email you use for convention."); return; }
    setBusy(true); setErr(""); try{ localStorage.setItem("hub_email",email.trim()); }catch(e){}
    const { error } = await sendCode(email); setBusy(false);
    if(error){ setErr(error.status===429?"Too many tries — wait a minute and try again.":"Couldn't send the code. Check the email and try again."); return; }
    setStep("code"); };
  const verify=async()=>{ if(code.trim().length<6) return; setBusy(true); setErr("");
    const { error } = await verifyCode(email, code); setBusy(false);
    if(error) setErr("That code didn't work. Codes expire after an hour — send a new one if needed."); };
  const pwLogin=async()=>{ if(!pw) return; setBusy(true); setErr(""); const { error } = await signInWithPassword(pw, email||undefined); setBusy(false); if(error) setErr("That password didn't work."); };
  const input="w-full px-3 py-3 rounded-lg outline-none text-base";
  return <div style={{background:C.paper,minHeight:"100vh",fontFamily:BODY,color:C.ink}} className="flex items-center justify-center px-4 py-10">
    <div className="w-full" style={{maxWidth:400}}>
      <img src="/brand/convention-florida-2027.png" alt="Delta Sigma Phi Convention — Florida 2027" className="mx-auto mb-6" style={{height:170,width:"auto"}}/>
      <div style={{background:C.card,border:`1px solid ${C.line}`,borderRadius:18}} className="p-6 sm:p-7 shadow-sm">
        <div style={{color:C.goldInk,letterSpacing:".16em",fontFamily:HEAD}} className="text-[10px] font-bold">CONVENTION HUB · STAFF</div>
        {step==="email" && <>
          <h1 style={{fontFamily:HEAD,fontWeight:800,color:C.teal}} className="text-2xl mt-1 mb-1">Sign in</h1>
          <p className="text-sm mb-5" style={{color:C.muted}}>We'll email you a 6-digit code. No password to remember — you'll stay signed in on this phone all week.</p>
          <input type="email" inputMode="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="you@deltasig.org" autoFocus className={input} style={{border:`1px solid ${C.line}`}}/>
          <button onClick={send} disabled={busy} className="w-full mt-3 py-3 rounded-lg text-white font-semibold flex items-center justify-center gap-2" style={{background:C.deep,fontFamily:HEAD}}>{busy?<Loader2 size={16} className="animate-spin"/>:<Mail size={16}/>}Email me a code</button>
        </>}
        {step==="code" && <>
          <h1 style={{fontFamily:HEAD,fontWeight:800,color:C.teal}} className="text-2xl mt-1 mb-1">Check your email</h1>
          <p className="text-sm mb-5" style={{color:C.muted}}>Enter the 6-digit code sent to <b style={{color:C.ink}}>{email}</b>. You can also just tap the link in that email.</p>
          <input inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))} onKeyDown={e=>e.key==="Enter"&&verify()} placeholder="123456" autoFocus className={input+" tracking-[.4em] text-center font-semibold"} style={{border:`1px solid ${C.line}`,fontFamily:HEAD}}/>
          <button onClick={verify} disabled={busy} className="w-full mt-3 py-3 rounded-lg text-white font-semibold flex items-center justify-center gap-2" style={{background:C.deep,fontFamily:HEAD}}>{busy&&<Loader2 size={16} className="animate-spin"/>}Sign in</button>
          <div className="flex justify-between mt-4 text-xs"><button onClick={()=>{setStep("email");setCode("");setErr("");}} className="underline" style={{color:C.muted}}>Use a different email</button><button onClick={send} className="underline" style={{color:C.muted}}>Send a new code</button></div>
        </>}
        {step==="password" && <>
          <h1 style={{fontFamily:HEAD,fontWeight:800,color:C.teal}} className="text-2xl mt-1 mb-1">Admin password</h1>
          <p className="text-sm mb-5" style={{color:C.muted}}>For the shared admin login only. Staff should use the email code.</p>
          <input type="password" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==="Enter"&&pwLogin()} placeholder="Password" autoFocus className={input} style={{border:`1px solid ${C.line}`}}/>
          <button onClick={pwLogin} disabled={busy} className="w-full mt-3 py-3 rounded-lg text-white font-semibold flex items-center justify-center gap-2" style={{background:C.deep,fontFamily:HEAD}}>{busy&&<Loader2 size={16} className="animate-spin"/>}Sign in</button>
          <button onClick={()=>{setStep("email");setErr("");}} className="mt-4 text-xs underline" style={{color:C.muted}}>Back to email sign-in</button>
        </>}
        {err && <div className="text-sm mt-3" style={{color:C.neg}}>{err}</div>}
      </div>
      <p className="text-center text-xs mt-5" style={{color:C.muted}}>Not on the list? Ask Andrew Thomas to add you.{step!=="password" && <> · <button onClick={()=>{setStep("password");setErr("");}} className="underline">Admin password</button></>}</p>
    </div>
  </div>;
}
function NotOnList({email,error}){
  return <div style={{background:C.paper,minHeight:"100vh",fontFamily:BODY,color:C.ink}} className="flex items-center justify-center px-4">
    <div className="text-center" style={{maxWidth:380}}>
      <img src="/brand/convention-florida-2027.png" alt="" className="mx-auto mb-6" style={{height:130,width:"auto"}}/>
      <h1 style={{fontFamily:HEAD,fontWeight:800,color:C.teal}} className="text-xl mb-2">{error?"Couldn't check your access":"You're signed in, but not on the staff list yet"}</h1>
      <p className="text-sm mb-5" style={{color:C.muted}}>{error?"Check your connection and reload the page.":<>Ask Andrew Thomas to add <b style={{color:C.ink}}>{email}</b> in the Hub's Access tab, then reload this page.</>}</p>
      <div className="flex justify-center gap-3"><button onClick={()=>window.location.reload()} className="px-4 py-2 rounded-lg text-sm font-semibold text-white" style={{background:C.deep}}>Reload</button><button onClick={()=>signOut()} className="px-4 py-2 rounded-lg text-sm font-semibold" style={{background:C.chip,color:C.teal}}>Sign out</button></div>
    </div></div>;
}
function Root(){
  const [session,setSession]=useState(undefined);
  const [me,setMe]=useState(undefined); const [meErr,setMeErr]=useState(false);
  useEffect(()=>{ injectFonts(); let mounted=true;
    getSession().then(s=>{ if(mounted)setSession(s||null); });
    const { data:sub } = supabase.auth.onAuthStateChange((_e,s)=>setSession(s||null));
    return ()=>{ mounted=false; sub.subscription.unsubscribe(); };
  },[]);
  const email = session?.user?.email || "";
  useEffect(()=>{ if(!session){ setMe(undefined); return; } let on=true; setMe(undefined); setMeErr(false);
    getMe(email).then(({me,error})=>{ if(!on) return;
      if(error){ const cached=meCacheLoad(email); if(cached){ setMe(cached); return; } setMeErr(true); setMe(null); }
      else { if(me) meCacheSave(me); setMe(me||null); } });
    return ()=>{ on=false; }; },[email]);
  if(session===undefined) return <Splash/>;
  if(!session) return <SignInScreen/>;
  if(me===undefined) return <Splash text="Checking your access…"/>;
  if(!me) return <NotOnList email={email} error={meErr}/>;
  return <Hub session={session} me={me} key={email}/>;
}
export default Root;
