# Redis (In-Memory Store)

> High-speed transient data storage. Essential for sessions and real-time state.

**Category**: Persistence
**MVP**: ❌ Advanced (Wave 25)

---

## Technical Specifications

| Metric | Base Value |
|--------|------------|
| Type | `redis` |
| Read Latency | 0.5 ms |
| Write Latency | 1.2 ms |
| Max Connections | 10,000 |
| Memory Capacity | 2,000 MB |
| Burn Rate | $3.50/s |

---

## State & Logic

1. **Eviction Policy**: Uses `AllKeys-LRU`. When memory is full, the oldest packets are evicted (dropped).
2. **Snapshotting**: (Upgrade) Periodically saves state to disk. If the component loses power, state is restored with a 5s delay.
3. **Replication**: Can sync with up to 3 Read Replicas to triple read throughput.

---

## Failure States

- **OOM (Out Of Memory)**: Occurs if traffic bursts exceed the eviction rate. The component flashes amber and stops accepting writes.
- **Connection Refused**: Occurs if more than 10,000 cables (logical connections) attempt to talk to one Redis node.

---

## Visual Design

- **Shape**: A pulsing cube with red "data veins" running through it.
- **Color**: Dark Red (`#8B0000`).
- **Animation**: Expansion/Contraction pulse proportional to memory usage %.