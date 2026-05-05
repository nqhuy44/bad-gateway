# API Gateway

> Intelligent router. Inspects packet type and routes to the correct downstream service automatically.

**Category**: Routing
**MVP**: ❌ Post-MVP

---

## Properties

| Property | Value |
|----------|-------|
| Type | `api-gateway` |
| Input Ports | 1 |
| Output Ports | 4 |
| Max Throughput | 2,000 req/s |
| Latency Added | 3 ms |
| Burn Rate | $0.80/s |

---

## Behavior

- **Layer 7 routing**: Reads each packet's `type` metadata and routes to the matching output port.
- **Default rules**:
  - `normal` → Port 1 (application servers)
  - `static-asset` → Port 2 (cache/CDN path)
  - `db-query` → Port 3 (database path)
  - Unmatched / `malicious` → Port 4 (or drop if no connection)
- **No backpressure**: The API Gateway does not buffer — if a downstream node is overloaded, packets queue in the gateway and eventually drop.

---

## Strategic Use

The API Gateway shines in levels with mixed packet types (Level 7 — Query Storm, Level 8 — Mixed Signals). Without it, players must build separate routing chains manually. With it, a single LB upstream handles all types.

```
Gateway → API-GW → Port1 → VM cluster → Backend
                 → Port3 → DB cache → DB Endpoint
```

---

## Visual Design

- **Shape**: Hexagonal prism with vertical data streams flowing through the center
- **Color**: `#9C27B0` neon purple
- **Animation**: Center core spins faster as throughput increases; output port arrows light in sequence
- **Idle**: Slow rotation with faint purple glow

---

## Inspector Panel

```
Throughput:    1,250 / 2,000 req/s
Route Table:
  normal      → Port 1   820 req/s
  static      → Port 2   280 req/s
  db-query    → Port 3   150 req/s
  unmatched   → Port 4   0
Latency Added: 3 ms
Burn Rate:     $0.80/s
```
