interface SparklineSeries {
  id: string;
  values: number[];
  color: string;
  fillOpacity?: number;
}

interface SparklineChartProps {
  series: SparklineSeries[];
  height?: number;
  maxValue?: number;
  labels?: [string, string];
  ariaLabel?: string;
}

function buildPaths(values: number[], width: number, height: number, maxVal: number) {
  const padY = 6;
  const usableH = height - padY * 2;
  const stepX = values.length > 1 ? width / (values.length - 1) : width;

  const points = values.map((v, idx) => {
    const x = idx * stepX;
    const ratio = Math.min(1, Math.max(0, v / Math.max(1, maxVal)));
    const y = padY + usableH * (1 - ratio);
    return { x, y };
  });

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const area = `${line} L ${width} ${height} L 0 ${height} Z`;
  const last = points[points.length - 1];
  return { line, area, last };
}

export function SparklineChart({ series, height = 96, maxValue, labels, ariaLabel }: SparklineChartProps) {
  const width = 360;
  const computedMax =
    maxValue ??
    Math.max(
      10,
      ...series.flatMap((s) => s.values),
    ) * 1.12;

  return (
    <div className="chart-frame">
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={ariaLabel ?? 'Telemetry trend chart'}
        style={{ display: 'block', overflow: 'visible' }}
      >
        <defs>
          {series.map((s) => (
            <linearGradient key={s.id} id={`grad-${s.id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={s.fillOpacity ?? 0.34} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0.01} />
            </linearGradient>
          ))}
        </defs>

        {[0.25, 0.5, 0.75].map((r) => (
          <line
            key={r}
            x1={0}
            x2={width}
            y1={height * r}
            y2={height * r}
            stroke="rgba(148, 163, 184, 0.1)"
            strokeDasharray="3 4"
            strokeWidth={1}
          />
        ))}

        {series.map((s) => {
          if (s.values.length < 2) return null;
          const { line, area, last } = buildPaths(s.values, width, height, computedMax);
          return (
            <g key={s.id}>
              <path d={area} fill={`url(#grad-${s.id})`} />
              <path
                d={line}
                fill="none"
                stroke={s.color}
                strokeWidth={2.2}
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 5px ${s.color}88)` }}
              />
              {last && (
                <circle
                  cx={last.x}
                  cy={last.y}
                  r={3.2}
                  fill={s.color}
                  stroke="#05080F"
                  strokeWidth={1.5}
                />
              )}
            </g>
          );
        })}
      </svg>
      {labels && (
        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.68rem',
            color: 'var(--text-muted)',
            marginTop: 4,
          }}
        >
          <span>{labels[0]}</span>
          <span>{labels[1]}</span>
        </div>
      )}
    </div>
  );
}
