import fs from 'node:fs';
import os from 'node:os';
import { evaluateServerStatus } from '../../src/lib/thresholds.ts';
import type { ServerHealth } from '../../src/types/telemetry.ts';

interface CpuSample {
  idle: number;
  total: number;
}

let prevCpu: CpuSample | null = null;
const cpuHistory: number[] = [];

function sampleCpu(): CpuSample {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    idle += cpu.times.idle;
    total += cpu.times.user + cpu.times.nice + cpu.times.sys + cpu.times.idle + cpu.times.irq;
  }
  return { idle, total };
}

function readLinuxCpuTemp(): number | null {
  try {
    const base = '/sys/class/thermal';
    if (!fs.existsSync(base)) return null;
    const zones = fs.readdirSync(base).filter((z) => z.startsWith('thermal_zone'));
    for (const zone of zones) {
      const raw = fs.readFileSync(`${base}/${zone}/temp`, 'utf8').trim();
      const milliC = Number(raw);
      if (Number.isFinite(milliC) && milliC > 1000 && milliC < 125000) {
        return Math.round((milliC / 1000) * 10) / 10;
      }
    }
  } catch {
    // non-Linux or unavailable sensor
  }
  return null;
}

export async function fetchHostHealth(): Promise<ServerHealth> {
  const current = sampleCpu();
  let cpuPercent = 12;

  if (prevCpu) {
    const idleDelta = current.idle - prevCpu.idle;
    const totalDelta = current.total - prevCpu.total;
    if (totalDelta > 0) {
      cpuPercent = Math.round((1 - idleDelta / totalDelta) * 1000) / 10;
    }
  }
  prevCpu = current;
  cpuPercent = Math.min(100, Math.max(0, cpuPercent));

  cpuHistory.push(cpuPercent);
  if (cpuHistory.length > 24) cpuHistory.shift();
  while (cpuHistory.length < 24) cpuHistory.unshift(cpuPercent);

  const totalMemGb = Math.round((os.totalmem() / 1024 ** 3) * 10) / 10;
  const freeMemGb = Math.round((os.freemem() / 1024 ** 3) * 10) / 10;
  const memoryUsedGb = Math.round(Math.max(0, totalMemGb - freeMemGb) * 10) / 10;

  const rawLoad = os.loadavg();
  const loadAverage: [number, number, number] = [
    Math.round(rawLoad[0] * 100) / 100,
    Math.round(rawLoad[1] * 100) / 100,
    Math.round(rawLoad[2] * 100) / 100,
  ];

  const cpuTempC = readLinuxCpuTemp() ?? Math.round((38 + cpuPercent * 0.35) * 10) / 10;

  return {
    hostname: os.hostname(),
    uptimeSeconds: Math.floor(os.uptime()),
    cpuPercent,
    cpuTempC,
    memoryUsedGb,
    memoryTotalGb: totalMemGb,
    loadAverage,
    cpuHistory: [...cpuHistory],
    status: evaluateServerStatus(cpuPercent, memoryUsedGb, totalMemGb, cpuTempC),
  };
}
