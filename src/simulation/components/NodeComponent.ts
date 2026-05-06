export type NodeType = 
    | 'gateway' 
    | 'endpoint' 
    | 'vm_nano' 
    | 'vm_small' 
    | 'vm_medium' 
    | 'vm_large' 
    | 'load_balancer' 
    | 'firewall' 
    | 'cache';

export interface NodeComponent {
    type: NodeType;
    gridX: number;
    gridY: number;
    capacity: number; // req/s
    currentLoad: number; // current req/s being processed
    health: number; // 0-100
    isActive: boolean;
    burnRate: number; // $/s
    routingCounter?: number; // Used for Round Robin
}
