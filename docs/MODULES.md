# Module Specifications & Data Contracts

This document specifies all **9 Mission Control modules**, their visual elements, and the shared TypeScript-style data contracts used by both the Phase 1 mock engine and Phase 2 live adapters.

---

## 1. Pi-hole Statistics

- **Visuals:** Blocked-percentage radial arc gauge, total queries vs. blocked KPIs, animated 24h query/block dual-series bar or area sparkline, top blocked domains list.
- **Refresh Cadence:** 5s (mock: smooth incremental tick).

```ts
export interface PiholeStats {
  status: 'enabled' | 'disabled' | 'degraded';
  queriesToday: number;
  blockedToday: number;
  percentBlocked: number; // 0-100
  domainsOnBlocklist: number;
  activeClients: number;
  timeline: Array<{ timestamp: string; total: number; blocked: number }>;
  topBlockedDomains: Array<{ domain: string; hits: number }>;
}
```

---

## 2. Connected Devices

- **Visuals:** Active LAN device counter, online vs. idle split bar, category pills (Workstations, Mobile, IoT, Media), scrollable device roster with IP, type icon, and live status pulse.
- **Refresh Cadence:** 10s.

```ts
export interface ConnectedDevice {
  id: string;
  name: string;
  ip: string;
  category: 'workstation' | 'mobile' | 'iot' | 'media' | 'infrastructure';
  status: 'online' | 'idle' | 'new';
  connection: 'ethernet' | 'wifi';
  lastSeen: string;
}

export interface ConnectedDevicesSummary {
  totalKnown: number;
  onlineCount: number;
  idleCount: number;
  devices: ConnectedDevice[];
}
```

---

## 3. Server Health

- **Visuals:** Triple radial HUD gauges (CPU %, RAM %, Temp °C), animated CPU load sparkline, system uptime badge, and 1m/5m/15m load averages.
- **Refresh Cadence:** 1–2s.

```ts
export interface ServerHealth {
  hostname: string;
  uptimeSeconds: number;
  cpuPercent: number; // 0-100
  cpuTempC: number;
  memoryUsedGb: number;
  memoryTotalGb: number;
  loadAverage: [number, number, number];
  cpuHistory: number[]; // recent % samples for sparkline
  status: 'nominal' | 'elevated' | 'critical';
}
```

---

## 4. Internet Activity

- **Visuals:** Smooth animated dual-line/area throughput graph (Download in Arc Cyan, Upload in Plasma Teal), live Mbps readouts, WAN latency & jitter pills, daily total transferred.
- **Refresh Cadence:** 1–2s.

```ts
export interface InternetActivity {
  wanStatus: 'online' | 'degraded' | 'offline';
  downloadMbps: number;
  uploadMbps: number;
  latencyMs: number;
  jitterMs: number;
  dailyDownloadGb: number;
  dailyUploadGb: number;
  samples: Array<{
    timestamp: string;
    downloadMbps: number;
    uploadMbps: number;
  }>;
}
```

---

## 5. Docker Containers

- **Visuals:** Running / Stopped / Unhealthy summary badges, compact list of containers with health dot, image/stack label, uptime, and inline CPU & memory micro-bars.
- **Refresh Cadence:** 5s.

```ts
export interface DockerContainer {
  id: string;
  name: string;
  image: string;
  state: 'running' | 'exited' | 'restarting' | 'unhealthy';
  uptime: string;
  cpuPercent: number;
  memoryMb: number;
  ports?: string[];
}

export interface DockerSummary {
  running: number;
  stopped: number;
  unhealthy: number;
  containers: DockerContainer[];
}
```

---

## 6. Family Calendar

- **Visuals:** Today's agenda strip + upcoming 7-day timeline, color-coded household member pills, all-day badges, and a "Next Up" countdown banner.
- **Refresh Cadence:** 5m (static/rotating mock schedule).

```ts
export interface CalendarEvent {
  id: string;
  title: string;
  startIso: string;
  endIso?: string;
  allDay: boolean;
  member: string;
  color: string;
  location?: string;
}

export interface FamilyCalendar {
  todayCount: number;
  events: CalendarEvent[];
}
```

---

## 7. Weather

- **Visuals:** Current weather condition icon, large monospace temperature + feels-like, wind/humidity/UV chips, animated hourly temperature sparkline, and compact 5-day forecast strip.
- **Refresh Cadence:** 15m.

```ts
export interface WeatherData {
  location: string;
  condition: string;
  icon: 'clear' | 'partly-cloudy' | 'cloudy' | 'rain' | 'storm' | 'wind';
  tempC: number;
  feelsLikeC: number;
  humidityPercent: number;
  windKph: number;
  hourly: Array<{ hour: string; tempC: number; rainChance: number }>;
  daily: Array<{ day: string; icon: string; lowC: number; highC: number }>;
}
```

---

## 8. Tailscale Devices

- **Visuals:** Connected tailnet nodes counter, peer table with OS badge, online pulse, direct vs. DERP relay chip, ping latency, and exit-node / subnet-router tags.
- **Refresh Cadence:** 15s.

```ts
export interface TailscalePeer {
  id: string;
  hostname: string;
  tailnetIp: string;
  os: 'linux' | 'macos' | 'windows' | 'ios' | 'android';
  online: boolean;
  connectionType: 'direct' | 'relay';
  latencyMs?: number;
  tags?: string[];
  lastSeen?: string;
}

export interface TailscaleSummary {
  tailnetName: string;
  onlineCount: number;
  totalCount: number;
  peers: TailscalePeer[];
}
```

---

## 9. Storage Capacity

- **Visuals:** Horizontal capacity bars per mounted volume (System NVMe, External Media/Backup, NAS), used/total/percent readouts, and color-coded warning thresholds (`>= 72%` orange, `>= 90%` crimson).
- **Refresh Cadence:** 30s.

```ts
export interface StorageVolume {
  id: string;
  label: string;
  mountPath: string;
  usedGb: number;
  totalGb: number;
  health: 'healthy' | 'warning' | 'critical';
  fsType?: string;
}

export interface StorageSummary {
  totalUsedGb: number;
  totalCapacityGb: number;
  volumes: StorageVolume[];
}
```
