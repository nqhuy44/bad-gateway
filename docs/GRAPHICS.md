# Graphics — Bad Gateway

> Aesthetic Goal: **"The Living Circuit-board."** Dark matte surfaces, neon self-emissive components, glowing particle streams. Abstract but immediately readable — every visual element communicates game state.

---

## 1. Visual Style: Cyber-Minimalism

No photo-realism. All components are **primitive geometric shapes** (cubes, cylinders, slabs) that are instantly distinguishable by silhouette alone — required for colorblind compatibility.

- **Background**: Deep obsidian `#0A0A14`. Never changes.
- **Grid**: Dark tiles `#0F0F1E` with `#1A1A30` border lines. Subtle radial gradient — slightly brighter at center.
- **Components**: "Digital metal" — dark matte bodies with self-emissive accent lines. No external light sources in MVP (all light is self-emitted by components and particles).
- **PCB Trace Lines**: Thin animated circuit traces on VM surfaces (color `#00B0CC`, opacity 0.4, slow-moving 1 cycle/3s) reinforce the server-hardware aesthetic.

---

## 2. Color Palette

### Grid & Background
| Role | Hex |
|------|-----|
| Scene background | `#0A0A14` |
| Grid tile face | `#0F0F1E` |
| Grid tile border | `#1A1A30` |
| Tile hover: valid | `#0D2B1E` (green tint) |
| Tile hover: invalid | `#2B0D0D` (red tint) |

### Packet / Particle Colors
| Type | Color | Hex |
|------|-------|-----|
| Normal request | Cyan | `#00E5FF` |
| Malicious / DDoS | Red | `#FF3D3D` |
| DB Query | Violet | `#9C6FFF` |
| Static Asset (cached) | Teal | `#00BFA5` |

### Component State Colors
| State | Color | Hex |
|-------|-------|-----|
| Idle | Dark blue-grey | `#263238` body, `#37474F` edge |
| Active (load < 60%) | Cyan trace | `#1E2A3A` + `#00B0CC` glow |
| Stressed (60–84%) | Amber pulse | `#FFB300` halo |
| Overloaded (85%+) | Red bloom + shake | `#FF1744` |
| Failed | Grey + smoke | `#546E7A` |
| Selected | White outline | `#FFFFFF` 2px border |

### Cable Colors
| State | Hex |
|-------|-----|
| Idle (no traffic) | `#37474F` |
| Active (traffic flowing) | Matches dominant packet type |
| Saturated (near bandwidth limit) | `#FF9100` orange |
| Bottleneck (over limit) | `#FF6D00` bright orange pulse |

### UI Colors
| Role | Hex |
|------|-----|
| Budget bar: healthy (>50%) | `#00E676` green |
| Budget bar: warning (20–50%) | `#FFD600` yellow |
| Budget bar: critical (<20%) | `#FF1744` red, pulsing |
| RPS bar: safe (<80%) | `#00E5FF` cyan |
| RPS bar: warning (80–100%) | `#FFB300` amber |
| Text primary | `#E8E8F0` |
| Text secondary | `#7070A0` |
| Text accent | `#00E5FF` |

---

## 3. Component Shapes

All viewed from the same fixed isometric angle. Shapes are distinguishable without color.

| Component | Shape |
|-----------|-------|
| Internet Gateway | Octagonal flat platform (height 0.2). Inward arrow glyph. |
| Service Endpoint (Backend) | Rounded cube with checkmark ✓ on top. |
| Service Endpoint (Database) | Three stacked cylinders, top slightly smaller. |
| VM Nano / Small / Medium / Large | Cube — size scales with tier (0.6 → 0.95 grid units). |
| Load Balancer | Wide flat box (1.0 × 0.4). Y-shaped branching arrow on top. |
| Firewall | Tall thin vertical slab (0.2 wide × 0.9 tall). Gate cutout in center. |
| Cache Server | Stack of three short cylinders. Lightning bolt symbol on top. |
| Message Queue | Horizontal rectangular box with small cube bumps on top face. |
| Auto-Scaler | Floating diamond (rotated cube) hovering above its VM group. |

---

## 4. Particle System

Packets are rendered as glowing spheres/circles with fading motion trails (3-segment trail, opacity 0.3→0).

**Rendering strategy** (performance-scaled):
| Particle count | Method |
|---------------|--------|
| < 50 | Individual sprites with bloom filter |
| 50–200 | Particle container (batched sprites) |
| > 200 | Instanced geometry (one draw call) |

