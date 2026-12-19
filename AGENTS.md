# Agent Guidelines — Server Dashboard

Instructions for AI coding agents working in this repository.

## Project Context

This repository is a futuristic, Ironman / HUD-style **Home Server Mission Control Dashboard** featuring animated graphs and a dark-glass interface across 9 core modules (Pi-hole statistics, Connected devices, Server health, Internet activity, Docker containers, Family calendar, Weather, Tailscale devices, and Storage capacity).

## Working Rules

1. **Mock Data First:** Keep the mock telemetry engine first-class. Every widget must render realistic, live-updating mock data out of the box without requiring live home-server credentials.
2. **Respect the Design Spec:** Follow [`docs/DESIGN.md`](docs/DESIGN.md) for dark-glass surfaces, color semantics, tabular monospace numerals, and `prefers-reduced-motion` accessibility.
3. **Preserve Data Contracts:** Keep widget props aligned with [`docs/MODULES.md`](docs/MODULES.md). When changing a schema, update both the code and `docs/MODULES.md`.
4. **Never Commit Secrets or Real Infrastructure Details:** Do not commit `.env` files, API tokens, real LAN IP addresses, personal Tailscale hostnames, or private family calendar data. Use generic placeholder values in mock data and docs.
5. **Keep Docs in Sync:** Update `README.md` and `docs/ROADMAP.md` when completing milestones or changing the project structure.
