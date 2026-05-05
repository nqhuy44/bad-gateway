# Level Design — Bad Gateway

> Levels are **cognitive scaffolding**. Each level teaches one cloud infrastructure concept through direct cause-and-effect experience. Players never read a definition — they discover it by watching their system fail.

---

## 1. Design Philosophy

### Scaffolding → Zach-like

Level progression follows two distinct phases:

**Phase 1 — Scaffolding (Levels 1–5)**
- Linear, constrained. Small grid, few allowed components, single traffic source.
- Each level teaches exactly one new concept (compute, routing, security, caching, scaling).
- A player who has never heard of a "Load Balancer" understands one after Level 3 without reading any text.

**Phase 2 — Open Zach-like (Levels 6–12)**
- No single correct solution. Large grids, all component types available.
- Two players will solve the same level with completely different architectures.
- The histogram scoring system drives replay: surviving is not enough — the player wants to be in the top 10% of budget efficiency.

This two-phase structure is directly inspired by Zachtronics (*Shenzhen I/O*, *Opus Magnum*): a tight scaffolding period followed by an open solution space where optimization is the real game.

### The 502 as Teacher

Every level is designed so the player's first run **will fail**. The failure is the lesson:
- VM overloaded → "I need more compute, or a Load Balancer."
- Budget depleted → "My VMs were too expensive for this traffic volume."
- Malicious packets crashed the VM → "I need a Firewall."

The 502 screen always shows the exact failure reason with numbers. The rewind restores to 5 seconds before failure. The failed component pulses amber. The player has everything they need to fix it.

---

## 2. Three-Act Campaign Structure

### Act I — The Fundamentals (Levels 1–3)
**Goal**: Teach basic connectivity, VM processing, and the economy model.

| Level | Concept Taught | New Components | Traffic | Budget |
|-------|---------------|----------------|---------|--------|
| 1 | VM placement, cable connection, basic routing | VM Nano | 30 req/s flat, 30s | $500 |
| 2 | VM tier choice — cost vs. capacity tradeoff | VM Small, VM Medium | 80 req/s flat, 45s | $800 |
| 3 | Budget optimization — efficient over powerful | VM Nano, VM Small | Spike to 120 req/s | $600 |

### Act II — The Distributed Storm (Levels 4–9)
**Goal**: Teach horizontal scaling, routing algorithms, security, and caching.

| Level | Concept Taught | New Components |
|-------|---------------|----------------|
| 4 | Load Balancing — Round Robin | Load Balancer |
| 5 | DDoS defense | Firewall |
| 6 | Least Connections vs. Round Robin | LB algorithm config |
| 7 | Cache hit rate optimization | Cache Server |
| 8 | Database traffic routing | VM + DB endpoint |
| 9 | Mixed traffic (normal + DDoS + DB) | WAF |

### Act III — The Resilient Cloud (Levels 10–12)
**Goal**: Open-ended scenarios with no prescribed solution.

- Large grids (10×10 or larger).
- Multiple traffic sources, multiple endpoints.
- Chaos events: random VM failure mid-run, traffic spike from unexpected direction.
- Auto-scaler available for dynamic provisioning.
- The histogram is the only judge — any architecture that survives is valid; the optimization loop begins.

---

## 3. Endless Mode

Endless Mode is the MVP's primary mode. Traffic ramps indefinitely. Survival time × budget efficiency = score.

New component types **unlock as waves progress**:

| Wave | Base RPS | Event | Unlocks |
|------|----------|-------|---------|
| 1 | 30 | Flat traffic | VM Nano, VM Small |
| 2 | 45 | Mild spike | — |
| 3 | 60 | — | VM Medium |
| 4 | 75 | Strong spike (2.5×) | — |
| 5 | 90 | — | Load Balancer |
| 6 | 105 | First DDoS (5% mix) | — |
| 7 | 120 | DDoS + spike combo | — |
| 8 | 135 | — | Firewall |
| 9 | 150 | Heavy mixed traffic | — |
| 10 | 165 | Random VM failure! | — |
| 11 | 180 | Intense DDoS | — |
| 12+ | 195+ | Chaos — all events | VM Large, Cache |

Score is stored in localStorage as personal best. Shareable via URL.

