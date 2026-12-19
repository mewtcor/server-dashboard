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
  if (diffMins < 60) return `in ${diffMins}m`;
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `in ${hours}h ${mins}m`;
}

export function FamilyCalendarWidget({ data }: { data: FamilyCalendar }) {
  const nextUp = data.events[0];

  return (
    <HudCard
      title="Family Calendar"
      subtitle={`${data.todayCount} scheduled today · 7-day horizon`}
      icon={<CalendarDays size={15} />}
      span={5}
      badge={nextUp && <span className="hud-pill hud-pill--cyan mono">NEXT {formatCountdown(nextUp.startIso)}</span>}
    >
      {nextUp && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 12,
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.14), rgba(45, 212, 191, 0.08))',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#7DD3FC' }}>
              Next Up · {nextUp.member}
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#F8FAFC', marginTop: 2 }}>
              {nextUp.title}
            </div>
            <div className="mono" style={{ fontSize: '0.7rem', color: '#94A3B8', marginTop: 2 }}>
              {formatEventTime(nextUp.startIso, nextUp.allDay)}
              {nextUp.location ? ` · ${nextUp.location}` : ''}
            </div>
          </div>
          <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#38BDF8', flexShrink: 0 }}>
            {formatCountdown(nextUp.startIso)}
          </span>
        </div>
      )}

      <div className="scroll-list" style={{ maxHeight: 168 }}>
        {data.events.slice(1).map((ev) => (
          <div key={ev.id} className="row-item">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <span
                style={{
                  width: 4,
                  height: 28,
                  borderRadius: 999,
                  background: ev.color,
                  boxShadow: `0 0 8px ${ev.color}88`,
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: '#F1F5F9',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {ev.title}
                </div>
                <div
                  className="mono"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.67rem',
                    color: '#94A3B8',
                  }}
                >
                  <span>{formatEventTime(ev.startIso, ev.allDay)}</span>
                  {ev.location && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#64748B' }}>
                      <MapPin size={10} /> {ev.location}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <span
              className="tag-chip"
              style={{
                borderColor: `${ev.color}55`,
                background: `${ev.color}1F`,
                color: ev.color,
                flexShrink: 0,
              }}
            >
              {ev.member}
            </span>
          </div>
        ))}
      </div>
    </HudCard>
  );
}
