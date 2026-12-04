// MazdoorPak tests — run with: node test.js
// Every canonical figure used in the demo is asserted here.
var assert = require("assert");
var fs = require("fs");
var data = require("./data.js");
var L = require("./logic.js");

var n = 0;

function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }
function near(a, b, tol, msg) {
  assert.ok(Math.abs(a - b) <= tol, msg + " (got " + a + ", want " + b + " ±" + tol + ")");
  n++;
}

// 1. Data shape: persona, minimum wage, 6 trades, 6 cities,
//    8 jobs, 1 sample booking, 6 checklist steps,
//    8 quiz statements, 8 red flags.
eq(data.PERSONA.name, "Muhammad Ramzan", "the persona is Muhammad Ramzan");
eq(data.PERSONA.age, 42, "Ramzan is 42");
eq(data.PERSONA.city, "Lahore", "Ramzan is from Lahore");
eq(data.PERSONA.trade, "Mason", "Ramzan is a mason");
eq(data.PERSONA.familySize, 6, "Ramzan supports a family of 6");
eq(data.PERSONA.caption, "Illustrative proto-persona — a design hypothesis, not an interviewed participant.", "the honesty caption is exact");
eq(data.MIN_WAGE.punjabMonthly, 40000, "the Punjab monthly minimum is Rs 40,000");
eq(data.MIN_WAGE.punjabDaily, 1538, "the Punjab daily minimum is Rs 1,538");
eq(data.MIN_WAGE.federalMonthly, 40700, "the federal monthly minimum is Rs 40,700");
eq(data.MIN_WAGE.federalDaily, 1565, "the federal daily minimum is Rs 1,565");
eq(data.MIN_WAGE.sindhMonthly, 43000, "the Sindh monthly minimum is Rs 43,000");
eq(data.MIN_WAGE.sindhDaily, 1654, "the Sindh daily minimum is Rs 1,654");
eq(data.MIN_WAGE.workingDays, 26, "the minimum wage is for 26 working days");
ok(data.MIN_WAGE.punjabNote.indexOf("8 Sep 2025") !== -1, "the Punjab note names the 8 Sep 2025 notification");
ok(data.MIN_WAGE.punjabNote.indexOf("1 Jul 2025") !== -1, "the Punjab note names the 1 Jul 2025 start");
eq(data.TRADES.length, 6, "there are 6 trades");
eq(data.TRADES[0].name, "Mason", "trade 1 is Mason");
eq(data.TRADES[0].lahoreRate, 2400, "a mason in Lahore is Rs 2,400/day");
eq(data.TRADES[1].lahoreRate, 1500, "a helper in Lahore is Rs 1,500/day");
eq(data.TRADES[2].lahoreRate, 2600, "a plumber in Lahore is Rs 2,600/day");
eq(data.TRADES[3].lahoreRate, 2800, "an electrician in Lahore is Rs 2,800/day");
eq(data.TRADES[4].lahoreRate, 2200, "a painter in Lahore is Rs 2,200/day");
eq(data.TRADES[5].lahoreRate, 1600, "a loader in Lahore is Rs 1,600/day");
eq(data.CITIES.length, 6, "there are 6 cities");
eq(data.CITIES[0], "Lahore", "city 1 is Lahore");
eq(data.CITIES[1], "Karachi", "city 2 is Karachi");
eq(data.CITIES[2], "Islamabad", "city 3 is Islamabad");
eq(data.CITIES[3], "Peshawar", "city 4 is Peshawar");
eq(data.CITIES[4], "Rawalpindi", "city 5 is Rawalpindi");
eq(data.CITIES[5], "Quetta", "city 6 is Quetta");
eq(data.JOBS.length, 8, "there are 8 jobs on the board");
eq(data.BOOKINGS.length, 1, "there is 1 sample booking");
eq(data.CHECKLIST.length, 6, "there are 6 before-you-start checks");
eq(data.QUIZ.length, 8, "there are 8 quiz statements");
eq(data.RED_FLAGS.length, 8, "there are 8 red flags");
eq(data.RIGHTS.length, 5, "there are 5 rights");
eq(data.TODAY, "2026-12-04", "today is pinned to 2026-12-04");
eq(data.TODAY_LABEL, "4 Dec 2026", "today's label is 4 Dec 2026");

