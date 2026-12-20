import { useState } from 'react';
import { Activity } from 'lucide-react';
import type { InternetActivity, TelemetrySource } from '../types/telemetry';
import { HudCard } from './HudCard';
import { SparklineChart } from './SparklineChart';

export function InternetActivityWidget({ data, source }: { data: InternetActivity; source?: TelemetrySource }) {
  const [showGraph, setShowGraph] = useState(false);
  const recent = data.samples.slice(-10);
  const peak = Math.max(100, ...recent.map((s) => s.downloadMbps));
  const isOffline = data.wanStatus === 'offline';
  const isDegraded = data.wanStatus === 'degraded';
  const cardState = isOffline ? 'stark-card--alert' : isDegraded ? 'stark-card--warn' : '';
  const metaColor = isOffline ? 'var(--red)' : isDegraded ? 'var(--orange)' : 'var(--cyan)';

  return (
    <HudCard
      title="INTERNET ACTIVITY"
      icon={<Activity size={14} />}
      source={source}
      className={cardState}
      rightMeta={
        <span style={{ color: metaColor }}>
          {isOffline ? 'OFFLINE' : `${data.latencyMs.toFixed(0)} MS`}
        </span>
      }
    >
      <div
        className="mono"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.7rem',
          letterSpacing: '0.06em',
        }}
      >
        <span>
          DL <strong style={{ color: 'var(--cyan)' }}>{data.downloadMbps.toFixed(1)} Mbps</strong>
        </span>
        <span>
          UL <strong style={{ color: 'var(--text-secondary)' }}>{data.uploadMbps.toFixed(1)} Mbps</strong>
        </span>
      </div>

      {showGraph ? (
        <SparklineChart
          series={[
            { id: 'wan-dl', values: data.samples.map((s) => s.downloadMbps), color: 'var(--cyan)', fillOpacity: 0.25 },
            { id: 'wan-ul', values: data.samples.map((s) => s.uploadMbps), color: 'var(--cyan-mid)', fillOpacity: 0.14 },
          ]}
          height={74}
          ariaLabel={`Internet throughput: download ${data.downloadMbps.toFixed(1)} Mbps, upload ${data.uploadMbps.toFixed(1)} Mbps`}
          labels={[
            `TODAY ↓${data.dailyDownloadGb.toFixed(1)}G ↑${data.dailyUploadGb.toFixed(1)}G`,
            `JITTER ${data.jitterMs.toFixed(1)} ms`,
          ]}
        />
      ) : (
        <div>
          <div
            className="spectrum-bars"
            role="img"
            aria-label={`Download spectrum, peak ${Math.round(peak)} Mbps`}
          >
            {recent.map((sample, idx) => {
              const pct = Math.max(4, Math.round((sample.downloadMbps / peak) * 100));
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
          <div
            className="mono"
            style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: 'var(--text-muted)', marginTop: 4 }}
          >
            <span>SCALE 0–{Math.round(peak)} Mbps</span>
            <span>TODAY ↓{data.dailyDownloadGb.toFixed(1)}G ↑{data.dailyUploadGb.toFixed(1)}G</span>
          </div>
        </div>
      )}

      <button type="button" className="action-link" onClick={() => setShowGraph((v) => !v)}>
        {showGraph ? '← SHOW SPECTRUM BARS' : 'EXPAND DUAL WAVEFORM →'}
      </button>
    </HudCard>
  );
}
