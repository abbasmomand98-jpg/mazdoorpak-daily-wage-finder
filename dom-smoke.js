// MazdoorPak DOM smoke test — run with: node dom-smoke.js
// Executes data.js + logic.js + app.js in a tiny fake DOM (vm sandbox)
// and asserts the page renders the canonical figures.
var fs = require("fs");
var vm = require("vm");
var assert = require("assert");

function FakeEl(tag) {
  this.tagName = (tag || "div").toUpperCase();
  this.children = [];
  this._html = "";
  this.textContent = "";
  this.value = "";
  this.checked = false;
  this.disabled = false;
  this.className = "";
  this.style = {};
  this.listeners = {};
  this.attributes = {};
  this.type = "";
}
FakeEl.prototype.addEventListener = function (ev, fn) {
  (this.listeners[ev] = this.listeners[ev] || []).push(fn);
};
FakeEl.prototype.appendChild = function (child) { this.children.push(child); return child; };
FakeEl.prototype.setAttribute = function (k, v) { this.attributes[k] = v; };
FakeEl.prototype.getAttribute = function (k) { return this.attributes[k]; };
Object.defineProperty(FakeEl.prototype, "innerHTML", {
  get: function () { return this._html; },
  set: function (v) { this._html = String(v); this.children = []; }
});

var byId = {};
function el(id) {
  if (!byId[id]) byId[id] = new FakeEl("div");
  return byId[id];
}
var documentStub = {
  getElementById: el,
  createElement: function (tag) { return new FakeEl(tag); }
};
var store = {};
var localStorageStub = {
  getItem: function (k) { return store[k] || null; },
  setItem: function (k, v) { store[k] = String(v); }
};
function fire(id, ev, arg) {
  (byId[id].listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}
function fireEl(node, ev, arg) {
  (node.listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}

var sandbox = { document: documentStub, localStorage: localStorageStub, console: console,
  Date: Date, Math: Math, setInterval: function () { return 0; }, clearInterval: function () {} };
sandbox.window = sandbox;
vm.createContext(sandbox);
// Pre-seed the fake DOM with the defaults index.html declares in markup
// (the fake DOM does not parse value/selected/checked attributes).
el("booking-search").value = "MZD-2026-4812";
el("board-search").value = "";
el("board-city").value = "all";
el("board-verified-only").checked = false;
el("check-rate").value = "1500";
el("cut-quoted").value = "1500";
el("cut-amount").value = "300";
el("cut-days").value = "5";
el("week-days").value = "5";
el("receipt-amount").value = "";
el("receipt-date").value = "2026-12-05";
["data.js", "logic.js", "app.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
});

var n = 0;
function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }

