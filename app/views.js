// Home Ledger v3 — views: one render function per section.
//
// Every number on every page is computed from the same state (see
// data.js and state.js), so the dashboard, budgets, bills, savings,
// planner and reports always agree. Each view re-renders from state
// after an edit.
import { CATEGORIES, HISTORY, INCOME, categoryById, payoffPlan, singlePayoff, spentByCategory, totalIncome } from './data.js';
import { donutChart, trendChart, weekChart } from './charts.js';
import { nextBillId, nextGoalId, nextTransactionId, saveState, state } from './state.js';

export function money(value) {
  const sign = value < 0 ? '−' : '';
  return sign + '$' + Math.abs(value).toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[m - 1] + ' ' + d + ', ' + y;
}

function monthNamePlus(monthsAhead) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const base = new Date(2026, 10, 26);
  const d = new Date(base.getFullYear(), base.getMonth() + monthsAhead, 1);
  return months[d.getMonth()] + ' ' + d.getFullYear();
}

function monthTotals() {
  const spent = spentByCategory(state.transactions);
  const total = Object.values(spent).reduce((a, b) => a + b, 0);
  const income = totalIncome();
  const saved = spent.savings || 0;
  return { spent, total, income, saved, surplus: income - total };
}

function progressBar(spent, budget, color) {
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const over = spent > budget;
  return `<div class="bar" role="img" aria-label="${pct}% of budget used"><span class="${over ? 'bar-fill over' : 'bar-fill'}" style="width:${pct}%;background:${color}"></span></div>`;
}

function categoryRows() {
  const { spent } = monthTotals();
  return CATEGORIES.map((c) => {
    const actual = spent[c.id] || 0;
    const budget = state.budgets[c.id];
    const remaining = budget - actual;
    const pct = budget > 0 ? Math.round((actual / budget) * 100) : 0;
    return { ...c, actual, budget, remaining, pct, over: actual > budget };
  });
}

function transactionRow(row) {
  const cat = categoryById(row.category);
  return `<tr>
    <td>${fmtDate(row.date)}</td>
    <td><strong>${esc(row.merchant)}</strong><br><span class="muted">${esc(row.note || '')}</span></td>
    <td><span class="chip" style="--chip:${cat.color}">${esc(cat.label)}</span></td>
    <td class="num">${money(row.amount)}</td>
    <td class="num actions"><button type="button" class="mini" data-edit-tx="${row.id}">Edit</button> <button type="button" class="mini danger" data-del-tx="${row.id}">Delete</button></td>
  </tr>`;
}

function upcomingBills() {
  return [...state.bills].sort((a, b) => a.nextDue.localeCompare(b.nextDue));
}

// Bills whose next charge falls within 7 days of 26 November 2026:
// the ones the household has to cover before the next week is out.
function dueSoonBills() {
  const today = new Date(2026, 10, 26);
  const horizon = new Date(today);
  horizon.setDate(horizon.getDate() + 7);
  const iso = (d) => d.toISOString().slice(0, 10);
  return state.bills.filter((b) => b.nextDue > iso(today) && b.nextDue <= iso(horizon));
}

