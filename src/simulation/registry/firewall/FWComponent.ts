import type { NodeComponent } from '../../components/NodeComponent';
import { FW_CONFIG } from './FWConfig';

export interface FirewallComponent extends NodeComponent {}

export function createFirewallComponent(gridX: number, gridY: number): FirewallComponent {
    return {
        type: 'firewall',
        gridX,
        gridY,
        capacity: FW_CONFIG.capacity,
        currentLoad: 0,
        health: 100,
        isActive: true,
        burnRate: FW_CONFIG.burnRate
    };
}
