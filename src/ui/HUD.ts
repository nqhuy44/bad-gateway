import type { NodeType } from '../simulation/components/NodeComponent';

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
                <h2>Infrastructure</h2>
                <div class="build-menu">
                    <!-- VM Group -->
                    <div class="build-item ${isVMSelected ? 'active' : ''}" id="menu-vm">
                        <div class="icon" style="background: #00E5FF;"></div>
                        <div class="label">Virtual Machine</div>
                        <div class="arrow">▶</div>
                    </div>

                    <div class="build-item ${this.selectedType === 'load_balancer' ? 'active' : ''}" data-type="load_balancer">
                        <div class="icon" style="background: #FFD700"></div>
                        <div class="label">Load Balancer</div>
                    </div>
                    <div class="build-item ${this.selectedType === 'firewall' ? 'active' : ''}" data-type="firewall">
                        <div class="icon" style="background: #FF4500"></div>
                        <div class="label">Firewall</div>
                    </div>
                    
                    <div class="divider"></div>

                    <div class="build-item ${this.selectedType === 'link' ? 'active' : ''}" data-type="link">
                        <div class="icon" style="background: #00F2FF; height: 4px; border-radius: 2px;"></div>
                        <div class="label">Connect Cable</div>
                    </div>
                    <div class="build-item ${this.selectedType === 'delete' ? 'active' : ''}" data-type="delete">
                        <div class="icon" style="background: #FF3D3D"></div>
                        <div class="label">Remove Node</div>
                    </div>
                </div>
            </div>

            <!-- Secondary Options Panel -->
            ${this.showVMTiers ? `
            <div class="options-panel">
                <div class="panel-header">Options</div>
                <div class="tier-list">
                    <div class="sub-item ${this.selectedType === 'vm_nano' ? 'active' : ''}" data-type="vm_nano">
                        <span class="name">Nano</span>
                        <span class="cost">$0.50/s</span>
                    </div>
                    <div class="sub-item ${this.selectedType === 'vm_small' ? 'active' : ''}" data-type="vm_small">
                        <span class="name">Small</span>
                        <span class="cost">$1.20/s</span>
                    </div>
                    <div class="sub-item ${this.selectedType === 'vm_medium' ? 'active' : ''}" data-type="vm_medium">
                        <span class="name">Medium</span>
                        <span class="cost">$2.80/s</span>
                    </div>
                    <div class="sub-item ${this.selectedType === 'vm_large' ? 'active' : ''}" data-type="vm_large">
                        <span class="name">Large</span>
                        <span class="cost">$6.00/s</span>
                    </div>
                </div>
                <button class="close-panel" id="close-options">CLOSE</button>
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
                    <span class="stat-label">TRAFFIC</span>
                    <span class="stat-value" id="rps-value">0 RPS</span>
                </div>
                <div class="stat">
                    <span class="stat-label">DELIVERED</span>
                    <span class="stat-value" id="delivered-value" style="color: #00E5FF">0</span>
                </div>
                <div class="stat">
                    <span class="stat-label">DROPPED</span>
                    <span class="stat-value" id="dropped-value" style="color: #FF3D3D">0</span>
                </div>
            </div>
            <div class="bottom-bar">
                <button id="btn-pause">PAUSE</button>
                <button id="btn-run" class="active">RUNNING</button>
                <button id="btn-rewind">REWIND 5S</button>
                <button id="btn-reset">RESET GAME</button>
            </div>
        `;

        this.setupListeners();
    }

    public update(world: import('../simulation/World').World) {
        const budgetEl = document.querySelector('#budget-value');
        if (budgetEl) budgetEl.textContent = `$${world.budget.toFixed(2)}`;

        const repEl = document.querySelector('#reputation-value');
        if (repEl) repEl.textContent = world.reputation.toString();

        const rpsEl = document.querySelector('#rps-value');
        if (rpsEl) rpsEl.textContent = `${world.rps} RPS`;

        const delEl = document.querySelector('#delivered-value');
        if (delEl) delEl.textContent = world.deliveredCount.toString();

        const dropEl = document.querySelector('#dropped-value');
        if (dropEl) dropEl.textContent = world.droppedCount.toString();

        const btnRun = document.querySelector('#btn-run');
        const btnPause = document.querySelector('#btn-pause');
        if (btnRun && btnPause) {
            if (world.isPaused) {
                btnRun.classList.remove('active');
                btnRun.textContent = 'RUN';
                btnPause.classList.add('active');
            } else {
                btnRun.classList.add('active');
                btnRun.textContent = 'RUNNING';
                btnPause.classList.remove('active');
            }
        }
    }

    private setupListeners() {
        // Toggle VM Submenu
        document.querySelector('#menu-vm')?.addEventListener('click', () => {
            this.showVMTiers = !this.showVMTiers;
            this.render();
        });

        // Other main menu items
        const items = this.container.querySelectorAll('.build-item[data-type]');
        items.forEach(item => {
            item.addEventListener('click', () => {
                const type = item.getAttribute('data-type') as any;
                this.selectType(type);
                this.showVMTiers = false; // Hide tiers when selecting something else
                this.render();
            });
        });

        // Submenu items
        const subItems = this.container.querySelectorAll('.sub-item');
        subItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation(); // Don't toggle the parent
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
    }

    private selectType(type: NodeType | 'delete' | 'link') {
        this.selectedType = type;
        this.onTypeChange(type);
        this.render();
    }
}
