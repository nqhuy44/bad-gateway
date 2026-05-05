import type { NodeComponent, NodeType } from './components/NodeComponent';
import type { ParticleComponent } from './components/ParticleComponent';
import type { LinkComponent } from './components/LinkComponent';
import { TrafficSystem } from './systems/TrafficSystem';
import { RoutingSystem } from './systems/RoutingSystem';
import { EconomySystem } from './systems/EconomySystem';
import { OverloadSystem } from './systems/OverloadSystem';

export type EntityId = string;

export class World {
    private lastTickTime: number = 0;
    private tickRate: number = 60; 
    public isPaused: boolean = false;

    // ECS Storage
    private entities: Set<EntityId> = new Set();
    private nextId: number = 0;

    public nodes: Map<EntityId, NodeComponent> = new Map();
    public particles: Map<EntityId, ParticleComponent> = new Map();
    public links: Map<EntityId, LinkComponent> = new Map();

    // Global Stats
    public budget: number = 300; // Starting budget for Level 1
    public reputation: number = 0;
    public deliveredCount: number = 0;
    public droppedCount: number = 0;
    public rps: number = 0; // Requests per second (current)

    constructor() {
        console.info('Simulation: ECS World initialized');
        this.setupTestNodes();
    }

    private setupTestNodes() {
        const gwId = this.createEntity();
        this.nodes.set(gwId, {
            type: 'gateway',
            gridX: 0,
            gridY: 5,
            capacity: 1000,
            burnRate: 0,
            currentLoad: 0,
            health: 100,
            isActive: true
        });

        const epId = this.createEntity();
        this.nodes.set(epId, {
            type: 'endpoint',
            gridX: 9,
            gridY: 5,
            capacity: 1000,
            burnRate: 0,
            currentLoad: 0,
            health: 100,
            isActive: true
        });

        // Create Default Link
        const linkId = this.createEntity();
        this.links.set(linkId, {
            fromNode: gwId,
            toNode: epId,
            latency: 0.1,
            bandwidth: 100,
            status: 'active'
        });
    }

    public createEntity(): EntityId {
        const id = `ent_${this.nextId++}`;
        this.entities.add(id);
        return id;
    }

    public destroyEntity(id: EntityId) {
        this.entities.delete(id);
        this.nodes.delete(id);
        this.particles.delete(id);
        this.links.delete(id);
        
        // Also cleanup links that reference this node
        for (const [linkId, link] of this.links) {
            if (link.fromNode === id || link.toNode === id) {
                this.links.delete(linkId);
                this.entities.delete(linkId);
            }
        }
    }

    public start() {
        this.lastTickTime = performance.now();
        this.runLoop();
    }

    private runLoop() {
        if (this.isPaused) return;

        const now = performance.now();
        const dt = (now - this.lastTickTime) / 1000;

        if (dt >= 1 / this.tickRate) {
            this.tick(dt);
            this.lastTickTime = now;
        }

        requestAnimationFrame(() => this.runLoop());
    }

    private tick(dt: number) {
        TrafficSystem.update(this, dt);
        RoutingSystem.update(this, dt);
        EconomySystem.update(this, dt);
        OverloadSystem.update(this, dt);
    }

    public setPaused(paused: boolean) {
        this.isPaused = paused;
        if (!paused) {
            this.lastTickTime = performance.now();
            this.runLoop();
        }
    }
}
