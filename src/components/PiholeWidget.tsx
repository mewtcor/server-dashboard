import { ShieldAlert } from 'lucide-react';
import type { PiholeStats } from '../types/telemetry';
import { HudCard } from './HudCard';

export function PiholeWidget({ data }: { data: PiholeStats }) {
  const topBlocked = data.topBlockedDomains[0];
  const isDegraded = data.status !== 'enabled';
  const shieldIntegrity = data.status === 'enabled' ? 99 : data.status === 'degraded' ? 76 : 0;

  return (
    <HudCard
      title="PI-HOLE // DNS"
      icon={<ShieldAlert size={14} />}
      className={isDegraded ? 'stark-card--warn' : ''}
      rightMeta={
        <span style={{ color: isDegraded ? '#F97316' : '#67E8F9' }}>
          {data.status === 'enabled' ? 'ACTIVE' : data.status.toUpperCase()}
        </span>
      }
    >
      <div className="tbar-group">
        <div>
          <div className="tbar-head mono">
            <span style={{ color: '#8AA9B5' }}>QUERIES BLOCKED</span>
            <span style={{ color: '#67E8F9', fontWeight: 700 }}>{data.percentBlocked.toFixed(1)}%</span>
          </div>
          <div className="tbar-track">
            <div className="tbar-fill tbar-fill--cyan" style={{ width: `${Math.min(100, data.percentBlocked * 2.2)}%` }} />
          </div>
        </div>

        <div>
          <div className="tbar-head mono">
            <span style={{ color: '#8AA9B5' }}>GRAVITY SHIELD</span>
            <span style={{ color: isDegraded ? '#F97316' : '#38BDF8', fontWeight: 700 }}>{shieldIntegrity}%</span>
          </div>
          <div className="tbar-track">
            <div
              className={`tbar-fill ${isDegraded ? 'tbar-fill--orange' : 'tbar-fill--slate'}`}
              style={{ width: `${shieldIntegrity}%` }}
            />
          </div>
        </div>
      </div>

      <div
        className="mono"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.65rem',
          color: '#8AA9B5',
        }}
      >
        <span>TOTAL {data.queriesToday.toLocaleString()}</span>
        <span>BLOCKED {data.blockedToday.toLocaleString()}</span>
      </div>

      <div
        className="mono"
        style={{ fontSize: '0.66rem', color: '#67E8F9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
      >
        &gt; drop {topBlocked?.domain ?? 'ad-telemetry'} ({topBlocked?.hits ?? 0})
        <span className="cursor-blink">_</span>
      </div>
    </HudCard>
  );
}
