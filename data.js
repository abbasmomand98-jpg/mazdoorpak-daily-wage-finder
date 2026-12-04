// MazdoorPak — Daily-Wage Work Finder (UX Concept).
// IMPORTANT: every person, rate, job post, booking number and
// date below is SAMPLE data invented for this UX concept demo,
// EXCEPT the minimum-wage figures and the market rate bands,
// which are stated as verified real facts. The finder is a
// simplified guide — it is NOT a promise of work, a wage quote
// or a legal opinion, and it does not replace a written rate
// from the employer you work for.

// PERSONA: Muhammad Ramzan, 42, Lahore — mason (raj mistri),
// 20 years' experience, supports a family of 6.
// Illustrative proto-persona — a design hypothesis, not an
// interviewed participant.
var PERSONA = { name: "Muhammad Ramzan", age: 42, city: "Lahore",
  trade: "Mason",
  story: "mason (raj mistri), 20 years' experience, supports a family of 6",
  familySize: 6,
  caption: "Illustrative proto-persona — a design hypothesis, not an interviewed participant." };

// MINIMUM WAGE — verified real facts (indicative 2026 facts,
// not quotes). Punjab: Rs 40,000/month, notified 8 Sep 2025,
// effective 1 Jul 2025; per day = Rs 40,000 / 26 working days
// = Rs 1,538 (Rs 1,538.46). Federal/ICT: Rs 40,700/mo
// -> Rs 1,565/day. Sindh: Rs 43,000/mo -> Rs 1,654/day.
// The demo's wage check uses Punjab Rs 1,538/day.
var MIN_WAGE = {
  punjabMonthly: 40000, punjabDaily: 1538,
  punjabNote: "Punjab Rs 40,000/month, notified 8 Sep 2025, effective 1 Jul 2025; Rs 40,000 / 26 working days = Rs 1,538.46 a day",
  federalMonthly: 40700, federalDaily: 1565,
  federalNote: "Federal/ICT Rs 40,700/month",
  sindhMonthly: 43000, sindhDaily: 1654,
  sindhNote: "Sindh Rs 43,000/month",
  workingDays: 26, hoursPerDay: 8 };

// TRADES — daily rates, Lahore (SAMPLE, grounded in PBS
// Oct/Nov 2026 city figures — mason Rs 2,461, helper
// Rs 1,747, painter Rs 2,247, plumber Rs 2,037 — and
// GharTrust Nov 2026 ranges).
var TRADES = [
  { id: "mason", name: "Mason", urdu: "Raj mistri", lahoreRate: 2400 },
  { id: "helper", name: "Helper", urdu: "Mazdoor", lahoreRate: 1500 },
  { id: "plumber", name: "Plumber", urdu: "Nalka mistri", lahoreRate: 2600 },
  { id: "electrician", name: "Electrician", urdu: "Bijli mistri", lahoreRate: 2800 },
  { id: "painter", name: "Painter", urdu: "Rang saaz", lahoreRate: 2200 },
  { id: "loader", name: "Loader", urdu: "Bardasht / loading", lahoreRate: 1600 }
];

// CITY RATES — SAMPLE, 6 trades x 6 cities.
var CITY_RATES = {
  "Mason": { "Lahore": 2400, "Karachi": 2450, "Islamabad": 2400, "Peshawar": 2100, "Rawalpindi": 2300, "Quetta": 2000 },
  "Helper": { "Lahore": 1500, "Karachi": 1500, "Islamabad": 1500, "Peshawar": 1400, "Rawalpindi": 1500, "Quetta": 1400 },
  "Plumber": { "Lahore": 2600, "Karachi": 2700, "Islamabad": 2700, "Peshawar": 2300, "Rawalpindi": 2500, "Quetta": 2200 },
  "Electrician": { "Lahore": 2800, "Karachi": 2900, "Islamabad": 3000, "Peshawar": 2500, "Rawalpindi": 2700, "Quetta": 2400 },
  "Painter": { "Lahore": 2200, "Karachi": 2100, "Islamabad": 2300, "Peshawar": 2000, "Rawalpindi": 2100, "Quetta": 1900 },
  "Loader": { "Lahore": 1600, "Karachi": 1600, "Islamabad": 1600, "Peshawar": 1500, "Rawalpindi": 1600, "Quetta": 1500 }
};
var CITIES = ["Lahore", "Karachi", "Islamabad", "Peshawar", "Rawalpindi", "Quetta"];

