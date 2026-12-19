import { useState } from 'react';
import { Activity } from 'lucide-react';
import type { InternetActivity } from '../types/telemetry';
import { HudCard } from './HudCard';
import { SparklineChart } from './SparklineChart';

export function InternetActivityWidget({ data }: { data: InternetActivity }) {
  const [showGraph, setShowGraph] = useState(false);
  const recent = data.samples.slice(-10);
  const peak = Math.max(100, ...recent.map((s) => s.downloadMbps));
  const isDegraded = data.wanStatus !== 'online';

  return (
    <HudCard
      title="INTERNET ACTIVITY"
      icon={<Activity size={14} />}
      className={isDegraded ? 'stark-card--warn' : ''}
      rightMeta={
        <span style={{ color: isDegraded ? '#F97316' : '#67E8F9' }}>
          {data.latencyMs.toFixed(0)} MS
        </span>
      }
    >
      <div
        className="mono"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.69rem',
          letterSpacing: '0.08em',
        }}
      >
        <span>
          DL <strong style={{ color: '#67E8F9' }}>{data.downloadMbps.toFixed(1)} Mbps</strong>
        </span>
        <span>
          UL <strong style={{ color: '#8AA9B5' }}>{data.uploadMbps.toFixed(1)} Mbps</strong>
        </span>
      </div>

      {showGraph ? (
        <SparklineChart
          series={[
            { id: 'wan-dl', values: data.samples.map((s) => s.downloadMbps), color: '#67E8F9', fillOpacity: 0.25 },
            { id: 'wan-ul', values: data.samples.map((s) => s.uploadMbps), color: '#38BDF8', fillOpacity: 0.14 },
          ]}
          height={74}
          labels={[`TODAY ${data.dailyDownloadGb.toFixed(1)} GB`, `JITTER ${data.jitterMs.toFixed(1)} ms`]}
        />
      ) : (
        <div className="spectrum-bars" aria-label="Live bandwidth spectrum">
          {recent.map((sample, idx) => {
            const pct = Math.max(18, Math.round((sample.downloadMbps / peak) * 100));
            return (
              <div key={sample.timestamp + idx} className="spectrum-col">
                <div
                  className="spectrum-bar"
                  style={{ height: `${pct}%` }}
                  title={`${sample.timestamp}: ${sample.downloadMbps} Mbps down / ${sample.uploadMbps} Mbps up`}
                />
                <span className="spectrum-idx mono">{String(idx + 1).padStart(2, '0')}</span>
              </div>
            );
          })}
        </div>
      )}

      <button type="button" className="action-link" onClick={() => setShowGraph((v) => !v)}>
        {showGraph ? '← SHOW SPECTRUM BARS' : 'EXPAND DUAL WAVEFORM →'}
      </button>
    </HudCard>
  );
}
