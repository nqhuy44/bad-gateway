import { World } from '../World';
import type { EntityId } from '../World';

export function findPath(world: World, startId: EntityId, targetId: EntityId): EntityId[] | null {
    // Dijkstra algorithm for weighted pathfinding
    const distances = new Map<EntityId, number>();
    const previous = new Map<EntityId, EntityId | null>();
    const queue = new Set<EntityId>();

    for (const id of world.nodes.keys()) {
        distances.set(id, Infinity);
        previous.set(id, null);
        queue.add(id);
    }

    distances.set(startId, 0);

    while (queue.size > 0) {
        // Find node with minimum distance
        let u: EntityId | null = null;
        for (const id of queue) {
            if (u === null || distances.get(id)! < distances.get(u)!) {
                u = id;
            }
        }

        if (u === null || distances.get(u) === Infinity) break;
        if (u === targetId) break;

        queue.delete(u);

        // Find neighbors through links
        for (const link of world.links.values()) {
            let v: EntityId | null = null;
            if (link.fromNode === u) v = link.toNode;
            else if (link.toNode === u) v = link.fromNode;

            if (v && queue.has(v)) {
                const nodeV = world.nodes.get(v);
                if (nodeV && nodeV.isActive) {
                    // WEIGHT CALCULATION
                    let weight = 1;
                    
                    // Penalty for direct Gateway -> Endpoint link
                    const nodeU = world.nodes.get(u);
                    if (nodeU && nodeV) {
                        if ((nodeU.type === 'gateway' && nodeV.type === 'endpoint') ||
                            (nodeU.type === 'endpoint' && nodeV.type === 'gateway')) {
                            weight = 100; // High penalty for direct route
                        }
                    }

                    const alt = distances.get(u)! + weight;
                    if (alt < distances.get(v)!) {
                        distances.set(v, alt);
                        previous.set(v, u);
                    }
                }
            }
        }
    }

    // Reconstruct path
    const path: EntityId[] = [];
    let curr: EntityId | null = targetId;
    
    if (previous.get(targetId) === null && startId !== targetId) return null;

    while (curr !== null) {
        path.unshift(curr);
        curr = previous.get(curr)!;
    }

    return path.length >= 2 ? path : null;
}
