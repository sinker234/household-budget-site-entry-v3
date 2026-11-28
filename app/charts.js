// Home Ledger v3 — charts: hand-drawn SVG, no libraries, no network.
//
// Three chart builders, all pure functions of the numbers they are given:
// a grouped bar chart for the twelve-month trend, a donut for the
// November spending split, and a stacked bar chart for spending by week:
// the fixed part of each week (rent, daycare, loan payments — the bills
// that land on fixed days) sits under the variable part, so the first
// week reads as what it is instead of looking like a broken chart.
// Every value is labelled on the chart itself.

export function moneyShort(value) {
  if (value >= 1000) return '$' + (value / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return '$' + value;
}

export function trendChart(history) {
  const width = 720;
  const height = 300;
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 26;
  const chartW = width - padLeft - 16;
  const chartH = height - padTop - padBottom;
  const max = Math.max(...history.flatMap((row) => [row.income, row.spending, row.saved])) * 1.08;
  const y = (value) => padTop + chartH - (value / max) * chartH;
  const groupW = chartW / history.length;
  const barW = Math.max(7, Math.min(16, (groupW - 10) / 3));
  const gap = 2;
  let bars = '';
  history.forEach((row, i) => {
    const x0 = padLeft + i * groupW + (groupW - barW * 3 - gap * 2) / 2;
    const triples = [
      [row.income, '#27694f'],
      [row.spending, '#c96a2b'],
      [row.saved, '#3e7ca6'],
    ];
    triples.forEach(([value, color], j) => {
      const x = x0 + j * (barW + gap);
      bars += `<rect x="${x.toFixed(1)}" y="${y(value).toFixed(1)}" width="${barW}" height="${((value / max) * chartH).toFixed(1)}" rx="2" fill="${color}"><title>${row.month}: ${moneyShort(value)}</title></rect>`;
    });
    const label = history.length > 6 ? row.month.slice(0, 3) : row.month.replace(' 20', ' ’');
    bars += `<text x="${(padLeft + i * groupW + groupW / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" class="chart-label">${label}</text>`;
  });
  const grid = [0, 2500, 5000, 7500].map((v) => {
    if (v > max) return '';
    return `<line x1="${padLeft}" y1="${y(v).toFixed(1)}" x2="${width - 16}" y2="${y(v).toFixed(1)}" class="chart-grid" /><text x="${padLeft - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" class="chart-label">${moneyShort(v)}</text>`;
  }).join('');
  const last = history[history.length - 1];
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income, spending and savings for the last twelve months" class="chart-svg">
    ${grid}${bars}
    <text x="${padLeft}" y="16" class="chart-title">Income vs spending vs saved — ${history[0].month} to ${last.month}</text>
  </svg>`;
}

export function weekChart(weeks, savedAmount) {
  const width = 720;
  const height = 220;
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 26;
  const chartW = width - padLeft - 16;
  const chartH = height - padTop - padBottom;
  const max = Math.max(...weeks.map((w) => w.fixed + w.variable)) * 1.15;
  const y = (value) => padTop + chartH - (value / max) * chartH;
  const slotW = chartW / weeks.length;
  const barW = Math.min(90, slotW * 0.55);
  let bars = '';
  weeks.forEach((w, i) => {
    const x = padLeft + i * slotW + (slotW - barW) / 2;
    const total = w.fixed + w.variable;
    const fixedH = (w.fixed / max) * chartH;
    const varH = (w.variable / max) * chartH;
    bars += `<rect x="${x.toFixed(1)}" y="${y(total).toFixed(1)}" width="${barW}" height="${varH.toFixed(1)}" rx="3" fill="#7a9a86"><title>${w.label}, variable spending: $${w.variable.toLocaleString('en-US')} across ${w.count} transactions</title></rect>`;
    bars += `<rect x="${x.toFixed(1)}" y="${(y(total) + varH).toFixed(1)}" width="${barW}" height="${fixedH.toFixed(1)}" fill="#27694f"><title>${w.label}, fixed bills: $${w.fixed.toLocaleString('en-US')}</title></rect>`;
    bars += `<text x="${(padLeft + i * slotW + slotW / 2).toFixed(1)}" y="${(y(total) - 6).toFixed(1)}" text-anchor="middle" class="chart-label strong">${moneyShort(total)}</text>`;
    bars += `<text x="${(padLeft + i * slotW + slotW / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" class="chart-label">${w.label}</text>`;
  });
  const grid = [0, 1000, 2000, 3000].map((v) => {
    if (v > max) return '';
    return `<line x1="${padLeft}" y1="${y(v).toFixed(1)}" x2="${width - 16}" y2="${y(v).toFixed(1)}" class="chart-grid" /><text x="${padLeft - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" class="chart-label">${moneyShort(v)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Spending by week in November 2026, excluding the savings transfer, split into fixed bills and variable spending" class="chart-svg">
    ${grid}${bars}
    <text x="${padLeft}" y="16" class="chart-title">November spending by week — excluding the ${moneyShort(savedAmount)} savings transfer</text>
  </svg>`;
}

export function donutChart(slices) {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 96;
  const inner = 58;
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  let offset = -Math.PI / 2;
  let arcs = '';
  for (const slice of slices) {
    const frac = slice.value / total;
    const a0 = offset;
    const a1 = offset + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + radius * Math.cos(a0);
    const y0 = cy + radius * Math.sin(a0);
    const x1 = cx + radius * Math.cos(a1);
    const y1 = cy + radius * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    arcs += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${radius} ${radius} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${slice.color}"><title>${slice.label}: $${slice.value.toLocaleString('en-US')} (${(frac * 100).toFixed(1)}%)</title></path>`;
    offset = a1;
  }
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="November spending split by category" class="chart-svg donut">
    ${arcs}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-centre-big">$${total.toLocaleString('en-US')}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-centre-small">spent in November</text>
  </svg>`;
}
