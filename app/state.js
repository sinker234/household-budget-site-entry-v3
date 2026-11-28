// Home Ledger v3 — state: the household's editable copy of the data.
//
// The November record in data.js is the starting point. Every edit the
// household makes (a new transaction, a changed budget, a bill paid, a
// contribution to a goal, an extra debt payment) is saved in the browser's
// local storage under one key, so the site keeps working offline and
// remembers its edits. Nothing is ever sent anywhere: there is no
// network request in this app.
import { BILLS, CATEGORIES, DEBTS, GOALS, HOUSEHOLD, TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'home-ledger-v3';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function defaultState() {
  return {
    householdName: HOUSEHOLD.name,
    theme: 'light',
    transactions: clone(TRANSACTIONS),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    bills: clone(BILLS),
    goals: clone(GOALS),
    debts: clone(DEBTS),
    paidMarks: {},
    extraDebtPayment: 100,
  };
}

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    if (!Array.isArray(parsed.debts)) parsed.debts = clone(DEBTS);
    if (typeof parsed.extraDebtPayment !== 'number') parsed.extraDebtPayment = 100;
    return parsed;
  } catch {
    return null;
  }
}

export const state = loadStored() || defaultState();

export function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the site still works in memory.
  }
}

export function resetState() {
  const fresh = defaultState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  saveState();
}

export function nextTransactionId() {
  let max = 0;
  for (const row of state.transactions) {
    const n = Number(String(row.id).replace(/^t/, ''));
    if (Number.isFinite(n) && n > max) max = n;
  }
  return 't' + String(max + 1).padStart(2, '0');
}

export function nextBillId() {
  return 'b' + Date.now().toString(36);
}

export function nextGoalId() {
  return 'g' + Date.now().toString(36);
}
