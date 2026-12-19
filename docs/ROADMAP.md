# Project Roadmap

## Phase 0 — Repository & Documentation Bootstrap (Complete)
- [x] Initialize Git repository and GitHub remote
- [x] Author `README.md`, `AGENTS.md`, and `.gitignore`
- [x] Define HUD design system (`docs/DESIGN.md`)
- [x] Define mock-first architecture (`docs/ARCHITECTURE.md`)
- [x] Define all 9 module specifications and data contracts (`docs/MODULES.md`)

## Phase 1 — Interactive Mock-Data Prototype (Complete)
- [x] Scaffold frontend application (Vite + React + TypeScript)
- [x] Implement dark-glass HUD theme tokens, command bar, and responsive 12-column bento grid
- [x] Build live-ticking mock telemetry simulation engine with pause/resume and scenario toggles (nominal vs. high-load/alert)
- [x] Build all 9 animated widgets:
  - [x] Pi-hole Statistics
  - [x] Connected Devices
  - [x] Server Health
  - [x] Internet Activity
  - [x] Docker Containers
  - [x] Family Calendar
  - [x] Weather
  - [x] Tailscale Devices
  - [x] Storage Capacity
- [x] Verify TypeScript typecheck, production build, and `prefers-reduced-motion` support

## Phase 2 — Live Home Lab Backend & Adapters (Complete)
- [x] Add lightweight zero-dependency local API aggregator (`server/index.ts`, `/api/health`, `/api/telemetry`)
- [x] Add `.env.example` configuration template and per-module TTL caching with automatic mock fallback
- [x] Wire live adapters:
  - [x] Host system health & storage capacity (`os`, `/sys/class/thermal`, `fs.statfsSync`)
  - [x] Docker Engine container status (Unix socket & HTTP proxy)
  - [x] Pi-hole v6 API statistics, history, and top blocked domains
  - [x] Tailscale peer status (`tailscale status --json`)
  - [x] Connected LAN devices (`/proc/net/arp`) & WAN throughput (`/proc/net/dev`)
  - [x] Weather API (Open-Meteo, no key required) & Family Calendar (iCal `.ics` feeds)
- [x] Wire frontend `API` / `MOCK` source toggle with live-module counter and automatic fallback

## Phase 3 — Deployment & Mission Control Polish
- [ ] Add `Dockerfile` and `docker-compose.yml` for one-command home-server deployment
- [ ] Add wall-display / kiosk mode (auto-hide chrome, burn-in subtle shift)
- [ ] Add customizable alert thresholds and audio/visual warning states
- [ ] Add unit & integration tests for telemetry adapters and UI states
