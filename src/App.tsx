import { useEffect, useState } from 'react';
import { Cpu, Lock, Maximize2, Minimize2, Pause, Play, Radio, Wifi } from 'lucide-react';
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
  // Default straight into HUD for frictionless daily use; LOCK button engages Security Access gate
  const [locked, setLocked] = useState(false);
  const [kiosk, setKiosk] = useState(false);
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

  useEffect(() => {
    if (!kiosk) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setKiosk(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [kiosk]);

  const handleToggleScenario = () => {
    const next: TelemetryScenario = scenario === 'nominal' ? 'elevated' : 'nominal';
    setScenario(next);
    setTelemetry(createInitialTelemetry(next));
  };

  if (locked) {
    return <SecurityAccessGate onUnlock={() => setLocked(false)} />;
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
    <div className={`hud-shell ${kiosk ? 'hud-shell--kiosk' : ''}`}>
      <header className="top-bar">
        <div className="top-brand">
          <div className="top-chip" aria-hidden="true">
            <Cpu size={17} strokeWidth={1.7} />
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
          {!kiosk && (
            <>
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

              <button type="button" className="stark-btn" onClick={() => setLocked(true)} title="Lock HUD">
                <Lock size={12} />
                LOCK
              </button>
            </>
          )}

          <button
            type="button"
            className={`stark-btn ${kiosk ? 'stark-btn--cyan' : ''}`}
            onClick={() => setKiosk((k) => !k)}
            title={kiosk ? 'Exit Kiosk Mode (Esc)' : '100vh Wall-Display Kiosk Mode'}
          >
            {kiosk ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            {kiosk ? 'EXIT KIOSK' : 'KIOSK'}
          </button>
        </div>
      </header>

      <main className="mission-grid">
        <div className="hud-col">
          <DockerWidget data={telemetry.docker} />
          <StorageWidget data={telemetry.storage} />
          <WeatherWidget data={telemetry.weather} />
        </div>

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

        <div className="hud-col hud-col--right">
          <TailscaleWidget data={telemetry.tailscale} />
          <ConnectedDevicesWidget data={telemetry.devices} />
          <FamilyCalendarWidget data={telemetry.calendar} />
        </div>
      </main>

      {!kiosk && (
        <footer className="hud-footer mono">
          <span>© A.R.C. HOMELAB // INTERNAL USE ONLY</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: '#67E8F9' }}>
            MOCK STREAM ONLINE <span className="dot dot--cyan" />
          </span>
        </footer>
      )}
    </div>
  );
}
