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
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            width: 78,
            height: 78,
            borderRadius: '50%',
            border: '3px solid #67E8F9',
            boxShadow: '0 0 22px rgba(103, 232, 249, 0.35), inset 0 0 14px rgba(103, 232, 249, 0.16)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <span className="mono" style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ECFEFF' }}>
            {Math.round(data.tempC)}°C
          </span>
          <span className="mono" style={{ fontSize: '0.54rem', letterSpacing: '0.12em', color: '#67E8F9' }}>
            LOCAL
          </span>
        </div>

        <div className="mono" style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.68rem' }}>
          <div style={{ color: '#67E8F9', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            {data.condition}
          </div>
          <div style={{ color: '#7EA3B0' }}>FEELS LIKE: {data.feelsLikeC.toFixed(1)}°C</div>
          <div style={{ color: '#7EA3B0' }}>
            HUMIDITY: {data.humidityPercent}% · WIND: {data.windKph} KPH
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 5 }}>
        {data.daily.map((d) => (
          <div
            key={d.day}
            className="mono"
            style={{
              padding: '6px 4px',
              background: 'rgba(2, 7, 11, 0.9)',
              border: '1px solid rgba(103, 232, 249, 0.12)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.6rem', color: '#4B6975', textTransform: 'uppercase' }}>{d.day}</div>
            <div style={{ fontSize: '0.72rem', color: '#67E8F9', fontWeight: 700, marginTop: 3 }}>{d.highC}°</div>
            <div style={{ fontSize: '0.62rem', color: '#7EA3B0' }}>{d.lowC}°</div>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
