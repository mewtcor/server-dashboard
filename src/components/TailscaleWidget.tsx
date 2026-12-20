import { Network } from 'lucide-react';
import type { TailscaleSummary, TelemetrySource } from '../types/telemetry';
import { HudCard } from './HudCard';

const NODE_COORDS: Array<[number, number]> = [
  [58, 28],
  [262, 28],
  [264, 96],
  [58, 96],
  [160, 118],
];

export function TailscaleWidget({ data, source }: { data: TailscaleSummary; source?: TelemetrySource }) {
  // Prefer an explicit hub/exit/subnet node instead of blindly assuming array index 0
  const hub =
    data.peers.find((p) => p.tags?.includes('exit') || p.tags?.includes('subnet')) ??
    data.peers.find((p) => p.online) ??
    data.peers[0];

  const others = hub ? data.peers.filter((p) => p.id !== hub.id) : [];
  const satellites = others.slice(0, 5);
  const hiddenCount = Math.max(0, others.length - satellites.length);
  const hubOnline = hub?.online ?? false;

  return (
    <HudCard
      title="TAILSCALE // MESH"
      icon={<Network size={14} />}
      source={source}
      rightMeta={`${data.onlineCount}/${data.totalCount} ONLINE`}
    >
      <div className="blueprint-box">
        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.66rem',
            letterSpacing: '0.12em',
            color: 'var(--text-secondary)',
            marginBottom: 4,
          }}
        >
          <span>TAILNET SCHEMATIC</span>
          <span style={{ color: 'var(--cyan)' }}>{data.tailnetName.toUpperCase()}</span>
        </div>

        <svg
          width="100%"
          height="130"
          viewBox="0 0 320 138"
          role="img"
          aria-label={`Tailscale mesh topology for ${data.tailnetName}, ${data.onlineCount} of ${data.totalCount} peers online`}
          style={{ display: 'block' }}
        >
          {satellites.map((peer, i) => {
            const [x, y] = NODE_COORDS[i] ?? [160, 20];
            const stroke = !peer.online
              ? 'var(--border-mid)'
              : peer.connectionType === 'direct'
                ? 'var(--cyan)'
                : 'var(--orange)';
            return (
              <g key={peer.id}>
                <line
                  x1={160}
                  y1={64}
                  x2={x}
                  y2={y}
                  stroke={stroke}
                  strokeWidth={1.5}
                  strokeDasharray={peer.connectionType === 'relay' ? '4 4' : undefined}
                  opacity={peer.online ? 0.9 : 0.4}
                />
                <circle cx={x} cy={y} r={5.5} fill="var(--bg-inset)" stroke={stroke} strokeWidth={1.6} />
                <text
                  x={x}
                  y={y > 85 ? y + 14 : y - 9}
                  textAnchor="middle"
                  fill={peer.online ? 'var(--text-primary)' : 'var(--text-muted)'}
                  fontSize="8.2"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {peer.hostname}
                </text>
              </g>
            );
          })}

          {hub && (
            <>
              <circle
                cx={160}
                cy={64}
                r={18}
                fill={hubOnline ? 'var(--cyan-soft)' : 'rgba(148, 163, 184, 0.12)'}
                stroke={hubOnline ? 'var(--cyan)' : 'var(--text-muted)'}
                strokeWidth={1.8}
              />
              <circle cx={160} cy={64} r={5} fill={hubOnline ? 'var(--cyan)' : 'var(--text-muted)'} />
              <text
                x={160}
                y={40}
                textAnchor="middle"
                fill={hubOnline ? 'var(--cyan)' : 'var(--text-muted)'}
                fontSize="8.4"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                {hub.hostname}
              </text>
            </>
          )}
        </svg>

        <div
          className="mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.64rem',
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
            marginTop: 4,
          }}
        >
          <span>DIRECT: CYAN · DERP: ORANGE</span>
          {hiddenCount > 0 ? <span>+{hiddenCount} MORE</span> : <span>{hubOnline ? 'HUB ONLINE' : 'HUB OFFLINE'}</span>}
        </div>
      </div>

      <div className="scroll-list">
        {data.peers.map((peer) => (
          <div key={peer.id} className="stark-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <span
                className={`dot ${
                  !peer.online ? 'dot--muted' : peer.connectionType === 'direct' ? 'dot--cyan' : 'dot--orange'
                }`}
              />
              <div style={{ minWidth: 0 }}>
                <div
                  className="mono"
                  style={{
                    fontSize: '0.73rem',
                    color: peer.online ? 'var(--text-primary)' : 'var(--text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {peer.hostname}
                </div>
                <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                  {peer.tailnetIp} · {peer.os}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              {peer.online ? (
                <>
                  <span className={`tag-outline ${peer.connectionType === 'relay' ? 'tag-outline--orange' : ''}`}>
                    {peer.connectionType === 'direct' ? 'DIRECT' : 'DERP'}
                  </span>
                  <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', minWidth: 46, textAlign: 'right' }}>
                    {peer.latencyMs?.toFixed(1)}ms
                  </span>
                </>
              ) : (
                <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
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
