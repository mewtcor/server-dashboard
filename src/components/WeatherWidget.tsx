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
      title="WEATHER"
      icon={<ConditionIcon icon={data.icon} size={14} />}
      source={source}
      rightMeta={data.location}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div className="weather-ring">
          <span className="mono weather-ring__temp">{Math.round(data.tempC)}°C</span>
          <span className="mono weather-ring__tag">LOCAL</span>
        </div>

        <div className="human-text" style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.78rem' }}>
          <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.88rem' }}>{data.condition}</div>
          <div style={{ color: 'var(--text-secondary)' }}>Feels like {data.feelsLikeC.toFixed(1)}°C</div>
          <div className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>
            HUM {data.humidityPercent}% · WIND {data.windKph} km/h
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 5 }}>
        {data.daily.map((d) => (
          <div key={d.day} className="weather-day mono">
            <div className="weather-day__name">{d.day}</div>
            <div className="weather-day__hi">{d.highC}°</div>
            <div className="weather-day__lo">{d.lowC}°</div>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
