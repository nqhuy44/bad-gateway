# Bad Gateway — Level System

> All levels are data-driven JSON configurations. Adding a level = adding a JSON file. The level system supports campaign, endless, sandbox, and daily-challenge modes.

---

## Modes

| Mode | Description | Win Condition | Reputation |
|------|-------------|--------------|------------|
| `campaign` | Fixed traffic curve, specific objectives | Deliver N packets under budget | Disabled (lvl 1–3) / Enabled (lvl 4+) |
| `endless` | Procedural escalation, survive as long as possible | None — score = time × efficiency × rep | Always enabled |
| `sandbox` | No traffic, no budget, free build | None | Disabled |
| `daily-challenge` | Global seed, constrained scenario, 24h leaderboard | Level-specific | Configurable |

---

## Campaign Level Index

### Act I — The Fundamentals (Levels 1–3)
*Reputation disabled. Pure budget efficiency. Learn one concept per level.*

| File | Level | Concept | Traffic | Budget |
|------|-------|---------|---------|--------|
| `tutorial-1.md` | Level 1 — First Request | Basic routing: place VM, draw cables, press RUN | 20 req/s flat, 30s | $500 |
| `tutorial-2.md` | Level 2 — Overloaded | Bottleneck & Load Balancer | 30→80 req/s spike | $400 |
| `tutorial-3.md` | Level 3 — The Budget | Efficiency: lean beats powerful | 60 req/s flat, 60s | $250 |

### Act II — The Distributed Storm (Levels 4–9)
*Reputation enabled. Earn income by running stable architecture.*

| File | Level | Concept | Key New Component |
|------|-------|---------|------------------|
| *(planned)* | Level 4 — The Siege | DDoS defense | Firewall |
| *(planned)* | Level 5 — Least Harm | LB algorithm choice | LB config (LC vs RR) |
| *(planned)* | Level 6 — Cold Storage | Cache hit optimization | Cache Server |
| *(planned)* | Level 7 — Query Storm | DB traffic routing | DB Endpoint + violet packets |
| *(planned)* | Level 8 — Mixed Signals | All traffic types simultaneously | WAF |
| *(planned)* | Level 9 — Elastic | Auto-scaling on demand | Auto-Scaler |

### Act III — The Resilient Cloud (Levels 10–12)
*Open Zach-like. No prescribed solution. Histogram is the only judge.*

| File | Level | Description |
|------|-------|-------------|
| *(planned)* | Level 10 — Chaos Theory | Random VM failures mid-run |
| *(planned)* | Level 11 — Two Fronts | Two traffic sources, two endpoints |
| *(planned)* | Level 12 — The Architecture | Full component palette, chaotic traffic |

---

## Endless Mode

| File | Mode | Grid | Budget | Rep |
|------|------|------|--------|-----|
| `endless-mode.md` | Endless | 8×8 | $10,000 | Enabled |

---

## Level Data Structure

```typescript
interface LevelDefinition {
  id: string;
  name: string;
  mode: 'campaign' | 'endless' | 'sandbox' | 'daily-challenge';
  difficulty: 'tutorial' | 'intermediate' | 'advanced' | 'endless';
  grid: { w: number; h: number };
  budget: number;
  reputationEnabled: boolean;

  fixedNodes: Array<{
    id: string;
    type: 'gateway' | 'endpoint-backend' | 'endpoint-database';
    position: { x: number; y: number };
  }>;

  allowedComponents: string[];   // e.g. ["vm-nano", "load-balancer"]
  componentLimits?: Record<string, number>; // max placeable per type

  trafficCurve: Array<{
    time: number;   // seconds from RUN
    rps: number;
    mix: { normal?: number; malicious?: number; dbQuery?: number; staticAsset?: number };
  }>;

  winConditions: Array<
    | { type: 'deliver'; count: number }
    | { type: 'survive'; seconds: number }
    | { type: 'budget'; min: number }
    | { type: 'deliveryRate'; minPct: number }
  >;

  histogramTargets: {
    budgetConsumed: { p50: number; p10: number };  // p10 = top 10% threshold
    avgLatency:     { p50: number; p10: number };
    hwUtilization:  { p50: number; p10: number };
    peakReputation?: { p50: number; p10: number }; // only when reputation enabled
  };
}
```

---

## Connection Rules (quick reference)

| From ↓ \ To → | VM | LB | FW | Cache | Backend EP | DB EP |
|---------------|----|----|----|----|-----------|-------|
| Gateway | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| VM | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Load Balancer | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Firewall | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ |
| Cache | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |

Gateway → Backend Endpoint is forbidden — traffic must pass through at least one processing node.
