# Architecture & Data Flow

This document outlines the technical architecture for **Server Dashboard**, designed to start with a self-contained **mock-data engine** and evolve smoothly into a live home-server mission control app.

---

## 1. High-Level Architecture

```mermaid
flowchart LR
    subgraph UI["HUD Frontend (Dark Glass + Animated Graphs)"]
        Shell["Command Bar & Bento Grid"]
        Widgets["9 Telemetry Widgets"]
        Charts["Animated SVG / Canvas Graphs"]
    end

    subgraph State["Telemetry Store & Polling Layer"]
        Bus["Telemetry Stream Manager"]
        Registry["Provider Registry (Mock / Live)"]
    end

    subgraph Mock["Phase 1: Mock Simulation Engine"]
        Sim["Time-Series & Event Generators"]
    end

    subgraph Live["Phase 2+: Home Lab Backend Proxy"]
        API["Local API Aggregator"]
        Pihole["Pi-hole API"]
        Docker["Docker Engine Socket"]
        Host["Host Metrics (/proc, df)"]
        Tailscale["Tailscale Status"]
        Net["LAN / WAN Telemetry"]
        Cal["CalDAV / iCal"]
        Wx["Weather API"]
    end

    Shell --> Widgets --> Charts
    Widgets <--> Bus
    Bus --> Registry
    Registry -->|Phase 1| Sim
    Registry -->|Phase 2+| API
    API --> Pihole
    API --> Docker
    API --> Host
    API --> Tailscale
    API --> Net
    API --> Cal
    API --> Wx
```

---

## 2. Mock-Data-First Pattern

Every dashboard module consumes data strictly through a typed `TelemetryProvider<T>` interface rather than calling endpoints directly:

- **`MockTelemetryProvider`** (Phase 1): Generates realistic baseline state and deterministic/bounded random-walk updates on a configurable tick interval (e.g., every 1–2 seconds for live graphs like Internet Activity and CPU, slower cadence for Weather and Calendar).
- **`LiveTelemetryProvider`** (Phase 2): Fetches normalized JSON from a lightweight backend aggregator running on the home server.
- **Per-Module Feature Flags:** Individual modules can switch from `mock` to `live` independently as each home-lab integration is connected.

---

## 3. Recommended Tech Stack

- **Frontend:** TypeScript + React (Vite) for fast iteration, clean component composition, and strong typing across all 9 telemetry schemas.
- **Styling:** Vanilla CSS custom properties (or lightweight CSS modules) implementing the dark-glass HUD design tokens from [`DESIGN.md`](DESIGN.md) without heavy UI framework bloat.
- **Visualizations:** Lightweight SVG/Canvas charts (custom animated SVG radial arcs & sparklines, or Recharts / Chart.js / ECharts for multi-series live throughput graphs).
- **Backend Aggregator (Phase 2):** Lightweight Node.js/TypeScript or Rust HTTP service running alongside the frontend inside Docker, keeping API keys, Docker socket access, and Pi-hole tokens strictly server-side.

---

## 4. Security & Privacy Boundaries

- **No Secrets in Frontend or Git:** API keys, Pi-hole tokens, Tailscale keys, and CalDAV credentials live only in `.env` files (gitignored) on the server host.
- **Read-Only by Default:** Telemetry adapters request read-only scopes wherever supported (e.g., read-only Docker proxy or read-only API endpoints).
- **LAN / Tailnet Exposure:** Intended for private home LAN and Tailscale access, not public internet exposure.
- **Sanitized Mock Data:** All mock hostnames, IPs, domains, and calendar events use generic placeholder data safe for version control.
