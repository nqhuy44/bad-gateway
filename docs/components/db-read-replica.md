# Database Read Replica

> Offloads read-heavy operations from the primary Database Endpoint.

**Category**: Scaling / Database
**MVP**: ❌ Late Game

---

## Technical Specifications

| Metric | Value |
|--------|-------|
| Type | `db-read-replica` |
| Accepts | `GET`, `QUERY` |
| Rejects | `POST`, `PUT`, `DELETE` (405 Method Not Allowed) |
| Sync Lag | 50ms - 200ms (Proportional to distance from DB) |
| Burn Rate | $2.80/s |

---

## Replication Logic

- **Eventually Consistent**: Packets served from a replica might contain "stale" data (simulated by a small score penalty in specific scenarios).
- **Primary Link**: Must be logically connected to a `Database Endpoint`. If the primary DB goes down, all replicas also stop functioning.
- **Throughput**: Adds +800 req/s to the total database capacity.

---

## Visual Design

- **Shape**: A smaller, slimmer version of the main Database tower.
- **Color**: Deep Purple with silver rings.
- **Animation**: A vertical "loading" bar showing the Sync Status with the Primary DB.