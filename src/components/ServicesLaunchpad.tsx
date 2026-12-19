import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Headphones,
  Home,
  Image,
  KeyRound,
  Play,
  RefreshCw,
  Router,
  Search,
  Server,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import type { ServiceLink, TelemetrySource } from '../types/telemetry';

type ServiceCategory = 'all' | ServiceLink['category'];
type NetworkRoute = 'lan' | 'tailnet';

const CATEGORIES: Array<{ id: ServiceCategory; label: string }> = [
  { id: 'all', label: 'ALL' },
  { id: 'network', label: 'NETWORK' },
  { id: 'media', label: 'MEDIA' },
  { id: 'server', label: 'SERVER' },
];

function ServiceIcon({ name }: { name: string }) {
  switch (name) {
    case 'pihole':
      return <ShieldAlert size={16} />;
    case 'router':
      return <Router size={16} />;
    case 'shield':
      return <Shield size={16} />;
    case 'headphones':
      return <Headphones size={16} />;
    case 'play':
      return <Play size={16} />;
    case 'photo':
      return <Image size={16} />;
    case 'home':
      return <Home size={16} />;
    case 'key':
      return <KeyRound size={16} />;
    case 'refresh':
      return <RefreshCw size={16} />;
    default:
      return <Server size={16} />;
  }
}

export function ServicesLaunchpad({
  services,
  source,
}: {
  services: ServiceLink[];
  source?: TelemetrySource;
}) {
  const [route, setRoute] = useState<NetworkRoute>(() => {
    try {
      return window.localStorage.getItem('arc-service-route') === 'tailnet' ? 'tailnet' : 'lan';
    } catch {
      return 'lan';
    }
  });
  const [category, setCategory] = useState<ServiceCategory>('all');
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('arc-service-route', route);
    } catch {
      // ignore storage errors
    }
  }, [route]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const needle = query.trim().toLowerCase();
  const visible = services.filter((s) => {
    if (category !== 'all' && s.category !== category) return false;
    if (!needle) return true;
    return (
      s.name.toLowerCase().includes(needle) ||
      (s.subtitle ?? '').toLowerCase().includes(needle) ||
      s.category.toLowerCase().includes(needle)
    );
  });

  const onlineCount = services.filter((s) => s.status === 'online').length;

  return (
    <section className="stark-card launchpad-bar" aria-label="Services Launchpad">
      <div className="launchpad-head">
        <div className="launchpad-title-group">
          <span className="stark-card__icon" aria-hidden="true">
            <Server size={14} />
          </span>
          <h2 className="stark-card__title">SERVICES // LAUNCHPAD</h2>
          <span className="mono launchpad-count">
            {onlineCount}/{services.length} ONLINE
          </span>
          {source && (
            <span className={`source-badge source-badge--${source} mono`}>
              {source === 'live' ? 'LIVE' : 'MOCK'}
            </span>
          )}
        </div>

        <div className="launchpad-controls">
          <div className="launchpad-search">
            <Search size={12} color="#7496A4" aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services... (/)"
              aria-label="Search services"
            />
          </div>

          <div className="filter-strip" role="group" aria-label="Filter services by category">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={category === c.id}
                className={`filter-tab ${category === c.id ? 'filter-tab--active' : ''}`}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="cadence-strip" role="group" aria-label="Link network route">
            <button
              type="button"
              aria-pressed={route === 'lan'}
              className={`cadence-btn ${route === 'lan' ? 'cadence-btn--active' : ''}`}
              onClick={() => setRoute('lan')}
            >
              LAN
            </button>
            <button
              type="button"
              aria-pressed={route === 'tailnet'}
              className={`cadence-btn ${route === 'tailnet' ? 'cadence-btn--active' : ''}`}
              onClick={() => setRoute('tailnet')}
            >
              TAILNET
            </button>
          </div>
        </div>
      </div>

      <div className="launchpad-grid">
        {visible.map((svc) => {
          const preferred = route === 'tailnet' ? svc.tailnetUrl : svc.lanUrl;
          const fallback = route === 'tailnet' ? svc.lanUrl : svc.tailnetUrl;
          const href = preferred || fallback;
          const isFallbackRoute = !preferred && Boolean(fallback);
          const dotClass =
            svc.status === 'online'
              ? 'dot--green'
              : svc.status === 'offline'
                ? 'dot--red'
                : 'dot--muted';

          return (
            <a
              key={svc.id}
              href={href || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className={`service-tile ${svc.status === 'offline' ? 'service-tile--offline' : ''}`}
              title={`${svc.name}${svc.subtitle ? ` — ${svc.subtitle}` : ''}\n${href}`}
            >
              <div className="service-tile__top">
                <span className="service-tile__icon" aria-hidden="true">
                  <ServiceIcon name={svc.icon} />
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {isFallbackRoute && (
                    <span className="mono service-tile__badge">
                      {route === 'tailnet' ? 'LAN ONLY' : 'TAILNET'}
                    </span>
                  )}
                  <span className={`dot ${dotClass}`} aria-label={svc.status} />
                </div>
              </div>

              <div className="service-tile__bottom">
                <div className="service-tile__name human-text">
                  <span>{svc.name}</span>
                  <ArrowUpRight size={13} className="service-tile__arrow" aria-hidden="true" />
                </div>
                {svc.subtitle && (
                  <div className="service-tile__sub human-text">{svc.subtitle}</div>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
