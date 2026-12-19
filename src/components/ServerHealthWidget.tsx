import { Hexagon, Power } from 'lucide-react';
import type { ServerHealth, TelemetryScenario } from '../types/telemetry';

interface ServerHealthWidgetProps {
  data: ServerHealth;
  scenario: TelemetryScenario;
  onToggleScenario: () => void;
}

function formatUptime(totalSeconds: number): string {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  return `${days}D ${String(hours).padStart(2, '0')}H ${String(mins).padStart(2, '0')}M`;
}

export function ServerHealthWidget({ data, scenario, onToggleScenario }: ServerHealthWidgetProps) {
  const isCritical = data.status === 'critical';
  const isElevated = data.status === 'elevated';
  const coreClass = isCritical
    ? 'reactor-core-ring reactor-core-ring--alert'
    : isElevated
      ? 'reactor-core-ring reactor-core-ring--warn'
      : 'reactor-core-ring';

  const statusText = isCritical
    ? 'THERMAL / LOAD ALERT'
    : isElevated
      ? 'ELEVATED OUTPUT'
      : 'SYSTEMS NOMINAL';

  const statusColor = isCritical ? '#F43F5E' : isElevated ? '#F97316' : '#67E8F9';

  return (
    <section className="stark-card reactor-panel" aria-label="Server Health">
      <div className="reactor-topbar mono">
        <span>SERVER HEALTH / ARC-01</span>
        <span className="live-feed-tag">
          <span className="dot dot--cyan" />
          LIVE FEED
        </span>
      </div>

      <div className="reactor-stage">
        <span className="reactor-orbit-outer" aria-hidden="true" />
        <span className="reactor-orbit-mid" aria-hidden="true" />
        <div className={coreClass}>
          <Hexagon
            size={28}
            strokeWidth={1.6}
            color={statusColor}
            style={{ opacity: 0.75, marginBottom: 4 }}
          />
          <span className="reactor-value mono">{Math.round(data.cpuPercent)}%</span>
          <span className="reactor-caption">CPU OUTPUT</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div>
          <h2 className="reactor-status-title" style={{ color: statusColor }}>
            {statusText}
          </h2>
          <div className="reactor-status-sub mono">
            {data.hostname} // LOAD {data.loadAverage.map((n) => n.toFixed(2)).join(' · ')}
          </div>
        </div>

        <button
          type="button"
          className={`stark-btn ${scenario === 'elevated' ? 'stark-btn--cyan' : 'stark-btn--orange'}`}
          onClick={onToggleScenario}
        >
          <Power size={13} />
          {scenario === 'elevated' ? 'RESTORE NOMINAL' : 'SIMULATE HIGH LOAD'}
        </button>
      </div>

      <div className="reactor-footer mono">
        <span>TEMP {data.cpuTempC.toFixed(1)}°C</span>
        <span>
          RAM {data.memoryUsedGb.toFixed(1)} / {data.memoryTotalGb} GB
        </span>
        <span>UPTIME {formatUptime(data.uptimeSeconds)}</span>
      </div>
    </section>
  );
}
