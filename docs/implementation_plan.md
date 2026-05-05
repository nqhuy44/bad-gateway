# Bad Gateway — MVP Implementation Plan (v2)

## Goal

Build a **browser-playable MVP** that demonstrates the core gameplay loop:
**BUILD → RUN → watch particles → 502 failure (learn what broke) → rewind → fix → survive longer**

The MVP ships with **one Endless Mode level** — traffic ramps indefinitely, player survives as long as possible. Tutorial is a **separate onboarding flow** that teaches mechanics step-by-step before the player enters Endless Mode.

The MVP also ships with **viral architecture sharing from day one**: one button encodes the player's map as an lz-string URL. Anyone clicking the link plays the same architecture immediately — no install, no account. This is the zero-friction viral loop that drives organic growth.

---

## Strategy Decisions

### 1. Endless Mode MVP (not campaign levels)

Instead of authoring multiple fixed levels, the MVP is a **single Endless Mode**:
- Traffic starts low (~30 req/s), ramps over time with increasing complexity
- New component types unlock as the player survives longer (wave-based unlocking)
- Score = **survival time × budget efficiency × peak reputation** — how long, how lean, how trusted?
- DDoS waves, traffic spikes, and random VM failures appear at escalating intervals
- No fixed win condition — the game always ends in **502 Bad Gateway** eventually

**Why this is better for MVP**: Proves the core loop with zero level authoring. Players naturally discover all mechanics through escalating pressure. Generates infinite replayability from day one.

### 2. Tutorial as Separate Guided Onboarding

Tutorial is NOT a level — it's an interactive overlay system that activates on first play:

| Step | Teaches | Trigger |
|------|---------|---------|
| 1 | Drag VM from sidebar → place on grid | On first game start |
| 2 | Click output port → draw cable → click input port | After first node placed |
| 3 | Connect Gateway → VM → Backend (full chain) | After first cable drawn |
| 4 | Press RUN, watch particles flow | After full chain connected |
| 5 | Reputation bar appears — packets delivered at low load earn trust | After first 10 packets delivered |
| 6 | Income indicator lights up — reputation generates $/s to offset burn | When reputation reaches 200 (Noticed) |
| 7 | Observe overload (VM turns red, health drops, reputation bleeds) | When VM reaches 85% load |
| 8 | Pause, place Load Balancer, redistribute — watch reputation recover | After first overload warning |
| 9 | Place Firewall to block red (malicious) packets | When DDoS wave arrives |

