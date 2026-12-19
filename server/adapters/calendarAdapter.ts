import type { CalendarEvent, FamilyCalendar } from '../../src/types/telemetry.ts';

function parseIcsDate(raw: string): { iso: string; allDay: boolean } | null {
  const clean = raw.trim();
  if (/^\d{8}$/.test(clean)) {
    const y = clean.slice(0, 4);
    const m = clean.slice(4, 6);
    const d = clean.slice(6, 8);
    return { iso: `${y}-${m}-${d}T00:00:00`, allDay: true };
  }
  const match = clean.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);
  if (!match) return null;
  const [, y, m, d, hh, mm, ss, z] = match;
  return { iso: `${y}-${m}-${d}T${hh}:${mm}:${ss}${z}`, allDay: false };
}

function parseIcsEvents(icsText: string, member: string, color: string): CalendarEvent[] {
  const unfolded = icsText.replace(/\r?\n[ \t]/g, '');
  const blocks = unfolded.split('BEGIN:VEVENT').slice(1);
  const nowMs = Date.now();
  const horizonMs = nowMs + 7 * 86_400_000;
  const events: CalendarEvent[] = [];

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i].split('END:VEVENT')[0];
    const lines = block.split(/\r?\n/);
    let summary = '';
    let dtStart = '';
    let dtEnd = '';
    let location = '';
    let uid = `${member}-${i}`;

    for (const line of lines) {
      if (line.startsWith('SUMMARY:')) summary = line.slice(8).trim();
      else if (line.startsWith('LOCATION:')) location = line.slice(9).trim();
      else if (line.startsWith('UID:')) uid = line.slice(4).trim();
      else if (line.startsWith('DTSTART')) dtStart = line.split(':').slice(1).join(':').trim();
      else if (line.startsWith('DTEND')) dtEnd = line.split(':').slice(1).join(':').trim();
    }

    if (!summary || !dtStart) continue;
    const parsedStart = parseIcsDate(dtStart);
    if (!parsedStart) continue;
    const parsedEnd = dtEnd ? parseIcsDate(dtEnd) : null;
    const startMs = new Date(parsedStart.iso).getTime();
    const endMs = parsedEnd ? new Date(parsedEnd.iso).getTime() : startMs + 60 * 60_000;

    if (endMs < nowMs || startMs > horizonMs) continue;

    events.push({
      id: uid,
      title: summary.replace(/\\,/g, ',').replace(/\\n/g, ' '),
      startIso: parsedStart.iso,
      endIso: parsedEnd?.iso,
      allDay: parsedStart.allDay,
      member,
      color,
      location: location ? location.replace(/\\,/g, ',') : undefined,
    });
  }

  return events;
}

export async function fetchFamilyCalendar(): Promise<FamilyCalendar | null> {
  const rawFeeds = process.env.CALENDAR_FEEDS?.trim();
  if (!rawFeeds) return null;

  const feeds = rawFeeds
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [member, color, url] = entry.split('|');
      return { member: member?.trim() || 'Family', color: color?.trim() || '#67E8F9', url: url?.trim() || '' };
    })
    .filter((f) => f.url.startsWith('http'));

  if (feeds.length === 0) return null;

  const results = await Promise.allSettled(
    feeds.map(async (f) => {
      const res = await fetch(f.url, { signal: AbortSignal.timeout(4500) });
      if (!res.ok) throw new Error(`Calendar HTTP ${res.status}`);
      const text = await res.text();
      return parseIcsEvents(text, f.member, f.color);
    }),
  );

  const allEvents: CalendarEvent[] = [];
  for (const r of results) {
    if (r.status === 'fulfilled') allEvents.push(...r.value);
  }

  allEvents.sort((a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime());
  const todayKey = new Date().toDateString();
  const todayCount = allEvents.filter((e) => new Date(e.startIso).toDateString() === todayKey).length;

  return {
    todayCount,
    events: allEvents.slice(0, 12),
  };
}