// 2. The city rate table — 6 trades x 6 cities, every cell.
eq(data.CITY_RATES["Mason"]["Lahore"], 2400, "mason Lahore Rs 2,400");
eq(data.CITY_RATES["Mason"]["Karachi"], 2450, "mason Karachi Rs 2,450");
eq(data.CITY_RATES["Mason"]["Islamabad"], 2400, "mason Islamabad Rs 2,400");
eq(data.CITY_RATES["Mason"]["Peshawar"], 2100, "mason Peshawar Rs 2,100");
eq(data.CITY_RATES["Mason"]["Rawalpindi"], 2300, "mason Rawalpindi Rs 2,300");
eq(data.CITY_RATES["Mason"]["Quetta"], 2000, "mason Quetta Rs 2,000");
eq(data.CITY_RATES["Helper"]["Lahore"], 1500, "helper Lahore Rs 1,500");
eq(data.CITY_RATES["Helper"]["Karachi"], 1500, "helper Karachi Rs 1,500");
eq(data.CITY_RATES["Helper"]["Islamabad"], 1500, "helper Islamabad Rs 1,500");
eq(data.CITY_RATES["Helper"]["Peshawar"], 1400, "helper Peshawar Rs 1,400");
eq(data.CITY_RATES["Helper"]["Rawalpindi"], 1500, "helper Rawalpindi Rs 1,500");
eq(data.CITY_RATES["Helper"]["Quetta"], 1400, "helper Quetta Rs 1,400");
eq(data.CITY_RATES["Plumber"]["Lahore"], 2600, "plumber Lahore Rs 2,600");
eq(data.CITY_RATES["Plumber"]["Karachi"], 2700, "plumber Karachi Rs 2,700");
eq(data.CITY_RATES["Plumber"]["Islamabad"], 2700, "plumber Islamabad Rs 2,700");
eq(data.CITY_RATES["Plumber"]["Peshawar"], 2300, "plumber Peshawar Rs 2,300");
eq(data.CITY_RATES["Plumber"]["Rawalpindi"], 2500, "plumber Rawalpindi Rs 2,500");
eq(data.CITY_RATES["Plumber"]["Quetta"], 2200, "plumber Quetta Rs 2,200");
eq(data.CITY_RATES["Electrician"]["Lahore"], 2800, "electrician Lahore Rs 2,800");
eq(data.CITY_RATES["Electrician"]["Karachi"], 2900, "electrician Karachi Rs 2,900");
eq(data.CITY_RATES["Electrician"]["Islamabad"], 3000, "electrician Islamabad Rs 3,000");
eq(data.CITY_RATES["Electrician"]["Peshawar"], 2500, "electrician Peshawar Rs 2,500");
eq(data.CITY_RATES["Electrician"]["Rawalpindi"], 2700, "electrician Rawalpindi Rs 2,700");
eq(data.CITY_RATES["Electrician"]["Quetta"], 2400, "electrician Quetta Rs 2,400");
eq(data.CITY_RATES["Painter"]["Lahore"], 2200, "painter Lahore Rs 2,200");
eq(data.CITY_RATES["Painter"]["Karachi"], 2100, "painter Karachi Rs 2,100");
eq(data.CITY_RATES["Painter"]["Islamabad"], 2300, "painter Islamabad Rs 2,300");
eq(data.CITY_RATES["Painter"]["Peshawar"], 2000, "painter Peshawar Rs 2,000");
eq(data.CITY_RATES["Painter"]["Rawalpindi"], 2100, "painter Rawalpindi Rs 2,100");
eq(data.CITY_RATES["Painter"]["Quetta"], 1900, "painter Quetta Rs 1,900");
eq(data.CITY_RATES["Loader"]["Lahore"], 1600, "loader Lahore Rs 1,600");
eq(data.CITY_RATES["Loader"]["Karachi"], 1600, "loader Karachi Rs 1,600");
eq(data.CITY_RATES["Loader"]["Islamabad"], 1600, "loader Islamabad Rs 1,600");
eq(data.CITY_RATES["Loader"]["Peshawar"], 1500, "loader Peshawar Rs 1,500");
eq(data.CITY_RATES["Loader"]["Rawalpindi"], 1600, "loader Rawalpindi Rs 1,600");
eq(data.CITY_RATES["Loader"]["Quetta"], 1500, "loader Quetta Rs 1,500");

