# CDN (Content Delivery Network)

> Edge-caching layer. Serves static content closer to the "user" to reduce core infrastructure load.

**Category**: Edge / Scaling
**MVP**: ❌ Late Game

---

## Technical Specifications

| Metric | Value |
|--------|-------|
| Type | `cdn` |
| Offload Ratio | 40% - 60% (Global) |
| Latency | < 5 ms |
| Setup Cost | $2,000 |
| Burn Rate | $1.50/s (Flat fee) |

---

## Behavior Logic

- **Static Cache**: Automatically intercepts all packets of type `static-asset` and `image`.
- **Global Distribution**: Does not occupy a grid tile. Once purchased, it appears as a "Global Buff" on the UI, reducing the total RPS reaching the Internet Gateway by its `Offload Ratio`.
- **Purging**: (Action) Player can pay $100 to clear the CDN cache, forced by certain "Corrupt Asset" wave events.

---

## Visual Design

- **Appearance**: Floating satellites surrounding the isometric game board.
- **Color**: Bright Cyan with white trails.
- **Animation**: Beams of light firing from the satellites to the edges of the map.