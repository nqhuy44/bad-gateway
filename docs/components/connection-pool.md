# Connection Pool

> Optimizes database and microservice connections by reusing existing tunnels.

**Category**: Optimization
**MVP**: ❌ Advanced

---

## Technical Specifications

| Metric | Value |
|--------|-------|
| Type | `connection-pool` |
| Max Pool Size | 100 Tunnels |
| Latency Saving | -15 ms per request |
| Handshake Overhead | 200 ms (Only once per tunnel) |
| Burn Rate | $1.10/s |

---

## Behavior Logic

- **Reuse**: Normally, every packet incurs a "Handshake" latency (simulated). This node keeps "Warm" connections open.
- **Blocking**: If all 100 tunnels are in use, new packets must wait in a queue, potentially causing upstream timeouts.
- **Placement**: Best placed immediately before high-latency endpoints like Databases or external APIs.

---

## Visual Design

- **Shape**: A hexagonal prism with pipes connecting to its sides.
- **Color**: Dark Blue / Navy.
- **Animation**: Liquid-like energy flowing through the pipes. Brightness indicates pool saturation %.