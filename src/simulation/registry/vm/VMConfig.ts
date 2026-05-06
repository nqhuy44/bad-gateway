export type VMTier = 'nano' | 'small' | 'medium' | 'large';

export interface VMTierConfig {
    name: string;
    capacity: number; // req/s
    burnRate: number; // $/s
    latency: number; // ms
    visuals: {
        scale: [number, number, number];
        glowIntensity: number;
    };
}

export const VM_TIERS: Record<VMTier, VMTierConfig> = {
    nano: {
        name: 'Nano VM',
        capacity: 30,
        burnRate: 0.75,
        latency: 20,
        visuals: {
            scale: [0.6, 0.2, 0.6],
            glowIntensity: 0.3
        }
    },
    small: {
        name: 'Small VM',
        capacity: 100,
        burnRate: 1.50,
        latency: 15,
        visuals: {
            scale: [0.7, 0.4, 0.7],
            glowIntensity: 0.6
        }
    },
    medium: {
        name: 'Medium VM',
        capacity: 250,
        burnRate: 3.25,
        latency: 10,
        visuals: {
            scale: [0.8, 0.6, 0.8],
            glowIntensity: 1.0
        }
    },
    large: {
        name: 'Large VM',
        capacity: 500,
        burnRate: 7.50,
        latency: 5,
        visuals: {
            scale: [1.0, 0.8, 1.0],
            glowIntensity: 1.8
        }
    }
};
