import { HardDrive } from 'lucide-react';
import type { StorageSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

function formatTb(gb: number): string {
  return gb >= 1000 ? `${(gb / 1000).toFixed(2)} TB` : `${Math.round(gb)} GB`;
}

export function StorageWidget({ data }: { data: StorageSummary }) {
  const freeTotal = Math.max(0, data.totalCapacityGb - data.totalUsedGb);
  const hasCritical = data.volumes.some((v) => v.usedGb / Math.max(1, v.totalGb) >= 0.9 || v.health === 'critical');
  const hasWarn = !hasCritical && data.volumes.some((v) => v.usedGb / Math.max(1, v.totalGb) >= 0.72 || v.health === 'warning');

  return (
    <HudCard
      title="STORAGE CAPACITY"
      icon={<HardDrive size={14} />}
      className={hasCritical ? 'stark-card--alert' : hasWarn ? 'stark-card--warn' : ''}
      rightMeta={hasCritical ? 'ALERT' : hasWarn ? 'CHECK' : 'NOMINAL'}
    >
      <div className="tbar-group">
        {data.volumes.map((vol) => {
          const pct = Math.min(100, Math.round((vol.usedGb / Math.max(1, vol.totalGb)) * 100));
          const isCritical = pct >= 90 || vol.health === 'critical';
          const isWarn = !isCritical && (pct >= 72 || vol.health === 'warning');
          const fillClass = isCritical
            ? 'tbar-fill--red'
            : isWarn
              ? 'tbar-fill--orange'
              : 'tbar-fill--cyan';
          const valColor = isCritical ? '#F43F5E' : isWarn ? '#F97316' : '#67E8F9';

          return (
            <div key={vol.id}>
              <div className="tbar-head">
                <span className="human-text" style={{ color: '#E6FBFF', fontSize: '0.75rem', fontWeight: 500 }}>
                  {vol.label}{' '}
                  <span className="mono" style={{ color: '#52707C', fontSize: '0.64rem' }}>
                    {vol.mountPath}
                  </span>
                </span>
                <span className="mono" style={{ color: valColor, fontWeight: 700 }}>
                  {pct}%
                </span>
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
          paddingTop: 8,
          borderTop: '1px solid rgba(103, 232, 249, 0.12)',
        }}
      >
        <div>
          <div style={{ fontSize: '0.58rem', letterSpacing: '0.16em', color: '#52707C' }}>TOTAL USED</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#67E8F9', marginTop: 2 }}>
            {formatTb(data.totalUsedGb)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.58rem', letterSpacing: '0.16em', color: '#52707C' }}>AVAILABLE</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#8AA9B5', marginTop: 2 }}>
            {formatTb(freeTotal)}
          </div>
        </div>
      </div>
    </HudCard>
  );
}
