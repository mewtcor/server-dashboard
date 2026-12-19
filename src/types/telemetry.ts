export type TelemetryScenario = 'nominal' | 'elevated';
export type TelemetrySource = 'mock' | 'live';
export type ModuleKey =
  | 'services'
  | 'pihole'
  | 'devices'
  | 'server'
  | 'internet'
  | 'docker'
  | 'calendar'
  | 'weather'
  | 'tailscale'
  | 'storage';

export interface ServiceLink {
  id: string;
  name: string;
  category: 'network' | 'media' | 'server';
  icon: string;
  port?: string;
  subtitle?: string;
  description?: string;
  lanUrl: string;
  tailnetUrl: string;
  status: 'online' | 'offline' | 'unknown';
}

export interface ModuleStatus {
  source: TelemetrySource;
  updatedAt: number;
  error: string | null;
}

export interface PiholeStats {
  status: 'enabled' | 'disabled' | 'degraded';
  queriesToday: number;
  blockedToday: number;
  percentBlocked: number;
  domainsOnBlocklist: number;
  activeClients: number;
  timeline: Array<{ timestamp: string; total: number; blocked: number }>;
  topBlockedDomains: Array<{ domain: string; hits: number }>;
}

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

export interface ServerHealth {
  hostname: string;
  uptimeSeconds: number;
  cpuPercent: number;
  cpuTempC: number;
  memoryUsedGb: number;
  memoryTotalGb: number;
  loadAverage: [number, number, number];
  cpuHistory: number[];
  status: 'nominal' | 'elevated' | 'critical';
}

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

export interface WeatherData {
  location: string;
  condition: string;
  icon: 'clear' | 'partly-cloudy' | 'cloudy' | 'rain' | 'storm' | 'wind';
  tempC: number;
  feelsLikeC: number;
  humidityPercent: number;
  windKph: number;
  hourly: Array<{ hour: string; tempC: number; rainChance: number }>;
  daily: Array<{ day: string; icon: WeatherData['icon']; lowC: number; highC: number }>;
}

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

export interface DashboardTelemetry {
  services: ServiceLink[];
  pihole: PiholeStats;
  devices: ConnectedDevicesSummary;
  server: ServerHealth;
  internet: InternetActivity;
  docker: DockerSummary;
  calendar: FamilyCalendar;
  weather: WeatherData;
  tailscale: TailscaleSummary;
  storage: StorageSummary;
}

export interface TelemetryMeta {
  source: 'mock' | 'hybrid' | 'live';
  updatedAt: number;
  error: string | null;
  modules: Record<ModuleKey, ModuleStatus>;
}

export interface TelemetrySnapshot {
  data: DashboardTelemetry;
  meta: TelemetryMeta;
}
