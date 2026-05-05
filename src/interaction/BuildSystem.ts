import { World } from '../simulation/World';
import type { NodeType } from '../simulation/components/NodeComponent';

export class BuildSystem {
    private world: World;

    constructor(world: World) {
        this.world = world;
    }

    public placeNode(type: NodeType, gridX: number, gridZ: number) {
        // Check if tile is occupied
        for (const node of this.world.nodes.values()) {
            if (node.gridX === gridX && node.gridY === gridZ) {
                console.warn(`Tile ${gridX},${gridZ} is already occupied.`);
                return null;
            }
        }

        const nodeId = this.world.createEntity();
        this.world.nodes.set(nodeId, {
            type: type,
            gridX: gridX,
            gridY: gridZ,
            capacity: this.getDefaultCapacity(type),
            burnRate: this.getDefaultBurnRate(type),
            currentLoad: 0,
            health: 100,
            isActive: true
        });

        console.info(`BuildSystem: Placed ${type} at ${gridX},${gridZ}`);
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
            this.world.destroyEntity(nodeIdToRemove);
            console.info(`BuildSystem: Removed node at ${gridX},${gridZ}`);
        }
    }

    private getDefaultCapacity(type: NodeType): number {
        switch (type) {
            case 'vm_nano': return 50;
            case 'vm_small': return 150;
            case 'vm_medium': return 400;
            case 'vm_large': return 1000;
            case 'load_balancer': return 10000; // Effectively unlimited
            case 'firewall': return 10000;
            case 'cache': return 200;
            default: return 100;
        }
    }

    private getDefaultBurnRate(type: NodeType): number {
        switch (type) {
            case 'vm_nano': return 0.50;
            case 'vm_small': return 1.20;
            case 'vm_medium': return 2.80;
            case 'vm_large': return 6.00;
            case 'load_balancer': return 0.30;
            case 'firewall': return 0.20;
            case 'cache': return 0.40;
            default: return 0;
        }
    }
}
