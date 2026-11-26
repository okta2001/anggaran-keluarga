# Dompet Keluarga — Anggaran Rumah Tangga

[![make.fun — Best Household Budget Site](https://img.shields.io/badge/make.fun-Best%20Household%20Budget%20Site%20%2450-orange)](https://make.fun/c/best-household-budget-site-20261126-1457)

A household budget site for Indonesian families, built as plain static
files — no build step, no network requests, no libraries. Every chart is
hand-rolled SVG drawn from data files that ship with the site, and every
control on every page actually works: the numbers recalculate live as you
type, add, or save.

## Pages

- **Ringkasan** (`#/`) — the month at a glance: income, spending, savings
  and what's left; where the money went (donut), the six-month trend, the
  biggest spending categories and the latest transactions.
- **Perencana** (`#/planner`) — an interactive budget planner built on the
  50/30/20 rule. Edit the income or any category's planned amount and the
  group gauges, totals and remaining money recalculate instantly.
- **Pengeluaran** (`#/expenses`) — an expense tracker: add a purchase with
  its category and amount, and the table, the category totals and the
  planner's “spent” column update at once. Filter by needs, wants or
  savings.
- **Target Tabungan** (`#/goals`) — savings goals with live progress bars.
  Quick-add buttons (+Rp 100/250/500 rb), custom deposits, and a form to
  create a new goal.
- **Tentang** (`#/about`) — four budgeting habits that keep a budget alive,
  and where the site's figures come from.

## The example household

All figures follow one family — Keluarga Prasetyo, two parents and two
children in Jakarta — earning Rp 12.500.000 a month in November 2026. Their
plan is 50/30/20: Rp 6.250.000 needs, Rp 3.750.000 wants, Rp 2.500.000
savings. Change the numbers and the site becomes yours.

## Layout

- `app/index.html` — the shell: header, navigation, footer
- `app/data.js` — every figure on the site, in one place
- `app/charts.js` — the SVG chart builders (donut, bars, line)
- `app/views.js` — one renderer per page
- `app/main.js` — hash routing and the live state (planner, expenses, goals)
- `app/style.css` — the design, including the phone layout
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's builder
- `vendor/makefun-frontend.ts` — the make.fun kit library, unchanged

## Run it locally

Serve `app/` with any static file server and open `index.html`, or run the
hand-in program the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
