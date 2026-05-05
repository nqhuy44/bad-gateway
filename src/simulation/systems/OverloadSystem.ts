import { World } from '../World';

export class OverloadSystem {
    public static update(world: World, dt: number) {
        for (const node of world.nodes.values()) {
            if (!node.isActive) continue;

            // Load = currentLoad / capacity
            const loadFactor = node.currentLoad / node.capacity;

            // Health Decay/Recovery
            if (loadFactor > 1.0) {
                // Decay health rapidly when overloaded
                const decayRate = (loadFactor - 1.0) * 10; // 10% per second per 100% overload
                node.health -= decayRate * dt;
            } else if (loadFactor < 0.9) {
                // Recover health when load is safe
                node.health += 5 * dt; // 5% per second recovery
            }

            // Clamp health
            node.health = Math.max(0, Math.min(100, node.health));

            // Auto-deactivate if health reaches 0
            if (node.health <= 0) {
                node.isActive = false;
                console.warn(`Node at ${node.gridX},${node.gridY} has CRASHED (502).`);
            }

            // Passive Load Decay
            // This is a simplification: load decays naturally as packets are "processed"
            // In a more complex system, we'd track packets in queue.
            node.currentLoad = Math.max(0, node.currentLoad - (node.capacity * dt));
        }
    }
}
