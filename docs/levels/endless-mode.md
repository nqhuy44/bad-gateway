# Endless Mode — High-Scale Survival

> Traffic never stops. Waves keep coming. Your architecture must earn its keep or you'll run out of money before you run out of traffic.

**Level ID**: `endless-standard`
**Mode**: `endless`
**Difficulty**: Dynamic
**Reputation**: Enabled — this is what makes the mode sustainable

---

## Overview

Endless Mode is the MVP's primary game mode. There is no win condition. The game always ends in a 502 — the question is how long and how efficiently you lasted.

The reputation mechanic is the engine of Endless Mode:
- A player with a bad architecture dies when their $10,000 budget runs out.
- A skilled player who maintains stable VMs at 60% load earns enough reputation income to partially offset burn rate — surviving significantly longer.
- At Renowned tier ($1.28/s income vs typical $1.50/s burn), a good architect extends their run 5–8× beyond what the budget alone would allow.

---

## Grid Layout (8 × 8)

```
     0    1    2    3    4    5    6    7
  ┌────┬────┬────┬────┬────┬────┬────┬────┐
0 │    │    │    │    │    │    │    │    │
  ├────┼────┼────┼────┼────┼────┼────┼────┤
1 │    │    │    │    │    │    │    │    │
  ├────┼────┼────┼────┼────┼────┼────┼────┤
2 │    │    │    │    │    │    │    │    │
  ├────┼────┼────┼────┼────┼────┼────┼────┤
3 │    │    │    │    │    │    │    │    │
  ├────┼────┼────┼────┼────┼────┼────┼────┤
4 │ GW │    │    │    │    │    │    │ BE │
  ├────┼────┼────┼────┼────┼────┼────┼────┤
5 │    │    │    │    │    │    │    │    │
  ├────┼────┼────┼────┼────┼────┼────┼────┤
6 │    │    │    │    │    │    │    │    │
  ├────┼────┼────┼────┼────┼────┼────┼────┤
7 │    │    │    │    │    │    │    │    │
  └────┴────┴────┴────┴────┴────┴────┴────┘

GW = Internet Gateway (fixed, 0,4)
BE = Backend Endpoint (fixed, 7,4)
```

---

## Component Unlock Schedule

Components unlock progressively as waves advance. The player starts with just VMs — more tools appear as pressure mounts.

| Wave | New Unlocks | Why now |
|------|-------------|---------|
| 1 | VM Nano, VM Small | Baseline compute |
| 3 | VM Medium | Traffic is 60 req/s — a second option |
| 5 | Load Balancer | Single VM is nearing limits |
| 8 | Firewall | DDoS starts appearing |
| 12 | VM Large, Cache Server | Chaos tier begins |

---

## Wave Progression

| Wave | RPS | Traffic Events | Expected Rep (good play) | DDoS Mix |
|------|-----|---------------|--------------------------|----------|
| 1 | 30 | Flat | 0 → 200 (Noticed) | 0% |
| 2 | 45 | Mild spike (1.5×) | 200 → 350 | 0% |
| 3 | 60 | Flat | 350 → 500 (Trusted) | 0% |
| 4 | 75 | Spike (2.5×, 10s) | 500 → 550 | 0% |
| 5 | 90 | Flat | 550 → 650 | 0% |
| 6 | 105 | Spike + DDoS | 650 → 700 | 5% |
| 7 | 120 | DDoS + spike combo | 700 → 750 | 10% |
| 8 | 135 | Flat | 750 → 800 (Renowned) | 10% |
| 9 | 150 | Heavy mixed | 800 → 850 | 15% |
| 10 | 165 | **Random VM failure!** | 850 → 750 (hit) | 15% |
| 11 | 180 | Intense DDoS | 750 → 800 (recover) | 25% |
| 12+ | 195+ | All event types | 700 – 900 (fluctuates) | 30%+ |

Each wave lasts **20 simulation-seconds**. `currentRPS = 30 + (waveNumber - 1) × 15`

---

## Budget & Reputation Economy