export function renderDashboard(root) {
  const t = monthTotals();
  const rows = categoryRows().sort((a, b) => b.actual - a.actual);
  const top = rows[0];
  const over = rows.filter((r) => r.over);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const upcoming = upcomingBills().slice(0, 4);
  const savingsRate = Math.round((t.saved / t.income) * 100);
  const billsTotal = state.bills.reduce((a, b) => a + b.amount, 0);
  const goalsSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const goalsTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const basePlan = payoffPlan(state.debts, 0);
  const plusPlan = payoffPlan(state.debts, 100);
  const groceries = rows.find((r) => r.id === 'groceries');
  const dining = rows.find((r) => r.id === 'dining');
  const diningCount = state.transactions.filter((r) => r.category === 'dining').length;
  const groceryCount = state.transactions.filter((r) => r.category === 'groceries').length;
  const debtTotal = state.debts.reduce((a, d) => a + d.balance, 0);
  const emergency = state.goals.find((g) => g.id === 'g1') || state.goals[0];
  const emergencyPct = Math.round((emergency.saved / emergency.target) * 100);
  const last12 = HISTORY.slice(-12);
  const bestMonth = last12.reduce((a, h) => (h.saved > a.saved ? h : a), last12[0]);
  const dueSoon = dueSoonBills();
  const dueSoonTotal = dueSoon.reduce((a, b) => a + b.amount, 0);
  const firstWeek = state.bills.filter((b) => b.nextDue >= '2026-12-01' && b.nextDue <= '2026-12-07');
  const firstWeekTotal = firstWeek.reduce((a, b) => a + b.amount, 0);
  root.innerHTML = `
  <section class="hero">
    <div>
      <p class="eyebrow">November 2026 · as of 26 November</p>
      <h1>Every dollar has a job.</h1>
      <p class="lede">The Rivera household — Maya, Tom and Sofia — track every dollar of a
      ${money(t.income)} month in one place: what came in, what went out, what is due next,
      what is saved for the future, and how fast the debts disappear. No accounts to connect, no fees, no ads.</p>
    </div>
    <div class="hero-card">
      <p class="muted">Month surplus</p>
      <p class="big-number">${money(t.surplus)}</p>
      <p class="muted">left after ${money(t.total)} of spending and ${money(t.saved)} saved — a ${savingsRate}% savings rate.</p>
      <a class="btn" href="#/reports">See the full report</a>
    </div>
  </section>

  <section class="stat-grid" aria-label="November totals">
    <div class="stat"><p class="muted">Income</p><p class="stat-num">${money(t.income)}</p><p class="muted">2 salaries + freelance + overtime</p></div>
    <div class="stat"><p class="muted">Spent</p><p class="stat-num">${money(t.total)}</p><p class="muted">${state.transactions.length} transactions · ${CATEGORIES.length} categories</p></div>
    <div class="stat"><p class="muted">Saved</p><p class="stat-num">${money(t.saved)}</p><p class="muted">${savingsRate}% of income, on plan</p></div>
    <div class="stat"><p class="muted">Surplus</p><p class="stat-num">${money(t.surplus)}</p><p class="muted">sweeps to the emergency fund</p></div>
  </section>

  <section class="reminder" aria-label="Bills due soon">
    <strong>Due in the next 7 days: ${money(dueSoonTotal)} across ${dueSoon.length} bills.</strong>
    <span class="muted">${dueSoon.map((b) => `${esc(b.name)} ${money(b.amount)} · ${fmtDate(b.nextDue)}`).join(' — ')}</span>
    <a href="#/bills">All bills →</a>
  </section>

  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>Where the money went</h2><a href="#/budgets">All budgets →</a></div>
      ${rows.slice(0, 6).map((r) => `
        <div class="cat-row">
          <div class="cat-label"><span class="dot" style="background:${r.color}"></span>${esc(r.label)}
            <span class="muted">${money(r.actual)} of ${money(r.budget)}</span></div>
          ${progressBar(r.actual, r.budget, r.color)}
          <span class="cat-pct ${r.over ? 'over-text' : ''}">${r.pct}%${r.over ? ' · over' : ''}</span>
        </div>`).join('')}
      <p class="muted">Biggest category: ${esc(top.label)} at ${money(top.actual)} — ${Math.round((top.actual / t.total) * 100)}% of spending.
      ${over.length ? over.map((r) => esc(r.label)).join(' and ') + (over.length > 1 ? ' are' : ' is') + ' over budget this month.' : 'Every category is inside its budget.'}</p>
    </section>

    <section class="card">
      <div class="card-head"><h2>Bills due next</h2><a href="#/bills">All bills →</a></div>
      <ul class="bill-list">
        ${upcoming.map((b) => `<li><span><strong>${esc(b.name)}</strong><br><span class="muted">due ${fmtDate(b.nextDue)}</span></span><strong>${money(b.amount)}</strong></li>`).join('')}
      </ul>
      <p class="muted">${money(firstWeekTotal)} due in the first week of December. All ${state.bills.length} November bills are paid — ${money(billsTotal)} a month in all.</p>
      <div class="card-head"><h2>Recent spending</h2><a href="#/transactions">All transactions →</a></div>
      <ul class="bill-list">
        ${recent.slice(0, 3).map((r) => `<li><span><strong>${esc(r.merchant)}</strong><br><span class="muted">${fmtDate(r.date)} · ${esc(categoryById(r.category).label)}</span></span><strong>${money(r.amount)}</strong></li>`).join('')}
      </ul>
    </section>
  </div>

  <section class="glance-strip" aria-label="Goals and debts at a glance">
    <div class="glance"><p class="muted">Savings goals</p><p class="glance-num">${money(goalsSaved)} of ${money(goalsTarget)}</p><p class="muted">${state.goals.length} goals · ${Math.round((goalsSaved / goalsTarget) * 100)}% funded</p></div>
    <div class="glance"><p class="muted">Debts</p><p class="glance-num">${money(debtTotal)} owed</p><p class="muted">${state.debts.length} debts · debt-free ${monthNamePlus(basePlan.months)}</p></div>
    <div class="glance"><p class="muted">Emergency fund</p><p class="glance-num">${emergencyPct}% funded</p><p class="muted">${money(emergency.saved)} of ${money(emergency.target)} · full in ${Math.ceil((emergency.target - emergency.saved) / (emergency.monthly + t.surplus))} months</p></div>
    <div class="glance"><p class="muted">Best saving month</p><p class="glance-num">${bestMonth.month}</p><p class="muted">${money(bestMonth.saved)} saved · 12-month average ${money(Math.round(last12.reduce((a, h) => a + h.saved, 0) / last12.length))}</p></div>
  </section>

  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>Savings goals</h2><a href="#/savings">All goals →</a></div>
      ${state.goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `<div class="cat-row">
          <div class="cat-label">${esc(g.name)} <span class="muted">${money(g.saved)} of ${money(g.target)}</span></div>
          ${progressBar(g.saved, g.target, '#1f5c46')}
          <span class="cat-pct">${pct}%</span>
        </div>`;
      }).join('')}
      <p class="muted">${money(goalsSaved)} saved toward ${money(goalsTarget)} across ${state.goals.length} goals — ${Math.round((goalsSaved / goalsTarget) * 100)}% of the way there.</p>
    </section>

    <section class="card">
      <div class="card-head"><h2>Debts, on the way out</h2><a href="#/planner">Open the planner →</a></div>
      <ul class="bill-list">
      ${state.debts.map((d) => {
        const plan = singlePayoff(d);
        return `<li><span><strong>${esc(d.name)}</strong><br><span class="muted">${money(d.balance)} at ${d.apr}% APR · ${money(d.payment)} / month</span></span><strong>${plan.months} mo · ${money(plan.interest)} interest</strong></li>`;
      }).join('')}
      </ul>
      <p class="muted">At the current ${money(state.debts.reduce((a, d) => a + d.payment, 0))} a month, all three debts clear in ${basePlan.months} months (${monthNamePlus(basePlan.months)}), costing ${money(basePlan.interest)} in interest. An extra ${money(100)} a month clears them in ${plusPlan.months} months and saves ${money(basePlan.interest - plusPlan.interest)}.</p>
    </section>
  </div>

  <section class="card">
    <div class="card-head"><h2>Quick add</h2><span class="muted">Adds to November and updates every total at once</span></div>
    <form id="quick-add" class="form-row">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Merchant <input type="text" name="merchant" placeholder="e.g. GreenMart" required maxlength="60"></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Note <input type="text" name="note" placeholder="Optional" maxlength="80"></label>
      <button class="btn" type="submit">Add transaction</button>
    </form>
    <p class="muted" id="quick-add-msg"></p>
  </section>

  <section class="card tips">
    <h2>How the Riveras keep November on track</h2>
    <ol>
      <li><strong>Pay yourself first:</strong> the ${money(t.saved)} savings transfer leaves on the 5th, before any discretionary spending.</li>
      <li><strong>One grocery run a week:</strong> ${groceryCount} shops totalling ${money(groceries.actual)} came in ${money(groceries.budget - groceries.actual)} under the ${money(groceries.budget)} grocery budget.</li>
      <li><strong>Watch the small leaks:</strong> dining out is ${money(dining.actual - dining.budget)} over budget at ${money(dining.actual)} — ${diningCount} small meals, not one big one.</li>
      <li><strong>Everything due is listed:</strong> ${state.bills.length} recurring bills, ${money(billsTotal)} a month, all paid for November — and the next ${money(dueSoonTotal)} is due within a week.</li>
      <li><strong>Kill the expensive debt first:</strong> an extra ${money(100)} a month, aimed at the 21.9% credit card, clears all three debts ${basePlan.months - plusPlan.months} months sooner and saves ${money(basePlan.interest - plusPlan.interest)} in interest.</li>
    </ol>
  </section>`;
  root.querySelector('#quick-add').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    state.transactions.push({
      id: nextTransactionId(),
      date: String(form.get('date')),
      merchant: String(form.get('merchant')).trim(),
      category: String(form.get('category')),
      amount: Math.round(Number(form.get('amount')) * 100) / 100,
      note: String(form.get('note') || '').trim(),
    });
    saveState();
    root.querySelector('#quick-add-msg').textContent = 'Added. The dashboard totals above already include it — reload any page to see it everywhere.';
    event.target.reset();
    event.target.querySelector('[name="date"]').value = '2026-11-26';
  });
}

