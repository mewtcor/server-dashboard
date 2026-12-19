# Server Dashboard — Home Lab Mission Control

A futuristic, Ironman / HUD-inspired **Mission Control Dashboard** for monitoring and managing a home server lab. Built with a **dark glass interface**, **animated real-time telemetry graphs**, and a **mock-data-first architecture** so the entire UI can be designed, refined, and demonstrated before wiring up live home-lab integrations.

---

## Vision

Turn a home server into a cohesive, glanceable command center—combining infrastructure telemetry, network security, mesh VPN status, and everyday household context (weather and family calendar) on a single high-contrast, dark-glass screen.

### Core Principles

- **Mock Data First:** Every widget is powered by realistic, live-ticking mock telemetry streams behind typed provider interfaces, allowing full visual and interaction development with zero backend dependencies.
- **Futuristic Dark-Glass HUD:** Layered translucent glass surfaces, crisp hairline borders, subtle geometric grid framing, and glowing cyan/amber/emerald/crimson telemetry accents inspired by tactical mission-control interfaces.
- **Animated Telemetry:** Smoothly updating area charts, sparklines, radial arc gauges, and status pulses—respecting `prefers-reduced-motion`.
- **Pluggable Live Adapters:** Each module cleanly separates UI from data fetching so mock providers can be swapped one-by-one for live APIs (Pi-hole, Docker Engine, Tailscale, host metrics, iCal, Weather).

---

## Dashboard Modules

| Module | What It Displays |
| :--- | :--- |
| **Pi-hole Statistics** | Total DNS queries, ads/trackers blocked (count & %), animated query timeline, top blocked domains, gravity status |
| **Connected Devices** | Active LAN devices, online/idle counts, device categories, recently joined hosts, quick status indicators |
| **Server Health** | CPU utilization, RAM & swap allocation, thermal telemetry, load averages, system uptime |
| **Internet Activity** | Real-time animated download/upload throughput curves, WAN latency & jitter, gateway status, daily transfer totals |
| **Docker Containers** | Running/stopped/unhealthy container summary, per-container CPU & memory micro-bars, uptime, and health badges |
| **Family Calendar** | Today's schedule and upcoming events, color-coded household tags, next-event countdown |
| **Weather** | Current conditions, temperature & feels-like, wind/humidity, animated hourly curve, multi-day outlook |
| **Tailscale Devices** | Tailnet peers, online/offline status, direct vs. DERP relay indicator, latency, exit-node / subnet badges |
| **Storage Capacity** | Root, NVMe, and external/NAS mount rings, used vs. free capacity, drive health & threshold warnings |

---

## Documentation

- [**Design System & HUD Spec (`docs/DESIGN.md`)**](docs/DESIGN.md) — Dark-glass visual tokens, color semantics, typography, motion guidelines, and responsive layout grid.
- [**Architecture & Data Flow (`docs/ARCHITECTURE.md`)**](docs/ARCHITECTURE.md) — Mock-first provider pattern, live adapter roadmap, and security/deployment model.
- [**Module & Data Contracts (`docs/MODULES.md`)**](docs/MODULES.md) — Detailed widget specifications and TypeScript-style telemetry schemas for all 9 modules.
- [**Project Roadmap (`docs/ROADMAP.md`)**](docs/ROADMAP.md) — Phased delivery milestones from bootstrap to live home-lab deployment.
- [**Agent Guidelines (`AGENTS.md`)**](AGENTS.md) — Conventions and safety rules for AI agents contributing to this repository.

---

## Quick Start

### Mock-Only Frontend
```bash
npm install
npm run dev
```

### Hybrid / Live Home-Lab Telemetry (Phase 2)
Copy `.env.example` to `.env`, configure any live integrations you want (Docker, Pi-hole, Tailscale, Open-Meteo Weather, iCal Calendar, Linux `/proc/net`), and run the local telemetry aggregator alongside Vite:

```bash
cp .env.example .env
npm run server   # Starts http://127.0.0.1:4100 (/api/health, /api/telemetry)
npm run dev      # Starts Vite dev server with /api proxy
```

Any unconfigured or unreachable module gracefully falls back to live-ticking mock data while reporting per-module `live` vs. `mock` status.

```bash
npm run typecheck   # Verify frontend + backend TypeScript types
npm run build       # Production build to dist/ (served automatically by npm run server)
```

---

## Repository Structure

```text
serverDashboard/
├── README.md              # Project overview and quick start
├── AGENTS.md              # AI agent working conventions
├── .env.example           # Optional live adapter configuration template
├── package.json           # Vite + React + Node telemetry scripts
├── docs/
│   ├── ARCHITECTURE.md    # System design and provider adapter architecture
│   ├── DESIGN.md          # Stark tactical HUD UI & motion specification
│   ├── MODULES.md         # Detailed specs & data contracts for all 9 widgets
│   └── ROADMAP.md         # Phased implementation plan
├── server/
│   ├── index.ts           # Zero-dependency Node HTTP aggregator & static server
│   └── adapters/          # Live adapters (Host, Storage, Docker, Pi-hole, Tailscale, Weather, Calendar, Network)
└── src/
    ├── App.tsx            # Command bar, API/Mock toggle, Kiosk mode, 3-col HUD
    ├── components/        # HudCard, LiveClock, SparklineChart & 9 widgets
    ├── lib/               # Shared severity thresholds & color semantics
    ├── providers/         # Mock simulation engine & Live API provider
    ├── styles/            # Stark HUD CSS tokens & Kiosk layout
    └── types/             # Shared TypeScript telemetry contracts
```

---

## Current Status

**Phase 2 — Live Home Lab Backend & Adapters Complete.** Zero-dependency Node HTTP aggregator (`server/index.ts`) with per-module TTL caching, live adapters for all 9 modules, and automatic per-module mock fallback. Next step is **Phase 3: Docker Deployment & Polish**.
