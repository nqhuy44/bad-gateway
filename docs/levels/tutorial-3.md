# Level 3 — The Budget

> Same traffic as before. Half the budget. Bigger is not better here — lean is.

**Level ID**: `lvl-03-the-budget`
**Mode**: `campaign`
**Difficulty**: Tutorial
**Reputation**: Disabled

---

## Learning Objective

Internalize the pay-as-you-go economy. The most powerful hardware burns budget fastest. The optimal solution is **calibrated efficiency** — the smallest architecture that handles the traffic without overloading.

This is the last level before reputation income is introduced. After this level, players have a solid mental model of burn rate before adding the income side.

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
```

---

## Traffic Curve

```
RPS
 60 ─────────────────────────────────
  0 ─────────────────────────────────  time (s)
  0                                  60
```

| Time | RPS | Mix |
|------|-----|-----|
| 0s | 60 | 100% normal |
| 60s | 0 | — |

Total spawned: 60 × 60 = **3,600 packets**

---

## Budget

| Item | Detail |
|------|--------|
| Starting budget | **$250** |
| Reputation | Disabled |

### Cost comparison for 60 req/s flat traffic over 60s

| Architecture | Capacity | Burn/s | Total Cost | Remaining | Load % | Verdict |
|-------------|----------|--------|-----------|-----------|--------|---------|
| VM Large | 1,000 req/s | $6.00/s | **$360** | −$110 ❌ | 6% | **Budget failure at t=41s** |
| VM Medium | 400 req/s | $2.80/s | **$168** | $82 ✅ | 15% | Survives, wasteful |
| LB + VM Small | 150 req/s | $1.50/s | **$90** | $160 ✅ | 40% | Efficient |
| LB + 2× VM Nano | 100 req/s | $1.30/s | **$78** | $172 ✅ | 60% | **Optimal** |

The lesson: VM Large is more powerful but causes a budget 502 at t=41s. The smallest architecture that handles 60 req/s without overloading wins.

---

## Available Components

| Component | Burn Rate | Capacity | Limit |
|-----------|-----------|----------|-------|
| VM Nano | $0.50/s | 50 req/s | 4 |
| VM Small | $1.20/s | 150 req/s | 2 |
| VM Medium | $2.80/s | 400 req/s | 1 |
| VM Large | $6.00/s | 1,000 req/s | 1 |
| Load Balancer | $0.30/s | unlimited | 1 |
| Connection Cable | $0/s | — | unlimited |

All VM tiers are available. The temptation to use VM Large is intentional — it is a trap.

---

## Win Conditions

| Condition | Target |
|-----------|--------|
| Packets delivered | ≥ 2,500 (69% of 3,600) |
| Budget remaining | > $0 |

A player using VM Large fails the budget condition at t=41s after delivering ~2,460 packets — agonizingly close to the 2,500 target but not enough. The 2,500 threshold is chosen to make VM Large clearly insufficient.

---

## Intended Failure (First Run — Brute Force)

Player places VM Large: "It handles 1,000 req/s, that's way more than 60. Done."

At t=41s: budget reaches $0. **502: Budget exhausted — architecture still running.**

Player hits Rewind → sees budget bar dropping fast → realizes VM Large costs $6.00/s.

---

## Intended Solutions

### Optimal — LB + 2× VM Nano
```
Gateway → Load Balancer → VM Nano #1 (30 req/s, 60% load)
                        → VM Nano #2 (30 req/s, 60% load)
Both VMs → Backend
```
Burn: $1.30/s × 60s = $78. Remaining: **$172**.

### Acceptable — LB + VM Small
```
Gateway → Load Balancer → VM Small (60 req/s, 40% load)
VM Small → Backend
```
Burn: $1.50/s × 60s = $90. Remaining: **$160**.

### Acceptable — VM Medium alone
```
Gateway → VM Medium (60 req/s, 15% load) → Backend
```
Burn: $2.80/s × 60s = $168. Remaining: **$82**. Survives but wasteful — VM is massively underutilized.

---

## Tutorial Hints

| Trigger | Message | Highlight |
|---------|---------|-----------|
| Level loads | "You have $250. Watch how fast different VMs drain it." | Budget bar |
| VM Large placed | "VM Large: $6.00/s. Your $250 budget lasts ~41 seconds. Is that enough?" | Budget countdown tooltip |
| First budget 502 | "Budget exhausted. The most powerful machine was too expensive." | Budget bar |
| After rewind | "Find the smallest architecture that handles 60 req/s without overloading" | — |
| LB + 2 VMs connected | "Two VM Nanos share the load at 60% each. $1.30/s total. Budget lasts all 60 seconds." | Both load bars |

---

## Histogram Targets

| Axis | Median (p50) | Top 10% (p10) | Notes |
|------|-------------|---------------|-------|
| Budget Consumed | $90 | $78 | Top 10% uses the optimal LB+2×Nano solution |
| Avg Latency | 20ms | 18ms | |
| HW Utilization | 55% | 62% | LB+2×Nano runs at 60% load — near-ideal |

The histogram spread is wide on this level because multiple viable solutions exist with very different costs. This makes the optimization hook compelling: *"You used $168. Top 10% used $78. Can you cut it in half?"*

---

## Level JSON

```json
{
  "id": "lvl-03-the-budget",
  "name": "The Budget",
  "mode": "campaign",
  "difficulty": "tutorial",
  "grid": { "w": 6, "h": 4 },
  "budget": 250,
  "reputationEnabled": false,
  "fixedNodes": [
    { "id": "gw-01", "type": "gateway",         "position": { "x": 0, "y": 2 } },
    { "id": "ep-01", "type": "endpoint-backend", "position": { "x": 5, "y": 2 } }
  ],
  "allowedComponents": ["vm-nano", "vm-small", "vm-medium", "vm-large", "load-balancer"],
  "componentLimits": { "vm-nano": 4, "vm-small": 2, "vm-medium": 1, "vm-large": 1, "load-balancer": 1 },
  "trafficCurve": [
    { "time": 0,  "rps": 60, "mix": { "normal": 1.0 } },
    { "time": 60, "rps": 0 }
  ],
  "winConditions": [
    { "type": "deliver", "count": 2500 },
    { "type": "budget",  "min": 0 }
  ],
  "histogramTargets": {
    "budgetConsumed": { "p50": 90,   "p10": 78   },
    "avgLatency":     { "p50": 20,   "p10": 18   },
    "hwUtilization":  { "p50": 0.55, "p10": 0.62 }
  }
}
```
