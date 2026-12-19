import { Cpu } from 'lucide-react';
import type { ServerHealth } from '../types/telemetry';
import { HudCard } from './HudCard';
import { RadialGauge } from './RadialGauge';
import { SparklineChart } from './SparklineChart';

function formatUptime(totalSeconds: number): string {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`;
}

export function ServerHealthWidget({ data }: { data: ServerHealth }) {
  const memPct = (data.memoryUsedGb / data.memoryTotalGb) * 100;
  const cpuColor = data.cpuPercent > 85 ? '#F43F5E' : data.cpuPercent > 65 ? '#F59E0B' : '#38BDF8';
  const memColor = memPct > 85 ? '#F43F5E' : memPct > 72 ? '#F59E0B' : '#2DD4BF';
  const tempColor = data.cpuTempC > 80 ? '#F43F5E' : data.cpuTempC > 68 ? '#F59E0B' : '#22C55E';

  const statusTone =
    data.status === 'critical' ? 'alert' : data.status === 'elevated' ? 'warn' : 'ok';

  return (
    <HudCard
      title="Server Health"
      subtitle={`${data.hostname} · Up ${formatUptime(data.uptimeSeconds)}`}
      icon={<Cpu size={15} />}
      span={4}
      badge={
        <span className={`hud-pill hud-pill--${statusTone}`}>
          <span className={`pulse-dot pulse-dot--${statusTone} pulse-dot--live`} />
          {data.status}
        </span>
      }
    >
      <div className="gauges-trio">
        <RadialGauge
          value={data.cpuPercent}
          label="CPU Load"
          displayValue={`${data.cpuPercent.toFixed(0)}%`}
          color={cpuColor}
        />
        <RadialGauge
          value={memPct}
          label="Memory"
          displayValue={`${data.memoryUsedGb.toFixed(1)}G`}
          sublabel={`/ ${data.memoryTotalGb}G`}
          color={memColor}
        />
        <RadialGauge
          value={data.cpuTempC}
          max={100}
          label="Thermal"
          displayValue={`${data.cpuTempC.toFixed(0)}°C`}
          color={tempColor}
        />
      </div>

      <SparklineChart
        series={[{ id: 'server-cpu', values: data.cpuHistory, color: cpuColor }]}
        height={68}
        maxValue={100}
        labels={[
          `LOAD AVG ${data.loadAverage.map((n) => n.toFixed(2)).join(' / ')}`,
          `CPU ${data.cpuPercent.toFixed(1)}%`,
        ]}
      />
    </HudCard>
  );
}
