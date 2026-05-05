# Message Queue

> Asynchronous packet buffer. Absorbs traffic spikes by decoupling producers from consumers.

**Category**: Buffering
**MVP**: ❌ Post-MVP

---

## Properties

| Property | Value |
|----------|-------|
| Type | `message-queue` |
| Input Ports | 1 |
| Output Ports | 1 |
| Buffer Size | 5,000 packets |
| Max Ingest Rate | 2,000 req/s |
| Max Drain Rate | 500 req/s |
| Burn Rate | $0.60/s |

---

## Behavior

- **Buffering**: Absorbs bursts up to the buffer size. Packets are held and forwarded downstream at the drain rate — smoothing spiky traffic into a steady flow.
- **Backpressure**: When buffer is 90% full, the queue sends a backpressure signal to upstream LBs (if connected), slowing intake.
- **Overflow**: If the buffer fills entirely, new packets are dropped. The node turns orange.
- **Persistence**: Packets in the buffer are never lost on their own — only on overflow.
- **Drain rate limit**: The downstream VM only sees up to 500 req/s from this queue, regardless of upstream spike size.

---

## Strategic Use

Place between a spike-prone traffic path and a VM cluster. During a 3× spike event, the queue absorbs the excess and drains it gradually after the spike subsides — preventing VM overload and the 502 that would follow.

```
Gateway → MQ → VM Medium → Backend
```

Tradeoff: packets queue up, increasing latency (potentially seconds during heavy spikes). Budget burn continues while queued. Not suitable for latency-sensitive paths.

---

## Visual Design

- **Shape**: Industrial conveyor belt block
- **Color**: `#FF6F00` deep amber / industrial grey
- **Animation**: Packet "crates" slide along the belt; belt speed reflects current drain rate
- **Buffer fill**: Side-mounted level indicator (like a fuel gauge)

---

## Inspector Panel

```
Buffer:        3,420 / 5,000  [██████░░░░]  68%
Ingest Rate:   1,800 req/s
Drain Rate:    500 req/s
Overflow:      0
Backpressure:  [ Active ]
Burn Rate:     $0.60/s
```
