import { World } from '../World';
import type { EntityId } from '../World';

export function findPath(world: World, startId: EntityId, targetId: EntityId): EntityId[] | null {
    const queue: [EntityId, EntityId[]][] = [[startId, [startId]]];
    const visited = new Set<EntityId>();
    visited.add(startId);

    while (queue.length > 0) {
        const [currentId, path] = queue.shift()!;

        if (currentId === targetId) {
            return path;
        }

        // Find neighbors through links
        for (const link of world.links.values()) {
            let neighborId: EntityId | null = null;
            if (link.fromNode === currentId) neighborId = link.toNode;
            else if (link.toNode === currentId) neighborId = link.fromNode;

            if (neighborId && !visited.has(neighborId)) {
                // Check if neighbor node is active
                const node = world.nodes.get(neighborId);
                if (node && node.isActive) {
                    visited.add(neighborId);
                    queue.push([neighborId, [...path, neighborId]]);
                }
            }
        }
    }

    return null;
}
