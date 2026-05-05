# Connection Cable

> Links between nodes. Transfers packets along a routed path on the grid.

**Category**: Infrastructure
**MVP**: ✅ Core (always available)

---

## Properties

| Property | Value |
|----------|-------|
| Type | `connection-cable` |
| Max Bandwidth | 2,000 req/s |
| Latency | 0.5 ms per tile traversed |
| Burn Rate | $0.00 (free) |

---

## Behavior

- **Routing**: Cables follow a Manhattan (L-shaped) path on the grid. The path is automatically calculated — no manual routing.
- **Saturation**: If current traffic exceeds 2,000 req/s, the cable becomes a bottleneck and drops excess packets. The cable turns orange when saturated.
- **Removal**: Cables are removed if either connected node is removed during build phase.
- **Direction**: Cables are unidirectional (source → destination). Indicated by packet flow animation direction.

---

## Placement Rules

- One cable per port pair. A node's output port can only connect to one downstream node.
- Cables cannot be placed between two input ports or two output ports.
- Cables cannot cross through occupied grid tiles.

---

## Visual Design

- **Appearance**: Thin glowing fiber-optic line between nodes
- **Packet animation**: Small dots ("marching ants") flow along the cable at speed proportional to current traffic
- **Color**: Matches the dominant packet type flowing through it:
  - Normal packets: blue-white
  - Malicious: red tint
  - Static asset: grey-white
  - DB query: purple tint
- **Saturated**: Orange glow with packet loss flicker

---

## Notes

Shorter cable paths reduce latency. Prefer diagonal grid placement to minimize tile-hops. Total added latency from cables is typically small (< 5 ms) compared to VM processing time.
