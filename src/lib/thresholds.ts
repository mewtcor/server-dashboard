import type { ServerHealth, StorageVolume } from '../types/telemetry.ts';

export type SeverityLevel = 'nominal' | 'warn' | 'critical';

export const SERVER_THRESHOLDS = {
  cpuWarn: 65,
  cpuCritical: 85,
  ramWarn: 75,
  ramCritical: 88,
  tempWarn: 68,
  tempCritical: 80,
  tempScaleMax: 95,
} as const;

export const STORAGE_THRESHOLDS = {
  warnPct: 72,
  criticalPct: 90,
} as const;

export function getSeverityColor(level: SeverityLevel): string {
  switch (level) {
    case 'critical':
      return 'var(--red)';
    case 'warn':
      return 'var(--orange)';
    default:
      return 'var(--cyan)';
  }
}

export function evaluateCpuSeverity(cpuPercent: number): SeverityLevel {
  if (cpuPercent >= SERVER_THRESHOLDS.cpuCritical) return 'critical';
  if (cpuPercent >= SERVER_THRESHOLDS.cpuWarn) return 'warn';
  return 'nominal';
}

export function evaluateRamSeverity(memoryUsedGb: number, memoryTotalGb: number): SeverityLevel {
  const pct = (memoryUsedGb / Math.max(1, memoryTotalGb)) * 100;
  if (pct >= SERVER_THRESHOLDS.ramCritical) return 'critical';
  if (pct >= SERVER_THRESHOLDS.ramWarn) return 'warn';
  return 'nominal';
}

export function evaluateTempSeverity(cpuTempC: number): SeverityLevel {
  if (cpuTempC >= SERVER_THRESHOLDS.tempCritical) return 'critical';
  if (cpuTempC >= SERVER_THRESHOLDS.tempWarn) return 'warn';
  return 'nominal';
}

export function evaluateServerStatus(
  cpuPercent: number,
  memoryUsedGb: number,
  memoryTotalGb: number,
  cpuTempC: number,
): ServerHealth['status'] {
  const levels: SeverityLevel[] = [
    evaluateCpuSeverity(cpuPercent),
    evaluateRamSeverity(memoryUsedGb, memoryTotalGb),
    evaluateTempSeverity(cpuTempC),
  ];
  if (levels.includes('critical')) return 'critical';
  if (levels.includes('warn')) return 'elevated';
  return 'nominal';
}

export function getVolumeRoundedPercent(vol: Pick<StorageVolume, 'usedGb' | 'totalGb'>): number {
  return Math.min(100, Math.round((vol.usedGb / Math.max(1, vol.totalGb)) * 100));
}

export function evaluateVolumeHealth(vol: Pick<StorageVolume, 'usedGb' | 'totalGb' | 'health'>): StorageVolume['health'] {
  const pct = getVolumeRoundedPercent(vol);
  if (pct >= STORAGE_THRESHOLDS.criticalPct || vol.health === 'critical') return 'critical';
  if (pct >= STORAGE_THRESHOLDS.warnPct || vol.health === 'warning') return 'warning';
  return 'healthy';
}
