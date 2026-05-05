# Level 1 — First Request

> Your first server is live. Traffic is coming in. Just make sure it gets through.

**Level ID**: `lvl-01-first-request`
**Mode**: `campaign`
**Difficulty**: Tutorial
**Reputation**: Disabled (pure routing + budget intro)

---

## Learning Objective

Understand the BUILD → RUN loop. Place one VM, draw two cables, press RUN, watch packets flow. Nothing breaks. Nothing clever required — just connect the dots.

---

## Grid Layout (4 × 4)

```
     0    1    2    3
  ┌────┬────┬────┬────┐
0 │    │    │    │    │
  ├────┼────┼────┼────┤
1 │ GW │    │    │ BE │   ← fixed nodes
  ├────┼────┼────┼────┤
2 │    │    │    │    │
  ├────┼────┼────┼────┤
3 │    │    │    │    │
  └────┴────┴────┴────┘

GW = Internet Gateway (fixed, 0,1)
BE = Backend Endpoint (fixed, 3,1)
```

Player places VM Nano anywhere in the empty tiles and draws cables.

---

## Traffic Curve

```
RPS
 20 ──────────────────────────
  0 ────────────────────────── time (s)
  0                           30
```

| Time | RPS | Mix |
|------|-----|-----|
| 0s | 20 | 100% normal |
| 30s | 0 | — (level ends) |

Total spawned: 20 × 30 = **600 packets**

---

## Budget

| Item | Detail |
|------|--------|
| Starting budget | $500 |
| Reputation | Disabled — no income |
| Expected burn | VM Nano $0.50/s × 30s = **$15 total** |
| Expected remaining | ~$485 |

Budget cannot run out on this level with correct placement. It is visible to establish the mechanic.

---

## Available Components

| Component | Burn Rate | Capacity | Limit |
|-----------|-----------|----------|-------|
| VM Nano | $0.50/s | 50 req/s | 3 |
| Connection Cable | $0/s | — | unlimited |

No Load Balancer. No Firewall. One VM is all that's needed.

---

## Win Conditions

| Condition | Target |
|-----------|--------|
| Packets delivered | ≥ 400 (67% of 600) |
| Budget remaining | > $0 |

At 20 req/s with one VM Nano (50 req/s capacity), load = 40% — healthy, no drops. 400 condition is generous so the player doesn't fail from a minor misclick.

---

## Intended Solution

```
Gateway (0,1) → VM Nano (2,1) → Backend (3,1)
```

VM Nano runs at 40% load. Budget burns $15. Budget remaining: $485. Delivers all 600 packets (~100% rate).

---

## What Goes Wrong (Common Failures)

| Mistake | What happens |
|---------|-------------|
| No cable from Gateway to VM | All packets drop — no path |
| No cable from VM to Backend | All packets drop — no path |
| Placed VM but forgot to press RUN | Nothing happens (build phase) |
| Placed VM at 0% load and panicked | VM at 40% = healthy (cyan trace), that is normal |

There is no way to trigger a 502 on this level with correct connection. The level is intentionally zero-pressure.

---

## Tutorial Hints

| Trigger | Message | Highlight |
|---------|---------|-----------|
| Level loads | "Drag VM Nano from the sidebar onto any empty tile" | Sidebar VM card |
| VM placed | "Click the output port (▷) on the Gateway to start drawing a cable" | Gateway port |
| Cable from GW drawn | "Click the input port (◁) on your VM to connect" | VM input port |
| GW→VM connected | "Now connect VM output → Backend Endpoint the same way" | VM output port |
| Full chain connected | "Press ▶ RUN to start the simulation" | RUN button |
| Simulation running | "Packets are flowing. Watch the load bar on your VM." | VM load bar |
| Level complete | "502-free delivery. Your system is stable." | — |

---

## Histogram Targets

*(Seeded design values — replaced by real player data post-launch)*

| Axis | Median (p50) | Top 10% (p10) |
|------|-------------|---------------|
| Budget Consumed | $15 | $15 |
| Avg Latency | 22ms | 20ms |
| HW Utilization | 40% | 40% |

Everyone gets the same result on this level — the histogram is trivially flat. That's intentional: it establishes that the histogram exists before making it meaningful.

---

## Level JSON

```json
{
  "id": "lvl-01-first-request",
  "name": "First Request",
  "mode": "campaign",
  "difficulty": "tutorial",
  "grid": { "w": 4, "h": 4 },
  "budget": 500,
  "reputationEnabled": false,
  "fixedNodes": [
    { "id": "gw-01", "type": "gateway",         "position": { "x": 0, "y": 1 } },
    { "id": "ep-01", "type": "endpoint-backend", "position": { "x": 3, "y": 1 } }
  ],
  "allowedComponents": ["vm-nano"],
  "componentLimits": { "vm-nano": 3 },
  "trafficCurve": [
    { "time": 0,  "rps": 20, "mix": { "normal": 1.0 } },
    { "time": 30, "rps": 0 }
  ],
  "winConditions": [
    { "type": "deliver", "count": 400 },
    { "type": "budget",  "min": 0 }
  ],
  "histogramTargets": {
    "budgetConsumed": { "p50": 15,  "p10": 15  },
    "avgLatency":     { "p50": 22,  "p10": 20  },
    "hwUtilization":  { "p50": 0.40, "p10": 0.40 }
  }
}
```
