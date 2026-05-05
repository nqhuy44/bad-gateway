# Internet Gateway

> The entry point for all traffic. Fixed by the level — cannot be moved or removed.

**Category**: Fixed Node
**MVP**: ✅ Core

---

## Properties

| Property | Value |
|----------|-------|
| Type | `internet-gateway` |
| Position | Fixed (level-defined) |
| Output Ports | 1 |
| Burn Rate | $0.00 (public infrastructure) |
| Invulnerable | Yes — cannot fail or be overloaded |

---

## Behavior

- **Packet generation**: Spawns packets according to the level's `trafficCurve` — RPS, mix ratios, spike events.
- **Packet types**: `normal`, `malicious`, `static-asset`, `db-query`. Mix ratios are defined per wave.
- **Cannot be connected to Backend directly**: All traffic must pass through at least one processing node.

---

## Packet Mix

| Type | Color | Default destination |
|------|-------|---------------------|
| `normal` | Blue | Backend Endpoint |
| `malicious` | Red | Should be dropped by Firewall |
| `static-asset` | Grey | Backend Endpoint (cacheable) |
| `db-query` | Purple | Database Endpoint |

DDoS mix starts at 0% and ramps each wave. A Firewall upstream removes malicious packets before they consume VM capacity.

---

## Visual Design

- **Shape**: Tall antenna or signal tower
- **Color**: `#607D8B` blue-grey with white pulsing center ring
- **Animation**: Concentric wave rings pulse outward proportional to current RPS
- **Label**: "INTERNET" beneath the node

---

## Inspector Panel

```
Current RPS:   120 req/s
Wave:          6
Traffic Mix:
  Normal:      90%
  Malicious:   5%
  DB Query:    5%
Peak RPS:      450 (Wave 10)
Status:        [ OPERATIONAL ]
```
