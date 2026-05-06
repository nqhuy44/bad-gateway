import { World } from '../World';

export class EconomySystem {
    public static update(world: World, dt: number) {
        if (world.isGameOver) return;

        let totalBurn = 0;

        // 1. Calculate Burn Rate dynamically from active nodes
        for (const node of world.nodes.values()) {
            if (node.isActive) {
                totalBurn += node.burnRate || 0;
            }
        }
        world.currentBurnRate = totalBurn;

        // 2. Passive Budget Drain
        world.budget -= totalBurn * dt;

        // 3. Reputation Decay (slowly towards 0)
        if (world.reputation > 0) {
            world.reputation -= 0.1 * dt;
        }

        // 4. Game Over Check
        if (world.budget <= 0) {
            world.budget = 0;
            world.isGameOver = true;
            world.isPaused = true;
            console.error('ECONOMY: Budget Depleted. System Crash.');
        }

        // Keep reputation bounded
        world.reputation = Math.max(0, Math.min(1000, world.reputation));
    }

    public static getReputationTier(reputation: number): string {
        if (reputation >= 900) return 'Silicon Valley Titan';
        if (reputation >= 700) return 'Tech Unicorn';
        if (reputation >= 400) return 'Stable Provider';
        if (reputation >= 150) return 'Promising Startup';
        return 'Garage Project';
    }
}
