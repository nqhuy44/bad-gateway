# Circuit Breaker

> Fault tolerance unit. Stops cascading failures by cutting off traffic to unhealthy nodes before they cause a 502.

**Category**: Resilience
**MVP**: ❌ Post-MVP

---

## Properties

| Property | Value |
|----------|-------|
| Type | `circuit-breaker` |
| Input Ports | 1 |
| Output Ports | 1 |
| Error Threshold | 5 errors in 10 s |
| Reset Timeout | 15 s |
| Recovery Threshold | 3 consecutive successes |
| Burn Rate | $0.10/s |

---

## State Machine

| State | Behavior | Visual |
|-------|----------|--------|
| **Closed** | Normal traffic flow. Monitors error rate. | Green glow |
| **Open** | Blocks 100% of traffic. Cooldown active. | Solid red |
| **Half-Open** | Allows 5% trickle to test recovery. | Pulsing amber |

**Transition logic**:
- Closed → Open: 5 errors within any 10s window
- Open → Half-Open: after 15s cooldown
- Half-Open → Closed: 3 consecutive successful deliveries
- Half-Open → Open: any error during probe

---

## Strategic Use

Place a Circuit Breaker between a Load Balancer and a downstream VM cluster. If the cluster degrades (Chaos Monkey wave, Wave 10+), the breaker opens and prevents the LB from routing packets to a dying node — buying time for the player to rewind and rebuild.

Without a Circuit Breaker: failed VM accumulates queued packets, latency spikes, reputation drops.
With a Circuit Breaker: failed VM is isolated, remaining healthy VMs absorb traffic, system survives.

---

## Visual Design

- **Shape**: Heavy industrial lever switch mounted on the cable path
- **Color**: State-driven — green (Closed), red (Open), amber pulse (Half-Open)
- **Animation**: Loud mechanical "CLUNK" effect + brief flash on state transition

---

## Inspector Panel

```
State:         [ Closed* | Open | Half-Open ]
Error Rate:    0.8 / 10s window
Last Trip:     t=142s (5 errors in 8s)
Cooldown:      0s remaining
Burn Rate:     $0.10/s
```
