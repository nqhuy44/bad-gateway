# Firewall

> Stateless packet filter. Drops malicious traffic before it reaches your VMs. Essential once DDoS waves begin.

**Category**: Security
**MVP**: ✅ Core (unlocked Wave 8)

---

## Properties

| Property | Value |
|----------|-------|
| Type | `firewall` |
| Input Ports | 1 |
| Output Ports | 1 |
| Max Throughput | 5,000 req/s |
| Latency Added | 1 ms |
| Burn Rate | $0.20/s |

---

## Behavior

- **Stateless filtering**: Inspects each packet's `type` flag.
  - `malicious` → **DROP** silently. Does not generate a 502 or reputation penalty.
  - All other types → **FORWARD** downstream unchanged.
- **Saturation**: If throughput exceeds 5,000 req/s, the Firewall becomes a bottleneck and starts dropping all traffic types indiscriminately.
- **No processing**: The Firewall does not consume CPU cycles — it is a pure filter.

---

## Strategic Value

Without a Firewall, malicious packets consume VM capacity alongside normal traffic. At 10% DDoS mix and 135 req/s incoming, 13.5 req/s of VM capacity is wasted on traffic that generates no value but still ticks the load meter.

A Firewall at $0.20/s pays for itself quickly when DDoS exceeds ~15% mix.

---

## Placement

```
Gateway → Firewall → LB → VM → Backend
```

Place upstream of your LBs and VMs. The Firewall only benefits nodes that are downstream of it.

---

## Visual Design

- **Shape**: Shield icon, flat vertical plane
- **Color**: `#B71C1C` dark red
- **Animation**: Brief flicker (desaturated flash) each time a packet is dropped
- **Active**: Red haze glow; brightens under heavy DDoS load

---

## Inspector Panel

```
State:         [ Filtering* | Disabled ]
Throughput:    850 / 5,000 req/s
Dropped (Malicious):  12,402
Passed (Clean):       45,001
Latency Added: 1 ms
Burn Rate:     $0.20/s
```
