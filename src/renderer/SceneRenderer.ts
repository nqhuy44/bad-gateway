import * as pc from 'playcanvas';
import { ComponentRegistry } from '../simulation/registry/ComponentRegistry';

export class SceneRenderer {
    private app: pc.Application;
    private cameraEntity: pc.Entity;
    private gridEntities: pc.Entity[] = [];
    private nodeEntities: Map<string, pc.Entity> = new Map();
    private linkEntities: Map<string, pc.Entity> = new Map();
    private particleEntities: Map<string, pc.Entity> = new Map();
    private pendingCableEntity: pc.Entity | null = null;

    private onTileClick: (x: number, z: number) => void;

    public mouseGridX: number = 0;
    public mouseGridZ: number = 0;
    private gridWidth: number = 20;
    private gridHeight: number = 20;
    private hoveredTile: { x: number, z: number } | null = null;

    constructor(canvas: HTMLCanvasElement, onTileClick: (x: number, z: number) => void) {
        this.app = new pc.Application(canvas, {
            mouse: new pc.Mouse(canvas),
            touch: new pc.TouchDevice(canvas),
            keyboard: new pc.Keyboard(window)
        });

        this.app.start();
        this.app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
        this.app.setCanvasResolution(pc.RESOLUTION_AUTO);

        this.onTileClick = onTileClick;
        this.cameraEntity = new pc.Entity('Camera');

        this.setupScene();
        this.createGrid(this.gridWidth, this.gridHeight);

        // Listen for mouse move to track grid position
        if (this.app.mouse) {
            this.app.mouse.on(pc.EVENT_MOUSEMOVE, (e: pc.MouseEvent) => {
                const hit = this.raycast(e.x, e.y);
                if (hit) {
                    const offset = {
                        x: (this.gridWidth - 1) / 2,
                        z: (this.gridHeight - 1) / 2
                    };

                    const gridX = Math.round(hit.x + offset.x);
                    const gridZ = Math.round(hit.z + offset.z);
                    
                    this.mouseGridX = gridX;
                    this.mouseGridZ = gridZ;
                    this.hoveredTile = { x: gridX, z: gridZ };
                    this.updateGridHighlight();
                } else {
                    this.hoveredTile = null;
                    this.updateGridHighlight();
                }
            });

            this.app.mouse.on(pc.EVENT_MOUSEDOWN, (e: pc.MouseEvent) => {
                if (e.button === pc.MOUSEBUTTON_LEFT && this.hoveredTile) {
                    this.onTileClick(this.hoveredTile.x, this.hoveredTile.z);
                }
            });
        }

        window.addEventListener('resize', () => this.app.resizeCanvas());
        console.info('Renderer: PlayCanvas initialized');
    }

    private raycast(screenX: number, screenY: number): pc.Vec3 | null {
        if (!this.cameraEntity || !this.cameraEntity.camera) return null;
        const from = this.cameraEntity.camera.screenToWorld(screenX, screenY, this.cameraEntity.camera.nearClip);
        const to = this.cameraEntity.camera.screenToWorld(screenX, screenY, this.cameraEntity.camera.farClip);

        const dir = new pc.Vec3().sub2(to, from).normalize();
        if (Math.abs(dir.y) < 0.0001) return null;
        
        const t = -from.y / dir.y;
        if (t < 0) return null;

        const hit = new pc.Vec3().copy(from).add(dir.mulScalar(t));
        return hit;
    }

    private setupScene() {
        const light = new pc.Entity('Light');
        light.addComponent('light', {
            type: 'directional',
            color: new pc.Color(1, 1, 1),
            castShadows: false
        });
        light.setEulerAngles(45, 45, 0);
        this.app.root.addChild(light);

        this.cameraEntity.addComponent('camera', {
            clearColor: new pc.Color(0.04, 0.04, 0.08)
        });
        
        this.cameraEntity.setLocalPosition(20, 20, -20);
        this.cameraEntity.lookAt(0, 0, 0);
        this.app.root.addChild(this.cameraEntity);
    }

