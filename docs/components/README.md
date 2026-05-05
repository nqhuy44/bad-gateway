# Bad Gateway — Component Registry

> All infrastructure nodes available in the game. MVP components are playable from day one. Post-MVP components unlock in later campaign levels or appear in Endless Mode wave unlocks.

---

## MVP Components (Levels 1–12)

| Component | Type | Burn Rate | Capacity | Unlock |
|-----------|------|-----------|----------|--------|
| [Virtual Machine](virtual-machine.md) | Processing | $0.50–$6.00/s | 50–1,000 req/s | Wave 1 |
| [Load Balancer](load-balancer.md) | Distribution | $0.30/s | Unlimited | Wave 5 |
| [Firewall](firewall.md) | Security | $0.20/s | 5,000 req/s | Wave 8 |
| [Cache Server](cache-server.md) | Caching | $0.40/s | 1,000 req/s | Wave 12 |
| [Connection Cable](connection-cable.md) | Infrastructure | $0.00 | 2,000 req/s | Always |

### Fixed Nodes (Level-placed, not purchasable)

| Component | Type | Notes |
|-----------|------|-------|
| [Internet Gateway](internet-gateway.md) | Traffic Source | Generates all packets |
| [Backend Endpoint](endpoint-backend.md) | Destination | Accepts normal + static-asset |
| [Database Endpoint](endpoint-database.md) | Destination | Accepts db-query only |

---

## Post-MVP Components (Level 4+ Campaign / Endless Mid-Game)

| Component | Category | Burn Rate | Campaign Level |
|-----------|----------|-----------|----------------|
| [WAF](waf.md) | Security | $1.20/s | Level 8 |
| [Auto-Scaler](auto-scaler.md) | Management | $0.15/s | Level 9 |
| [Message Queue](message-queue.md) | Buffering | $0.60/s | Post-MVP |
| [API Gateway](api-gateway.md) | Routing | $0.80/s | Post-MVP |
| [Rate Limiter](rate-limiter.md) | Throttling | $0.25/s | Post-MVP |
| [Circuit Breaker](circuit-breaker.md) | Resilience | $0.10/s | Post-MVP |
| [CDN](cdn.md) | Edge Caching | $1.20/s | Post-MVP |
| [Connection Pool](connection-pool.md) | Optimization | $0.20/s | Post-MVP |
| [DB Read Replica](db-read-replica.md) | Scaling | $1.00/s | Post-MVP |
| [Redis](redis.md) | In-Memory Cache | $0.80/s | Post-MVP |
| [PubSub](pubsub.md) | Fan-out | $0.40/s | Post-MVP |
| [Serverless Function](serverless-function.md) | Processing | $0.02/s idle | Post-MVP |

---

## Connection Rules Matrix

| From ↓ \ To → | VM | LB | FW | Cache | Backend EP | DB EP |
|---------------|----|----|----|----|-----------|-------|
| **Gateway** | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **VM** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Load Balancer** | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ |
| **Firewall** | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ |
| **Cache** | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |

Gateway → Backend Endpoint direct connection is **forbidden** — all traffic must pass through at least one processing node.

---

## Burn Rate Quick Reference

| Component | $/s |
|-----------|-----|
| VM Nano | $0.50 |
| VM Small | $1.20 |
| VM Medium | $2.80 |
| VM Large | $6.00 |
| Load Balancer | $0.30 |
| Firewall | $0.20 |
| Cache Server | $0.40 |
| Connection Cable | $0.00 |

Total system cost = Σ(burn rates) ticking every second while in RUN state.
