import { World } from '../World';

export class RoutingSystem {
    public static update(world: World, dt: number) {
        for (const [id, particle] of world.particles) {
            // Update progress along current hop
            particle.progress += particle.speed * dt;

            // If reached the current hop target
            if (particle.progress >= 1.0) {
                const reachedNodeId = particle.path[particle.currentHopIndex];
                const reachedNode = world.nodes.get(reachedNodeId);

                if (!reachedNode || !reachedNode.isActive) {
                    // Path broken, packet dropped
                    world.particles.delete(id);
                    world.droppedCount++;
                    continue;
                }

                // Add load to the reached node
                reachedNode.currentLoad++;

                // Check if this was the final target
                if (reachedNodeId === particle.targetNodeId) {
                    world.particles.delete(id);
                    world.deliveredCount++;
                    
                    // Reputation gain on delivery (Phase 4 logic already in ReputationSystem if implemented)
                } else {
                    // Move to next hop
                    particle.currentHopIndex++;
                    particle.progress = 0;
                    
                    // If no more hops but not at target (shouldn't happen with correct path)
                    if (particle.currentHopIndex >= particle.path.length) {
                        world.particles.delete(id);
                        world.droppedCount++;
                    }
                }
            }
        }

        // Decay load on nodes each tick (simple version)
        for (const node of world.nodes.values()) {
            node.currentLoad = Math.max(0, node.currentLoad - (node.capacity * 0.1 * dt));
        }
    }
}
