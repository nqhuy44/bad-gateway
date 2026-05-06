import type { NodeComponent, NodeType } from './components/NodeComponent';
import type { ParticleComponent } from './components/ParticleComponent';
import type { LinkComponent } from './components/LinkComponent';
import { TrafficSystem } from './systems/TrafficSystem';
import { RoutingSystem } from './systems/RoutingSystem';
import { EconomySystem } from './systems/EconomySystem';
import { OverloadSystem } from './systems/OverloadSystem';
import { createVMComponent } from './registry/vm/VMComponent';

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
    public budget: number = 300; 
    public reputation: number = 0;
    public deliveredCount: number = 0;
    public droppedCount: number = 0;
    public deliveryCounter: number = 0; // Tracks block of 100 for reputation
    public rps: number = 0; 
    public trafficScale: number = 1.0;
    public currentBurnRate: number = 0; // Cost per second
    public isGameOver: boolean = false;
    public history: any[] = [];

    constructor() {
        console.info('Simulation: ECS World initialized');
        this.setupInitialState();
    }

    private setupInitialState() {
        const gwId = this.createEntity();
        this.nodes.set(gwId, {
            type: 'gateway',
            gridX: 0,
            gridY: 10,
            capacity: 1000,
            burnRate: 0,
            currentLoad: 0,
            health: 100,
            isActive: true
        });

        const epId = this.createEntity();
        this.nodes.set(epId, {
            type: 'endpoint',
            gridX: 19,
            gridY: 10,
            capacity: 1000,
            burnRate: 0,
            currentLoad: 0,
            health: 100,
            isActive: true
        });
    }

    public reset() {
        this.entities.clear();
        this.nodes.clear();
        this.particles.clear();
        this.links.clear();
        this.nextId = 0;
        
        this.budget = 300;
        this.reputation = 0;
        this.deliveredCount = 0;
        this.droppedCount = 0;
        this.rps = 0;
        
        this.setupInitialState();
        this.history = [];
        this.trafficScale = 1.0;
        console.info('Simulation: World Reset');
    }

    public undo() {
        const action = this.history.pop();
        if (!action) return;

        console.info(`Simulation: Undoing ${action.type}`);

        switch (action.type) {
            case 'place_node':
                this.destroyEntity(action.nodeId);
                break;
            case 'remove_node':
                // Restore node
                this.nodes.set(action.nodeId, action.nodeData);
                this.entities.add(action.nodeId);
                // Restore its links
                for (const link of action.links) {
                    this.links.set(link.id, link.data);
                    this.entities.add(link.id);
                }
                break;
            case 'create_link':
                this.destroyEntity(action.linkId);
                break;
            case 'remove_link':
                this.links.set(action.linkId, action.linkData);
                this.entities.add(action.linkId);
                break;
        }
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
        
        // Collect links to remove first to avoid mutation during iteration
        const linksToRemove: string[] = [];
        for (const [linkId, link] of this.links) {
            if (link.fromNode === id || link.toNode === id) {
                linksToRemove.push(linkId);
            }
        }
        
        for (const linkId of linksToRemove) {
            this.links.delete(linkId);
            this.entities.delete(linkId);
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
