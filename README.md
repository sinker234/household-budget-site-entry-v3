# household-budget-site-entry-v3

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/sinker234/household-budget-site-entry-v3/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/sinker234/household-budget-site-entry-v3/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Home Ledger — a household budget site for the Rivera household (Maya, Tom and Sofia), built for make.fun's "Make the best household budget site" bounty. Eight sections, each reached by a link: Dashboard, Transactions, Budgets, Bills, Savings, Planner, Reports and Settings. Every figure is worked out from the same November 2026 record — $7,900 of income from 4 sources, $7,080 of spending across 92 transactions in 13 categories, $1,200 saved, $820 surplus — so the dashboard totals, the budget bars, the planner and the reports can never disagree. Fifteen recurring bills ($3,430 a month, all paid for November — every bill's November payment is a transaction in the ledger), with a bill-reminder strip on the dashboard and the Bills page for the $2,817 due in the next 7 days; eight savings goals ($24,005 saved toward $71,200); three debts in a payoff planner that simulates the household's own balances, APRs and payments month by month (car loan $4,800 at 6.9%, credit card $1,240 at 21.9%, store card $320 at 18.9%; debt-free in 27 months at minimums, 19 months with an extra $100 a month, saving $317 of interest); and a twenty-four-month history where every month balances (income − spending = saved), with a year-in-review table comparing the last twelve months with the twelve before them, plus a weekly spending breakdown that splits each week into fixed bills and everything else. Charts are hand-drawn inline SVG (no libraries, no network): a twelve-month income-vs-spending-vs-saved bar chart, a category spending donut, and a stacked weekly spending chart. Every control works: add, edit and delete transactions, filter and sort the ledger, change any budget, mark bills paid, contribute to a goal, try an extra debt payment, export the month as CSV, switch theme, reset the data — all saved in the browser, with no network requests at all. Static files under app/, no build step, works on desktop and on a phone.

## Run it

```sh
node --version  # 22.18 or later
node serve.ts   # serves app/ on http://localhost:8080
```

Then open http://localhost:8080 in a desktop browser. `main.ts` hands the site in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=1c94brae&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
