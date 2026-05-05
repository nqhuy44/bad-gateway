import { World } from '../World';

export class EconomySystem {
    public static update(world: World, dt: number) {
        let totalBurn = 0;

        // Calculate total burn rate from active nodes
        for (const node of world.nodes.values()) {
            if (node.isActive) {
                totalBurn += node.burnRate;
            }
        }

        // Calculate income from reputation
        // budget change/s = −Σ(burnRate) + (reputation × 0.002 × tierMultiplier)
        const tierMultiplier = this.getTierMultiplier(world.reputation);
        const incomePerSec = world.reputation * 0.002 * tierMultiplier;

        const netChange = (incomePerSec - totalBurn) * dt;
        world.budget += netChange;

        // Prevent budget from dropping below 0 (triggers 502 elsewhere)
        if (world.budget < 0) {
            world.budget = 0;
        }
    }

    private static getTierMultiplier(reputation: number): number {
        if (reputation >= 1000) return 2.0;
        if (reputation >= 800) return 1.5;
        if (reputation >= 500) return 1.2;
        return 1.0;
    }

    public static getReputationTier(reputation: number): string {
        if (reputation >= 1000) return 'Legendary';
        if (reputation >= 800) return 'Renowned';
        if (reputation >= 500) return 'Trusted';
        if (reputation >= 200) return 'Noticed';
        return 'Unknown';
    }
}
