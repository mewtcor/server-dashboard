import http from 'node:http';
import type { DockerContainer, DockerSummary } from '../../src/types/telemetry.ts';

interface RawDockerContainer {
  Id: string;
  Names?: string[];
  Image: string;
  State: string;
  Status?: string;
  Ports?: Array<{ PrivatePort?: number; PublicPort?: number }>;
}

function requestDockerUnix(socketPath: string, path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const req = http.request({ socketPath, path, method: 'GET', timeout: 3500 }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          resolve(body);
        } else {
          reject(new Error(`Docker API HTTP ${res.statusCode ?? 0}`));
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Docker socket timeout'));
    });
    req.end();
  });
}

function mapState(raw: RawDockerContainer): DockerContainer['state'] {
  const status = (raw.Status ?? '').toLowerCase();
  if (status.includes('unhealthy')) return 'unhealthy';
  if (raw.State === 'restarting') return 'restarting';
  if (raw.State === 'running') return 'running';
  return 'exited';
}

export async function fetchDockerSummary(): Promise<DockerSummary | null> {
  const host = process.env.DOCKER_HOST?.trim();
  if (!host) return null;

  let jsonText: string;
  if (host.startsWith('http://') || host.startsWith('https://')) {
    const res = await fetch(`${host.replace(/\/$/, '')}/containers/json?all=1`, {
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) throw new Error(`Docker HTTP ${res.status}`);
    jsonText = await res.text();
  } else {
    const socketPath = host.replace(/^unix:\/\//, '');
    jsonText = await requestDockerUnix(socketPath, '/containers/json?all=1');
  }

  const rawList = JSON.parse(jsonText) as RawDockerContainer[];
  const containers: DockerContainer[] = rawList.slice(0, 20).map((c) => {
    const ports = Array.from(
      new Set(
        (c.Ports ?? [])
          .map((p) => (p.PublicPort ?? p.PrivatePort)?.toString())
          .filter((p): p is string => Boolean(p)),
      ),
    ).slice(0, 3);

    return {
      id: c.Id.slice(0, 12),
      name: (c.Names?.[0] ?? c.Id.slice(0, 12)).replace(/^\//, ''),
      image: c.Image,
      state: mapState(c),
      uptime: c.Status ?? c.State,
      cpuPercent: 0,
      memoryMb: 0,
      ports,
    };
  });

  return {
    running: containers.filter((c) => c.state === 'running').length,
    stopped: containers.filter((c) => c.state === 'exited').length,
    unhealthy: containers.filter((c) => c.state === 'unhealthy' || c.state === 'restarting').length,
    containers,
  };
}
