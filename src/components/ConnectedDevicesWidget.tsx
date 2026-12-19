import { useState } from 'react';
import { Terminal } from 'lucide-react';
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

export function ConnectedDevicesWidget({ data }: { data: ConnectedDevicesSummary }) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const visible = filter === 'all' ? data.devices : data.devices.filter((d) => d.category === filter);

  return (
    <HudCard
      title="CONNECTED DEVICES"
      icon={<Terminal size={14} />}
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

      <div className="terminal-box">
        <div
          className="mono"
          style={{
            fontSize: '0.62rem',
            letterSpacing: '0.16em',
            color: '#F97316',
            marginBottom: 4,
          }}
        >
          LAN ARP TABLE // LIVE STREAM
        </div>
        <div className="scroll-list" style={{ maxHeight: 164 }}>
          {visible.map((device) => (
            <div
              key={device.id}
              className="mono"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.68rem',
                lineHeight: 1.55,
              }}
            >
              <span
                style={{
                  color: device.status === 'idle' ? '#4B6975' : device.status === 'new' ? '#67E8F9' : '#4ADE80',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                &gt; [{device.ip}] {device.name}
              </span>
              <span style={{ color: '#7EA3B0', flexShrink: 0, fontSize: '0.62rem' }}>
                {device.connection === 'ethernet' ? 'ETH' : 'WIFI'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </HudCard>
  );
}
