# Bad Gateway — Project Guide

## What Is This

**Bad Gateway** is a Zach-like tactical puzzle simulation game playable in the browser. Players build cloud infrastructure (VMs, Load Balancers, Firewalls, Caches) on an isometric grid, press RUN, watch traffic packets flow, and watch their system fail with a "502 Bad Gateway" — then rewind 5 seconds and fix it.

Core educational angle: real cloud infrastructure concepts taught through direct cause-and-effect gameplay. No definitions, just consequences.

## Quick Start

```bash
make dev        # start Vite dev server with HMR
make build      # production build to dist/
make test       # run vitest unit tests (headless, no browser)
make preview    # serve the production build locally
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Renderer (MVP) | PixiJS v8 (2D WebGL, ~200KB bundle) |
| Language | TypeScript |
| Bundler | Vite |
| UI State | Zustand |
| Audio | Howler.js |
| URL Sharing | lz-string |

PlayCanvas is installed as a dependency but is the **future 3D upgrade path**. PixiJS is the MVP renderer. Do not mix them.

## Architecture — Three Strict Layers

```
src/simulation/    ← Pure logic. ZERO rendering imports. Testable in Node.
src/renderer/      ← PixiJS only. Reads simulation state, never writes it.
src/ui/            ← HTML/CSS overlay (glassmorphism HUD, modals).
src/interaction/   ← Mouse/keyboard input. Bridges UI actions → simulation.
```

**The simulation layer must never import from renderer or ui.** The renderer reads world state but never mutates it. This decoupling is what allows swapping PixiJS → PlayCanvas later without touching any game logic.

## Simulation Systems (tick order)

1. `TrafficSystem` — spawn particles at Gateway per traffic curve/endless config
2. `RoutingSystem` — advance particles through node graph, handle per-node behaviors
3. `EconomySystem` — deduct budget: `Σ(node.burnRate) × dt`
4. `ReputationSystem` — update reputation from delivery events; add income to budget
5. `OverloadSystem` — update VM health; emit `FailureEvent` at health=0
6. `AutoScaleSystem` — activate/deactivate VMs based on load thresholds
7. `WinSystem` — check campaign win conditions; emit `SuccessEvent`

Snapshot ring buffer (10 entries, 1/s) enables the 5-second rewind.

## Economy Model

**Two flows, one budget:**
- **Burn** (always negative): `Σ(burnRate)` for all active components × dt
- **Income** (reputation-gated): `reputation × incomeRate` × dt — only earned when system is healthy

Budget reaching $0 = 502 failure, same as VM crash.

## Reputation Mechanic

Core loop: stable system → earn reputation → get income → extend survival.

| Condition | Effect |
|-----------|--------|
| Packet delivered, all VMs < 60% load | +rep |
| Packet dropped | -rep |
| VM in stressed state (60–84%) | rep gain rate halved |
| VM in overloaded state (85%+) | -rep/second |
| 502 event | -200 rep (big hit) |

Income rate: `reputation × 0.002` $/s (max 1000 rep = $2.00/s income).

Reputation tiers: Unknown (0–199) → Noticed (200–499) → Trusted (500–799) → Renowned (800–999) → Legendary (1000).

## Key Design Rules

- **Budget burns only while RUNNING** — pausing is free. Players think without penalty.
- **502 = feedback, not punishment** — shows exactly what failed and why. Rewind restores 5s before failure.
- **No income in pure budget levels** — some campaign levels disable reputation/income for pure efficiency challenge.
- **Simulation is deterministic** — same seed + same actions = same result. Required for URL sharing replay.
- **No WASD camera** — click+drag to pan, scroll wheel to zoom.
- **One cable per port** — no multi-output from a single port; use a Load Balancer.

## Current Code State

The codebase is an early scaffold. What exists:
- `src/simulation/World.ts` — ECS entity registry, basic tick loop, test nodes
- `src/simulation/components/` — NodeComponent, ParticleComponent, LinkComponent
- `src/simulation/systems/TrafficSystem.ts` — basic particle spawning
- `src/simulation/systems/RoutingSystem.ts` — basic routing
- `src/renderer/SceneRenderer.ts` — PixiJS renderer stub
- `src/interaction/BuildSystem.ts`, `CableSystem.ts` — placement/cable stubs
- `src/ui/HUD.ts` — HUD stub

What is NOT yet implemented (needs building):
- EconomySystem, ReputationSystem, OverloadSystem, AutoScaleSystem, WinSystem
- Snapshot ring buffer (rewind)
- Full visual rendering (isometric grid, component sprites, particles, effects)
- 502 failure overlay, success screen, results/histogram screen
- Component Picker sidebar (drag-to-place)
- Cable drawing interaction
- Speed controls (0.5×/1×/2×/3×)
- Tutorial overlay engine

## Docs Structure

| File | Contents |
|------|----------|
| `docs/GDD.md` | Master game design document — start here |
| `docs/GAMEPLAY.md` | Core loop, economy, reputation, DDA, virality |
| `docs/ARCHITECTURE.md` | System diagram, tick loop, file structure |
| `docs/FLOWS.md` | State machine + packet flow diagrams |
| `docs/GRAPHICS.md` | Color palette, component shapes, particle system |
| `docs/UX_UI_DESIGN.md` | HUD layout, interaction design, screens |
| `docs/LEVEL_DESIGN.md` | Campaign structure, scaffolding, DDA, JSON schema |
| `docs/TECH_STACK.md` | Tech choices, renderer comparison |
| `docs/implementation_plan.md` | 35-day phase-by-phase build plan |
| `docs/components/` | Per-component spec files |
| `docs/levels/` | Level JSON configs |

## Component Burn Rates (reference)

| Component | Capacity | Burn Rate |
|-----------|----------|-----------|
| VM Nano | 50 req/s | $0.50/s |
| VM Small | 150 req/s | $1.20/s |
| VM Medium | 400 req/s | $2.80/s |
| VM Large | 1,000 req/s | $6.00/s |
| Load Balancer | unlimited | $0.30/s |
| Firewall | unlimited | $0.20/s |
| Cache Server | 200 req/s | $0.40/s |

## Prototype

`prototype/index.html` is a throwaway vanilla JS prototype for validating Level 1 feel. It is not production code. Do not refactor it into the main codebase.
