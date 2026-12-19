import { Activity, ArrowDown, ArrowUp } from 'lucide-react';
import type { InternetActivity } from '../types/telemetry';
import { HudCard } from './HudCard';
import { SparklineChart } from './SparklineChart';

export function InternetActivityWidget({ data }: { data: InternetActivity }) {
  const wanTone = data.wanStatus === 'online' ? 'ok' : data.wanStatus === 'degraded' ? 'warn' : 'alert';
  const latestTime = data.samples[data.samples.length - 1]?.timestamp ?? '';
  const firstTime = data.samples[0]?.timestamp ?? '';

  return (
    <HudCard
      title="Internet Activity"
      subtitle={`WAN ${data.latencyMs.toFixed(1)} ms · Jitter ${data.jitterMs.toFixed(1)} ms`}
      icon={<Activity size={15} />}
      span={4}
      badge={
        <span className={`hud-pill hud-pill--${wanTone}`}>
          <span className={`pulse-dot pulse-dot--${wanTone} pulse-dot--live`} />
          {data.wanStatus}
        </span>
      }
    >
      <div className="kpi-row">
        <div className="kpi-tile">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <ArrowDown size={11} color="#38BDF8" /> Download
          </div>
          <div className="kpi-value mono" style={{ color: '#38BDF8' }}>
            {data.downloadMbps.toFixed(1)} <span style={{ fontSize: '0.7rem', color: '#94A3B8' }}>Mbps</span>
          </div>
          <div className="kpi-sub mono">{data.dailyDownloadGb.toFixed(1)} GB today</div>
        </div>
        <div className="kpi-tile">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <ArrowUp size={11} color="#2DD4BF" /> Upload
          </div>
          <div className="kpi-value mono" style={{ color: '#2DD4BF' }}>
            {data.uploadMbps.toFixed(1)} <span style={{ fontSize: '0.7rem', color: '#94A3B8' }}>Mbps</span>
          </div>
          <div className="kpi-sub mono">{data.dailyUploadGb.toFixed(1)} GB today</div>
        </div>
      </div>

      <SparklineChart
        series={[
          {
            id: 'wan-down',
            values: data.samples.map((s) => s.downloadMbps),
            color: '#38BDF8',
            fillOpacity: 0.3,
          },
          {
            id: 'wan-up',
            values: data.samples.map((s) => s.uploadMbps),
            color: '#2DD4BF',
            fillOpacity: 0.2,
          },
        ]}
        height={102}
        labels={[firstTime, latestTime]}
      />
    </HudCard>
  );
}