// THEKEDAR CUT — canonical calculator example: worker quoted
// Rs 1,500/day, thekedar keeps Rs 300/day -> worker gets
// Rs 1,200/day. 5-day week: quoted Rs 7,500, worker gets
// Rs 6,000, lost Rs 1,500. (300 x 5 = 1,500; 1,200 x 5 =
// 6,000; 7,500 - 6,000 = 1,500.)
var THEKEDAR_EXAMPLE = { quoted: 1500, cut: 300, days: 5,
  workerGetsPerDay: 1200, weekQuoted: 7500, weekWorker: 6000,
  weekLost: 1500 };

// WEEKLY EARNINGS — 5 days x mason Rs 2,400 = Rs 12,000.
var WEEKLY_EXAMPLE = { trade: "Mason", rate: 2400, days: 5, total: 12000 };

// MINIMUM-WAGE CHECK examples: mason Rs 2,400 vs Rs 1,538
// -> Rs 862 above -> ABOVE MINIMUM. Helper Rs 1,500 vs
// Rs 1,538 -> Rs 38 below -> BELOW MINIMUM.
var WAGE_CHECK_EXAMPLES = [
  { trade: "Mason", quoted: 2400, diff: 862, verdict: "above" },
  { trade: "Helper", quoted: 1500, diff: -38, verdict: "below" }
];

// WORK BOARD — 8 sample jobs. Rates are SAMPLE.
var JOBS = [
  { id: 1, trade: "Mason", work: "House construction", place: "Gulberg III, Lahore",
    city: "Lahore", rate: 2400, distance: "2.1 km", verified: true, days: 4 },
  { id: 2, trade: "Plumber", work: "Bathroom fitting", place: "DHA Phase 5, Lahore",
    city: "Lahore", rate: 2600, distance: "3.4 km", verified: true, days: 2 },
  { id: 3, trade: "Helper", work: "Loading", place: "Badami Bagh, Lahore",
    city: "Lahore", rate: 1500, distance: "1.2 km", verified: false, days: 3 },
  { id: 4, trade: "Electrician", work: "Wiring", place: "Model Town, Lahore",
    city: "Lahore", rate: 2800, distance: "4.0 km", verified: true, days: 3 },
  { id: 5, trade: "Painter", work: "House painting", place: "Johar Town, Lahore",
    city: "Lahore", rate: 2200, distance: "5.2 km", verified: false, days: 5 },
  { id: 6, trade: "Loader", work: "Warehouse loading", place: "Shahdara, Lahore",
    city: "Lahore", rate: 1600, distance: "6.8 km", verified: true, days: 1 },
  { id: 7, trade: "Mason", work: "House construction", place: "Clifton, Karachi",
    city: "Karachi", rate: 2450, distance: "—", verified: true, days: 5 },
  { id: 8, trade: "Mason", work: "House construction", place: "University Town, Peshawar",
    city: "Peshawar", rate: 2100, distance: "—", verified: false, days: 3 }
];

// BOOKINGS — the sample booking the tracker can look up.
//   MZD-2026-4812 — Muhammad Ramzan, mason, house
//   construction Gulberg III, Lahore, 4 days 1–4 Dec 2026,
//   agreed Rs 1,800/day (below the Rs 2,400 Lahore mason
//   rate), total Rs 7,200, paid Rs 0, owed Rs 7,200.
//   Balance due 5 Dec 2026 ("kal aana" each evening).
//   Stages: Posted, Accepted, Work started, 4 days worked
//   (done); Payment due (current); Paid in full (pending).
//   Progress 4 of 6 = 67%.
// Any other number -> not found.
var BOOKINGS = [
  { id: "MZD-2026-4812", worker: "Muhammad Ramzan", trade: "Mason",
    work: "House construction", place: "Gulberg III, Lahore",
    date: "2026-12-01", endDate: "2026-12-04",
    dateLabel: "1–4 Dec 2026", days: 4, agreedRate: 1800,
    lahoreRate: 2400, total: 7200, paid: 0, owed: 7200,
    balanceDue: "2026-12-05", balanceDueLabel: "5 Dec 2026",
    note: "Agreed Rs 1,800/day — Rs 600 a day below the Rs 2,400 Lahore mason rate. \"Kal aana\" every evening, no date written down.",
    stages: [
      { name: "Posted", date: "1 Dec 2026", detail: "House construction, Gulberg III, Lahore", state: "done" },
      { name: "Accepted", date: "1 Dec 2026", detail: "Muhammad Ramzan, mason, Rs 1,800/day agreed", state: "done" },
      { name: "Work started", date: "1 Dec 2026", detail: "First day on site", state: "done" },
      { name: "4 days worked", date: "1–4 Dec 2026", detail: "4 days x Rs 1,800 = Rs 7,200", state: "done" },
      { name: "Payment due", date: "5 Dec 2026", detail: "Rs 7,200 due 5 Dec 2026 — \"kal aana\" each evening", state: "current" },
      { name: "Paid in full", date: "—", detail: "Rs 0 paid so far", state: "pending" }
    ] }
];

