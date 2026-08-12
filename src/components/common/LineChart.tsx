// ------------------------------------------------------------------
// Instagram-style LINE chart (area chart).
// Blue smooth line + light blue gradient area fill + horizontal
// gridlines + peak dot + date labels. Every data point is long-press
// editable via the Insight Editor — edit a point, the line redraws.
// ------------------------------------------------------------------
import { Editable } from "./Editable";
import { formatCount } from "../../utils/dateHelpers";

interface LineChartProps {
  /** base key for Insight Editor: `${baseK}.${i}` per point */
  baseK: string;
  values: number[];
  /** per-point labels used in the edit modal */
  labels?: string[];
  /** 3 date labels shown under the chart (first / middle / last), like IG */
  axisLabels?: [string, string, string];
  height?: number;
  /** main line color */
  color?: string;
  showMax?: boolean;
}

/** smooth cubic-bezier path through points */
function smoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export function LineChart({
  baseK,
  values,
  labels,
  axisLabels,
  height = 150,
  color = "#0095f6",
  showMax = true,
}: LineChartProps) {
  const W = 300;
  const H = 120;
  const PAD = 10;
  const max = Math.max(...values, 1);
  const n = values.length;
  const step = n > 1 ? (W - PAD * 2) / (n - 1) : 0;

  const pts = values.map((v, i) => ({
    x: PAD + i * step,
    y: H - PAD - (v / max) * (H - PAD * 2),
    v,
  }));

  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x} ${H - PAD} L ${pts[0].x} ${H - PAD} Z`;

  const peakIdx = values.indexOf(max);

  return (
    <div>
      <div className="relative w-full" style={{ height }}>
        {/* y-axis max value */}
        {showMax && (
          <span className="absolute left-1 top-0 z-10 text-[10px] font-semibold text-secondary-ink">
            {formatCount(max)}
          </span>
        )}

        {/* SVG: gridlines + area + line */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id={`grad-${baseK.replace(/[^a-zA-Z0-9]/g, "")}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* horizontal gridlines */}
          {[0.25, 0.5, 0.75, 1].map((p) => (
            <line
              key={p}
              x1={0}
              x2={W}
              y1={H * p}
              y2={H * p}
              stroke="var(--ig-border)"
              strokeOpacity={p === 1 ? 0.7 : 0.4}
              strokeWidth={1}
              strokeDasharray={p === 1 ? "none" : "2 4"}
            />
          ))}

          {/* area fill */}
          <path d={area} fill={`url(#grad-${baseK.replace(/[^a-zA-Z0-9]/g, "")})`} />

          {/* the line */}
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />

          {/* peak marker */}
          <circle
            cx={pts[peakIdx].x}
            cy={pts[peakIdx].y}
            r={4}
            fill={color}
            stroke="var(--ig-bg)"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* editable data points (long-press to edit, Insight Editor) */}
        {pts.map((p, i) => (
          <div
            key={i}
            className="absolute z-10"
            style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
          >
            <Editable
              k={`${baseK}.${i}`}
              value={p.v}
              type="number"
              label={labels?.[i] ?? `Point ${i + 1}`}
              className="block -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            >
              <span
                className={`block h-3 w-3 rounded-full border-2 border-white shadow ${
                  i === peakIdx ? "bg-[#0095f6] ring-2 ring-[#0095f6]/30" : "bg-[#0095f6]"
                }`}
              />
            </Editable>
          </div>
        ))}
      </div>

      {/* x-axis date labels: first / middle / last (like IG) */}
      {axisLabels && (
        <div className="mt-1.5 flex items-center justify-between text-[10px] text-quaternary">
          <span>{axisLabels[0]}</span>
          <span>{axisLabels[1]}</span>
          <span>{axisLabels[2]}</span>
        </div>
      )}
    </div>
  );
}
