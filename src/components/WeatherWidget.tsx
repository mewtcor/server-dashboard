import { Cloud, CloudLightning, CloudRain, CloudSun, Sun, Wind } from 'lucide-react';
import type { TelemetrySource, WeatherData } from '../types/telemetry';
import { HudCard } from './HudCard';

function ConditionIcon({ icon, size = 14 }: { icon: WeatherData['icon']; size?: number }) {
  switch (icon) {
    case 'clear':
      return <Sun size={size} />;
    case 'cloudy':
      return <Cloud size={size} />;
    case 'rain':
      return <CloudRain size={size} />;
    case 'storm':
      return <CloudLightning size={size} />;
    case 'wind':
      return <Wind size={size} />;
    default:
      return <CloudSun size={size} />;
  }
}

export function WeatherWidget({ data, source }: { data: WeatherData; source?: TelemetrySource }) {
  return (
    <HudCard
      title="WEATHER // SECTOR"
      icon={<ConditionIcon icon={data.icon} size={14} />}
      source={source}
      rightMeta={data.location}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            border: '2.5px solid #67E8F9',
            boxShadow: '0 0 18px rgba(103, 232, 249, 0.3), inset 0 0 12px rgba(103, 232, 249, 0.14)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span className="mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ECFEFF' }}>
            {Math.round(data.tempC)}°C
          </span>
          <span className="mono" style={{ fontSize: '0.62rem', letterSpacing: '0.1em', color: '#67E8F9' }}>
            LOCAL
          </span>
        </div>

        <div className="human-text" style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.78rem' }}>
          <div style={{ color: '#E6FBFF', fontWeight: 600, fontSize: '0.88rem' }}>{data.condition}</div>
          <div style={{ color: 'var(--text-secondary)' }}>Feels like {data.feelsLikeC.toFixed(1)}°C</div>
          <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>
            HUM {data.humidityPercent}% · WIND {data.windKph} km/h
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 5 }}>
        {data.daily.map((d) => (
          <div
            key={d.day}
            className="mono"
            style={{
              padding: '5px 4px',
              background: 'rgba(2, 7, 11, 0.9)',
              border: '1px solid rgba(103, 232, 249, 0.12)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{d.day}</div>
            <div style={{ fontSize: '0.74rem', color: '#67E8F9', fontWeight: 700, marginTop: 2 }}>{d.highC}°</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>{d.lowC}°</div>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
