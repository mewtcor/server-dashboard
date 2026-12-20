# Design System & HUD Specification

This document defines the visual language for the **Server Dashboard**—a Stark / J.A.R.V.I.S.-inspired tactical mission control HUD built around pitch-black architectural panels, sharp corner reticles, luminous cyan/orange telemetry, and animated graphs.

---

## 1. Visual Direction

- **Three Switchable Themes:**
  - **Stark (Default):** Pitch-black obsidian canvas (`#020507`) with ultra-subtle cyan blueprint gridlines, sharp 0px architectural borders, and bright white/ice-cyan L-shaped corner brackets (`top-left` and `bottom-right`).
  - **Nebula:** Rounded dark glass surfaces (`border-radius: 16px`, `backdrop-filter: blur(18px)`) over a deep navy radial gradient.
  - **Boreal:** High-contrast Alpine Sky light mode (`#eff5f8` canvas, crisp `#ffffff` cards, electric blue & seafoam emerald accents).
- **Surface Hierarchy:** Translucent panels over the canvas, with recessed inset terminal boxes and crisp `1px` hairlines extending from each widget title.
- **Biometric Boot Gate:** Optional `SECURITY ACCESS` lock screen with a pulsing cyan biometric ring and `INITIALIZE HUD / ACCESS` button (with a `LOCK` button in the top command bar to re-engage anytime).

---

## 2. Color Tokens

| Role | Token | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| **Deep Void** | `--bg-void` | `#020507` | Primary viewport background |
| **Panel Surface** | `--bg-panel` | `rgba(4, 11, 16, 0.84)` | Card surface with `backdrop-filter: blur(12px)` |
| **Inset Surface** | `--bg-inset` | `rgba(2, 7, 11, 0.88)` | Terminal logs, list rows, schematic frames |
| **Hairline Border** | `--border-dim` | `rgba(103, 232, 249, 0.16)` | Default card frame |
| **Corner Brackets** | `--border-bright` | `rgba(165, 243, 252, 0.82)` | Sharp L-shaped HUD corner reticles |
| **Arc Cyan (Primary)** | `--cyan` | `#67E8F9` | Primary telemetry, Arc Reactor core, active rings, bars |
| **Stark Orange (Secondary)** | `--orange` | `#F97316` | Secondary bars, DERP relays, high-load button & states |
| **Terminal Green** | `--green` | `#4ADE80` | Active LAN ARP entries and verified badges |
| **Alert Crimson** | `--red` | `#F43F5E` | Critical storage (>90%), unhealthy containers, thermal alerts |
| **Text Primary** | `--text-primary` | `#E6FBFF` | Primary KPIs and active titles |
| **Text Secondary** | `--text-secondary` | `#7EA3B0` | Labels, metadata, subtitles |
| **Text Muted** | `--text-muted` | `#4B6975` | Timestamps, secondary indices, footers |

---

## 3. Typography

- **HUD Headers & Display:** `Orbitron` (uppercase, wide letter-spacing `0.18em–0.28em`, `//` section dividers).
- **Telemetry & Terminals:** `JetBrains Mono` with `font-variant-numeric: tabular-nums` for jitter-free ticking metrics, IP tables, and countdowns.

---

## 4. Layout Architecture (3-Column Tactical Grid)

### Top Command Bar & Desktop Scale
- **Compact Desktop Density:** At `>= 1024px`, the root applies `zoom: 0.75` (with matching breakpoints at `1140px` for the 9-tile launchpad and `1023px` for the 3-column grid, plus `max-width: 2400px`) so the full 9-service launchpad row and all 9 telemetry widgets fit cleanly at 100% browser zoom without cramped wrapping. Tablets and phones (`< 1024px`) render at normal `1.0` scale.
- **Left:** Sharp square chip emblem + `A.R.C. HOMELAB` (`MISSION CONTROL // <source>`)
- **Center:** `WAN ONLINE` · `TAILNET X/Y` · live `DD MMM YYYY // HH:MM:SS` clock
- **Right:** Theme switcher (`STARK` / `NEBULA` / `BOREAL`), `API` / `MOCK` source toggle, refresh cadence strip (`1S` / `2S` / `5S`), `LIVE` / `RESUME` pause toggle, `LOCK` button, and `KIOSK` wall-display toggle (`Esc` to exit)

### Top Services Launchpad
- Full-width 9-tile horizontal grid above the 3-column mission layout with `/` keyboard search, category filters (`ALL`, `NETWORK`, `MEDIA`, `SERVER`), live health dots, and a persistent `LAN` / `TAILNET` route switcher.

### Asymmetric 3-Column Mission Grid
- **Left Column (~24%):**
  1. **Docker Containers (`DOCKER // ACTIVE`)** — Selectable container cards with glowing status dots and live CPU/MEM/Ports footer
  2. **Storage Capacity (`STORAGE CAPACITY`)** — Glowing cyan & orange horizontal telemetry bars with total used/available readout
  3. **Weather (`WEATHER // SECTOR`)** — Glowing circular temperature ring, conditions, and 5-day compact forecast
- **Center Column (~47%):**
  1. **Hero Centerpiece — Server Health (`SERVER HEALTH / ARC-01`)** — Animated Arc Reactor core with counter-rotating dashed cyan & orange orbits, live CPU output, `SIMULATE HIGH LOAD` toggle, and temp/RAM/uptime footer
  2. **Dual Sub-Panels:**
     - **Internet Activity (`INTERNET ACTIVITY`)** — Animated 10-bar vertical cyan spectrum equalizer with expandable dual-line waveform toggle
     - **Pi-hole Statistics (`PI-HOLE // DNS`)** — Cyan/orange horizontal shield bars, query/blocked totals, and live blinking terminal drop feed
- **Right Column (~29%):**
  1. **Tailscale Devices (`TAILSCALE // MESH`)** — Cyan blueprint schematic showing live hub-and-spoke mesh topology (Direct cyan vs. DERP orange) + peer list
  2. **Connected Devices (`CONNECTED DEVICES`)** — Category filter strip + live green/cyan monospace `LAN ARP TABLE` terminal
  3. **Family Calendar (`FAMILY CALENDAR`)** — `[NEXT UP]` countdown banner + upcoming schedule rows

---

## 5. Motion & Accessibility

- Smooth SVG/CSS transitions (`220–460ms cubic-bezier(0.22, 1, 0.36, 1)`) for bars, spectrum columns, and orbit rotations.
- Full `@media (prefers-reduced-motion: reduce)` support disables orbit rotations, blinking cursors, and animated transitions while keeping telemetry clear.