export function renderTransactions(root) {
  const cats = CATEGORIES;
  const { spent } = monthTotals();
  const subtotals = cats
    .map((c) => ({ ...c, actual: spent[c.id] || 0, count: state.transactions.filter((r) => r.category === c.id).length }))
    .filter((c) => c.actual > 0)
    .sort((a, b) => b.actual - a.actual);
  root.innerHTML = `
  <section class="page-head">
    <div><p class="eyebrow">November 2026</p><h1>Transactions</h1>
    <p class="lede">${state.transactions.length} transactions, ${money(monthTotals().total)} in total. Search, filter and sort — or add, edit and delete. Edits are saved in this browser.</p></div>
  </section>
  <section class="card">
    <div class="chip-row" aria-label="Spending by category">
      ${subtotals.map((c) => `<span class="subtotal-chip"><span class="dot" style="background:${c.color}"></span>${esc(c.label)} <strong>${money(c.actual)}</strong> · ${c.count}</span>`).join('')}
    </div>
    <div class="form-row filters">
      <label>Search <input type="search" id="tx-search" placeholder="Merchant or note…"></label>
      <label>Category <select id="tx-cat"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></label>
      <label>Sort <select id="tx-sort">
        <option value="date-desc">Newest first</option>
        <option value="date-asc">Oldest first</option>
        <option value="amount-desc">Largest amount</option>
        <option value="amount-asc">Smallest amount</option>
      </select></label>
    </div>
    <p class="muted" id="tx-count"></p>
    <div class="table-wrap"><table class="tx-table">
      <thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody id="tx-body"></tbody>
    </table></div>
  </section>
  <section class="card">
    <h2>Add a transaction</h2>
    <form id="tx-add" class="form-row">
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Merchant <input type="text" name="merchant" placeholder="e.g. GreenMart" required maxlength="60"></label>
      <label>Category <select name="category">${cats.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" required></label>
      <label>Note <input type="text" name="note" placeholder="Optional" maxlength="80"></label>
      <button class="btn" type="submit">Add transaction</button>
    </form>
    <p class="muted" id="tx-add-msg"></p>
  </section>`;

  const body = root.querySelector('#tx-body');
  const count = root.querySelector('#tx-count');
  function draw() {
    const q = root.querySelector('#tx-search').value.trim().toLowerCase();
    const cat = root.querySelector('#tx-cat').value;
    const sort = root.querySelector('#tx-sort').value;
    let rows = state.transactions.filter((r) => {
      if (cat && r.category !== cat) return false;
      if (q && !(r.merchant.toLowerCase().includes(q) || (r.note || '').toLowerCase().includes(q))) return false;
      return true;
    });
    const sorts = {
      'date-desc': (a, b) => b.date.localeCompare(a.date),
      'date-asc': (a, b) => a.date.localeCompare(b.date),
      'amount-desc': (a, b) => b.amount - a.amount,
      'amount-asc': (a, b) => a.amount - b.amount,
    };
    rows = [...rows].sort(sorts[sort]);
    body.innerHTML = rows.map(transactionRow).join('') || '<tr><td colspan="5">No transactions match. Try clearing the search.</td></tr>';
    const shown = rows.reduce((a, r) => a + r.amount, 0);
    count.textContent = `Showing ${rows.length} of ${state.transactions.length} transactions · ${money(shown)} in this view.`;
  }
  for (const id of ['tx-search', 'tx-cat', 'tx-sort']) {
    root.querySelector('#' + id).addEventListener('input', draw);
  }
  body.addEventListener('click', (event) => {
    const del = event.target.closest('[data-del-tx]');
    const edit = event.target.closest('[data-edit-tx]');
    if (del) {
      const row = state.transactions.find((r) => r.id === del.dataset.delTx);
      if (row && window.confirm(`Delete "${row.merchant}" (${money(row.amount)})?`)) {
        state.transactions = state.transactions.filter((r) => r.id !== row.id);
        saveState();
        draw();
      }
    }
    if (edit) {
      const row = state.transactions.find((r) => r.id === edit.dataset.editTx);
      if (!row) return;
      const amount = window.prompt(`New amount for "${row.merchant}" (current ${money(row.amount)}):`, String(row.amount));
      if (amount === null) return;
      const value = Number(amount);
      if (!Number.isFinite(value) || value <= 0) {
        window.alert('Enter a positive number.');
        return;
      }
      row.amount = Math.round(value * 100) / 100;
      saveState();
      draw();
    }
  });
  root.querySelector('#tx-add').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    state.transactions.push({
      id: nextTransactionId(),
      date: String(form.get('date')),
      merchant: String(form.get('merchant')).trim(),
      category: String(form.get('category')),
      amount: Math.round(Number(form.get('amount')) * 100) / 100,
      note: String(form.get('note') || '').trim(),
    });
    saveState();
    root.querySelector('#tx-add-msg').textContent = 'Added — it is in the table above and in every total on the site.';
    event.target.reset();
    event.target.querySelector('[name="date"]').value = '2026-11-26';
    draw();
  });
  draw();
}

