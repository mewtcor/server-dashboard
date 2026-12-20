import { HardDrive } from 'lucide-react';
import { evaluateVolumeHealth, getVolumeRoundedPercent } from '../lib/thresholds';
import type { StorageSummary, TelemetrySource } from '../types/telemetry';
import { HudCard } from './HudCard';

function formatCap(gb: number): string {
  return gb >= 1000 ? `${(gb / 1000).toFixed(2)} TB` : `${Math.round(gb)} GB`;
}

export function StorageWidget({ data, source }: { data: StorageSummary; source?: TelemetrySource }) {
  const freeTotal = Math.max(0, data.totalCapacityGb - data.totalUsedGb);
  const evaluated = data.volumes.map((vol) => ({
    vol,
    pct: getVolumeRoundedPercent(vol),
    health: evaluateVolumeHealth(vol),
  }));

  const hasCritical = evaluated.some((item) => item.health === 'critical');
  const hasWarn = !hasCritical && evaluated.some((item) => item.health === 'warning');

  return (
    <HudCard
      title="STORAGE CAPACITY"
      icon={<HardDrive size={14} />}
      source={source}
      className={hasCritical ? 'stark-card--alert' : hasWarn ? 'stark-card--warn' : ''}
      rightMeta={
        <span style={{ color: hasCritical ? 'var(--red)' : hasWarn ? 'var(--orange)' : 'var(--cyan)' }}>
          {hasCritical ? 'ALERT' : hasWarn ? 'CHECK' : 'NOMINAL'}
        </span>
      }
    >
      <div className="tbar-group">
        {evaluated.map(({ vol, pct, health }) => {
          const fillClass =
            health === 'critical'
              ? 'tbar-fill--red'
              : health === 'warning'
                ? 'tbar-fill--orange'
                : 'tbar-fill--cyan';
          const valColor =
            health === 'critical' ? 'var(--red)' : health === 'warning' ? 'var(--orange)' : 'var(--cyan)';

          return (
            <div key={vol.id}>
              <div className="tbar-head">
                <span className="human-text" style={{ color: 'var(--text-primary)', fontSize: '0.76rem', fontWeight: 500 }}>
                  {vol.label}{' '}
                  <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>
                    {vol.mountPath}
                  </span>
                </span>
                <span className="mono" style={{ color: valColor, fontWeight: 700, fontSize: '0.7rem' }}>
                  {formatCap(vol.usedGb)} / {formatCap(vol.totalGb)} · {pct}%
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
          <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: 'var(--text-muted)' }}>TOTAL USED</div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--cyan)', marginTop: 2 }}>
            {formatCap(data.totalUsedGb)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: 'var(--text-muted)' }}>AVAILABLE</div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-secondary)', marginTop: 2 }}>
            {formatCap(freeTotal)}
          </div>
        </div>
      </div>
    </HudCard>
  );
}
