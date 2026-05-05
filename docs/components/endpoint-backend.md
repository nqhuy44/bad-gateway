# Backend Endpoint

> The final destination for application requests. Delivering packets here is how the system succeeds.

**Category**: Fixed Node
**MVP**: ✅ Core

---

## Properties

| Property | Value |
|----------|-------|
| Type | `endpoint-backend` |
| Position | Fixed (level-defined) |
| Accepts | `normal`, `static-asset` |
| Rejects | `db-query` (dropped — wrong endpoint) |
| Processing Time | 20 ms |
| Burn Rate | $0.00 |
| Capacity | Unlimited |

---

## Behavior

- **Packet delivery**: A packet that reaches this node is counted as **delivered**. This increments the delivery counter and contributes to win conditions.
- **Reputation income**: Delivering a packet from a VM at < 60% load contributes +1.0 reputation. Delivering from a stressed VM (60–84% load) contributes +0.3.
- **Wrong packet type**: A `db-query` packet arriving at this endpoint is silently dropped. No penalty, but it does not count as delivered.
- **No income**: The backend endpoint does not generate money. The economy is purely burn-rate-driven. Reputation is the only income source.

---

## Visual Design

- **Shape**: Server rack cluster, glass-encased
- **Color**: `#00BCD4` cyan
- **Animation**: Data pulses stream upward through the glass frame when packets are delivered
- **Idle**: Slow breathing glow

---

## Inspector Panel

```
Delivered:     45,201
  (normal):    40,180
  (static):     5,021
Rejected:      12   (db-query misdirected)
Latency:       20 ms
Status:        [ OPERATIONAL ]
```

---

## Notes

The Backend Endpoint is the primary win-condition anchor. Level 1–3 win conditions are keyed to `delivered >= N`. Making sure packets reach this node — without dropping them to overload — is the fundamental goal of every level.
