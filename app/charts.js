// charts.js — small SVG chart builders, written for this site alone. No
// libraries, no network: every chart is a string of SVG the browser draws
// straight from the numbers in data.js.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function rupiah(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function rupiahShort(n) {
  if (n >= 1_000_000) return 'Rp ' + (n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (n >= 1_000) return 'Rp ' + Math.round(n / 1_000) + ' rb';
  return rupiah(n);
}

// A donut: one slice per group, with the biggest number in the middle.
export function donutChart(parts, centreTop, centreBottom) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const cx = 120, cy = 120, r = 88, hole = 58;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const p of parts) {
    const frac = p.value / total;
    const a2 = angle + frac * Math.PI * 2;
    const big = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const ix1 = cx + hole * Math.cos(a2), iy1 = cy + hole * Math.sin(a2);
    const ix2 = cx + hole * Math.cos(angle), iy2 = cy + hole * Math.sin(angle);
    paths += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${big} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${ix1.toFixed(1)} ${iy1.toFixed(1)} A ${hole} ${hole} 0 ${big} 0 ${ix2.toFixed(1)} ${iy2.toFixed(1)} Z" fill="${p.color}"><title>${esc(p.label)}: ${rupiah(p.value)} (${(frac * 100).toFixed(0)}%)</title></path>`;
    angle = a2;
  }
  return `<svg class="chart" viewBox="0 0 240 240" role="img" aria-label="Pembagian anggaran bulan ini">${paths}
    <text x="120" y="114" text-anchor="middle" class="donut-big">${esc(centreTop)}</text>
    <text x="120" y="136" text-anchor="middle" class="donut-small">${esc(centreBottom)}</text></svg>`;
}

// Horizontal bars with the value at the end of each bar.
export function barChart(rows, opts = {}) {
  const unit = opts.unit ?? '';
  const max = Math.max(...rows.map((r) => r.value), 1);
  const rowH = 34, padTop = 8, w = 640, labelW = 170;
  const h = padTop + rows.length * rowH + 8;
  let out = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  rows.forEach((r, i) => {
    const y = padTop + i * rowH;
    const bw = Math.max(3, ((w - labelW - 110) * r.value) / max);
    out += `<text x="0" y="${y + 15}" class="bar-label">${esc(r.label)}</text>`;
    out += `<rect x="${labelW}" y="${y}" width="${bw.toFixed(1)}" height="20" rx="4" fill="${r.color ?? '#0e7a5f'}"><title>${esc(r.label)}: ${r.value.toLocaleString('id-ID')}${unit}</title></rect>`;
    out += `<text x="${labelW + bw + 8}" y="${y + 15}" class="bar-value">${r.value.toLocaleString('id-ID')}${unit}</text>`;
  });
  return out + '</svg>';
}

// A simple line chart with an area fill, for the six-month trend.
export function lineChart(points) {
  const w = 640, h = 220, padL = 46, padR = 14, padT = 18, padB = 30;
  const vals = points.map((p) => p.value);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const span = hi - lo || 1;
  lo -= span * 0.15; hi += span * 0.15;
  const X = (i) => padL + ((w - padL - padR) * i) / (points.length - 1);
  const Y = (v) => padT + ((h - padT - padB) * (hi - v)) / (hi - lo);
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${X(i).toFixed(1)} ${Y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L ${X(points.length - 1).toFixed(1)} ${Y(lo).toFixed(1)} L ${X(0).toFixed(1)} ${Y(lo).toFixed(1)} Z`;
  let grid = '';
  for (let g = 0; g <= 3; g++) {
    const v = lo + ((hi - lo) * g) / 3;
    const y = Y(v);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#e4ddd0" stroke-width="1"/><text x="${padL - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="axis">${rupiahShort(v)}</text>`;
  }
  let dots = '';
  points.forEach((p, i) => {
    dots += `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.value).toFixed(1)}" r="4" fill="#c25e3a"><title>${esc(p.label)}: ${rupiah(p.value)}</title></circle>`;
    dots += `<text x="${X(i).toFixed(1)}" y="${h - 8}" text-anchor="middle" class="axis">${esc(p.label)}</text>`;
  });
  const last = points[points.length - 1];
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tren pengeluaran 6 bulan"><path d="${area}" fill="#c25e3a" opacity="0.12"/><path d="${line}" fill="none" stroke="#c25e3a" stroke-width="2.5" stroke-linejoin="round"/>${grid}${dots}<text x="${X(points.length - 1).toFixed(1)}" y="${(Y(last.value) - 10).toFixed(1)}" text-anchor="end" class="chart-callout">${rupiahShort(last.value)}</text></svg>`;
}
