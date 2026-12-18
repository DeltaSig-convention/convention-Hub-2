/* =====================================================================
   QuickBooks categories (GL lines) — Dec 18, 2026
   ---------------------------------------------------------------------
   The 31 expense categories in QuickBooks, with the account number each
   rolls up to in the FY27 chart ("FY 27 Fraternity Budget Template.xlsx").
   The three "Event:" categories are sub-lines of 6806 Event Expense.
   Codes are stable keys; rename a category here and every line follows.
   Class comes from who pays (entity): Fraternity 90, Foundation 20, Housing 75.
   ===================================================================== */

export const QB_CATEGORIES = [
  { code: "5205", acct: "5205", name: "Airfare" },
  { code: "6523", acct: "6523", name: "Board Meetings Expense" },
  { code: "5208", acct: "5208", name: "Car Rental" },
  { code: "6720", acct: "6720", name: "Chartering Materials" },
  { code: "6330", acct: "6330", name: "Copying/Printing" },
  { code: "6520", acct: "6520", name: "Dues & Subscriptions" },
  { code: "6742", acct: "6742", name: "Entertainment" },
  { code: "6806A", acct: "6806", name: "Event: Activities & Supplies" },
  { code: "6806L", acct: "6806", name: "Event: Location/Lodging/F&B" },
  { code: "6806T", acct: "6806", name: "Event: Travel (Members and Staff)" },
  { code: "6741", acct: "6741", name: "Food & Beverage" },
  { code: "5213", acct: "5213", name: "Gas & Mileage" },
  { code: "5206", acct: "5206", name: "Hotels" },
  { code: "6710", acct: "6710", name: "Initiation Materials" },
  { code: "6310", acct: "6310", name: "Office Supplies" },
  { code: "6808", acct: "6808", name: "Other Supplies/Decor" },
  { code: "5210", acct: "5210", name: "Other Travel" },
  { code: "5211", acct: "5211", name: "Parking & Tolls" },
  { code: "5212", acct: "5212", name: "Per Diem" },
  { code: "6320", acct: "6320", name: "Postage & Shipping" },
  { code: "6550", acct: "6550", name: "Professional Development" },
  { code: "6730", acct: "6730", name: "Recognition Awards & Gifts" },
  { code: "6731", acct: "6731", name: "Recognition-Chapter (Awards & Gifts)" },
  { code: "6521", acct: "6521", name: "Social Media/Advertising/PR" },
  { code: "6515", acct: "6515", name: "Software Subscriptions and Applications" },
  { code: "6744", acct: "6744", name: "Speakers and Interpreters" },
  { code: "5013", acct: "5013", name: "Staff Bonus (Gift Cards)" },
  { code: "6810", acct: "6810", name: "Staff Retreats" },
  { code: "5207", acct: "5207", name: "Taxis/Shared Rides" },
  { code: "5214", acct: "5214", name: "Travel Meals" },
  { code: "6715", acct: "6715", name: "YITBOX Supplies" },
  { code: "NONE", acct: "", name: "None (no spend posts)" },
];
export const QB_BY_CODE = Object.fromEntries(QB_CATEGORIES.map((c) => [c.code, c]));
export const qbLabel = (code) => { const c = QB_BY_CODE[code]; if (!c) return code || ""; return c.acct ? `${c.acct} · ${c.name}` : c.name; };
export const QB_CLASS = { Fraternity: "90 Convention", Foundation: "20 Foundation", Housing: "75 Housing" };
export const qbClass = (entity) => QB_CLASS[entity] || "90 Convention";

