import type { NodeType } from '../simulation/components/NodeComponent';
import { EconomySystem } from '../simulation/systems/EconomySystem';

export class HUD {
    private container: HTMLElement;
    private selectedType: NodeType | 'delete' | 'link' = 'vm_nano';
    private showVMTiers: boolean = false;
    private onTypeChange: (type: NodeType | 'delete' | 'link') => void;

    constructor(onTypeChange: (type: NodeType | 'delete' | 'link') => void) {
        this.container = document.querySelector('#ui-layer')!;
        this.onTypeChange = onTypeChange;
        this.render();
    }

    private render() {
        const isVMSelected = ['vm_nano', 'vm_small', 'vm_medium', 'vm_large'].includes(this.selectedType);

        this.container.innerHTML = `
            <div class="sidebar">
                <div class="sidebar-header">
                    <h2>Infrastructure</h2>
                </div>
                
                <div class="build-menu">
                    <div class="menu-section">
                        <div class="section-label">Compute</div>
                        <div class="build-item ${isVMSelected ? 'active' : ''}" id="menu-vm">
                            <div class="icon" style="background: #00E5FF; box-shadow: 0 0 10px rgba(0, 229, 255, 0.4);"></div>
                            <div class="label">Virtual Machine</div>
                            <div class="arrow">${this.showVMTiers ? '▼' : '▶'}</div>
                        </div>
                    </div>

                    <div class="menu-section">
                        <div class="section-label">Network</div>
                        <div class="build-item ${this.selectedType === 'load_balancer' ? 'active' : ''}" data-type="load_balancer">
                            <div class="icon" style="background: #FFD700; box-shadow: 0 0 10px rgba(255, 215, 0, 0.4);"></div>
                            <div class="label">Load Balancer</div>
                        </div>
                        <div class="build-item ${this.selectedType === 'firewall' ? 'active' : ''}" data-type="firewall">
                            <div class="icon" style="background: #FF4500; box-shadow: 0 0 10px rgba(255, 69, 0, 0.4);"></div>
                            <div class="label">Firewall</div>
                        </div>
                        <div class="build-item ${this.selectedType === 'link' ? 'active' : ''}" data-type="link">
                            <div class="icon" style="background: #00F2FF; height: 4px; border-radius: 2px; box-shadow: 0 0 10px rgba(0, 242, 255, 0.4);"></div>
                            <div class="label">Connect Cable</div>
                        </div>
                    </div>
                    
                    <div class="menu-section">
                        <div class="section-label">System</div>
                        <div class="build-item ${this.selectedType === 'delete' ? 'active' : ''}" data-type="delete">
                            <div class="icon" style="background: #FF3D3D; box-shadow: 0 0 10px rgba(255, 61, 61, 0.4);"></div>
                            <div class="label">Remove Node</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Secondary Options Panel -->
            ${this.showVMTiers ? `
            <div class="options-panel">
                <div class="panel-header">
                    <span>Virtual Machine Tiers</span>
                    <button class="close-panel-btn" id="close-options">×</button>
                </div>
                <div class="tier-list">
                    <div class="sub-item ${this.selectedType === 'vm_nano' ? 'active' : ''}" data-type="vm_nano">
                        <div class="sub-info">
                            <div class="name">Nano Instance</div>
                            <div class="specs">50 RPS | 20ms Latency</div>
                        </div>
                        <div class="cost">$0.50/s</div>
                    </div>
                    <div class="sub-item ${this.selectedType === 'vm_small' ? 'active' : ''}" data-type="vm_small">
                        <div class="sub-info">
                            <div class="name">Small Instance</div>
                            <div class="specs">150 RPS | 15ms Latency</div>
                        </div>
                        <div class="cost">$1.20/s</div>
                    </div>
                    <div class="sub-item ${this.selectedType === 'vm_medium' ? 'active' : ''}" data-type="vm_medium">
                        <div class="sub-info">
                            <div class="name">Medium Instance</div>
                            <div class="specs">400 RPS | 10ms Latency</div>
                        </div>
                        <div class="cost">$2.80/s</div>
                    </div>
                    <div class="sub-item ${this.selectedType === 'vm_large' ? 'active' : ''}" data-type="vm_large">
                        <div class="sub-info">
                            <div class="name">Large Instance</div>
                            <div class="specs">1000 RPS | 5ms Latency</div>
                        </div>
                        <div class="cost">$6.00/s</div>
                    </div>
                </div>
            </div>
            ` : ''}

            <div class="top-bar">
                <div class="stat">
                    <span class="stat-label">BUDGET</span>
                    <span class="stat-value" id="budget-value">$0.00</span>
                </div>
                <div class="stat">
                    <span class="stat-label">REPUTATION</span>
                    <span class="stat-value" id="reputation-value">0</span>
                </div>
                <div class="stat">
                    <span class="stat-label">BURN</span>
                    <span class="stat-value" id="burn-value" style="color: #FF3D3D">-$0.00/s</span>
                </div>
                <div class="stat">
                    <span class="stat-label">TRAFFIC</span>
                    <span class="stat-value" id="rps-value">0 RPS</span>
                </div>
                <div class="stat">
                    <span class="stat-label">DELIVERED</span>
                    <span class="stat-value" id="delivered-value">0</span>
                </div>
                <div class="stat">
                    <span class="stat-label">DROPPED</span>
                    <span class="stat-value" id="dropped-value" style="color: #FF3D3D">0</span>
                </div>
                <div class="stat">
                    <span class="stat-label">ACTIVE PKTS</span>
                    <span class="stat-value" id="active-packets-value" style="color: #00F2FF">0</span>
                </div>
                <div class="stat clickable" id="btn-scale">
                    <span class="stat-label">TRAFFIC SCALE</span>
                    <span class="stat-value" id="scale-value" style="color: #FFD700">1x</span>
                </div>
            </div>
            <div class="bottom-bar">
                <button id="btn-undo">UNDO</button>
                <button id="btn-pause">PAUSE</button>
                <button id="btn-run" class="active">RUNNING</button>
                <button id="btn-rewind">REWIND 5S</button>
                <button id="btn-reset">RESET GAME</button>
            </div>
        `;

        this.setupListeners();
    }

