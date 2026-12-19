import type { ReactNode } from 'react';

interface HudCardProps {
  title: string;
  icon: ReactNode;
  rightMeta?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function HudCard({ title, icon, rightMeta, className = '', children }: HudCardProps) {
  return (
    <section className={`stark-card ${className}`.trim()} aria-label={title}>
      <header className="stark-card__header">
        <span className="stark-card__icon" aria-hidden="true">
          {icon}
        </span>
        <h2 className="stark-card__title">{title}</h2>
        <span className="stark-card__rule" aria-hidden="true" />
        {rightMeta && <div className="stark-card__right mono">{rightMeta}</div>}
      </header>
      <div className="stark-card__body">{children}</div>
    </section>
  );
}
