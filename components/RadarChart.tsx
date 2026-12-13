export type RadarChartAxis = {
  key: string;
  label: string;
  value: number;
  caption: string;
};

/** Same geometry as the existing basketball radar. */
const VB = 300;
const CX = VB / 2;
const CY = VB / 2;
const MAX_R = 92;
const LABEL_R = 116;

export default function RadarChart({
  axes,
  drawPolygon,
  ariaLabel,
}: {
  axes: RadarChartAxis[];
  drawPolygon: boolean;
  ariaLabel: string;
}) {
  const count = axes.length;
  if (count < 3) return null;

  const angles = axes.map((_, i) => (Math.PI * 2 * i) / count - Math.PI / 2);

  function point(index: number, scale: number) {
    const clamped = Math.max(0, Math.min(100, scale));
    const r = (clamped / 100) * MAX_R;
    return {
      x: CX + r * Math.cos(angles[index]),
      y: CY + r * Math.sin(angles[index]),
    };
  }

  function labelAnchor(index: number): 'start' | 'middle' | 'end' {
    const c = Math.cos(angles[index]);
    if (c > 0.35) return 'start';
    if (c < -0.35) return 'end';
    return 'middle';
  }

  const gridLevels = [25, 50, 75, 100];
  const polygon = axes
    .map((axis, index) => {
      const p = point(index, axis.value);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${VB} ${VB}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label={ariaLabel}
    >
      {gridLevels.map((level) => {
        const d = axes
          .map((_, index) => {
            const p = point(index, level);
            return `${p.x},${p.y}`;
          })
          .join(' ');
        return <polygon key={level} points={d} fill="none" stroke="#e5e7eb" strokeWidth={1} />;
      })}
      {axes.map((axis, index) => {
        const outer = point(index, 100);
        const labelPt = {
          x: CX + LABEL_R * Math.cos(angles[index]),
          y: CY + LABEL_R * Math.sin(angles[index]),
        };
        const anchor = labelAnchor(index);
        return (
          <g key={axis.key}>
            <line x1={CX} y1={CY} x2={outer.x} y2={outer.y} stroke="#d1d5db" strokeWidth={1} />
            <text
              x={labelPt.x}
              y={labelPt.y - 6}
              textAnchor={anchor}
              dominantBaseline="middle"
              fill="#1e3a5f"
              fontSize={14}
              fontWeight={600}
            >
              {axis.label}
            </text>
            <text
              x={labelPt.x}
              y={labelPt.y + 12}
              textAnchor={anchor}
              dominantBaseline="middle"
              fill="#4b5563"
              fontSize={12}
            >
              {axis.caption}
            </text>
          </g>
        );
      })}
      {drawPolygon ? (
        <polygon points={polygon} fill="rgba(234,88,12,0.25)" stroke="#ea580c" strokeWidth={2} />
      ) : null}
    </svg>
  );
}
