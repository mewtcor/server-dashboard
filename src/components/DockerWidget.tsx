import { Box } from 'lucide-react';
import type { DockerSummary } from '../types/telemetry';
import { HudCard } from './HudCard';

export function DockerWidget({ data }: { data: DockerSummary }) {
  return (
    <HudCard
      title="Docker Containers"
      subtitle={`${data.running} running · ${data.stopped} stopped${data.unhealthy ? ` · ${data.unhealthy} alert` : ''}`}
      icon={<Box size={15} />}
      span={5}
      badge={
        <div style={{ display: 'flex', gap: 6 }}>
          <span className="hud-pill hud-pill--ok mono">{data.running} UP</span>
          {data.unhealthy > 0 && <span className="hud-pill hud-pill--alert mono">{data.unhealthy} ERR</span>}
        </div>
      }
    >
      <div className="scroll-list">
        {data.containers.map((c) => {
          const dotTone =
            c.state === 'running'
              ? 'ok'
              : c.state === 'unhealthy' || c.state === 'restarting'
                ? 'alert'
                : 'muted';
          const cpuWidth = Math.min(100, c.cpuPercent * 1.6);
          const memWidth = Math.min(100, (c.memoryMb / 2048) * 100);

          return (
            <div
              key={c.id}
              className="row-item"
              style={{ display: 'grid', gridTemplateColumns: 'minmax(118px, 1.2fr) 1fr 78px', gap: 10 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <span className={`pulse-dot pulse-dot--${dotTone} ${c.state === 'running' ? 'pulse-dot--live' : ''}`} />
                <div style={{ minWidth: 0 }}>
                  <div
                    className="mono"
                    style={{
                      fontWeight: 600,
                      fontSize: '0.78rem',
                      color: '#F1F5F9',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {c.name}
                  </div>
                  <div
                    style={{
                      fontSize: '0.66rem',
                      color: '#64748B',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {c.image}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="mono" style={{ fontSize: '0.64rem', color: '#94A3B8', width: 24 }}>
                    CPU
                  </span>
                  <div className="micro-bar-track">
                    <div
                      className="micro-bar-fill"
                      style={{
                        width: `${cpuWidth}%`,
                        background: c.cpuPercent > 35 ? '#F59E0B' : '#38BDF8',
                      }}
                    />
                  </div>
                  <span className="mono" style={{ fontSize: '0.66rem', color: '#E2E8F0', width: 34, textAlign: 'right' }}>
                    {c.cpuPercent.toFixed(1)}%
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="mono" style={{ fontSize: '0.64rem', color: '#94A3B8', width: 24 }}>
                    MEM
                  </span>
                  <div className="micro-bar-track">
                    <div
                      className="micro-bar-fill"
                      style={{
                        width: `${memWidth}%`,
                        background: '#2DD4BF',
                      }}
                    />
                  </div>
                  <span className="mono" style={{ fontSize: '0.66rem', color: '#CBD5E1', width: 34, textAlign: 'right' }}>
                    {c.memoryMb >= 1024 ? `${(c.memoryMb / 1024).toFixed(1)}G` : `${c.memoryMb}M`}
                  </span>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span
                  className={`tag-chip mono ${
                    c.state === 'unhealthy'
                      ? 'tag-chip--alert'
                      : c.state === 'exited'
                        ? 'tag-chip--muted'
                        : 'tag-chip--teal'
                  }`}
                >
                  {c.state === 'running' ? c.uptime : c.state}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </HudCard>
  );
}