// 3. Minimum-wage maths — Rs 40,000 / 26 = Rs 1,538.46.
eq(L.minDailyFromMonthly(40000, 26), 1538, "Rs 40,000 / 26 days is Rs 1,538 a day");
near(40000 / 26, 1538.46, 0.01, "the exact Punjab daily figure is Rs 1,538.46");
eq(L.minDailyFromMonthly(40700, 26), 1565, "Rs 40,700 / 26 days is Rs 1,565 a day");
near(40700 / 26, 1565.38, 0.01, "the exact federal daily figure is Rs 1,565.38");
eq(L.minDailyFromMonthly(43000, 26), 1654, "Rs 43,000 / 26 days is Rs 1,654 a day");
near(43000 / 26, 1653.85, 0.01, "the exact Sindh daily figure is Rs 1,653.85");
eq(L.minDailyFromMonthly(43000, 26), data.MIN_WAGE.sindhDaily, "the Sindh daily helper matches the stored Rs 1,654");
eq(L.minDailyFromMonthly(40000, 26), data.MIN_WAGE.punjabDaily, "the Punjab daily helper matches the stored Rs 1,538");
eq(L.minDailyFromMonthly(40700, 26), data.MIN_WAGE.federalDaily, "the federal daily helper matches the stored Rs 1,565");
eq(L.minDailyFromMonthly(0, 26), null, "Rs 0 a month gives no daily rate");
eq(L.minDailyFromMonthly(40000, 0), null, "0 working days gives no daily rate");

// 4. The wage check — mason above, helper below.
var mason = L.checkWage(2400, 1538);
eq(mason.diff, 862, "mason Rs 2,400 is Rs 862 above the minimum");
eq(mason.verdict, "above", "the mason is above the minimum");
eq(mason.label, "ABOVE MINIMUM", "the mason label is ABOVE MINIMUM");
var helper = L.checkWage(1500, 1538);
eq(helper.diff, -38, "helper Rs 1,500 is Rs 38 below the minimum");
eq(helper.verdict, "below", "the helper is below the minimum");
eq(helper.label, "BELOW MINIMUM", "the helper label is BELOW MINIMUM");
eq(L.checkWage(1538, 1538).verdict, "above", "exactly at the minimum counts as above");
eq(L.checkWage(1538, 1538).diff, 0, "exactly at the minimum is Rs 0 above");
eq(L.checkWage(2400, 1538).text, "Rs 862 above minimum", "the mason check text names Rs 862");
eq(L.checkWage(1500, 1538).text, "Rs 38 below minimum", "the helper check text names Rs 38");
eq(L.checkWage(-100, 1538), null, "a negative rate gives no verdict");
eq(L.checkWage(2400, 0), null, "a zero minimum gives no verdict");
eq(L.checkWage(2800, 1538).diff, 1262, "electrician Rs 2,800 is Rs 1,262 above");
eq(L.checkWage(2100, 1538).diff, 562, "Peshawar mason Rs 2,100 is Rs 562 above");

// 5. The thekedar cut — Rs 1,500 quoted, Rs 300 kept, 5 days.
var cut = L.thekedarCut(1500, 300, 5);
eq(cut.workerPerDay, 1200, "the worker gets Rs 1,200 a day");
eq(cut.weekQuoted, 7500, "the 5-day week is quoted at Rs 7,500");
eq(cut.weekWorker, 6000, "the worker gets Rs 6,000 in the week");
eq(cut.weekLost, 1500, "the worker loses Rs 1,500 in the week");
eq(300 * 5, 1500, "Rs 300 x 5 days is Rs 1,500");
eq(1200 * 5, 6000, "Rs 1,200 x 5 days is Rs 6,000");
eq(7500 - 6000, 1500, "Rs 7,500 - Rs 6,000 is Rs 1,500");
eq(data.THEKEDAR_EXAMPLE.quoted, 1500, "the example quotes Rs 1,500");
eq(data.THEKEDAR_EXAMPLE.cut, 300, "the example cut is Rs 300");
eq(data.THEKEDAR_EXAMPLE.weekLost, 1500, "the example week lost is Rs 1,500");
var cut2 = L.thekedarCut(2400, 300, 5);
eq(cut2.workerPerDay, 2100, "mason Rs 2,400 minus Rs 300 is Rs 2,100 a day");
eq(cut2.weekLost, 1500, "Rs 300 a day is Rs 1,500 in a 5-day week");
var cutZero = L.thekedarCut(2400, 0, 5);
eq(cutZero.workerPerDay, 2400, "no cut means the worker keeps Rs 2,400 a day");
eq(cutZero.weekLost, 0, "no cut means nothing is lost");
eq(L.thekedarCut(1500, 1600, 5), null, "a cut above the quoted rate gives no result");
eq(L.thekedarCut(0, 0, 5), null, "a zero quoted rate gives no result");
eq(L.thekedarCut(1500, 300, 0), null, "0 days gives no result");
eq(L.thekedarCut(1500, -50, 5), null, "a negative cut gives no result");

