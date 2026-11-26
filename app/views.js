// views.js — one renderer per page. Each takes the live state (income,
// categories, transactions, goals) so every page always agrees with the
// others. main.js owns the state and re-renders after each change.

import { FAMILY, GROUPS, TIPS, SITE } from './data.js';
import { rupiah, rupiahShort, donutChart, barChart, lineChart } from './charts.js';

export function income(state) {
  return state.incomeSalary + state.incomeSide;
}

export function groupTotals(state) {
  const out = { needs: { planned: 0, spent: 0 }, wants: { planned: 0, spent: 0 }, savings: { planned: 0, spent: 0 } };
  for (const c of state.categories) {
    out[c.group].planned += c.planned;
    out[c.group].spent += c.spent;
  }
  return out;
}

export function totalSpent(state) {
  return state.categories.reduce((s, c) => s + c.spent, 0);
}

function groupChip(group) {
  return `<span class="chip chip-${group}">${GROUPS[group].label}</span>`;
}

function kpiCards(items) {
  return `<div class="kpi-grid">${items.map((k) => `
    <article class="kpi kpi-${k.tone}">
      <p class="kpi-label">${k.label}</p>
      <p class="kpi-value">${k.value}</p>
      <p class="kpi-note">${k.note}</p>
    </article>`).join('')}</div>`;
}

function goalBar(g) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  return `<div class="goal-bar"><div class="goal-fill" style="width:${pct}%"></div></div>
  <p class="goal-nums"><strong>${rupiah(g.saved)}</strong> dari ${rupiah(g.target)} · ${pct}%</p>`;
}

export function overviewPage(state) {
  const totals = groupTotals(state);
  const inc = income(state);
  const spent = totalSpent(state);
  const saved = totals.savings.spent;
  const outgoings = totals.needs.spent + totals.wants.spent;
  const left = inc - spent;
  const donutParts = ['needs', 'wants', 'savings'].map((g) => ({
    label: GROUPS[g].label, value: totals[g].spent, color: GROUPS[g].color,
  }));
  const topCats = state.categories
    .filter((c) => c.group !== 'savings')
    .slice().sort((a, b) => b.spent - a.spent).slice(0, 6)
    .map((c) => ({ label: c.name, value: c.spent, color: GROUPS[c.group].color }));
  const recent = state.transactions.slice(0, 5);
  return `
  <section class="hero">
    <p class="hero-kicker">${FAMILY.month} · ${FAMILY.city}</p>
    <h1>Anggaran ${FAMILY.name} bulan ini, rapi.</h1>
    <p class="hero-tag">${SITE.tagline} ${FAMILY.members}, penghasilan ${rupiah(inc)} sebulan.</p>
  </section>
  ${kpiCards([
    { tone: 'green', label: 'Penghasilan', value: rupiah(inc), note: `Gaji ${rupiahShort(state.incomeSalary)} + usaha ${rupiahShort(state.incomeSide)}` },
    { tone: 'coral', label: 'Pengeluaran bulan ini', value: rupiah(outgoings), note: `${Math.round((outgoings / inc) * 100)}% dari penghasilan, tanpa tabungan` },
    { tone: 'blue', label: 'Sudah ditabung', value: rupiah(saved), note: `${Math.round((saved / inc) * 100)}% dari penghasilan — target 20%` },
    { tone: left >= 0 ? 'green' : 'red', label: 'Sisa bulan ini', value: rupiah(left), note: left >= 0 ? 'Masih aman — bisa ditabung lagi' : 'Melebihi penghasilan, kencangkan keinginan' },
  ])}
  <div class="two-col">
    <section class="panel">
      <div class="panel-head"><h2>Ke mana uangnya pergi</h2><p>Pengeluaran per kelompok, ${FAMILY.monthShort}</p></div>
      <div class="donut-wrap">${donutChart(donutParts, rupiahShort(spent), 'dialokasikan')}
      <div class="donut-legend">${['needs', 'wants', 'savings'].map((g) => `
        <p><span><i class="dot" style="background:${GROUPS[g].color}"></i>${GROUPS[g].label}</span><strong>${rupiah(totals[g].spent)}</strong></p>`).join('')}</div></div>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Pengeluaran 6 bulan terakhir</h2><p>Total per bulan — November paling hemat kedua tahun ini</p></div>
      ${lineChart(state.trend.map((t) => ({ label: t.month, value: t.total })))}
    </section>
  </div>
  <div class="two-col">
    <section class="panel">
      <div class="panel-head"><h2>Kategori terbesar</h2><p>Di luar tabungan · <a href="#/planner">atur di Perencana</a></p></div>
      ${barChart(topCats.map((c) => ({ label: c.label, value: c.value, color: c.color })), {})}
    </section>
    <section class="panel">
      <div class="panel-head"><h2>Transaksi terakhir</h2><p><a href="#/expenses">Lihat semua &amp; tambah pengeluaran</a></p></div>
      <ul class="tx-list">${recent.map((t) => `
        <li><div><strong>${t.desc}</strong><span>${t.date} · ${t.cat}</span></div><b>${rupiah(t.amount)}</b></li>`).join('')}</ul>
    </section>
  </div>
  <section class="panel">
    <div class="panel-head"><h2>Target tabungan</h2><p><a href="#/goals">Semua target &amp; tambah setoran</a></p></div>
    <div class="goal-mini">${state.goals.map((g) => `
      <div><p class="goal-name">${g.name}</p>${goalBar(g)}</div>`).join('')}</div>
  </section>`;
}

