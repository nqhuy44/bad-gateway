# Rate Limiter

> Traffic throttling unit. Protects downstream services from abuse and unexpected cost spikes.

**Category**: Security / Governance
**MVP**: ❌ Post-MVP

---

## Properties

| Property | Value |
|----------|-------|
| Type | `rate-limiter` |
| Input Ports | 1 |
| Output Ports | 1 |
| Algorithm | Token Bucket |
| Burn Rate | $0.25/s |

---

## Behavior

- **Token Bucket**: Starts with a full bucket (500 tokens). Each packet consumes 1 token. Tokens regenerate at 100/s.
- **Throttling**: When bucket is empty, incoming packets are dropped with a simulated 429 response.
- **Burst protection**: The bucket depth (500) allows short bursts above 100 req/s to pass through naturally.
- **Dropped packets**: Rate-limited drops do not generate reputation penalties — the system is functioning as designed.

---

## Strategic Use

Use a Rate Limiter upstream of expensive or latency-sensitive paths (e.g., before a Database Endpoint) to prevent a spike event from exhausting downstream capacity. The result is a smooth 100 req/s ceiling regardless of upstream traffic spikes.

```
Gateway → LB → Rate Limiter → DB Endpoint
```

The Rate Limiter absorbs the spike variance; the DB Endpoint sees steady load.

---

## Visual Design

- **Shape**: Semi-transparent sphere with sand-like particles inside
- **Color**: `#FFC107` amber
- **Animation**: Particles fall from top to bottom half as tokens are consumed; when empty, sphere flashes white briefly
- **Full bucket**: Bright amber glow; **empty**: faint grey with white flash

---

## Inspector Panel

```
Tokens:        312 / 500  [██████░░░░]
Refill Rate:   100 tokens/s
Pass Rate:     98 req/s
Dropped:       1,240 (throttled)
Burn Rate:     $0.25/s
```