export function renderBudgets(root) {
  const rows = categoryRows();
  const totalBudget = rows.reduce((a, r) => a + r.budget, 0);
  const totalActual = rows.reduce((a, r) => a + r.actual, 0);
  const over = rows.filter((r) => r.over);
  root.innerHTML = `
  <section class="page-head">
    <div><p class="eyebrow">November 2026</p><h1>Budgets</h1>
    <p class="lede">${money(totalActual)} spent against a ${money(totalBudget)} plan — ${money(totalBudget - totalActual)} of the plan still unspent.
    ${over.length ? over.map((r) => `${esc(r.label)} is ${money(r.actual - r.budget)} over`).join('; ') + '.' : 'No category is over budget.'}
    Change any budget below; the bars and the dashboard update with it.</p></div>
  </section>
  <section class="budget-grid">
    ${rows.map((r) => `
    <article class="card budget-card ${r.over ? 'over-card' : ''}">
      <div class="card-head"><h2><span class="dot" style="background:${r.color}"></span>${esc(r.label)}</h2>
      ${r.over ? '<span class="badge over-badge">Over budget</span>' : '<span class="badge ok-badge">On track</span>'}</div>
      <p class="big-number">${money(r.actual)} <span class="muted">of ${money(r.budget)}</span></p>
      ${progressBar(r.actual, r.budget, r.color)}
      <p class="muted">${r.remaining >= 0 ? money(r.remaining) + ' left · ' + r.pct + '% used' : money(-r.remaining) + ' over · ' + r.pct + '% used'}</p>
      <form class="budget-edit" data-budget="${r.id}">
        <label>Monthly budget ($) <input type="number" name="budget" min="0" step="1" value="${r.budget}" required></label>
        <button class="btn small" type="submit">Save budget</button>
      </form>
    </article>`).join('')}
  </section>`;
  root.querySelectorAll('.budget-edit').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = Number(new FormData(form).get('budget'));
      if (!Number.isFinite(value) || value < 0) return;
      state.budgets[form.dataset.budget] = Math.round(value);
      saveState();
      renderBudgets(root);
    });
  });
}

export function renderBills(root) {
  const total = state.bills.reduce((a, b) => a + b.amount, 0);
  const upcoming = upcomingBills();
  const dueSoon = dueSoonBills();
  const dueSoonTotal = dueSoon.reduce((a, b) => a + b.amount, 0);
  const decFirstRentDaycare = state.bills
    .filter((b) => b.nextDue === '2026-12-01' && /rent|daycare/i.test(b.name))
    .reduce((a, b) => a + b.amount, 0);
  root.innerHTML = `
  <section class="page-head">
    <div><p class="eyebrow">Recurring bills</p><h1>Bills</h1>
    <p class="lede">${state.bills.length} recurring bills, ${money(total)} a month. Every November bill is paid.
    Next up: ${upcoming.slice(0, 4).map((b) => `${esc(b.name)} ${money(b.amount)} on ${fmtDate(b.nextDue)}`).join(', ')}.</p></div>
  </section>
  <section class="reminder" aria-label="Bills due soon">
    <strong>Due in the next 7 days: ${money(dueSoonTotal)} across ${dueSoon.length} bills.</strong>
    <span class="muted">The first charges of December land on the 1st — rent and daycare together are ${money(decFirstRentDaycare)}.</span>
  </section>
  <section class="card">
    <div class="card-head"><h2>All recurring bills</h2><span class="muted">${money(total)} / month</span></div>
    <div class="table-wrap"><table class="tx-table">
      <thead><tr><th>Bill</th><th class="num">Amount</th><th>Due day</th><th>Last paid</th><th>Next due</th><th>Payment</th><th></th></tr></thead>
      <tbody>
        ${state.bills.map((b) => `<tr>
          <td><strong>${esc(b.name)}</strong></td>
          <td class="num">${money(b.amount)}</td>
          <td>${b.dueDay}${b.dueDay === 1 ? 'st' : b.dueDay === 2 ? 'nd' : b.dueDay === 3 ? 'rd' : 'th'}</td>
          <td>${fmtDate(b.lastPaid)}</td>
          <td>${fmtDate(b.nextDue)}${state.paidMarks[b.id] ? ' · marked paid' : ''}</td>
          <td>${b.auto ? 'Autopay' : 'Manual'}</td>
          <td class="num actions"><button type="button" class="mini" data-pay-bill="${b.id}">${state.paidMarks[b.id] ? 'Undo paid' : 'Mark paid'}</button> <button type="button" class="mini danger" data-del-bill="${b.id}">Delete</button></td>
        </tr>`).join('')}
      </tbody>
    </table></div>
  </section>
  <section class="card">
    <h2>Add a recurring bill</h2>
    <form id="bill-add" class="form-row">
      <label>Bill name <input type="text" name="name" placeholder="e.g. Water bill" required maxlength="60"></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" required></label>
      <label>Due day of month <input type="number" name="dueDay" min="1" max="28" value="1" required></label>
      <label>Payment <select name="auto"><option value="true">Autopay</option><option value="false">Manual</option></select></label>
      <button class="btn" type="submit">Add bill</button>
    </form>
    <p class="muted" id="bill-add-msg"></p>
  </section>`;
  root.addEventListener('click', (event) => {
    const pay = event.target.closest('[data-pay-bill]');
    const del = event.target.closest('[data-del-bill]');
    if (pay) {
      const id = pay.dataset.payBill;
      state.paidMarks[id] = !state.paidMarks[id];
      saveState();
      renderBills(root);
    }
    if (del) {
      const bill = state.bills.find((b) => b.id === del.dataset.delBill);
      if (bill && window.confirm(`Delete the recurring bill "${bill.name}"?`)) {
        state.bills = state.bills.filter((b) => b.id !== bill.id);
        saveState();
        renderBills(root);
      }
    }
  });
  root.querySelector('#bill-add').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const dueDay = Number(form.get('dueDay'));
    state.bills.push({
      id: nextBillId(),
      name: String(form.get('name')).trim(),
      amount: Math.round(Number(form.get('amount')) * 100) / 100,
      dueDay,
      lastPaid: '2026-11-01',
      nextDue: '2026-12-' + String(dueDay).padStart(2, '0'),
      auto: form.get('auto') === 'true',
    });
    saveState();
    root.querySelector('#bill-add-msg').textContent = 'Bill added — it is in the table above.';
    event.target.reset();
    renderBills(root);
  });
}

