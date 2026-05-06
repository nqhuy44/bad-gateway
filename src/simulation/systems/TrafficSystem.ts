import { World } from '../World';
import { findPath } from '../utils/Pathfinding';

export class TrafficSystem {
    private static spawnTimer: number = 0;
    private static spawnInterval: number = 0.2; // 5 req/s

    public static update(world: World, dt: number) {
        this.spawnTimer += dt;
        // Adjust spawn interval based on world scale
        const effectiveInterval = this.spawnInterval / world.trafficScale;
        
        // Simple RPS display calculation
        world.rps = Math.round(1 / effectiveInterval);

        while (this.spawnTimer >= effectiveInterval) {
            this.spawnTimer -= effectiveInterval;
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

        // Check if gateway has any connections
        let hasConnections = false;
        for (const link of world.links.values()) {
            if (link.fromNode === gatewayId || link.toNode === gatewayId) {
                hasConnections = true;
                break;
            }
        }
        if (!hasConnections) return;

        // Determine packet type
        const isMalicious = Math.random() < 0.2;
        const type = isMalicious ? 'malicious' : 'normal';

        // Spawn exactly ONE particle at the gateway
        // The RoutingSystem will immediately handle its first move using Round Robin
        const particleId = world.createEntity();
        world.particles.set(particleId, {
            type: type,
            originNodeId: gatewayId,
            lastNodeId: gatewayId,
            nextNodeId: gatewayId, // Start AT the gateway
            progress: 1.0, // Force immediate routing at the first tick
            speed: isMalicious ? 3.5 : 2.5,
            ttl: 15,
            lifetime: 3.0 // 3 seconds to reach destination
        });
        
        console.debug(`TrafficSystem: Injected 1 ${type} packet into Gateway`);
    }
}
