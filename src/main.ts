import './style.css'
import { World } from './simulation/World'
import { SceneRenderer } from './renderer/SceneRenderer'
import { BuildSystem } from './interaction/BuildSystem'
import { CableSystem } from './interaction/CableSystem'
import { HUD } from './ui/HUD'
import type { NodeType } from './simulation/components/NodeComponent'

// State management for building
let selectedBuildType: NodeType | 'delete' | 'link' = 'vm_nano';

// Initialize Simulation
const world = new World();
world.start();

const buildSystem = new BuildSystem(world);
const cableSystem = new CableSystem(world);

// Handle interaction between Renderer and Systems
const handleTileClick = (x: number, z: number) => {
    // 1. Check if there's a node at this location
    let clickedNodeId: string | null = null;
    for (const [id, node] of world.nodes) {
        if (node.gridX === x && node.gridY === z) {
            clickedNodeId = id;
            break;
        }
    }

    if (selectedBuildType === 'link') {
        if (clickedNodeId) {
            cableSystem.handleNodeClick(clickedNodeId);
        } else {
            cableSystem.cancel();
        }
    } else if (selectedBuildType === 'delete') {
        buildSystem.removeNodeAt(x, z);
    } else {
        // @ts-ignore - SelectedBuildType is a NodeType here
        buildSystem.placeNode(selectedBuildType, x, z);
    }
};

// Listen for HUD control events
window.addEventListener('sim-pause', () => world.setPaused(true));
window.addEventListener('sim-run', () => world.setPaused(false));
window.addEventListener('sim-reset', () => {
    window.location.reload();
});
window.addEventListener('sim-undo', () => world.undo());
window.addEventListener('sim-scale-cycle', () => {
    const scales = [1, 2, 5, 10, 20, 50, 100];
    const currentIndex = scales.indexOf(world.trafficScale);
    world.trafficScale = scales[(currentIndex + 1) % scales.length];
    console.info(`Traffic Scale: ${world.trafficScale}x`);
});

window.addEventListener('sim-rewind', () => {
    console.info('Rewind requested (TODO: Snapshot system)');
});

// Initialize Renderer
const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas')!;
if (canvas) {
    const renderer = new SceneRenderer(canvas, handleTileClick);
    
    // Initialize UI
    const hud = new HUD((type) => {
        selectedBuildType = type;
        console.info(`Active Tool: ${type}`);
    });

    // Main Game Loop (Rendering Sync)
    let lastTime = performance.now();
    const update = () => {
        const now = performance.now();
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        renderer.update(world, dt, {
            pendingSourceId: cableSystem.getPendingSourceId(),
            mouseGridX: renderer.mouseGridX,
            mouseGridZ: renderer.mouseGridZ
        });
        hud.update(world);
        requestAnimationFrame(update);
    };
    update();

    console.info('Bad Gateway: Game Started');
} else {
    console.error('Bad Gateway: Canvas element not found');
}
