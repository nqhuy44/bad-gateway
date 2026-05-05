export type ParticleType = 'normal' | 'malicious';

export interface ParticleComponent {
    type: ParticleType;
    originNodeId: string;
    targetNodeId: string;
    path: string[]; // List of Node IDs including origin and target
    currentHopIndex: number; // Which node we are moving TOWARDS
    progress: number; // 0 to 1 along the current link
    speed: number;
}
