# Design System & HUD Specification

This document defines the visual language for the **Server Dashboard**—an Ironman / J.A.R.V.I.S.-inspired futuristic mission control interface built around layered dark glass and animated telemetry.

---

## 1. Visual Direction

- **Aesthetic:** Precision tactical HUD meets modern dark glassmorphism. High signal-to-noise ratio, crisp tabular numbers, subtle luminous accents, and restrained glow (never muddy neon clutter).
- **Surface Hierarchy:** Deep obsidian canvas with subtle radial ambience and faint coordinate-grid framing. Widgets sit on translucent dark-glass cards with 1px luminous hairline borders and subtle corner reticles.
- **Glanceability:** Every card surfaces one primary KPI at a glance, an animated visualization (radial gauge, sparkline, or live area chart), and compact secondary metadata.

---

## 2. Color Tokens

| Role | Token | Hex / Value | Usage |
| :--- | :--- | :--- | :--- |
| **Deep Canvas** | `--bg-void` | `#05080F` | Primary viewport background |
| **Ambient Field** | `--bg-nebula` | `#0A1220` | Subtle radial gradient backdrop |
| **Glass Surface** | `--glass-bg` | `rgba(13, 22, 38, 0.58)` | Card fill with `backdrop-filter: blur(18px)` |
| **Glass Elevated** | `--glass-bg-hover` | `rgba(18, 31, 52, 0.72)` | Hover/active card & modal surfaces |
| **Hairline Border** | `--glass-border` | `rgba(56, 189, 248, 0.18)` | Default card outline |
| **Active Border** | `--glass-border-strong` | `rgba(56, 189, 248, 0.42)` | Focused/hovered card & HUD corners |
| **Arc Cyan (Primary)** | `--accent-cyan` | `#38BDF8` | Primary telemetry, active rings, live graphs |
| **Plasma Teal** | `--accent-teal` | `#2DD4BF` | Download / healthy throughput / secondary series |
| **Status Nominal** | `--status-ok` | `#22C55E` | Online containers, healthy drives, direct Tailscale |
| **Status Caution** | `--status-warn` | `#F59E0B` | Elevated temp, high storage (>80%), DERP relay |
| **Status Critical** | `--status-alert` | `#F43F5E` | Blocked spikes, unhealthy container, offline node |
| **Text Primary** | `--text-primary` | `#F1F5F9` | Primary KPIs and headings |
| **Text Secondary** | `--text-secondary` | `#94A3B8` | Labels, timestamps, subtitles |
| **Text Muted** | `--text-muted` | `#64748B` | Grid ticks, axis labels, subtle dividers |

---

## 3. Typography

- **Display / HUD Headers:** Geometric sans-serif (e.g., `Space Grotesk` or `Orbitron` used sparingly for uppercase micro-headers with `letter-spacing: 0.08em`).
- **Body / UI:** Clean neo-grotesque (`Inter` or system sans).
- **Telemetry & Metrics:** Monospace (`JetBrains Mono` / `IBM Plex Mono`) with `font-variant-numeric: tabular-nums` so ticking numbers never jitter horizontally.

---

## 4. Motion & Animated Graphs

- **Live Telemetry Tick:** Smoothly interpolated transitions (`300–600ms cubic-bezier(0.22, 1, 0.36, 1)`) for area charts, sparklines, and radial arc sweeps.
- **Ambient HUD Life:** Subtle pulsing indicator dots on active nodes, smooth radial progress sweep on initial mount, and gentle hover illumination along card borders.
- **Performance Budget:** Animate `transform`, `opacity`, and SVG `stroke-dashoffset` / path interpolation; avoid layout-thrashing animations.
- **Accessibility:** Full support for `@media (prefers-reduced-motion: reduce)`—disable continuous pulses and decorative sweeps while keeping data updates clear.

---

## 5. Layout Architecture

### Top Command Bar
- System title / mission-control status pill (`ALL SYSTEMS NOMINAL` / warning badge)
- Live clock & date (monospace)
- Data mode badge (`MOCK STREAM` vs. `LIVE`) with pause/resume simulation toggle
- Refresh rate selector (`1s` / `2s` / `5s`)

### Bento Mission Grid (Desktop 12-Column)

| Row | Modules | Column Span |
| :--- | :--- | :--- |
| **Row 1 — Core Telemetry** | Server Health · Internet Activity · Pi-hole Statistics | `4 + 4 + 4` |
| **Row 2 — Infrastructure** | Docker Containers · Storage Capacity · Tailscale Devices | `5 + 3 + 4` |
| **Row 3 — Home & Environment** | Connected Devices · Family Calendar · Weather | `4 + 5 + 3` |

### Responsive Breakpoints
- **Ultrawide / Wall Display (`>= 1600px`):** Full 12-column bento grid with generous padding and zero vertical scroll.
- **Standard Desktop (`1200px – 1599px`):** 12-column compact grid.
- **Tablet (`768px – 1199px`):** 2-column stacked grid.
- **Mobile (`< 768px`):** Single-column scrollable telemetry cards.