Tutorial can be **skipped** by experienced players. Tutorial state saved in localStorage (don't re-show).

The tutorial system is designed as a **reusable hint engine** — each hint is a data object with trigger conditions, message, and highlight targets. Adding new tutorial steps for future components is just adding JSON entries.

### 3. Level System Architecture (Future-Proof)

Even though MVP only has Endless Mode, the level system is designed for extensibility:

```typescript
// Level definition — data-driven, JSON-serializable
interface LevelDefinition {
  id: string;
  name: string;
  mode: 'endless' | 'campaign' | 'daily-challenge' | 'sandbox';
  
  grid: { width: number; height: number };
  budget: number | 'infinite';          // endless = generous starting budget
  
  fixedNodes: FixedNode[];              // Gateway, endpoints pre-placed
  allowedComponents: string[];          // what player can use
  componentUnlocks?: WaveUnlock[];      // endless: unlock at wave N
  
  trafficCurve: TrafficEvent[];         // campaign: fixed curve
  trafficGenerator?: EndlessConfig;     // endless: procedural escalation config

  reputationEnabled: boolean;           // false for pure budget levels (tutorial 1-3)
  
  winCondition?: WinCondition;          // campaign levels
  // endless has no win condition — just survival time
  
  tutorialHints?: TutorialHint[];
  metadata: {
    difficulty: 'tutorial' | 'intermediate' | 'advanced' | 'endless';
    phase: string;                      // "Tutorial Arc", "Scaling", "Security", etc.
    unlockRequirement?: string;         // "complete:level-03" or "survive:120s"
  };
}

// Endless mode escalation config
interface EndlessConfig {
  baseRPS: number;                      // starting req/s
  rampRate: number;                     // req/s increase per wave
  waveDuration: number;                 // seconds per wave
  ddosChance: number;                   // probability of DDoS per wave (increases)
  spikeMultiplier: number;              // peak traffic multiplier
  vmFailureAfterWave: number;           // random VM failure starts at wave N
}
```

**Future expansion**: Adding a campaign level = adding a new JSON file. Adding a new phase (e.g., "Database Phase", "Microservices Phase") = adding JSON files with that phase tag. Level select screen groups by phase. Daily challenges = procedural `EndlessConfig` from a global seed.

---

### 4. Graphics Decision: 2D Isometric (PixiJS) vs 3D Isometric (PlayCanvas)

> [!IMPORTANT]
> **Recommendation: 2D Isometric with PixiJS (WebGL-accelerated)** for the MVP.

Here's the detailed comparison for this specific game:

| Criteria | PixiJS (2D WebGL) | PlayCanvas (3D WebGL) |
|----------|-------------------|----------------------|
| **Bundle size** | ~200 KB | ~1-2 MB |
| **Particle performance** | 10,000+ sprites at 60 FPS | 10,000+ instanced meshes at 60 FPS |
| **Bloom/glow effects** | ✓ via filter system (BlurFilter, ColorMatrixFilter) | ✓ native post-processing |
| **Learning curve** | Moderate — pure code, familiar Canvas API mental model | Moderate — 3D concepts (materials, meshes, cameras) |
| **Dev speed** | **Faster** — no 3D pipeline complexity | Slower — mesh creation, materials, UV mapping |
| **Visual quality** | High — with proper glow filters, looks fantastic for this art style | Higher — true 3D depth, dynamic lighting |
| **Mobile browser** | Excellent — very lightweight | Good — but heavier memory footprint |
| **Future port to 3D** | Possible but significant rewrite | Already 3D |

**Why PixiJS wins for MVP**:
1. The game's visual language (dark grid, neon glowing particles, flat component shapes) is **perfectly suited for 2D WebGL**. The components are described as "primitive geometric shapes" — cubes, slabs, cylinders — which are easily represented as styled 2D sprites with isometric projection math.
2. Bloom/glow effects are achievable with PixiJS filters — the "neon circuit board" aesthetic doesn't need real 3D lighting.
3. **~5× smaller bundle** = faster load = better for viral URL sharing.
4. Development is ~40% faster — no 3D mesh pipeline, no material system, no UV mapping.
5. The ECS simulation layer is **completely decoupled** from rendering. Swapping PixiJS for PlayCanvas later only requires rewriting the `renderer/` folder — zero simulation changes.

> [!NOTE]
> If after MVP validation you want to upgrade to full 3D (PlayCanvas/Three.js), the architecture supports it. The `simulation/` layer never touches rendering. Only `renderer/` needs rewrite — and by then you'll have proven the gameplay works.

---

## Proposed Changes

### Phase 0 — Project Scaffolding (Day 1-2)

#### [NEW] Project structure
```
bad-gateway/
├── src/
│   ├── simulation/              # Pure logic — ZERO rendering imports
│   │   ├── World.ts             # ECS: entity registry, component stores
│   │   ├── components/
│   │   │   ├── NodeComponent.ts
│   │   │   ├── LinkComponent.ts
│   │   │   ├── ParticleComponent.ts
│   │   │   ├── EconomyComponent.ts
│   │   │   └── ReputationComponent.ts
│   │   ├── systems/
│   │   │   ├── TrafficSystem.ts
│   │   │   ├── RoutingSystem.ts
│   │   │   ├── EconomySystem.ts
│   │   │   ├── ReputationSystem.ts
│   │   │   ├── OverloadSystem.ts
│   │   │   └── WinSystem.ts
│   │   └── Snapshot.ts          # Ring buffer for rewind
│   │
│   ├── renderer/                # PixiJS rendering (swappable layer)
│   │   ├── GameRenderer.ts      # Boot PixiJS, camera (pan/zoom)
│   │   ├── GridRenderer.ts      # Isometric tile grid
│   │   ├── NodeRenderer.ts      # Component sprites + states
│   │   ├── LinkRenderer.ts      # Cable lines
│   │   ├── ParticleRenderer.ts  # Packet particles + trails
│   │   └── EffectRenderer.ts    # Glow, shake, smoke, 502 flash
│   │
│   ├── interaction/             # Player input handling
│   │   ├── BuildSystem.ts       # Place/remove components
│   │   ├── CableSystem.ts       # Draw/delete cables
│   │   └── InputManager.ts      # Mouse, keyboard, drag-and-drop
│   │
│   ├── ui/                      # HTML/CSS overlay (not PixiJS)
│   │   ├── HUD.ts               # Budget bar, RPS, timer
│   │   ├── ComponentPicker.ts   # Left sidebar
│   │   ├── NodeInspector.ts     # Radial menu on click
│   │   ├── Overlay502.ts        # 502 failure screen
│   │   ├── OverlaySuccess.ts    # (future: campaign success)
│   │   └── TutorialEngine.ts    # Step-by-step guided hints
│   │
│   ├── levels/                  # Data-driven level configs
│   │   ├── endless.json         # Endless mode config
│   │   └── types.ts             # LevelDefinition interfaces
│   │
│   ├── tutorial/                # Tutorial hint definitions
│   │   └── hints.ts             # Trigger conditions + messages
│   │
│   ├── game.ts                  # State machine + tick loop
│   └── main.ts                  # Entry point
│
├── public/
│   └── assets/
│       ├── fonts/               # JetBrains Mono
│       └── sprites/             # Component sprites (generated)
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── Makefile
└── .nvmrc
```

#### [NEW] [package.json](file:///home/nqhuy/nqhuy/bad-gateway/package.json)
- Dependencies: `pixi.js` (v8), `@pixi/filter-*` (bloom/glow)
- DevDependencies: `typescript`, `vite`, `vitest` (unit tests)
- Scripts: `make dev`, `make build`, `make test`

#### [NEW] [Makefile](file:///home/nqhuy/nqhuy/bad-gateway/Makefile)
```makefile
setup:    npm install
dev:      npx vite --open
build:    npx vite build
test:     npx vitest run
preview:  npx vite preview
```

**Deliverable**: `make dev` opens browser, blank dark page loads at 60 FPS.

---

### Phase 1 — Isometric Grid & Camera (Day 3-5)

#### [NEW] [src/renderer/GameRenderer.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/renderer/GameRenderer.ts)
- Initialize PixiJS `Application` on full-screen canvas
- Isometric coordinate system: `screenX = (gridX - gridY) × tileWidth/2`, `screenY = (gridX + gridY) × tileHeight/2`
- Camera container (pan via click-drag, zoom via mouse wheel 0.5×–2.0×)
- Dark background `#0A0A14`

#### [NEW] [src/renderer/GridRenderer.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/renderer/GridRenderer.ts)
- N×N diamond-shaped tile grid using PixiJS Graphics
- Tile colors: `#0F0F1E` face, `#1A1A30` border
- Hover states: green (valid), red (invalid/occupied)
- Fixed node tiles glow (subtle bloom filter on Gateway/Endpoint sprites)
- Grid boundary indicator

**Deliverable**: A dark isometric diamond grid, smooth pan/zoom, tile hover highlighting.

---

### Phase 2 — ECS Simulation Core (Day 6-12)

> [!NOTE]
> This phase has **zero rendering**. All systems are pure TypeScript logic, testable with `vitest` without any browser.

#### [NEW] [src/simulation/World.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/simulation/World.ts)
- Entity registry: `createEntity() → entityId`, `destroyEntity(id)`
- Component stores: `Map<EntityId, ComponentData>` per type
- Ordered system pipeline: `tick(dt)` runs all systems sequentially
- Event bus: `emit(event)` / `on(event, handler)` for FailureEvent, SuccessEvent, etc.

#### [NEW] [src/simulation/components/](file:///home/nqhuy/nqhuy/bad-gateway/src/simulation/components/)
- `NodeComponent` — type, tier, position, ports, capacity, latency, burnRate, currentLoad, health, isActive, isFixed
- `LinkComponent` — from/to node+port IDs, bandwidth, currentFlow
- `ParticleComponent` — type (normal/malicious/db-query/static-asset), position, progress along path, targetNodeId, spawnTime, totalLatency
- `EconomyComponent` — budget, totalSpent, burnRateTotal, incomeTotal (singleton entity)
- `ReputationComponent` — score (0–1000), tier, pendingGain, pendingLoss, incomePerSecond (singleton entity)
  ```typescript
  interface ReputationComponent {
    score: number;           // 0–1000, clamped
    tier: 'unknown' | 'noticed' | 'trusted' | 'renowned' | 'legendary';
    tierMultiplier: number;  // 1.0 / 1.0 / 1.2 / 1.5 / 2.0
    incomePerSecond: number; // score × 0.002 × tierMultiplier
    peakScore: number;       // highest score reached this run (for histogram)
    enabled: boolean;        // false for levels 1-3
  }
  ```

#### [NEW] [src/simulation/systems/TrafficSystem.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/simulation/systems/TrafficSystem.ts)
- **Endless mode**: Read `EndlessConfig`, compute current wave, calculate RPS
- Escalation: `currentRPS = baseRPS + (waveNumber × rampRate)` with spike events
- Spawn particles at Gateway at computed rate
- Mix in malicious packets at increasing probability per wave

#### [NEW] [src/simulation/systems/RoutingSystem.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/simulation/systems/RoutingSystem.ts)
- Move particles through node graph each tick
- Per-node type behavior:
  - **VM**: queue → process (latency delay) → forward to output
  - **Load Balancer**: immediate forward via Round Robin or Least Connections
  - **Firewall**: drop malicious (emit `DropEvent`), pass clean (+5ms latency)
  - **Cache**: serve static-asset hits immediately (emit `DeliveryEvent`), forward misses
  - **Endpoint**: consume packet, increment delivered count, emit `DeliveryEvent`
- No valid path → dropped packet, emit `DropEvent`
- `DeliveryEvent` carries the current max VM load at time of delivery (used by ReputationSystem)

#### [NEW] [src/simulation/systems/EconomySystem.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/simulation/systems/EconomySystem.ts)
- `totalBurn = Σ(node.burnRate)` for all active nodes
- `budget -= totalBurn × dt` each tick
- Apply reputation income (if `reputation.enabled`): `budget += reputation.incomePerSecond × dt`
- Track `totalSpent` and `totalIncome` for end-screen stats
- Emit `BudgetFailureEvent` when budget ≤ 0

#### [NEW] [src/simulation/systems/ReputationSystem.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/simulation/systems/ReputationSystem.ts)
- Runs only when `reputation.enabled === true`
- Each tick, drain all pending events from event bus:
  - `DeliveryEvent`: `maxVmLoad < 0.6` → `+1 rep`; `maxVmLoad 0.6–0.84` → `+0.3 rep`
  - `DropEvent`: `-2 rep`
  - `FailureEvent`: `-200 rep`
- Per-tick passive decay from overloaded VMs: for each VM with `load > 0.85`, `-5 rep × dt`
- After applying delta: `score = clamp(score + delta, 0, 1000)`
- Recompute tier and multiplier from score thresholds:
  ```typescript
  const TIERS = [
    { min: 800, tier: 'legendary',  mult: 2.0 },
    { min: 600, tier: 'renowned',   mult: 1.5 },
    { min: 400, tier: 'trusted',    mult: 1.2 },
    { min: 200, tier: 'noticed',    mult: 1.0 },
    { min: 0,   tier: 'unknown',    mult: 1.0 },
  ];
  ```
  Wait — tier thresholds from GAMEPLAY.md: 0–199 Unknown, 200–499 Noticed, 500–799 Trusted, 800–999 Renowned, 1000 Legendary.
  ```typescript
  const TIERS = [
    { min: 1000, tier: 'legendary', mult: 2.0 },
    { min: 800,  tier: 'renowned',  mult: 1.5 },
    { min: 500,  tier: 'trusted',   mult: 1.2 },
    { min: 200,  tier: 'noticed',   mult: 1.0 },
    { min: 0,    tier: 'unknown',   mult: 1.0 },
  ];
  ```
- Update `incomePerSecond = score × 0.002 × tierMultiplier`
- Update `peakScore = max(peakScore, score)`
- Emit `TierUpEvent` when tier improves (triggers HUD glow animation)

#### [NEW] [src/simulation/systems/OverloadSystem.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/simulation/systems/OverloadSystem.ts)
- Per VM each tick: `load = (queued + processing) / concurrentConns`
- Health degrades when load > 1.0: `health -= 20 × (load - 1.0) × dt`
- Health recovers when load ≤ 0.9: `health = min(100, health + 5 × dt)`
- Emit `FailureEvent(nodeId)` when health ≤ 0

#### [NEW] [src/simulation/Snapshot.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/simulation/Snapshot.ts)
- Ring buffer (10 entries), snapshot every 1 simulation-second
- Deep clone all component stores: node health/load, particle positions, budget, **reputation score + tier**
- `restore(snapshotIndex)` — overwrite world state from snapshot (reputation fully restored)
- Note: `peakScore` is NOT restored on rewind — it records the highest point reached in the run regardless

**Deliverable**: Simulation runs headlessly. Unit tests verify: traffic spawns at correct rate, routing follows graph, budget drains + income applies correctly, reputation gains/loses on events, VM overloads at expected threshold.

---

### Phase 3 — Build System & Interaction (Day 13-17)

#### [NEW] [src/interaction/BuildSystem.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/interaction/BuildSystem.ts)
- `placeNode(type, gridPosition)` → create entity with NodeComponent
- `removeNode(entityId)` → destroy entity + all connected cables
- Grid occupancy map (prevent overlap)
- Fixed node protection (Gateway, Endpoints immovable)
- Undo stack (Ctrl+Z support)

#### [NEW] [src/interaction/CableSystem.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/interaction/CableSystem.ts)
- Connection drawing mode: click output port → visual line follows cursor → click valid input port → create LinkComponent
- Validation: one cable per port, no self-connections, check connection rules matrix
- Visual feedback: valid ports glow green, invalid grey out
- Right-click or Escape cancels

#### [NEW] [src/interaction/InputManager.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/interaction/InputManager.ts)
- Mouse events: click, drag, hover (delegated to build/cable/camera)
- Keyboard: Space (run/pause), Delete (remove selected), Ctrl+Z (undo), 1/2/3 (speed)
- Drag-and-drop from sidebar HTML → PixiJS canvas coordinate conversion

#### [NEW] [src/ui/ComponentPicker.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/ui/ComponentPicker.ts)
- Left sidebar (HTML/CSS, not PixiJS)
- Component cards with drag behavior
- **Endless mode unlock**: cards appear/activate as waves progress
- Available count tracking per component type

#### [NEW] [src/ui/NodeInspector.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/ui/NodeInspector.ts)
- Click component → floating panel with stats (load %, health, cost)
- Configure button for LB (algorithm) and Firewall (mode)
- Remove button

**Deliverable**: Player can place VMs, draw cables, configure LB algorithms, delete nodes. Full build interaction loop works.

---

### Phase 4 — Rendering & Visual Feedback (Day 18-23)

#### [NEW] [src/renderer/NodeRenderer.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/renderer/NodeRenderer.ts)
- Isometric sprite for each component type (drawn with PixiJS Graphics — no external art assets needed):
  - **VM**: isometric cube (size scales with tier), circuit trace animation
  - **Load Balancer**: wide flat isometric box with Y-arrow
  - **Firewall**: tall thin isometric slab with gate cutout
  - **Gateway**: octagonal flat platform with inward arrow (cyan)
  - **Endpoint**: rounded cube with checkmark (green)
- **State coloring**: idle (dark blue-grey) → active (cyan trace) → stressed (amber pulse) → overloaded (red glow + shake) → failed (grey + smoke)
- Load bar floating above each VM (PixiJS Graphics, color-coded)

#### [NEW] [src/renderer/LinkRenderer.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/renderer/LinkRenderer.ts)
- L-shaped cable paths between connected ports
- Animated dash-scroll (texture offset animation) matching packet color
- Width scales with traffic volume
- Orange pulse for bottleneck (>90% bandwidth)

#### [NEW] [src/renderer/ParticleRenderer.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/renderer/ParticleRenderer.ts)
- Colored circles with additive blend mode (natural glow without filter cost)
- Colors: `#00E5FF` (normal), `#FF3D3D` (malicious), `#9C6FFF` (db-query)
- Fading trail (3 segments behind each particle)
- <50 particles: individual sprites. 50+: particle container (batched rendering)
- Lifecycle: fade-in → travel along cable path → delivery flash / drop dissolve / firewall spark

#### [NEW] [src/renderer/EffectRenderer.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/renderer/EffectRenderer.ts)
- VM overload: amber halo ring (expanding/contracting loop)
- VM failure: grey-out + smoke particles rising
- Node place/remove: scale animation (0→1.1→1.0 pop)
- Budget critical: red pulse on budget bar
- Global bloom filter on the particle layer (PixiJS BlurFilter with light blend)

**Deliverable**: Full visual feedback — particles flow visually through cables, VMs glow and shake on overload, neon aesthetic achieved.

---

### Phase 5 — HUD, 502 Screen & Game Loop (Day 24-29)

#### [NEW] [src/ui/HUD.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/ui/HUD.ts)
- **Top bar**:
  - Level name, wave counter
  - Budget bar (animated color: green→yellow→red) + `$xxx.xx` value
  - Income rate: `+$x.xx/s` in green, shown when `reputation.incomePerSecond > 0` (hidden when reputation disabled)
  - Reputation bar: 0→1000 fill, color = tier color, tier badge label (Unknown/Noticed/Trusted/Renowned/Legendary)
  - RPS counter, delivered/dropped counts, timer
- **Bottom bar**: RUN/PAUSE buttons, speed toggles (0.5×/1×/2×/3×), rewind button (enabled after first failure)
- Budget and income numbers tween when changing (0.2s ease-out)
- **Tier-up effect**: on `TierUpEvent`, reputation bar briefly pulses white and expands, then settles (0.4s animation)
- All HTML/CSS overlay (glassmorphism: `rgba(10,10,20,0.85)` + `backdrop-filter: blur(8px)`)
- Reputation bar hidden entirely when `reputation.enabled === false` (tutorial levels 1–3)

#### [NEW] [src/ui/Overlay502.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/ui/Overlay502.ts)
- Canvas dims to 15% brightness
- Scanline overlay (CSS repeating gradient)
- Red vignette edge effect
- "502" in 96px + "BAD GATEWAY" in 48px (JetBrains Mono)
- Failure reason message (which VM failed, why)
- Buttons: [↩ Rewind 5s] [⟳ Restart]
- Auto-rewind countdown (4s)

#### [NEW] [src/ui/EndlessScoreScreen.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/ui/EndlessScoreScreen.ts)
- Shows after final 502 (when no more rewinds or player chooses restart)
- Stats displayed:
  - Survival time, waves survived
  - Packets delivered / dropped
  - Budget efficiency (`remainingBudget / initialBudget × 100%`)
  - Total income earned from reputation (`economy.totalIncome`)
  - Peak reputation reached + tier badge (`reputation.peakScore`)
  - Final score = `survivalSeconds × budgetEfficiency × (1 + peakReputation / 1000)`
- Personal best tracked in localStorage (all 5 stats; highlight which improved)
- [↗ Share My Run] button (lz-string URL encode)
- [↺ Try Again] [⌂ Main Menu] buttons

#### [NEW] [src/game.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/game.ts)
- State machine:
  ```
  MAIN_MENU → BUILD_PHASE ↔ RUNNING ↔ PAUSED
                                ↓
                          FAILURE_502 → REWIND → BUILD_PHASE
                                     → SCORE_SCREEN → MAIN_MENU
  ```
- `requestAnimationFrame` tick loop:
  1. `simulation.tick(dt × speedMultiplier)` (only in RUNNING state)
  2. `renderer.sync(simulation.state)` (always — shows frozen state when paused)
  3. `hud.update(simulation.economy, simulation.reputation)` (always)
- Speed multiplier affects simulation only — renderer always runs at native FPS

#### [NEW] [src/tutorial/TutorialEngine.ts](file:///home/nqhuy/nqhuy/bad-gateway/src/tutorial/TutorialEngine.ts)
- Data-driven hint system: each hint = `{ trigger, message, highlightSelector, position }`
- Triggers: `onStart`, `onFirstNodePlaced`, `onFirstCable`, `onFirstRun`, `onFirstDelivery`, `onReputationNoticed`, `onFirstOverload`, `onDDoSWave`
- Visual: floating tooltip with arrow pointing at relevant UI element
- Skippable, dismissable, saved to localStorage

**Deliverable**: Complete playable Endless Mode with full UI, 502 failure, rewind, score screen.

---

### Phase 6 — Endless Mode Tuning & Polish (Day 30-35)

#### [NEW] [src/levels/endless.json](file:///home/nqhuy/nqhuy/bad-gateway/src/levels/endless.json)
Endless mode configuration:
```jsonc
{
  "id": "endless-standard",
  "name": "Endless Mode",
  "mode": "endless",
  "grid": { "width": 8, "height": 8 },
  "budget": 10000,
  "reputationEnabled": true,
  "fixedNodes": [
    { "id": "gw-01", "type": "gateway",          "position": { "x": 0, "y": 4 } },
    { "id": "ep-01", "type": "endpoint-backend",  "position": { "x": 7, "y": 4 } }
  ],
  "componentUnlocks": [
    { "wave": 1,  "components": ["vm-nano", "vm-small"] },
    { "wave": 3,  "components": ["vm-medium"] },
    { "wave": 5,  "components": ["load-balancer"] },
    { "wave": 8,  "components": ["firewall"] },
    { "wave": 12, "components": ["vm-large", "cache-server"] }
  ],
  "trafficGenerator": {
    "baseRPS": 30,
    "rampRate": 15,
    "waveDuration": 20,
    "ddosChanceBase": 0.0,
    "ddosChancePerWave": 0.05,
    "spikeMultiplier": 2.5,
    "vmFailureAfterWave": 10
  },
  "reputationConfig": {
    "gainPerDelivery": 1.0,
    "gainReductionOnStress": 0.3,
    "lossPerDrop": 2.0,
    "lossPerSecondOverloaded": 5.0,
    "lossOnFailure": 200,
    "incomeRatePerPoint": 0.002,
    "tierThresholds": { "noticed": 200, "trusted": 500, "renowned": 800, "legendary": 1000 },
    "tierMultipliers": { "unknown": 1.0, "noticed": 1.0, "trusted": 1.2, "renowned": 1.5, "legendary": 2.0 }
  }
}
```

#### Wave progression design:
| Wave | RPS | Events | Expected Rep (good play) | New Unlocks |
|------|-----|--------|--------------------------|-------------|
| 1 | 30 | Flat traffic | 0→200 (Noticed) | VM Nano, VM Small |
| 2 | 45 | First mild spike | 200→350 | — |
| 3 | 60 | — | 350→500 (Trusted) | VM Medium |
| 4 | 75 | Stronger spike (2.5×) | 500→550 | — |
| 5 | 90 | — | 550→650 | Load Balancer |
| 6 | 105 | First DDoS (5% mix) | 650→700 | — |
| 7 | 120 | DDoS + spike combo | 700→750 | — |
| 8 | 135 | — | 750→800 (Renowned) | Firewall |
| 9 | 150 | Heavy mixed traffic | 800→850 | — |
| 10 | 165 | Random VM failure! | 850→750 (hit) | — |
| 11 | 180 | Intense DDoS | 750→800 (recover) | — |
| 12+ | 195+ | Chaos — all events | fluctuates 700–900 | VM Large, Cache |

**Reputation balance rationale**: A skilled player running 3 VM Nanos at 50% load (30 req/s × 3 = 90 req/s capacity) earns +30 rep/s at wave 1. Budget burn = $1.50/s. At Noticed (rep 300): income = $0.60/s → net burn $0.90/s. At Trusted (rep 600): income = $0.72/s (×1.2) → net burn $0.78/s. At Renowned (rep 850): income = $1.28/s (×1.5) → net burn $0.22/s. This means a player who sustains Renowned rep can survive 5–8× longer than the $10,000 budget alone would allow.

#### Polish items
- Main menu screen with idle particle animation
- Keyboard shortcut reference in Help overlay
- localStorage: personal best score, tutorial completion flag
- Performance audit: 60 FPS with 300+ particles on mid-range laptop
- Responsive: minimum 1024×600, sidebar collapses on narrow screens
- `<meta>` tags: title, description, OG image for sharing

#### Virality (ship with MVP)
- `[↗ Share My Run]` button on score screen encodes full map state as lz-string URL via `btoa(lzString.compressToBase64(JSON.stringify(mapState)))`
- On load, URL params decoded back to initial architecture — player sees the exact same layout
- Architecture screenshot export (native canvas `toDataURL()` → download PNG)

#### DDA — Dynamic Difficulty Adjustment (ship with MVP)
- Track consecutive failure count at same simulation timestamp
- After 5 consecutive failures: reduce `rampRate` by 15% in next attempt (silent, no announcement)
- After completing wave with >70% budget remaining on first try: increase `rampRate` by 10% for next wave
- Chaos Monkey (random VM failure) activates at wave 10 by default; activates at wave 8 for players breezing through

---

## Development Summary

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| 0 — Scaffolding | 2 days | Vite + TS + PixiJS boots, `make dev` works |
| 1 — Grid & Camera | 3 days | Pannable/zoomable isometric grid |
| 2 — ECS & Simulation | 7 days | Headless simulation, unit-tested |
| 3 — Build & Interaction | 5 days | Component placement + cable drawing |
| 4 — Rendering & Effects | 6 days | Visual particles, neon glow aesthetic |
| 5 — HUD & Game Loop | 6 days | Full UI, 502 screen, rewind, score |
| 6 — Endless Tuning & Polish | 6 days | Balanced endless mode, tutorial, ship |
| **Total** | **~35 days** | **Playable MVP: Endless Mode + Tutorial** |

---

## Verification Plan

### Automated Tests (vitest)
- `World.test.ts` — entity CRUD, component stores, event bus
- `TrafficSystem.test.ts` — spawn rate matches config, wave escalation
- `RoutingSystem.test.ts` — packets follow graph, dropped when no path, DeliveryEvent carries correct maxVmLoad
- `EconomySystem.test.ts` — budget drains at correct burn rate, income applied from reputation
- `ReputationSystem.test.ts`:
  - delivery at low load → score increases
  - delivery at stressed load → score increases at 0.3× rate
  - drop event → score decreases by 2
  - overloaded VM → score bleeds at 5/s
  - FailureEvent → score drops 200
  - score clamped to [0, 1000]
  - tier computed correctly at each threshold
  - incomePerSecond = score × 0.002 × tierMultiplier
  - `enabled: false` → no score changes, no income
  - peakScore updates correctly and is NOT reset by rewind
- `OverloadSystem.test.ts` — health degrades/recovers correctly, failure threshold
- `Snapshot.test.ts` — serialize/restore round-trip including reputation score + tier; peakScore preserved across restore

### Browser Testing
- Full flow: Menu → Build → Run → survive 5+ waves → 502 → Rewind → Fix → continue → final 502 → Score Screen
- Reputation bar appears and fills as packets are delivered
- Income rate label shows `+$x.xx/s` once rep > 0
- Tier-up animation fires when crossing 200/500/800/1000 thresholds
- Score screen shows peak reputation, total income earned, and final score
- Drag-and-drop placement from sidebar to canvas
- Cable drawing between ports
- Speed controls (0.5×, 1×, 2×, 3×)
- Tutorial overlay shows on first play, doesn't re-show after completion
- 60 FPS with 200+ active particles (Chrome DevTools Performance tab)

### Browser Compatibility
- Chrome 120+, Firefox 120+, Safari 17+ (desktop only for MVP)