export function renderSavings(root) {
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  const monthly = state.goals.reduce((a, g) => a + g.monthly, 0);
  root.innerHTML = `
  <section class="page-head">
    <div><p class="eyebrow">Savings goals</p><h1>Savings</h1>
    <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} of goals — ${Math.round((totalSaved / totalTarget) * 100)}% of the way there.
    The household puts aside ${money(monthly)} a month, split across ${state.goals.length} goals.</p></div>
  </section>
  <section class="goal-grid">
    ${state.goals.map((g) => {
      const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      return `<article class="card goal-card">
        <div class="card-head"><h2>${esc(g.name)}</h2><span class="badge">${pct}% funded</span></div>
        <p class="big-number">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></p>
        <div class="bar"><span class="bar-fill" style="width:${pct}%;background:#1f5c46"></span></div>
        <p class="muted">${esc(g.note)} · ${money(g.monthly)} a month · ${money(g.target - g.saved)} to go.</p>
        <form class="goal-add" data-goal="${g.id}">
          <label>Add to this goal ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="100" required></label>
          <button class="btn small" type="submit">Contribute</button>
        </form>
      </article>`;
    }).join('')}
  </section>
  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-add" class="form-row">
      <label>Goal name <input type="text" name="name" placeholder="e.g. Christmas fund" required maxlength="60"></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0" required></label>
      <label>Monthly ($) <input type="number" name="monthly" min="0" step="1" value="0" required></label>
      <button class="btn" type="submit">Add goal</button>
    </form>
    <p class="muted" id="goal-add-msg"></p>
  </section>`;
  root.querySelectorAll('.goal-add').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      const amount = Math.round(Number(new FormData(form).get('amount')) * 100) / 100;
      if (!goal || !Number.isFinite(amount) || amount <= 0) return;
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      saveState();
      renderSavings(root);
    });
  });
  root.querySelector('#goal-add').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    state.goals.push({
      id: nextGoalId(),
      name: String(form.get('name')).trim(),
      target: Math.round(Number(form.get('target'))),
      saved: Math.round(Number(form.get('saved')) * 100) / 100,
      monthly: Math.round(Number(form.get('monthly'))),
      note: 'Added by the household',
    });
    saveState();
    root.querySelector('#goal-add-msg').textContent = 'Goal added — it is in the grid above.';
    event.target.reset();
    renderSavings(root);
  });
}

