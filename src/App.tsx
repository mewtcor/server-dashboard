import { useEffect, useState } from 'react';
import { Flame, Pause, Play, Radar, ShieldCheck } from 'lucide-react';
import { createInitialTelemetry, tickTelemetry } from './providers/mockTelemetry';
import type { DashboardTelemetry, TelemetryScenario } from './types/telemetry';
import { ServerHealthWidget } from './components/ServerHealthWidget';
import { InternetActivityWidget } from './components/InternetActivityWidget';
import { PiholeWidget } from './components/PiholeWidget';
import { DockerWidget } from './components/DockerWidget';
import { StorageWidget } from './components/StorageWidget';
import { TailscaleWidget } from './components/TailscaleWidget';
import { ConnectedDevicesWidget } from './components/ConnectedDevicesWidget';
import { FamilyCalendarWidget } from './components/FamilyCalendarWidget';
import { WeatherWidget } from './components/WeatherWidget';

const CADENCE_OPTIONS = [1, 2, 5] as const;

export function App() {
  const [scenario, setScenario] = useState<TelemetryScenario>('nominal');
  const [paused, setPaused] = useState(false);
  const [cadenceSec, setCadenceSec] = useState<(typeof CADENCE_OPTIONS)[number]>(2);
  const [telemetry, setTelemetry] = useState<DashboardTelemetry>(() => createInitialTelemetry('nominal'));
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const clockTimer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    if (paused) return;
    const simTimer = window.setInterval(() => {
      setTelemetry((prev) => tickTelemetry(prev, scenario, cadenceSec));
    }, cadenceSec * 1000);
    return () => window.clearInterval(simTimer);
  }, [paused, scenario, cadenceSec]);

  const handleScenarioSwitch = (next: TelemetryScenario) => {
    setScenario(next);
    setTelemetry(createInitialTelemetry(next));
  };

  const hasAlerts =
    telemetry.server.status === 'critical' ||
    telemetry.docker.unhealthy > 0 ||
    telemetry.storage.volumes.some((v) => v.health === 'critical');
  const hasElevated =
    !hasAlerts &&
    (telemetry.server.status === 'elevated' || telemetry.internet.wanStatus === 'degraded');

  const systemTone = hasAlerts ? 'alert' : hasElevated ? 'warn' : 'ok';
  const systemLabel = hasAlerts
    ? 'Alert Active'
    : hasElevated
      ? 'Elevated Load'
      : 'All Systems Nominal';

  return (
    <div className="hud-shell">
      <header className="command-bar">
        <div className="command-brand">
          <div className="arc-emblem" aria-hidden="true">
            <Radar size={18} />
          </div>
          <div>
            <h1 className="brand-title">A.R.C. Mission Control</h1>
            <div className="brand-sub mono">Home Server Telemetry HUD · Mock Stream</div>
          </div>
        </div>

        <div className="command-controls">
          <span className={`hud-pill hud-pill--${systemTone}`}>
            <span className={`pulse-dot pulse-dot--${systemTone} pulse-dot--live`} />
            {systemLabel}
          </span>

          <div className="seg-group" role="group" aria-label="Telemetry scenario">
            <button
              type="button"
              className={`seg-btn ${scenario === 'nominal' ? 'seg-btn--active' : ''}`}
              onClick={() => handleScenarioSwitch('nominal')}
            >
              <ShieldCheck size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
              Nominal
            </button>
            <button
              type="button"
              className={`seg-btn ${scenario === 'elevated' ? 'seg-btn--active' : ''}`}
              onClick={() => handleScenarioSwitch('elevated')}
            >
              <Flame size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
              High Load
            </button>
          </div>

          <div className="seg-group" role="group" aria-label="Refresh cadence">
            {CADENCE_OPTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                className={`seg-btn ${cadenceSec === sec ? 'seg-btn--active' : ''}`}
                onClick={() => setCadenceSec(sec)}
              >
                {sec}s
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`hud-btn ${paused ? 'hud-btn--warn' : 'hud-btn--active'}`}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
            {paused ? 'Resume' : 'Live'}
          </button>

          <div className="command-clock mono">
            <span className="clock-time">
              {now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            <span className="clock-date">
              {now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
        </div>
      </header>

      <main className="bento-grid">
        {/* Row 1 — Core Telemetry */}
        <ServerHealthWidget data={telemetry.server} />
        <InternetActivityWidget data={telemetry.internet} />
        <PiholeWidget data={telemetry.pihole} />

        {/* Row 2 — Infrastructure */}
        <DockerWidget data={telemetry.docker} />
        <StorageWidget data={telemetry.storage} />
        <TailscaleWidget data={telemetry.tailscale} />

        {/* Row 3 — Home & Environment */}
        <ConnectedDevicesWidget data={telemetry.devices} />
        <FamilyCalendarWidget data={telemetry.calendar} />
        <WeatherWidget data={telemetry.weather} />
      </main>
    </div>
  );
}
