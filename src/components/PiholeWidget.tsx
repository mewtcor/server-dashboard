import { ShieldAlert } from 'lucide-react';
import type { PiholeStats } from '../types/telemetry';
import { HudCard } from './HudCard';
import { RadialGauge } from './RadialGauge';

export function PiholeWidget({ data }: { data: PiholeStats }) {
  const maxBar = Math.max(1, ...data.timeline.map((b) => b.total));
  const statusTone = data.status === 'enabled' ? 'ok' : data.status === 'degraded' ? 'warn' : 'alert';

  return (
    <HudCard
      title="Pi-hole Statistics"
      subtitle={`${data.domainsOnBlocklist.toLocaleString()} domains · ${data.activeClients} clients`}
      icon={<ShieldAlert size={15} />}
      span={4}
      badge={
        <span className={`hud-pill hud-pill--${statusTone}`}>
          <span className={`pulse-dot pulse-dot--${statusTone} pulse-dot--live`} />
          {data.status}
        </span>
      }
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12, alignItems: 'center' }}>
        <RadialGauge
          value={data.percentBlocked}
          label="Blocked"
          displayValue={`${data.percentBlocked.toFixed(1)}%`}
          color="#F43F5E"
          size={90}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="kpi-row">
            <div className="kpi-tile">
              <div className="kpi-label">Queries</div>
              <div className="kpi-value mono">{data.queriesToday.toLocaleString()}</div>
            </div>
            <div className="kpi-tile">
              <div className="kpi-label">Blocked</div>
              <div className="kpi-value mono" style={{ color: '#FDA4AF' }}>
                {data.blockedToday.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="chart-frame" style={{ padding: '8px 8px 6px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: 4,
                height: 46,
              }}
              aria-label="Hourly DNS query timeline"
            >
              {data.timeline.map((bucket) => {
                const totalH = Math.max(12, Math.round((bucket.total / maxBar) * 100));
                const blockedH = Math.round((bucket.blocked / Math.max(1, bucket.total)) * 100);
                return (
                  <div
                    key={bucket.timestamp}
                    title={`${bucket.timestamp}: ${bucket.total} queries (${bucket.blocked} blocked)`}
                    style={{
                      flex: 1,
                      height: `${totalH}%`,
                      borderRadius: '3px 3px 1px 1px',
                      background: 'rgba(56, 189, 248, 0.32)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: `${blockedH}%`,
                        background: '#F43F5E',
                        transition: 'height 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {data.topBlockedDomains.slice(0, 3).map((item) => (
          <div key={item.domain} className="row-item" style={{ padding: '5px 9px' }}>
            <span
              className="mono"
              style={{
                fontSize: '0.73rem',
                color: '#CBD5E1',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {item.domain}
            </span>
            <span className="tag-chip tag-chip--alert mono">{item.hits}</span>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