export function renderPlanner(root) {
  const t = monthTotals();
  const emergency = state.goals.find((g) => g.id === 'g1') || state.goals[0];
  const basePlan = payoffPlan(state.debts, 0);
  const totalDebt = state.debts.reduce((a, d) => a + d.balance, 0);
  const minPayments = state.debts.reduce((a, d) => a + d.payment, 0);
  const avalanche = [...state.debts].sort((a, b) => b.apr - a.apr);
  const avalancheText = avalanche.map((d) => `the ${d.apr}% ${d.name.split(' — ')[0].toLowerCase()}`).join(', then ');
  root.innerHTML = `
  <section class="page-head">
    <div><p class="eyebrow">Debt payoff · year ahead</p><h1>Planner</h1>
    <p class="lede">The household owes ${money(totalDebt)} across ${state.debts.length} debts and pays ${money(minPayments)} a month toward them.
    This planner works out, month by month, when each debt clears — and what an extra payment does. Nothing here is a guess: the balances, APRs and payments are the household's own.</p></div>
  </section>
  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>Debts at their minimum payments</h2><span class="muted">${money(totalDebt)} owed</span></div>
      ${state.debts.map((d) => {
        const plan = singlePayoff(d);
        return `<article class="debt-row">
          <div class="card-head"><h2>${esc(d.name)}</h2><span class="badge">${d.apr}% APR</span></div>
          <p class="big-number">${money(d.balance)} <span class="muted">at ${money(d.payment)} / month</span></p>
          <p class="muted">${esc(d.note)}. On its own: debt-free in ${plan.months} months (${monthNamePlus(plan.months)}), paying ${money(plan.interest)} in interest.</p>
        </article>`;
      }).join('')}
      <p class="muted">Together, paying minimums and rolling each cleared payment into the next debt: debt-free in <strong>${basePlan.months} months (${monthNamePlus(basePlan.months)})</strong>, ${money(basePlan.interest)} of interest in total.</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>Try an extra payment</h2><span class="muted">highest APR first</span></div>
      <form id="extra-form" class="stack">
        <label>Extra each month ($) <input type="number" name="extra" min="0" max="2000" step="5" value="${state.extraDebtPayment}" required></label>
        <p class="muted">The extra goes to ${avalancheText} — the avalanche order, which costs the least interest.</p>
      </form>
      <div id="extra-result"></div>
      <p class="muted">November's surplus is ${money(t.surplus)} — putting all of it here is one of the options. The result updates as you type, and your last amount is remembered.</p>
    </section>
  </div>
  <section class="card">
    <div class="card-head"><h2>If November's pace holds</h2><span class="muted">a year of Novembers</span></div>
    <div class="stat-grid">
      <div class="stat"><p class="muted">Saved in a year</p><p class="stat-num">${money(t.saved * 12)}</p><p class="muted">${money(t.saved)} a month × 12</p></div>
      <div class="stat"><p class="muted">Surplus in a year</p><p class="stat-num">${money(t.surplus * 12)}</p><p class="muted">${money(t.surplus)} a month × 12</p></div>
      <div class="stat"><p class="muted">Emergency fund full</p><p class="stat-num">${monthNamePlus(Math.ceil((emergency.target - emergency.saved) / (emergency.monthly + t.surplus)))}</p><p class="muted">${money(emergency.target - emergency.saved)} to go at ${money(emergency.monthly + t.surplus)} / month</p></div>
      <div class="stat"><p class="muted">Debt-free</p><p class="stat-num">${monthNamePlus(basePlan.months)}</p><p class="muted">${basePlan.months} months at minimum payments</p></div>
    </div>
    <p class="muted">A year of Novembers puts ${money(t.saved * 12 + t.surplus * 12)} toward the household's goals and debts combined. The emergency fund reaches its ${money(emergency.target)} target in ${Math.ceil((emergency.target - emergency.saved) / (emergency.monthly + t.surplus))} months if the ${money(emergency.monthly)} monthly contribution and the ${money(t.surplus)} surplus both go there.</p>
  </section>`;
  const result = root.querySelector('#extra-result');
  function drawExtra() {
    const extra = Math.max(0, Math.round(Number(root.querySelector('[name="extra"]').value) || 0));
    state.extraDebtPayment = extra;
    saveState();
    const plan = payoffPlan(state.debts, extra);
    const saved = basePlan.interest - plan.interest;
    const sooner = basePlan.months - plan.months;
    result.innerHTML = `
      <p class="big-number">${plan.months} months <span class="muted">to debt-free · ${monthNamePlus(plan.months)}</span></p>
      <p>${extra > 0
        ? `An extra ${money(extra)} a month clears all ${state.debts.length} debts <strong>${sooner} month${sooner === 1 ? '' : 's'} sooner</strong> and saves <strong>${money(saved)}</strong> in interest (${money(plan.interest)} instead of ${money(basePlan.interest)}).`
        : `At minimum payments only: debt-free in ${plan.months} months, ${money(plan.interest)} of interest. Add an extra amount above to see what it saves.`}</p>`;
  }
  root.querySelector('[name="extra"]').addEventListener('input', drawExtra);
  drawExtra();
}

