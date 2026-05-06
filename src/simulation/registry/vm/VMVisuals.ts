import * as pc from 'playcanvas';
import { VM_TIERS } from './VMConfig';
import type { VMComponent } from './VMComponent';

export class VMVisuals {
    static createEntity(app: pc.Application, node: VMComponent): pc.Entity {
        const tier = node.tier || 'nano';
        const config = VM_TIERS[tier] || VM_TIERS['nano'];
        const entity = new pc.Entity(`VM_${tier}_${node.gridX}_${node.gridY}`);

        // 1. CHASSIS (Outer Shell)
        const chassis = new pc.Entity('Chassis');
        chassis.addComponent('render', { type: 'box' });
        
        const chassisMat = new pc.StandardMaterial();
        chassisMat.diffuse = new pc.Color(0, 0.2, 0.3);
        chassisMat.emissive = new pc.Color(0, 0.4, 0.5);
        chassisMat.opacity = 0.4;
        chassisMat.blendType = pc.BLEND_NORMAL;
        chassisMat.useLighting = true;
        chassisMat.gloss = 80; // Changed from shininess to gloss
        chassisMat.update();
        
        chassis.render!.meshInstances[0].material = chassisMat;
        const scale = config.visuals?.scale || [0.6, 0.2, 0.6];
        chassis.setLocalScale(scale[0], scale[1], scale[2]);
        entity.addChild(chassis);

        // 2. INTERNAL CORE (The "Brain")
        const core = new pc.Entity('Core');
        core.addComponent('render', { type: 'box' });
        
        const coreMat = new pc.StandardMaterial();
        coreMat.diffuse = new pc.Color(0, 0, 0);
        coreMat.emissive = new pc.Color(0, 0.95, 1);
        coreMat.emissiveIntensity = 1.0;
        coreMat.update();
        
        core.render!.meshInstances[0].material = coreMat;
        // Core scale is a fraction of chassis
        core.setLocalScale(scale[0] * 0.4, scale[1] * 0.9, scale[2] * 0.4);
        entity.addChild(core);

        // 3. ADD TIERS-SPECIFIC DETAILS
        if (tier === 'medium' || tier === 'large') {
            // Add Side Blades
            for (let i = 0; i < 2; i++) {
                const blade = new pc.Entity(`Blade_${i}`);
                blade.addComponent('render', { type: 'box' });
                const bladeMat = new pc.StandardMaterial();
                bladeMat.emissive = new pc.Color(0, 0.6, 0.8);
                bladeMat.update();
                blade.render!.meshInstances[0].material = bladeMat;
                
                const side = i === 0 ? 1 : -1;
                blade.setLocalScale(scale[0] * 0.1, scale[1] * 0.8, scale[2] * 0.8);
                blade.setLocalPosition(side * (scale[0] * 0.35), 0, 0);
                entity.addChild(blade);
            }
        }

        if (tier === 'large') {
            // Add Top Floating Ring/Plate
            const top = new pc.Entity('TopPlate');
            top.addComponent('render', { type: 'box' });
            top.render!.meshInstances[0].material = chassisMat;
            top.setLocalScale(scale[0] * 1.1, 0.05, scale[2] * 1.1);
            top.setLocalPosition(0, scale[1] * 0.6, 0);
            entity.addChild(top);
        }

        return entity;
    }

    static update(entity: pc.Entity, node: VMComponent, dt: number, basePos: pc.Vec3) {
        const core = entity.findByName('Core') as pc.Entity;
        const chassis = entity.findByName('Chassis') as pc.Entity;
        if (!core || !chassis || !core.render || !chassis.render) return;

        const config = VM_TIERS[node.tier] || VM_TIERS['nano'];
        const coreMat = core.render.meshInstances[0].material as pc.StandardMaterial;
        const chassisMat = chassis.render.meshInstances[0].material as pc.StandardMaterial;
        
        const loadFactor = node.currentLoad / node.capacity;
        let targetColor = new pc.Color(0, 0.95, 1); 
        let targetIntensity = config.visuals?.glowIntensity ?? 1.0;

        // 1. FLOATING ANIMATION
        const floatY = Math.sin(performance.now() * 0.003) * 0.05;
        const configScaleY = config.visuals?.scale[1] || 0.5;
        const baseHeight = configScaleY * 0.5;

        // 2. LOAD FEEDBACK
        if (!node.isActive) {
            targetColor = new pc.Color(0.2, 0.2, 0.2);
            targetIntensity = 0.1;
            entity.setLocalScale(1, 1, 1);
        } else if (loadFactor >= 0.8) {
            // CRITICAL: Rapid red strobe with high intensity
            const strobe = (Math.sin(performance.now() * 0.025) + 1) * 0.5;
            targetColor = new pc.Color(1, 0, 0);
            targetIntensity = 4.0 + strobe * 10.0; 
            entity.setLocalScale(1.15, 1.15, 1.15);
        } else if (loadFactor >= 0.4) {
            // WARNING: Slower yellow/orange pulse
            const pulse = (Math.sin(performance.now() * 0.008) + 1) * 0.5;
            targetColor = new pc.Color(1, 0.7, 0);
            targetIntensity = 1.5 + pulse * 3.0;
            entity.setLocalScale(1.05, 1.05, 1.05);
        } else {
            entity.setLocalScale(1, 1, 1);
        }

        // 3. APPLY POSITION (Base + Float only, removed shake)
        entity.setLocalPosition(basePos.x, baseHeight + floatY, basePos.z);
    

        // 4. APPLY TO CORE
        coreMat.emissive.lerp(coreMat.emissive, targetColor, dt * 8);
        coreMat.emissiveIntensity = pc.math.lerp(coreMat.emissiveIntensity, targetIntensity, dt * 5);
        coreMat.update();

        // 5. CHASSIS PULSE
        chassisMat.emissiveIntensity = 0.2 + (Math.sin(performance.now() * 0.002) + 1) * 0.2;
        chassisMat.update();
    }
}