/* Line-by-line defaults. Precedent = how the FY26 (Denver) budget coded the same line. */
export const QB_LINE_MAP = {
  // Staff & Volunteer Operations
  e1: ["6806T", "Staff flights. FY26 'Staff Flights' coded Event Travel."],
  e2: ["6806L", "Staff rooms in the hotel block. FY26 precedent."],
  e3: ["6806T", "FY26 'Per Diem for staff' coded Event Travel."],
  e4: ["6730", "Gifts to staff and volunteers. If these are gift cards to employees, use Staff Bonus (Gift Cards) — Courtney."],
  e5: ["6806L", "Volunteer rooms in the hotel block."],
  e6: ["6808", "FY26 'Staff and volunteers Clothing' coded Other Supplies."],
  e7: ["6806L", "FY26 'Tipping for Hotel Staff' coded Location/Lodging/F&B."],
  e8: ["6330", "Printed training materials."],
  e9: ["6806T", "Convention-week Ubers. Site-visit rides can post to Taxis/Shared Rides; set it per entry in the tracker."],
  e10: ["6806T", "Convention-week valet."],
  e11: ["6806T", "Site visits. QuickBooks often codes these receipts to Airfare, Taxis, Car Rental, Parking — set per entry in the tracker; they still roll up to this line."],
  e12: ["5013", "The $6K staff compensation line. Closest QuickBooks category; Courtney to confirm (payroll may post to 5013 Bonus - Staff instead)."],
  e13: ["6806T", "FY26 'Staff Driving' coded Event Travel."],
  e206: ["NONE", "$0 grantability allocation of staff time; no spend posts."],
  // Technology
  e14: ["6515", "Website + Hub. If Casey bills as a contractor, Courtney may use 6420 Contract Services (not in the category list)."],
  e15: ["6515", "Registration / badge platform."],
  e16: ["6806L", "Encore fees and Wi-Fi billed through the hotel. FY26 coded AV to Location/Lodging/F&B."],
  e17: ["6806L", "Pixel Point AV. FY26 'AV costs' coded Location/Lodging/F&B."],
  e101: ["6806L", "Foundation share of Pinnacle AV. FY26 Foundation 'AV and Lighting' same."],
  e205: ["6806L", "Pinnacle AV for education breakouts."],
  // Attendee Experience
  e18: ["6808", "FY26 gift bag items coded Other Supplies."],
  e19: ["6808", "FY26 'Fez orders' coded Other Supplies."],
  e20: ["6330", "FY26 nametags, lanyards, ribbons coded Copying/Printing."],
  e21: ["6808", "FY26 'Chapter flags' coded Other Supplies."],
  e22: ["6808", ""],
  e23: ["6808", "FY26 'S/G gift bags' coded Other Supplies."],
  // Event Production
  e24: ["6742", ""],
  e25: ["6806A", "FY26 precedent."],
  e26: ["6806L", "FY26 'Brotherhood Circles Evening Event' coded Location/Lodging/F&B."],
  e27: ["6808", "FY26 coded banquet centerpieces to Event: Activities & Supplies; decor fits Other Supplies/Decor by name."],
  e28: ["6806A", "FY26 'Singing Pilgrims Accompanist' coded Event Activities."],
  e29: ["6742", "FY26 guest 'Event Day 1/Day 2' coded Entertainment."],
  e30: ["6744", ""],
  e31: ["6806A", "FY26 pillar education sessions coded Event Activities."],
  e33: ["6806A", "FY26 'Auction Company' coded 6806 Event Expense (parent)."],
  e34: ["6742", "Wine honorarium + cigar rolling."],
  e35: ["6742", "FY26 opening-night entertainment coded Entertainment."],
  e36: ["6808", "FY26 coded banquet centerpieces to Event: Activities & Supplies."],
  e37: ["6806A", "FY26 'History Library Tours' coded Event Activities."],
  e38: ["6806A", "Foundation's Michelle's Closet fund. Courtney to confirm."],
  e100: ["6806A", ""],
  e103: ["6806A", ""],
  e107: ["6806A", "Housing pays; NHC reimburses."],
  e200: ["6806A", ""],
  e201: ["6806A", ""],
  e202: ["6744", ""],
  e203: ["6806T", "Undergrad buses. FY26 guest transportation used Other Travel."],
  e204: ["6806L", "Meeting room rental from the hotel."],
  // F&B
  e39: ["6523", "FY26 board meals coded Board Meetings & Engagement (class 10 GA). Counts toward the hotel F&B minimum."],
  e40: ["6806L", "FY26 'Welcome Reception' precedent."],
  e41: ["6806L", "FY26 'Coffee and Snack Stations' precedent."],
  e42: ["6806L", "Hotel catering. FY26 'Spouse Luncheons' used Food & Beverage (6741)."],
  e43: ["6806L", "FY26 '1899 Society Event' precedent."],
  e45: ["6806L", "FY26 'Foundation Reception' precedent."],
  e47: ["6806L", "FY26 'Saturday Awards Banquet' precedent."],
  // Ceremony
  e48: ["6806A", "FY26 precedent."],
  e49: ["6806A", "FY26 precedent."],
  e50: ["6806A", "FY26 'Color Guard Donation' + parking precedent."],
  // Marketing
  e51: ["6521", "FY26 'Photographer and Videographer' precedent."],
  e52: ["6521", ""],
  e207: ["6521", "Postage on the mailing can post to Postage & Shipping per entry."],
  // Governance
  e53: ["6523", "FY26 board items coded 10 GA class."],
  e54: ["6523", "FY26 coded this to 20 Foundation class."],
  e55: ["6523", ""],
  e56: ["6523", ""],
  e57: ["6523", "FY26 'Board and Management Polos' precedent."],
  // Foundation Stewardship
  e58: ["6806L", "FY26 'Delta Lounge' precedent."],
  e59: ["6806L", ""],
  e60: ["6806L", "Mixed: wall printing ($1,000) can post to Copying/Printing per entry."],
  e61: ["6806L", "FY26 'Room Drops' precedent."],
  e62: ["6808", "FY26 'Paddles' + 'Ribbons' precedent."],
  e102: ["6744", ""],
  e104: ["6806T", ""],
  e105: ["6730", ""],
  e106: ["6806A", "Catch-all until itemized from Foundation budget v6."],
  // Shipping & Misc
  e63: ["6320", "FY26 'Shipping' precedent."],
  e64: ["6806L", ""],
  e65: ["6806A", "FY26 'Misc.' coded 6806 Event Expense (parent)."],
  // Undergraduate Delegate Hotel & Meals
  e66: ["6806L", ""],
  e67: ["6806L", "Assumes hotel meal functions. If paid as cash per diem, use Per Diem."],
};

/* Fallback for lines added after Dec 18 (by budget category). */
export const QB_CATEGORY_DEFAULT = {
  "Staff & Volunteer Operations": "6806T",
  "Convention Technology & Digital Infrastructure": "6806L",
  "Attendee Experience & Gift Materials": "6808",
  "Event Production & General Program Needs": "6806A",
  "Food & Beverage (F&B)": "6806L",
  "Ceremony, Awards & Recognition": "6806A",
  "Marketing, Media & Promotions": "6521",
  "Governance & Board Meetings": "6523",
  "Foundation Stewardship & Advancement": "6806L",
  "Shipping, Supplies & Miscellaneous Logistics": "6806A",
  "Undergraduate Delegate Hotel & Meals": "6806L",
};
export const qbDefaultFor = (line) => (QB_LINE_MAP[line.id] && QB_LINE_MAP[line.id][0]) || QB_CATEGORY_DEFAULT[line.category] || "";
export const qbNoteFor = (line) => (QB_LINE_MAP[line.id] && QB_LINE_MAP[line.id][1]) || "";