| Item | Value |
|------|-------|
| Starting budget | $10,000 |
| Base burn (3× VM Nano + LB) | $1.80/s |
| Income at Trusted (600 rep, 1.2×) | $1.44/s |
| Net drain at Trusted | **$0.36/s** — $10,000 lasts **7.7 hours** theoretically |
| Income at Renowned (850 rep, 1.5×) | $1.28/s |
| Net drain at Renowned | **$0.52/s** — budget outlasts traffic ramp |
| Income at Unknown (0 rep) | $0/s |
| Net drain at Unknown | **$1.80/s** — $10,000 lasts **93 minutes** |

In practice, traffic keeps escalating and architecture costs grow with it. But reputation income meaningfully separates skilled players from casual ones.

---

## Reputation Config

| Parameter | Value | Notes |
|-----------|-------|-------|
| Gain per delivery (VM < 60% load) | +1.0 rep | Healthy delivery |
| Gain per delivery (VM 60–84% load) | +0.3 rep | Stressed but working |
| Loss per drop | −2.0 rep | Harsh — dropping is bad |
| Loss per overloaded VM/s | −5.0 rep/s | Discourages running at the edge |
| Loss on 502 failure | −200 rep | Big hit — 502 is costly |
| Income formula | `score × 0.002 × tierMult` $/s | |
| Tier thresholds | 200 / 500 / 800 / 1000 | Noticed/Trusted/Renowned/Legendary |
| Tier multipliers | 1.0 / 1.0 / 1.2 / 1.5 / 2.0 | Renowned+ gets meaningful bonus |

---

## Scoring Formula

```
finalScore = survivalSeconds × budgetEfficiency × (1 + peakReputation / 1000)
```

| Factor | Formula | Notes |
|--------|---------|-------|
| Survival seconds | Time from RUN until final 502 (no more rewinds) | Primary driver |
| Budget efficiency | `remainingBudget / initialBudget` | 0.0–1.0 |
| Reputation multiplier | `1 + peakReputation / 1000` | 1.0 (no rep) → 2.0 (Legendary) |

**Example**: 4 minutes 30s survival (270s), $3,200 budget remaining (32% efficiency), 742 peak rep:
```
270 × 0.32 × (1 + 0.742) = 270 × 0.32 × 1.742 ≈ 150.6 points
```

Surviving longer always matters more than efficiency. But the reputation multiplier means a highly optimized run at shorter time can beat a sloppy long run.

---

## Personal Best (localStorage)

Tracked fields:
- `survivalTime` (seconds)
- `wavesReached`
- `packetsDelivered`
- `budgetEfficiency` (%)
- `peakReputation`
- `peakTier`
- `finalScore`

Each stat shows whether the current run beat the previous best. All stats saved independently (your all-time best latency may be from a different run than your all-time best score).

---

## Dynamic Difficulty Adjustment

The wave escalation config is silently adjusted based on player behavior:

| Condition | Adjustment |
|-----------|-----------|
| 5 consecutive 502s at the same wave | `rampRate` reduced by 15% in next attempt |
| Wave completed with >70% budget, 0 retries | `rampRate` increased by 10% for next wave |
| Chaos Monkey default activation | Wave 10 |
| Chaos Monkey early activation (easy player) | Wave 8 |
| Chaos Monkey delayed (struggling player) | Wave 12 |

DDA is silent. Players never see the adjustment happen.

---

## Level JSON

```json
{
  "id": "endless-standard",
  "name": "Endless Mode",
  "mode": "endless",
  "difficulty": "endless",
  "grid": { "w": 8, "h": 8 },
  "budget": 10000,
  "reputationEnabled": true,
  "fixedNodes": [
    { "id": "gw-01", "type": "gateway",         "position": { "x": 0, "y": 4 } },
    { "id": "ep-01", "type": "endpoint-backend", "position": { "x": 7, "y": 4 } }
  ],
  "allowedComponents": [],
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
    "spikeChancePerWave": 0.3,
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
  },
  "ddaConfig": {
    "failThresholdForSlowdown": 5,
    "rampRateSlowdownFactor": 0.85,
    "easyPassBudgetThreshold": 0.70,
    "rampRateSpeedupFactor": 1.10,
    "chaosMonkeyDefaultWave": 10,
    "chaosMonkeyEasyWave": 8,
    "chaosMonkeyHardWave": 12
  }
}
```
