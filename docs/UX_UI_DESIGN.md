# UX/UI Design — Bad Gateway

> Design Philosophy: **"Technical Precision meets Cyberpunk Minimalism."** The UI feels like a high-end monitoring dashboard — dense with real information, zero decorative noise.

---

## 1. Visual Theme: Dark Glassmorphism

Semi-transparent surfaces with background blur create depth without obscuring the game canvas.

- **Background**: Deep obsidian `#0A0A14`
- **Panel surface**: `rgba(10, 10, 20, 0.85)` + `backdrop-filter: blur(8px)`
- **Panel border**: 1px `#2A2A45`
- **Corner radius**: 6px
- **Accent**: Neon Cyan `#00E5FF`
- **Error**: `#FF1744`
- **Warning**: `#FFB300`

All numeric values **tween** when they change (0.2s ease-out). Budget bar width animates smoothly. Monospace font prevents layout shift on live-updating numbers.

**Z-index layering**:
```
WebGL canvas (0) → HUD overlay (10) → modal panels (20) → 502/Success overlay (30)
```

---

## 2. Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│  TOP BAR: Level name | Budget bar | RPS bar | Stats | Timer  │ ← z:10
├──────────┬──────────────────────────────────────────────────┤
│          │                                                    │
│ SIDEBAR  │              GAME CANVAS (WebGL)                  │
│ (180px)  │         Isometric grid + components               │
│          │              particles flow                        │
│  Cards   │                                                    │
│  unlock  │                                                    │
│  as game │                                                    │
│  progresses                                                   │
│          │                                                    │
├──────────┴──────────────────────────────────────────────────┤
│  BOTTOM BAR: ▶ RUN | ⏸ PAUSE | ↩ REWIND | 0.5× 1× 2× 3×   │ ← z:10
└─────────────────────────────────────────────────────────────┘
```

---

## 3. HUD Elements

### Top Bar
| Element | Description |
|---------|-------------|
| Level name | "Level 3 — The Surge" |
| Budget bar | Width = remaining %. Color: green → yellow → red. Value shown as `$xxx.xx`. |
| Income rate | `+$x.xx/s` shown in green next to budget bar when reputation > 0. |
| Reputation bar | Fills left-to-right 0→1000. Color matches current tier badge. Tier label shown (Unknown/Noticed/Trusted/Renowned/Legendary). |
| RPS counter | Current traffic rate in req/s. Color: cyan → amber when nearing capacity. |
| Delivered | `xxx / xxx` packets (goal shown in campaign mode) |
| Dropped | Count in red. Increases → problem visible immediately. |
| Timer | Elapsed simulation seconds. |

### Bottom Bar
| Element | Description |
|---------|-------------|
| ▶ RUN | Starts / resumes simulation |
| ⏸ PAUSE | Pauses simulation. Grid becomes editable. Budget drain stops. |
| ↩ REWIND 5s | Enabled only after a failure event. Restores world to 5s before failure. |
| Speed: 0.5× 1× 2× 3× | Toggles. Affects simulation tick rate only — renderer always runs at native FPS. |
| Phase label | "BUILD PHASE" / "RUNNING" / "PAUSED" |
| Hint text | Contextual hint (e.g., "Drag a VM onto the grid") |

### On-Canvas Overlays (rendered in PixiJS, not HTML)
- **Load bar**: Floats above each VM. Height = load %. Color: green → amber → red.
- **Burn rate label**: Small `$x.xx/s` floating below each component.
- **Port indicators**: Small triangles on node faces. Cyan when available, grey when occupied.
- **Orphan ring**: Pulsing orange ring on unconnected components.

---

## 4. Infrastructure Menu (Left Sidebar)

The infrastructure menu is hierarchical, keeping the interface clean while allowing for complex configuration.

### Main Sidebar
- **Hierarchical Navigation**: Clicking a category (e.g., Virtual Machine) opens a secondary **Options Panel**.
- **Visual Style**: Glassmorphism (blur + semi-transparent dark background).
- **Typography**: High-contrast white text (`#FFFFFF`) for maximum readability on dark backgrounds.
- **Tools**:
    - **Connect Cable**: Link nodes together.
    - **Remove Node**: Delete existing infrastructure.

### Secondary Options Panel
- **Contextual**: Appears to the right of the main sidebar (15px gap).
- **Compact Design**: Minimalist list showing Tier Name and Cost.
- **VM Tiers**:
    - **Nano**: $0.50/s (Entry level)
    - **Small**: $1.20/s (Standard)
    - **Medium**: $2.80/s (High performance)
    - **Large**: $6.00/s (Enterprise grade)

---

## 5. Visual Identity (3D Scene)

To ensure clarity in complex networks, all components follow a strict visual language:

