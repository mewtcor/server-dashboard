import { useState } from 'react';
import { Cable, Laptop, Router, Smartphone, Tv, Wifi } from 'lucide-react';
import type { ConnectedDevice, ConnectedDevicesSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

type CategoryFilter = 'all' | ConnectedDevice['category'];

const FILTERS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'infrastructure', label: 'Infra' },
  { id: 'workstation', label: 'Work' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'media', label: 'Media' },
  { id: 'iot', label: 'IoT' },
];

function categoryIcon(cat: ConnectedDevice['category']) {
  switch (cat) {
    case 'workstation':
      return <Laptop size={13} />;
    case 'mobile':
      return <Smartphone size={13} />;
    case 'media':
      return <Tv size={13} />;
    default:
      return <Router size={13} />;
  }
}

export function ConnectedDevicesWidget({ data }: { data: ConnectedDevicesSummary }) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const visible =
    filter === 'all' ? data.devices : data.devices.filter((d) => d.category === filter);
  const onlinePct = (data.onlineCount / Math.max(1, data.totalKnown)) * 100;

  return (
    <HudCard
      title="Connected Devices"
      subtitle={`${data.onlineCount} active · ${data.idleCount} idle`}
      icon={<Wifi size={15} />}
      span={4}
      badge={<span className="hud-pill hud-pill--cyan mono">{data.totalKnown} LAN</span>}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="micro-bar-track" style={{ height: 6 }}>
          <div
            className="micro-bar-fill"
            style={{ width: `${onlinePct}%`, background: 'linear-gradient(90deg, #38BDF8, #2DD4BF)' }}
          />
        </div>
        <div className="filter-pills" role="tablist" aria-label="Device category filter">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`filter-pill ${filter === f.id ? 'filter-pill--active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="scroll-list" style={{ maxHeight: 196 }}>
        {visible.map((device) => {
          const dotTone =
            device.status === 'new' ? 'cyan' : device.status === 'online' ? 'ok' : 'muted';
          return (
            <div key={device.id} className="row-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span
                  className={`pulse-dot pulse-dot--${dotTone} ${device.status !== 'idle' ? 'pulse-dot--live' : ''}`}
                />
                <span style={{ color: '#94A3B8', display: 'inline-flex' }}>
                  {categoryIcon(device.category)}
                </span>
                <div style={{ minWidth: 0 }}>
                  <div
                    className="mono"
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      color: '#F1F5F9',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {device.name}
                  </div>
                  <div className="mono" style={{ fontSize: '0.66rem', color: '#64748B' }}>
                    {device.ip}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                {device.status === 'new' && <span className="tag-chip">NEW</span>}
                <span
                  title={device.connection}
                  style={{ color: device.connection === 'ethernet' ? '#38BDF8' : '#2DD4BF', display: 'inline-flex' }}
                >
                  {device.connection === 'ethernet' ? <Cable size={13} /> : <Wifi size={13} />}
                </span>
                <span className="mono" style={{ fontSize: '0.67rem', color: '#94A3B8', minWidth: 42, textAlign: 'right' }}>
                  {device.lastSeen}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </HudCard>
  );
}
