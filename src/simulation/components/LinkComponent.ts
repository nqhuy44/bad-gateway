import type { EntityId } from '../World';

export type LinkStatus = 'active' | 'congested' | 'down';

export interface LinkComponent {
    fromNode: EntityId;
    toNode: EntityId;
    latency: number; // in seconds
    bandwidth: number; // in packets per second
    status: LinkStatus;
}
