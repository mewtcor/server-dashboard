import { evaluateServerStatus, evaluateVolumeHealth } from '../lib/thresholds.ts';
import type {
  ConnectedDevice,
  DashboardTelemetry,
  DockerContainer,
  StorageVolume,
  TelemetryScenario,
} from '../types/telemetry.ts';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function drift(current: number, target: number, variance: number, min: number, max: number): number {
  const pull = (target - current) * 0.18;
  const noise = (Math.random() - 0.5) * 2 * variance;
  return clamp(current + pull + noise, min, max);
}

function formatTimeLabel(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function buildCalendarEvents(): DashboardTelemetry['calendar'] {
  const now = new Date();
  const inMinutes = (mins: number) => new Date(now.getTime() + mins * 60_000).toISOString();
  const inDaysAt = (days: number, hour: number, minute = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  };

  const events = [
    {
      id: 'evt-1',
      title: 'Soccer Practice — North Field',
      startIso: inMinutes(42),
      endIso: inMinutes(102),
      allDay: false,
      member: 'Kids',
      color: '#67E8F9',
      location: 'West Park Pitch 3',
    },
    {
      id: 'evt-2',
      title: 'Family Dinner & Movie Night',
      startIso: inMinutes(165),
      endIso: inMinutes(285),
      allDay: false,
      member: 'Everyone',
      color: '#38BDF8',
      location: 'Home Theater',
    },
    {
      id: 'evt-3',
      title: 'Homelab Backup Snapshot Window',
      startIso: inDaysAt(1, 2, 0),
      endIso: inDaysAt(1, 3, 0),
      allDay: false,
      member: 'System',
      color: '#A78BFA',
      location: 'NAS Vault',
    },
    {
      id: 'evt-4',
      title: 'Piano Recital Rehearsal',
      startIso: inDaysAt(1, 16, 30),
      endIso: inDaysAt(1, 17, 45),
      allDay: false,
      member: 'Alex',
      color: '#2DD4BF',
      location: 'Community Hall',
    },
    {
      id: 'evt-5',
      title: 'Weekend Farmers Market',
      startIso: inDaysAt(2, 9, 0),
      endIso: inDaysAt(2, 13, 0),
      allDay: true,
      member: 'Everyone',
      color: '#4ADE80',
      location: 'Harbor Pavilion',
    },
  ];

  const todayKey = now.toDateString();
  const todayCount = events.filter((e) => new Date(e.startIso).toDateString() === todayKey).length;

  return {
    todayCount,
    events,
  };
}

function buildInitialSamples(scenario: TelemetryScenario) {
  const now = Date.now();
  const dlTarget = scenario === 'elevated' ? 680 : 215;
  const ulTarget = scenario === 'elevated' ? 140 : 48;
  let dl = dlTarget;
  let ul = ulTarget;

  return Array.from({ length: 28 }, (_, i) => {
    dl = drift(dl, dlTarget, scenario === 'elevated' ? 75 : 32, 24, 940);
    ul = drift(ul, ulTarget, scenario === 'elevated' ? 28 : 12, 8, 280);
    return {
      timestamp: formatTimeLabel(new Date(now - (27 - i) * 2000)),
      downloadMbps: round1(dl),
      uploadMbps: round1(ul),
    };
  });
}

function buildPiholeTimeline(scenario: TelemetryScenario) {
  const baseTotal = scenario === 'elevated' ? 3200 : 1850;
  return Array.from({ length: 16 }, (_, i) => {
    const hour = (new Date().getHours() - (15 - i) + 24) % 24;
    const wave = Math.sin((hour / 24) * Math.PI * 2 - 1.2) * 0.35 + 1;
    const total = Math.round(baseTotal * wave * (0.85 + Math.random() * 0.3));
    const blockRate = scenario === 'elevated' ? 0.34 : 0.24;
    const blocked = Math.round(total * (blockRate + (Math.random() - 0.5) * 0.06));
    return {
      timestamp: `${String(hour).padStart(2, '0')}:00`,
      total,
      blocked,
    };
  });
}

function buildStorageVolumes(scenario: TelemetryScenario): StorageVolume[] {
  const raw: StorageVolume[] = [
    {
      id: 'vol-root',
      label: 'System NVMe',
      mountPath: '/',
      usedGb: scenario === 'elevated' ? 392 : 218,
      totalGb: 512,
      health: 'healthy',
      fsType: 'ext4',
    },
    {
      id: 'vol-media',
      label: 'Media & Backups',
      mountPath: '/mnt/external',
      usedGb: scenario === 'elevated' ? 3680 : 2460,
      totalGb: 4000,
      health: 'healthy',
      fsType: 'ext4',
    },
    {
      id: 'vol-nas',
      label: 'NAS ZFS Pool',
      mountPath: '/mnt/nas-vault',
      usedGb: 5840,
      totalGb: 8000,
      health: 'healthy',
      fsType: 'zfs',
    },
  ];
  return raw.map((v) => ({ ...v, health: evaluateVolumeHealth(v) }));
}

function buildDockerContainers(scenario: TelemetryScenario): DockerContainer[] {
  return [
    {
      id: 'c-pihole',
      name: 'pihole-dns',
      image: 'pihole/pihole:2026.2',
      state: 'running',
      uptime: '18d 06h',
      cpuPercent: scenario === 'elevated' ? 9.4 : 2.1,
      memoryMb: 196,
      ports: ['53', '8080'],
    },
    {
      id: 'c-caddy',
      name: 'edge-proxy',
      image: 'caddy:2.9-alpine',
      state: 'running',
      uptime: '18d 06h',
      cpuPercent: scenario === 'elevated' ? 6.2 : 1.4,
      memoryMb: 84,
      ports: ['443'],
    },
    {
      id: 'c-media',
      name: 'media-stream',
      image: 'jellyfin/jellyfin:latest',
      state: 'running',
      uptime: '9d 14h',
      cpuPercent: scenario === 'elevated' ? 46.8 : 11.6,
      memoryMb: scenario === 'elevated' ? 1840 : 920,
      ports: ['8096'],
    },
    {
      id: 'c-photos',
      name: 'photo-vault',
      image: 'homelab/photo-sync:v2',
      state: 'running',
      uptime: '6d 22h',
      cpuPercent: scenario === 'elevated' ? 18.5 : 4.2,
      memoryMb: 640,
      ports: ['8788'],
    },
    {
      id: 'c-home',
      name: 'home-assistant',
      image: 'ghcr.io/home-assistant:stable',
      state: 'running',
      uptime: '14d 03h',
      cpuPercent: 5.8,
      memoryMb: 710,
      ports: ['8123'],
    },
    {
      id: 'c-backup',
      name: 'restic-worker',
      image: 'restic/restic:0.17',
      state: scenario === 'elevated' ? 'unhealthy' : 'running',
      uptime: scenario === 'elevated' ? '0d 00h' : '3d 11h',
      cpuPercent: scenario === 'elevated' ? 22.1 : 1.9,
      memoryMb: 312,
    },
    {
      id: 'c-metrics',
      name: 'prometheus-node',
      image: 'prom/prometheus:v3',
      state: 'running',
      uptime: '18d 06h',
      cpuPercent: 3.1,
      memoryMb: 428,
      ports: ['9090'],
    },
    {
      id: 'c-sandbox',
      name: 'staging-runner',
      image: 'node:24-alpine',
      state: 'exited',
      uptime: 'Stopped 4h ago',
      cpuPercent: 0,
      memoryMb: 0,
    },
  ];
}

function buildDevices(): ConnectedDevice[] {
  return [
    { id: 'd1', name: 'homelab-core', ip: '192.168.1.10', category: 'infrastructure', status: 'online', connection: 'ethernet', lastSeen: 'now' },
    { id: 'd2', name: 'studio-workstation', ip: '192.168.1.24', category: 'workstation', status: 'online', connection: 'ethernet', lastSeen: 'now' },
    { id: 'd3', name: 'living-room-tv', ip: '192.168.1.41', category: 'media', status: 'online', connection: 'wifi', lastSeen: 'now' },
    { id: 'd4', name: 'mobile-primary', ip: '192.168.1.52', category: 'mobile', status: 'online', connection: 'wifi', lastSeen: 'now' },
    { id: 'd5', name: 'nas-storage-01', ip: '192.168.1.12', category: 'infrastructure', status: 'online', connection: 'ethernet', lastSeen: 'now' },
    { id: 'd6', name: 'tablet-den', ip: '192.168.1.63', category: 'mobile', status: 'idle', connection: 'wifi', lastSeen: '6m ago' },
    { id: 'd7', name: 'thermostat-hall', ip: '192.168.1.88', category: 'iot', status: 'online', connection: 'wifi', lastSeen: 'now' },
    { id: 'd8', name: 'doorbell-cam', ip: '192.168.1.91', category: 'iot', status: 'online', connection: 'wifi', lastSeen: 'now' },
    { id: 'd9', name: 'laptop-guest', ip: '192.168.1.104', category: 'workstation', status: 'new', connection: 'wifi', lastSeen: '2m ago' },
    { id: 'd10', name: 'console-lounge', ip: '192.168.1.45', category: 'media', status: 'idle', connection: 'ethernet', lastSeen: '19m ago' },
  ];
}

export function createInitialTelemetry(scenario: TelemetryScenario = 'nominal'): DashboardTelemetry {
  const samples = buildInitialSamples(scenario);
  const latestSample = samples[samples.length - 1];
  const timeline = buildPiholeTimeline(scenario);
  const queriesToday = timeline.reduce((acc, item) => acc + item.total, 0);
  const blockedToday = timeline.reduce((acc, item) => acc + item.blocked, 0);
  const volumes = buildStorageVolumes(scenario);
  const containers = buildDockerContainers(scenario);
  const devices = buildDevices();

  const cpuBase = scenario === 'elevated' ? 78 : 29;
  let cpuCursor = cpuBase;
  const cpuHistory = Array.from({ length: 24 }, () => {
    cpuCursor = round1(drift(cpuCursor, cpuBase, scenario === 'elevated' ? 9 : 5, 8, 97));
    return cpuCursor;
  });

  const cpuPercent = cpuHistory[cpuHistory.length - 1];
  const cpuTempC = scenario === 'elevated' ? 76.4 : 48.2;
  const memoryUsedGb = scenario === 'elevated' ? 26.4 : 13.8;
  const memoryTotalGb = 32;

  const running = containers.filter((c) => c.state === 'running').length;
  const unhealthy = containers.filter((c) => c.state === 'unhealthy' || c.state === 'restarting').length;
  const stopped = containers.filter((c) => c.state === 'exited').length;

  const onlineDevices = devices.filter((d) => d.status !== 'idle').length;
  const idleDevices = devices.length - onlineDevices;

  return {
    services: [
      { id: 'pihole', name: 'Pi-hole', category: 'network', icon: 'pihole', port: ':8080', subtitle: 'DNS ad blocking', lanUrl: 'http://192.168.1.10:8080/admin', tailnetUrl: 'https://homelab.tailnet.ts.net:8080/admin', status: 'online' },
      { id: 'router-ctrl', name: 'Router Control', category: 'network', icon: 'router', port: ':3340', subtitle: 'Mesh router UI', lanUrl: 'http://192.168.1.10:3340', tailnetUrl: 'https://homelab.tailnet.ts.net:3340', status: 'online' },
      { id: 'access-gate', name: 'Access Gate', category: 'network', icon: 'shield', port: 'Tailnet', subtitle: 'Device controller', lanUrl: 'http://192.168.1.10:8790', tailnetUrl: 'https://homelab.tailnet.ts.net', status: 'online' },
      { id: 'audiobooks', name: 'Audiobookshelf', category: 'media', icon: 'headphones', port: ':13378', subtitle: 'Audiobooks & podcasts', lanUrl: 'http://192.168.1.10:13378', tailnetUrl: 'https://homelab.tailnet.ts.net:10000', status: 'online' },
      { id: 'media-stream', name: 'Media Stream', category: 'media', icon: 'play', port: ':8096', subtitle: 'Self-hosted streaming', lanUrl: 'http://192.168.1.10:8096', tailnetUrl: 'https://homelab.tailnet.ts.net:8096', status: 'online' },
      { id: 'photo-vault', name: 'Photo Backup', category: 'media', icon: 'photo', port: ':8788', subtitle: 'Photo sync & vault', lanUrl: 'http://192.168.1.10:8788', tailnetUrl: 'https://homelab.tailnet.ts.net:8788', status: 'online' },
      { id: 'family-hub', name: 'Family Hub', category: 'media', icon: 'home', port: ':3080', subtitle: 'Family journals', lanUrl: 'http://192.168.1.10:3080', tailnetUrl: 'https://homelab.tailnet.ts.net:8447', status: 'online' },
      { id: '2fauth', name: '2FAuth', category: 'server', icon: 'key', port: ':8446', subtitle: '2FA codes (tailnet)', lanUrl: '', tailnetUrl: 'https://homelab.tailnet.ts.net:8446', status: 'online' },
      { id: 'renewer', name: 'App Renewer', category: 'server', icon: 'refresh', port: ':8787', subtitle: 'Localhost utility', lanUrl: 'http://127.0.0.1:8787', tailnetUrl: '', status: scenario === 'elevated' ? 'offline' : 'online' },
    ],
    pihole: {
      status: scenario === 'elevated' ? 'degraded' : 'enabled',
      queriesToday,
      blockedToday,
      percentBlocked: round1((blockedToday / Math.max(1, queriesToday)) * 100),
      domainsOnBlocklist: 194820,
      activeClients: onlineDevices,
      timeline,
      topBlockedDomains: [
        { domain: 'telemetry.ad-grid.example', hits: 1482 },
        { domain: 'metrics.smarttv-cloud.example', hits: 1126 },
        { domain: 'pixel.tracker-hub.example', hits: 894 },
        { domain: 'events.mobile-sdk.example', hits: 641 },
      ],
    },
    devices: {
      totalKnown: devices.length,
      onlineCount: onlineDevices,
      idleCount: idleDevices,
      devices,
    },
    server: {
      hostname: 'arc-node-01',
      uptimeSeconds: 18 * 86400 + 6 * 3600 + 42 * 60,
      cpuPercent,
      cpuTempC,
      memoryUsedGb,
      memoryTotalGb,
      loadAverage: scenario === 'elevated' ? [4.82, 4.15, 3.44] : [1.14, 1.02, 0.94],
      cpuHistory,
      status: evaluateServerStatus(cpuPercent, memoryUsedGb, memoryTotalGb, cpuTempC),
    },
    internet: {
      wanStatus: scenario === 'elevated' ? 'degraded' : 'online',
      downloadMbps: latestSample.downloadMbps,
      uploadMbps: latestSample.uploadMbps,
      latencyMs: scenario === 'elevated' ? 44.2 : 11.4,
      jitterMs: scenario === 'elevated' ? 12.8 : 1.9,
      dailyDownloadGb: 142.6,
      dailyUploadGb: 28.4,
      samples,
    },
    docker: {
      running,
      stopped,
      unhealthy,
      containers,
    },
    calendar: buildCalendarEvents(),
    weather: {
      location: 'Harbor Sector',
      condition: 'Partly Cloudy',
      icon: 'partly-cloudy',
      tempC: 21.4,
      feelsLikeC: 20.8,
      humidityPercent: 62,
      windKph: 16,
      hourly: [
        { hour: 'Now', tempC: 21, rainChance: 10 },
        { hour: '+2h', tempC: 22, rainChance: 15 },
        { hour: '+4h', tempC: 23, rainChance: 20 },
        { hour: '+6h', tempC: 20, rainChance: 35 },
        { hour: '+8h', tempC: 18, rainChance: 25 },
        { hour: '+10h', tempC: 16, rainChance: 15 },
        { hour: '+12h', tempC: 15, rainChance: 10 },
      ],
      daily: [
        { day: 'Sun', icon: 'partly-cloudy', lowC: 15, highC: 23 },
        { day: 'Mon', icon: 'clear', lowC: 16, highC: 25 },
        { day: 'Tue', icon: 'rain', lowC: 14, highC: 19 },
        { day: 'Wed', icon: 'wind', lowC: 13, highC: 20 },
        { day: 'Thu', icon: 'clear', lowC: 15, highC: 24 },
      ],
    },
    tailscale: {
      tailnetName: 'homelab.ts.net',
      onlineCount: 5,
      totalCount: 6,
      peers: [
        { id: 'ts-1', hostname: 'arc-node-01', tailnetIp: '100.64.0.10', os: 'linux', online: true, connectionType: 'direct', latencyMs: 1.2, tags: ['subnet', 'exit'] },
        { id: 'ts-2', hostname: 'studio-desktop', tailnetIp: '100.64.0.14', os: 'windows', online: true, connectionType: 'direct', latencyMs: 2.8, tags: ['admin'] },
        { id: 'ts-3', hostname: 'field-laptop', tailnetIp: '100.64.0.22', os: 'macos', online: true, connectionType: scenario === 'elevated' ? 'relay' : 'direct', latencyMs: scenario === 'elevated' ? 58.4 : 18.6 },
        { id: 'ts-4', hostname: 'mobile-handset', tailnetIp: '100.64.0.31', os: 'ios', online: true, connectionType: 'relay', latencyMs: 42.1 },
        { id: 'ts-5', hostname: 'offsite-backup', tailnetIp: '100.64.0.40', os: 'linux', online: true, connectionType: 'direct', latencyMs: 24.5, tags: ['backup'] },
        { id: 'ts-6', hostname: 'travel-tablet', tailnetIp: '100.64.0.47', os: 'android', online: false, connectionType: 'relay', lastSeen: '3h ago' },
      ],
    },
    storage: {
      totalUsedGb: volumes.reduce((acc, v) => acc + v.usedGb, 0),
      totalCapacityGb: volumes.reduce((acc, v) => acc + v.totalGb, 0),
      volumes,
    },
  };
}

export function tickTelemetry(
  prev: DashboardTelemetry,
  scenario: TelemetryScenario,
  stepSeconds: number,
): DashboardTelemetry {
  const isElevated = scenario === 'elevated';

  // Server Health — uses shared threshold evaluator so ring colors & overall status always match
  const nextCpu = round1(drift(prev.server.cpuPercent, isElevated ? 81 : 31, isElevated ? 7.5 : 4.5, 6, 98));
  const nextTemp = round1(drift(prev.server.cpuTempC, isElevated ? 77.5 : 48.5, 1.4, 34, 89));
  const nextMem = round1(drift(prev.server.memoryUsedGb, isElevated ? 26.8 : 14.1, 0.35, 6, 30.8));
  const nextCpuHistory = [...prev.server.cpuHistory.slice(1), nextCpu];
  const serverStatus = evaluateServerStatus(nextCpu, nextMem, prev.server.memoryTotalGb, nextTemp);

  // Internet Activity — full floating-point accumulation (only rounded on display)
  const nextDl = round1(drift(prev.internet.downloadMbps, isElevated ? 690 : 225, isElevated ? 68 : 34, 18, 950));
  const nextUl = round1(drift(prev.internet.uploadMbps, isElevated ? 145 : 46, isElevated ? 24 : 11, 6, 290));
  const nextLatency = round1(drift(prev.internet.latencyMs, isElevated ? 46 : 11.5, isElevated ? 6.5 : 1.4, 6, 120));
  const nextJitter = round1(drift(prev.internet.jitterMs, isElevated ? 13 : 2.0, isElevated ? 2.8 : 0.6, 0.4, 35));
  const nextSamples = [
    ...prev.internet.samples.slice(1),
    {
      timestamp: formatTimeLabel(new Date()),
      downloadMbps: nextDl,
      uploadMbps: nextUl,
    },
  ];

  // Pi-hole incremental queries scaled proportionally to stepSeconds
  const rateScale = Math.max(0.5, stepSeconds / 2);
  const addedQueries = Math.max(1, Math.round((Math.random() * (isElevated ? 34 : 14) + 4) * rateScale));
  const addedBlocked = Math.round(addedQueries * (isElevated ? 0.34 : 0.25));
  const nextQueriesToday = prev.pihole.queriesToday + addedQueries;
  const nextBlockedToday = prev.pihole.blockedToday + addedBlocked;
  const nextTimeline = [...prev.pihole.timeline];
  const lastBucket = nextTimeline[nextTimeline.length - 1];
  nextTimeline[nextTimeline.length - 1] = {
    ...lastBucket,
    total: lastBucket.total + addedQueries,
    blocked: lastBucket.blocked + addedBlocked,
  };
  const dropIdx = Math.floor(Math.random() * prev.pihole.topBlockedDomains.length);
  const nextTopBlocked = prev.pihole.topBlockedDomains.map((item, idx) =>
    idx === dropIdx ? { ...item, hits: item.hits + Math.max(1, Math.round(addedBlocked * 0.4)) } : item,
  );

  // Docker container live micro-fluctuations
  const nextContainers = prev.docker.containers.map((c) => {
    if (c.state === 'exited') return c;
    const cpuBase = c.name === 'media-stream' ? (isElevated ? 48 : 12) : isElevated ? 14 : 4;
    return {
      ...c,
      cpuPercent: round1(drift(c.cpuPercent, cpuBase, 2.2, 0.4, 78)),
      memoryMb: Math.round(drift(c.memoryMb, c.memoryMb, 8, 48, 2400)),
    };
  });

  // Tailscale peer latency jitter
  const nextPeers = prev.tailscale.peers.map((peer) => {
    if (!peer.online || peer.latencyMs === undefined) return peer;
    const base = peer.connectionType === 'relay' ? 44 : peer.hostname === 'arc-node-01' ? 1.3 : 16;
    return {
      ...peer,
      latencyMs: round1(drift(peer.latencyMs, base, 1.8, 0.8, 95)),
    };
  });

  return {
    ...prev,
    server: {
      ...prev.server,
      uptimeSeconds: prev.server.uptimeSeconds + stepSeconds,
      cpuPercent: nextCpu,
      cpuTempC: nextTemp,
      memoryUsedGb: nextMem,
      loadAverage: [
        round1(drift(prev.server.loadAverage[0], isElevated ? 4.9 : 1.15, 0.22, 0.3, 8.5)),
        prev.server.loadAverage[1],
        prev.server.loadAverage[2],
      ],
      cpuHistory: nextCpuHistory,
      status: serverStatus,
    },
    internet: {
      ...prev.internet,
      wanStatus: nextLatency > 55 ? 'degraded' : 'online',
      downloadMbps: nextDl,
      uploadMbps: nextUl,
      latencyMs: nextLatency,
      jitterMs: nextJitter,
      dailyDownloadGb: prev.internet.dailyDownloadGb + (nextDl * stepSeconds) / 8000,
      dailyUploadGb: prev.internet.dailyUploadGb + (nextUl * stepSeconds) / 8000,
      samples: nextSamples,
    },
    pihole: {
      ...prev.pihole,
      status: isElevated ? 'degraded' : 'enabled',
      queriesToday: nextQueriesToday,
      blockedToday: nextBlockedToday,
      percentBlocked: round1((nextBlockedToday / Math.max(1, nextQueriesToday)) * 100),
      timeline: nextTimeline,
      topBlockedDomains: nextTopBlocked,
    },
    docker: {
      ...prev.docker,
      containers: nextContainers,
    },
    tailscale: {
      ...prev.tailscale,
      peers: nextPeers,
    },
  };
}
