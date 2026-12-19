import { useState } from 'react';
import { Cable, Laptop, Router, Smartphone, Tv, Wifi } from 'lucide-react';
import type { ConnectedDevice, ConnectedDevicesSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

type CategoryFilter = 'all' | ConnectedDevice['category'];

const FILTERS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'ALL' },
  { id: 'infrastructure', label: 'INFRA' },
  { id: 'workstation', label: 'WORK' },
  { id: 'mobile', label: 'MOBILE' },
  { id: 'media', label: 'MEDIA' },
  { id: 'iot', label: 'IOT' },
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
  const visible = filter === 'all' ? data.devices : data.devices.filter((d) => d.category === filter);

  return (
    <HudCard
      title="CONNECTED DEVICES"
      icon={<Wifi size={14} />}
      rightMeta={`${data.onlineCount}/${data.totalKnown} LAN`}
    >
      <div className="filter-strip" role="tablist" aria-label="Filter LAN devices">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            className={`filter-tab ${filter === f.id ? 'filter-tab--active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="scroll-list" style={{ maxHeight: 164 }}>
        {visible.map((device) => (
          <div key={device.id} className="stark-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <span
                className={`dot ${
                  device.status === 'new' ? 'dot--cyan' : device.status === 'online' ? 'dot--green' : 'dot--muted'
                }`}
              />
              <span style={{ color: '#52707C', display: 'inline-flex' }}>
                {categoryIcon(device.category)}
              </span>
              <div style={{ minWidth: 0 }}>
                <div
                  className="human-text"
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 500,
                    color: device.status === 'idle' ? '#8AA9B5' : '#E6FBFF',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {device.name}
                </div>
                <div className="mono" style={{ fontSize: '0.62rem', color: '#52707C' }}>
                  {device.ip}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              {device.status === 'new' && <span className="tag-outline">NEW</span>}
              <span title={device.connection} style={{ color: '#67E8F9', display: 'inline-flex', opacity: 0.8 }}>
                {device.connection === 'ethernet' ? <Cable size={12} /> : <Wifi size={12} />}
              </span>
              <span className="mono" style={{ fontSize: '0.62rem', color: '#8AA9B5', minWidth: 40, textAlign: 'right' }}>
                {device.lastSeen}
              </span>
            </div>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
