# WAF (Web Application Firewall)

> Layer 7 deep packet inspection. Detects complex attack patterns that a basic Firewall misses.

**Category**: Security
**MVP**: ❌ Post-MVP (Level 8 — Mixed Signals)

---

## Properties

| Property | Value |
|----------|-------|
| Type | `waf` |
| Input Ports | 1 |
| Output Ports | 1 |
| Max Throughput | 1,200 req/s |
| Latency Added | 5 ms |
| Burn Rate | $1.20/s |
| Detection Rate | 98% of malicious traffic |
| False Positive Rate | 1% (drops legitimate traffic) |

---

## Behavior

- **Deep inspection**: Checks packet payload signatures, not just the `isMalicious` flag. Catches sophisticated attacks that slip past a basic Firewall.
- **Rate-based detection**: Tracks RPS per source. If a source exceeds 50 req/s, all its packets are blocked for 10 simulation-seconds.
- **False positives**: 1% of clean packets are dropped as collateral. Acceptable tradeoff vs. the Firewall's 0% false positive rate.
- **CPU intensive**: Lower throughput ceiling (1,200 req/s) than a Firewall. Use a Firewall for bulk filtering; WAF for residual sophisticated attacks.

---

## Compared to Firewall

| | Firewall | WAF |
|--|----------|-----|
| Burn rate | $0.20/s | $1.20/s |
| Throughput | 5,000 req/s | 1,200 req/s |
| Detection | Simple flag check | Signature + rate analysis |
| False positives | 0% | 1% |
| Latency added | 1 ms | 5 ms |

Typical pattern: Firewall → WAF → LB → VMs. Use both when DDoS mix exceeds 25%.

---

## Visual Design

- **Shape**: Shield with a scanning laser beam sweeping horizontally
- **Color**: `#D32F2F` deep crimson
- **Hit animation**: Laser turns green on clean packets, bright red flash on blocked
- **Idle**: Slow laser sweep, soft red glow

---

## Inspector Panel

```
State:         [ Active* | Disabled ]
Throughput:    680 / 1,200 req/s
Blocked:       4,201  (malicious)
False Pos:     12     (clean, blocked)
Passed:        33,870 (clean)
Latency Added: 5 ms
Burn Rate:     $1.20/s
```