// BEFORE-YOU-START CHECKLIST — the 6 checks before the first
// brick is laid, saved in localStorage.
var CHECKLIST = [
  { id: "rate-written", text: "Rate agreed in writing", note: "the day rate written down before the first brick (Rs 2,400 for a mason in Lahore)" },
  { id: "thekedar-cut", text: "Thekedar cut named", note: "if a thekedar is involved, his cut is written down, not hidden" },
  { id: "pay-day", text: "Pay day written down", note: "the day you are paid, written down — not \"kal aana\"" },
  { id: "employer-details", text: "Employer name and number saved", note: "a name, a phone number, a site address" },
  { id: "receipt", text: "Receipt for every payment", note: "cash or transfer, a receipt every time" },
  { id: "min-wage", text: "Know the minimum wage", note: "Rs 1,538 a day in Punjab; never accept less" }
];

// SPOTTER QUIZ — eight statements. The user calls each one
// true or false. Seven are traps that are false; one is a real
// fact that is true.
var QUIZ = [
  { id: "registration-fee", text: "A thekedar who asks you to pay a registration fee is giving you a real job.",
    answer: "false", why: "FALSE — real work never charges the worker to start." },
  { id: "spoken-rate", text: "A spoken rate is enough — the rate will not change at dusk.",
    answer: "false", why: "FALSE — a spoken rate drops; get it in writing." },
  { id: "no-name", text: "If the employer gives no name or number, you can still find him later.",
    answer: "false", why: "FALSE — with no name, number or site address there is no one to ask." },
  { id: "kal-aana", text: "\"Kal aana\" every evening means you will be paid tomorrow.",
    answer: "false", why: "FALSE — without a written pay day, tomorrow never comes." },
  { id: "cut-right", text: "If the thekedar keeps Rs 300 of your Rs 1,500, that is his right.",
    answer: "false", why: "FALSE — the cut must be named in writing; Rs 300 a day is Rs 1,500 in a 5-day week." },
  { id: "visa-first", text: "Paying for a visa or a bus ticket first is how city jobs work.",
    answer: "false", why: "FALSE — a job that needs your money first does not exist." },
  { id: "cnic-kept", text: "An employer can keep your CNIC as security until the work is done.",
    answer: "false", why: "FALSE — your CNIC stays with you, always." },
  { id: "min-wage-fact", text: "The Punjab minimum wage is Rs 40,000 a month — Rs 1,538 a day for 26 working days.",
    answer: "true", why: "TRUE — notified 8 Sep 2025, effective 1 Jul 2025." }
];

// RED FLAGS — the eight traps every worker should know.
var RED_FLAGS = [
  { title: "Advance fee before any work", detail: "a thekedar asks for money to \"register\" you; real work never charges the worker to start" },
  { title: "No written rate", detail: "the rate is only spoken; at dusk it drops from Rs 1,800 to Rs 1,200" },
  { title: "No name, no number", detail: "the employer gives no name, no phone number, no site address" },
  { title: "Work now, pay kal", detail: "\"kal aana\" every evening, no date written down" },
  { title: "Thekedar keeps the cut, hides it", detail: "quoted Rs 1,500, you get Rs 1,200, nobody says where Rs 300 went" },
  { title: "Advance for a job abroad / in another city", detail: "pay first for a visa or a bus ticket to a job that does not exist" },
  { title: "Your CNIC kept as 'security'", detail: "an employer holds your CNIC and will not return it" },
  { title: "Cash only, no receipt", detail: "paid in cash with no receipt, no record, no proof" }
];

// RIGHTS — the strip every worker should know.
var RIGHTS = [
  "Punjab minimum wage Rs 40,000 a month = Rs 1,538 a day",
  "8-hour day",
  "Get the rate in writing",
  "A receipt for every payment",
  "Your CNIC stays with you"
];

var TODAY = "2026-12-04";
var TODAY_LABEL = "4 Dec 2026";

if (typeof module !== "undefined") {
  module.exports = { PERSONA: PERSONA, MIN_WAGE: MIN_WAGE,
    TRADES: TRADES, CITY_RATES: CITY_RATES, CITIES: CITIES,
    THEKEDAR_EXAMPLE: THEKEDAR_EXAMPLE,
    WEEKLY_EXAMPLE: WEEKLY_EXAMPLE,
    WAGE_CHECK_EXAMPLES: WAGE_CHECK_EXAMPLES, JOBS: JOBS,
    BOOKINGS: BOOKINGS, CHECKLIST: CHECKLIST, QUIZ: QUIZ,
    RED_FLAGS: RED_FLAGS, RIGHTS: RIGHTS,
    TODAY: TODAY, TODAY_LABEL: TODAY_LABEL };
}