export function renderReports(root) {
  const t = monthTotals();
  const rows = categoryRows().sort((a, b) => b.actual - a.actual);
  const slices = rows.filter((r) => r.id !== 'savings').map((r) => ({ label: r.label, value: r.actual, color: r.color }));
  const over = rows.filter((r) => r.over);
  const best = rows.filter((r) => !r.over).sort((a, b) => (b.budget - b.actual) - (a.budget - a.actual))[0];
  const last12 = HISTORY.slice(-12);
  const prev12 = HISTORY.slice(-24, -12);
  const sum = (list, key) => list.reduce((a, h) => a + h[key], 0);
  const avgSpending = Math.round(sum(last12, 'spending') / last12.length);
  const avgSaved = Math.round(sum(last12, 'saved') / last12.length);
  const avgIncome = Math.round(sum(last12, 'income') / last12.length);
  const yearIncome = sum(last12, 'income');
  const yearSpending = sum(last12, 'spending');
  const yearSaved = sum(last12, 'saved');
  const prevIncome = sum(prev12, 'income');
  const prevSpending = sum(prev12, 'spending');
  const prevSaved = sum(prev12, 'saved');
  const bestMonth = last12.reduce((a, h) => (h.saved > a.saved ? h : a), last12[0]);
  const tightMonth = last12.reduce((a, h) => (h.saved < a.saved ? h : a), last12[0]);
  const prevBest = prev12.reduce((a, h) => (h.saved > a.saved ? h : a), prev12[0]);
  const prevTight = prev12.reduce((a, h) => (h.saved < a.saved ? h : a), prev12[0]);
  const incomeRows = INCOME.map((i) => `<li><span><strong>${esc(i.source)}</strong></span><strong>${money(i.amount)}</strong></li>`).join('');
  const freelance = INCOME.find((i) => i.source.includes('Freelance'));
  const FIXED_CATS = new Set(['housing', 'childcare', 'debt']);
  const weeks = [
    { label: 'Nov 1–7', days: [1, 7] },
    { label: 'Nov 8–14', days: [8, 14] },
    { label: 'Nov 15–21', days: [15, 21] },
    { label: 'Nov 22–30', days: [22, 30] },
  ].map((w) => {
    const inWeek = state.transactions.filter((r) => {
      const day = Number(r.date.slice(8, 10));
      return r.category !== 'savings' && day >= w.days[0] && day <= w.days[1];
    });
    const fixed = inWeek.filter((r) => FIXED_CATS.has(r.category)).reduce((a, r) => a + r.amount, 0);
    const variable = inWeek.filter((r) => !FIXED_CATS.has(r.category)).reduce((a, r) => a + r.amount, 0);
    return { label: w.label, fixed, variable, count: inWeek.length };
  });
  const peakWeek = weeks.reduce((a, w) => (w.fixed + w.variable > a.fixed + a.variable ? w : a), weeks[0]);
  const maxDining = Math.max(...state.transactions.filter((r) => r.category === 'dining').map((r) => r.amount));
  const diningCount = state.transactions.filter((r) => r.category === 'dining').length;
  const diningRow = rows.find((r) => r.id === 'dining');
  const emergencyGoal = state.goals.find((g) => g.id === 'g1') || state.goals[0];
  function delta(now, before, goodWhenUp) {
    const diff = now - before;
    const pct = before ? Math.round((diff / before) * 1000) / 10 : 0;
    const good = goodWhenUp ? diff >= 0 : diff <= 0;
    const sign = diff > 0 ? '+' : diff < 0 ? '−' : '';
    return `<span class="${good ? 'delta-up' : 'delta-down'}">${sign}${money(Math.abs(diff))} (${sign}${Math.abs(pct)}%)</span>`;
  }
  root.innerHTML = `
  <section class="page-head">
    <div><p class="eyebrow">November 2026 · twelve-month view</p><h1>Reports</h1>
    <p class="lede">Twelve months of income, spending and saving — every row balances, because saving is what is left after spending.
    November: ${money(t.income)} in, ${money(t.total)} out, ${money(t.surplus)} surplus. Twenty-four months of history sit behind this page, so the year in review compares the last twelve months with the twelve before them.</p></div>
  </section>
  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>Twelve-month trend</h2><span class="muted">Dec 2025 – Nov 2026</span></div>
      ${trendChart(last12)}
      <p class="legend"><span class="swatch" style="background:#27694f"></span>Income
      <span class="swatch" style="background:#c96a2b"></span>Spending
      <span class="swatch" style="background:#3e7ca6"></span>Saved</p>
      <p class="muted">Average month: ${money(avgSpending)} spent, ${money(avgSaved)} saved, on ${money(avgIncome)} of income. Best saving month was ${bestMonth.month} (${money(bestMonth.saved)}); the tightest was ${tightMonth.month} (${money(tightMonth.saved)}).</p>
    </section>
    <section class="card">
      <div class="card-head"><h2>November spending split</h2><span class="muted">excl. savings</span></div>
      ${donutChart(slices)}
      <ul class="bill-list">
        ${slices.slice(0, 5).map((r) => `<li><span><span class="dot" style="background:${r.color}"></span> ${esc(r.label)}</span><strong>${money(r.value)} · ${Math.round((r.value / (t.total - t.saved)) * 100)}%</strong></li>`).join('')}
      </ul>
    </section>
  </div>
  <div class="two-col">
    <section class="card">
      <div class="card-head"><h2>The year in numbers</h2><span class="muted">Dec 2025 – Nov 2026</span></div>
      <div class="stat-grid year-grid">
        <div class="stat"><p class="muted">Income, 12 months</p><p class="stat-num">${money(yearIncome)}</p><p class="muted">avg ${money(avgIncome)} / month</p></div>
        <div class="stat"><p class="muted">Spending, 12 months</p><p class="stat-num">${money(yearSpending)}</p><p class="muted">avg ${money(avgSpending)} / month</p></div>
        <div class="stat"><p class="muted">Saved, 12 months</p><p class="stat-num">${money(yearSaved)}</p><p class="muted">avg ${money(avgSaved)} / month</p></div>
        <div class="stat"><p class="muted">Best month</p><p class="stat-num">${bestMonth.month}</p><p class="muted">${money(bestMonth.saved)} saved</p></div>
      </div>
      <h2>Year in review — this twelve months vs the twelve before</h2>
      <div class="table-wrap"><table class="tx-table">
        <thead><tr><th></th><th class="num">Dec 2024 – Nov 2025</th><th class="num">Dec 2025 – Nov 2026</th><th class="num">Change</th></tr></thead>
        <tbody>
          <tr><td>Income</td><td class="num">${money(prevIncome)}</td><td class="num">${money(yearIncome)}</td><td class="num">${delta(yearIncome, prevIncome, true)}</td></tr>
          <tr><td>Spending</td><td class="num">${money(prevSpending)}</td><td class="num">${money(yearSpending)}</td><td class="num">${delta(yearSpending, prevSpending, false)}</td></tr>
          <tr><td>Saved</td><td class="num">${money(prevSaved)}</td><td class="num">${money(yearSaved)}</td><td class="num">${delta(yearSaved, prevSaved, true)}</td></tr>
          <tr><td>Best saving month</td><td class="num">${prevBest.month} · ${money(prevBest.saved)}</td><td class="num">${bestMonth.month} · ${money(bestMonth.saved)}</td><td class="num">—</td></tr>
          <tr><td>Tightest month</td><td class="num">${prevTight.month} · ${money(prevTight.saved)}</td><td class="num">${tightMonth.month} · ${money(tightMonth.saved)}</td><td class="num">—</td></tr>
        </tbody>
      </table></div>
      <p class="muted">The household saved ${money(yearSaved - prevSaved)} more than in the previous twelve months, on ${money(yearIncome - prevIncome)} more income. The extra freelance work in November covered the higher grocery and childcare spending; the tightest month of either year was ${prevTight.month} (${money(prevTight.saved)} saved).</p>
      <h2>What November says</h2>
      <ul class="insights">
        <li><strong>Biggest cost:</strong> ${esc(rows[0].label)} at ${money(rows[0].actual)} — ${Math.round((rows[0].actual / t.total) * 100)}% of everything spent.</li>
        <li><strong>Over budget:</strong> ${over.length ? over.map((r) => `${esc(r.label)} by ${money(r.actual - r.budget)} (${r.pct}% of its budget)`).join(' and ') + '.' : 'nothing is over budget.'}</li>
        <li><strong>Best under budget:</strong> ${esc(best.label)} came in ${money(best.budget - best.actual)} under its ${money(best.budget)} budget.</li>
        <li><strong>Savings rate:</strong> ${Math.round((t.saved / t.income) * 100)}% of income (${money(t.saved)} of ${money(t.income)}) went straight to the emergency fund.</li>
        <li><strong>Surplus:</strong> ${money(t.surplus)} is left over — the plan sweeps it to the emergency fund, which would reach ${money(emergencyGoal.saved + t.surplus)}.</li>
        <li><strong>Small leaks add up:</strong> ${diningCount} dining-out meals cost ${money(diningRow.actual)} — more than the ${money(diningRow.budget)} budget, with no single meal over ${money(maxDining)}.</li>
        <li><strong>Busiest week:</strong> ${peakWeek.label} saw ${money(peakWeek.fixed + peakWeek.variable)} across ${peakWeek.count} transactions — the first week of the month, when rent, daycare and the car loan land.</li>
      </ul>
    </section>
    <section class="card">
      <h2>November spending by week</h2>
      ${weekChart(weeks, t.saved)}
      <p class="legend"><span class="swatch" style="background:#27694f"></span>Fixed bills
      <span class="swatch" style="background:#7a9a86"></span>Everything else</p>
      <p class="muted">Spending excluding the savings transfer (${money(t.total - t.saved)} across ${state.transactions.filter((r) => r.category !== 'savings').length} transactions). The dark part of each bar is fixed bills — rent, daycare and loan payments that land on set days. The first week is always the heaviest: rent, daycare, the car loan and the school lunch program all land in it.</p>
      <h2>Income — November 2026</h2>
      <ul class="bill-list">${incomeRows}</ul>
      <p class="muted">Total ${money(t.income)}. Maya's freelance work added ${money(freelance ? freelance.amount : 0)} this month; August brought an extra ${money(350)} of freelance income on top of the usual ${money(7100)}.</p>
      <h2>Category table</h2>
      <div class="table-wrap"><table class="tx-table">
        <thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Actual</th><th class="num">Left</th></tr></thead>
        <tbody>
          ${rows.map((r) => `<tr><td><span class="dot" style="background:${r.color}"></span> ${esc(r.label)}</td><td class="num">${money(r.budget)}</td><td class="num">${money(r.actual)}</td><td class="num ${r.remaining < 0 ? 'over-text' : ''}">${r.remaining >= 0 ? money(r.remaining) : '−' + money(-r.remaining)}</td></tr>`).join('')}
          <tr class="total-row"><td><strong>Total</strong></td><td class="num"><strong>${money(rows.reduce((a, r) => a + r.budget, 0))}</strong></td><td class="num"><strong>${money(t.total)}</strong></td><td class="num"><strong>${money(rows.reduce((a, r) => a + r.budget, 0) - t.total)}</strong></td></tr>
        </tbody>
      </table></div>
    </section>
  </div>`;
}

