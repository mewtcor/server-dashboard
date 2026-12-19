import type { PiholeStats } from '../../src/types/telemetry.ts';

let cachedSid: { sid: string; expiresAt: number } | null = null;

async function getPiholeV6Session(baseUrl: string, password: string): Promise<string | null> {
  if (cachedSid && Date.now() < cachedSid.expiresAt) return cachedSid.sid;

  const res = await fetch(`${baseUrl}/api/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
    signal: AbortSignal.timeout(3500),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { session?: { sid?: string; validity?: number } };
  const sid = json.session?.sid;
  if (!sid) return null;
  cachedSid = {
    sid,
    expiresAt: Date.now() + Math.max(60, (json.session?.validity ?? 300) - 30) * 1000,
  };
  return sid;
}

export async function fetchPiholeStats(): Promise<PiholeStats | null> {
  const rawUrl = process.env.PIHOLE_URL?.trim();
  if (!rawUrl) return null;

  const baseUrl = rawUrl.replace(/\/$/, '');
  const password = process.env.PIHOLE_PASSWORD?.trim() ?? '';

  // Try Pi-hole v6 API first
  const headers: Record<string, string> = {};
  if (password) {
    const sid = await getPiholeV6Session(baseUrl, password);
    if (sid) headers['sid'] = sid;
  }

  const summaryRes = await fetch(`${baseUrl}/api/stats/summary`, {
    headers,
    signal: AbortSignal.timeout(3500),
  });

  if (summaryRes.ok) {
    const summary = (await summaryRes.json()) as {
      queries?: { total?: number; blocked?: number; percent_blocked?: number };
      gravity?: { domains_being_blocked?: number };
      clients?: { active?: number };
    };

    const [historyRes, topRes] = await Promise.allSettled([
      fetch(`${baseUrl}/api/history`, { headers, signal: AbortSignal.timeout(3500) }),
      fetch(`${baseUrl}/api/stats/top_domains?blocked=true&count=5`, {
        headers,
        signal: AbortSignal.timeout(3500),
      }),
    ]);

    let timeline: PiholeStats['timeline'] = [];
    if (historyRes.status === 'fulfilled' && historyRes.value.ok) {
      const hJson = (await historyRes.value.json()) as {
        history?: Array<{ timestamp: number; total: number; blocked: number }>;
      };
      timeline = (hJson.history ?? []).slice(-16).map((b) => ({
        timestamp: new Date(b.timestamp * 1000).toLocaleTimeString('en-GB', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
        }),
        total: b.total,
        blocked: b.blocked,
      }));
    }

    let topBlockedDomains: PiholeStats['topBlockedDomains'] = [];
    if (topRes.status === 'fulfilled' && topRes.value.ok) {
      const tJson = (await topRes.value.json()) as {
        domains?: Array<{ domain: string; count: number }>;
      };
      topBlockedDomains = (tJson.domains ?? []).map((d) => ({ domain: d.domain, hits: d.count }));
    }

    const queriesToday = summary.queries?.total ?? 0;
    const blockedToday = summary.queries?.blocked ?? 0;
    const percentBlocked =
      summary.queries?.percent_blocked ??
      (queriesToday > 0 ? Math.round((blockedToday / queriesToday) * 1000) / 10 : 0);

    return {
      status: 'enabled',
      queriesToday,
      blockedToday,
      percentBlocked: Math.round(percentBlocked * 10) / 10,
      domainsOnBlocklist: summary.gravity?.domains_being_blocked ?? 0,
      activeClients: summary.clients?.active ?? 0,
      timeline: timeline.length > 0 ? timeline : [{ timestamp: 'now', total: queriesToday, blocked: blockedToday }],
      topBlockedDomains,
    };
  }

  throw new Error(`Pi-hole API HTTP ${summaryRes.status}`);
}