export function plannerPage(state) {
  const totals = groupTotals(state);
  const inc = income(state);
  const plannedTotal = totals.needs.planned + totals.wants.planned + totals.savings.planned;
  const left = inc - plannedTotal;
  const groupRows = ['needs', 'wants', 'savings'].map((g) => {
    const pct = Math.round((totals[g].planned / inc) * 100);
    const over = pct > GROUPS[g].target;
    return `<div class="gauge-row">
      <div class="gauge-label"><strong>${GROUPS[g].label}</strong><span>target ${GROUPS[g].target}%</span></div>
      <div class="gauge-track"><div class="gauge-fill ${over ? 'over' : ''}" style="width:${Math.min(100, pct)}%; background:${GROUPS[g].color}"></div></div>
      <div class="gauge-nums"><b>${rupiah(totals[g].planned)}</b><span>${pct}% ${over ? '· di atas target' : '· pas'}</span></div>
    </div>`;
  }).join('');
  const catRows = ['needs', 'wants', 'savings'].map((g) => `
    <h3 class="mini-head">${GROUPS[g].label} <span>${GROUPS[g].note}</span></h3>
    <table class="plan-table"><thead><tr><th>Kategori</th><th class="num">Rencana</th><th class="num">Terpakai</th><th class="num">Sisa</th></tr></thead><tbody>
    ${state.categories.filter((c) => c.group === g).map((c) => {
      const rest = c.planned - c.spent;
      return `<tr><td>${c.name}</td>
        <td class="num"><label class="sr-only">Rencana ${c.name}</label><input class="money-input" type="number" min="0" step="1000" data-cat="${c.name}" data-field="planned" value="${c.planned}"></td>
        <td class="num">${rupiah(c.spent)}</td>
        <td class="num ${rest < 0 ? 'neg' : 'pos'}">${rest < 0 ? '−' : ''}${rupiah(Math.abs(rest))}</td></tr>`;
    }).join('')}
    </tbody></table>`).join('');
  return `
  <section class="page-head">
    <p class="hero-kicker">Perencana anggaran</p>
    <h1>Atur anggaranmu, lihat langsung hasilnya</h1>
    <p class="lede">Ubah angka rencana di tabel — ringkasan di bawah menghitung ulang seketika. Patokannya aturan 50/30/20: kebutuhan 50%, keinginan 30%, tabungan 20%.</p>
  </section>
  <section class="panel">
    <div class="income-row">
      <label>Gaji bulanan <input id="income-salary" type="number" min="0" step="100000" value="${state.incomeSalary}"></label>
      <label>Penghasilan sampingan <input id="income-side" type="number" min="0" step="100000" value="${state.incomeSide}"></label>
      <p class="income-total">Total penghasilan: <strong id="income-total">${rupiah(inc)}</strong></p>
    </div>
  </section>
  <section class="panel">
    <div class="panel-head"><h2>Rencana vs aturan 50/30/20</h2><p>Bar hijau/emas/biru = rencanamu; angka di kanan = bagiannya dari penghasilan</p></div>
    ${groupRows}
    <p class="sum-line">Total rencana <strong id="sum-planned">${rupiah(plannedTotal)}</strong> · Sisa belum dialokasikan <strong id="sum-left" class="${left < 0 ? 'neg' : 'pos'}">${rupiah(left)}</strong></p>
  </section>
  <section class="panel">
    <div class="panel-head"><h2>Per kategori</h2><p>Kolom “Rencana” bisa diedit. “Terpakai” mengikuti catatan pengeluaran.</p></div>
    ${catRows}
    <p><button id="reset-plan" class="btn">Kembalikan ke contoh keluarga Prasetyo</button></p>
  </section>`;
}

