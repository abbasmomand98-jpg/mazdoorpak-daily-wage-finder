// MazdoorPak — page wiring. All rules live in logic.js; this file only renders.
// "Today" is pinned to 2026-12-04 so the sample figures (MZD-2026-4812,
// Rs 7,200 owed, Rs 12,000 for a 5-day mason week, Rs 1,500 lost to the
// thekedar, balance due 5 Dec 2026) stay stable no matter when you open it.
(function () {
  var L = window.MazdoorPakLogic;
  var TODAY = "2026-12-04";
  var TODAY_LABEL = "4 Dec 2026";
  var STORE_QUIZ = "mazdoorpak-quiz";
  var STORE_CHECKLIST = "mazdoorpak-checklist";
  var STORE_RECEIPTS = "mazdoorpak-receipts";

  function el(id) { return document.getElementById(id); }

  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; }
    catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  var quizAnswers = loadJSON(STORE_QUIZ, {});
  var checklistChecked = loadJSON(STORE_CHECKLIST, {});
  var receiptsByBooking = loadJSON(STORE_RECEIPTS, {});

  function tradeByName(name) {
    var found = null;
    TRADES.forEach(function (t) { if (t.name === name) found = t; });
    return found;
  }
  function receiptsFor(bookingId) {
    return receiptsByBooking[bookingId] || [];
  }

  // ---- Tabs ----
  var TABS = ["board", "checker", "work", "spotter"];
  function showTab(name) {
    TABS.forEach(function (t) {
      el("section-" + t).style.display = (t === name) ? "block" : "none";
      el("tab-" + t).className = "tab-btn" + (t === name ? " active" : "");
    });
  }
  TABS.forEach(function (t) {
    el("tab-" + t).addEventListener("click", function () { showTab(t); });
  });
  showTab("board");

  // ---- Work board ----
  var boardTrade = "all", boardCity = "all", boardVerifiedOnly = false;
  function boardFilters() {
    return { query: el("board-search").value || "", trade: boardTrade,
             city: boardCity, verifiedOnly: boardVerifiedOnly };
  }
  function renderBoard() {
    var jobs = L.filterJobs(JOBS, boardFilters());
    var box = el("board-jobs");
    box.innerHTML = "";
    jobs.forEach(function (j) {
      var div = document.createElement("div");
      div.className = "bundle";
      var belowMin = L.jobBelowMinimum(j, MIN_WAGE.punjabDaily);
      var badge = j.verified
        ? '<span class="badge-ok">\u2713 VERIFIED</span>'
        : (belowMin
          ? '<span class="badge-risk">BELOW MINIMUM</span>'
          : '<span class="badge-risk">NOT VERIFIED</span>');
      var warn = belowMin
        ? "<p>" + L.formatRs(j.rate) + " a day is " +
          L.formatRs(MIN_WAGE.punjabDaily - j.rate) +
          " below the Punjab minimum of " + L.formatRs(MIN_WAGE.punjabDaily) + " a day.</p>"
        : "";
      div.innerHTML = "<div><h3>" + j.trade + " — " + j.work + "</h3><p>" +
        j.place + " · " + j.distance + " · " + j.days + " days</p>" + warn + "</div>" +
        '<div class="recv">' + L.formatRs(j.rate) + "/day" + "<span>" +
        j.trade + "</span>" + badge + "</div>";
      box.appendChild(div);
    });
    el("board-result").textContent = jobs.length + " of " + JOBS.length +
      " jobs shown — Lahore mason Rs 2,400 a day, helper Rs 1,500 a day " +
      "(Rs 38 below the Punjab minimum of Rs 1,538 a day).";
    if (!jobs.length) {
      box.innerHTML = '<div class="alert warn"><strong>NO WORK MATCHES THAT</strong>' +
        "<p>Try another trade, city or word — or clear the search.</p></div>";
    }
  }
  function renderTradeFilters() {
    var box = el("board-trade-filters");
    box.innerHTML = "";
    ["all"].concat(TRADES.map(function (t) { return t.name; })).forEach(function (name) {
      var btn = document.createElement("button");
      btn.className = "cat-btn" + (boardTrade === name ? " chosen" : "");
      btn.textContent = name === "all" ? "All trades" : name;
      btn.addEventListener("click", function () {
        boardTrade = name;
        renderTradeFilters();
        renderBoard();
      });
      box.appendChild(btn);
    });
  }
  function fillSelect(selectEl, values, firstLabel) {
    selectEl.innerHTML = "";
    var first = document.createElement("option");
    first.value = "all";
    first.textContent = firstLabel;
    selectEl.appendChild(first);
    values.forEach(function (v) {
      var opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      selectEl.appendChild(opt);
    });
  }
  fillSelect(el("board-city"), CITIES, "All cities");
  renderTradeFilters();
  renderBoard();
  el("board-search").addEventListener("input", renderBoard);
  el("board-city").addEventListener("change", function () {
    boardCity = el("board-city").value;
    renderBoard();
  });
  el("board-verified-only").addEventListener("change", function () {
    boardVerifiedOnly = el("board-verified-only").checked;
    renderBoard();
  });
  (function renderRates() {
    // Lahore daily rates — the 6 trades.
    var box = el("board-rates");
    box.innerHTML = "";
    TRADES.forEach(function (t) {
      var div = document.createElement("div");
      div.className = "bundle";
      var check = L.checkWage(t.lahoreRate, MIN_WAGE.punjabDaily);
      div.innerHTML = "<div><h3>" + t.name + "</h3><p>Lahore, per day" +
        (check.verdict === "below" ? " · " + check.text : "") + "</p></div>" +
        '<div class="recv">' + L.formatRs(t.lahoreRate) + "/day" +
        (check.verdict === "below"
          ? '<span class="badge-risk">BELOW MINIMUM</span>'
          : '<span class="badge-ok">\u2713 ABOVE MINIMUM</span>') + "</div>";
      box.appendChild(div);
    });
    // City rate table — 6 trades x 6 cities.
    var rows = L.cityRatesTable(CITIES, TRADES.map(function (t) { return t.name; }), CITY_RATES);
    var html = '<table class="schedule"><tr><th>Trade</th>';
    CITIES.forEach(function (c) { html += "<th>" + c + "</th>"; });
    html += "</tr>";
    rows.forEach(function (r) {
      html += "<tr><td>" + r.trade + "</td>";
      CITIES.forEach(function (c) { html += "<td>" + L.formatRs(r.rates[c]) + "</td>"; });
      html += "</tr>";
    });
    html += "</table>";
    el("board-city-rates").innerHTML = html;
    el("board-rates-note").textContent = "Sample daily rates, Lahore 2026 — grounded in PBS Oct/Nov 2026 city figures (mason Rs 2,461, helper Rs 1,747, painter Rs 2,247, plumber Rs 2,037) and GharTrust Nov 2026 ranges. A helper at Rs 1,500 a day is Rs 38 below the Punjab minimum of Rs 1,538 a day.";
  })();

  // ---- Wage checker ----
  function fillTradeSelect(selectEl, defName) {
    selectEl.innerHTML = "";
    TRADES.forEach(function (t) {
      var opt = document.createElement("option");
      opt.value = t.name;
      opt.textContent = t.name + " — " + L.formatRs(t.lahoreRate) + "/day in Lahore";
      selectEl.appendChild(opt);
    });
    selectEl.value = defName;
  }
  fillTradeSelect(el("check-trade"), "Mason");
  fillTradeSelect(el("week-trade"), "Mason");
  function renderChecker() {
    var quoted = Number(el("check-rate").value);
    var tradeName = el("check-trade").value || "Mason";
    var trade = tradeByName(tradeName);
    var res = el("check-result");
    var check = L.checkWage(quoted, MIN_WAGE.punjabDaily);
    if (!check) {
      res.innerHTML = '<div class="alert warn"><strong>CHECK THE NUMBER</strong>' +
        "<p>The quoted rate needs to be Rs 0 or more.</p></div>";
    } else {
      var alertClass = check.verdict === "above" ? "ok" : "risk";
      res.innerHTML = '<div class="alert ' + alertClass + '"><strong>' +
        check.label + " — " + L.formatRs(quoted) + " A DAY VS RS 1,538 MINIMUM</strong><p>" +
        L.formatRs(quoted) + " a day is " + check.text +
        " (Punjab minimum Rs 40,000 a month / 26 working days = Rs 1,538 a day)." +
        (trade ? " A " + trade.name + " in Lahore gets " +
          L.formatRs(trade.lahoreRate) + " a day — " +
          L.checkWage(trade.lahoreRate, MIN_WAGE.punjabDaily).text + "." : "") +
        "</p></div>";
    }
    el("check-note").textContent = "Mason Rs 2,400 vs Rs 1,538 → Rs 862 above minimum. Helper Rs 1,500 vs Rs 1,538 → Rs 38 below minimum.";
  }
  function renderCut() {
    var cut = L.thekedarCut(el("cut-quoted").value, el("cut-amount").value, el("cut-days").value);
    var res = el("cut-result");
    if (!cut) {
      res.innerHTML = '<div class="alert warn"><strong>CHECK THE NUMBERS</strong>' +
        "<p>The quoted rate and the days need to be above 0, and the cut cannot be more than the quoted rate.</p></div>";
      return;
    }
    res.innerHTML = '<div class="total"><strong>YOU GET ' +
      L.formatRs(cut.workerPerDay).toUpperCase() + " A DAY — " +
      L.formatRs(cut.weekLost).toUpperCase() + " GONE IN A " + cut.days + "-DAY WEEK</strong>" +
      "<p>Quoted " + L.formatRs(cut.quoted) + " a day, thekedar keeps " +
      L.formatRs(cut.cut) + " a day. " + cut.days + "-day week: quoted " +
      L.formatRs(cut.weekQuoted) + ", you get " + L.formatRs(cut.weekWorker) +
      ", lost " + L.formatRs(cut.weekLost) + ".</p></div>";
  }
  function renderWeek() {
    var tradeName = el("week-trade").value || "Mason";
    var trade = tradeByName(tradeName);
    var rate = trade ? L.rateFor(trade.name, "Lahore", CITY_RATES) || trade.lahoreRate : 2400;
    var week = L.weeklyEarnings(rate, el("week-days").value);
    var res = el("week-result");
    if (!week) {
      res.innerHTML = '<div class="alert warn"><strong>CHECK THE DAYS</strong>' +
        "<p>The days worked need to be above 0.</p></div>";
      return;
    }
    res.innerHTML = '<div class="total"><strong>' + tradeName.toUpperCase() +
      " · " + L.formatRs(week.total).toUpperCase() + " FOR " + week.days +
      " DAYS</strong><p>" + week.days + " days x " + L.formatRs(rate) +
      " a day = " + L.formatRs(week.total) + ". A mason at Rs 2,400 a day makes Rs 12,000 in a 5-day week.</p></div>";
  }
  renderChecker();
  renderCut();
  renderWeek();
  el("check-btn").addEventListener("click", renderChecker);
  el("check-rate").addEventListener("input", renderChecker);
  el("check-trade").addEventListener("change", renderChecker);
  el("cut-btn").addEventListener("click", renderCut);
  ["cut-quoted", "cut-amount", "cut-days"].forEach(function (id) {
    el(id).addEventListener("input", renderCut);
  });
  el("week-btn").addEventListener("click", renderWeek);
  el("week-trade").addEventListener("change", renderWeek);
  el("week-days").addEventListener("input", renderWeek);

  // ---- My Work — booking lookup, receipts, checklist ----
  function currentBooking() {
    return L.findBooking(BOOKINGS, el("booking-search").value || "");
  }
  function renderReceipts(bk) {
    var box = el("receipts-list");
    box.innerHTML = "";
    if (!bk) { el("receipts-summary").textContent = ""; return; }
    var list = receiptsFor(bk.id);
    list.forEach(function (r) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>Receipt — " + L.formatRs(r.amount) + "</h3><p>" +
        L.formatDate(r.date) + "</p></div>" +
        '<div class="recv">' + L.formatRs(r.amount) +
        '<span class="badge-ok">\u2713 RECORDED</span></div>';
      box.appendChild(div);
    });
    var pay = L.paymentProgress(bk, list);
    el("receipts-summary").textContent = list.length
      ? list.length + " receipt" + (list.length > 1 ? "s" : "") + " recorded — " +
        pay.text + " (" + pay.pct + "% paid)."
      : "No receipts recorded yet — paid Rs 0 of " + L.formatRs(bk.total) + ", " +
        L.formatRs(bk.owed) + " owed.";
  }
  function renderBooking() {
    var bk = currentBooking();
    var res = el("booking-result");
    var tl = el("booking-timeline");
    if (!bk) {
      res.innerHTML = '<div class="alert notfound"><strong>NO WORK FOUND WITH THAT NUMBER</strong>' +
        "<p>Check the number and try again. The sample booking you can try is " +
        "MZD-2026-4812.</p></div>";
      el("booking-progress").innerHTML = "";
      tl.innerHTML = "";
      el("booking-summary").textContent = "No booking selected yet — try the sample booking above.";
      renderReceipts(null);
      return;
    }
    var prog = L.bookingProgress(bk);
    var pay = L.paymentProgress(bk, receiptsFor(bk.id));
    var nxt = L.nextStage(bk);
    var dueIn = L.daysBetween(TODAY, bk.balanceDue);
    res.innerHTML = '<div class="total"><strong>' + bk.id + " \u00b7 " +
      bk.worker.toUpperCase() + " — " + bk.trade.toUpperCase() + "</strong>" +
      "<p>" + bk.work + ", " + bk.place + " · " + bk.dateLabel + " · " +
      bk.days + " days x " + L.formatRs(bk.agreedRate) + "/day = " +
      L.formatRs(bk.total) + ". " + bk.note + "</p></div>";
    el("booking-progress").innerHTML = '<div class="alert ' + (pay.pct >= 100 ? "ok" : "risk") + '"><strong>' +
      pay.text.toUpperCase() + " · " + prog.text.toUpperCase() + "</strong><p>" +
      "Balance " + L.formatRs(pay.owed) + " due " + bk.balanceDueLabel +
      " (" + dueIn + " day" + (dueIn === 1 ? "" : "s") + " from " + TODAY_LABEL +
      ") · total " + L.formatRs(bk.total) + " = " + bk.days + " days x " +
      L.formatRs(bk.agreedRate) + ".</p>" +
      '<div class="progress"><div style="width:' + pay.pct + '%"></div></div></div>';
    tl.innerHTML = "";
    bk.stages.forEach(function (s) {
      var div = document.createElement("div");
      div.className = "bundle" + (s.state === "current" ? " best" : "");
      var badge = s.state === "done"
        ? '<span class="badge-ok">\u2713 DONE</span>'
        : (s.state === "current"
          ? '<span class="badge-best">NOW</span>'
          : '<span class="badge-risk">NEXT</span>');
      div.innerHTML = "<div><h3>" + s.name + "</h3><p>" + s.detail + "</p></div>" +
        '<div class="recv">' + s.date + "<span>" + s.name + "</span>" + badge + "</div>";
      tl.appendChild(div);
    });
    el("booking-summary").textContent = bk.id + " \u00b7 " + prog.text +
      " (" + prog.pct + "%) \u00b7 " + pay.text + " (" + pay.pct + "%) \u00b7 " +
      "balance due " + bk.balanceDueLabel + " \u00b7 next: " +
      (nxt ? nxt.name + " — " + nxt.detail : "—") + ".";
    renderReceipts(bk);
  }
  renderBooking();
  el("booking-btn").addEventListener("click", renderBooking);
  el("booking-search").addEventListener("input", renderBooking);
  el("sample-booking").addEventListener("click", function () {
    el("booking-search").value = "MZD-2026-4812";
    renderBooking();
  });
  el("receipt-btn").addEventListener("click", function () {
    var bk = currentBooking();
    var msg = el("receipt-msg");
    if (!bk) {
      msg.textContent = "Look up a booking first — try MZD-2026-4812.";
      return;
    }
    var amount = el("receipt-amount").value;
    var date = el("receipt-date").value;
    if (!L.validReceipt(amount, date)) {
      msg.textContent = "The amount needs to be above Rs 0 and the date needs to be a real date (YYYY-MM-DD).";
      return;
    }
    var list = receiptsFor(bk.id).slice();
    list.push({ amount: Math.round(Number(amount)), date: date });
    receiptsByBooking[bk.id] = list;
    saveJSON(STORE_RECEIPTS, receiptsByBooking);
    el("receipt-amount").value = "";
    msg.textContent = "Receipt recorded — " + L.formatRs(amount) + " on " + L.formatDate(date) + ".";
    renderBooking();
  });

  // ---- Before-you-start checklist (localStorage) ----
  function renderChecklist() {
    var box = el("checklist-list");
    box.innerHTML = "";
    CHECKLIST.forEach(function (s) {
      var div = document.createElement("div");
      div.className = "checklist-item" + (checklistChecked[s.id] ? " done" : "");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !!checklistChecked[s.id];
      input.addEventListener("change", function () {
        checklistChecked[s.id] = input.checked;
        saveJSON(STORE_CHECKLIST, checklistChecked);
        renderChecklist();
      });
      var label = document.createElement("label");
      label.textContent = s.text + " — " + s.note;
      div.appendChild(input);
      div.appendChild(label);
      box.appendChild(div);
    });
    var prog = L.checklistProgress(CHECKLIST, checklistChecked);
    el("checklist-progress").textContent = prog.text +
      (prog.allDone
        ? " — all six checks done. Start the work with the rate, the cut and the pay day in writing."
        : " — tick each check off before the first brick. The written rate comes first.");
  }
  renderChecklist();

  // ---- Spotter quiz ----
  function renderQuiz() {
    var box = el("quiz-list");
    box.innerHTML = "";
    QUIZ.forEach(function (q) {
      var div = document.createElement("div");
      div.className = "spotter-q";
      var p = document.createElement("p");
      p.textContent = q.text;
      div.appendChild(p);
      ["true", "false"].forEach(function (choice) {
        var btn = document.createElement("button");
        btn.className = "flag-btn" + (quizAnswers[q.id] === choice ? " chosen" : "");
        btn.textContent = choice === "true" ? "True" : "False";
        btn.addEventListener("click", function () {
          quizAnswers[q.id] = choice;
          saveJSON(STORE_QUIZ, quizAnswers);
          renderQuiz();
        });
        div.appendChild(btn);
      });
      var why = document.createElement("p");
      why.className = "hint";
      why.textContent = quizAnswers[q.id]
        ? (quizAnswers[q.id] === q.answer ? "\u2713 Right. " : "\u2717 Not quite. ") + q.why
        : "Tap True or False to see why.";
      div.appendChild(why);
      box.appendChild(div);
    });
  }
  renderQuiz();
  el("quiz-btn").addEventListener("click", function () {
    var score = L.quizScore(QUIZ, quizAnswers);
    el("quiz-result").innerHTML = '<div class="alert ' + (score.allRight ? "ok" : "warn") +
      '"><strong>' + score.text.toUpperCase() + "</strong><p>" +
      (score.allRight
        ? "All eight right \u2014 you know the traps before anyone asks you for a registration fee. The traps are: an advance fee before any work, no written rate, no name or number, \"kal aana\" every evening, a hidden thekedar cut, an advance for a job abroad, a CNIC kept as security, and cash with no receipt. The real fact is the Punjab minimum wage: Rs 40,000 a month, Rs 1,538 a day."
        : "You answered " + score.answered + " of " + score.total +
          ". Read the reason under each statement, then try again \u2014 one missed trap can cost a worker Rs 1,500 in a 5-day week.") +
      "</p></div>";
  });

  // ---- All 8 red flags + rights strip ----
  function renderFlags() {
    var box = el("flags-list");
    box.innerHTML = "";
    RED_FLAGS.forEach(function (flag, i) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + (i + 1) + ". " + flag.title + "</h3><p>" +
        flag.detail + "</p></div>" +
        '<div class="recv"><span class="badge-risk">RED FLAG</span></div>';
      box.appendChild(div);
    });
    var rights = el("rights-strip");
    rights.innerHTML = "";
    RIGHTS.forEach(function (r) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + r + "</h3></div>" +
        '<div class="recv"><span class="badge-ok">\u2713 YOUR RIGHT</span></div>';
      rights.appendChild(div);
    });
  }
  renderFlags();

  el("reset-demo").addEventListener("click", function () {
    quizAnswers = {};
    checklistChecked = {};
    receiptsByBooking = {};
    saveJSON(STORE_QUIZ, quizAnswers);
    saveJSON(STORE_CHECKLIST, checklistChecked);
    saveJSON(STORE_RECEIPTS, receiptsByBooking);
    el("booking-search").value = "MZD-2026-4812";
    el("board-search").value = "";
    boardTrade = "all";
    boardCity = "all";
    boardVerifiedOnly = false;
    el("board-city").value = "all";
    el("board-verified-only").checked = false;
    el("check-rate").value = "1500";
    el("check-trade").value = "Mason";
    el("cut-quoted").value = "1500";
    el("cut-amount").value = "300";
    el("cut-days").value = "5";
    el("week-trade").value = "Mason";
    el("week-days").value = "5";
    el("receipt-amount").value = "";
    el("receipt-date").value = "2026-12-05";
    el("receipt-msg").textContent = "";
    el("quiz-result").innerHTML = "";
    showTab("board");
    renderTradeFilters();
    renderBoard();
    renderChecker();
    renderCut();
    renderWeek();
    renderBooking();
    renderQuiz();
    renderChecklist();
  });
})();