    private createGrid(width: number, height: number) {
        const offset = {
            x: (width - 1) / 2,
            z: (height - 1) / 2
        };

        for (let x = 0; x < width; x++) {
            for (let z = 0; z < height; z++) {
                const material = new pc.StandardMaterial();
                material.diffuse = new pc.Color(0.06, 0.06, 0.12);
                material.emissive = new pc.Color(0.1, 0.1, 0.15);
                material.update();

                const tile = new pc.Entity(`Tile_${x}_${z}`);
                tile.addComponent('render', { type: 'box' });
                tile.setLocalScale(0.95, 0.1, 0.95);
                tile.setLocalPosition(x - offset.x, -0.05, z - offset.z);
                tile.render!.meshInstances[0].material = material;
                
                this.app.root.addChild(tile);
                this.gridEntities.push(tile);
            }
        }
    }

    private updateGridHighlight() {
        this.gridEntities.forEach((entity, index) => {
            const x = Math.floor(index / this.gridHeight);
            const z = index % this.gridHeight;
            
            const isHovered = this.hoveredTile && this.hoveredTile.x === x && this.hoveredTile.z === z;
            const material = entity.render!.meshInstances[0].material as pc.StandardMaterial;
            
            if (isHovered) {
                material.emissive = new pc.Color(0, 0.5, 0.5);
            } else {
                material.emissive = new pc.Color(0.1, 0.1, 0.15);
            }
            material.update();
        });
    }

    public update(world: any, dt: number, interactionState?: { pendingSourceId: string | null, mouseGridX: number, mouseGridZ: number }) {
        // 1. Sync Nodes
        const nodesToRemove: string[] = [];
        for (const [id, entity] of this.nodeEntities) {
            if (!world.nodes.has(id)) {
                nodesToRemove.push(id);
            }
        }
        for (const id of nodesToRemove) {
            const entity = this.nodeEntities.get(id);
            if (entity) {
                entity.destroy();
                this.nodeEntities.delete(id);
            }
        }

        for (const [id, node] of world.nodes) {
            let entity = this.nodeEntities.get(id);
            if (!entity) {
                entity = this.createNodeEntity(id, node);
            }
            const isPendingSource = interactionState?.pendingSourceId === id;
            this.updateNodeEntity(entity, node, dt, isPendingSource);
        }

        // 2. Sync Links
        const linksToRemove: string[] = [];
        for (const [id, entity] of this.linkEntities) {
            if (!world.links.has(id)) {
                linksToRemove.push(id);
            }
        }
        for (const id of linksToRemove) {
            const entity = this.linkEntities.get(id);
            if (entity) {
                entity.destroy();
                this.linkEntities.delete(id);
            }
        }

        for (const [id, link] of world.links) {
            if (!this.linkEntities.has(id)) {
                this.createLinkEntity(id, link, world);
            } else {
                this.updateLinkEntity(this.linkEntities.get(id)!, link, world);
            }
        }

        // 3. Sync Particles
        const particlesToRemove: string[] = [];
        for (const [id, entity] of this.particleEntities) {
            if (!world.particles.has(id)) {
                particlesToRemove.push(id);
            }
        }
        for (const id of particlesToRemove) {
            const entity = this.particleEntities.get(id);
            if (entity) {
                entity.destroy();
                this.particleEntities.delete(id);
            }
        }

        let particleIndex = 0;
        const skipFactor = Math.max(1, Math.ceil(world.trafficScale / 10)); // Draw 1/N particles

        for (const [id, particle] of world.particles) {
            particleIndex++;
            
            // Visual Sampling: Skip rendering if we exceed the budget for this scale
            if (particleIndex % skipFactor !== 0) {
                if (this.particleEntities.has(id)) {
                    this.particleEntities.get(id)!.destroy();
                    this.particleEntities.delete(id);
                }
                continue;
            }

            let entity = this.particleEntities.get(id);
            if (!entity) {
                entity = this.createParticleEntity(id, particle);
            }

            const fromNodeId = particle.lastNodeId;
            const toNodeId = particle.nextNodeId;
            
            const fromNode = world.nodes.get(fromNodeId);
            const toNode = world.nodes.get(toNodeId);

            if (fromNode && toNode) {
                const startPos = this.getGridPosition(fromNode.gridX, fromNode.gridY);
                const endPos = this.getGridPosition(toNode.gridX, toNode.gridY);
                
                startPos.y = 0.3;
                endPos.y = 0.3;

                const currentPos = new pc.Vec3().lerp(startPos, endPos, particle.progress);
                entity.setLocalPosition(currentPos);

                // Rotate and Pulse the Diamond
                const rotationSpeed = 200;
                const time = performance.now() * 0.001;
                entity.rotateLocal(rotationSpeed * dt, rotationSpeed * dt, rotationSpeed * dt);

                if (entity.render) {
                    const mat = entity.render.meshInstances[0].material as pc.StandardMaterial;
                    const pulse = (Math.sin(time * 15) + 1) * 0.5;
                    mat.emissiveIntensity = 2.0 + pulse * 6.0; // High intensity shimmer
                    mat.update();
                }
            }
        }

        // 4. Pending Cable
        if (interactionState?.pendingSourceId) {
            this.renderPendingCable(interactionState, world);
        } else if (this.pendingCableEntity) {
            this.pendingCableEntity.enabled = false;
        }
    }

