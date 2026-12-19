import { CalendarDays, MapPin } from 'lucide-react';
import type { FamilyCalendar } from '../types/telemetry';
import { HudCard } from './HudCard';

function formatEventTime(iso: string, allDay: boolean): string {
  const date = new Date(iso);
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();
  const dayLabel = isToday
    ? 'Today'
    : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  if (allDay) return `${dayLabel} · All day`;
  const timeLabel = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${dayLabel} · ${timeLabel}`;
}

function formatCountdown(iso: string): string {
  const diffMins = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60_000));
  if (diffMins < 60) return `T-${diffMins}M`;
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `T-${hours}H ${mins}M`;
}

export function FamilyCalendarWidget({ data }: { data: FamilyCalendar }) {
  const nextUp = data.events[0];

  return (
    <HudCard
      title="FAMILY CALENDAR"
      icon={<CalendarDays size={14} />}
      rightMeta={nextUp ? formatCountdown(nextUp.startIso) : `${data.todayCount} TODAY`}
    >
      {nextUp && (
        <div
          className="terminal-box"
          style={{ borderColor: 'rgba(103, 232, 249, 0.34)', background: 'rgba(103, 232, 249, 0.06)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: '0.6rem', letterSpacing: '0.16em', color: '#67E8F9' }}>
              NEXT UP · {nextUp.member.toUpperCase()}
            </span>
            <span className="mono" style={{ fontSize: '0.64rem', fontWeight: 700, color: '#67E8F9' }}>
              {formatCountdown(nextUp.startIso)}
            </span>
          </div>
          <div className="human-text" style={{ fontSize: '0.86rem', fontWeight: 600, color: '#ECFEFF' }}>
            {nextUp.title}
          </div>
          <div className="human-text" style={{ fontSize: '0.72rem', color: '#8AA9B5' }}>
            {formatEventTime(nextUp.startIso, nextUp.allDay)}
            {nextUp.location ? ` · ${nextUp.location}` : ''}
          </div>
        </div>
      )}

      <div className="scroll-list" style={{ maxHeight: 152 }}>
        {data.events.slice(1).map((ev) => (
          <div key={ev.id} className="stark-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <span
                style={{
                  width: 3,
                  height: 26,
                  background: '#67E8F9',
                  opacity: 0.75,
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div
                  className="human-text"
                  style={{
                    fontSize: '0.79rem',
                    fontWeight: 500,
                    color: '#E6FBFF',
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
                    fontSize: '0.68rem',
                    color: '#8AA9B5',
                    marginTop: 1,
                  }}
                >
                  <span>{formatEventTime(ev.startIso, ev.allDay)}</span>
                  {ev.location && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#52707C' }}>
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