export function expensesPage(state) {
  const cats = state.categories.map((c) => c.name);
  return `
  <section class="page-head">
    <p class="hero-kicker">Catatan pengeluaran</p>
    <h1>Setiap rupiah tercatat</h1>
    <p class="lede">Tambah pengeluaran baru di bawah — tabel dan totalnya langsung berubah. Saring berdasarkan kelompok untuk melihat ke mana uangmu paling banyak mengalir.</p>
  </section>
  <section class="panel">
    <h2 class="panel-title">Tambah pengeluaran</h2>
    <form id="add-expense" class="form-row">
      <label>Apa yang dibeli <input id="exp-desc" type="text" placeholder="cth: Belanja mingguan — pasar" required></label>
      <label>Kategori <select id="exp-cat">${cats.map((c) => `<option>${c}</option>`).join('')}</select></label>
      <label>Jumlah (Rp) <input id="exp-amount" type="number" min="1000" step="1000" placeholder="150000" required></label>
      <button class="btn btn-primary" type="submit">Tambah</button>
    </form>
    <p class="panel-note">Pengeluaran baru langsung menambah “Terpakai” di kategori itu dan mengurangi sisa anggaranmu.</p>
  </section>
  <section class="panel">
    <div class="filter-row" id="tx-filters">
      <button data-filter="all" class="chip-btn active">Semua</button>
      <button data-filter="needs" class="chip-btn">Kebutuhan</button>
      <button data-filter="wants" class="chip-btn">Keinginan</button>
      <button data-filter="savings" class="chip-btn">Tabungan</button>
    </div>
    <div class="table-scroll"><table id="tx-table">
      <thead><tr><th>Tanggal</th><th>Pengeluaran</th><th>Kategori</th><th class="num">Jumlah</th></tr></thead>
      <tbody></tbody>
    </table></div>
    <p class="sum-line">Total yang tampil: <strong id="tx-total"></strong></p>
  </section>`;
}

export function goalsPage(state) {
  return `
  <section class="page-head">
    <p class="hero-kicker">Target tabungan</p>
    <h1>Menabung untuk sesuatu, bukan sekadar sisa</h1>
    <p class="lede">Setiap target punya nama dan tanggal. Tambah setoran kapan pun — bilahnya bergerak langsung.</p>
  </section>
  <div class="goal-grid">${state.goals.map((g, i) => `
    <article class="panel goal-card">
      <h2>${g.name}</h2>
      <p class="goal-note">${g.note}</p>
      ${goalBar(g)}
      <div class="goal-actions">
        <button class="btn btn-small" data-goal="${i}" data-add="100000">+Rp 100 rb</button>
        <button class="btn btn-small" data-goal="${i}" data-add="250000">+Rp 250 rb</button>
        <button class="btn btn-small" data-goal="${i}" data-add="500000">+Rp 500 rb</button>
      </div>
      <label class="goal-custom">Setoran lain (Rp) <input type="number" min="1000" step="1000" data-goal-custom="${i}" placeholder="200000"></label>
    </article>`).join('')}
  </div>
  <section class="panel">
    <h2 class="panel-title">Buat target baru</h2>
    <form id="add-goal" class="form-row">
      <label>Nama target <input id="goal-name" type="text" placeholder="cth: Umroh 2028" required></label>
      <label>Target (Rp) <input id="goal-target" type="number" min="100000" step="100000" placeholder="20000000" required></label>
      <label>Sudah terkumpul (Rp) <input id="goal-saved" type="number" min="0" step="100000" value="0"></label>
      <button class="btn btn-primary" type="submit">Buat target</button>
    </form>
  </section>`;
}

export function aboutPage() {
  return `
  <section class="page-head">
    <p class="hero-kicker">Tentang &amp; cara memakai</p>
    <h1>Empat kebiasaan yang menjaga anggaran tetap hidup</h1>
    <p class="lede">${SITE.about}</p>
  </section>
  <div class="two-col">${TIPS.map((t) => `
    <section class="panel tip"><h2>${t.title}</h2><p>${t.body}</p></section>`).join('')}
  </div>
  <section class="panel prose">
    <h2>Angka di situs ini</h2>
    <p>Semua angka berasal dari satu contoh keluarga — ${FAMILY.name} di ${FAMILY.city}: gaji ${rupiah(FAMILY.incomeSalary)} ditambah usaha sampingan ${rupiahShort(FAMILY.incomeSide)} per bulan. Bulan yang ditampilkan ${FAMILY.month}. Tidak ada data yang diambil dari internet; situs ini statis dan bekerja sepenuhnya offline.</p>
  </section>`;
}

export const ROUTES = {
  '/': { title: 'Ringkasan', render: overviewPage },
  '/planner': { title: 'Perencana', render: plannerPage },
  '/expenses': { title: 'Pengeluaran', render: expensesPage },
  '/goals': { title: 'Target Tabungan', render: goalsPage },
  '/about': { title: 'Tentang', render: aboutPage },
};