---

## 4. Dynamic Difficulty Adjustment (DDA)

DDA runs invisibly — players should never notice it.

**When a player is struggling**:
- Failure at the same bottleneck 5 times in a row → traffic ramp slows by ~15% in the next attempt.
- Budget consistently near zero at failure → starting budget increases by 10% (campaign only).
- Repeated tutorial-level failures → a subtle contextual hint appears near the problematic component.

**When a player is breezing through**:
- Level completed with >70% budget remaining and 0 retries → next level's traffic curve is slightly steeper.
- Endless Mode: **Chaos Monkey** events (random cable disconnect, VM failure) activate earlier than the default wave schedule.

The goal: every player should feel like the game is just slightly beyond their current architecture — the sweet spot of challenge.

---

## 5. Daily Challenges (Post-MVP)

Daily Challenges are a key retention mechanic planned for the first major update post-launch.

**How it works**:
- Every 24 hours, a global seed generates a unique scenario for all players simultaneously.
- All players face the same constraints: e.g., "Budget cut 40%, no Load Balancer allowed, DDoS wave at t=45s."
- Scores posted to a daily leaderboard (budget efficiency ranking).
- Top 1% receive a badge; top 10% receive a cosmetic unlock for that day only.
- The 24-hour window + global leaderboard creates FOMO-driven daily engagement.

**Why this matters for retention**:
Puzzle games historically suffer high churn after campaign completion. Daily Challenges convert a finite game into an indefinite daily habit — similar to *Wordle* or *Mini Motorways* daily mode.

---

## 6. Level JSON Schema

All levels are data-driven. This enables rapid iteration, modding, and the viral sharing system.

```json
{
  "id": "lvl-01-first-request",
  "name": "First Request",
  "mode": "campaign",
  "difficulty": "tutorial",
  "grid": { "w": 4, "h": 4 },
  "budget": 500,
  "fixedNodes": [
    { "id": "gw-01",  "type": "gateway",          "position": { "x": 0, "y": 1 } },
    { "id": "ep-01",  "type": "endpoint-backend",  "position": { "x": 3, "y": 1 } }
  ],
  "allowedComponents": ["vm-nano"],
  "trafficCurve": [
    { "time": 0,  "rps": 30, "mix": { "normal": 1.0 } },
    { "time": 30, "rps": 0  }
  ],
  "winConditions": [
    { "type": "deliver", "count": 500,  "label": "Deliver 500 packets" },
    { "type": "budget",  "min": 0,      "label": "Stay solvent" }
  ],
  "histogramTargets": {
    "budgetConsumed": { "p50": 240, "p90": 180 },
    "avgLatency":     { "p50": 22,  "p90": 15  },
    "hwUtilization":  { "p50": 0.72, "p90": 0.88 }
  }
}
```

---

## 7. Map Elements

- **Fixed Nodes**: Gateway and Endpoints are pre-placed by the level designer. Immovable, indestructible.
- **Blocked Tiles**: Some tiles are "Dead Zones" — hardware failure or cost-prohibitive space. Forces creative routing.
- **Budget Grants**: Occasional tiles with a budget pickup (small green orb). Collecting requires routing traffic through or near it. Adds spatial routing decisions.
- **Chaos Events**: Scripted mid-level events (random VM failure, cable disconnect, traffic spike). Used in advanced levels and Chaos Monkey in Endless Mode.

---

## 8. Histogram Scoring System

After completing a campaign level, the player sees four histograms:

| Axis | What it measures | Optimal direction |
|------|-----------------|-------------------|
| Budget Consumed | `initialBudget - remainingBudget` | Lower |
| Average Latency | Mean packet travel time (ms) | Lower |
| Hardware Utilization | Mean VM load % during simulation | Higher (60–80% sweet spot) |
| Peak Reputation | Highest reputation score reached | Higher |

Each histogram shows:
- The distribution of all previous runs (seeded from design targets until real data exists).
- The player's result as a highlighted bar with percentage label: *"Better than 63% of runs."*
- An optimization hook: *"Top 10% spent $180 and peaked at 850 rep — can you beat both?"*

This is the engine of Zach-like replayability. Surviving is easy; being in the peak is the real challenge.
