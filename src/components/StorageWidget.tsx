import { HardDrive } from 'lucide-react';
import type { StorageSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

function formatTb(gb: number): string {
  return gb >= 1000 ? `${(gb / 1000).toFixed(2)} TB` : `${Math.round(gb)} GB`;
}

export function StorageWidget({ data }: { data: StorageSummary }) {
  const freeTotal = Math.max(0, data.totalCapacityGb - data.totalUsedGb);

  return (
    <HudCard title="STORAGE CAPACITY" icon={<HardDrive size={14} />}>
      <div className="tbar-group">
        {data.volumes.map((vol, idx) => {
          const pct = Math.min(100, Math.round((vol.usedGb / Math.max(1, vol.totalGb)) * 100));
          const isCritical = pct >= 90 || vol.health === 'critical';
          const isWarn = !isCritical && (pct >= 72 || vol.health === 'warning' || idx === 1);
          const fillClass = isCritical
            ? 'tbar-fill--red'
            : isWarn
              ? 'tbar-fill--orange'
              : 'tbar-fill--cyan';
          const valColor = isCritical ? '#F43F5E' : isWarn ? '#F97316' : '#67E8F9';

          return (
            <div key={vol.id}>
              <div className="tbar-head mono">
                <span style={{ color: '#7EA3B0' }}>
                  {vol.label} <span style={{ color: '#4B6975' }}>({vol.mountPath})</span>
                </span>
                <span style={{ color: valColor, fontWeight: 700 }}>{pct}%</span>
              </div>
              <div className="tbar-track">
                <div className={`tbar-fill ${fillClass}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="mono"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
          paddingTop: 10,
          borderTop: '1px solid rgba(103, 232, 249, 0.12)',
        }}
      >
        <div>
          <div style={{ fontSize: '0.6rem', letterSpacing: '0.16em', color: '#4B6975' }}>TOTAL USED</div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#67E8F9', marginTop: 3 }}>
            {formatTb(data.totalUsedGb)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.6rem', letterSpacing: '0.16em', color: '#4B6975' }}>AVAILABLE</div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#F97316', marginTop: 3 }}>
            {formatTb(freeTotal)}
          </div>
        </div>
      </div>
    </HudCard>
  );
}
