# Serverless Function

> Lightweight, event-driven compute unit. Low idle cost, high invocation cost.

**Category**: Processing
**MVP**: ❌ Experimental

---

## Technical Specifications

| Metric | Value |
|--------|-------|
| Type | `serverless-function` |
| Cold Start | 2,500 ms (First packet) |
| Warm Execution | 50 ms |
| Concurrency | 500 packets (Scale-to-zero) |
| Idle Cost | $0.05/s |
| Invocation Cost | $0.01 / packet |

---

## Logic / Lifecycle

1. **Idle State**: Minimal burn rate. No active VM instance.
2. **Cold Start**: When the first packet arrives after 30s of inactivity, it incurs a massive latency penalty.
3. **Scale-to-Zero**: If no traffic is detected for 60s, the function "spins down" and returns to the Idle State.
4. **Benefit**: Highly cost-effective for low-traffic background tasks (e.g., Image Processing).

---

## Visual Design

- **Shape**: A small, floating "spark" or drone.
- **Color**: Yellow / White.
- **Animation**: Disappears when idle. Materializes in a flash of light when invoked.