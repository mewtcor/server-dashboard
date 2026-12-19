import { useState } from 'react';
import { Shield } from 'lucide-react';
import type { DockerSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

export function DockerWidget({ data }: { data: DockerSummary }) {
  const [selectedId, setSelectedId] = useState<string>(data.containers[0]?.id ?? '');
  const selected = data.containers.find((c) => c.id === selectedId) ?? data.containers[0];

  return (
    <HudCard
      title="DOCKER // ACTIVE"
      icon={<Shield size={14} />}
      rightMeta={`${data.running}/${data.containers.length}`}
    >
      <div className="armor-list" role="listbox" aria-label="Docker containers">
        {data.containers.map((c) => {
          const isSelected = selected?.id === c.id;
          const dotClass =
            c.state === 'unhealthy' || c.state === 'restarting'
              ? 'dot--red'
              : c.state === 'exited'
                ? 'dot--muted'
                : c.cpuPercent > 25
                  ? 'dot--orange'
                  : 'dot--cyan';

          return (
            <button
              key={c.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              className={`armor-item ${isSelected ? 'armor-item--selected' : ''}`}
              onClick={() => setSelectedId(c.id)}
            >
              <div className="armor-item__top">
                <span className="armor-item__name">{c.name}</span>
                <span className={`dot ${dotClass}`} />
              </div>
              <div className="armor-item__meta mono">
                {c.state === 'running' ? `UP ${c.uptime}` : c.state} · {c.memoryMb} MB
              </div>
              <div className="armor-item__desc mono">{c.image}</div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div
          className="mono"
          style={{
            paddingTop: 10,
            borderTop: '1px solid rgba(103, 232, 249, 0.12)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.64rem',
            letterSpacing: '0.1em',
            color: '#7EA3B0',
          }}
        >
          <span>
            CPU <strong style={{ color: '#67E8F9' }}>{selected.cpuPercent.toFixed(1)}%</strong>
          </span>
          <span>
            MEM <strong style={{ color: '#F97316' }}>{selected.memoryMb} MB</strong>
          </span>
          <span>
            PORTS <strong style={{ color: '#E6FBFF' }}>{selected.ports?.join(',') || 'INTERNAL'}</strong>
          </span>
        </div>
      )}
    </HudCard>
  );
}
