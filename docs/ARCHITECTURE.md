# Architecture — Bad Gateway

## Design Principles

1. **Simulation is pure logic** — zero rendering imports in `src/simulation/`. Fully testable with vitest in Node.
2. **Renderer is a read-only view** — reads simulation state, never writes to it.
3. **UI is an HTML overlay** — glassmorphism panels above the WebGL canvas. No 3D UI elements.
4. **Swappable renderer** — MVP uses PixiJS (2D WebGL). The simulation layer never changes if we upgrade to PlayCanvas (3D) later.

---

## Layer Diagram

```mermaid
graph TD
    subgraph Simulation ["Simulation Layer — Pure TypeScript (zero rendering)"]
        World[ECS World]
        TrafficSys[TrafficSystem\nSpawns packets per traffic curve]
        RoutingSys[RoutingSystem\nMoves packets through node graph]
        EconomySys[EconomySystem\nBurns budget: Σ burnRate × dt]
        OverloadSys[OverloadSystem\nVM health, failure detection]
        AutoScaleSys[AutoScaleSystem\nActivates / deactivates VMs]
        WinSys[WinSystem\nChecks success / defeat conditions]
        Snapshot[Snapshot Ring Buffer\n10s of rewind history]
        World --> TrafficSys
        World --> RoutingSys
        World --> EconomySys
        World --> ReputationSys
        World --> OverloadSys
        World --> AutoScaleSys
        World --> WinSys
        World --> Snapshot
    end

    subgraph Renderer ["Renderer Layer — PixiJS WebGL (MVP) / PlayCanvas 3D (future)"]
        GameRenderer[GameRenderer\nCanvas, camera pan/zoom]
        GridRenderer[GridRenderer\nIsometric tile grid]
        NodeRenderer[NodeRenderer\nComponent sprites + state colors]
        LinkRenderer[LinkRenderer\nCable lines + animated dash scroll]
        ParticleRenderer[ParticleRenderer\nPacket circles + trails]
        EffectRenderer[EffectRenderer\nGlow, shake, smoke, 502 flash]
    end

    subgraph UI ["UI Layer — HTML/CSS Overlay"]
        HUD[HUD\nBudget bar, RPS, timer, controls]
        ComponentPicker[ComponentPicker\nLeft sidebar cards]
        NodeInspector[NodeInspector\nContextual panel on click]
        Overlay502[Overlay502\n502 failure screen]
        TutorialEngine[TutorialEngine\nStep-by-step hints]
    end

    Simulation -- "state snapshot each frame" --> Renderer
    Simulation -- "events: Failure, Budget, Success" --> UI
    UI -- "actions: place, remove, connect, run" --> Simulation
```

---

## Core Systems

### 1. TrafficSystem
Reads the level's traffic curve (campaign) or endless escalation config. Spawns `ParticleComponent` entities at the Gateway node at the computed req/s rate each tick. Mixes in malicious packets at the configured probability.

### 2. RoutingSystem
Moves particles through the node graph each tick. Per-node behavior:
- **VM** — queue → process (latency delay) → forward to output port
- **Load Balancer** — immediate forward via Round Robin or Least Connections
- **Firewall** — drop malicious packets (red spark), pass clean packets (+5ms)
- **Cache** — serve matching static-asset packets immediately (cache hit); forward misses onward
- **Endpoint** — consume packet, increment delivered counter

No valid path → particle dropped (increments drop counter).

### 3. EconomySystem
`totalBurn = Σ(node.burnRate)` for all active nodes each tick. `budget -= totalBurn × dt`. Then applies reputation income: `budget += reputation × 0.002 × tierMultiplier × dt`. Emits `BudgetFailureEvent` when budget ≤ 0. Budget burn is **paused** when simulation is not in RUNNING state.

### 3b. ReputationSystem
Reads `DeliveryEvent` and `DropEvent` from the event bus each tick. Updates reputation score:
- `+1` per delivered packet when all VMs < 60% load
- `+0.3` per delivered packet when any VM 60–84% load
- `−2` per dropped packet
- `−5/s` for each VM currently in overloaded state (85%+)
- `−200` on `FailureEvent`

Clamps reputation to `[0, 1000]`. Updates tier based on thresholds (Unknown/Noticed/Trusted/Renowned/Legendary). Emits `TierUpEvent` when tier increases (triggers HUD visual effect).

### 4. OverloadSystem
Per VM per tick: `load = (queued + processing) / capacity`. Health degrades when `load > 1.0` and recovers when `load ≤ 0.9`. Emits `FailureEvent(nodeId)` when health reaches 0.

### 5. AutoScaleSystem
Monitors managed VM group average load. Activates standby VMs when average load > 80% (with 10s cooldown). Deactivates last added VM when average load < 30%. Only runs when an AutoScaler component is placed.

### 6. WinSystem (campaign levels only)
Checks win conditions each tick: delivered packet count, survival duration, delivery rate. Emits `SuccessEvent` when all met. Emits `DefeatEvent` when traffic curve ends without meeting conditions.

### 7. Snapshot Ring Buffer
One snapshot per simulation-second, ring buffer of 10 entries. Stores: all node component data (health, load, isActive), all particle positions, budget value, traffic curve timer. Rewind restores from snapshot index `(failureSnapshot - 5)`.

---

## Simulation Tick Order (per frame)

```
World.tick(dt × speedMultiplier):
  1. TrafficSystem       — spawn particles from Gateway
  2. RoutingSystem       — advance all in-flight particles, emit DeliveryEvent/DropEvent
  3. EconomySystem       — deduct budget burn, apply reputation income
  4. ReputationSystem    — update reputation score from events, emit TierUpEvent
  5. OverloadSystem      — update VM health, emit FailureEvent
  6. AutoScaleSystem     — check thresholds, activate/deactivate
  7. WinSystem           — check level objectives

Renderer.sync(world.state):
  — update sprite positions, state colors, particle positions
  — play queued effect events (glow, shake, smoke, flash)

HUD.update(world.economy):
  — budget bar, RPS counter, timer, delivered/dropped counts
```

Speed multiplier (0.5×/1×/2×/3×) affects only simulation tick rate. Renderer always runs at native FPS — visuals stay smooth at any speed setting.

---

## File Structure

```
src/
├── simulation/              # Pure logic — ZERO rendering imports
│   ├── World.ts
│   ├── components/          # NodeComponent, LinkComponent, ParticleComponent, EconomyComponent
│   ├── systems/             # TrafficSystem, RoutingSystem, EconomySystem, OverloadSystem, AutoScaleSystem, WinSystem
│   └── Snapshot.ts          # Ring buffer
│
├── renderer/                # PlayCanvas 3D rendering
│   ├── SceneRenderer.ts     # Main renderer sync logic
│
├── interaction/             # Player input
│   ├── BuildSystem.ts       # Node placement logic
│   ├── CableSystem.ts       # Connection logic
│
├── ui/                      # HTML/CSS overlay
│   ├── HUD.ts               # Bottom bar & Infrastructure sidebar
│
├── main.ts                  # Application bootstrap & event bus
└── style.css                # Global styles & glassmorphism UI
```
