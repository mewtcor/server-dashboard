interface RadialGaugeProps {
  value: number;
  max?: number;
  label: string;
  displayValue: string;
  sublabel?: string;
  color: string;
  size?: number;
}

export function RadialGauge({
  value,
  max = 100,
  label,
  displayValue,
  sublabel,
  color,
  size = 86,
}: RadialGaugeProps) {
  const strokeWidth = 7;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, value / max));
  const offset = circumference * (1 - clamped);

  return (
    <div className="gauge-box">
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg className="gauge-svg" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth={strokeWidth}
          />
          <circle
            className="gauge-arc"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1.1,
          }}
        >
          <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#F1F5F9' }}>
            {displayValue}
          </span>
          {sublabel && (
            <span className="mono" style={{ fontSize: '0.62rem', color: '#94A3B8', marginTop: 2 }}>
              {sublabel}
            </span>
          )}
        </div>
      </div>
      <span
        style={{
          fontSize: '0.66rem',
          textTransform: 'uppercase',
          letterSpacing: '0.07em',
          color: '#94A3B8',
          fontWeight: 600,
        }}
      >
        {label}
      </span>
    </div>
  );
}