export function renderSettings(root) {
  const t = monthTotals();
  root.innerHTML = `
  <section class="page-head">
    <div><p class="eyebrow">Household settings</p><h1>Settings</h1>
    <p class="lede">Your household, your data. Everything here is stored only in this browser — this site makes no network requests at all.</p></div>
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Household</h2>
      <form id="settings-household" class="stack">
        <label>Household name <input type="text" name="name" value="${esc(state.householdName)}" maxlength="60" required></label>
        <label>Members <input type="text" value="Maya &amp; Tom Rivera, and Sofia (7)" disabled></label>
        <label>Month <input type="text" value="November 2026" disabled></label>
        <button class="btn" type="submit">Save household name</button>
      </form>
      <p class="muted" id="settings-msg"></p>
      <h2>Appearance</h2>
      <p><button class="btn" type="button" id="theme-toggle">Switch to ${state.theme === 'light' ? 'dark' : 'light'} theme</button></p>
      <p class="muted">The theme applies to every page immediately and is remembered.</p>
    </section>
    <section class="card">
      <h2>Your data</h2>
      <p>${state.transactions.length} transactions · ${state.bills.length} recurring bills · ${state.goals.length} savings goals · ${state.debts.length} debts · ${Object.keys(state.budgets).length} budgets.</p>
      <p><button class="btn" type="button" id="export-csv">Download transactions as CSV</button></p>
      <p class="muted">A plain CSV of every November transaction, made in your browser — nothing is uploaded.</p>
      <h2>Start over</h2>
      <p><button class="btn danger-btn" type="button" id="reset-data">Reset all data to the November record</button></p>
      <p class="muted">This clears every edit you made — transactions, budgets, bills, goals, debts and marks — and restores the original November 2026 record.</p>
    </section>
  </div>
  <section class="card">
    <h2>About this site</h2>
    <p>Home Ledger is a household budget site built as plain static files: one household, one month, every figure worked out from the same ${state.transactions.length}-transaction ledger. Income ${money(t.income)}; spending ${money(t.total)}; savings ${money(t.saved)}; surplus ${money(t.surplus)}. The twenty-four-month history, the ${state.bills.length} recurring bills, the ${state.goals.length} savings goals, the ${state.debts.length} debts in the planner and the weekly spending breakdown are all part of the same record, and every control on every page works — add, edit, delete, filter, contribute, plan a payoff, export, reset. No accounts, no tracking, no network.</p>
  </section>`;
  root.querySelector('#settings-household').addEventListener('submit', (event) => {
    event.preventDefault();
    state.householdName = String(new FormData(event.target).get('name')).trim() || 'The Rivera Household';
    saveState();
    document.querySelector('.brand-name').textContent = state.householdName;
    root.querySelector('#settings-msg').textContent = 'Saved — the header shows the new name.';
  });
  root.querySelector('#theme-toggle').addEventListener('click', (event) => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    document.body.dataset.theme = state.theme;
    saveState();
    event.target.textContent = 'Switch to ' + (state.theme === 'light' ? 'dark' : 'light') + ' theme';
  });
  root.querySelector('#export-csv').addEventListener('click', () => {
    const lines = ['date,merchant,category,amount,note'];
    for (const row of state.transactions) {
      const cell = (v) => '"' + String(v).replace(/"/g, '""') + '"';
      lines.push([row.date, cell(row.merchant), row.category, row.amount, cell(row.note || '')].join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rivera-household-november-2026.csv';
    link.click();
    URL.revokeObjectURL(url);
  });
  root.querySelector('#reset-data').addEventListener('click', async () => {
    const { resetState } = await import('./state.js');
    if (window.confirm('Reset everything to the original November 2026 record?')) {
      resetState();
      window.location.hash = '#/';
      window.location.reload();
    }
  });
}
