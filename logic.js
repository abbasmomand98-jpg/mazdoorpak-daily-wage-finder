// MazdoorPak — pure logic, no DOM here, so it can be unit-tested in Node.
(function (root) {
  // ---- Formatting ----
  function formatRs(n) {
    // Pakistani grouping: Rs 12,000, Rs 7,200, Rs 1,538 — not the
    // Western Rs 12,000 / Rs 7,200.
    return "Rs " + Number(n).toLocaleString("en-IN");
  }
  function toCount(v) {
    var n = Math.floor(Number(v));
    return isNaN(n) ? null : n;
  }

  // ---- Wage check ----
  // A quoted daily rate against the Punjab minimum, Rs 1,538/day.
  //   Canonical: mason Rs 2,400 vs Rs 1,538 -> Rs 862 above ->
  //   ABOVE MINIMUM. Helper Rs 1,500 vs Rs 1,538 -> Rs 38
  //   below -> BELOW MINIMUM.
  function checkWage(quoted, minWage) {
    var q = Number(quoted), m = Number(minWage);
    if (isNaN(q) || isNaN(m) || q < 0 || m <= 0) return null;
    var diff = Math.round(q - m);
    return { quoted: q, minWage: m, diff: diff,
             verdict: diff >= 0 ? "above" : "below",
             text: diff >= 0
               ? "Rs " + diff + " above minimum"
               : "Rs " + Math.abs(diff) + " below minimum",
             label: diff >= 0 ? "ABOVE MINIMUM" : "BELOW MINIMUM" };
  }
  // Punjab daily rate from the notified monthly figure:
  //   Rs 40,000 / 26 working days = Rs 1,538 (Rs 1,538.46).
  // Rounded to the nearest rupee, so Sindh Rs 43,000 / 26
  // = Rs 1,654 (Rs 1,653.85).
  function minDailyFromMonthly(monthly, workingDays) {
    var mo = Number(monthly), d = Number(workingDays);
    if (isNaN(mo) || isNaN(d) || mo <= 0 || d <= 0) return null;
    return Math.round(mo / d);
  }

  // ---- Thekedar cut ----
  // quoted: the rate the job pays. cut: what the thekedar keeps
  // per day. days: how many days worked.
  //   Canonical: quoted Rs 1,500, cut Rs 300 -> worker gets
  //   Rs 1,200/day. 5-day week: quoted Rs 7,500, worker gets
  //   Rs 6,000, lost Rs 1,500. (300 x 5 = 1,500; 1,200 x 5 =
  //   6,000; 7,500 - 6,000 = 1,500.)
  function thekedarCut(quoted, cut, days) {
    var q = Number(quoted), c = Number(cut), d = toCount(days);
    if (isNaN(q) || isNaN(c) || q <= 0 || c < 0 || d === null || d <= 0) return null;
    if (c > q) return null;
    var workerPerDay = q - c;
    var weekQuoted = Math.round(q * d);
    var weekWorker = Math.round(workerPerDay * d);
    var weekLost = Math.round(c * d);
    return { quoted: q, cut: c, days: d, workerPerDay: workerPerDay,
             weekQuoted: weekQuoted, weekWorker: weekWorker,
             weekLost: weekLost,
             text: "You get " + formatRs(workerPerDay) + " a day, not " +
               formatRs(q) + " — " + formatRs(weekLost) + " gone in a " +
               d + "-day week" };
  }

  // ---- Weekly earnings ----
  //   Canonical: 5 days x mason Rs 2,400 = Rs 12,000.
  function weeklyEarnings(rate, days) {
    var r = Number(rate), d = toCount(days);
    if (isNaN(r) || r <= 0 || d === null || d <= 0) return null;
    return { rate: r, days: d, total: Math.round(r * d),
             text: formatRs(Math.round(r * d)) + " for " + d + " days at " +
               formatRs(r) + " a day" };
  }

  // ---- Rates ----
  // cityRates is the CITY_RATES table from data.js, passed in so
  // this file stays free of data globals and testable in Node.
  // rateFor("Mason", "Lahore", CITY_RATES) = 2400.
  // rateFor("Helper", "Peshawar", CITY_RATES) = 1400.
  // Unknown trade or city -> null.
  function rateFor(trade, city, cityRates) {
    if (!trade || !city || !cityRates) return null;
    var rates = cityRates[trade];
    if (!rates) return null;
    var v = rates[city];
    return (typeof v === "number") ? v : null;
  }
  function cityRatesTable(cities, trades, cityRates) {
    // trades: array of trade names in row order; cities in column
    // order. Returns rows like { trade: "Mason", rates: { Lahore: 2400, ... } }.
    var rows = [];
    (trades || []).forEach(function (t) {
      var row = { trade: t, rates: {} };
      (cities || []).forEach(function (c) { row.rates[c] = rateFor(t, c, cityRates); });
      rows.push(row);
    });
    return rows;
  }

  // ---- Work-board filters ----
  // query matches trade, work or place (case-insensitive).
  // trade/city filter to one value ("all" = no filter).
  // verifiedOnly keeps only VERIFIED jobs.
  function filterJobs(jobs, opts) {
    var o = opts || {};
    var q = String(o.query || "").trim().toLowerCase();
    return (jobs || []).filter(function (j) {
      if (o.trade && o.trade !== "all" && j.trade !== o.trade) return false;
      if (o.city && o.city !== "all" && j.city !== o.city) return false;
      if (o.verifiedOnly && !j.verified) return false;
      if (q) {
        var hay = (j.trade + " " + j.work + " " + j.place + " " + j.city).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }
  // A job below the minimum wage must carry a warning.
  function jobBelowMinimum(job, minWage) {
    if (!job) return false;
    return Number(job.rate) < Number(minWage);
  }

  // ---- Dates ----
  // addDays("2026-12-04", 1) = "2026-12-05": the balance is due
  // 1 day after today. daysBetween("2026-12-01", "2026-12-04")
  // = 3: the work ran 1–4 Dec.
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function parseIso(iso) {
    var parts = String(iso || "").split("-");
    if (parts.length !== 3) return null;
    var y = Number(parts[0]), mo = Number(parts[1]) - 1, da = Number(parts[2]);
    if (isNaN(y) || isNaN(mo) || isNaN(da)) return null;
    var t = new Date(Date.UTC(y, mo, da));
    if (isNaN(t.getTime())) return null;
    return t;
  }
  function addDays(iso, days) {
    var t = parseIso(iso);
    if (!t) return null;
    var out = new Date(t.getTime() + Number(days) * 86400000);
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return out.getUTCFullYear() + "-" + p(out.getUTCMonth() + 1) + "-" + p(out.getUTCDate());
  }
  function daysBetween(fromIso, toIso) {
    var a = parseIso(fromIso), b = parseIso(toIso);
    if (!a || !b) return null;
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }
  function formatDate(iso) {
    var parts = String(iso || "").split("-");
    if (parts.length !== 3) return iso;
    var mo = Number(parts[1]);
    if (isNaN(mo) || mo < 1 || mo > 12) return iso;
    return Number(parts[2]) + " " + MONTHS[mo - 1] + " " + parts[0];
  }

  // ---- Bookings ----
  // "mzd-2026-4812" -> "MZD-2026-4812". "2026-4812" -> "MZD-2026-4812".
  // Spaces are stripped; anything else is returned cleaned, and will
  // simply not match a sample booking.
  function normalizeBookingId(input) {
    var s = String(input || "").trim().toUpperCase()
      .replace(/\s+/g, "-").replace(/-+/g, "-");
    if (/^\d{4}-\d+$/.test(s)) return "MZD-" + s;
    return s;
  }
  function findBooking(bookings, id) {
    var q = normalizeBookingId(id);
    var found = null;
    (bookings || []).forEach(function (b) {
      if (normalizeBookingId(b.id) === q) found = b;
    });
    return found;
  }
  // Progress is counted from the stages list, so the page, the
  // progress bar and the saved state can never disagree.
  function bookingProgress(booking) {
    var stages = (booking && booking.stages) || [];
    var done = 0;
    stages.forEach(function (s) { if (s.state === "done") done++; });
    var pct = stages.length ? Math.round(done / stages.length * 100) : 0;
    return { done: done, total: stages.length, pct: pct,
             text: done + " of " + stages.length + " stages done",
             allDone: done === stages.length && stages.length > 0 };
  }
  // Receipts are { amount, date } objects recorded against a
  // booking. The paid total is the booking's paid figure plus
  // every receipt; the owed figure is the total minus paid.
  //   Canonical, no receipts: paid Rs 0 of Rs 7,200, owed
  //   Rs 7,200, 0%.
  function paymentProgress(booking, receipts) {
    if (!booking) return null;
    var paid = booking.paid || 0;
    (receipts || []).forEach(function (r) {
      var a = Number(r && r.amount);
      if (!isNaN(a) && a > 0) paid += a;
    });
    var total = booking.total || 0;
    var owed = total - paid;
    var pct = total ? Math.round(paid / total * 100) : 0;
    return { paid: paid, total: total, owed: owed, balance: owed, pct: pct,
             text: "Paid " + formatRs(paid) + " of " + formatRs(total) +
               " · " + formatRs(owed) + " owed" };
  }
  // A receipt is valid if the amount is above Rs 0 and the date
  // looks like a YYYY-MM-DD date.
  function validReceipt(amount, date) {
    var a = Number(amount);
    if (isNaN(a) || a <= 0) return false;
    return parseIso(date) !== null;
  }
  function nextStage(booking) {
    if (!booking || !booking.stages) return null;
    var nxt = null;
    booking.stages.forEach(function (s) { if (s.state !== "done" && !nxt) nxt = s; });
    return nxt;
  }

  // ---- Spotter quiz ----
  // answers is an object keyed by quiz id -> "true" or "false".
  //   All 8 right -> 8 of 8. Nothing answered -> 0 of 8.
  function quizScore(quiz, answers) {
    var correct = 0, answered = 0;
    quiz.forEach(function (q) {
      var a = answers[q.id];
      if (a === "true" || a === "false") {
        answered++;
        if (a === q.answer) correct++;
      }
    });
    return { correct: correct, answered: answered, total: quiz.length,
             text: correct + " of " + quiz.length + " right",
             allRight: correct === quiz.length && answered === quiz.length };
  }

  // ---- Before-you-start checklist ----
  // checked is an object keyed by step id -> true/false.
  function checklistProgress(steps, checked) {
    var done = 0;
    (steps || []).forEach(function (s) { if (checked && checked[s.id]) done++; });
    return { done: done, total: (steps || []).length,
             text: done + " of " + (steps || []).length + " checked",
             allDone: done === (steps || []).length && (steps || []).length > 0 };
  }

  var api = { formatRs: formatRs,
              checkWage: checkWage,
              minDailyFromMonthly: minDailyFromMonthly,
              thekedarCut: thekedarCut,
              weeklyEarnings: weeklyEarnings,
              rateFor: rateFor,
              cityRatesTable: cityRatesTable,
              filterJobs: filterJobs,
              jobBelowMinimum: jobBelowMinimum,
              addDays: addDays,
              daysBetween: daysBetween,
              formatDate: formatDate,
              normalizeBookingId: normalizeBookingId,
              findBooking: findBooking,
              bookingProgress: bookingProgress,
              paymentProgress: paymentProgress,
              validReceipt: validReceipt,
              nextStage: nextStage,
              quizScore: quizScore,
              checklistProgress: checklistProgress };
  if (typeof module !== "undefined") { module.exports = api; }
  else { root.MazdoorPakLogic = api; }
})(typeof window !== "undefined" ? window : globalThis);
