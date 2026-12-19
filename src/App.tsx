import { useEffect, useState } from 'react';
import { Cpu, Lock, Pause, Play, Radio, Wifi } from 'lucide-react';
import { createInitialTelemetry, tickTelemetry } from './providers/mockTelemetry';
import type { DashboardTelemetry, TelemetryScenario } from './types/telemetry';
import { SecurityAccessGate } from './components/SecurityAccessGate';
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
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem('arc-hud-unlocked') === '1';
    } catch {
      return false;
    }
  });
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

  const handleUnlock = () => {
    setUnlocked(true);
    try {
      window.sessionStorage.setItem('arc-hud-unlocked', '1');
    } catch {
      // ignore storage restrictions
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    try {
      window.sessionStorage.removeItem('arc-hud-unlocked');
    } catch {
      // ignore
    }
  };

  const handleToggleScenario = () => {
    const next: TelemetryScenario = scenario === 'nominal' ? 'elevated' : 'nominal';
    setScenario(next);
    setTelemetry(createInitialTelemetry(next));
  };

  if (!unlocked) {
    return <SecurityAccessGate onUnlock={handleUnlock} />;
  }

  const datePart = now
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    .toUpperCase();
  const timePart = now.toLocaleTimeString('en-GB', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="hud-shell">
      <header className="top-bar">
        <div className="top-brand">
          <div className="top-chip" aria-hidden="true">
            <Cpu size={18} strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="top-brand-title">A.R.C. HOMELAB</h1>
            <div className="top-brand-sub mono">MISSION CONTROL DIVISION // NODE 01</div>
          </div>
        </div>

        <div className="top-telemetry mono">
          <span className="top-telemetry-item">
            <Wifi size={13} color="#67E8F9" />
            UPLINK 99.8%
          </span>
          <span className="top-telemetry-item">
            <Radio size={13} color="#67E8F9" />
            TAILNET SECURE
          </span>
          <span className="top-telemetry-clock">
            {datePart} // {timePart}
          </span>
        </div>

        <div className="top-actions">
          <div className="cadence-strip" role="group" aria-label="Refresh interval">
            {CADENCE_OPTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                className={`cadence-btn ${cadenceSec === sec ? 'cadence-btn--active' : ''}`}
                onClick={() => setCadenceSec(sec)}
              >
                {sec}S
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`stark-btn ${paused ? 'stark-btn--orange' : 'stark-btn--cyan'}`}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            {paused ? 'PAUSED' : 'ONLINE'}
          </button>

          <button type="button" className="stark-btn" onClick={handleLock} title="Lock HUD">
            <Lock size={12} />
            LOCK
          </button>
        </div>
      </header>

      <main className="mission-grid">
        {/* Left Column: Docker Stack + Storage Telemetry + Local Weather */}
        <div className="hud-col">
          <DockerWidget data={telemetry.docker} />
          <StorageWidget data={telemetry.storage} />
          <WeatherWidget data={telemetry.weather} />
        </div>

        {/* Center Column: Hero Arc Reactor Server Health + Dual Telemetry Sub-Panels */}
        <div className="hud-col">
          <ServerHealthWidget
            data={telemetry.server}
            scenario={scenario}
            onToggleScenario={handleToggleScenario}
          />
          <div className="center-subgrid">
            <InternetActivityWidget data={telemetry.internet} />
            <PiholeWidget data={telemetry.pihole} />
          </div>
        </div>

        {/* Right Column: Tailscale Holographic Mesh + Connected Devices Terminal + Family Calendar */}
        <div className="hud-col hud-col--right">
          <TailscaleWidget data={telemetry.tailscale} />
          <ConnectedDevicesWidget data={telemetry.devices} />
          <FamilyCalendarWidget data={telemetry.calendar} />
        </div>
      </main>

      <footer className="hud-footer mono">
        <span>© A.R.C. HOMELAB // INTERNAL USE ONLY</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#67E8F9' }}>
          MOCK STREAM ONLINE <span className="dot dot--cyan" />
        </span>
      </footer>
    </div>
  );
}
