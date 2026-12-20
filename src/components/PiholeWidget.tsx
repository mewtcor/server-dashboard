import { ShieldAlert } from 'lucide-react';
import type { PiholeStats, TelemetrySource } from '../types/telemetry';
import { HudCard } from './HudCard';

export function PiholeWidget({ data, source }: { data: PiholeStats; source?: TelemetrySource }) {
  const isDisabled = data.status === 'disabled';
  const isDegraded = data.status === 'degraded';
  const cardState = isDisabled ? 'stark-card--alert' : isDegraded ? 'stark-card--warn' : '';
  const statusColor = isDisabled ? 'var(--red)' : isDegraded ? 'var(--orange)' : 'var(--cyan)';

  const blockedPct = Math.min(100, Math.max(0, data.percentBlocked));
  const maxBar = Math.max(1, ...data.timeline.map((b) => b.total));
  const activeDomain =
    data.topBlockedDomains[data.queriesToday % Math.max(1, data.topBlockedDomains.length)] ??
    data.topBlockedDomains[0];

  return (
    <HudCard
      title="PI-HOLE // DNS"
      icon={<ShieldAlert size={14} />}
      source={source}
      className={cardState}
      rightMeta={<span style={{ color: statusColor }}>{data.status === 'enabled' ? 'ACTIVE' : data.status.toUpperCase()}</span>}
    >
      <div>
        <div className="tbar-head mono">
          <span style={{ color: 'var(--text-secondary)' }}>BLOCKED RATE (0–100%)</span>
          <span style={{ color: 'var(--cyan)', fontWeight: 700 }}>{blockedPct.toFixed(1)}%</span>
        </div>
        <div className="tbar-track">
          <div className="tbar-fill tbar-fill--cyan" style={{ width: `${blockedPct}%` }} />
        </div>
      </div>

      {/* Real 16-bucket hourly DNS query vs blocked timeline */}
      <div
        className="chart-frame"
        role="img"
        aria-label={`DNS query timeline across ${data.timeline.length} hours`}
        style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 42, padding: '6px 6px 4px' }}
      >
        {data.timeline.map((bucket) => {
          const totalH = Math.max(8, Math.round((bucket.total / maxBar) * 100));
          const blockedH = Math.round((bucket.blocked / Math.max(1, bucket.total)) * 100);
          return (
            <div
              key={bucket.timestamp}
              title={`${bucket.timestamp}: ${bucket.total} queries (${bucket.blocked} blocked)`}
              style={{
                flex: 1,
                height: `${totalH}%`,
                background: 'var(--cyan-soft)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
              }}
            >
              <div style={{ height: `${blockedH}%`, background: 'var(--cyan)' }} />
            </div>
          );
        })}
      </div>

      <div
        className="mono"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.68rem',
          color: 'var(--text-secondary)',
        }}
      >
        <span>Q {data.queriesToday.toLocaleString()}</span>
        <span>BLK {data.blockedToday.toLocaleString()}</span>
        <span>{data.activeClients} CLIENTS</span>
      </div>

      <div
        className="mono"
        style={{ fontSize: '0.68rem', color: 'var(--cyan)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
      >
        &gt; drop {activeDomain?.domain ?? 'none'} ({activeDomain?.hits ?? 0})
        <span className="cursor-blink">_</span>
      </div>
    </HudCard>
  );
}