// 1. Work board is active on load; all 8 jobs render with the canonical rates.
eq(el("section-board").style.display, "block", "board section shows on load");
eq(el("board-jobs").children.length, 8, "the board renders 8 jobs");
ok(el("board-jobs").children[0].innerHTML.indexOf("Mason") !== -1, "job 1 is a mason");
ok(el("board-jobs").children[0].innerHTML.indexOf("Rs 2,400/day") !== -1, "job 1 is Rs 2,400/day");
ok(el("board-jobs").children[0].innerHTML.indexOf("Gulberg III") !== -1, "job 1 is Gulberg III");
ok(el("board-jobs").children[0].innerHTML.indexOf("VERIFIED") !== -1, "job 1 is verified");
ok(el("board-jobs").children[1].innerHTML.indexOf("Rs 2,600/day") !== -1, "job 2 is Rs 2,600/day");
ok(el("board-jobs").children[2].innerHTML.indexOf("Rs 1,500/day") !== -1, "job 3 is Rs 1,500/day");
ok(el("board-jobs").children[2].innerHTML.indexOf("BELOW MINIMUM") !== -1, "the helper job carries the BELOW MINIMUM warning");
ok(el("board-jobs").children[2].innerHTML.indexOf("Rs 38 below") !== -1, "the helper warning names Rs 38 below the minimum");
ok(el("board-jobs").children[3].innerHTML.indexOf("Rs 2,800/day") !== -1, "job 4 is Rs 2,800/day");
ok(el("board-jobs").children[4].innerHTML.indexOf("Rs 2,200/day") !== -1, "job 5 is Rs 2,200/day");
ok(el("board-jobs").children[4].innerHTML.indexOf("NOT VERIFIED") !== -1, "job 5 is not verified");
ok(el("board-jobs").children[5].innerHTML.indexOf("Rs 1,600/day") !== -1, "job 6 is Rs 1,600/day");
ok(el("board-jobs").children[6].innerHTML.indexOf("Rs 2,450/day") !== -1, "job 7 is Rs 2,450/day");
ok(el("board-jobs").children[6].innerHTML.indexOf("Clifton") !== -1, "job 7 is Clifton, Karachi");
ok(el("board-jobs").children[7].innerHTML.indexOf("Rs 2,100/day") !== -1, "job 8 is Rs 2,100/day");
ok(el("board-result").textContent.indexOf("8 of 8 jobs shown") !== -1, "the board says 8 of 8 jobs shown");
eq(el("board-trade-filters").children.length, 7, "the trade filters render All + 6 trades");
ok(el("board-rates").children.length === 6, "the Lahore rates render 6 trades");
ok(el("board-rates").children[0].innerHTML.indexOf("Rs 2,400/day") !== -1, "the Lahore mason rate is Rs 2,400/day");
ok(el("board-rates").children[1].innerHTML.indexOf("BELOW MINIMUM") !== -1, "the Lahore helper rate is flagged BELOW MINIMUM");
ok(el("board-city-rates").innerHTML.indexOf("Rs 2,400") !== -1, "the city table shows the Lahore mason rate");
ok(el("board-city-rates").innerHTML.indexOf("Rs 3,000") !== -1, "the city table shows the Islamabad electrician rate");
ok(el("board-city-rates").innerHTML.indexOf("Rs 1,900") !== -1, "the city table shows the Quetta painter rate");
ok(el("board-rates-note").textContent.indexOf("Rs 1,500") !== -1, "the rates note names the helper Rs 1,500");
// Trade filter: Mason only.
fireEl(el("board-trade-filters").children[1], "click");
eq(el("board-jobs").children.length, 3, "the mason filter shows 3 jobs");
ok(el("board-result").textContent.indexOf("3 of 8 jobs shown") !== -1, "the board says 3 of 8 jobs shown");
fireEl(el("board-trade-filters").children[0], "click");
eq(el("board-jobs").children.length, 8, "All trades restores 8 jobs");
// Search: Gulberg.
el("board-search").value = "gulberg";
fire("board-search", "input");
eq(el("board-jobs").children.length, 1, "searching Gulberg finds 1 job");
el("board-search").value = "";
fire("board-search", "input");
eq(el("board-jobs").children.length, 8, "clearing the search restores 8 jobs");
// Verified-only toggle.
el("board-verified-only").checked = true;
fire("board-verified-only", "change");
eq(el("board-jobs").children.length, 5, "verified-only shows 5 jobs");
el("board-verified-only").checked = false;
fire("board-verified-only", "change");
eq(el("board-jobs").children.length, 8, "verified-off restores 8 jobs");
// City filter: Karachi.
el("board-city").value = "Karachi";
fire("board-city", "change");
eq(el("board-jobs").children.length, 1, "the Karachi filter shows 1 job");
el("board-city").value = "all";
fire("board-city", "change");
eq(el("board-jobs").children.length, 8, "All cities restores 8 jobs");