    private renderPendingCable(state: any, world: any) {
        if (!this.pendingCableEntity) {
            this.pendingCableEntity = new pc.Entity('pending-cable');
            this.pendingCableEntity.addComponent('render', { type: 'box' });
            const mat = new pc.StandardMaterial();
            mat.emissive = new pc.Color(1, 1, 0);
            mat.opacity = 0.5;
            mat.blendType = pc.BLEND_NORMAL;
            mat.update();
            this.pendingCableEntity.render!.meshInstances[0].material = mat;
            this.app.root.addChild(this.pendingCableEntity);
        }

        this.pendingCableEntity.enabled = true;
        const sourceNode = world.nodes.get(state.pendingSourceId);
        if (!sourceNode) return;

        const start = this.getGridPosition(sourceNode.gridX, sourceNode.gridY);
        const end = this.getGridPosition(state.mouseGridX, state.mouseGridZ);
        
        this.updateLinkTransform(this.pendingCableEntity, start, end, 0.05, world.rps);
    }

    private createLinkEntity(id: string, link: any, world: any) {
        const entity = new pc.Entity(id);
        entity.addComponent('render', { type: 'box' });

        const material = new pc.StandardMaterial();
        material.diffuse = new pc.Color(0, 0, 0);
        material.emissive = new pc.Color(0, 0.8, 1);
        material.useLighting = false;
        material.update();
        entity.render!.meshInstances[0].material = material;

        this.app.root.addChild(entity);
        this.linkEntities.set(id, entity);
        this.updateLinkEntity(entity, link, world);
    }

    private updateLinkEntity(entity: pc.Entity, link: any, world: any) {
        const fromNode = world.nodes.get(link.fromNode);
        const toNode = world.nodes.get(link.toNode);
        if (!fromNode || !toNode) return;

        const start = this.getGridPosition(fromNode.gridX, fromNode.gridY);
        const end = this.getGridPosition(toNode.gridX, toNode.gridY);
        this.updateLinkTransform(entity, start, end, 0.05, world.rps);
    }

    private updateLinkTransform(entity: pc.Entity, start: pc.Vec3, end: pc.Vec3, thickness: number, worldRps: number = 0) {
        const center = new pc.Vec3().add2(start, end).mulScalar(0.5);
        center.y = 0.2; 
        const diff = new pc.Vec3().sub2(end, start);
        const distance = diff.length();

        entity.setLocalPosition(center.x, center.y, center.z);
        entity.lookAt(end.x, 0.2, end.z);
        entity.setLocalScale(thickness, thickness, distance);

        // Transmission Pulse Effect - Scales with world traffic
        if (entity.render) {
            const mat = entity.render.meshInstances[0].material as pc.StandardMaterial;
            // Higher RPS = Faster pulse
            const speed = 0.005 + (worldRps / 1000) * 0.05;
            const pulse = (Math.sin(performance.now() * speed) + 1) * 0.5;
            
            // Brighter glow at high RPS
            const baseIntensity = 0.5 + (worldRps / 500) * 2.0;
            mat.emissiveIntensity = baseIntensity + pulse * 2.0;
            mat.update();
        }
    }

