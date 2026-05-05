# PubSub (Publish-Subscribe)

> Asynchronous event broadcaster. 1-to-N packet distribution.

**Category**: Messaging / Fan-out
**MVP**: ❌ Advanced

---

## Technical Specifications

| Metric | Value |
|--------|-------|
| Type | `pubsub` |
| Fan-out Ratio | 1 Input -> Up to 8 Outputs |
| Processing Delay | 2 ms per active subscriber |
| Max Bandwidth | 3,000 req/s |
| Burn Rate | $1.80/s |

---

## Behavior Logic

- **Topic Routing**: Packets are duplicated and sent to all output ports that have an active "Subscription" (connection).
- **Fire-and-forget**: The PubSub node does not wait for downstream acknowledgement. If a subscriber is down, the packet is lost for that specific branch.
- **Usage**: Perfect for logging, analytics, and triggering multiple microservices from a single request.

---

## Visual Design

- **Shape**: A central crystalline core with multiple "legs" or output nodes.
- **Color**: Electric Pink (`#E91E63`).
- **Animation**: The core shatters and reforms every time a packet is fanned out.