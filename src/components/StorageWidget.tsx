import { HardDrive } from 'lucide-react';
import type { StorageSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

function formatCapacity(gb: number): string {
  return gb >= 1000 ? `${(gb / 1000).toFixed(2)} TB` : `${Math.round(gb)} GB`;
}

export function StorageWidget({ data }: { data: StorageSummary }) {
  const totalPct = (data.totalUsedGb / Math.max(1, data.totalCapacityGb)) * 100;

  return (
    <HudCard
      title="Storage Capacity"
      subtitle={`${formatCapacity(data.totalUsedGb)} / ${formatCapacity(data.totalCapacityGb)}`}
      icon={<HardDrive size={15} />}
      span={3}
      badge={<span className="hud-pill hud-pill--cyan mono">{totalPct.toFixed(0)}%</span>}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {data.volumes.map((vol) => {
          const pct = Math.min(100, (vol.usedGb / Math.max(1, vol.totalGb)) * 100);
          const freeGb = Math.max(0, vol.totalGb - vol.usedGb);
          const color =
            pct >= 90 || vol.health === 'critical'
              ? '#F43F5E'
              : pct >= 72 || vol.health === 'warning'
                ? '#F59E0B'
                : '#38BDF8';

          return (
            <div
              key={vol.id}
              style={{
                padding: '9px 11px',
                borderRadius: 12,
                background: 'rgba(7, 14, 27, 0.62)',
                border: '1px solid rgba(56, 189, 248, 0.12)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#F1F5F9' }}>{vol.label}</div>
                  <div className="mono" style={{ fontSize: '0.66rem', color: '#64748B' }}>
                    {vol.mountPath} {vol.fsType ? `· ${vol.fsType}` : ''}
                  </div>
                </div>
                <span className="mono" style={{ fontSize: '0.84rem', fontWeight: 700, color }}>
                  {pct.toFixed(0)}%
                </span>
              </div>

              <div className="micro-bar-track" style={{ height: 6 }}>
                <div
                  className="micro-bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: color,
                    boxShadow: `0 0 8px ${color}80`,
                  }}
                />
              </div>

              <div
                className="mono"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.67rem',
                  color: '#94A3B8',
                }}
              >
                <span>Used {formatCapacity(vol.usedGb)}</span>
                <span>Free {formatCapacity(freeGb)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </HudCard>
  );
}
