import { useEffect, useState } from 'react';
import { Cpu, Lock, Maximize2, Minimize2, Palette, Pause, Play, Radio, Server, Wifi } from 'lucide-react';
import { fetchLiveTelemetry, mockTelemetryProvider } from './providers/telemetryProvider';
import type { TelemetryScenario, TelemetrySnapshot } from './types/telemetry';
import { LiveClock } from './components/LiveClock';
import { ServicesLaunchpad } from './components/ServicesLaunchpad';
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
const THEME_OPTIONS = [
  { id: 'stark', label: 'STARK' },
  { id: 'nebula', label: 'NEBULA' },
  { id: 'boreal', label: 'BOREAL' },
] as const;
type HudTheme = (typeof THEME_OPTIONS)[number]['id'];

export function App() {
  const [theme, setTheme] = useState<HudTheme>(() => {
    try {
      const saved = window.localStorage.getItem('arc-hud-theme');
      if (saved === 'nebula' || saved === 'boreal') return saved;
    } catch {
      // ignore storage errors
    }
    return 'stark';
  });
  const [locked, setLocked] = useState(false);
  const [kiosk, setKiosk] = useState(false);
  const [dataMode, setDataMode] = useState<'live' | 'mock'>('live');
  const [apiReachable, setApiReachable] = useState<boolean | null>(null);
  const [scenario, setScenario] = useState<TelemetryScenario>('nominal');
  const [paused, setPaused] = useState(false);
  const [cadenceSec, setCadenceSec] = useState<(typeof CADENCE_OPTIONS)[number]>(2);
  const [snapshot, setSnapshot] = useState<TelemetrySnapshot>(() =>
    mockTelemetryProvider.getInitial('nominal'),
  );

  useEffect(() => {
    if (paused) return;

    let cancelled = false;

    const poll = async () => {
      if (dataMode === 'live') {
        try {
          const liveSnap = await fetchLiveTelemetry(AbortSignal.timeout(3000));
          if (!cancelled) {
            setApiReachable(true);
            setSnapshot(liveSnap);
          }
          return;
        } catch {
          if (!cancelled) setApiReachable(false);
        }
      }
      if (!cancelled) {
        setSnapshot((prev) => mockTelemetryProvider.tick(prev, scenario, cadenceSec));
      }
    };

    void poll();
    const simTimer = window.setInterval(() => {
      void poll();
    }, cadenceSec * 1000);

    return () => {
      cancelled = true;
      window.clearInterval(simTimer);
    };
  }, [paused, scenario, cadenceSec, dataMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('arc-hud-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    if (!kiosk) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setKiosk(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [kiosk]);

  const handleToggleDataMode = () => {
    const next = dataMode === 'live' ? 'mock' : 'live';
    setDataMode(next);
    if (next === 'mock') {
      setSnapshot(mockTelemetryProvider.getInitial(scenario));
    }
  };

  const handleToggleScenario = () => {
    const next: TelemetryScenario = scenario === 'nominal' ? 'elevated' : 'nominal';
    setScenario(next);
    setDataMode('mock');
    setSnapshot(mockTelemetryProvider.getInitial(next));
  };

  if (locked) {
    return <SecurityAccessGate onUnlock={() => setLocked(false)} />;
  }

  const telemetry = snapshot.data;
  const totalModulesCount = Object.keys(snapshot.meta.modules).length;
  const liveModulesCount = Object.values(snapshot.meta.modules).filter((m) => m.source === 'live').length;
  const sourceLabel =
    dataMode === 'mock'
      ? 'MOCK MODE'
      : apiReachable === false
        ? 'API OFFLINE · MOCK FALLBACK'
        : `${liveModulesCount}/${totalModulesCount} LIVE · ${snapshot.meta.source.toUpperCase()}`;

  const wanColor =
    telemetry.internet.wanStatus === 'offline'
      ? 'var(--red)'
      : telemetry.internet.wanStatus === 'degraded'
        ? 'var(--orange)'
        : 'var(--cyan)';
  const tailnetColor =
    telemetry.tailscale.onlineCount === 0
      ? 'var(--red)'
      : telemetry.tailscale.onlineCount < telemetry.tailscale.totalCount
        ? 'var(--cyan)'
        : 'var(--green)';

  return (
    <div className={`hud-shell ${kiosk ? 'hud-shell--kiosk' : ''}`}>
      <header className="top-bar">
        <div className="top-brand">
          <div className="top-chip" aria-hidden="true">
            <Cpu size={17} strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="top-brand-title">A.R.C. HOMELAB</h1>
            <div className="top-brand-sub mono">MISSION CONTROL // {sourceLabel}</div>
          </div>
        </div>

        <div className="top-telemetry mono">
          {paused && (
            <span className="paused-banner" role="status" aria-live="polite">
              <span className="dot dot--orange" />
              PAUSED · FROZEN TELEMETRY
            </span>
          )}
          <span className="top-telemetry-item" style={{ color: wanColor }}>
            <Wifi size={13} />
            WAN {telemetry.internet.wanStatus.toUpperCase()}
          </span>
          <span className="top-telemetry-item" style={{ color: tailnetColor }}>
            <Radio size={13} />
            TAILNET {telemetry.tailscale.onlineCount}/{telemetry.tailscale.totalCount}
          </span>
          <LiveClock />
        </div>

        <div className="top-actions">
          {!kiosk && (
            <>
              <div className="cadence-strip" role="group" aria-label="Dashboard theme">
                <span className="theme-icon-slot" aria-hidden="true" title="Theme">
                  <Palette size={12} />
                </span>
                {THEME_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={theme === t.id}
                    className={`cadence-btn ${theme === t.id ? 'cadence-btn--active' : ''}`}
                    onClick={() => setTheme(t.id)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-pressed={dataMode === 'live'}
                className={`stark-btn ${dataMode === 'live' && apiReachable !== false ? 'stark-btn--cyan' : ''}`}
                onClick={handleToggleDataMode}
                title="Switch between Live API aggregator and pure Mock simulation"
              >
                <Server size={12} />
                {dataMode === 'live' ? 'API' : 'MOCK'}
              </button>

              <div className="cadence-strip" role="group" aria-label="Refresh interval">
                {CADENCE_OPTIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    aria-pressed={cadenceSec === sec}
                    className={`cadence-btn ${cadenceSec === sec ? 'cadence-btn--active' : ''}`}
                    onClick={() => setCadenceSec(sec)}
                  >
                    {sec}S
                  </button>
                ))}
              </div>

              <button
                type="button"
                aria-pressed={paused}
                className={`stark-btn ${paused ? 'stark-btn--orange' : 'stark-btn--cyan'}`}
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? <Play size={12} /> : <Pause size={12} />}
                {paused ? 'RESUME' : 'LIVE'}
              </button>

              <button type="button" className="stark-btn" onClick={() => setLocked(true)} title="Lock HUD">
                <Lock size={12} />
                LOCK
              </button>
            </>
          )}

          {kiosk && paused && (
            <button
              type="button"
              className="stark-btn stark-btn--orange"
              onClick={() => setPaused(false)}
            >
              <Play size={12} />
              RESUME
            </button>
          )}

          <button
            type="button"
            aria-pressed={kiosk}
            className={`stark-btn ${kiosk ? 'stark-btn--cyan' : ''}`}
            onClick={() => setKiosk((k) => !k)}
            title={kiosk ? 'Exit Kiosk Mode (Esc)' : '100vh Wall-Display Kiosk Mode'}
          >
            {kiosk ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            {kiosk ? 'EXIT KIOSK' : 'KIOSK'}
          </button>
        </div>
      </header>

      <div className="launchpad-wrap">
        <ServicesLaunchpad services={telemetry.services} source={snapshot.meta.modules.services.source} />
      </div>

      <main className="mission-grid">
        <div className="hud-col">
          <DockerWidget data={telemetry.docker} source={snapshot.meta.modules.docker.source} />
          <StorageWidget data={telemetry.storage} source={snapshot.meta.modules.storage.source} />
          <WeatherWidget data={telemetry.weather} source={snapshot.meta.modules.weather.source} />
        </div>

        <div className="hud-col">
          <ServerHealthWidget
            data={telemetry.server}
            scenario={scenario}
            source={snapshot.meta.modules.server.source}
            onToggleScenario={handleToggleScenario}
          />
          <div className="center-subgrid">
            <InternetActivityWidget data={telemetry.internet} source={snapshot.meta.modules.internet.source} />
            <PiholeWidget data={telemetry.pihole} source={snapshot.meta.modules.pihole.source} />
          </div>
        </div>

        <div className="hud-col hud-col--right">
          <TailscaleWidget data={telemetry.tailscale} source={snapshot.meta.modules.tailscale.source} />
          <ConnectedDevicesWidget data={telemetry.devices} source={snapshot.meta.modules.devices.source} />
          <FamilyCalendarWidget data={telemetry.calendar} source={snapshot.meta.modules.calendar.source} />
        </div>
      </main>

      {!kiosk && (
        <footer className="hud-footer mono">
          <span>© A.R.C. HOMELAB // {sourceLabel}</span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              color: paused ? 'var(--orange)' : 'var(--cyan)',
            }}
          >
            {paused ? 'TELEMETRY PAUSED' : `${snapshot.meta.source.toUpperCase()} STREAM LIVE`}{' '}
            <span className={`dot ${paused ? 'dot--orange' : 'dot--cyan'}`} />
          </span>
        </footer>
      )}
    </div>
  );
}
