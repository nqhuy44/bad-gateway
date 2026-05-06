import * as pc from 'playcanvas';

export class FWVisuals {
    static createEntity(app: pc.Application, node: any): pc.Entity {
        const entity = new pc.Entity(`FW_${node.gridX}_${node.gridY}`);

        // 1. CHASSIS BASE
        const base = new pc.Entity('Base');
        base.addComponent('render', { type: 'box' });
        const baseMat = new pc.StandardMaterial();
        baseMat.diffuse = new pc.Color(0.2, 0, 0);
        baseMat.emissive = new pc.Color(0.8, 0.2, 0);
        baseMat.update();
        base.render!.meshInstances[0].material = baseMat;
        base.setLocalScale(0.8, 0.1, 0.8); // Square base
        entity.addChild(base);

        // 2. VOLUMETRIC SHIELD (The Cube)
        const shield = new pc.Entity('ShieldWall');
        shield.addComponent('render', { type: 'box' });
        const shieldMat = new pc.StandardMaterial();
        shieldMat.diffuse = new pc.Color(1, 0.3, 0);
        shieldMat.emissive = new pc.Color(1, 0.2, 0);
        shieldMat.emissiveIntensity = 0.8;
        shieldMat.opacity = 0.3; // Very translucent
        shieldMat.blendType = pc.BLEND_NORMAL;
        shieldMat.useLighting = true;
        shieldMat.update();
        shield.render!.meshInstances[0].material = shieldMat;
        shield.setLocalScale(0.7, 0.8, 0.7); // Volumetric cube
        shield.setLocalPosition(0, 0.45, 0);
        entity.addChild(shield);

        // 3. ENERGY FRAME (Outline effect)
        const frame = new pc.Entity('Frame');
        frame.addComponent('render', { type: 'box' });
        const frameMat = new pc.StandardMaterial();
        frameMat.emissive = new pc.Color(1, 0.5, 0);
        frameMat.emissiveIntensity = 2.0;
        frameMat.update();
        frame.render!.meshInstances[0].material = frameMat;
        frame.setLocalScale(0.72, 0.82, 0.72); // Slightly larger
        frame.setLocalPosition(0, 0.45, 0);
        
        frame.name = 'Core';
        frame.setLocalScale(0.1, 0.85, 0.1); 
        entity.addChild(frame);

        // 4. SCANNING PLANE
        const scanner = new pc.Entity('Scanner');
        scanner.addComponent('render', { type: 'box' });
        const scannerMat = new pc.StandardMaterial();
        scannerMat.emissive = new pc.Color(1, 1, 1);
        scannerMat.update();
        scanner.render!.meshInstances[0].material = scannerMat;
        scanner.setLocalScale(0.75, 0.05, 0.75);
        scanner.setLocalPosition(0, 0.2, 0);
        entity.addChild(scanner);

        return entity;
    }

    static update(entity: pc.Entity, node: any, dt: number, basePos: pc.Vec3) {
        const scanner = entity.findByName('Scanner') as pc.Entity;
        const wall = entity.findByName('ShieldWall') as pc.Entity;
        
        const loadFactor = (node.currentLoad || 0) / (node.capacity || 10000);
        
        if (scanner) {
            const scanSpeed = 0.005 + loadFactor * 0.08;
            const scanY = 0.1 + (Math.sin(performance.now() * scanSpeed) + 1) * 0.35;
            scanner.setLocalPosition(0, scanY, 0);
        }

        if (wall && wall.render) {
            const mat = wall.render.meshInstances[0].material as pc.StandardMaterial;
            const flicker = loadFactor > 0.8 ? Math.random() * 3.0 : Math.random() * 0.4;
            mat.emissiveIntensity = 0.8 + flicker;
            
            if (loadFactor > 0.85) {
                mat.emissive.set(1, 0, 0);
                mat.opacity = 0.7;
                entity.setLocalScale(1.2, 1.2, 1.2);
            } else if (loadFactor > 0.5) {
                mat.emissive.set(1, 0.4, 0);
                mat.opacity = 0.5;
                entity.setLocalScale(1.05, 1.05, 1.05);
            } else {
                mat.emissive.set(1, 0.2, 0);
                mat.opacity = 0.3;
                entity.setLocalScale(1, 1, 1);
            }
            mat.update();
        }

        // Floating effect
        const floatY = Math.sin(performance.now() * 0.004) * 0.02;
        const currentPos = entity.getLocalPosition();
        entity.setLocalPosition(currentPos.x, 0.1 + floatY, currentPos.z);
    }
}