**Particle lifecycle**: spawn → fade-in (0.1s) → travel along cable → delivered (bright flash, 0.15s) / dropped (grey dissolve + downward puff) / blocked by firewall (red spark at wall face).

---

## 5. Animation Language

- **Idle**: Slow breathing pulse (opacity 0.85 ↔ 1.0, 2s cycle).
- **Active**: Circuit trace lines animate continuously on VM faces.
- **Stressed**: Amber halo ring expands and contracts (looping).
- **Overloaded**: Red bloom + ±2px shake on X/Z axes every 200ms, randomized.
- **Failure**: Component greys out, smoke particle emitter activates (20 small grey spheres/s, rise and fade over 1.5s).
- **Node placed**: Scale pop animation 0 → 1.1 → 1.0 over 0.3s.
- **Node removed**: Scale to 0 with slight rotation over 0.2s.
- **Cable drawn**: Line animates from source to destination over 0.3s.

---

## 6. Key Screen Effects

### 502 Failure
```
t=0ms    Failed node greys out, smoke starts.
t=100ms  Screen edge vignette flashes red (one pulse).
t=300ms  Canvas dims to 30% brightness over 400ms.
t=700ms  "502 BAD GATEWAY" text slams in (scale 0.5→1.0, 200ms ease-out).
t=900ms  Failure reason fades in.
t=1200ms [Rewind 5s] and [Restart] buttons appear.
t=4000ms Auto-rewind if no input.
```

Scanline overlay: repeating horizontal lines, 1px black every 4px, opacity 0.15 (CRT monitor feel).

### Success
```
t=0ms    All Endpoint nodes emit green particle burst.
t=200ms  Grid briefly brightens (+30% ambient, 300ms ease).
t=500ms  "SYSTEM STABLE" text appears (green, 0.5s fade-in).
t=1500ms Transition to Results screen.
```

---

## 7. Bloom / Glow Effect

The "neon glow" look is achieved via **additive blending** on particles (cheap, no post-processing required in MVP), plus PixiJS `BlurFilter` applied to the particle layer:
- Bloom threshold: bright neon colors only (`#00E5FF`, `#FF3D3D`, `#9C6FFF`)
- Bloom intensity: subtle — particles should glow, not blind
- No global bloom pass in MVP (performance cost not justified)

---

## 8. Technical Implementation

**MVP Renderer: PixiJS v8 (2D WebGL)**

The game's visual language — dark grid, neon glowing particles, flat isometric component shapes — is perfectly suited for 2D WebGL. All components are rendered as styled 2D shapes with isometric projection math applied in code. There is no 3D mesh pipeline, no material system, no UV mapping.

**Bundle**: ~200KB (vs ~1-2MB for PlayCanvas 3D). Faster load = better viral sharing.

**Future upgrade path**: The simulation layer has zero rendering imports. Upgrading to PlayCanvas 3D (true 3D lighting, dynamic shadows, real bloom post-processing) requires only rewriting `src/renderer/` — zero simulation changes.

**Isometric projection math**:
```
screenX = (gridX - gridY) × tileWidth / 2
screenY = (gridX + gridY) × tileHeight / 2
```

**High-DPI**: PixiJS `resolution = window.devicePixelRatio` ensures crisp lines and text on Retina/4K displays.

---

## 9. Typography

All text: **JetBrains Mono**. Monospace is mandatory — values update in real-time and variable-width fonts cause layout shift.

| Usage | Size | Weight | Color |
|-------|------|--------|-------|
| 502 headline | 96px | 900 | `#FF1744` |
| "BAD GATEWAY" sub | 48px | 600 | `#FFFFFF` |
| Budget value | 24px | 700 | Dynamic |
| Stat values | 13px | 600 | `#00E5FF` |
| Component label | 11px | 400 | `#7070A0` |
| Button text | 14px | 600 | `#E8E8F0` |
| Tooltip | 11px | 400 | `#B0B0C0` |

---

## 10. Colorblind Mode

Remaps packet types to shapes + patterns, not just hue:

| Type | Default | Colorblind Shape | Colorblind Color |
|------|---------|-----------------|-----------------|
| Normal | Cyan circle | Circle | `#FFFFFF` white |
| Malicious | Red circle | Triangle (point up) | `#F5A623` orange |
| DB Query | Violet circle | Diamond | `#4A90D9` blue |

Component stress/overload states also shift: stressed = striped pattern overlay; overloaded = cross-hatch pattern (not just amber/red).
