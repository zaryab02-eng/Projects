import { forwardRef, useMemo } from "react";

// Thin, shiny gold lines that flow like silk. Pure SVG, no images, very light on phones.
const W = 1600;
const H = 600;
const STEPS = 48;

function buildPath(line, phase) {
  const pts = [];
  for (let i = 0; i <= STEPS; i++) {
    const x = (i / STEPS) * W;
    const t = (i / STEPS) * Math.PI * 2;
    const y =
      H * 0.5 +
      line.offset +
      Math.sin(t * line.f1 + phase + line.shift) * line.a1 +
      Math.sin(t * line.f2 - phase * 0.7 + line.shift * 2) * line.a2;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

const Silk = forwardRef(function Silk(
  { lines = 9, className = "", animate = true },
  ref,
) {
  const items = useMemo(() => {
    const list = [];
    for (let i = 0; i < lines; i++) {
      const k = i / (lines - 1);
      list.push({
        offset: (k - 0.5) * 150,
        f1: 0.9 + k * 0.35,
        f2: 1.7 + k * 0.5,
        a1: 62 - Math.abs(k - 0.5) * 36,
        a2: 20,
        shift: k * 1.4,
        width: i % 3 === 0 ? 1.4 : 0.7,
        opacity: 0.25 + (1 - Math.abs(k - 0.5) * 2) * 0.6,
        // slow, calm drift: one full cycle takes 40 to 67 seconds
        dur: 40 + (i % 4) * 9,
      });
    }
    return list.map((l) => ({
      ...l,
      d: buildPath(l, 0),
      values: [0, 2.1, 4.2, 6.2832].map((p) => buildPath(l, p)).join(";"),
    }));
  }, [lines]);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="silk-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8A6A22" stopOpacity="0" />
          <stop offset="0.25" stopColor="#C9A24B" />
          <stop offset="0.5" stopColor="#F6E7B4" />
          <stop offset="0.75" stopColor="#C9A24B" />
          <stop offset="1" stopColor="#8A6A22" stopOpacity="0" />
        </linearGradient>
      </defs>
      {items.map((l, i) => (
        <path
          key={i}
          d={l.d}
          fill="none"
          stroke="url(#silk-gold)"
          strokeWidth={l.width}
          strokeOpacity={l.opacity}
          vectorEffect="non-scaling-stroke"
        >
          {animate && (
            <animate
              attributeName="d"
              dur={`${l.dur}s`}
              repeatCount="indefinite"
              values={l.values}
              calcMode="spline"
              keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1"
              keyTimes="0;0.33;0.66;1"
            />
          )}
        </path>
      ))}
    </svg>
  );
});

export default Silk;
