import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ServiceLink } from '../../src/types/telemetry.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVICES_PATH = path.resolve(__dirname, '../../config/services.json');

interface RawServiceConfig {
  id: string;
  name: string;
  category?: 'network' | 'media' | 'server';
  icon?: string;
  port?: string;
  subtitle?: string;
  description?: string;
  lanUrl?: string;
  tailnetUrl?: string;
}

async function probeUrl(url: string): Promise<'online' | 'offline'> {
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(2500),
    });
    // Treat 2xx, 3xx, and 401/403 (auth-protected apps) as reachable/online
    return res.status < 500 ? 'online' : 'offline';
  } catch {
    return 'offline';
  }
}

export async function fetchServiceLinks(): Promise<ServiceLink[] | null> {
  if (!fs.existsSync(SERVICES_PATH)) return null;

  const raw = JSON.parse(fs.readFileSync(SERVICES_PATH, 'utf8')) as RawServiceConfig[];
  if (!Array.isArray(raw) || raw.length === 0) return null;

  const checked = await Promise.all(
    raw.map(async (item): Promise<ServiceLink> => {
      const lanUrl = item.lanUrl ?? '';
      const tailnetUrl = item.tailnetUrl ?? '';
      const target = lanUrl || tailnetUrl;
      const status = target ? await probeUrl(target) : 'unknown';

      return {
        id: item.id,
        name: item.name,
        category: item.category ?? 'server',
        icon: item.icon ?? 'server',
        port: item.port,
        subtitle: item.subtitle,
        description: item.description,
        lanUrl,
        tailnetUrl,
        status,
      };
    }),
  );

  return checked;
}
