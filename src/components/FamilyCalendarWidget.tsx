import { useEffect, useState } from 'react';
import { CalendarDays, MapPin } from 'lucide-react';
import type { CalendarEvent, FamilyCalendar, TelemetrySource } from '../types/telemetry';
import { HudCard } from './HudCard';

function getEventEndMs(ev: CalendarEvent): number {
  if (ev.endIso) return new Date(ev.endIso).getTime();
  return new Date(ev.startIso).getTime() + 60 * 60_000;
}

function formatEventTime(iso: string, allDay: boolean, nowMs: number): string {
  const date = new Date(iso);
  const today = new Date(nowMs);
  const isToday = date.toDateString() === today.toDateString();
  const dayLabel = isToday
    ? 'Today'
    : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  if (allDay) return `${dayLabel} · All day`;
  const timeLabel = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${dayLabel} · ${timeLabel}`;
}

function formatCountdown(ev: CalendarEvent, nowMs: number): string {
  const startMs = new Date(ev.startIso).getTime();
  if (nowMs >= startMs) return 'IN PROGRESS';
  const diffMins = Math.max(1, Math.round((startMs - nowMs) / 60_000));
  if (diffMins < 60) return `T-${diffMins}M`;
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `T-${hours}H ${mins}M`;
}

export function FamilyCalendarWidget({ data, source }: { data: FamilyCalendar; source?: TelemetrySource }) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  // Filter out finished events so NEXT UP automatically advances during long sessions
  const activeAndUpcoming = data.events
    .filter((ev) => getEventEndMs(ev) > nowMs)
    .sort((a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime());

  const nextUp = activeAndUpcoming[0];
  const rest = activeAndUpcoming.slice(1);
  const todayKey = new Date(nowMs).toDateString();
  const liveTodayCount = activeAndUpcoming.filter(
    (ev) => new Date(ev.startIso).toDateString() === todayKey,
  ).length;

  return (
    <HudCard
      title="FAMILY CALENDAR"
      icon={<CalendarDays size={14} />}
      source={source}
      rightMeta={nextUp ? formatCountdown(nextUp, nowMs) : `${liveTodayCount} TODAY`}
    >
      {nextUp ? (
        <div
          className="terminal-box"
          style={{ borderColor: 'var(--border-mid)', background: 'var(--cyan-soft)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: '0.68rem', letterSpacing: '0.12em', color: 'var(--cyan)' }}>
              NEXT UP · {nextUp.member.toUpperCase()}
            </span>
            <span className="mono" style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--cyan)' }}>
              {formatCountdown(nextUp, nowMs)}
            </span>
          </div>
          <div className="human-text" style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {nextUp.title}
          </div>
          <div className="human-text" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
            {formatEventTime(nextUp.startIso, nextUp.allDay, nowMs)}
            {nextUp.location ? ` · ${nextUp.location}` : ''}
          </div>
        </div>
      ) : (
        <div className="terminal-box human-text" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          No remaining events scheduled.
        </div>
      )}

      <div className="scroll-list">
        {rest.map((ev) => (
          <div key={ev.id} className="stark-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <span
                style={{
                  width: 3,
                  height: 26,
                  background: ev.color || '#67E8F9',
                  opacity: 0.85,
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div
                  className="human-text"
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {ev.title}
                </div>
                <div
                  className="human-text"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.72rem',
                    color: 'var(--text-secondary)',
                    marginTop: 1,
                  }}
                >
                  <span>{formatEventTime(ev.startIso, ev.allDay, nowMs)}</span>
                  {ev.location && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--text-muted)' }}>
                      <MapPin size={10} /> {ev.location}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <span className="tag-outline tag-outline--muted" style={{ flexShrink: 0 }}>
              {ev.member}
            </span>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
