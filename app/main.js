// main.js — the shell: hash routing between the five pages plus the live
// state every page shares. The state starts as a copy of the Prasetyo
// family's November figures; every control on the site edits it, and the
// pages re-render from it, so the numbers can never drift apart.

import { ROUTES, income, groupTotals, totalSpent } from './views.js';
import { FAMILY, CATEGORIES, GOALS, TRANSACTIONS, MONTHLY_TREND } from './data.js';
import { rupiah } from './charts.js';

const view = document.getElementById('view');
const navLinks = [...document.querySelectorAll('nav a')];

function freshState() {
  return {
    incomeSalary: FAMILY.incomeSalary,
    incomeSide: FAMILY.incomeSide,
    categories: CATEGORIES.map((c) => ({ ...c })),
    goals: GOALS.map((g) => ({ ...g })),
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    trend: MONTHLY_TREND.map((t) => ({ ...t })),
  };
}

let state = freshState();
let txFilter = 'all';

function currentPath() {
  const hash = location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : '/';
}

function render() {
  const path = currentPath();
  const route = ROUTES[path];
  view.innerHTML = route.render(state);
  document.title = `${route.title} — Dompet Keluarga`;
  for (const a of navLinks) {
    a.classList.toggle('active', a.getAttribute('href') === `#${path}`);
  }
  if (path === '/planner') wirePlanner();
  if (path === '/expenses') wireExpenses();
  if (path === '/goals') wireGoals();
  window.scrollTo(0, 0);
}

// --- Planner: live recalculation -------------------------------------------
function refreshPlannerSummary() {
  const totals = groupTotals(state);
  const inc = income(state);
  const plannedTotal = totals.needs.planned + totals.wants.planned + totals.savings.planned;
  const left = inc - plannedTotal;
  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  set('income-total', rupiah(inc));
  set('sum-planned', rupiah(plannedTotal));
  const leftEl = document.getElementById('sum-left');
  if (leftEl) { leftEl.textContent = rupiah(left); leftEl.className = left < 0 ? 'neg' : 'pos'; }
  // Rebuild the gauge rows so the bars follow the new numbers.
  const rows = document.querySelectorAll('.gauge-row');
  ['needs', 'wants', 'savings'].forEach((g, i) => {
    const pct = Math.round((totals[g].planned / inc) * 100);
    const row = rows[i];
    if (!row) return;
    row.querySelector('.gauge-fill').style.width = `${Math.min(100, pct)}%`;
    row.querySelector('.gauge-nums').innerHTML = `<b>${rupiah(totals[g].planned)}</b><span>${pct}% ${pct > 50 && g === 'needs' ? '· di atas target' : pct > 30 && g === 'wants' ? '· di atas target' : pct > 20 && g === 'savings' ? '· di atas target' : '· pas'}</span>`;
  });
}

function wirePlanner() {
  const salary = document.getElementById('income-salary');
  const side = document.getElementById('income-side');
  salary.addEventListener('input', () => { state.incomeSalary = Math.max(0, +salary.value || 0); refreshPlannerSummary(); });
  side.addEventListener('input', () => { state.incomeSide = Math.max(0, +side.value || 0); refreshPlannerSummary(); });
  document.querySelectorAll('.money-input').forEach((input) => {
    input.addEventListener('input', () => {
      const cat = state.categories.find((c) => c.name === input.dataset.cat);
      if (!cat) return;
      cat[input.dataset.field] = Math.max(0, +input.value || 0);
      const row = input.closest('tr');
      const rest = cat.planned - cat.spent;
      const restCell = row.querySelector('td:last-child');
      restCell.textContent = (rest < 0 ? '−' : '') + rupiah(Math.abs(rest));
      restCell.className = `num ${rest < 0 ? 'neg' : 'pos'}`;
      refreshPlannerSummary();
    });
  });
  document.getElementById('reset-plan').addEventListener('click', () => {
    state = freshState();
    render();
  });
}

// --- Expenses: add + filter -------------------------------------------------
function groupOfCategory(name) {
  const cat = state.categories.find((c) => c.name === name);
  return cat ? cat.group : 'wants';
}

function paintTxTable() {
  const tbody = document.querySelector('#tx-table tbody');
  const rows = state.transactions.filter((t) => txFilter === 'all' || groupOfCategory(t.cat) === txFilter);
  tbody.innerHTML = rows.map((t) => `
    <tr><td>${t.date}</td><td>${t.desc}</td><td>${t.cat}</td><td class="num">${rupiah(t.amount)}</td></tr>`).join('');
  document.getElementById('tx-total').textContent = rupiah(rows.reduce((s, t) => s + t.amount, 0));
  document.querySelectorAll('#tx-filters .chip-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.filter === txFilter);
  });
}

function wireExpenses() {
  paintTxTable();
  document.querySelectorAll('#tx-filters .chip-btn').forEach((b) => {
    b.addEventListener('click', () => { txFilter = b.dataset.filter; paintTxTable(); });
  });
  document.getElementById('add-expense').addEventListener('submit', (e) => {
    e.preventDefault();
    const desc = document.getElementById('exp-desc').value.trim();
    const cat = document.getElementById('exp-cat').value;
    const amount = Math.max(0, +document.getElementById('exp-amount').value || 0);
    if (!desc || amount <= 0) return;
    const today = new Date();
    const stamp = `${today.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][today.getMonth()]}`;
    state.transactions.unshift({ date: stamp, desc, cat, amount });
    const target = state.categories.find((c) => c.name === cat);
    if (target) target.spent += amount;
    const last = state.trend[state.trend.length - 1];
    if (last) last.total += amount;
    e.target.reset();
    paintTxTable();
  });
}

// --- Goals: quick adds + custom amounts + new goal --------------------------
function wireGoals() {
  document.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const g = state.goals[+btn.dataset.goal];
      if (!g) return;
      g.saved += +btn.dataset.add;
      render();
    });
  });
  document.querySelectorAll('[data-goal-custom]').forEach((input) => {
    input.addEventListener('change', () => {
      const amount = Math.max(0, +input.value || 0);
      if (amount <= 0) return;
      state.goals[+input.dataset.goalCustom].saved += amount;
      render();
    });
  });
  document.getElementById('add-goal').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('goal-name').value.trim();
    const target = Math.max(0, +document.getElementById('goal-target').value || 0);
    const saved = Math.max(0, +document.getElementById('goal-saved').value || 0);
    if (!name || target <= 0) return;
    state.goals.push({ name, target, saved, note: 'Target baru — baru dibuat' });
    render();
  });
}

window.addEventListener('hashchange', render);
render();
