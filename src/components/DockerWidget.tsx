import { useState } from 'react';
import { Shield } from 'lucide-react';
import type { DockerSummary, TelemetrySource } from '../types/telemetry';
import { HudCard } from './HudCard';

export function DockerWidget({ data, source }: { data: DockerSummary; source?: TelemetrySource }) {
  const [selectedId, setSelectedId] = useState<string>(data.containers[0]?.id ?? '');
  const selected = data.containers.find((c) => c.id === selectedId) ?? data.containers[0];
  const hasAlert = data.unhealthy > 0;

  return (
    <HudCard
      title="DOCKER // STACK"
      icon={<Shield size={14} />}
      source={source}
      className={hasAlert ? 'stark-card--alert' : ''}
      rightMeta={
        <span style={{ color: hasAlert ? 'var(--red)' : 'var(--cyan)' }}>
          {data.running}/{data.containers.length} UP{hasAlert ? ` · ${data.unhealthy} ERR` : ''}
        </span>
      }
    >
      <div className="armor-list" role="group" aria-label="Docker containers">
        {data.containers.map((c) => {
          const isSelected = selected?.id === c.id;
          const isUnhealthy = c.state === 'unhealthy' || c.state === 'restarting';
          const isHighCpu = c.cpuPercent >= 35;
          const dotClass = isUnhealthy
            ? 'dot--red'
            : c.state === 'exited'
              ? 'dot--muted'
              : isHighCpu
                ? 'dot--orange'
                : 'dot--cyan';

          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={isSelected}
              className={`armor-item ${isSelected ? 'armor-item--selected' : ''} ${isUnhealthy ? 'armor-item--alert' : ''}`}
              onClick={() => setSelectedId(c.id)}
            >
              <div className="armor-item__top">
                <span className="armor-item__name">{c.name}</span>
                <span className={`dot ${dotClass}`} aria-hidden="true" />
              </div>
              <div className="armor-item__meta mono">
                {c.state === 'running' ? `Up ${c.uptime}` : c.state.toUpperCase()} · {c.memoryMb} MB ·{' '}
                {c.cpuPercent.toFixed(1)}% CPU
              </div>
              <div className="armor-item__desc human-text">{c.image}</div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div
          className="mono"
          style={{
            paddingTop: 8,
            borderTop: '1px solid rgba(103, 232, 249, 0.12)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.68rem',
            letterSpacing: '0.06em',
            color: 'var(--text-secondary)',
          }}
        >
          <span>
            CPU{' '}
            <strong style={{ color: selected.cpuPercent >= 35 ? 'var(--orange)' : 'var(--cyan)' }}>
              {selected.cpuPercent.toFixed(1)}%
            </strong>
          </span>
          <span>
            MEM <strong style={{ color: 'var(--text-primary)' }}>{selected.memoryMb} MB</strong>
          </span>
          <span>
            PORTS <strong style={{ color: 'var(--cyan)' }}>{selected.ports?.join(',') || 'INTERNAL'}</strong>
          </span>
        </div>
      )}
    </HudCard>
  );
}
