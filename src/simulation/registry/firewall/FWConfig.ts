export interface FirewallConfig {
    name: string;
    capacity: number;
    burnRate: number;
    visuals: {
        glowIntensity: number;
    };
}

export const FW_CONFIG: FirewallConfig = {
    name: 'Advanced Firewall',
    capacity: 2000,
    burnRate: 3.50,
    visuals: {
        glowIntensity: 1.2
    }
};
