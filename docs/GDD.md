# Bad Gateway — Game Design Document

> Version 1.0 — MVP Web Release

---

## Table of Contents

1. [Vision & Elevator Pitch](#1-vision--elevator-pitch)
2. [Market Context & USP](#2-market-context--usp)
3. [Target Audience](#3-target-audience)
4. [Core Gameplay Loop](#4-core-gameplay-loop)
5. [Economy Model: Pay-As-You-Go](#5-economy-model-pay-as-you-go)
6. [Packet Types & Traffic System](#6-packet-types--traffic-system)
7. [Component System](#7-component-system)
8. [Level Structure & Progression](#8-level-structure--progression)
9. [Failure, Rewind & Feedback Design](#9-failure-rewind--feedback-design)
10. [Scoring: The Histogram System](#10-scoring-the-histogram-system)
11. [Visual Design Direction](#11-visual-design-direction)
12. [UX & HUD Design](#12-ux--hud-design)
13. [Tech Stack](#13-tech-stack)
14. [Architecture Overview](#14-architecture-overview)
15. [MVP Scope & Plan](#15-mvp-scope--plan)
16. [Post-MVP Roadmap](#16-post-mvp-roadmap)
17. [Persistence & Virality](#17-persistence--virality)
18. [Document Index](#18-document-index)

---

## 1. Vision & Elevator Pitch

**Bad Gateway** is a Zach-like tactical puzzle simulation where you build and manage cloud infrastructure under real economic pressure.

> You are a cloud architect with a fixed budget. Traffic flows in. Servers crash. You watch a 502 Bad Gateway flash on screen — then rewind 5 seconds and fix what broke.

The game teaches real cloud infrastructure concepts — VMs, Load Balancers, Firewalls, CDN, Auto-scaling — through direct cause-and-effect gameplay. Players never read a definition of "horizontal scaling." They watch one VM explode under load, add a second VM with a Load Balancer, and internalize the concept in under 60 seconds.

**Genre**: Zach-like / infrastructure puzzle / edutainment simulation
**Platform**: Web (browser-first). Future: mobile and desktop native.
**Target session**: 15–30 minutes per level run. Daily challenge: 10 minutes.
**Art style**: Cyber-minimalist 3D isometric. Dark matte grid, neon self-emissive components, glowing particle streams.

---

## 2. Market Context & USP

### Genre Positioning
Bad Gateway sits at the intersection of:
- **Zachtronics games** (*Shenzhen I/O*, *Opus Magnum*) — open-ended system building with histogram optimization
- **Tower defense** — continuous traffic waves threatening a fixed endpoint
- **Edutainment** — real-world cloud concepts embedded in game mechanics

The Zach-like sub-genre has demonstrated consistent commercial viability: Zachtronics earned $20.6M across 16 titles at an average of $1.3M per game, targeting a niche audience of engineers and systems thinkers who are chronically underserved by the mainstream games market.

### Unique Selling Proposition
The **pay-as-you-go economy** is the core differentiator. Most strategy games use one-time resource costs. Bad Gateway charges continuously — every active server burns budget every second, exactly like real AWS billing.

This creates a constraint no other puzzle game explores: you cannot brute-force a solution by deploying the most powerful hardware. You must design the *most efficient* architecture — one that handles the traffic without burning budget before the wave ends.

> A player who survives on 3 VM Nanos wins over one who uses 2 VM Larges — because the Larges cost 10× more per second.

### Market Timing
Cloud computing is now a $600B+ industry. Every tech company uses the concepts Bad Gateway teaches. The audience of developers, SREs, DevOps engineers, and CS students who would immediately "get it" numbers in the tens of millions globally.

---

## 3. Target Audience

**Primary**: Software engineers, DevOps/SRE professionals, CS students aged 22–40.
- They recognize the concepts immediately and feel validated seeing their daily work turned into a game.
- They share it with colleagues because it is a conversation starter.

**Secondary**: Tech-curious non-engineers aged 25–45 who enjoy systems-thinking puzzles (*Factorio*, *Mini Metro*, *Opus Magnum*).
- The game introduces cloud concepts without requiring prior knowledge.
- Scaffolding levels ensure no prior IT knowledge is needed to enjoy Level 1.

**Vietnamese market priority**: Vietnam's IT sector is the fastest-growing in Southeast Asia. Gaming and tech communities overlap strongly. Local channels (GameDev.vn, IT Facebook groups, Vietnam GameVerse events) are a focused launch vector.

---

## 4. Core Gameplay Loop

```
BUILD → RUN → observe → 502 failure → rewind 5s → fix → run again → SUCCESS
```

### BUILD Phase
- Simulation paused. Budget not burning.
- Player drags components from the sidebar onto the isometric grid.
- Connects components with cables (click output port → drag → click input port).
- Can pause at any time to return here. No penalty for thinking.

### RUN Phase
- Traffic flows from Gateway through the architecture toward Service Endpoints.
- Budget drains at `Σ(burnRate)` per second for all active components.
- VM load bars fill in real-time. Stressed VMs pulse amber (60–84% load). Overloaded VMs shake red (85%+).
- Player watches and plans but cannot place components while running (must pause first).

### 502 FAILURE
- VM health reaches 0, or budget reaches $0.
- Full-screen "502 BAD GATEWAY" overlay. Failure reason displayed precisely (which node, what load, what capacity).
- Two choices: **Rewind 5s** (restore world to 5s before failure) or **Restart Level**.
- The failed component pulses amber after rewind — a hint about where to fix.

### SUCCESS (campaign)
- Traffic curve completes, all win conditions met.
- Green burst from endpoints. "SYSTEM STABLE" overlay.
- Transition to Results / Histogram screen.

**Design rule**: Budget burns only while the simulation is running. Pausing is free. The challenge is architectural design, not player reflexes.

---

## 5. Economy Model: Pay-As-You-Go + Reputation Income

The economy has two flows acting on the same budget.

### Burn Rate (always negative)
Every active component charges continuously while the simulation runs. This is the pay-as-you-go cost — directly modeling real AWS/GCP billing.

| Rule | Detail |
|------|--------|
| Fixed budget per level | Campaign: $300–$5,000. Endless: $10,000. |
| Continuous burn | Every active component charges its burn rate ($/s) while simulation runs. |
| Pause = free | Budget drain stops when paused. Players can think indefinitely. |
| Budget failure | Reaching $0 triggers the same 502 screen as a VM crash. |

### Reputation Income (conditional positive)
When your system is healthy and delivering packets cleanly, you earn **reputation**, which generates **passive income** — partially offsetting the burn rate.

```
budget change/s = −Σ(burnRate) + (reputation × 0.002 × tierMultiplier)
```

| Reputation | Tier | Income/s | Tier Multiplier |
|-----------|------|---------|-----------------|
| 0–199 | Unknown | $0.00–$0.40 | 1.0× |
| 200–499 | Noticed | $0.40–$1.00 | 1.0× |
| 500–799 | Trusted | $1.00–$1.60 | 1.2× |
| 800–999 | Renowned | $1.60–$2.00 | 1.5× |
| 1000 | Legendary | $2.00+ | 2.0× |

**Reputation changes**:
- Packet delivered with all VMs < 60% load → +1 rep
- Packet dropped → −2 rep
- VM in overloaded state → −5 rep/second
- 502 event → −200 rep

The income never fully offsets burn rate at high traffic levels. The mechanic rewards calibrated efficiency: run VMs at 50–60% load under control, not 95% load at the edge of collapse.

> A player running 3 VM Nanos at 50% load reaches Legendary rep and earns $4.00/s income. A player running 1 VM Large at 95% load earns almost nothing and crashes soon.

**Campaign vs Endless**:
- Levels 1–3: Reputation disabled. Pure efficiency challenge.
- Levels 4+: Reputation fully active.
- Endless Mode: Reputation is the mechanism that makes the mode genuinely sustainable for skilled players.

### Component Burn Rates

| Component | Burn Rate |
|-----------|-----------|
| VM Nano (50 req/s) | $0.50/s |
| VM Small (150 req/s) | $1.20/s |
| VM Medium (400 req/s) | $2.80/s |
| VM Large (1,000 req/s) | $6.00/s |
| Load Balancer | $0.30/s |
| Firewall | $0.20/s |
| Cache Server | $0.40/s |
| Message Queue | $0.25/s |
| Auto-Scaler | $0.15/s |

The tension: a VM Large handles 20× more traffic than a VM Nano but costs 12× more per second. The optimal solution is almost never the most powerful one.

---

## 6. Packet Types & Traffic System

Traffic is heterogeneous. Different packets require different routing and handling.

| Type | Color | Behavior | Threat |
|------|-------|----------|--------|
| Normal request | Cyan `#00E5FF` | Standard traffic | None |
| Malicious / DDoS | Red `#FF3D3D` | Crashes VMs if not blocked | Must be filtered by Firewall/WAF |
| DB Query | Violet `#9C6FFF` | Slow, require DB Endpoint | Congestion if unrouted |
| Static Asset | Teal `#00BFA5` | High bandwidth, cacheable | Waste if not cached |

### Traffic Curves
Levels define traffic as a time-based curve (req/s over time). Curve shapes include:
- **Flat**: Constant load (tutorial levels)
- **Spike**: Sudden burst then drop (teaches Load Balancer need)
- **Ramp**: Gradually increasing (teaches Auto-scaler)
- **Oscillating**: Regular peaks and valleys (teaches efficiency)
- **Chaos**: Multiple random event types simultaneously (advanced levels)

In **Endless Mode**, traffic escalates procedurally via wave config: `currentRPS = baseRPS + (waveNumber × rampRate)`, with DDoS injection probability increasing each wave.

---

## 7. Component System

All components are placed on the isometric grid by drag-and-drop from the sidebar. Each occupies one grid tile and has defined input/output ports.

### MVP Components (available from launch)

| Component | Category | Max Throughput | Burn Rate | Key Behavior |
|-----------|----------|---------------|-----------|--------------|
| VM Nano | Compute | 50 req/s | $0.50/s | Basic processing |
| VM Small | Compute | 150 req/s | $1.20/s | More capacity |
| VM Medium | Compute | 400 req/s | $2.80/s | High capacity |
| VM Large | Compute | 1,000 req/s | $6.00/s | Max single node |
| Load Balancer | Routing | Unlimited | $0.30/s | Round Robin or Least Connections |
| Firewall | Security | Unlimited | $0.20/s | Drops malicious packets |
| Cache Server | Storage | 200 req/s | $0.40/s | Serves static-asset cache hits instantly |
| Connection Cable | Infrastructure | Configurable | $0 | Physical link between components |

### Post-MVP Components (campaign levels 4–12)

API Gateway, WAF, Rate Limiter, Circuit Breaker, Message Queue, Pub/Sub Bus, Redis, DB Read Replica, Connection Pool, Auto-Scaler, CDN, Serverless Function.

See `docs/components/` for full specifications per component.

### VM Overload & Health
- Load < 60%: Healthy (cyan trace)
- Load 60–84%: Stressed (amber pulse)
- Load 85%+: Overloaded (red bloom + shake)
- Health decays when load > 100%. Reaches 0 → triggers 502.
- Health recovers when load drops below 90%.

---

## 8. Level Structure & Progression

### Two-Phase Campaign Design

**Phase 1 — Scaffolding (Levels 1–5)**
Tight, linear levels. One new concept per level. Small grids. Limited component palette. The goal is not optimization — it is understanding.

| Level | Concept | New Components |
|-------|---------|----------------|
| 1 | Basic routing: Gateway → VM → Endpoint | VM Nano |
| 2 | Tier choice: cost vs capacity tradeoff | VM Small, VM Medium |
| 3 | Budget efficiency: lean over powerful | — |
| 4 | Load balancing: distribute across VMs | Load Balancer |
| 5 | Security: filter malicious traffic | Firewall |

**Phase 2 — Open Zach-like (Levels 6–12)**
Large grids. Full component palette. No prescribed solution. Two players will produce completely different architectures for the same level. The histogram score is the only judge.

### Endless Mode (MVP primary)
Single game mode that ramps traffic indefinitely. Survival time × budget efficiency = score. New components unlock as wave count increases. Ends in 502 — the score screen shows how far the player got.

### Daily Challenges (post-MVP)
Global daily seed generates a unique constrained scenario for all players. 24-hour leaderboard. FOMO-driven retention loop.

---

## 9. Failure, Rewind & Feedback Design

### The 502 as Cognitive Feedback

Failure in Bad Gateway is designed as a teaching moment, not a punishment. The design goal is zero friction from failure to learning to retry.

**502 Sequence** (from `FailureEvent`):
```
t=0ms    Failed node greys out. Smoke emitter starts.
t=100ms  Screen edge vignette flashes red.
t=300ms  Canvas dims to 30% brightness (400ms ease).
t=700ms  "502 BAD GATEWAY" text slams in.
t=900ms  Failure reason fades in: "vm-nano-2 — 87 req/s exceeded 50 capacity"
t=1200ms [↩ Rewind 5s] and [⟳ Restart] buttons appear.
t=4000ms Auto-rewind executes if no input.
```

### Rewind System
- A snapshot of full world state is taken every 1 simulation-second.
- Ring buffer holds 10 snapshots (10 simulation-seconds of history).
- Rewind restores snapshot 5 positions before the failure.
- After restoration: simulation pauses, grid is editable, failed component pulses amber as a hint.

### Dynamic Difficulty Adjustment (DDA)
DDA runs invisibly. It never announces itself.
- Fail at the same point 5 times → traffic ramp slows ~15% next attempt.
- Pass wave with >70% budget on first try → traffic ramp increases slightly.
- Endless Mode: Chaos Monkey events (random VM failure, cable disconnect) activate earlier for experienced players, later for struggling ones.

---

## 10. Scoring: The Histogram System

Winning is the floor. Optimization is the ceiling.

After completing a campaign level, four histograms compare the player's run to all previous attempts:

| Axis | Measures | Better direction |
|------|----------|-----------------|
| Budget Consumed | `initialBudget - remainingBudget` | Lower |
| Average Latency | Mean packet travel time (ms) | Lower |
| Hardware Utilization | Average VM load % during run | Higher (70–80% sweet spot) |
| Peak Reputation | Highest reputation score reached | Higher |

The reputation axis is the revealing one: a player who over-provisions (VMs at 15% load) has low budget consumption but also low reputation — too idle to earn trust. A player who under-provisions (VMs at 95% load) burns budget fast and earns near-zero reputation due to constant drops. The optimal architecture clusters at 60–70% load — efficient, stable, and reputation-generating.

The player's result is highlighted in cyan against a grey crowd. Percentage label: *"Better than 63% of runs."* Optimization hook: *"Top 10% spent $180 and peaked at 850 rep — can you beat both?"*

This drives Zach-like replay: surviving is easy; leading all four histograms simultaneously is the real challenge.

---

## 11. Visual Design Direction

**Aesthetic**: Cyber-minimalism. "The living circuit-board."

- **Background**: Deep obsidian `#0A0A14`. No sky, no horizon — only the grid.
- **Grid**: Dark tiles `#0F0F1E`, thin `#1A1A30` border lines. Subtle radial brightness gradient.
- **Components**: Primitive 3D geometric shapes (cubes, cylinders, slabs). Dark matte "digital metal" bodies with self-emissive neon accent lines. No external light sources in MVP.
- **Particles**: Glowing circles with additive blend mode (natural glow, no post-processing). Fading 3-segment motion trails.
- **State language**: Color + animation communicate load state instantly. Cyan → amber → red → grey follows a universal danger progression every player understands intuitively.

**Isometric projection**: Fixed orthographic camera. 45° horizontal rotation, 30° vertical tilt. No player rotation — every tile is the same apparent size. Players count grid distances accurately.

See `docs/GRAPHICS.md` for full color palette, component shapes, animation specs, and effect library.

---

## 12. UX & HUD Design

**Philosophy**: A monitoring dashboard that is actually fun to use. Dense with real information. Zero decorative noise.

### Layout
```
[Top bar: level name | budget | RPS | delivered | dropped | timer]
[Left sidebar: component cards]  [Game canvas: isometric grid]
[Bottom bar: RUN | PAUSE | REWIND | speed controls | phase label]
```

### Key UX Decisions
- **Pausing stops budget burn** — players can think without penalty.
- **Inspector is contextual, not persistent** — clicking a component shows stats/config near it. Dismisses on click-elsewhere. Grid always fully visible.
- **No WASD camera** — mouse-driven. Click+drag to pan, scroll wheel to zoom.
- **Orphan ring** — unconnected components pulse orange, making disconnected topology immediately visible.
- **Cable drawing** — valid input ports glow green during drag. Invalid ports grey out. No guessing which connections are legal.

See `docs/UX_UI_DESIGN.md` for wireframes and full interaction spec.

---

## 13. Tech Stack

| Category | MVP Choice | Future |
|----------|-----------|--------|
| Renderer | PixiJS v8 (2D WebGL, ~200KB) | PlayCanvas (3D WebGL, true lighting) |
| Language | TypeScript | TypeScript |
| Bundler | Vite | Vite |
| UI State | Zustand | Zustand |
| Audio | Howler.js | Howler.js |
| Sharing | lz-string (URL compression) | lz-string + server persistence |
| GIF Export | gif.js (post-MVP) | gif.js |

**Why PixiJS over PlayCanvas for MVP**: ~10× smaller bundle (200KB vs 1-2MB). Zero 3D pipeline overhead. The simulation layer has no rendering imports — upgrading to PlayCanvas later only requires rewriting `src/renderer/`.

**Platform strategy**: Web-first → proven → native. No mobile/desktop port until the core loop is validated in the browser. Viral URL sharing requires zero install — it is the primary growth mechanism.

See `docs/TECH_STACK.md` for full comparison and upgrade path.

---

## 14. Architecture Overview

Three strictly separated layers:

```
┌─────────────────────────────────────────────────────┐
│  Simulation Layer (Pure TypeScript, zero rendering)  │
│  TrafficSystem → RoutingSystem → EconomySystem       │
│  OverloadSystem → AutoScaleSystem → WinSystem        │
│  Snapshot Ring Buffer                                │
├─────────────────────────────────────────────────────┤
│  Renderer Layer (PixiJS WebGL — swappable)           │
│  GameRenderer → GridRenderer → NodeRenderer         │
│  LinkRenderer → ParticleRenderer → EffectRenderer   │
├─────────────────────────────────────────────────────┤
│  UI Layer (HTML/CSS Glassmorphism Overlay)           │
│  HUD → ComponentPicker → NodeInspector              │
│  Overlay502 → TutorialEngine                        │
└─────────────────────────────────────────────────────┘
```

**ECS (Entity Component System)**: Entities are IDs. Data lives in component stores (Maps). Systems iterate over components with no inheritance or polymorphism. This gives cache-friendly performance for thousands of simultaneous packets.

**Decoupled rendering**: Renderer reads world state. Never writes to it. All game logic is in the simulation layer and is testable with vitest in Node with no browser required.

See `docs/ARCHITECTURE.md` for the full system diagram and tick loop spec.

---

## 15. MVP Scope & Plan

### What ships in MVP

| Feature | Status |
|---------|--------|
| Endless Mode (escalating traffic, wave unlocks) | ✅ MVP |
| 4 VM tiers + Load Balancer + Firewall + Cache | ✅ MVP |
| 502 failure + rewind system (5s, ring buffer) | ✅ MVP |
| Isometric grid: drag-and-drop placement, cable drawing | ✅ MVP |
| Budget bar, RPS counter, load bars, particle flow | ✅ MVP |
| Tutorial overlay (step-by-step guided hints) | ✅ MVP |
| lz-string URL sharing (Share My Architecture button) | ✅ MVP |
| localStorage: personal best score, tutorial flag | ✅ MVP |
| DDA (silent difficulty adjustment) | ✅ MVP |
| Speed controls: 0.5×/1×/2×/3× | ✅ MVP |
| Colorblind mode | ✅ MVP |

### What does NOT ship in MVP

| Feature | When |
|---------|------|
| Campaign levels 1–12 | Post-MVP v1 |
| Daily Challenges + leaderboard | Post-MVP v1 |
| Histogram vs. real player data | Post-MVP v1 (seeded targets for launch) |
| GIF export | Post-MVP v1 |
| Advanced components (API Gateway, WAF, Auto-Scaler, etc.) | Post-MVP v2 |
| Mobile touch support | Post-MVP v2 |
| Server-side persistence | Post-MVP v2 |
| Cosmetic skins | Post-MVP v3 |

### Development Timeline

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| 0 — Scaffolding | 2 days | Vite + TS + PixiJS boots, `make dev` works |
| 1 — Grid & Camera | 3 days | Pannable/zoomable isometric grid |
| 2 — ECS & Simulation | 7 days | Headless simulation, unit-tested |
| 3 — Build & Interaction | 5 days | Component placement + cable drawing |
| 4 — Rendering & Effects | 6 days | Visual particles, neon glow aesthetic |
| 5 — HUD & Game Loop | 6 days | Full UI, 502 screen, rewind, score |
| 6 — Tuning & Polish | 6 days | DDA, share button, tutorial, balance |
| **Total** | **~35 days** | **Playable Endless Mode MVP** |

See `docs/implementation_plan.md` for the full phase-by-phase specification.

---

## 16. Post-MVP Roadmap

### v1 — Campaign + Daily Challenges (weeks 6–12)
- Author levels 1–12 following scaffolding → Zach-like arc
- Daily Challenge system with global seed + 24-hour leaderboard
- Real histogram data from actual player runs
- GIF export: record highest-chaos simulation wave as shareable GIF
- Personal bests, achievement badges, level completion tracking

### v2 — Advanced Components + Mobile (weeks 13–20)
- Unlock post-MVP components: API Gateway, WAF, Rate Limiter, Circuit Breaker, Auto-Scaler, CDN, Message Queue
- Mobile touch support (pinch zoom, tap-to-select, long-press radial menu)
- Upgrade renderer from PixiJS to PlayCanvas 3D (true lighting, dynamic shadows, real bloom)
- Community level sharing: players can author and share custom levels via URL

### v3 — Monetization + Platform Expansion
- Cosmetic skins: Neon Sci-fi (default) → Steampunk → Retro Synthwave → Clean Room White. No pay-to-win.
- Premium subscription: removes rewarded ads, unlocks advanced analytics, exclusive badge on leaderboard.
- Native mobile (Capacitor wrapper). Native desktop (Tauri).
- Server-side persistence: leaderboard, global histogram data, user accounts.

---

## 17. Persistence & Virality

### Client-Side Persistence (localStorage)
```typescript
interface SaveData {
  version: string;
  endlessBest: { survivalTime: number; wavesReached: number; budgetEfficiency: number };
  completedLevels: string[];
  settings: { sfxVolume: number; musicVolume: number; colorBlindMode: boolean };
  tutorialComplete: boolean;
}
```

### Architecture Sharing (URL Hash)
```
badgateway.io/?map=eJy[lz-string compressed JSON]
```

Encoded state includes: level ID, all placed node types and grid positions, all cable connections, component configurations (LB algorithm, etc.). On load, the shared architecture is restored and immediately playable. No account required.

**K-factor design**: The share URL is the primary viral mechanism. It must be:
- One click to copy
- Instant to load (no server round-trip)
- Immediately playable (no install, no account, no app store)

### GIF Export (post-MVP)
`gif.js` records canvas frames during the highest-traffic window. Player downloads a GIF of their architecture under peak load — shareable as "look at my infrastructure surviving this" on Twitter, Reddit, Discord, and IT community forums.

---

## 18. Document Index

| Document | Contents |
|----------|----------|
| `docs/GDD.md` | **This file** — master game design document |
| `docs/GAMEPLAY.md` | Core loop, economy model, packet types, DDA, virality hook |
| `docs/ARCHITECTURE.md` | ECS system diagram, tick loop, file structure |
| `docs/FLOWS.md` | State machine diagrams, packet flow, auto-scale flow |
| `docs/GRAPHICS.md` | Color palette, component shapes, particle system, effects |
| `docs/UX_UI_DESIGN.md` | HUD layout, interaction design, screens, accessibility |
| `docs/LEVEL_DESIGN.md` | Campaign structure, scaffolding philosophy, DDA, daily challenges, JSON schema |
| `docs/TECH_STACK.md` | Technology choices, renderer comparison, deployment, upgrade path |
| `docs/DATABASE.md` | localStorage schema, URL sharing format |
| `docs/implementation_plan.md` | Phase-by-phase build plan, 35-day timeline, test plan |
| `docs/components/` | One file per component: capacity, visual spec, connection rules |
| `docs/levels/` | Level JSON configs and level system architecture |
| `docs/research.md` | Market analysis, player psychology, competitive landscape (Vietnamese) |
| `docs/architect.md` | Early architecture notes and engine selection rationale (Vietnamese) |
