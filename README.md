# MazdoorPak — Daily-Wage Work Finder (UX Concept)

MazdoorPak finds daily-wage work, checks the rate against the Punjab minimum wage, shows what the thekedar keeps, and tracks whether the wage was actually paid — before the worker lifts a brick. Pakistan's daily-wage workers — masons, helpers, plumbers, electricians, painters, loaders — find work by standing at a chowk at dawn or through a thekedar who takes a cut. No published daily rates: a mason gets Rs 1,800 one day and Rs 1,200 the next for the same work. Wages go unpaid at dusk — "kal aana" — with no record of who owes what. December–January is the slowest season: construction slows, work dries up, families borrow for food.

Live demo: https://abbasmomand98-jpg.github.io/mazdoorpak-daily-wage-finder/
Code: https://github.com/abbasmomand98-jpg/mazdoorpak-daily-wage-finder

## What it does

- **Work Board** — search and filter 8 sample jobs by trade, city and verified status. A mason building a house in Gulberg III, Lahore, gets Rs 2,400 a day, 2.1 km away, verified, 4 days. A helper loading in Badami Bagh, Lahore, gets Rs 1,500 a day — Rs 38 below the Punjab minimum of Rs 1,538 a day, so the job carries a BELOW MINIMUM warning. It also shows the Lahore daily rates for all 6 trades (mason Rs 2,400, helper Rs 1,500, plumber Rs 2,600, electrician Rs 2,800, painter Rs 2,200, loader Rs 1,600) and the full 6-trade x 6-city rate table — Lahore, Karachi, Islamabad, Peshawar, Rawalpindi, Quetta.
- **Wage Checker** — type the rate you were quoted and see it against the Punjab minimum of Rs 1,538 a day: a mason at Rs 2,400 is Rs 862 above minimum; a helper at Rs 1,500 is Rs 38 below minimum. The thekedar-cut calculator shows what you actually take home: quoted Rs 1,500 a day, thekedar keeps Rs 300, you get Rs 1,200 — Rs 7,500 quoted in a 5-day week, Rs 6,000 to you, Rs 1,500 gone. And the weekly earnings: 5 days x mason Rs 2,400 = Rs 12,000.
- **My Work** — look up booking MZD-2026-4812 and follow all 6 stages: posted, accepted, work started, 4 days worked, payment due, paid in full — 4 of 6 done, 67%. Muhammad Ramzan, mason, worked 4 days on a house in Gulberg III, Lahore, 1–4 Dec 2026, at an agreed Rs 1,800 a day: total Rs 7,200, paid Rs 0, owed Rs 7,200, balance due 5 Dec 2026. Record a payment — any amount, any day — and the paid and owed totals update; receipts are saved in your browser. It also carries the before-you-start checklist — 6 checks, saved in your browser.
- **Spotter** — an 8-statement true-or-false quiz on the traps every daily-wage worker should know (an advance fee before any work, no written rate, no name or number, "kal aana" every evening, a hidden thekedar cut, an advance for a job abroad, a CNIC kept as security, cash with no receipt), plus the full list of 8 red flags and a rights strip: Punjab minimum wage Rs 40,000 a month = Rs 1,538 a day, an 8-hour day, a written rate, a receipt for every payment, your CNIC stays with you.

## How it works

Open `index.html` in a browser — no build step, no server, no framework. The page is split into small files that each do one job, so it is easy to read and to change:

- `data.js` holds every figure: the persona, the minimum-wage figures, the 6 trades, the city rate table, the 8 jobs, the sample booking, the before-you-start checklist, the quiz statements, the red flags and the rights strip. Change a number here and the whole demo follows it.
- `logic.js` holds the rules with no DOM in it: the wage check against the Punjab minimum, the thekedar cut, weekly earnings, the city rate lookup, the job filters, date maths for the balance due and the work days, booking lookup and progress, receipts maths, the quiz score and the checklist progress. Because it has no DOM, `test.js` can run it in Node.
- `app.js` only wires the page: it reads the inputs, calls `logic.js`, and writes the results into the page. It also saves your quiz answers, checklist ticks and receipts in `localStorage`, so they are still there when you come back.
- `style.css` holds the look: brick on a warm cream base, hi-vis amber as the accent, generous whitespace.

