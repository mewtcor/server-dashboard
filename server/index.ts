import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialTelemetry, tickTelemetry } from '../src/providers/mockTelemetry.ts';
import type {
  DashboardTelemetry,
  ModuleKey,
  ModuleStatus,
  TelemetrySnapshot,
} from '../src/types/telemetry.ts';
import { fetchFamilyCalendar } from './adapters/calendarAdapter.ts';
import { fetchDockerSummary } from './adapters/dockerAdapter.ts';
import { fetchHostHealth } from './adapters/hostAdapter.ts';
import { fetchConnectedDevices, fetchInternetActivity } from './adapters/networkAdapter.ts';
import { fetchPiholeStats } from './adapters/piholeAdapter.ts';
import { fetchServiceLinks } from './adapters/servicesAdapter.ts';
import { fetchStorageCapacity } from './adapters/storageAdapter.ts';
import { fetchTailscaleSummary } from './adapters/tailscaleAdapter.ts';
import { fetchWeatherData } from './adapters/weatherAdapter.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function loadDotEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadDotEnv();

const PORT = Number(process.env.API_PORT || 4100);
const HOST = process.env.API_HOST || '127.0.0.1';
const STARTED_AT = Date.now();

interface CacheEntry<T> {
  value: T | null;
  status: ModuleStatus;
  expiresAt: number;
}

const TTL_MS: Record<ModuleKey, number> = {
  services: 20_000,
  server: 2_000,
  internet: 2_000,
  docker: 5_000,
  pihole: 5_000,
  tailscale: 15_000,
  devices: 15_000,
  storage: 30_000,
  calendar: 300_000,
  weather: 900_000,
};

const cache = new Map<ModuleKey, CacheEntry<unknown>>();
let mockState: DashboardTelemetry = createInitialTelemetry('nominal');
let lastMockTick = Date.now();

function getMockFallback(): DashboardTelemetry {
  const now = Date.now();
  const dt = Math.max(1, Math.round((now - lastMockTick) / 1000));
  if (dt >= 2) {
    mockState = tickTelemetry(mockState, 'nominal', dt);
    lastMockTick = now;
  }
  return mockState;
}

async function resolveModule<K extends ModuleKey>(
  key: K,
  fetcher: () => Promise<DashboardTelemetry[K] | null>,
  fallback: DashboardTelemetry[K],
): Promise<{ data: DashboardTelemetry[K]; status: ModuleStatus }> {
  const now = Date.now();
  const cached = cache.get(key) as CacheEntry<DashboardTelemetry[K]> | undefined;
  if (cached && now < cached.expiresAt) {
    return {
      data: cached.value ?? fallback,
      status: cached.status,
    };
  }

  try {
    const liveData = await fetcher();
    if (liveData !== null) {
      const status: ModuleStatus = { source: 'live', updatedAt: now, error: null };
      cache.set(key, { value: liveData, status, expiresAt: now + TTL_MS[key] });
      return { data: liveData, status };
    }
    const status: ModuleStatus = { source: 'mock', updatedAt: now, error: null };
    cache.set(key, { value: null, status, expiresAt: now + TTL_MS[key] });
    return { data: fallback, status };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Adapter error';
    const status: ModuleStatus = { source: 'mock', updatedAt: now, error: msg };
    cache.set(key, { value: null, status, expiresAt: now + Math.min(TTL_MS[key], 10_000) });
    return { data: fallback, status };
  }
}

async function buildSnapshot(): Promise<TelemetrySnapshot> {
  const fallback = getMockFallback();

  const [services, server, storage, docker, pihole, tailscale, weather, calendar, internet, devices] =
    await Promise.all([
      resolveModule('services', fetchServiceLinks, fallback.services),
      resolveModule('server', fetchHostHealth, fallback.server),
      resolveModule('storage', fetchStorageCapacity, fallback.storage),
      resolveModule('docker', fetchDockerSummary, fallback.docker),
      resolveModule('pihole', fetchPiholeStats, fallback.pihole),
      resolveModule('tailscale', fetchTailscaleSummary, fallback.tailscale),
      resolveModule('weather', fetchWeatherData, fallback.weather),
      resolveModule('calendar', fetchFamilyCalendar, fallback.calendar),
      resolveModule('internet', fetchInternetActivity, fallback.internet),
      resolveModule('devices', fetchConnectedDevices, fallback.devices),
    ]);

  const modules: Record<ModuleKey, ModuleStatus> = {
    services: services.status,
    server: server.status,
    storage: storage.status,
    docker: docker.status,
    pihole: pihole.status,
    tailscale: tailscale.status,
    weather: weather.status,
    calendar: calendar.status,
    internet: internet.status,
    devices: devices.status,
  };

  const totalModules = Object.keys(modules).length;
  const liveCount = Object.values(modules).filter((m) => m.source === 'live').length;
  const source: TelemetrySnapshot['meta']['source'] =
    liveCount === totalModules ? 'live' : liveCount === 0 ? 'mock' : 'hybrid';

  return {
    data: {
      services: services.data,
      server: server.data,
      storage: storage.data,
      docker: docker.data,
      pihole: pihole.data,
      tailscale: tailscale.data,
      weather: weather.data,
      calendar: calendar.data,
      internet: internet.data,
      devices: devices.data,
    },
    meta: {
      source,
      updatedAt: Date.now(),
      error: null,
      modules,
    },
  };
}

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
};

function sendJson(res: http.ServerResponse, statusCode: number, payload: unknown) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function serveStatic(reqPath: string, res: http.ServerResponse) {
  if (!fs.existsSync(DIST_DIR)) {
    sendJson(res, 404, { error: 'Not found (build frontend with npm run build)' });
    return;
  }
  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  let fullPath = path.join(DIST_DIR, safePath);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    fullPath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(fullPath);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

  if (url.pathname === '/api/health') {
    const snap = await buildSnapshot();
    sendJson(res, 200, {
      ok: true,
      uptimeSeconds: Math.floor((Date.now() - STARTED_AT) / 1000),
      source: snap.meta.source,
      modules: snap.meta.modules,
    });
    return;
  }

  if (url.pathname === '/api/telemetry') {
    const snap = await buildSnapshot();
    sendJson(res, 200, snap);
    return;
  }

  serveStatic(url.pathname, res);
});

server.listen(PORT, HOST, () => {
  console.log(`[arc-telemetry] listening on http://${HOST}:${PORT}`);
});
