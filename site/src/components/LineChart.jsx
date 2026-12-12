/* small line chart for the about page.
  points: [[x, y], ...]   markers: [{ x, label }]   format: how to print y values
*/
export default function LineChart({ points, xLabel, yLabel, markers = [], format = (v) => v, height = 220 }) {
  if (!points?.length) return null;
  const W = 640, H = height, pad = { l: 56, r: 16, t: 16, b: 40 };
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = Math.min(0, Math.min(...ys));
  const y1 = Math.max(...ys) * (markers.length ? 1.5 : 1.08);   // leaves room above the line for labels
  const sx = (x) => pad.l + ((x - x0) / (x1 - x0 || 1)) * (W - pad.l - pad.r);
  const sy = (y) => H - pad.b - ((y - y0) / (y1 - y0 || 1)) * (H - pad.t - pad.b);
  const path = points.map((p, i) => `${i ? "L" : "M"}${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(" ");
  const yTicks = [y0, (y0 + y1) / 2, y1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="line-chart" role="img"
      aria-label={`${yLabel} by ${xLabel}, from ${format(ys[0])} to ${format(ys[ys.length - 1])}`}>
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={sy(t)} y2={sy(t)} className="chart-grid" />
          <text x={pad.l - 8} y={sy(t) + 4} textAnchor="end" className="chart-text">{format(t)}</text>
        </g>
      ))}
      {markers.map((m, i) => (
        <g key={m.label}>
          <line x1={sx(m.x)} x2={sx(m.x)} y1={pad.t} y2={H - pad.b} className="chart-marker" />
          <text x={sx(m.x) + 4} y={pad.t + 12 + i * 16} className="chart-text">{m.label}</text>
        </g>
      ))}
      <path d={path} className="chart-line" />
      <text x={pad.l} y={H - 10} className="chart-text">{xLabel}</text>
      <text x={W - pad.r} y={H - 10} textAnchor="end" className="chart-text">{x1}</text>
    </svg>
  );
}
