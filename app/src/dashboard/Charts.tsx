// Plain SVG charts: no chart library, a few hundred bytes of code, and they work offline.

interface Point {
  label: string; // YYYY-MM-DD
  value: number;
}

const W = 320;
const H = 150;
const PAD = { l: 32, r: 8, t: 8, b: 20 };

/** Bars per day; the newest bar is darker so today stands out. */
export function BarChart({ points, label }: { points: Point[]; label: string }) {
  const max = Math.max(1, ...points.map((p) => p.value));
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const step = iw / Math.max(1, points.length);
  const y = (v: number) => PAD.t + ih - (v / max) * ih;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} class="chart">
      <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} class="axis" />
      <text x={PAD.l - 4} y={PAD.t + 8} text-anchor="end" class="tick">
        {Math.round(max)}
      </text>
      <text x={PAD.l - 4} y={H - PAD.b} text-anchor="end" class="tick">
        0
      </text>
      <text x={PAD.l} y={H - 4} class="tick">
        {points[0]?.label.slice(5)}
      </text>
      <text x={W - PAD.r} y={H - 4} text-anchor="end" class="tick">
        {points[points.length - 1]?.label.slice(5)}
      </text>
      {points.map((p, i) => (
        <rect x={PAD.l + i * step + 1} y={y(p.value)} width={Math.max(1, step - 3)} height={H - PAD.b - y(p.value)} class={i === points.length - 1 ? 'bar last' : 'bar'} />
      ))}
    </svg>
  );
}
