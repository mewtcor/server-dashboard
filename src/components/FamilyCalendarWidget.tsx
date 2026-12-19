import { CalendarDays } from 'lucide-react';
import type { FamilyCalendar } from '../types/telemetry';
import { HudCard } from './HudCard';

function formatEventTime(iso: string, allDay: boolean): string {
  const date = new Date(iso);
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();
  const dayLabel = isToday
    ? 'TODAY'
    : date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }).toUpperCase();
  if (allDay) return `${dayLabel} · ALL DAY`;
  const timeLabel = date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
  return `${dayLabel} // ${timeLabel}`;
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
          <div className="mono" style={{ fontSize: '0.62rem', letterSpacing: '0.16em', color: '#67E8F9' }}>
            [NEXT UP // {nextUp.member.toUpperCase()}]
          </div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ECFEFF' }}>{nextUp.title}</div>
          <div className="mono" style={{ fontSize: '0.64rem', color: '#7EA3B0' }}>
            {formatEventTime(nextUp.startIso, nextUp.allDay)}
            {nextUp.location ? ` · ${nextUp.location}` : ''}
          </div>
        </div>
      )}

      <div className="scroll-list" style={{ maxHeight: 162 }}>
        {data.events.slice(1).map((ev) => (
          <div key={ev.id} className="stark-row">
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.74rem',
                  color: '#E6FBFF',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {ev.title}
              </div>
              <div className="mono" style={{ fontSize: '0.62rem', color: '#4B6975', marginTop: 2 }}>
                {formatEventTime(ev.startIso, ev.allDay)}
              </div>
            </div>
            <span className="tag-outline" style={{ flexShrink: 0 }}>
              {ev.member}
            </span>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