// 6. Weekly earnings — 5 days x mason Rs 2,400 = Rs 12,000.
var wk = L.weeklyEarnings(2400, 5);
eq(wk.total, 12000, "5 days x Rs 2,400 is Rs 12,000");
eq(wk.text, "Rs 12,000 for 5 days at Rs 2,400 a day", "the weekly text is exact");
eq(data.WEEKLY_EXAMPLE.total, 12000, "the weekly example is Rs 12,000");
eq(L.weeklyEarnings(1500, 5).total, 7500, "5 days x Rs 1,500 is Rs 7,500");
eq(L.weeklyEarnings(2800, 3).total, 8400, "3 days x Rs 2,800 is Rs 8,400");
eq(L.weeklyEarnings(2400, 6).total, 14400, "6 days x Rs 2,400 is Rs 14,400");
eq(L.weeklyEarnings(0, 5), null, "a zero rate gives no weekly total");
eq(L.weeklyEarnings(2400, 0), null, "0 days gives no weekly total");

// 7. rateFor — city lookup, and the full table.
eq(L.rateFor("Mason", "Lahore", data.CITY_RATES), 2400, "rateFor Mason Lahore is Rs 2,400");
eq(L.rateFor("Electrician", "Islamabad", data.CITY_RATES), 3000, "rateFor Electrician Islamabad is Rs 3,000");
eq(L.rateFor("Helper", "Peshawar", data.CITY_RATES), 1400, "rateFor Helper Peshawar is Rs 1,400");
eq(L.rateFor("Painter", "Quetta", data.CITY_RATES), 1900, "rateFor Painter Quetta is Rs 1,900");
eq(L.rateFor("Mason", "Multan", data.CITY_RATES), null, "an unknown city gives no rate");
eq(L.rateFor("Carpenter", "Lahore", data.CITY_RATES), null, "an unknown trade gives no rate");
eq(L.rateFor(null, "Lahore", data.CITY_RATES), null, "no trade gives no rate");
eq(L.rateFor("Mason", "Lahore"), null, "no rate table gives no rate");
var rows = L.cityRatesTable(data.CITIES, ["Mason", "Helper"], data.CITY_RATES);
eq(rows.length, 2, "the table has 2 rows for 2 trades");
eq(rows[0].rates["Karachi"], 2450, "the table row for Mason Karachi is Rs 2,450");
eq(rows[1].rates["Quetta"], 1400, "the table row for Helper Quetta is Rs 1,400");

// 8. The work board — all 8 jobs, word for word.
eq(data.JOBS[0].trade, "Mason", "job 1 is a mason");
eq(data.JOBS[0].work, "House construction", "job 1 is house construction");
eq(data.JOBS[0].place, "Gulberg III, Lahore", "job 1 is Gulberg III, Lahore");
eq(data.JOBS[0].rate, 2400, "job 1 is Rs 2,400/day");
eq(data.JOBS[0].distance, "2.1 km", "job 1 is 2.1 km away");
eq(data.JOBS[0].verified, true, "job 1 is verified");
eq(data.JOBS[0].days, 4, "job 1 is 4 days");
eq(data.JOBS[1].trade, "Plumber", "job 2 is a plumber");
eq(data.JOBS[1].place, "DHA Phase 5, Lahore", "job 2 is DHA Phase 5, Lahore");
eq(data.JOBS[1].rate, 2600, "job 2 is Rs 2,600/day");
eq(data.JOBS[1].verified, true, "job 2 is verified");
eq(data.JOBS[2].trade, "Helper", "job 3 is a helper");
eq(data.JOBS[2].place, "Badami Bagh, Lahore", "job 3 is Badami Bagh, Lahore");
eq(data.JOBS[2].rate, 1500, "job 3 is Rs 1,500/day");
eq(data.JOBS[2].verified, false, "job 3 is not verified");
eq(data.JOBS[3].trade, "Electrician", "job 4 is an electrician");
eq(data.JOBS[3].place, "Model Town, Lahore", "job 4 is Model Town, Lahore");
eq(data.JOBS[3].rate, 2800, "job 4 is Rs 2,800/day");
eq(data.JOBS[3].verified, true, "job 4 is verified");
eq(data.JOBS[4].trade, "Painter", "job 5 is a painter");
eq(data.JOBS[4].place, "Johar Town, Lahore", "job 5 is Johar Town, Lahore");
eq(data.JOBS[4].rate, 2200, "job 5 is Rs 2,200/day");
eq(data.JOBS[4].verified, false, "job 5 is not verified");
eq(data.JOBS[5].trade, "Loader", "job 6 is a loader");
eq(data.JOBS[5].place, "Shahdara, Lahore", "job 6 is Shahdara, Lahore");
eq(data.JOBS[5].rate, 1600, "job 6 is Rs 1,600/day");
eq(data.JOBS[5].verified, true, "job 6 is verified");
eq(data.JOBS[6].trade, "Mason", "job 7 is a mason");
eq(data.JOBS[6].place, "Clifton, Karachi", "job 7 is Clifton, Karachi");
eq(data.JOBS[6].rate, 2450, "job 7 is Rs 2,450/day");
eq(data.JOBS[6].verified, true, "job 7 is verified");
eq(data.JOBS[7].trade, "Mason", "job 8 is a mason");
eq(data.JOBS[7].place, "University Town, Peshawar", "job 8 is University Town, Peshawar");
eq(data.JOBS[7].rate, 2100, "job 8 is Rs 2,100/day");
eq(data.JOBS[7].verified, false, "job 8 is not verified");

