# Load Balancer

> Distributes incoming traffic across multiple downstream nodes. Essential for horizontal scaling beyond a single VM's capacity.

**Category**: Traffic Distribution
**MVP**: ✅ Core (unlocked Wave 5)

---

## Properties

| Property | Value |
|----------|-------|
| Type | `load-balancer` |
| Input Ports | 1 |
| Output Ports | Up to 4 |
| Max Throughput | Unlimited (does not process, only routes) |
| Burn Rate | $0.30/s |

---

## Routing Algorithms

Selectable in the Inspector panel at build time. Cannot be changed mid-run.

| Algorithm | Behavior | Best For |
|-----------|----------|----------|
| **Round Robin** (default) | Cycles through connected ports equally: 1 → 2 → 3 → 1 | Homogeneous VM tiers |
| **Least Connections** | Routes to the port with the smallest current queue depth | Mixed VM tiers |

Round Robin is sufficient for most scenarios. Least Connections matters when downstream VMs have different capacities.

---

## Behavior

- **Health awareness**: Automatically stops sending to any downstream port connected to a `FAILED` node. Traffic redistributes to remaining healthy ports.
- **Pass-through latency**: Adds 0 ms (routing only — no processing).
- **Saturation**: If all downstream nodes are at capacity, the LB queue fills and drops packets with a 503 (no healthy upstream).

---

## Visual Design

- **Shape**: Flat hexagon with directional arrows radiating from the center face
- **Color**: `#9C27B0` purple
- **Animation**: Port arrows pulse proportional to traffic flowing through each output
- **Idle**: Soft purple glow; brightens as throughput increases

---

## Inspector Panel

```
Algorithm:     [ Round Robin* | Least Connections ]
Throughput:    80 req/s
Downstream:
  Port 1 → VM Nano #1   40 req/s  [Healthy]
  Port 2 → VM Nano #2   40 req/s  [Healthy]
Burn Rate:     $0.30/s
```

---

## Common Patterns

```
Gateway → LB → VM Nano #1 → Backend
              → VM Nano #2 → Backend
```

At 80 req/s with 2 VM Nanos (50 req/s each): each VM receives 40 req/s = 80% load. Stressed, but no 502. Total burn: $0.30 + $0.50 + $0.50 = **$1.30/s**.