// 2. Wage checker: helper rate below minimum, mason above, the cut, the week.
fire("tab-checker", "click");
eq(el("section-checker").style.display, "block", "checker section shows on tab click");
eq(el("section-board").style.display, "none", "board section hides on tab click");
ok(el("check-result").innerHTML.indexOf("BELOW MINIMUM") !== -1, "Rs 1,500 is BELOW MINIMUM");
ok(el("check-result").innerHTML.indexOf("Rs 38 below") !== -1, "the checker names Rs 38 below");
ok(el("check-result").innerHTML.indexOf("Rs 1,538") !== -1, "the checker names the Rs 1,538 minimum");
ok(el("check-result").innerHTML.indexOf("Rs 2,400") !== -1, "the checker names the mason Lahore rate");
el("check-rate").value = "2400";
fire("check-rate", "input");
ok(el("check-result").innerHTML.indexOf("ABOVE MINIMUM") !== -1, "Rs 2,400 is ABOVE MINIMUM");
ok(el("check-result").innerHTML.indexOf("Rs 862 above") !== -1, "the checker names Rs 862 above");
el("check-rate").value = "1500";
fire("check-rate", "input");
ok(el("cut-result").innerHTML.indexOf("RS 1,200") !== -1, "the cut result says the worker gets Rs 1,200 a day");
ok(el("cut-result").innerHTML.indexOf("RS 1,500") !== -1, "the cut result says Rs 1,500 lost in the week");
ok(el("cut-result").innerHTML.indexOf("Rs 7,500") !== -1, "the cut result names the Rs 7,500 quoted week");
ok(el("cut-result").innerHTML.indexOf("Rs 6,000") !== -1, "the cut result names the Rs 6,000 the worker gets");
// Change the cut: quoted 2400, cut 300, 5 days.
el("cut-quoted").value = "2400";
fire("cut-quoted", "input");
ok(el("cut-result").innerHTML.indexOf("RS 2,100") !== -1, "mason Rs 2,400 minus Rs 300 is Rs 2,100 a day");
el("cut-quoted").value = "1500";
fire("cut-quoted", "input");
ok(el("cut-result").innerHTML.indexOf("RS 1,500") !== -1, "restoring the quoted rate restores Rs 1,500 lost");
ok(el("week-result").innerHTML.indexOf("RS 12,000") !== -1, "the week result names Rs 12,000 for a 5-day mason week");
ok(el("week-result").innerHTML.indexOf("5 days x Rs 2,400") !== -1, "the week result shows 5 days x Rs 2,400");
el("week-days").value = "6";
fire("week-days", "input");
ok(el("week-result").innerHTML.indexOf("RS 14,400") !== -1, "6 days x Rs 2,400 is Rs 14,400");
el("week-days").value = "5";
fire("week-days", "input");
ok(el("week-result").innerHTML.indexOf("RS 12,000") !== -1, "5 days restores Rs 12,000");

// 3. My Work: MZD-2026-4812 renders, 6 stages, Rs 7,200 owed, due 5 Dec.
fire("tab-work", "click");
eq(el("section-work").style.display, "block", "work section shows on tab click");
eq(el("section-checker").style.display, "none", "checker section hides on tab click");
ok(el("booking-result").innerHTML.indexOf("MZD-2026-4812") !== -1, "the result names MZD-2026-4812");
ok(el("booking-result").innerHTML.indexOf("MUHAMMAD RAMZAN") !== -1, "the result names Muhammad Ramzan");
ok(el("booking-result").innerHTML.indexOf("Gulberg III") !== -1, "the result names Gulberg III");
ok(el("booking-result").innerHTML.indexOf("Rs 7,200") !== -1, "the result names Rs 7,200");
ok(el("booking-progress").innerHTML.indexOf("PAID RS 0 OF RS 7,200") !== -1, "the progress says paid Rs 0 of Rs 7,200");
ok(el("booking-progress").innerHTML.indexOf("RS 7,200 OWED") !== -1, "the progress says Rs 7,200 owed");
ok(el("booking-progress").innerHTML.indexOf("5 Dec 2026") !== -1, "the progress says the balance is due 5 Dec 2026");
ok(el("booking-progress").innerHTML.indexOf("1 day") !== -1, "the progress says the balance is due in 1 day");
eq(el("booking-timeline").children.length, 6, "the timeline renders 6 stages");
ok(el("booking-timeline").children[0].innerHTML.indexOf("Posted") !== -1, "stage 1 is Posted");
ok(el("booking-timeline").children[0].innerHTML.indexOf("DONE") !== -1, "stage 1 is done");
ok(el("booking-timeline").children[3].innerHTML.indexOf("4 days worked") !== -1, "stage 4 is 4 days worked");
ok(el("booking-timeline").children[4].innerHTML.indexOf("Payment due") !== -1, "stage 5 is the payment due");
ok(el("booking-timeline").children[4].innerHTML.indexOf("NOW") !== -1, "stage 5 is current");
ok(el("booking-timeline").children[4].innerHTML.indexOf("5 Dec 2026") !== -1, "stage 5 is due 5 Dec 2026");
ok(el("booking-timeline").children[5].innerHTML.indexOf("Paid in full") !== -1, "stage 6 is Paid in full");
ok(el("booking-timeline").children[5].innerHTML.indexOf("NEXT") !== -1, "stage 6 is next");
ok(el("booking-summary").textContent.indexOf("4 of 6 stages done") !== -1, "the summary says 4 of 6 stages done");
ok(el("booking-summary").textContent.indexOf("67%") !== -1, "the summary says 67%");
ok(el("receipts-summary").textContent.indexOf("Rs 7,200 owed") !== -1, "no receipts yet means Rs 7,200 owed");
// Lowercase + bare-number lookup.
el("booking-search").value = "mzd-2026-4812";
fire("booking-btn", "click");
ok(el("booking-result").innerHTML.indexOf("MZD-2026-4812") !== -1, "lowercase lookup finds MZD-2026-4812");
el("booking-search").value = "2026-4812";
fire("booking-btn", "click");
ok(el("booking-progress").innerHTML.indexOf("RS 7,200") !== -1, "bare-number lookup finds the Rs 7,200 total");
// Not found.
el("booking-search").value = "MZD-2026-9999";
fire("booking-btn", "click");
ok(el("booking-result").innerHTML.indexOf("NO WORK FOUND") !== -1, "an unknown number is not found");
eq(el("booking-timeline").children.length, 0, "no timeline renders for an unknown number");
// Sample button restores the booking.
fire("sample-booking", "click");
eq(el("booking-search").value, "MZD-2026-4812", "sample button fills MZD-2026-4812");
ok(el("booking-progress").innerHTML.indexOf("RS 7,200") !== -1, "sample button restores the Rs 7,200 total");