// 9. Filters — trade, city, verified, search.
eq(L.filterJobs(data.JOBS, {}).length, 8, "no filter shows all 8 jobs");
eq(L.filterJobs(data.JOBS, { trade: "Mason" }).length, 3, "the mason filter shows 3 jobs");
eq(L.filterJobs(data.JOBS, { trade: "Helper" }).length, 1, "the helper filter shows 1 job");
eq(L.filterJobs(data.JOBS, { city: "Lahore" }).length, 6, "the Lahore filter shows 6 jobs");
eq(L.filterJobs(data.JOBS, { city: "Karachi" }).length, 1, "the Karachi filter shows 1 job");
eq(L.filterJobs(data.JOBS, { verifiedOnly: true }).length, 5, "verified-only shows 5 jobs");
eq(L.filterJobs(data.JOBS, { trade: "Mason", verifiedOnly: true }).length, 2, "verified masons are 2 jobs");
eq(L.filterJobs(data.JOBS, { query: "gulberg" }).length, 1, "searching Gulberg finds 1 job");
eq(L.filterJobs(data.JOBS, { query: "MASON" }).length, 3, "search is case-insensitive");
eq(L.filterJobs(data.JOBS, { query: "wiring" }).length, 1, "searching wiring finds the electrician");
eq(L.filterJobs(data.JOBS, { query: "lahore" }).length, 6, "searching Lahore finds 6 jobs");
eq(L.filterJobs(data.JOBS, { query: "painter", city: "Lahore" }).length, 1, "painter in Lahore is 1 job");
eq(L.filterJobs(data.JOBS, { query: "zzz" }).length, 0, "a nonsense search finds nothing");
eq(L.filterJobs(data.JOBS, { trade: "all", city: "all" }).length, 8, "'all' means no filter");

// 10. Below-minimum detection.
ok(L.jobBelowMinimum(data.JOBS[2], 1538), "the helper job at Rs 1,500 is below the minimum");
ok(!L.jobBelowMinimum(data.JOBS[0], 1538), "the mason job at Rs 2,400 is not below the minimum");
ok(!L.jobBelowMinimum(data.JOBS[5], 1538), "the loader job at Rs 1,600 is not below the minimum");
ok(!L.jobBelowMinimum(null, 1538), "no job is not below the minimum");
var below = data.JOBS.filter(function (j) { return L.jobBelowMinimum(j, 1538); });
eq(below.length, 1, "exactly 1 of the 8 jobs is below the minimum");

// 11. Pakistani rupee grouping — never the Western grouping.
eq(L.formatRs(12000), "Rs 12,000", "Rs 12,000 formats with commas");
eq(L.formatRs(7200), "Rs 7,200", "Rs 7,200 formats with commas");
eq(L.formatRs(1538), "Rs 1,538", "Rs 1,538 formats with commas");
eq(L.formatRs(7500), "Rs 7,500", "Rs 7,500 formats with commas");
eq(L.formatRs(6000), "Rs 6,000", "Rs 6,000 formats with commas");
eq(L.formatRs(1500), "Rs 1,500", "Rs 1,500 formats with commas");
eq(L.formatRs(40000), "Rs 40,000", "Rs 40,000 formats with commas");
eq(L.formatRs(2400), "Rs 2,400", "Rs 2,400 formats with commas");
eq(L.formatRs(0), "Rs 0", "Rs 0 formats as Rs 0");

