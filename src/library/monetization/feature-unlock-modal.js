export const component = {
  id: 'feature-unlock-modal',
  name: 'Feature Gate Unlock Modal',
  category: 'monetization',
  tag: 'Interactive',
  html: `<div class="gate-wrapper">
  <!-- Interactive feature block container -->
  <div class="gate-container" id="gate-main-container">
    <div class="gate-locked-panel" id="gate-locked-panel">
      <div class="gate-lock-icon-box">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      </div>
      <h3>Advanced Database Telemetry</h3>
      <p>Analyze response times, system logs, and cluster bottlenecks in real-time.</p>
      <button class="gate-unlock-trigger-btn" id="gate-trigger-modal-btn">Unlock Hub</button>
    </div>

    <!-- Active telemetry that reveals once unlocked -->
    <div class="gate-unlocked-panel" id="gate-unlocked-panel">
      <div class="gate-unlocked-header">
        <span class="gate-unlocked-dot"></span>
        <h4>Advanced Database Telemetry (PRO ACTIVE)</h4>
      </div>
      <div class="gate-telemetry-grid">
        <div class="gate-tel-item"><span>Read Latency</span><strong>12ms</strong></div>
        <div class="gate-tel-item"><span>Write Latency</span><strong>45ms</strong></div>
        <div class="gate-tel-item"><span>Active Connections</span><strong>1,240</strong></div>
      </div>
    </div>

    <!-- Modal Backdrop Overlay -->
    <div class="gate-modal-backdrop" id="gate-modal">
      <div class="gate-modal-content">
        <canvas id="gate-starburst-canvas" class="gate-starburst-canvas"></canvas>
        
        <button class="gate-close-btn" id="gate-close-btn">×</button>
        
        <div class="gate-modal-header">
          <div class="gate-badge">PRO FEATURE</div>
          <h2>Unlock Analytics</h2>
          <p>Get instant access to real-time cluster telemetry diagnostics and SLA logs.</p>
        </div>

        <ul class="gate-bullets">
          <li>10x faster query debugging and diagnostics</li>
          <li>Detailed latency metrics down to microsecond scale</li>
          <li>Instant alerts via webhooks and Slack</li>
        </ul>

        <button class="gate-upgrade-btn" id="gate-upgrade-btn">
          <span id="gate-btn-label">Upgrade for $9/mo</span>
        </button>
      </div>
    </div>
  </div>
</div>`,
  js: `// Feature Gate Unlock Modal Logic
const container = document.getElementById('gate-trigger-modal-btn')?.closest('.gate-container');
if (container) {
  const triggerBtn = container.querySelector('#gate-trigger-modal-btn');
  const closeBtn = container.querySelector('#gate-close-btn');
  const upgradeBtn = container.querySelector('#gate-upgrade-btn');
  const btnLabel = container.querySelector('#gate-btn-label');
  const modal = container.querySelector('#gate-modal');
  const lockedPanel = container.querySelector('#gate-locked-panel');
  const unlockedPanel = container.querySelector('#gate-unlocked-panel');
  const canvas = container.querySelector('#gate-starburst-canvas');
  const ctx = canvas.getContext('2d');

  let width = canvas.width = canvas.clientWidth;
  let height = canvas.height = canvas.clientHeight;

  // Starburst particle system
  const particles = [];
  for (let i = 0; i < 30; i++) {
    particles.push({
      x: width / 2,
      y: height / 2,
      angle: Math.random() * Math.PI * 2,
      speed: 1 + Math.random() * 2,
      radius: 1 + Math.random() * 1.5,
      alpha: 0.3 + Math.random() * 0.7
    });
  }

  // Trigger modal visibility
  triggerBtn?.addEventListener('click', () => {
    modal?.classList.add('visible');
  });

  closeBtn?.addEventListener('click', () => {
    modal?.classList.remove('visible');
  });

  // Simulated upgrade payment trigger
  upgradeBtn?.addEventListener('click', () => {
    if (upgradeBtn.classList.contains('upgrading')) return;
    upgradeBtn.classList.add('upgrading');
    if (btnLabel) btnLabel.textContent = 'Processing Payment...';

    setTimeout(() => {
      upgradeBtn.classList.remove('upgrading');
      modal?.classList.remove('visible');
      
      // Unlock panel
      if (lockedPanel) lockedPanel.style.display = 'none';
      if (unlockedPanel) unlockedPanel.style.display = 'block';
    }, 1800);
  });

  // Background particles animation loop
  let active = true;
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
      p.x += Math.cos(p.angle) * p.speed;
      p.y += Math.sin(p.angle) * p.speed;

      // Wrap particles around center starburst
      const dx = p.x - width / 2;
      const dy = p.y - height / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > width * 0.45) {
        p.x = width / 2;
        p.y = height / 2;
        p.angle = Math.random() * Math.PI * 2;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = \`rgba(245, 158, 11, \${p.alpha * (1 - dist / (width * 0.45))})\`;
      ctx.fill();
    });
  };

  loop();

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = canvas.clientWidth;
    height = canvas.height = canvas.clientHeight;
  });

  container.addEventListener('destroyed', () => {
    active = false;
  });
}
`,
  ts: `// Feature Gate Unlock Modal Logic (TypeScript)
interface StarburstParticle {
  x: number;
  y: number;
  angle: number;
  speed: number;
  radius: number;
  alpha: number;
}

const container = document.getElementById('gate-trigger-modal-btn')?.closest('.gate-container') as HTMLDivElement | null;
if (container) {
  const triggerBtn = container.querySelector('#gate-trigger-modal-btn') as HTMLButtonElement;
  const closeBtn = container.querySelector('#gate-close-btn') as HTMLButtonElement;
  const upgradeBtn = container.querySelector('#gate-upgrade-btn') as HTMLButtonElement;
  const btnLabel = container.querySelector('#gate-btn-label') as HTMLSpanElement;
  const modal = container.querySelector('#gate-modal') as HTMLDivElement;
  const lockedPanel = container.querySelector('#gate-locked-panel') as HTMLDivElement;
  const unlockedPanel = container.querySelector('#gate-unlocked-panel') as HTMLDivElement;
  const canvas = container.querySelector('#gate-starburst-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;

  let width = canvas.width = canvas.clientWidth;
  let height = canvas.height = canvas.clientHeight;

  const particles: StarburstParticle[] = [];
  for (let i = 0; i < 30; i++) {
    particles.push({
      x: width / 2,
      y: height / 2,
      angle: Math.random() * Math.PI * 2,
      speed: 1 + Math.random() * 2,
      radius: 1 + Math.random() * 1.5,
      alpha: 0.3 + Math.random() * 0.7
    });
  }

  triggerBtn?.addEventListener('click', () => {
    modal?.classList.add('visible');
  });

  closeBtn?.addEventListener('click', () => {
    modal?.classList.remove('visible');
  });

  upgradeBtn?.addEventListener('click', () => {
    if (upgradeBtn.classList.contains('upgrading')) return;
    upgradeBtn.classList.add('upgrading');
    if (btnLabel) btnLabel.textContent = 'Processing Payment...';

    setTimeout(() => {
      upgradeBtn.classList.remove('upgrading');
      modal?.classList.remove('visible');
      
      if (lockedPanel) lockedPanel.style.display = 'none';
      if (unlockedPanel) unlockedPanel.style.display = 'block';
    }, 1800);
  });

  let active = true;
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {
      p.x += Math.cos(p.angle) * p.speed;
      p.y += Math.sin(p.angle) * p.speed;

      const dx = p.x - width / 2;
      const dy = p.y - height / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > width * 0.45) {
        p.x = width / 2;
        p.y = height / 2;
        p.angle = Math.random() * Math.PI * 2;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = \`rgba(245, 158, 11, \${p.alpha * (1 - dist / (width * 0.45))})\`;
      ctx.fill();
    });
  };

  loop();

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = canvas.clientWidth;
    height = canvas.height = canvas.clientHeight;
  });

  container.addEventListener('destroyed', () => {
    active = false;
  });
}
`,
  css: `/* Feature Gate Unlock Modal Styles */
.gate-wrapper {
  background: #020204;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.gate-container {
  width: 100%;
  max-width: 440px;
  box-sizing: border-box;
  position: relative;
}

/* Locked card display */
.gate-locked-panel {
  background: rgba(15, 23, 42, 0.45);
  border-radius: 20px;
  padding: 32px 24px;
  border: 1px dashed rgba(239, 68, 68, 0.3);
  text-align: center;
}

.gate-lock-icon-box {
  width: 48px;
  height: 48px;
  background: rgba(239, 68, 68, 0.08);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ef4444;
  margin: 0 auto 16px auto;
}

.gate-locked-panel h3 {
  margin: 0 0 8px 0;
  font-size: 1.1rem;
  color: #fff;
}

.gate-locked-panel p {
  font-size: 0.82rem;
  color: #64748b;
  margin: 0 0 20px 0;
  line-height: 1.4;
}

.gate-unlock-trigger-btn {
  background: #ef4444;
  border: none;
  outline: none;
  color: #fff;
  padding: 10px 24px;
  font-family: inherit;
  font-weight: 600;
  font-size: 0.85rem;
  border-radius: 8px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.gate-unlock-trigger-btn:hover {
  opacity: 0.9;
}

/* Unlocked active telemetry display */
.gate-unlocked-panel {
  background: rgba(15, 23, 42, 0.45);
  border-radius: 20px;
  padding: 24px;
  border: 1px solid rgba(16, 185, 129, 0.3);
  display: none; /* hidden until unlocked */
}

.gate-unlocked-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
}

.gate-unlocked-dot {
  width: 6px;
  height: 6px;
  background: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 8px #10b981;
}

.gate-unlocked-header h4 {
  margin: 0;
  font-size: 0.85rem;
  color: #fff;
}

.gate-telemetry-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gate-tel-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  border-bottom: 1px solid rgba(255,255,255,0.03);
  padding-bottom: 8px;
}

.gate-tel-item span {
  color: #64748b;
}

.gate-tel-item strong {
  color: #f8fafc;
}

/* Modal Backdrop Overlay */
.gate-modal-backdrop {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(2, 2, 4, 0.8);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s;
  z-index: 10;
}

.gate-modal-backdrop.visible {
  opacity: 1;
  pointer-events: auto;
}

/* Modal Card Box */
.gate-modal-content {
  width: 90%;
  background: #08090f;
  border: 1px solid rgba(245, 158, 11, 0.2);
  border-radius: 20px;
  padding: 24px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 20px 50px -10px rgba(245, 158, 11, 0.15);
}

.gate-starburst-canvas {
  position: absolute;
  top: 0; left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.gate-close-btn {
  position: absolute;
  top: 14px; right: 16px;
  background: none;
  border: none;
  color: #64748b;
  font-size: 1.4rem;
  cursor: pointer;
  z-index: 2;
  transition: color 0.2s;
}

.gate-close-btn:hover {
  color: #fff;
}

.gate-modal-header {
  text-align: center;
  position: relative;
  z-index: 2;
  margin-bottom: 20px;
}

.gate-badge {
  font-size: 0.65rem;
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.08);
  border: 1px solid rgba(245, 158, 11, 0.2);
  padding: 2px 8px;
  border-radius: 6px;
  font-weight: 700;
  width: fit-content;
  margin: 0 auto 12px auto;
  letter-spacing: 0.5px;
}

.gate-modal-header h2 {
  margin: 0 0 6px 0;
  font-size: 1.25rem;
  color: #fff;
}

.gate-modal-header p {
  margin: 0;
  font-size: 0.78rem;
  color: #64748b;
  line-height: 1.4;
}

.gate-bullets {
  list-style: none;
  padding: 0;
  margin: 0 0 24px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  position: relative;
  z-index: 2;
  font-size: 0.78rem;
  color: #cbd5e1;
}

.gate-bullets li {
  display: flex;
  gap: 8px;
  align-items: center;
}

.gate-bullets li:before {
  content: "★";
  color: #f59e0b;
  font-size: 0.75rem;
}

.gate-upgrade-btn {
  width: 100%;
  background: #f59e0b;
  border: none;
  outline: none;
  padding: 12px;
  border-radius: 10px;
  color: #000;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  position: relative;
  z-index: 2;
  transition: opacity 0.2s;
}

.gate-upgrade-btn:hover {
  opacity: 0.9;
}

.gate-upgrade-btn.upgrading {
  background: rgba(245, 158, 11, 0.15);
  border: 1px solid rgba(245, 158, 11, 0.3);
  color: #f59e0b;
  cursor: default;
}
`
};
