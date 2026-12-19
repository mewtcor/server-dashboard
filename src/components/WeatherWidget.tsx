import { Cloud, CloudLightning, CloudRain, CloudSun, Droplets, Sun, Wind } from 'lucide-react';
import type { WeatherData } from '../types/telemetry';
import { HudCard } from './HudCard';
import { SparklineChart } from './SparklineChart';

function WeatherIcon({ icon, size = 18 }: { icon: WeatherData['icon']; size?: number }) {
  switch (icon) {
    case 'clear':
      return <Sun size={size} color="#F59E0B" />;
    case 'cloudy':
      return <Cloud size={size} color="#94A3B8" />;
    case 'rain':
      return <CloudRain size={size} color="#38BDF8" />;
    case 'storm':
      return <CloudLightning size={size} color="#A78BFA" />;
    case 'wind':
      return <Wind size={size} color="#2DD4BF" />;
    default:
      return <CloudSun size={size} color="#38BDF8" />;
  }
}

export function WeatherWidget({ data }: { data: WeatherData }) {
  return (
    <HudCard
      title="Weather"
      subtitle={data.location}
      icon={<CloudSun size={15} />}
      span={3}
      badge={<span className="hud-pill hud-pill--cyan">{data.condition}</span>}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              display: 'grid',
              placeItems: 'center',
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.24)',
            }}
          >
            <WeatherIcon icon={data.icon} size={24} />
          </div>
          <div>
            <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 700, lineHeight: 1, color: '#F8FAFC' }}>
              {data.tempC.toFixed(1)}°
            </div>
            <div className="mono" style={{ fontSize: '0.68rem', color: '#94A3B8', marginTop: 3 }}>
              Feels {data.feelsLikeC.toFixed(1)}°C
            </div>
          </div>
        </div>

        <div className="mono" style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.7rem', color: '#CBD5E1' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Droplets size={12} color="#38BDF8" /> {data.humidityPercent}%
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Wind size={12} color="#2DD4BF" /> {data.windKph} km/h
          </span>
        </div>
      </div>

      <SparklineChart
        series={[{ id: 'wx-hourly', values: data.hourly.map((h) => h.tempC), color: '#F59E0B', fillOpacity: 0.24 }]}
        height={58}
        maxValue={30}
        labels={[data.hourly[0]?.hour ?? 'Now', data.hourly[data.hourly.length - 1]?.hour ?? '+12h']}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 5 }}>
        {data.daily.map((day) => (
          <div
            key={day.day}
            style={{
              padding: '6px 4px',
              borderRadius: 9,
              background: 'rgba(7, 14, 27, 0.6)',
              border: '1px solid rgba(56, 189, 248, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span style={{ fontSize: '0.66rem', color: '#94A3B8', fontWeight: 600 }}>{day.day}</span>
            <WeatherIcon icon={day.icon} size={14} />
            <span className="mono" style={{ fontSize: '0.68rem', color: '#F1F5F9' }}>
              {day.highC}°
            </span>
            <span className="mono" style={{ fontSize: '0.63rem', color: '#64748B' }}>
              {day.lowC}°
            </span>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
