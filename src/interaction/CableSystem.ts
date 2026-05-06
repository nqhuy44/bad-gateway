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
        // Prevent direct link between Gateway and Endpoint
        const nodeA = this.world.nodes.get(from);
        const nodeB = this.world.nodes.get(to);
        if (nodeA && nodeB) {
            if ((nodeA.type === 'gateway' && nodeB.type === 'endpoint') ||
                (nodeA.type === 'endpoint' && nodeB.type === 'gateway')) {
                console.error('Cannot connect Gateway directly to Endpoint. Build intermediate nodes!');
                return;
            }
        }

        // Check if link already exists -> If yes, DELETE it (Toggle behavior)
        let existingLinkId: string | null = null;
        for (const [id, link] of this.world.links) {
            if ((link.fromNode === from && link.toNode === to) || 
                (link.fromNode === to && link.toNode === from)) {
                existingLinkId = id;
                break;
            }
        }

        if (existingLinkId) {
            const linkData = this.world.links.get(existingLinkId);
            this.world.history.push({ 
                type: 'remove_link', 
                linkId: existingLinkId, 
                linkData: { ...linkData } 
            });
            this.world.destroyEntity(existingLinkId);
            console.info(`CableSystem: Link removed between ${from} and ${to}`);
            return;
        }

        const linkId = this.world.createEntity();
        const linkData: any = {
            fromNode: from,
            toNode: to,
            latency: 0.1,
            bandwidth: 100,
            status: 'active'
        };
        this.world.links.set(linkId, linkData);
        this.world.history.push({ type: 'create_link', linkId: linkId });

        console.info(`CableSystem: Link created from ${from} to ${to}`);
    }

    public getPendingSourceId(): EntityId | null {
        return this.selectedSourceId;
    }

    public cancel() {
        this.selectedSourceId = null;
    }
}
