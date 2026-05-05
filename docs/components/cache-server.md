# Cache Server

> LRU edge cache. Serves repeated requests directly from cache, reducing downstream VM load and latency.

**Category**: Caching
**MVP**: ✅ Core (unlocked Wave 12)

---

## Properties

| Property | Value |
|----------|-------|
| Type | `cache-server` |
| Input Ports | 1 |
| Output Ports | 1 |
| Max Throughput | 1,000 req/s |
| Burn Rate | $0.40/s |

---

## Cache Behavior

| Event | Action | Latency |
|-------|--------|---------|
| **Hit** | Packet served immediately from cache; does not travel downstream | 2 ms |
| **Miss** | Packet forwarded downstream; response stored on return via LRU eviction | Normal + 1 ms overhead |

- **TTL**: Entries expire after 30 simulation-seconds.
- **Eviction policy**: LRU (Least Recently Used) when cache is full.
- **Cache key**: Based on packet request signature (type + path metadata).
- **Only caches**: `normal` and `static-asset` packet types. `db-query` and `malicious` packets always pass through.

---

## Strategic Value

At 70%+ hit rate, a Cache Server can halve the effective load on downstream VMs — allowing a VM Nano setup to survive traffic that would otherwise require a VM Small or Medium.

```
Gateway → Cache → VM Nano → Backend
```

Cached hits stop at the Cache node. Misses continue to the VM. If 70% of 100 req/s are hits, the VM only sees 30 req/s (60% load on a Nano).

---

## Visual Design

- **Shape**: Stack of three flat cylinders
- **Color**: `#009688` teal
- **Hit animation**: Soft halo ring expands outward from center
- **Miss animation**: Base ring pulses white briefly
- **Load bar**: Fill level shows current cache utilization %

---

## Inspector Panel

```
Cache Entries: 142 / 500
Hit Rate:      74%
Throughput:    320 / 1,000 req/s
TTL Remaining: avg 18s
Burn Rate:     $0.40/s
```
