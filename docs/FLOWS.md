# Game Flows — Bad Gateway

## 1. Core Game Loop

The 502 failure is not a punishment — it is a **feedback event**. The loop is designed so players fail fast, learn precisely what broke, and retry immediately.

```mermaid
stateDiagram-v2
    [*] --> MainMenu
    MainMenu --> Build: Load Level JSON
    Build --> Running: Press ▶ RUN
    Running --> Paused: Press ⏸ PAUSE/EDIT
    Paused --> Running: Press ▶ RUN
    Running --> Failure502: VM health=0 OR budget=0
    Failure502 --> Build: ↩ Rewind 5s (restore snapshot)
    Failure502 --> Build: ⟳ Restart Level
    Running --> Success: Win conditions met (campaign)
    Success --> Results: Auto after 1.5s
    Results --> Build: Optimize (keep layout)
    Results --> MainMenu: Level Select
```

**Key design rule**: Budget burns only in `Running` state. Pausing is free — players think without penalty.

---

## 2. Packet Processing Flow

How a single request packet moves through the infrastructure.

```mermaid
sequenceDiagram
    participant GW as Gateway
    participant FW as Firewall
    participant LB as Load Balancer
    participant Cache as Cache Server
    participant VM as VM Instance
    participant DB as Database Endpoint
    participant EP as Backend Endpoint

    GW->>FW: Emit Packet (type: normal/malicious/db/static)
    FW->>FW: Inspect packet type
    alt is malicious
        FW-->>FW: Drop — red spark effect
    else is clean
        FW->>LB: Forward
        LB->>LB: Select output (Round Robin / Least Connections)
        alt static-asset packet
            LB->>Cache: Route to Cache
            alt cache hit
                Cache-->>EP: Serve immediately (fast path)
            else cache miss
                Cache->>VM: Forward to VM
                VM->>EP: Process + deliver
            end
        else normal / db-query packet
            LB->>VM: Route to VM
            VM->>VM: Process (latency delay)
            opt db-query type
                VM->>DB: Query (Violet packet)
                DB-->>VM: Response
            end
            VM->>EP: Deliver
            EP-->>EP: delivered++ flash
        end
    end
```

---

## 3. Failure & Rewind Flow

```mermaid
sequenceDiagram
    participant Sim as Simulation
    participant OS as OverloadSystem
    participant Snap as Snapshot Buffer
    participant UI as 502 Overlay
    participant Player

    Sim->>OS: tick() — VM load > 100%, health decaying
    OS->>Sim: emit FailureEvent(nodeId)
    Sim->>Snap: mark failure snapshot index
    Sim->>UI: show 502 screen (failure reason + node name)
    Note over UI: Auto-rewind countdown: 4s
    Player->>UI: click ↩ Rewind 5s
    UI->>Snap: restore snapshot at (failure - 5)
    Snap->>Sim: overwrite all component data + particles + budget
    Sim->>Sim: enter BUILD_PHASE (paused)
    Note over Sim: Failed component pulses amber (hint)
```

---

## 4. Auto-Scaling Flow

Logic for the Auto-Scaler component (activated when placed and connected to a VM group).

```mermaid
flowchart TD
    Start([Tick]) --> CheckLoad{Avg VM Load > 80%?}
    CheckLoad -- Yes --> Cooldown{Scale-up cooldown active?}
    Cooldown -- No --> ScaleUp[Activate next standby VM]
    ScaleUp --> ResetUp[Start 10s scale-up cooldown]
    Cooldown -- Yes --> End([Done])
    CheckLoad -- No --> CheckUnder{Avg VM Load < 30%?}
    CheckUnder -- Yes --> CooldownDown{Scale-down cooldown active?}
    CooldownDown -- No --> ScaleDown[Deactivate last added VM]
    ScaleDown --> ResetDown[Start 30s scale-down cooldown]
    CooldownDown -- Yes --> End
    CheckUnder -- No --> End
    ResetUp --> End
    ResetDown --> End
```

Scale-down cooldown (30s) is much longer than scale-up (10s) — better to keep an extra VM running than to prematurely kill it during a traffic lull.

---

## 5. Budget System Flow

```mermaid
flowchart LR
    Start([Frame tick]) --> Check{Sim state = RUNNING?}
    Check -- No --> Skip([No burn])
    Check -- Yes --> Sum["totalBurn = Σ(node.burnRate) for all active nodes"]
    Sum --> Deduct["budget -= totalBurn × dt"]
    Deduct --> Broke{budget ≤ 0?}
    Broke -- Yes --> BudgetFail[emit BudgetFailureEvent → 502 screen]
    Broke -- No --> OK([Continue])
```

---

## 6. State Machine Summary

```
MAIN_MENU
    ↓ Play
BUILD_PHASE  ←──────────────────────────────────────┐
    ↓ ▶ RUN                                          │
SIMULATION_RUNNING ──── ⏸ PAUSE ──→ SIMULATION_PAUSED │
    │                        ↑ ▶ RUN ──────────────┘ │
    ├── VM health = 0 ──────→ FAILURE_502              │
    ├── Budget = 0   ──────→ FAILURE_502               │
    │                           │ ↩ Rewind ────────────┘
    │                           │ ⟳ Restart ──→ BUILD_PHASE (clean)
    │
    └── Win conditions met ──→ SUCCESS ──→ RESULTS ──→ BUILD_PHASE or MAIN_MENU
```
