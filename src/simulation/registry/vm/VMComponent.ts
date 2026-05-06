import type { NodeComponent } from '../../components/NodeComponent';
import { VM_TIERS, type VMTier } from './VMConfig';

export interface VMComponent extends NodeComponent {
    tier: VMTier;
    processedTotal: number;
    droppedTotal: number;
}

export function createVMComponent(tier: VMTier, gridX: number, gridY: number): VMComponent {
    const config = VM_TIERS[tier];
    return {
        type: `vm_${tier}` as any, // Legacy type support
        tier,
        gridX,
        gridY,
        capacity: config.capacity,
        currentLoad: 0,
        health: 100,
        isActive: true,
        burnRate: config.burnRate,
        processedTotal: 0,
        droppedTotal: 0
    };
}