### Color Coding
- **VM (Virtual Machine)**: Unified **Cyan (#00F2FF)** color.
- **Load Balancer**: Yellow.
- **Firewall**: Red/Orange.
- **Gateway**: White (Source).
- **Endpoint**: Dark Grey (Sink).

### Tier Differentiation (VMs)
Since all VMs share the same color, they are distinguished by:
1.  **Scale**: Higher tiers are larger and taller (e.g., Large is a monolith, Nano is a small box).
2.  **Intensity (Glow)**: Higher tiers have a much stronger emissive intensity (glow). Large VMs act as bright beacons.

### State Feedback
- **Overload (>85%)**: Pulsing Red glow + physical shaking.
- **Inactive**: Dimmed Grey.
- **Pending Link**: Yellow glow.

---

## 6. Global Controls (Bottom Bar)

- **RUN / PAUSE**: Toggle simulation state.
- **REWIND 5S**: Restore previous state (requires snapshot system).
- **RESET GAME**: Full session reload (requires user confirmation).
- **Actions**: [Configure] [Remove] buttons.
- Radial menu option for quick-access: right-click or long-press on mobile (post-MVP).

The inspector is **not** a persistent sidebar — it appears in context and dismisses on click-elsewhere. This keeps the grid visible at all times.

---

## 6. Camera Controls

| Input | Action |
|-------|--------|
| Click + drag empty grid | Pan camera |
| Mouse wheel | Zoom in/out (0.5× to 2.0×) |
| Pinch (touch, post-MVP) | Zoom |
| Double-click Gateway | Center view on Gateway |
| Escape | Deselect / cancel current action |

There are no WASD/arrow key camera controls. The primary interaction model is mouse-driven; the grid is the focus, not the camera position.

---

## 7. Interaction Design

### Component Placement
1. Drag card from sidebar → ghost follows cursor onto canvas.
2. Hovered valid tile glows green (`#0D2B1E`). Invalid/occupied tile glows red (`#2B0D0D`).
3. Release on valid tile → component placed with pop animation (scale 0 → 1.1 → 1.0).
4. Release on invalid tile or drag back to sidebar → cancel.

### Cable Drawing
1. Click an output port (outward triangle glows).
2. Line follows cursor. Valid input ports on other components glow green; invalid ports grey out.
3. Click a valid input port → cable created with draw animation.
4. Right-click or Escape → cancel.

### Undo
- Ctrl+Z undoes last placement or cable connection (build phase only).
- Undo stack cleared on RUN (cannot undo during simulation).

---

## 8. 502 Failure Screen

Full-screen overlay (z:30). Scene behind dims to 15% brightness.

```
┌──────────────────────────────────────────────────────────────┐
│  [scanline overlay]  [red vignette edge]                      │
│                                                               │
│               502                                             │
│          BAD GATEWAY                                          │
│                                                               │
│   "vm-nano-2" overloaded — 87 req/s exceeded 50 capacity     │
│                                                               │
│        [ ↩ Rewind 5s ]    [ ⟳ Restart Level ]               │
│                                                               │
│   Auto-rewinding in 4s...                                     │
└──────────────────────────────────────────────────────────────┘
```

The failed component pulses **amber** after rewind — a hint about what to fix.

---

## 9. Results Screen (Campaign Levels)

After success, a histogram screen appears with four axes (reputation is the fourth):

```
┌───────────────────────────────────────────────────────────────┐
│  SYSTEM STABLE — Level 3 Complete          [TRUSTED] ★★★      │
├─────────────┬─────────────┬─────────────┬──────────────────── │
│ Budget Used │ Avg Latency │ HW Utiliz.  │ Peak Reputation     │
│ [histogram] │ [histogram] │ [histogram] │ [histogram]         │
│ ↑ your bar  │ ↑ your bar  │ ↑ your bar  │ ↑ your bar          │
│ $312.40     │ 24ms        │ 78%         │ 742 rep             │
│ Top 37%     │ Top 59%     │ Top 45%     │ Top 28%             │
├─────────────┴─────────────┴─────────────┴─────────────────────┤
│  [ Next Level ]   [ Optimize → ]   [ ↗ Share Architecture ]   │
└───────────────────────────────────────────────────────────────┘
```

- **Your bar** is highlighted in `#00E5FF` cyan against the grey histogram crowd.
- "Better than N%" label motivates optimization replay.
- **[↗ Share Architecture]** button encodes map state as lz-string URL, copies to clipboard. Anyone clicking the link plays the same architecture immediately in their browser — no install, no account.

---

## 10. Endless Mode Score Screen

After the final 502 (or player chooses to end):

```
┌─────────────────────────────────────────────────────────────┐
│  502 — SYSTEM COLLAPSED                                      │
│                                                              │
│  Survival Time: 4m 32s      Waves: 8                        │
│  Packets Delivered: 4,821   Budget Efficiency: 72%          │
│                                                              │
│  Personal Best: 5m 10s  ▲ New best!                         │
│                                                              │
│  [ ↗ Share My Run ]  [ ↺ Try Again ]  [ ⌂ Main Menu ]      │
└─────────────────────────────────────────────────────────────┘
```

**[↗ Share My Run]** encodes the final architecture + stats as a URL. Optional GIF export of the highest-chaos wave (post-MVP milestone).

---

## 11. Accessibility

- **Colorblind mode**: Toggle in settings. Remaps packet types to shapes (circle/triangle/diamond) instead of relying on hue alone. Component stress states add pattern overlays (stripes/cross-hatch) over color changes.
- **Font**: JetBrains Mono throughout. Monospace required for live-updating numbers.
- **High-Contrast mode**: Removes glass blur, uses solid `#0A0A14` backgrounds.
- **Minimum viewport**: 1024×600 desktop. Mobile touch out of scope for MVP.