// 4. Receipt recording updates paid and owed.
el("receipt-amount").value = "3600";
el("receipt-date").value = "2026-12-05";
fire("receipt-btn", "click");
ok(el("booking-progress").innerHTML.indexOf("PAID RS 3,600 OF RS 7,200") !== -1, "after a Rs 3,600 receipt, paid is Rs 3,600 of Rs 7,200");
ok(el("booking-progress").innerHTML.indexOf("RS 3,600 OWED") !== -1, "after a Rs 3,600 receipt, Rs 3,600 is owed");
eq(el("receipts-list").children.length, 1, "one receipt is listed");
ok(el("receipts-list").children[0].innerHTML.indexOf("Rs 3,600") !== -1, "the receipt lists Rs 3,600");
ok(el("receipts-summary").textContent.indexOf("1 receipt recorded") !== -1, "the summary says 1 receipt recorded");
ok((store["mazdoorpak-receipts"] || "").indexOf("3600") !== -1, "receipts persist in localStorage");
el("receipt-amount").value = "3600";
el("receipt-date").value = "2026-12-06";
fire("receipt-btn", "click");
ok(el("booking-progress").innerHTML.indexOf("PAID RS 7,200 OF RS 7,200") !== -1, "after two Rs 3,600 receipts, paid is Rs 7,200 of Rs 7,200");
ok(el("booking-progress").innerHTML.indexOf("RS 0 OWED") !== -1, "after two receipts, Rs 0 is owed");
eq(el("receipts-list").children.length, 2, "two receipts are listed");
// Invalid receipt is rejected.
el("receipt-amount").value = "0";
fire("receipt-btn", "click");
ok(el("receipt-msg").textContent.indexOf("above Rs 0") !== -1, "a Rs 0 receipt is rejected");
eq(el("receipts-list").children.length, 2, "a rejected receipt is not listed");

// 5. Before-you-start checklist: 6 checks, localStorage ticks.
eq(el("checklist-list").children.length, 6, "checklist renders 6 checks");
ok(el("checklist-list").children[0].children[1].textContent.indexOf("Rate agreed in writing") !== -1, "check 1 is the written rate");
ok(el("checklist-list").children[1].children[1].textContent.indexOf("Thekedar cut named") !== -1, "check 2 is the thekedar cut");
ok(el("checklist-list").children[2].children[1].textContent.indexOf("Pay day written down") !== -1, "check 3 is the pay day");
ok(el("checklist-list").children[3].children[1].textContent.indexOf("Employer name and number") !== -1, "check 4 is the employer details");
ok(el("checklist-list").children[4].children[1].textContent.indexOf("Receipt for every payment") !== -1, "check 5 is the receipt");
ok(el("checklist-list").children[5].children[1].textContent.indexOf("Know the minimum wage") !== -1, "check 6 is the minimum wage");
ok(el("checklist-progress").textContent.indexOf("0 of 6 checked") !== -1, "the checklist starts at 0 of 6 checked");
// Tick two, then all six.
function tickCheck(i) {
  var item = el("checklist-list").children[i];
  item.children[0].checked = true;
  fireEl(item.children[0], "change");
}
tickCheck(0); tickCheck(2);
ok(el("checklist-progress").textContent.indexOf("2 of 6 checked") !== -1, "two checks ticked is 2 of 6 checked");
ok((store["mazdoorpak-checklist"] || "").indexOf("rate-written") !== -1, "checklist ticks persist in localStorage");
tickCheck(1); tickCheck(3); tickCheck(4); tickCheck(5);
ok(el("checklist-progress").textContent.indexOf("6 of 6 checked") !== -1, "six checks ticked is 6 of 6 checked");
ok(el("checklist-progress").textContent.indexOf("all six checks done") !== -1, "all six checks done shows the written-rate line");