    private getNodeVisuals(type: string): { color: pc.Color, scale: pc.Vec3, intensity: number } {
        const vmColor = new pc.Color(0, 0.95, 1);
        switch (type) {
            case 'gateway':
                return { color: new pc.Color(1, 1, 1), scale: new pc.Vec3(0.8, 0.4, 0.8), intensity: 0.5 };
            case 'endpoint':
                return { color: new pc.Color(0.2, 0.2, 0.2), scale: new pc.Vec3(0.8, 0.2, 0.8), intensity: 0.1 };
            case 'vm_nano':
                return { color: vmColor, scale: new pc.Vec3(0.4, 0.3, 0.4), intensity: 0.2 };
            case 'vm_small':
                return { color: vmColor, scale: new pc.Vec3(0.6, 0.5, 0.6), intensity: 0.5 };
            case 'vm_medium':
                return { color: vmColor, scale: new pc.Vec3(0.7, 0.8, 0.7), intensity: 0.8 };
            case 'vm_large':
                return { color: vmColor, scale: new pc.Vec3(0.9, 1.2, 0.9), intensity: 1.5 };
            case 'load_balancer':
                return { color: new pc.Color(1, 0.8, 0), scale: new pc.Vec3(0.7, 0.3, 0.7), intensity: 0.5 };
            case 'firewall':
                return { color: new pc.Color(1, 0.2, 0), scale: new pc.Vec3(0.8, 0.6, 0.2), intensity: 0.5 };
            default:
                return { color: new pc.Color(0.5, 0.5, 0.5), scale: new pc.Vec3(0.5, 0.5, 0.5), intensity: 0.1 };
        }
    }

    private createNodeEntity(id: string, node: any) {
        // Try modular registry first
        let entity = ComponentRegistry.createVisualEntity(this.app, node);

        if (!entity) {
            // Fallback to legacy logic
            entity = new pc.Entity(id);
            const visuals = this.getNodeVisuals(node.type);
            entity.addComponent('render', { type: 'box' });
            const material = new pc.StandardMaterial();
            material.diffuse = visuals.color;
            material.emissive = visuals.color.clone().mulScalar(visuals.intensity);
            material.update();
            entity.render!.meshInstances[0].material = material;
            entity.setLocalScale(visuals.scale);
        } else {
            entity.name = id;
        }

        const visuals = this.getNodeVisuals(node.type);
        const pos = this.getGridPosition(node.gridX, node.gridY);
        entity.setLocalPosition(pos.x, visuals.scale.y * 0.5, pos.z);
        
        this.app.root.addChild(entity);
        this.nodeEntities.set(id, entity);
        return entity;
    }

    private updateNodeEntity(entity: pc.Entity, node: any, dt: number, isPendingSource: boolean = false) {
        const pos = this.getGridPosition(node.gridX, node.gridY);
        ComponentRegistry.updateVisualEntity(entity, node, dt, pos);

        if (!node.type.startsWith('vm_')) {
            // Fallback for non-modular nodes
            if (!entity.render) return;
            const material = entity.render.meshInstances[0].material as pc.StandardMaterial;
            const loadFactor = node.currentLoad / node.capacity;
            const visuals = this.getNodeVisuals(node.type);
            let targetColor = visuals.color;

            if (!node.isActive) targetColor = new pc.Color(0.2, 0.2, 0.2);
            else if (isPendingSource) targetColor = new pc.Color(1, 1, 0);
            else if (loadFactor >= 0.85) {
                targetColor = new pc.Color(1, 0, 0);
                const shake = Math.sin(performance.now() * 0.05) * 0.05;
                const pos = this.getGridPosition(node.gridX, node.gridY);
                entity.setLocalPosition(pos.x + shake, visuals.scale.y * 0.5, pos.z + shake);
            } else if (loadFactor >= 0.6) targetColor = new pc.Color(1, 0.6, 0);

            material.emissive.lerp(material.emissive, targetColor, dt * 5);
            material.diffuse.lerp(material.diffuse, targetColor, dt * 5);
            material.update();
        }
    }

    private createParticleEntity(id: string, particle: any) {
        const entity = new pc.Entity(id);
        
        // Use a box but rotated 45 degrees to look like a diamond/prism
        entity.addComponent('render', { type: 'box' });
        
        const material = new pc.StandardMaterial();
        const isMalicious = particle.type === 'malicious';
        
        material.emissive = isMalicious ? new pc.Color(1, 0, 0) : new pc.Color(0, 0.9, 1);
        material.diffuse = new pc.Color(0, 0, 0); // Black diffuse for pure emissive look
        material.useLighting = true;
        material.update();
        
        entity.render!.meshInstances[0].material = material;
        entity.setLocalScale(0.12, 0.12, 0.12);
        entity.setLocalEulerAngles(45, 45, 45); // Diamond shape
        
        this.app.root.addChild(entity);
        this.particleEntities.set(id, entity);
        return entity;
    }

    private getGridPosition(gridX: number, gridY: number) {
        const offset = {
            x: (this.gridWidth - 1) / 2,
            z: (this.gridHeight - 1) / 2
        };
        return new pc.Vec3(gridX - offset.x, 0, gridY - offset.z);
    }
}
