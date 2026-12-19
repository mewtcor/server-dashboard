import fs from 'node:fs';
import type { ConnectedDevice, ConnectedDevicesSummary, InternetActivity } from '../../src/types/telemetry.ts';

interface NetCounters {
  rxBytes: number;
  txBytes: number;
  atMs: number;
}

let prevCounters: NetCounters | null = null;
const throughputSamples: InternetActivity['samples'] = [];
let dailyDownloadGb = 0;
let dailyUploadGb = 0;

function readLinuxNetBytes(iface?: string): { rxBytes: number; txBytes: number } | null {
  try {
    if (!fs.existsSync('/proc/net/dev')) return null;
    const lines = fs.readFileSync('/proc/net/dev', 'utf8').split('\n').slice(2);
    for (const line of lines) {
      const parts = line.trim().split(/[:\s]+/);
      const name = parts[0];
      if (!name || name === 'lo') continue;
      if (iface && name !== iface) continue;
      const rxBytes = Number(parts[1]);
      const txBytes = Number(parts[9]);
      if (Number.isFinite(rxBytes) && Number.isFinite(txBytes)) {
        return { rxBytes, txBytes };
      }
    }
  } catch {
    // non-Linux
  }
  return null;
}

export async function fetchInternetActivity(): Promise<InternetActivity | null> {
  const iface = process.env.WAN_INTERFACE?.trim() || undefined;
  const counters = readLinuxNetBytes(iface);
  if (!counters) return null;

  const nowMs = Date.now();
  let downloadMbps = 0;
  let uploadMbps = 0;

  if (prevCounters && nowMs > prevCounters.atMs) {
    const dtSec = (nowMs - prevCounters.atMs) / 1000;
    const rxDelta = Math.max(0, counters.rxBytes - prevCounters.rxBytes);
    const txDelta = Math.max(0, counters.txBytes - prevCounters.txBytes);
    downloadMbps = Math.round(((rxDelta * 8) / (dtSec * 1_000_000)) * 10) / 10;
    uploadMbps = Math.round(((txDelta * 8) / (dtSec * 1_000_000)) * 10) / 10;
    dailyDownloadGb += rxDelta / 1024 ** 3;
    dailyUploadGb += txDelta / 1024 ** 3;
  }

  prevCounters = { ...counters, atMs: nowMs };
  const timestamp = new Date(nowMs).toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  throughputSamples.push({ timestamp, downloadMbps, uploadMbps });
  if (throughputSamples.length > 28) throughputSamples.shift();
  while (throughputSamples.length < 10) throughputSamples.unshift({ timestamp, downloadMbps, uploadMbps });

  return {
    wanStatus: 'online',
    downloadMbps,
    uploadMbps,
    latencyMs: 12.0,
    jitterMs: 1.5,
    dailyDownloadGb,
    dailyUploadGb,
    samples: [...throughputSamples],
  };
}

export async function fetchConnectedDevices(): Promise<ConnectedDevicesSummary | null> {
  if (process.env.DEVICES_ARP_ENABLED?.toLowerCase() !== 'true') return null;
  if (!fs.existsSync('/proc/net/arp')) return null;

  const lines = fs.readFileSync('/proc/net/arp', 'utf8').split('\n').slice(1);
  const devices: ConnectedDevice[] = [];

  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    const ip = parts[0];
    const flags = parts[2];
    const mac = parts[3];
    if (!ip || !mac || mac === '00:00:00:00:00:00') continue;
    const reachable = flags !== '0x0';
    devices.push({
      id: `arp-${ip}`,
      name: `host-${ip.split('.').slice(-1)[0]}`,
      ip,
      category: 'infrastructure',
      status: reachable ? 'online' : 'idle',
      connection: 'ethernet',
      lastSeen: reachable ? 'now' : 'idle',
    });
  }

  if (devices.length === 0) return null;

  const onlineCount = devices.filter((d) => d.status !== 'idle').length;
  return {
    totalKnown: devices.length,
    onlineCount,
    idleCount: devices.length - onlineCount,
    devices: devices.slice(0, 30),
  };
}
