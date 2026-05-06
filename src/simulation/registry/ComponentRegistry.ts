import * as pc from 'playcanvas';
import { VMVisuals } from './vm/VMVisuals';
import { LBVisuals } from './load-balancer/LBVisuals';
import { FWVisuals } from './firewall/FWVisuals';

export class ComponentRegistry {
    static createVisualEntity(app: pc.Application, node: any): pc.Entity | null {
        if (node.type.startsWith('vm_')) {
            return VMVisuals.createEntity(app, node);
        }
        if (node.type === 'load_balancer') {
            return LBVisuals.createEntity(app, node);
        }
        if (node.type === 'firewall') {
            return FWVisuals.createEntity(app, node);
        }
        // Fallback for other types or implement them similarly
        return null;
    }

    static updateVisualEntity(entity: pc.Entity, node: any, dt: number, basePos: pc.Vec3) {
        if (node.type.startsWith('vm_')) {
            VMVisuals.update(entity, node, dt, basePos);
        } else if (node.type === 'load_balancer') {
            LBVisuals.update(entity, node, dt, basePos);
        } else if (node.type === 'firewall') {
            FWVisuals.update(entity, node, dt, basePos);
        }
    }
    // Add other components here...
}
