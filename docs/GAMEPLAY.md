# Gameplay — Bad Gateway

> A Zach-like tactical puzzle simulation. Build and manage cloud infrastructure. Survive the traffic — or die with a 502.

---

## 1. Genre & Positioning

Bad Gateway belongs to the **"Zach-like"** sub-genre (pioneered by Zachtronics): open-ended, systems-thinking puzzles with no single correct answer, histogram-based optimization scoring, and near-infinite replayability. The twist: instead of circuits or chemistry, the domain is **real cloud infrastructure** — VMs, Load Balancers, Firewalls, pay-as-you-go billing.

The game functions as **edutainment scaffolding**: players never read a definition of "horizontal scaling." They watch one VM explode under load, add a Load Balancer, watch traffic distribute — and internalize the concept through cause and effect.

---

## 2. The Core Loop

```
BUILD → RUN → observe → 502 (learn what failed) → rewind → fix → repeat
```

1. **Design Topology**: Place components on the isometric grid. Connect them with cables.
2. **Simulate**: Press RUN. Traffic flows. Budget burns.
3. **Observe**: Watch packet flow, load bars, budget drain in real-time.
4. **502 Failure**: A node overloads or budget runs out. The game shows *exactly* what failed and why.
5. **Rewind**: Jump back 5 seconds before the failure. The failed component pulses amber as a hint.
6. **Fix**: Pause, adjust architecture, run again. Budget only burns while the simulation is running.

The 502 failure is **not a punishment** — it is a cognitive feedback tool. It tells the player precisely where their architecture broke. The goal is to make failing fast and learning from it feel satisfying, not frustrating.

---

## 3. Packet Types

Traffic is heterogeneous. Different packets require different handling:

| Type | Color | Behavior |
|------|-------|----------|
| Normal request | Cyan `#00E5FF` | Standard traffic. Most common. |
| Malicious / DDoS | Red `#FF3D3D` | Must be blocked by Firewall/WAF or they crash VMs. |
| DB Query | Violet `#9C6FFF` | Slow, require Database endpoints. Slightly larger. |
| Static Asset | Teal `#00BFA5` | High bandwidth; can be served faster from Cache. |

---

## 4. Economy: Pay-As-You-Go + Reputation Income

The economy has two flows acting on the same budget:

**Burn rate** (always negative): every active component charges continuously while the simulation runs. This is the pay-as-you-go cost.

**Reputation income** (conditional positive): when your system is healthy and delivering packets cleanly, you earn reputation which generates passive income. This offsets — but never eliminates — the burn rate.

```
budget change/s = −Σ(burnRate) + (reputation × 0.002 × tierMultiplier)
```

- Pausing stops both burn and income. Thinking is free.
- Budget reaching $0 triggers 502, same as a VM crash.
- The goal is not maximum power, but **calibrated efficiency**: just enough capacity to keep VMs below 60% load and earn high reputation income.

> A player running 3 VM Nanos at 50% load earns $2.00/s income at Legendary rep. A player running 1 VM Large at 95% load earns almost nothing and crashes soon.

**Budget failure** (reaching $0) is as valid a failure mode as a VM crash. Both show the 502 screen.

---

## 5. Reputation & Income

Reputation is the second economic loop layered on top of the burn rate. It is what makes Endless Mode sustainable for skilled players — and punishing for careless ones.

### How reputation is earned and lost

| Event | Effect |
|-------|--------|
| Packet delivered while all VMs < 60% load | +1 reputation |
| Packet delivered while any VM 60–84% load | +0.3 reputation (reduced) |
| Packet dropped (no path, or VM dead) | −2 reputation |
| Any VM in overloaded state (85%+) | −5 reputation/second |
| 502 failure event | −200 reputation (big hit) |

Reputation is clamped to `0–1000`. It does not go below 0.

### Reputation → Income

Every simulation tick, income is added to the budget:

```
incomePerSecond = reputation × 0.002
```

| Reputation | Income/s | Example offset |
|-----------|---------|----------------|
| 1000 (Legendary) | $2.00/s | Covers 4 VM Nanos |
| 700 (Renowned) | $1.40/s | Covers 2.5 VM Nanos |
| 400 (Trusted) | $0.80/s | Covers 1.5 VM Nanos |
| 100 (Noticed) | $0.20/s | Barely anything |
| 0 (Unknown) | $0/s | Pure budget drain |

### Reputation Tiers

