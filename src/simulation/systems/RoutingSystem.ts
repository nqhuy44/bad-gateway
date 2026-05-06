import { World } from '../World';
import { findPath } from '../utils/Pathfinding';

export class RoutingSystem {
    public static update(world: World, dt: number) {
        const particlesToRemove: string[] = [];

        for (const [id, particle] of world.particles) {
            if (world.isPaused) continue;
            
            // Lifetime must scale with simulation speed
            particle.lifetime -= dt * world.trafficScale;

            if (particle.lifetime <= 0) {
                particlesToRemove.push(id);
                world.droppedCount++;
                world.reputation -= 5.0; // Penalty cho timeout
                continue;
            }

            // Update progress along current hop
            particle.progress += particle.speed * dt;

            // If reached the current target (nextNodeId)
            if (particle.progress >= 1.0) {
                const reachedNodeId = particle.nextNodeId;
                const reachedNode = world.nodes.get(reachedNodeId);

                if (!reachedNode || !reachedNode.isActive) {
                    particlesToRemove.push(id);
                    world.droppedCount++;
                    world.reputation -= 10.0; // Phạt cực nặng khi node sập
                    continue;
                }

                // 1. ENDPOINT LOGIC
                if (reachedNode.type === 'endpoint') {
                    world.deliveredCount++;
                    
                    if (particle.type === 'normal') {
                        world.deliveryCounter++;
                        
                        // Process Revenue and Reputation in blocks of 100
                        if (world.deliveryCounter >= 100) {
                            // Determine Multiplier based on Reputation
                            let multiplier = 0.1;
                            if (world.reputation >= 700) multiplier = 0.5;
                            else if (world.reputation >= 400) multiplier = 0.25;

                            const baseBlockRevenue = 0.10; // 100 packets = $0.10 base
                            world.budget += baseBlockRevenue * multiplier;
                            
                            world.reputation += 0.02; // Gain reputation block
                            world.deliveryCounter = 0;
                            
                            console.info(`ECONOMY: Block delivered. Revenue: $${(baseBlockRevenue * multiplier).toFixed(2)} (x${multiplier})`);
                        }
                    } else if (particle.type === 'malicious') {
                        // SECURITY BREACH!
                        world.reputation -= 50.0; 
                        console.error('SECURITY: Malicious packet reached endpoint!');
                    }

                    particlesToRemove.push(id);
                    continue;
                }

                // 2. FIREWALL LOGIC
                if (reachedNode.type === 'firewall' && particle.type === 'malicious') {
                    console.info('Firewall: Malicious packet blocked.');
                    world.reputation += 2.0; // Increased reward for active defense
                    particlesToRemove.push(id);
                    continue;
                }

                // 3. GLOBAL LOAD & CAPACITY CHECK
                if (reachedNode.currentLoad >= reachedNode.capacity) {
                    particlesToRemove.push(id);
                    world.droppedCount++;
                    world.reputation -= 5.0; // Phạt nặng khi nghẽn mạng
                    continue;
                }

                reachedNode.currentLoad += 1.5;
                particle.ttl--;

                if (particle.ttl <= 0) {
                    particlesToRemove.push(id);
                    world.droppedCount++;
                    world.reputation -= 5.0; 
                    continue;
                }

                // 4. ROUND ROBIN NEIGHBOR SELECTION
                const neighbors: string[] = [];
                for (const link of world.links.values()) {
                    let v: string | null = null;
                    if (link.fromNode === reachedNodeId) v = link.toNode;
                    else if (link.toNode === reachedNodeId) v = link.fromNode;

                    // Exclude where it just came from, UNLESS it's the gateway (first spawn)
                    if (v && (v !== particle.lastNodeId || reachedNodeId === particle.originNodeId)) {
                        const nodeV = world.nodes.get(v);
                        if (nodeV && nodeV.isActive) {
                            neighbors.push(v);
                        }
                    }
                }

                if (neighbors.length === 0) {
                    particlesToRemove.push(id); // Dead end
                    world.droppedCount++;
                    world.reputation -= 10.0; // Phạt nặng khi đi vào đường cụt
                    continue;
                }

                // ROUTING LOGIC: Only Load Balancer does Round Robin
                let nextNeighborId: string;
                if (reachedNode.type === 'load_balancer') {
                    if (reachedNode.routingCounter === undefined) reachedNode.routingCounter = 0;
                    nextNeighborId = neighbors[reachedNode.routingCounter % neighbors.length];
                    reachedNode.routingCounter++;
                } else {
                    // Standard routing: Always take the first available path
                    nextNeighborId = neighbors[0];
                }

                // Move particle to next hop
                particle.lastNodeId = reachedNodeId;
                particle.nextNodeId = nextNeighborId;
                particle.progress = 0;
            }
        }

        // Apply removals
        for (const id of particlesToRemove) {
            world.particles.delete(id);
        }

        // Final safety clamp for reputation
        world.reputation = Math.max(0, Math.min(1000, world.reputation));
    }
}
