# Tech Stack — Bad Gateway

## Core Technologies

| Category | Choice | Reason |
|----------|--------|--------|
| **Renderer** | **PlayCanvas** | 3D WebGL/WebGPU engine. Enables true depth, lighting, and advanced post-processing for an immersive "Network Core" aesthetic. |
| **Language** | **TypeScript** | Type safety for ECS logic, routing algorithms, and complex state management. |
| **Bundler** | **Vite** | Fast HMR and modern build pipeline. |
| **Styling** | **Vanilla CSS** | Maximum flexibility for glassmorphism HUD and responsive layouts. |
| **State (UI)** | **Custom Event Bus** | Decoupled communication between simulation state and HTML HUD. |

## Why PlayCanvas?

While a 2D engine was initially considered, PlayCanvas was chosen to provide:
- **True 3D Infrastructure**: Better visualization of hierarchical components via height and scale.
- **Dynamic Lighting**: Real-time emissive glow for packets and overloaded nodes.
- **Future-Proofing**: Easy export to mobile and high-fidelity desktop versions.
- **Visual Excellence**: Built-in support for shadows, bloom, and materials.

## Sharing & Virality

| Tool | Usage |
|------|-------|
| `lz-string` | Compress + decompress map JSON → URL-safe string for architecture sharing |
| Native Canvas API | Export canvas frame as PNG (architecture screenshot) |
| `gif.js` (post-MVP) | Record simulation frames → animated GIF of peak chaos / 502 collapse moment |

## Development Tools

| Tool | Usage |
|------|-------|
| Git | Version control |
| Vitest | Unit tests for simulation systems (runs in Node, no browser needed) |
| Mermaid.js | Architecture diagrams in Markdown |
| Makefile | Developer command shortcuts |

| Web MVP | **Vercel** (Primary) / GitHub Pages |
| CI/CD | GitHub Actions + Vercel Git Integration |

### Vercel Configuration
The project uses `vercel.json` to handle:
- **Clean URLs**: Redirecting routes to `index.html`.
- **Caching**: 1-year immutable caching for static assets in `/assets/`.
- **Framework Detection**: Optimized for Vite build pipeline.
| Future mobile | PlayCanvas export → Cordova/Capacitor wrapper |

## Scripts

```makefile
make setup    # npm install
make dev      # npx vite --open  (HMR dev server)
make build    # npx vite build   (production bundle)
make test     # npx vitest run   (headless simulation tests)
make preview  # npx vite preview (serve production build locally)
```

## Browser Support (MVP)

- Chrome 120+ ✓
- Firefox 120+ ✓
- Safari 17+ ✓
- Mobile browsers: out of scope for MVP (touch interaction not implemented)

## Future Platform Expansion

The architecture is designed for this upgrade path:

```
Web MVP (PixiJS)
  → Upgrade renderer to PlayCanvas 3D (same simulation layer)
  → Export to mobile via PlayCanvas → Cordova/Capacitor
  → Export to desktop via Electron or Tauri
```

The simulation layer (`src/simulation/`) is pure TypeScript with zero browser/rendering dependencies. It runs identically in any JavaScript runtime.
