import type { NodeComponent } from '../../components/NodeComponent';
import { LB_CONFIG } from './LBConfig';

export interface LoadBalancerComponent extends NodeComponent {
    routingCounter: number;
}

export function createLoadBalancerComponent(gridX: number, gridY: number): LoadBalancerComponent {
    return {
        type: 'load_balancer',
        gridX,
        gridY,
        capacity: LB_CONFIG.capacity,
        currentLoad: 0,
        health: 100,
        isActive: true,
        burnRate: LB_CONFIG.burnRate,
        routingCounter: 0
    };
}