The wage maths is the quoted rate first, then the minimum: the Punjab minimum is Rs 40,000 a month over 26 working days, which is Rs 1,538 a day (Rs 1,538.46). A mason at Rs 2,400 is Rs 862 above; a helper at Rs 1,500 is Rs 38 below. The thekedar cut is quoted minus kept: Rs 1,500 minus Rs 300 is Rs 1,200 a day, and over 5 days that is Rs 7,500 quoted, Rs 6,000 to the worker, Rs 1,500 lost. The booking total is days times the agreed rate: 4 days x Rs 1,800 = Rs 7,200, and with Rs 0 paid, Rs 7,200 is owed. The balance is due 1 day after today (4 Dec 2026 + 1 day = 5 Dec 2026), worked out with plain UTC dates.

## What you can learn from this project

- **A verdict, not just a number.** `checkWage()` in `logic.js` takes a quoted daily rate and the Punjab minimum and returns the difference in rupees and a plain ABOVE MINIMUM or BELOW MINIMUM verdict — the pattern for any check where a number has to be judged against a legal floor.
- **Showing the hidden cut.** `thekedarCut()` takes the quoted rate, the cut and the days and returns what the worker actually gets per day and over the week — Rs 1,500 lost in a 5-day week is a number a worker can feel.
- **A filter that composes.** `filterJobs()` layers trade, city, verified-only and a text search, so each filter narrows the same list — the pattern for any board where the user has to find the one job that fits.
- **Receipts that change the totals.** `paymentProgress()` adds every recorded receipt to the paid figure and recomputes what is owed, so the booking is a living record, not a fixed picture.
- **Date maths without a library.** `addDays()` and `daysBetween()` use plain UTC dates, so the balance due date and the days until it are always right.
- **Keeping logic out of the page.** All the rules live in `logic.js` with no DOM, so `test.js` checks every canonical figure in Node without opening a browser, and `dom-smoke.js` drives the page through a tiny fake DOM. That split — data, logic, wiring — is the pattern to copy for your own local problem.
- **Honesty in a demo.** Every person, rate, job post, booking number and date is labelled SAMPLE, and the minimum-wage figures and the market rate bands are marked as indicative 2026 facts, not quotes. A demo that says what is real and what is invented is one people can trust.

## Try it

1. Open the **Work Board** and see all 8 jobs — then filter to masons only (3 jobs) or verified only (5 jobs), and notice the helper job in Badami Bagh carrying the BELOW MINIMUM warning at Rs 1,500 a day.
2. Open the **Wage Checker**, type Rs 1,500 and see Rs 38 below minimum — then type Rs 2,400 and see Rs 862 above. Change the thekedar cut and watch the week's lost pay move.
3. Open **My Work**, type `MZD-2026-4812`, and see the 6 stages — 4 of 6 done, Rs 0 paid of Rs 7,200, Rs 7,200 owed, balance due 5 Dec 2026. Record a payment of Rs 3,600 and watch paid become Rs 3,600 and owed drop to Rs 3,600.
4. Open the **Spotter**, answer all eight statements — 8 of 8 right means you know the traps before anyone asks you for a registration fee.

## Honesty note

All people, rates, job posts, booking numbers and dates are SAMPLE data invented for this UX concept demo — they are NOT real jobs. The Punjab minimum-wage figure (Rs 40,000 a month, notified 8 Sep 2025, effective 1 Jul 2025; Rs 1,538 a day for 26 working days), the federal/ICT figure (Rs 40,700 a month, Rs 1,565 a day) and the Sindh figure (Rs 43,000 a month, Rs 1,654 a day) and the market rate bands (grounded in PBS Oct/Nov 2026 city figures — mason Rs 2,461, helper Rs 1,747, painter Rs 2,247, plumber Rs 2,037 — and GharTrust Nov 2026 ranges) are indicative 2026 facts, not quotes from any employer. The persona, Muhammad Ramzan, is an illustrative proto-persona — a design hypothesis, not an interviewed participant. Always get the rate, the thekedar's cut and the pay day in writing from the employer you work for.

## Fork it

Fork this repo and adapt the pattern to your own local problem: change the trades in `data.js` to the work near you, swap the sample booking for your own, or rebuild the spotter for another pressure — fake job offers, fake prize draws, fake rentals. The check-against-a-floor pattern works anywhere a quoted rate hides a cut and someone is telling you "kal aana". If you build it, share the demo link — and tell us what you changed.

---

MazdoorPak is an unofficial UX concept by Muhammad Abbas Khan — not an employer, not a labour office, and not affiliated with any employer, thekedar or government office named here. Available for new projects: abbasmomand98@gmail.com
