export type ParticleType = 'normal' | 'malicious';

export interface ParticleComponent {
    type: ParticleType;
    originNodeId: string;
    lastNodeId: string; // The node we just left
    nextNodeId: string; // The node we are moving towards
    progress: number; // 0 to 1 along the current link
    speed: number;
    ttl: number; // Time to live (max hops)
    lifetime: number; // Seconds remaining before timeout
    targetNodeId?: string;
}
