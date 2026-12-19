import type { WeatherData } from '../../src/types/telemetry.ts';

function mapWmoCode(code: number): { condition: string; icon: WeatherData['icon'] } {
  if (code === 0) return { condition: 'Clear Sky', icon: 'clear' };
  if (code <= 2) return { condition: 'Partly Cloudy', icon: 'partly-cloudy' };
  if (code === 3 || code === 45 || code === 48) return { condition: 'Overcast', icon: 'cloudy' };
  if (code >= 95) return { condition: 'Thunderstorm', icon: 'storm' };
  if (code >= 51) return { condition: 'Rain Showers', icon: 'rain' };
  return { condition: 'Breezy', icon: 'wind' };
}

export async function fetchWeatherData(): Promise<WeatherData | null> {
  const lat = process.env.WEATHER_LAT?.trim();
  const lon = process.env.WEATHER_LON?.trim();
  if (!lat || !lon) return null;

  const location = process.env.WEATHER_LOCATION?.trim() || 'Local Sector';
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}` +
    `&longitude=${encodeURIComponent(lon)}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&hourly=temperature_2m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&forecast_days=5`;

  const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);

  const json = (await res.json()) as {
    current: {
      temperature_2m: number;
      apparent_temperature: number;
      relative_humidity_2m: number;
      wind_speed_10m: number;
      weather_code: number;
    };
    hourly: {
      time: string[];
      temperature_2m: number[];
      precipitation_probability: number[];
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
    };
  };

  const currentMeta = mapWmoCode(json.current.weather_code);
  const hourly = json.hourly.time.slice(0, 7).map((t, idx) => ({
    hour: idx === 0 ? 'Now' : t.slice(11, 16),
    tempC: Math.round(json.hourly.temperature_2m[idx] ?? json.current.temperature_2m),
    rainChance: Math.round(json.hourly.precipitation_probability[idx] ?? 0),
  }));

  const daily = json.daily.time.slice(0, 5).map((dateStr, idx) => {
    const day = new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' });
    const meta = mapWmoCode(json.daily.weather_code[idx] ?? 1);
    return {
      day,
      icon: meta.icon,
      lowC: Math.round(json.daily.temperature_2m_min[idx] ?? 0),
      highC: Math.round(json.daily.temperature_2m_max[idx] ?? 0),
    };
  });

  return {
    location,
    condition: currentMeta.condition,
    icon: currentMeta.icon,
    tempC: Math.round(json.current.temperature_2m * 10) / 10,
    feelsLikeC: Math.round(json.current.apparent_temperature * 10) / 10,
    humidityPercent: Math.round(json.current.relative_humidity_2m),
    windKph: Math.round(json.current.wind_speed_10m),
    hourly,
    daily,
  };
}
