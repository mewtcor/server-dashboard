import { Network } from 'lucide-react';
import type { TailscaleSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

export function TailscaleWidget({ data }: { data: TailscaleSummary }) {
  return (
    <HudCard
      title="Tailscale Devices"
      subtitle={data.tailnetName}
      icon={<Network size={15} />}
      span={4}
      badge={
        <span className="hud-pill hud-pill--ok mono">
          {data.onlineCount}/{data.totalCount} ONLINE
        </span>
      }
    >
      <div className="scroll-list">
        {data.peers.map((peer) => {
          const isDirect = peer.connectionType === 'direct';
          return (
            <div key={peer.id} className="row-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                <span
                  className={`pulse-dot ${peer.online ? 'pulse-dot--ok pulse-dot--live' : 'pulse-dot--muted'}`}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span className="mono" style={{ fontWeight: 600, fontSize: '0.78rem', color: '#F1F5F9' }}>
                      {peer.hostname}
                    </span>
                    {peer.tags?.map((tag) => (
                      <span key={tag} className="tag-chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mono" style={{ fontSize: '0.67rem', color: '#64748B' }}>
                    {peer.tailnetIp} · {peer.os}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
                {peer.online ? (
                  <>
                    <span className={`tag-chip ${isDirect ? 'tag-chip--teal' : 'tag-chip--warn'}`}>
                      {isDirect ? 'Direct' : 'DERP'}
                    </span>
                    {peer.latencyMs !== undefined && (
                      <span className="mono" style={{ fontSize: '0.67rem', color: '#94A3B8' }}>
                        {peer.latencyMs.toFixed(1)} ms
                      </span>
                    )}
                  </>
                ) : (
                  <span className="mono" style={{ fontSize: '0.68rem', color: '#64748B' }}>
                    {peer.lastSeen ?? 'offline'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </HudCard>
  );
}
