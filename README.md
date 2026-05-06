# Bad Gateway: Network Infrastructure Simulation

A high-fidelity network infrastructure simulation game built with PlayCanvas and Vite. Manage capacity, optimize routing, and defend against malicious traffic to build a "Silicon Valley Titan" reputation.

## 🚀 Quick Start

### Local Development
1. Install dependencies: `npm install`
2. Run development server: `npm run dev`
3. Open `http://localhost:5173`

### Build
Generate production bundle: `npm run build`

## 🌐 Deployment to Vercel

The project is optimized for zero-config deployment on Vercel.

### Option 1: Vercel Dashboard (Recommended)
1. Push your code to a GitHub repository.
2. Go to [Vercel](https://vercel.com/new).
3. Import the repository.
4. Vercel will automatically detect the **Vite** framework.
5. Click **Deploy**.

### Option 2: CLI
```bash
npm i -g vercel
vercel --prod
```

## 🛠 Tech Stack
- **Engine**: PlayCanvas (ECS Architecture)
- **Frontend**: TypeScript, Vite
- **Styling**: Vanilla CSS (HUD & Overlays)
- **Economy**: Real-time burn rate & SLA-based revenue system

## 📂 Project Structure
- `/src/simulation`: Core ECS logic, systems, and world state.
- `/src/interaction`: Build systems, camera, and input handling.
- `/src/ui`: HUD, metrics, and game state overlays.
- `/src/simulation/registry`: Modular component factories (VMs, LB, Firewall).

---
*Created with 🧊 by the Bad Gateway Team*
