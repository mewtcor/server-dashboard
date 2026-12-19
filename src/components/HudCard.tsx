import type { ReactNode } from 'react';

interface HudCardProps {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  badge?: ReactNode;
  span?: 3 | 4 | 5 | 6;
  children: ReactNode;
}

export function HudCard({ title, subtitle, icon, badge, span = 4, children }: HudCardProps) {
  return (
    <section className={`hud-card span-${span}`} aria-label={title}>
      <header className="hud-card__header">
        <div className="hud-card__title-wrap">
          <div className="hud-card__icon" aria-hidden="true">
            {icon}
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 className="hud-card__title">{title}</h2>
            {subtitle && <div className="hud-card__subtitle">{subtitle}</div>}
          </div>
        </div>
        {badge}
      </header>
      <div className="hud-card__body">{children}</div>
    </section>
  );
}