// 12. Dates — balance due 1 day after today, work ran 1–4 Dec.
eq(L.addDays("2026-12-04", 1), "2026-12-05", "4 Dec + 1 day is 5 Dec 2026");
eq(L.addDays("2026-12-01", 3), "2026-12-04", "1 Dec + 3 days is 4 Dec 2026");
eq(L.daysBetween("2026-12-01", "2026-12-04"), 3, "1–4 Dec is 3 days apart");
eq(L.daysBetween("2026-12-04", "2026-12-05"), 1, "the balance is due in 1 day");
eq(L.daysBetween("2026-12-05", "2026-12-04"), -1, "the reverse gap is -1 day");
eq(L.formatDate("2026-12-05"), "5 Dec 2026", "2026-12-05 formats as 5 Dec 2026");
eq(L.formatDate("2026-12-01"), "1 Dec 2026", "2026-12-01 formats as 1 Dec 2026");
eq(L.addDays("not-a-date", 1), null, "a bad date gives no result");
eq(L.daysBetween("2026-12-04", "bad"), null, "a bad end date gives no gap");

// 13. The sample booking, word for word.
var bk = L.findBooking(data.BOOKINGS, "MZD-2026-4812");
eq(bk.worker, "Muhammad Ramzan", "4812 is Muhammad Ramzan's work");
eq(bk.trade, "Mason", "4812 is mason work");
eq(bk.work, "House construction", "4812 is house construction");
eq(bk.place, "Gulberg III, Lahore", "4812 is Gulberg III, Lahore");
eq(bk.date, "2026-12-01", "4812 starts 1 Dec 2026");
eq(bk.endDate, "2026-12-04", "4812 ends 4 Dec 2026");
eq(bk.dateLabel, "1–4 Dec 2026", "4812 runs 1–4 Dec 2026");
eq(bk.days, 4, "4812 is 4 days");
eq(bk.agreedRate, 1800, "4812 agreed rate is Rs 1,800/day");
eq(bk.lahoreRate, 2400, "the Lahore mason rate is Rs 2,400/day");
eq(bk.total, 7200, "4812 total is Rs 7,200");
eq(bk.paid, 0, "4812 paid is Rs 0");
eq(bk.owed, 7200, "4812 owed is Rs 7,200");
eq(4 * 1800, 7200, "4 days x Rs 1,800 is Rs 7,200");
eq(2400 - 1800, 600, "the agreed rate is Rs 600 below the Lahore mason rate");
eq(bk.balanceDue, "2026-12-05", "4812 balance is due 5 Dec 2026");
eq(bk.balanceDueLabel, "5 Dec 2026", "the balance due label is 5 Dec 2026");
eq(bk.stages.length, 6, "4812 has a 6-stage timeline");
eq(bk.stages[0].name, "Posted", "stage 1 is Posted");
eq(bk.stages[1].name, "Accepted", "stage 2 is Accepted");
eq(bk.stages[2].name, "Work started", "stage 3 is Work started");
eq(bk.stages[3].name, "4 days worked", "stage 4 is 4 days worked");
eq(bk.stages[3].state, "done", "the 4 days worked is done");
eq(bk.stages[4].name, "Payment due", "stage 5 is Payment due");
eq(bk.stages[4].state, "current", "the payment due is current");
eq(bk.stages[5].name, "Paid in full", "stage 6 is Paid in full");
eq(bk.stages[5].state, "pending", "paid in full is pending");

// 14. Booking number normalisation and lookup.
eq(L.normalizeBookingId("mzd-2026-4812"), "MZD-2026-4812", "lowercase is normalised");
eq(L.normalizeBookingId("  MZD-2026-4812  "), "MZD-2026-4812", "spaces are stripped");
eq(L.normalizeBookingId("2026-4812"), "MZD-2026-4812", "a bare 2026-4812 gets the MZD- prefix");
eq(L.normalizeBookingId("MZD 2026 4812"), "MZD-2026-4812", "spaces inside are stripped");
eq(L.findBooking(data.BOOKINGS, "mzd-2026-4812").id, "MZD-2026-4812", "lookup is case-insensitive");
eq(L.findBooking(data.BOOKINGS, "2026-4812").id, "MZD-2026-4812", "lookup accepts the bare number");
eq(L.findBooking(data.BOOKINGS, "MZD-2026-9999"), null, "an unknown booking finds nothing");
eq(L.findBooking(data.BOOKINGS, ""), null, "an empty lookup finds nothing");

