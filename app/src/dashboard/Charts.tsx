// Plain SVG charts: no chart library, a few hundred bytes of code, and they work offline.

interface Point {
  label: string; // YYYY-MM-DD
  value: number;
}

const W = 320;
const H = 160;
const PAD = { l: 32, r: 8, t: 8, b: 20 };

function scale(points: Point[]) {
  const max = Math.max(1, ...points.map((p) => p.value));
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (points.length < 2 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v: number) => PAD.t + ih - (v / max) * ih;
  return { max, iw, ih, x, y };
}

function Axis({ max, first, last }: { max: number; first: string; last: string }) {
  return (
    <>
      <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} class="axis" />
      <text x={PAD.l - 4} y={PAD.t + 8} text-anchor="end" class="tick">
        {Math.round(max)}
      </text>
      <text x={PAD.l - 4} y={H - PAD.b} text-anchor="end" class="tick">
        0
      </text>
      <text x={PAD.l} y={H - 4} class="tick">
        {first.slice(5)}
      </text>
      <text x={W - PAD.r} y={H - 4} text-anchor="end" class="tick">
        {last.slice(5)}
      </text>
    </>
  );
}

export function LineChart({ points, label }: { points: Point[]; label: string }) {
  const s = scale(points);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${s.x(i).toFixed(1)} ${s.y(p.value).toFixed(1)}`).join('');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} class="chart">
      <Axis max={s.max} first={points[0]?.label ?? ''} last={points[points.length - 1]?.label ?? ''} />
      <path d={d} class="line" />
    </svg>
  );
}

export function BarChart({ points, label }: { points: Point[]; label: string }) {
  const s = scale(points);
  const bw = Math.max(1, s.iw / points.length - 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} class="chart">
      <Axis max={s.max} first={points[0]?.label ?? ''} last={points[points.length - 1]?.label ?? ''} />
      {points.map((p, i) => {
        const y = s.y(p.value);
        return <rect x={PAD.l + i * (s.iw / points.length) + 1} y={y} width={bw} height={H - PAD.b - y} class="bar" />;
      })}
    </svg>
  );
}
