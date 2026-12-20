import { Power } from 'lucide-react';
import {
  SERVER_THRESHOLDS,
  evaluateCpuSeverity,
  evaluateRamSeverity,
  evaluateTempSeverity,
  getSeverityColor,
} from '../lib/thresholds';
import type { ServerHealth, TelemetryScenario, TelemetrySource } from '../types/telemetry';
import { SparklineChart } from './SparklineChart';

interface ServerHealthWidgetProps {
  data: ServerHealth;
  scenario: TelemetryScenario;
  source?: TelemetrySource;
  onToggleScenario: () => void;
}

function formatUptime(totalSeconds: number): string {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  return `${days}D ${String(hours).padStart(2, '0')}H ${String(mins).padStart(2, '0')}M`;
}

function ringProps(radius: number, pct: number) {
  const c = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, pct / 100));
  return {
    strokeDasharray: c,
    strokeDashoffset: c * (1 - clamped),
  };
}

export function ServerHealthWidget({ data, scenario, source, onToggleScenario }: ServerHealthWidgetProps) {
  const memPct = (data.memoryUsedGb / Math.max(1, data.memoryTotalGb)) * 100;
  const tempPct = Math.min(100, (data.cpuTempC / SERVER_THRESHOLDS.tempScaleMax) * 100);

  const cpuLevel = evaluateCpuSeverity(data.cpuPercent);
  const ramLevel = evaluateRamSeverity(data.memoryUsedGb, data.memoryTotalGb);
  const tempLevel = evaluateTempSeverity(data.cpuTempC);

  const cpuColor = getSeverityColor(cpuLevel);
  const memColor = ramLevel === 'nominal' ? 'var(--cyan-mid)' : getSeverityColor(ramLevel);
  const tempColor = tempLevel === 'nominal' ? 'var(--cyan-strong)' : getSeverityColor(tempLevel);

  const isCritical = data.status === 'critical';
  const isElevated = data.status === 'elevated';
  const cardState = isCritical ? 'stark-card--alert' : isElevated ? 'stark-card--warn' : '';
  const statusColor = isCritical ? 'var(--red)' : isElevated ? 'var(--orange)' : 'var(--cyan)';
  const statusText = isCritical
    ? 'CRITICAL LOAD / THERMAL'
    : isElevated
      ? 'ELEVATED TELEMETRY'
      : 'SYSTEMS NOMINAL';

  const outer = ringProps(96, data.cpuPercent);
  const middle = ringProps(78, memPct);
  const inner = ringProps(60, tempPct);

  return (
    <section className={`stark-card reactor-panel ${cardState}`.trim()} aria-label="Server Health">
      <div className="reactor-topbar mono">
        <span>SERVER HEALTH // {data.hostname.toUpperCase()}</span>
        <span className="live-feed-tag" style={{ color: statusColor }}>
          <span
            className={`dot ${isCritical ? 'dot--red' : isElevated ? 'dot--orange' : 'dot--cyan'}`}
          />
          {statusText}
          {source && (
            <span className={`source-badge source-badge--${source}`}>
              {source === 'live' ? 'LIVE' : 'MOCK'}
            </span>
          )}
        </span>
      </div>

      <div
        className="reactor-stage"
        role="img"
        aria-label={`Server health rings: CPU ${data.cpuPercent.toFixed(1)}%, Memory ${memPct.toFixed(0)}%, Temperature ${data.cpuTempC.toFixed(1)}°C`}
      >
        <span className="reactor-orbit-outer" aria-hidden="true" />
        <svg className="reactor-svg" viewBox="0 0 220 220">
          <circle cx="110" cy="110" r="96" fill="none" stroke="rgba(103, 232, 249, 0.1)" strokeWidth="8" />
          <circle cx="110" cy="110" r="78" fill="none" stroke="rgba(56, 189, 248, 0.1)" strokeWidth="7" />
          <circle cx="110" cy="110" r="60" fill="none" stroke="rgba(34, 211, 238, 0.1)" strokeWidth="6" />

          <circle
            className="reactor-arc"
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke={cpuColor}
            strokeWidth="8"
            strokeLinecap="butt"
            strokeDasharray={outer.strokeDasharray}
            strokeDashoffset={outer.strokeDashoffset}
            style={{ filter: 'drop-shadow(0 0 6px var(--cyan-soft))' }}
          />
          <circle
            className="reactor-arc"
            cx="110"
            cy="110"
            r="78"
            fill="none"
            stroke={memColor}
            strokeWidth="7"
            strokeLinecap="butt"
            strokeDasharray={middle.strokeDasharray}
            strokeDashoffset={middle.strokeDashoffset}
            style={{ filter: 'drop-shadow(0 0 5px var(--cyan-soft))' }}
          />
          <circle
            className="reactor-arc"
            cx="110"
            cy="110"
            r="60"
            fill="none"
            stroke={tempColor}
            strokeWidth="6"
            strokeLinecap="butt"
            strokeDasharray={inner.strokeDasharray}
            strokeDashoffset={inner.strokeDashoffset}
          />
        </svg>

        <div className="reactor-center-readout">
          <span className="reactor-value mono" style={{ color: cpuColor }}>
            {Math.round(data.cpuPercent)}%
          </span>
          <span className="reactor-caption mono">CPU CORE</span>
        </div>
      </div>

      <div className="reactor-legend mono">
        <div className="reactor-metric-chip">
          <span className="metric-chip-label">OUTER · CPU</span>
          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: cpuColor }}>
            {data.cpuPercent.toFixed(1)}%
          </span>
        </div>
        <div className="reactor-metric-chip">
          <span className="metric-chip-label">MID · RAM ({Math.round(memPct)}%)</span>
          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: memColor }}>
            {data.memoryUsedGb.toFixed(1)}/{data.memoryTotalGb}G
          </span>
        </div>
        <div className="reactor-metric-chip">
          <span className="metric-chip-label">INNER · TEMP (/{SERVER_THRESHOLDS.tempScaleMax}°)</span>
          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: tempColor }}>
            {data.cpuTempC.toFixed(1)}°C
          </span>
        </div>
      </div>

      <div style={{ width: '100%' }}>
        <SparklineChart
          series={[{ id: 'core-cpu', values: data.cpuHistory, color: cpuColor, fillOpacity: 0.22 }]}
          height={46}
          maxValue={100}
          ariaLabel={`CPU load history, currently ${data.cpuPercent.toFixed(1)}%`}
          labels={[
            `LOAD ${data.loadAverage.map((n) => n.toFixed(2)).join(' / ')}`,
            `UPTIME ${formatUptime(data.uptimeSeconds)}`,
          ]}
        />
      </div>

      <div className="reactor-footer mono">
        <span>HOST {data.hostname.toUpperCase()}</span>
        <button
          type="button"
          className={`stark-btn ${scenario === 'elevated' ? 'stark-btn--orange' : 'stark-btn--cyan'}`}
          onClick={onToggleScenario}
        >
          <Power size={12} />
          {scenario === 'elevated' ? 'RESTORE NOMINAL' : 'TEST HIGH LOAD'}
        </button>
      </div>
    </section>
  );
}
