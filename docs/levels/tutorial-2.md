# Level 2 — Overloaded

> The traffic just spiked. One server isn't enough. Your VM is turning red and your packets are dropping. You need to split the load.

**Level ID**: `lvl-02-overloaded`
**Mode**: `campaign`
**Difficulty**: Tutorial
**Reputation**: Disabled

---

## Learning Objective

Experience a VM overload and 502 failure firsthand. Discover that adding a **Load Balancer** + second VM distributes traffic and keeps the system alive. Understand that multiple smaller VMs can outperform one larger VM at lower total cost.

---

## Grid Layout (6 × 4)

```
     0    1    2    3    4    5
  ┌────┬────┬────┬────┬────┬────┐
0 │    │    │    │    │    │    │
  ├────┼────┼────┼────┼────┼────┤
1 │    │    │    │    │    │    │
  ├────┼────┼────┼────┼────┼────┤
2 │ GW │    │    │    │    │ BE │   ← fixed nodes
  ├────┼────┼────┼────┼────┼────┤
3 │    │    │    │    │    │    │
  └────┴────┴────┴────┴────┴────┘

GW = Internet Gateway (fixed, 0,2)
BE = Backend Endpoint (fixed, 5,2)
```

There is enough space to place a Load Balancer plus two VMs side-by-side (rows 1 and 3).

---

## Traffic Curve

```
RPS
 80        ┌──────────────────────
           │
 30 ───────┘
  0 ──────────────────────────── time (s)
  0   20s                        60s
```

| Time | RPS | Mix | Notes |
|------|-----|-----|-------|
| 0s | 30 | 100% normal | Manageable on a single VM Nano |
| 20s | 80 | 100% normal | **Spike** — exceeds VM Nano (50 req/s) |
| 60s | 0 | — | Level ends |

Total spawned: 30×20 + 80×40 = **3,800 packets**

---

## Budget

| Item | Detail |
|------|--------|
| Starting budget | $400 |
| Reputation | Disabled |
| Optimal burn (LB + 2× VM Nano) | $1.30/s × 60s = **$78** |
| Remaining (optimal) | ~$322 |
| Suboptimal burn (VM Small) | $1.20/s × 60s = **$72** |

Both solutions fit within $400. The level is not about budget survival — it is about bottleneck recognition and resolution.

---

## Available Components

| Component | Burn Rate | Capacity | Limit |
|-----------|-----------|----------|-------|
| VM Nano | $0.50/s | 50 req/s | 3 |
| VM Small | $1.20/s | 150 req/s | 2 |
| Load Balancer | $0.30/s | unlimited | 1 |
| Connection Cable | $0/s | — | unlimited |

---

## Win Conditions

| Condition | Target |
|-----------|--------|
| Packets delivered | ≥ 1,500 (40% of 3,800) |
| Budget remaining | > $0 |

The delivery threshold is loose (40%) so a player who fixes the overload mid-run after seeing the 502 can still win on retry.

---

## Intended Failure (First Run)

Most players connect: `Gateway → VM Nano → Backend` and press RUN.

At t=20s, traffic hits 80 req/s. The VM Nano is rated at 50 req/s. Load reaches 160% → health decays → 502 at ~t=22s.

**502 message**: `"vm-nano-1" overloaded — 80 req/s exceeded 50 req/s capacity`

Player hits Rewind → sees VM pulsing amber → understands the bottleneck.

---

## Intended Solutions

### Solution A — Load Balancer + 2× VM Nano (recommended)
```
Gateway → Load Balancer (RR) → VM Nano #1
                             → VM Nano #2
Both VMs → Backend
```
At 80 req/s: each VM receives ~40 req/s = 80% load. Stressed but alive.
Cost: $1.30/s × 60s = $78

### Solution B — Single VM Small
```
Gateway → VM Small → Backend
```
At 80 req/s: VM Small at 53% load — comfortable.
Cost: $1.20/s × 60s = $72

Both solutions are valid. The tutorial hint system nudges toward Solution A to introduce the Load Balancer — but does not block Solution B.

---

## Tutorial Hints

| Trigger | Message | Highlight |
|---------|---------|-----------|
| Level loads | "Traffic is low at first — but it will spike at 20 seconds" | Timer / RPS bar |
| t=15s | "Prepare for the spike — consider your options" | — |
| First 502 fires | "Your VM was overloaded. It needed help." | Failed VM |
| After rewind | "Try adding a Load Balancer before your VM to split the traffic" | Sidebar LB card |
| LB placed | "Connect the LB to two VMs — traffic will be split 50/50 (Round Robin)" | LB output ports |
| Two VMs → Backend connected | "Press RUN and watch the load distribute evenly" | Both load bars |

---

## Histogram Targets

| Axis | Median (p50) | Top 10% (p10) |
|------|-------------|---------------|
| Budget Consumed | $80 | $72 |
| Avg Latency | 18ms | 15ms |
| HW Utilization | 65% | 72% |

Top 10% uses Solution B (VM Small, higher utilization) or Solution A with perfectly timed placement. The histogram shows there is no single "right answer."

---

## Level JSON

```json
{
  "id": "lvl-02-overloaded",
  "name": "Overloaded",
  "mode": "campaign",
  "difficulty": "tutorial",
  "grid": { "w": 6, "h": 4 },
  "budget": 400,
  "reputationEnabled": false,
  "fixedNodes": [
    { "id": "gw-01", "type": "gateway",         "position": { "x": 0, "y": 2 } },
    { "id": "ep-01", "type": "endpoint-backend", "position": { "x": 5, "y": 2 } }
  ],
  "allowedComponents": ["vm-nano", "vm-small", "load-balancer"],
  "componentLimits": { "vm-nano": 3, "vm-small": 2, "load-balancer": 1 },
  "trafficCurve": [
    { "time": 0,  "rps": 30, "mix": { "normal": 1.0 } },
    { "time": 20, "rps": 80, "mix": { "normal": 1.0 } },
    { "time": 60, "rps": 0 }
  ],
  "winConditions": [
    { "type": "deliver", "count": 1500 },
    { "type": "budget",  "min": 0 }
  ],
  "histogramTargets": {
    "budgetConsumed": { "p50": 80,   "p10": 72   },
    "avgLatency":     { "p50": 18,   "p10": 15   },
    "hwUtilization":  { "p50": 0.65, "p10": 0.72 }
  }
}
```
