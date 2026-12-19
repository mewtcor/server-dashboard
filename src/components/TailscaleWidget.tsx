import { Network } from 'lucide-react';
import type { TailscaleSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

const NODE_COORDS: Array<[number, number]> = [
  [54, 28],
  [246, 28],
  [258, 96],
  [50, 98],
  [150, 118],
];

export function TailscaleWidget({ data }: { data: TailscaleSummary }) {
  const hub = data.peers[0];
  const satellites = data.peers.slice(1, 6);

  return (
    <HudCard
      title="TAILSCALE // MESH"
      icon={<Network size={14} />}
      rightMeta={`${data.onlineCount}/${data.totalCount} ONLINE`}
    >
      <div className="blueprint-box">
        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.58rem',
            letterSpacing: '0.16em',
            color: '#F97316',
            marginBottom: 4,
          }}
        >
          <span>TAILNET / SCHEMATIC</span>
          <span>{data.tailnetName.toUpperCase()}</span>
        </div>

        <svg width="100%" height="132" viewBox="0 0 300 132" style={{ display: 'block' }}>
          {/* Mesh links */}
          {satellites.map((peer, i) => {
            const [x, y] = NODE_COORDS[i] ?? [150, 20];
            const stroke = !peer.online
              ? 'rgba(148, 163, 184, 0.25)'
              : peer.connectionType === 'direct'
                ? '#67E8F9'
                : '#F97316';
            return (
              <g key={peer.id}>
                <line
                  x1={150}
                  y1={64}
                  x2={x}
                  y2={y}
                  stroke={stroke}
                  strokeWidth={1.3}
                  strokeDasharray={peer.connectionType === 'relay' ? '4 4' : undefined}
                  opacity={peer.online ? 0.85 : 0.35}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={5.5}
                  fill="#020A0E"
                  stroke={stroke}
                  strokeWidth={1.6}
                />
                <text
                  x={x}
                  y={y > 85 ? y + 14 : y - 9}
                  textAnchor="middle"
                  fill={peer.online ? '#E6FBFF' : '#4B6975'}
                  fontSize="8.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {peer.hostname.slice(0, 12)}
                </text>
              </g>
            );
          })}

          {/* Central Hub Node */}
          <circle
            cx={150}
            cy={64}
            r={18}
            fill="rgba(103, 232, 249, 0.14)"
            stroke="#67E8F9"
            strokeWidth={1.8}
          />
          <circle cx={150} cy={64} r={5} fill="#67E8F9" />
          <text
            x={150}
            y={40}
            textAnchor="middle"
            fill="#67E8F9"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            {hub?.hostname ?? 'ARC-NODE-01'}
          </text>
        </svg>

        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.58rem',
            letterSpacing: '0.14em',
            color: '#7EA3B0',
            marginTop: 4,
          }}
        >
          <span>DIRECT: CYAN · DERP: ORANGE</span>
          <span style={{ color: '#4ADE80' }}>VERIFIED</span>
        </div>
      </div>

      <div className="scroll-list" style={{ maxHeight: 132 }}>
        {data.peers.map((peer) => (
          <div key={peer.id} className="stark-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <span
                className={`dot ${
                  !peer.online ? 'dot--muted' : peer.connectionType === 'direct' ? 'dot--cyan' : 'dot--orange'
                }`}
              />
              <span
                className="mono"
                style={{
                  fontSize: '0.72rem',
                  color: peer.online ? '#E6FBFF' : '#4B6975',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {peer.hostname}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              {peer.online ? (
                <>
                  <span className={`tag-outline ${peer.connectionType === 'relay' ? 'tag-outline--orange' : ''}`}>
                    {peer.connectionType === 'direct' ? 'DIRECT' : 'DERP'}
                  </span>
                  <span className="mono" style={{ fontSize: '0.66rem', color: '#7EA3B0', minWidth: 46, textAlign: 'right' }}>
                    {peer.latencyMs?.toFixed(1)}ms
                  </span>
                </>
              ) : (
                <span className="mono" style={{ fontSize: '0.64rem', color: '#4B6975' }}>
                  {peer.lastSeen ?? 'OFFLINE'}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
