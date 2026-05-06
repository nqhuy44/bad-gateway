import * as pc from 'playcanvas';

export class LBVisuals {
    static createEntity(app: pc.Application, node: any): pc.Entity {
        const entity = new pc.Entity(`LB_${node.gridX}_${node.gridY}`);

        // 1. BASE PLATFORM
        const base = new pc.Entity('Base');
        base.addComponent('render', { type: 'cylinder' });
        const baseMat = new pc.StandardMaterial();
        baseMat.diffuse = new pc.Color(0.2, 0.2, 0.1);
        baseMat.emissive = new pc.Color(1, 0.8, 0);
        baseMat.emissiveIntensity = 0.5;
        baseMat.update();
        base.render!.meshInstances[0].material = baseMat;
        base.setLocalScale(0.8, 0.1, 0.8);
        entity.addChild(base);

        // 2. ROTATING RINGS (Distribution representation)
        for (let i = 0; i < 2; i++) {
            const ring = new pc.Entity(`Ring_${i}`);
            ring.addComponent('render', { type: 'cylinder' });
            const ringMat = new pc.StandardMaterial();
            ringMat.emissive = new pc.Color(1, 0.8, 0);
            ringMat.opacity = 0.6;
            ringMat.blendType = pc.BLEND_NORMAL;
            ringMat.update();
            ring.render!.meshInstances[0].material = ringMat;
            
            ring.setLocalScale(0.6 - i * 0.2, 0.05, 0.6 - i * 0.2);
            ring.setLocalPosition(0, 0.15 + i * 0.1, 0);
            entity.addChild(ring);
        }

        // 3. CENTRAL HUB
        const hub = new pc.Entity('Hub');
        hub.addComponent('render', { type: 'box' });
        const hubMat = new pc.StandardMaterial();
        hubMat.emissive = new pc.Color(1, 1, 1);
        hubMat.update();
        hub.render!.meshInstances[0].material = hubMat;
        hub.setLocalScale(0.2, 0.4, 0.2);
        hub.setLocalPosition(0, 0.2, 0);
        entity.addChild(hub);

        return entity;
    }

    static update(entity: pc.Entity, node: any, dt: number, basePos: pc.Vec3) {
        const ring0 = entity.findByName('Ring_0') as pc.Entity;
        const ring1 = entity.findByName('Ring_1') as pc.Entity;
        const hub = entity.findByName('Hub') as pc.Entity;

        const loadFactor = (node.currentLoad || 0) / (node.capacity || 10000);
        const spinMultiplier = 1.0 + loadFactor * 8.0;

        if (ring0) ring0.rotateLocal(0, dt * 100 * spinMultiplier, 0);
        if (ring1) ring1.rotateLocal(0, -dt * 150 * spinMultiplier, 0);
        
        if (hub && hub.render) {
            const mat = hub.render.meshInstances[0].material as pc.StandardMaterial;
            const pulseSpeed = 0.01 + loadFactor * 0.08;
            const pulse = (Math.sin(performance.now() * pulseSpeed) + 1) * 0.5;
            mat.emissiveIntensity = 1.0 + pulse * (1.0 + loadFactor * 8.0);
            
            if (loadFactor > 0.85) {
                mat.emissive.set(1, 0, 0);
                entity.setLocalScale(1.1, 1.1, 1.1);
            } else if (loadFactor > 0.5) {
                mat.emissive.set(1, 0.6, 0);
                entity.setLocalScale(1.05, 1.05, 1.05);
            } else {
                mat.emissive.set(1, 1, 1);
                entity.setLocalScale(1, 1, 1);
            }
            mat.update();
        }

        // Floating effect
        const floatY = Math.sin(performance.now() * 0.002) * 0.03;
        const currentPos = entity.getLocalPosition();
        entity.setLocalPosition(currentPos.x, 0.15 + floatY, currentPos.z);
    }
}
