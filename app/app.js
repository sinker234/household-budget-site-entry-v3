// Home Ledger v3 — app: hash router and page shell.
//
// Eight sections, each reached by a link in the header nav. The router
// reads location.hash, renders the matching view into #view, marks the
// nav link current, and scrolls to the top. Unknown hashes fall back to
// the dashboard. No framework, no network: just ES modules.
import { state } from './state.js';
import {
  renderBills,
  renderBudgets,
  renderDashboard,
  renderPlanner,
  renderReports,
  renderSavings,
  renderSettings,
  renderTransactions,
} from './views.js';

const VIEWS = {
  '/': renderDashboard,
  '/transactions': renderTransactions,
  '/budgets': renderBudgets,
  '/bills': renderBills,
  '/savings': renderSavings,
  '/planner': renderPlanner,
  '/reports': renderReports,
  '/settings': renderSettings,
};

const TITLES = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/bills': 'Bills',
  '/savings': 'Savings',
  '/planner': 'Planner',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1) || '/';
  const render = VIEWS[path] || VIEWS['/'];
  const view = document.getElementById('view');
  render(view);
  document.querySelectorAll('.nav a').forEach((link) => {
    const active = link.getAttribute('href') === '#' + path;
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = 'Home Ledger — ' + (TITLES[path] || 'Dashboard') + ' · ' + state.householdName;
  window.scrollTo(0, 0);
}

document.body.dataset.theme = state.theme;
document.querySelector('.brand-name').textContent = state.householdName;
window.addEventListener('hashchange', route);
route();