    private setupListeners() {
        // Toggle VM Submenu
        document.querySelector('#menu-vm')?.addEventListener('click', () => {
            this.showVMTiers = !this.showVMTiers;
            this.render();
        });

        const items = this.container.querySelectorAll('.build-item[data-type]');
        items.forEach(item => {
            item.addEventListener('click', () => {
                const type = item.getAttribute('data-type') as any;
                this.selectType(type);
                this.showVMTiers = false;
                this.render();
            });
        });

        // Submenu items
        const subItems = this.container.querySelectorAll('.sub-item');
        subItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const type = item.getAttribute('data-type') as any;
                this.selectType(type);
            });
        });

        document.querySelector('#close-options')?.addEventListener('click', () => {
            this.showVMTiers = false;
            this.render();
        });

        document.querySelector('#btn-pause')?.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('sim-pause'));
        });
        document.querySelector('#btn-run')?.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('sim-run'));
        });
        document.querySelector('#btn-rewind')?.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('sim-rewind'));
        });
        document.querySelector('#btn-reset')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset the current simulation? All progress will be lost.')) {
                window.dispatchEvent(new CustomEvent('sim-reset'));
            }
        });

        document.querySelector('#btn-undo')?.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('sim-undo'));
        });

        document.querySelector('#btn-scale')?.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('sim-scale-cycle'));
        });
    }

    public update(world: import('../simulation/World').World) {
        const budgetEl = document.querySelector('#budget-value');
        if (budgetEl) budgetEl.textContent = `$${world.budget.toFixed(2)}`;

        const repEl = document.querySelector('#reputation-value');
        if (repEl) {
            const tier = EconomySystem.getReputationTier(world.reputation);
            repEl.textContent = `${Math.floor(world.reputation)} (${tier})`;
        }

        const burnEl = document.querySelector('#burn-value');
        if (burnEl) burnEl.textContent = `-$${world.currentBurnRate.toFixed(2)}/s`;

        const rpsEl = document.querySelector('#rps-value');
        if (rpsEl) rpsEl.textContent = `${world.rps} RPS`;

        const delEl = document.querySelector('#delivered-value');
        if (delEl) delEl.textContent = world.deliveredCount.toString();

        const dropEl = document.querySelector('#dropped-value');
        if (dropEl) dropEl.textContent = world.droppedCount.toString();

        const activeEl = document.querySelector('#active-packets-value');
        if (activeEl) {
            activeEl.textContent = world.particles.size.toString();
        }

        const scaleEl = document.querySelector('#scale-value');
        if (scaleEl) {
            scaleEl.textContent = `${world.trafficScale}x`;
        }

        const btnRun = document.querySelector('#btn-run');
        const btnPause = document.querySelector('#btn-pause');
        if (btnRun && btnPause) {
            if (world.isPaused) {
                btnRun.classList.remove('active');
                btnRun.textContent = world.isGameOver ? 'HALTED' : 'RUN';
                btnPause.classList.add('active');
            } else {
                btnRun.classList.add('active');
                btnRun.textContent = 'RUNNING';
                btnPause.classList.remove('active');
            }
        }

        // Handle Game Over Overlay
        let overlay = document.getElementById('game-over-overlay');
        if (world.isGameOver && !overlay) {
            overlay = document.createElement('div');
            overlay.id = 'game-over-overlay';
            overlay.innerHTML = `
                <div class="game-over-content">
                    <h1>SYSTEM CRASHED</h1>
                    <p>Budget depleted. Your infrastructure has been decommissioned.</p>
                    <button onclick="window.dispatchEvent(new CustomEvent('sim-reset'))">REBOOT SYSTEM</button>
                </div>
            `;
            document.body.appendChild(overlay);
        } else if (!world.isGameOver && overlay) {
            overlay.remove();
        }
    }

    private selectType(type: NodeType | 'delete' | 'link') {
        this.selectedType = type;
        this.onTypeChange(type);
        this.render();
    }
}
