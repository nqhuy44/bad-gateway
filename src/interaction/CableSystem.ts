import type { World, EntityId } from '../simulation/World';

export class CableSystem {
    private world: World;
    private selectedSourceId: EntityId | null = null;

    constructor(world: World) {
        this.world = world;
    }

    public handleNodeClick(nodeId: EntityId) {
        if (!this.selectedSourceId) {
            // Select source
            this.selectedSourceId = nodeId;
            console.info(`CableSystem: Source selected: ${nodeId}`);
        } else {
            // Target selected
            if (this.selectedSourceId === nodeId) {
                this.selectedSourceId = null; // Deselect
                return;
            }

            this.createLink(this.selectedSourceId, nodeId);
            this.selectedSourceId = null; // Reset
        }
    }

    private createLink(from: EntityId, to: EntityId) {
        // Check if link already exists
        for (const link of this.world.links.values()) {
            if ((link.fromNode === from && link.toNode === to) || 
                (link.fromNode === to && link.toNode === from)) {
                console.warn('Link already exists between these nodes.');
                return;
            }
        }

        const linkId = this.world.createEntity();
        this.world.links.set(linkId, {
            fromNode: from,
            toNode: to,
            latency: 0.1,
            bandwidth: 100,
            status: 'active'
        });

        console.info(`CableSystem: Link created from ${from} to ${to}`);
    }

    public getPendingSourceId(): EntityId | null {
        return this.selectedSourceId;
    }

    public cancel() {
        this.selectedSourceId = null;
    }
}
