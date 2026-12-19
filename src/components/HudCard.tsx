import type { ReactNode } from 'react';
import type { TelemetrySource } from '../types/telemetry';

interface HudCardProps {
  title: string;
  icon: ReactNode;
  rightMeta?: ReactNode;
  source?: TelemetrySource;
  className?: string;
  children: ReactNode;
}

export function HudCard({ title, icon, rightMeta, source, className = '', children }: HudCardProps) {
  return (
    <section className={`stark-card ${className}`.trim()} aria-label={title}>
      <header className="stark-card__header">
        <span className="stark-card__icon" aria-hidden="true">
          {icon}
        </span>
        <h2 className="stark-card__title">{title}</h2>
        <span className="stark-card__rule" aria-hidden="true" />
        <div className="stark-card__right mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
          {rightMeta}
          {source && (
            <span className={`source-badge source-badge--${source}`}>
              {source === 'live' ? 'LIVE' : 'MOCK'}
            </span>
          )}
        </div>
      </header>
      <div className="stark-card__body">{children}</div>
    </section>
  );
}
