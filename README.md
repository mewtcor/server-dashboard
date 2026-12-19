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

```bash
npm install
npm run dev
```

Open `http://localhost:5173` to explore the live-ticking mock telemetry HUD. Use the top command bar to switch between **Nominal** and **High Load** scenarios, change the refresh cadence (`1s` / `2s` / `5s`), or pause/resume the telemetry stream.

```bash
npm run typecheck   # Verify TypeScript types
npm run build       # Production build to dist/
```

---

## Repository Structure

```text
serverDashboard/
├── README.md              # Project overview and quick start
├── AGENTS.md              # AI agent working conventions
├── package.json           # Vite + React + TypeScript scripts
├── docs/
│   ├── ARCHITECTURE.md    # System design and provider adapter architecture
│   ├── DESIGN.md          # Ironman-style dark glass UI & motion specification
│   ├── MODULES.md         # Detailed specs & mock data contracts for all 9 widgets
│   └── ROADMAP.md         # Phased implementation plan
└── src/
    ├── App.tsx            # Command bar, simulation controls, 12-col bento grid
    ├── components/        # HudCard, RadialGauge, SparklineChart & 9 widgets
    ├── providers/         # Live-ticking mock telemetry simulation engine
    ├── styles/            # Dark-glass HUD CSS tokens & responsive layout
    └── types/             # Shared TypeScript telemetry contracts
```

---

## Current Status

**Phase 1 — Interactive Mock-Data HUD Prototype Complete.** All 9 animated dark-glass widgets are live with simulated telemetry streams, scenario toggles, and responsive breakpoints. Next step is **Phase 2: Live Home Lab Backend & Adapters**.
