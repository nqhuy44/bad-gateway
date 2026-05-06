import { World } from '../simulation/World';
import type { NodeType } from '../simulation/components/NodeComponent';
import { createVMComponent } from '../simulation/registry/vm';
import { createLoadBalancerComponent } from '../simulation/registry/load-balancer';
import { createFirewallComponent } from '../simulation/registry/firewall';

export class BuildSystem {
    private world: World;

    constructor(world: World) {
        this.world = world;
    }

    public placeNode(type: NodeType, gridX: number, gridY: number) {
        // Boundary check (20x20 grid)
        if (gridX < 0 || gridX >= 20 || gridY < 0 || gridY >= 20) {
            console.warn(`Position ${gridX},${gridY} is outside the grid.`);
            return null;
        }

        // Check if tile is occupied
        for (const node of this.world.nodes.values()) {
            if (node.gridX === gridX && node.gridY === gridY) {
                console.warn(`Tile ${gridX},${gridY} is already occupied.`);
                return null;
            }
        }

        const nodeId = this.world.createEntity();
        let nodeData: any;

        if (type.startsWith('vm_')) {
            const tier = type.replace('vm_', '') as any;
            nodeData = createVMComponent(tier, gridX, gridY);
        } else if (type === 'load_balancer') {
            nodeData = createLoadBalancerComponent(gridX, gridY);
        } else if (type === 'firewall') {
            nodeData = createFirewallComponent(gridX, gridY);
        } else {
            // Default fallback
            nodeData = {
                type: type,
                gridX: gridX,
                gridY: gridY,
                capacity: 100,
                burnRate: 0,
                currentLoad: 0,
                health: 100,
                isActive: true
            };
        }

        this.world.nodes.set(nodeId, nodeData);
        this.world.history.push({ type: 'place_node', nodeId: nodeId });

        console.info(`BuildSystem: Placed ${type} at ${gridX},${gridY}`);
        return nodeId;
    }

    public removeNodeAt(gridX: number, gridZ: number) {
        let nodeIdToRemove: string | null = null;
        for (const [id, node] of this.world.nodes) {
            if (node.gridX === gridX && node.gridY === gridZ) {
                // Prevent removing Gateway and Endpoint
                if (node.type === 'gateway' || node.type === 'endpoint') {
                    console.warn('Cannot remove fixed nodes.');
                    return;
                }
                nodeIdToRemove = id;
                break;
            }
        }

        if (nodeIdToRemove) {
            const nodeData = this.world.nodes.get(nodeIdToRemove);
            
            // Collect links connected to this node before destruction
            const connectedLinks: any[] = [];
            for (const [id, link] of this.world.links) {
                if (link.fromNode === nodeIdToRemove || link.toNode === nodeIdToRemove) {
                    connectedLinks.push({ id, data: { ...link } });
                }
            }

            this.world.history.push({ 
                type: 'remove_node', 
                nodeId: nodeIdToRemove, 
                nodeData: { ...nodeData },
                links: connectedLinks
            });

            this.world.destroyEntity(nodeIdToRemove);
            console.info(`BuildSystem: Removed node at ${gridX},${gridZ}`);
        }
    }
}
