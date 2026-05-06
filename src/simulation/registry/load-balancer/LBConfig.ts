export interface LoadBalancerConfig {
    name: string;
    capacity: number;
    burnRate: number;
    visuals: {
        glowIntensity: number;
    };
}

export const LB_CONFIG: LoadBalancerConfig = {
    name: 'Standard Load Balancer',
    capacity: 1000,
    burnRate: 2.50,
    visuals: {
        glowIntensity: 0.8
    }
};
