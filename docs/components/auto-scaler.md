# Auto-Scaler

> Dynamic VM provisioning. Monitors load and deploys or removes VMs automatically to match traffic.

**Category**: Management
**MVP**: ❌ Post-MVP (Level 9 — Elastic)

---

## Properties

| Property | Value |
|----------|-------|
| Type | `auto-scaler` |
| Scan Interval | 5 s |
| Scale-Up Threshold | 80% average VM load |
| Scale-Down Threshold | 20% average VM load |
| Max Managed VMs | 8 |
| Burn Rate | $0.15/s |

---

## Behavior

1. **Monitor**: Every 5 simulation-seconds, checks the average load across all connected VMs.
2. **Scale up**: If average load > 80% for 2 consecutive scans, deploys a new VM of the cheapest tier that fits available grid tiles.
3. **Scale down**: If average load < 20% for 30s, removes the most under-utilized VM to reduce burn rate.
4. **Cooldown**: 60s between scaling actions to prevent oscillation.

The Auto-Scaler adds VMs from the player's available budget. If budget is depleted, it cannot scale up.

---

## Level 9 Teaching Moment

Level 9 (Elastic) is designed around this component. Traffic spikes unpredictably. Manual architecture is over-provisioned and burns budget fast. An Auto-Scaler + VM Nano pool is the intended solution — lean at idle, expanding under load.

---

## Visual Design

- **Shape**: Control tower with holographic grid projection downward
- **Color**: Chrome / white
- **Animation**: Holographic outline appears on the grid tile where a new VM will be placed before deployment
- **Scaling up**: Brief white burst on the new VM's spawn tile
- **Scaling down**: VM fades out over 1s before disappearing

---

## Inspector Panel

```
Managed VMs:   3 / 8
Avg Load:      62%
Last Action:   Scale Up (t=142s)
Cooldown:      0s remaining
Scale-Up At:   80%
Scale-Down At: 20%
Burn Rate:     $0.15/s
```