// 15. Booking progress and payment — counted from the stages list.
var p = L.bookingProgress(bk);
eq(p.done, 4, "4812 has 4 of 6 stages done");
eq(p.total, 6, "4812 has 6 stages");
eq(p.pct, 67, "4 of 6 is 67%");
eq(p.text, "4 of 6 stages done", "the progress text is '4 of 6 stages done'");
ok(!p.allDone, "4812 is not all done");
eq(L.bookingProgress(null).done, 0, "no booking has 0 stages done");
var pay = L.paymentProgress(bk, []);
eq(pay.paid, 0, "4812 has Rs 0 paid");
eq(pay.total, 7200, "4812 total is Rs 7,200");
eq(pay.owed, 7200, "4812 owed is Rs 7,200");
eq(pay.pct, 0, "Rs 0 of Rs 7,200 is 0%");
eq(pay.text, "Paid Rs 0 of Rs 7,200 · Rs 7,200 owed", "the payment text names Rs 0 of Rs 7,200");
eq(L.nextStage(bk).name, "Payment due", "4812 next stage is the payment due");
eq(L.nextStage(null), null, "no booking gives no next stage");

// 16. Receipts — recorded payments update paid and owed.
var pay1 = L.paymentProgress(bk, [{ amount: 3600, date: "2026-12-05" }]);
eq(pay1.paid, 3600, "one receipt of Rs 3,600 means Rs 3,600 paid");
eq(pay1.owed, 3600, "Rs 3,600 paid leaves Rs 3,600 owed");
eq(pay1.pct, 50, "Rs 3,600 of Rs 7,200 is 50%");
var pay2 = L.paymentProgress(bk, [{ amount: 3600, date: "2026-12-05" }, { amount: 3600, date: "2026-12-06" }]);
eq(pay2.paid, 7200, "two receipts of Rs 3,600 mean Rs 7,200 paid");
eq(pay2.owed, 0, "Rs 7,200 paid leaves Rs 0 owed");
eq(pay2.pct, 100, "Rs 7,200 of Rs 7,200 is 100%");
var payBad = L.paymentProgress(bk, [{ amount: 0, date: "2026-12-05" }, { amount: -100, date: "2026-12-05" }, { amount: "abc", date: "2026-12-05" }]);
eq(payBad.paid, 0, "zero, negative and non-numeric receipts add nothing");
ok(L.validReceipt(3600, "2026-12-05"), "Rs 3,600 on 2026-12-05 is a valid receipt");
ok(!L.validReceipt(0, "2026-12-05"), "Rs 0 is not a valid receipt");
ok(!L.validReceipt(-100, "2026-12-05"), "a negative amount is not a valid receipt");
ok(!L.validReceipt(3600, "not-a-date"), "a bad date is not a valid receipt");
ok(!L.validReceipt("abc", "2026-12-05"), "a non-numeric amount is not a valid receipt");

// 17. Spotter quiz scoring — 7 false traps, 1 true fact.
var allRight = { "registration-fee": "false", "spoken-rate": "false",
  "no-name": "false", "kal-aana": "false", "cut-right": "false",
  "visa-first": "false", "cnic-kept": "false", "min-wage-fact": "true" };
var s1 = L.quizScore(data.QUIZ, allRight);
eq(s1.correct, 8, "all eight answers right scores 8");
eq(s1.text, "8 of 8 right", "the score text is '8 of 8 right'");
ok(s1.allRight, "all right is true when all eight are right");
var s2 = L.quizScore(data.QUIZ, { "registration-fee": "false", "min-wage-fact": "false" });
eq(s2.correct, 1, "one right answer scores 1");
eq(s2.answered, 2, "two answers were given");
ok(!s2.allRight, "all right is false with answers missing");
var s3 = L.quizScore(data.QUIZ, {});
eq(s3.correct, 0, "no answers scores 0");
eq(s3.answered, 0, "no answers were given");
var falses = data.QUIZ.filter(function (q) { return q.answer === "false"; });
eq(falses.length, 7, "7 quiz statements are false traps");
var trues = data.QUIZ.filter(function (q) { return q.answer === "true"; });
eq(trues.length, 1, "1 quiz statement is a true fact");
eq(data.QUIZ[7].answer, "true", "the minimum-wage statement is the true one");