// 6. Spotter: 8 quiz statements, 8 flags, 5 rights, quiz scoring.
fire("tab-spotter", "click");
eq(el("section-spotter").style.display, "block", "spotter section shows on tab click");
eq(el("quiz-list").children.length, 8, "quiz renders 8 statements");
eq(el("flags-list").children.length, 8, "flags list renders 8 flags");
eq(el("rights-strip").children.length, 5, "rights strip renders 5 rights");
ok(el("flags-list").children[0].innerHTML.indexOf("Advance fee") !== -1, "red flag 1 names the advance fee");
ok(el("flags-list").children[1].innerHTML.indexOf("No written rate") !== -1, "red flag 2 names no written rate");
ok(el("flags-list").children[2].innerHTML.indexOf("No name") !== -1, "red flag 3 names no name, no number");
ok(el("flags-list").children[3].innerHTML.indexOf("kal") !== -1, "red flag 4 names 'kal'");
ok(el("flags-list").children[4].innerHTML.indexOf("Thekedar keeps the cut") !== -1, "red flag 5 names the hidden cut");
ok(el("flags-list").children[5].innerHTML.indexOf("abroad") !== -1, "red flag 6 names a job abroad");
ok(el("flags-list").children[6].innerHTML.indexOf("CNIC") !== -1, "red flag 7 names the CNIC");
ok(el("flags-list").children[7].innerHTML.indexOf("Cash only") !== -1, "red flag 8 names cash only");
ok(el("rights-strip").children[0].innerHTML.indexOf("Rs 40,000") !== -1, "right 1 names Rs 40,000 a month");
ok(el("rights-strip").children[1].innerHTML.indexOf("8-hour") !== -1, "right 2 names the 8-hour day");
ok(el("rights-strip").children[4].innerHTML.indexOf("CNIC") !== -1, "right 5 names the CNIC");
// children of each question: [text, True button, False button, reason]
function answerQuiz(i, choice) {
  var q = el("quiz-list").children[i];
  fireEl(q.children[choice === "true" ? 1 : 2], "click");
}
answerQuiz(0, "false"); answerQuiz(1, "false"); answerQuiz(2, "false");
answerQuiz(3, "false"); answerQuiz(4, "false"); answerQuiz(5, "false");
answerQuiz(6, "false"); answerQuiz(7, "true");
fire("quiz-btn", "click");
ok(el("quiz-result").innerHTML.indexOf("8 OF 8 RIGHT") !== -1, "all eight quiz answers right scores 8 of 8");
ok((store["mazdoorpak-quiz"] || "").indexOf("registration-fee") !== -1, "quiz answers persist in localStorage");

// 7. Reset restores the canonical defaults.
fire("reset-demo", "click");
eq(el("section-board").style.display, "block", "reset returns to the board tab");
eq(el("board-jobs").children.length, 8, "reset restores 8 jobs");
ok(el("board-jobs").children[2].innerHTML.indexOf("BELOW MINIMUM") !== -1, "reset restores the helper BELOW MINIMUM warning");
eq(el("booking-search").value, "MZD-2026-4812", "reset restores the booking search value");
eq(el("check-rate").value, "1500", "reset restores the quoted rate of 1500");
eq(el("cut-quoted").value, "1500", "reset restores the cut quoted rate of 1500");
eq(el("week-days").value, "5", "reset restores 5 week days");
ok(el("checklist-progress").textContent.indexOf("0 of 6 checked") !== -1, "reset restores 0 of 6 checked");
ok(el("booking-progress").innerHTML.indexOf("PAID RS 0 OF RS 7,200") !== -1, "reset restores paid Rs 0 of Rs 7,200");
eq(el("receipts-list").children.length, 0, "reset clears the receipts");

console.log("\n" + n + " DOM assertions passed.");
