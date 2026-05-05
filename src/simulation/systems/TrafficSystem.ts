import { World } from '../World';
import { findPath } from '../utils/Pathfinding';

export class TrafficSystem {
    private static spawnTimer: number = 0;
    private static spawnInterval: number = 0.2; // 5 req/s

    public static update(world: World, dt: number) {
        this.spawnTimer += dt;

        // Simple RPS display calculation
        world.rps = Math.round(1 / this.spawnInterval);

        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            this.spawnParticle(world);
        }
    }

    private static spawnParticle(world: World) {
        // Find gateway
        let gatewayId: string | null = null;
        for (const [id, node] of world.nodes) {
            if (node.type === 'gateway') {
                gatewayId = id;
                break;
            }
        }

        if (!gatewayId) return;

        // Find an endpoint to target
        const endpoints: string[] = [];
        for (const [id, node] of world.nodes) {
            if (node.type === 'endpoint') {
                endpoints.push(id);
            }
        }

        if (endpoints.length === 0) return;
        const targetId = endpoints[Math.floor(Math.random() * endpoints.length)];

        // Find path
        const path = findPath(world, gatewayId, targetId);
        if (!path || path.length < 2) {
            // No path available, skip spawn or log
            return;
        }

        // Create particle
        const particleId = world.createEntity();
        world.particles.set(particleId, {
            type: 'normal',
            originNodeId: gatewayId,
            targetNodeId: targetId,
            path: path,
            currentHopIndex: 1, // Moving towards the second node in path
            progress: 0,
            speed: 2.0 // 2 tiles per second
        });
    }
}
