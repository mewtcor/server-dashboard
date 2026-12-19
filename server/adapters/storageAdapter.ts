import fs from 'node:fs';
import { evaluateVolumeHealth } from '../../src/lib/thresholds.ts';
import type { StorageSummary, StorageVolume } from '../../src/types/telemetry.ts';

function parseMounts(): Array<{ label: string; mountPath: string }> {
  const raw = process.env.STORAGE_MOUNTS?.trim();
  if (raw) {
    return raw
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const idx = entry.indexOf(':');
        if (idx === -1) return { label: entry, mountPath: entry };
        return {
          label: entry.slice(0, idx).trim(),
          mountPath: entry.slice(idx + 1).trim(),
        };
      });
  }

  // Sensible local default when STORAGE_MOUNTS is unset
  if (process.platform === 'win32') {
    return [{ label: 'System Drive', mountPath: 'C:\\' }];
  }
  return [{ label: 'System Root', mountPath: '/' }];
}

export async function fetchStorageCapacity(): Promise<StorageSummary | null> {
  const mounts = parseMounts();
  const volumes: StorageVolume[] = [];

  for (let i = 0; i < mounts.length; i += 1) {
    const { label, mountPath } = mounts[i];
    try {
      const stats = fs.statfsSync(mountPath);
      const totalBytes = stats.blocks * stats.bsize;
      const availBytes = stats.bavail * stats.bsize;
      const usedBytes = Math.max(0, totalBytes - availBytes);
      const totalGb = Math.round((totalBytes / 1024 ** 3) * 10) / 10;
      const usedGb = Math.round((usedBytes / 1024 ** 3) * 10) / 10;

      if (totalGb <= 0) continue;
      const vol: StorageVolume = {
        id: `vol-live-${i}`,
        label,
        mountPath,
        usedGb,
        totalGb,
        health: 'healthy',
      };
      vol.health = evaluateVolumeHealth(vol);
      volumes.push(vol);
    } catch {
      // skip unreachable mount
    }
  }

  if (volumes.length === 0) return null;

  return {
    totalUsedGb: Math.round(volumes.reduce((sum, v) => sum + v.usedGb, 0) * 10) / 10,
    totalCapacityGb: Math.round(volumes.reduce((sum, v) => sum + v.totalGb, 0) * 10) / 10,
    volumes,
  };
}
