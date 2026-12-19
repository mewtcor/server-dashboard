import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { TailscalePeer, TailscaleSummary } from '../../src/types/telemetry.ts';

const execFileAsync = promisify(execFile);

interface RawTsNode {
  ID?: string;
  HostName?: string;
  TailscaleIPs?: string[];
  OS?: string;
  Online?: boolean;
  Relay?: string;
  CurAddr?: string;
  Tags?: string[];
  ExitNodeOption?: boolean;
  PrimaryRoutes?: string[];
  LastSeen?: string;
}

function normalizeOs(raw?: string): TailscalePeer['os'] {
  const lower = (raw ?? '').toLowerCase();
  if (lower.includes('win')) return 'windows';
  if (lower.includes('mac') || lower.includes('darwin')) return 'macos';
  if (lower.includes('ios')) return 'ios';
  if (lower.includes('android')) return 'android';
  return 'linux';
}

function mapNode(node: RawTsNode, fallbackId: string): TailscalePeer {
  const tags: string[] = [];
  if (node.ExitNodeOption) tags.push('exit');
  if (node.PrimaryRoutes && node.PrimaryRoutes.length > 0) tags.push('subnet');
  if (node.Tags) {
    for (const t of node.Tags) tags.push(t.replace(/^tag:/, ''));
  }

  return {
    id: node.ID ?? fallbackId,
    hostname: node.HostName ?? fallbackId,
    tailnetIp: node.TailscaleIPs?.[0] ?? '100.64.0.0',
    os: normalizeOs(node.OS),
    online: Boolean(node.Online),
    connectionType: node.CurAddr ? 'direct' : 'relay',
    tags: tags.length > 0 ? tags.slice(0, 3) : undefined,
    lastSeen: node.Online ? undefined : node.LastSeen ? node.LastSeen.slice(0, 10) : 'offline',
  };
}

export async function fetchTailscaleSummary(): Promise<TailscaleSummary | null> {
  if (process.env.TAILSCALE_CLI?.toLowerCase() !== 'true') return null;

  const { stdout } = await execFileAsync('tailscale', ['status', '--json'], {
    timeout: 4000,
    maxBuffer: 2 * 1024 * 1024,
  });

  const parsed = JSON.parse(stdout) as {
    MagicDNSSuffix?: string;
    Self?: RawTsNode;
    Peer?: Record<string, RawTsNode>;
  };

  const peers: TailscalePeer[] = [];
  if (parsed.Self) {
    peers.push(mapNode({ ...parsed.Self, Online: true, CurAddr: 'local' }, 'self'));
  }
  if (parsed.Peer) {
    for (const [key, peer] of Object.entries(parsed.Peer)) {
      peers.push(mapNode(peer, key.slice(0, 8)));
    }
  }

  const onlineCount = peers.filter((p) => p.online).length;
  return {
    tailnetName: parsed.MagicDNSSuffix || 'tailnet',
    onlineCount,
    totalCount: peers.length,
    peers,
  };
}