| Score | Tier | Badge Color | Effect |
|-------|------|-------------|--------|
| 0–199 | Unknown | Grey | No income multiplier |
| 200–499 | Noticed | Blue | 1× income |
| 500–799 | Trusted | Green | 1.2× income multiplier |
| 800–999 | Renowned | Gold | 1.5× income multiplier |
| 1000 | Legendary | Cyan pulse | 2× income multiplier |

Tier-up events trigger a brief glow burst on the HUD reputation bar and a sound cue.

### Why this mechanic exists

Real cloud services earn money by maintaining uptime SLAs. A system that runs at 95% load constantly is one incident away from collapse and earns poor SLA credits. A well-designed system that runs at 50–60% load under normal conditions earns more trust.

In the game: a player who over-provisions VMs (say, 4 VM Nanos for 30 req/s) wastes budget on burn rate but also runs VMs at 15% load — earning high reputation income that partially compensates. A player who under-provisions (1 VM Nano for 30 req/s) runs at 60% load constantly, earns less reputation, and burns out faster.

The optimal play is not maximum capacity, not minimum capacity — it is calibrated efficiency.

### Campaign vs Endless Mode

- **Endless Mode**: Reputation mechanic is fully active. High reputation is the difference between surviving 5 waves and surviving 12.
- **Campaign levels 1–3**: Reputation disabled. Pure budget efficiency challenge.
- **Campaign levels 4+**: Reputation enabled. Levels are designed around the interaction of burn rate + income.
- **Daily Challenges**: Reputation may be disabled as a constraint (e.g., "No reputation income today — pure survival").

---

## 6. Node Tiers (Virtual Machines)

Virtual Machines are hierarchical. Selecting a higher tier provides more capacity but increases the continuous burn rate. All VMs share a unified **Cyan (#00F2FF)** color identity but differ in physical silhouette and light intensity.

| Tier | Capacity | Burn Rate | Visual Silhouette | Light Intensity |
|------|----------|-----------|-------------------|-----------------|
| **Nano** | 20 req/s | $0.50/s | Small, low box | Dim (0.2) |
| **Small** | 50 req/s | $1.20/s | Standard cube | Normal (0.5) |
| **Medium** | 120 req/s | $2.80/s | Tall monolith | Bright (0.8) |
| **Large** | 300 req/s | $6.00/s | Giant monolith | Intense Glow (1.5) |

### Visual Feedback & States

Every processing node provides real-time state feedback through lighting and animation:

| Load Range | State | Visual Effect |
|-----------|-------|---------------|
| 0–59% | Healthy | Base tier color (Cyan) and intensity |
| 60–84% | Stressed | Amber/Orange lerp pulse |
| 85–100% | Overloaded | Red bloom + high-frequency physical shake |
| Health → 0 | Failed | Desaturated Grey, smoke emitter, triggers 502 |
| Selection | Pending | Yellow glow overlay |

When a VM is overloaded its health degrades rapidly. When it fails, upstream nodes begin queuing traffic — causing a chain-reaction cascade. The 502 screen shows the root cause node and the exact load/capacity values.

---

## 7. Scoring: The Histogram

Winning a level is the floor, not the ceiling. After success, your performance is placed on three histograms compared to all other players:

| Axis | What it measures | Direction |
|------|-----------------|-----------|
| **Budget Consumed** | How much of your budget you spent | Lower = better |
| **Average Latency** | Mean packet travel time (ms) | Lower = better |
| **Hardware Utilization** | Average VM load % during run | Higher = more efficient use |

The histogram is seeded with pre-computed design targets until real player data is available. When a player sees their solution consumed 80% more budget than the top 10%, the optimization instinct kicks in. This is the engine of replayability.

---

## 8. Dynamic Difficulty Adjustment (DDA)

Bad Gateway tracks player behavior silently and adjusts the experience:

- If a player fails at the **same bottleneck 5 times in a row**, the traffic ramp slows slightly in the next attempt — giving more reaction time without announcing the change.
- If a player passes levels with budget to spare and zero retries, the next level's traffic curve is slightly steeper.
- In Endless Mode, **Chaos Monkey** events (random cable disconnection, random VM failure) activate only after the player has survived a comfortable number of waves — keeping the game challenging for experts.

DDA never announces itself. It is invisible scaffolding.

---

## 9. Virality Hook

Every architecture state can be encoded as a URL via lz-string compression. One button in the Results screen:

> **[Share Architecture →]** → copies `badgateway.io/?map=eJy...` to clipboard

Anyone clicking the link loads the exact architecture — playing in their browser immediately, no install, no account. This is the zero-friction viral loop.

In Endless Mode, players can also export a **GIF** of their peak chaos moment (highest RPS wave, or the 502 collapse) directly from the score screen.
