# Virtual Machine (VM)

> Core compute unit. Processes packets and forwards them downstream. The backbone of every architecture.

**Category**: Processing
**MVP**: ✅ Core

---

## Capacity Tiers

| Tier | Throughput | Latency | Burn Rate | Unlock |
|------|------------|---------|-----------|--------|
| **Nano** | 50 req/s | 20 ms | $0.50/s | Wave 1 |
| **Small** | 150 req/s | 15 ms | $1.20/s | Wave 1 |
| **Medium** | 400 req/s | 10 ms | $2.80/s | Wave 3 |
| **Large** | 1,000 req/s | 5 ms | $6.00/s | Wave 12 |

Tier is selected when placing the component. Cannot be changed mid-run — remove and replace.

---

## Properties

| Property | Value |
|----------|-------|
| Type | `virtual-machine` |
| Input Ports | 1 |
| Output Ports | 1 |
| Accepts | All packet types |
| Placeable | Yes |
| Removable | Yes (build phase only) |

---

## Load & Health

VMs have a continuous load percentage based on `currentRPS / throughputCapacity`.

| Load Range | State | Visual | Reputation Impact |
|------------|-------|--------|-------------------|
| 0–59% | Healthy | Cyan glow | +1.0 rep per delivery |
| 60–84% | Stressed | Amber pulse | +0.3 rep per delivery |
| 85%+ | Overloaded | Red bloom + shake | −5 rep/s; health decays |

**Overload behavior**: When load exceeds 85%, health drops by 2% per second. At health = 0%, the VM enters `FAILED` state and emits a **502**. There is no automatic recovery — the player must rewind.

**Queue**: Each VM has an internal buffer of 2× its throughput capacity. When the buffer is full, incoming packets are dropped immediately.

---

## Visual Design

- **Shape**: Square tile with subtle corner chamfers, raised center panel
- **Color**: `#2196F3` blue at idle; `#FF9800` amber when stressed; `#F44336` red when overloaded
- **Load bar**: Horizontal bar beneath the node, fills left to right
- **Glow**: Intensifies with load; bloom effect kicks in at 85%+
- **Failed state**: Desaturated grey with dim red overlay and static flicker

---

## Inspector Panel

```
Tier:            [ Nano | Small* | Medium | Large ]
Load:            72 / 150 req/s  [████████░░]  48%
Health:          100%
Latency:         15 ms
Delivered:       12,450
Dropped:         3
Burn Rate:       $1.20/s
```

---

## Economy Note

Burn rate ticks every simulation-second while the game is in RUN state. Thinking (build phase) is free. Choosing the smallest tier that handles peak traffic is the core skill of levels 1–3.

| Architecture | Traffic | Burn/s | Load % | Status |
|---|---|---|---|---|
| VM Large | 60 req/s | $6.00 | 6% | Wasteful — budget 502 in ~41s on $250 budget |
| VM Medium | 60 req/s | $2.80 | 15% | Survives, underutilized |
| LB + 2× VM Nano | 60 req/s | $1.30 | 60% | Optimal |
