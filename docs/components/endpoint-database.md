# Database Endpoint

> Persistent storage destination for data queries. High-latency, specialized endpoint.

**Category**: Fixed Node
**MVP**: ✅ Core (introduced in Level 7 — Query Storm)

---

## Properties

| Property | Value |
|----------|-------|
| Type | `endpoint-database` |
| Position | Fixed (level-defined) |
| Accepts | `db-query` |
| Rejects | `normal`, `static-asset` (dropped silently) |
| Processing Time | 50–150 ms (variable) |
| Burn Rate | $0.00 |
| Capacity | Unlimited |

---

## Behavior

- **Packet delivery**: A `db-query` packet reaching this node is counted as delivered. Contributes to delivery win conditions in levels featuring database traffic.
- **Variable latency**: Every ~10th packet is a "Heavy Query" that takes 3× longer to process (150 ms), causing upstream backpressure if VMs cannot absorb the queue buildup.
- **Reputation impact**: Same rules as Backend Endpoint — +1.0 rep for healthy delivery, +0.3 for stressed delivery.
- **No income**: Like all endpoints, the Database Endpoint does not generate money. Economy is burn-rate-only.
- **Wrong packet type**: `normal` and `static-asset` packets arriving here are silently dropped.

---

## Placement Context

DB traffic requires its own routing path. Players must either:
1. Route db-query packets to the DB Endpoint and normal packets to the Backend Endpoint.
2. Use an API Gateway (post-MVP) to split traffic by type automatically.

---

## Visual Design

- **Shape**: Rotating mechanical cylinder with stacked disk platters
- **Color**: `#6A1B9A` deep purple
- **Animation**: Disks spin at speed relative to current query throughput; slow idle spin at rest
- **Heavy Query**: Brief white flash on the disk stack

---

## Inspector Panel

```
Delivered:     8,420  (db-query)
Rejected:      5      (normal/static misdirected)
Avg Latency:   72 ms
Heavy Queries: 842    (every ~10th)
Status:        [ OPERATIONAL ]
```