// 18. The eight red flags, word for word.
ok(data.RED_FLAGS[0].title.indexOf("Advance fee") !== -1, "red flag 1 names the advance fee");
ok(data.RED_FLAGS[1].title.indexOf("No written rate") !== -1, "red flag 2 names no written rate");
ok(data.RED_FLAGS[1].detail.indexOf("Rs 1,200") !== -1, "red flag 2 names the Rs 1,200 dusk rate");
ok(data.RED_FLAGS[2].title.indexOf("No name") !== -1, "red flag 3 names no name, no number");
ok(data.RED_FLAGS[3].title.indexOf("kal") !== -1, "red flag 4 names 'kal'");
ok(data.RED_FLAGS[4].detail.indexOf("Rs 300") !== -1, "red flag 5 names the Rs 300 cut");
ok(data.RED_FLAGS[5].title.indexOf("abroad") !== -1, "red flag 6 names a job abroad");
ok(data.RED_FLAGS[6].title.indexOf("CNIC") !== -1, "red flag 7 names the CNIC");
ok(data.RED_FLAGS[7].title.indexOf("Cash only") !== -1, "red flag 8 names cash only");
ok(data.QUIZ[0].why.indexOf("FALSE") !== -1, "quiz reason 1 says FALSE");
ok(data.QUIZ[7].why.indexOf("TRUE") !== -1, "quiz reason 8 says TRUE");
ok(data.QUIZ[7].text.indexOf("Rs 40,000") !== -1, "quiz statement 8 names Rs 40,000");
ok(data.QUIZ[7].text.indexOf("Rs 1,538") !== -1, "quiz statement 8 names Rs 1,538");
ok(data.RIGHTS[0].indexOf("Rs 40,000") !== -1, "rights strip names Rs 40,000 a month");
ok(data.RIGHTS[1].indexOf("8-hour") !== -1, "rights strip names the 8-hour day");
ok(data.RIGHTS[4].indexOf("CNIC") !== -1, "rights strip names the CNIC");

// 19. The before-you-start checklist, word for word.
eq(data.CHECKLIST[0].text, "Rate agreed in writing", "check 1 is the written rate");
eq(data.CHECKLIST[1].text, "Thekedar cut named", "check 2 is the thekedar cut");
eq(data.CHECKLIST[2].text, "Pay day written down", "check 3 is the pay day");
eq(data.CHECKLIST[3].text, "Employer name and number saved", "check 4 is the employer details");
eq(data.CHECKLIST[4].text, "Receipt for every payment", "check 5 is the receipt");
eq(data.CHECKLIST[5].text, "Know the minimum wage", "check 6 is the minimum wage");
ok(data.CHECKLIST[5].note.indexOf("Rs 1,538") !== -1, "check 6 names Rs 1,538 a day");
var k0 = L.checklistProgress(data.CHECKLIST, {});
eq(k0.done, 0, "no checks ticked is 0 of 6");
eq(k0.text, "0 of 6 checked", "the checklist text is '0 of 6 checked'");
ok(!k0.allDone, "0 of 6 is not all done");
var k2 = L.checklistProgress(data.CHECKLIST, { "rate-written": true, "pay-day": true });
eq(k2.done, 2, "two checks ticked is 2 of 6");
var k6 = L.checklistProgress(data.CHECKLIST, { "rate-written": true, "thekedar-cut": true, "pay-day": true, "employer-details": true, "receipt": true, "min-wage": true });
eq(k6.done, 6, "six checks ticked is 6 of 6");
ok(k6.allDone, "6 of 6 is all done");

// 20. Invalid inputs give no totals.
eq(L.weeklyEarnings(2400, -1), null, "negative days give no weekly total");
eq(L.rateFor("Mason", "", data.CITY_RATES), null, "an empty city gives no rate");
eq(L.filterJobs(null, {}).length, 0, "no job list filters to nothing");
eq(L.paymentProgress(null, []), null, "no booking gives no payment progress");

// 21. The demo's source files all exist.
["index.html", "style.css", "data.js", "logic.js", "app.js"].forEach(function (f) {
  ok(fs.existsSync(f), f + " exists");
});

console.log("\n" + n + " unit assertions passed.");
