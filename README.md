# Server Dashboard — Home Lab Mission Control

A futuristic, Ironman / HUD-inspired **Mission Control Dashboard** for monitoring and managing a home server lab. Built with a **top Services Launchpad (LAN / Tailnet)**, **3 switchable themes (Stark, Nebula, Boreal)**, **animated real-time telemetry graphs**, and a **mock-data-first architecture** with pluggable live home-lab adapters.

### Themes

**Stark (Default — Pitch-Black Tactical HUD)**
![A.R.C. Home Server Mission Control — Stark Theme](docs/screenshots/hud-stark.png)

| **Nebula (Rounded Dark Glass)** | **Boreal (Alpine Sky Light Theme)** |
| :---: | :---: |
| ![Nebula Theme](docs/screenshots/hud-nebula.png) | ![Boreal Theme](docs/screenshots/hud-boreal.png) |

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

### Docker Deployment (Phase 3)
```bash
cp .env.example .env
cp config/services.example.json config/services.json
# Edit .env and config/services.json with your private home-lab endpoints
docker compose up -d --build
```

The single container serves both the compiled HUD and `/api/telemetry` on port `4100` with a built-in Docker healthcheck (`/api/health`).

#### Optional: Tailnet-Only HTTPS via Tailscale Serve
To expose the dashboard over HTTPS exclusively within your Tailscale tailnet (without opening public ports):

```bash
tailscale serve --bg --https=8443 http://127.0.0.1:4100
```

It will then be available at `https://<your-host>.<your-tailnet>.ts.net:8443/`.

```bash
npm run test        # Run Node unit tests (thresholds & mock telemetry)
npm run typecheck   # Verify frontend + backend TypeScript types
npm run build       # Production build to dist/ (served automatically by npm run server)
```

---

## Repository Structure

```text
serverDashboard/
├── README.md              # Project overview and quick start
├── AGENTS.md              # AI agent working conventions
├── Dockerfile             # Multi-stage Node 24 Alpine production image
├── docker-compose.yml     # Single-container home-server deployment
├── .env.example           # Optional live adapter configuration template
├── config/
│   └── services.example.json # Generic service launchpad template (services.json is gitignored)
├── docs/
│   ├── ARCHITECTURE.md    # System design and provider adapter architecture
│   ├── DESIGN.md          # Stark tactical HUD UI & motion specification
│   ├── MODULES.md         # Detailed specs & data contracts for all widgets
│   └── ROADMAP.md         # Phased implementation plan
├── server/
│   ├── index.ts           # Zero-dependency Node HTTP aggregator & static server
│   └── adapters/          # Live adapters (Services, Host, Storage, Docker, Pi-hole, Tailscale, Weather, Calendar, Network)
├── tests/                 # Node unit tests for severity thresholds & telemetry
└── src/
    ├── App.tsx            # Command bar, API/Mock toggle, Kiosk mode, top Launchpad & 3-col HUD
    ├── components/        # HudCard, ServicesLaunchpad, LiveClock, SparklineChart & 9 widgets
    ├── lib/               # Shared severity thresholds & color semantics
    ├── providers/         # Mock simulation engine & Live API provider
    ├── styles/            # Stark HUD CSS tokens & Kiosk layout
    └── types/             # Shared TypeScript telemetry contracts
```

---

## Current Status

**Phase 3 — Docker Packaging & Polish Complete.** Multi-stage `Dockerfile`, `docker-compose.yml`, top Services Launchpad with LAN/Tailnet switching, 3 switchable themes (`STARK`, `NEBULA`, `BOREAL`), compact desktop HUD scaling (`0.75` density at 100% browser zoom), per-card `LIVE`/`MOCK` badges, optional Tailscale Serve HTTPS proxying, and unit tests are complete and ready for home-server deployment.
