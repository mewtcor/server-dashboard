import { CloudSun } from 'lucide-react';
import type { WeatherData } from '../types/telemetry';
import { HudCard } from './HudCard';

export function WeatherWidget({ data }: { data: WeatherData }) {
  return (
    <HudCard
      title="WEATHER // SECTOR"
      icon={<CloudSun size={14} />}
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
          <span className="mono" style={{ fontSize: '0.52rem', letterSpacing: '0.12em', color: '#67E8F9' }}>
            LOCAL
          </span>
        </div>

        <div className="human-text" style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.76rem' }}>
          <div style={{ color: '#E6FBFF', fontWeight: 600, fontSize: '0.86rem' }}>{data.condition}</div>
          <div style={{ color: '#8AA9B5' }}>Feels like {data.feelsLikeC.toFixed(1)}°C</div>
          <div className="mono" style={{ color: '#52707C', fontSize: '0.65rem' }}>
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
            <div style={{ fontSize: '0.58rem', color: '#52707C', textTransform: 'uppercase' }}>{d.day}</div>
            <div style={{ fontSize: '0.72rem', color: '#67E8F9', fontWeight: 700, marginTop: 2 }}>{d.highC}°</div>
            <div style={{ fontSize: '0.62rem', color: '#8AA9B5' }}>{d.lowC}°</div>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
