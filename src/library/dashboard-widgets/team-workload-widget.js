export const component = {
  id: 'team-workload-widget',
  name: 'Team Workload Allocator',
  category: 'dashboard-widgets',
  tag: 'Collab',
  html: `<div class="teamw-wrapper">
  <div class="teamw-container">
    <div class="teamw-header">
      <div class="teamw-title-area">
        <h2>Team Workload Allocator</h2>
        <span class="teamw-sub">Live capacity tracking</span>
      </div>
      <div class="teamw-average-gauge">
        <canvas id="teamw-avg-canvas" class="teamw-avg-canvas"></canvas>
        <div class="teamw-avg-text">
          <span class="teamw-avg-val" id="teamw-avg-val">68%</span>
          <span class="teamw-avg-lbl">Avg Load</span>
        </div>
      </div>
    </div>

    <div class="teamw-member-list">
      <!-- Member 1 -->
      <div class="teamw-member-card" data-id="sarah">
        <div class="teamw-member-info">
          <img src="https://i.pravatar.cc/150?img=49" class="teamw-avatar" alt="Sarah Connor">
          <div class="teamw-member-meta">
            <h4>Sarah Connor</h4>
            <span>Lead UI Designer</span>
          </div>
          <span class="teamw-status-badge optimal" id="teamw-status-sarah">Optimal</span>
        </div>
        <div class="teamw-member-slider-box">
          <div class="teamw-slider-labels">
            <span>Allocated Workload</span>
            <strong id="teamw-pct-sarah">70%</strong>
          </div>
          <input type="range" class="teamw-range-slider" id="teamw-range-sarah" min="10" max="100" value="70">
        </div>
      </div>

      <!-- Member 2 -->
      <div class="teamw-member-card" data-id="marcus">
        <div class="teamw-member-info">
          <img src="https://i.pravatar.cc/150?img=33" class="teamw-avatar" alt="Marcus Wright">
          <div class="teamw-member-meta">
            <h4>Marcus Wright</h4>
            <span>Backend Engineer</span>
          </div>
          <span class="teamw-status-badge overloaded" id="teamw-status-marcus">Overloaded</span>
        </div>
        <div class="teamw-member-slider-box">
          <div class="teamw-slider-labels">
            <span>Allocated Workload</span>
            <strong id="teamw-pct-marcus">92%</strong>
          </div>
          <input type="range" class="teamw-range-slider" id="teamw-range-marcus" min="10" max="100" value="92">
        </div>
      </div>

      <!-- Member 3 -->
      <div class="teamw-member-card" data-id="john">
        <div class="teamw-member-info">
          <img src="https://i.pravatar.cc/150?img=11" class="teamw-avatar" alt="John Connor">
          <div class="teamw-member-meta">
            <h4>John Connor</h4>
            <span>DevOps Architect</span>
          </div>
          <span class="teamw-status-badge underutilized" id="teamw-status-john">Underutilized</span>
        </div>
        <div class="teamw-member-slider-box">
          <div class="teamw-slider-labels">
            <span>Allocated Workload</span>
            <strong id="teamw-pct-john">35%</strong>
          </div>
          <input type="range" class="teamw-range-slider" id="teamw-range-john" min="10" max="100" value="35">
        </div>
      </div>
    </div>
  </div>
</div>`,
  js: `// Team Workload Widget Logic
const container = document.getElementById('teamw-avg-canvas')?.closest('.teamw-container');
if (container) {
  const avgCanvas = container.querySelector('#teamw-avg-canvas');
  const ctx = avgCanvas.getContext('2d');
  const avgValDisplay = container.querySelector('#teamw-avg-val');

  // Sliders and Text elements
  const members = [
    { id: 'sarah', slider: container.querySelector('#teamw-range-sarah'), pctText: container.querySelector('#teamw-pct-sarah'), statusBadge: container.querySelector('#teamw-status-sarah') },
    { id: 'marcus', slider: container.querySelector('#teamw-range-marcus'), pctText: container.querySelector('#teamw-pct-marcus'), statusBadge: container.querySelector('#teamw-status-marcus') },
    { id: 'john', slider: container.querySelector('#teamw-range-john'), pctText: container.querySelector('#teamw-pct-john'), statusBadge: container.querySelector('#teamw-status-john') }
  ];

  let width = avgCanvas.width = 64;
  let height = avgCanvas.height = 64;

  const updateStatus = (val, badge) => {
    badge.className = 'teamw-status-badge';
    if (val >= 80) {
      badge.textContent = 'Overloaded';
      badge.classList.add('overloaded');
    } else if (val <= 40) {
      badge.textContent = 'Underutilized';
      badge.classList.add('underutilized');
    } else {
      badge.textContent = 'Optimal';
      badge.classList.add('optimal');
    }
  };

  const drawAvgGauge = (percentage) => {
    ctx.clearRect(0, 0, width, height);
    
    // Background arc
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 28, -Math.PI / 2, Math.PI * 1.5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Active arc
    ctx.beginPath();
    const endAngle = -Math.PI / 2 + (Math.PI * 2 * (percentage / 100));
    ctx.arc(width / 2, height / 2, 28, -Math.PI / 2, endAngle);

    // Gradient based on overall load
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (percentage >= 80) {
      grad.addColorStop(0, '#f87171');
      grad.addColorStop(1, '#ef4444');
    } else if (percentage <= 40) {
      grad.addColorStop(0, '#60a5fa');
      grad.addColorStop(1, '#3b82f6');
    } else {
      grad.addColorStop(0, '#34d399');
      grad.addColorStop(1, '#10b981');
    }

    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const calculateOverallLoad = () => {
    let sum = 0;
    members.forEach(m => {
      sum += parseInt(m.slider.value, 10);
    });
    const avg = Math.round(sum / members.length);
    if (avgValDisplay) {
      avgValDisplay.textContent = \`\${avg}%\`;
    }
    drawAvgGauge(avg);
  };

  // Bind change events
  members.forEach(m => {
    if (m.slider) {
      const handler = () => {
        const val = m.slider.value;
        if (m.pctText) m.pctText.textContent = \`\${val}%\`;
        updateStatus(val, m.statusBadge);
        calculateOverallLoad();
      };
      m.slider.addEventListener('input', handler);
      m.slider.addEventListener('change', handler);
    }
  });

  // Init
  calculateOverallLoad();

  // Resize handler
  window.addEventListener('resize', () => {
    if (!avgCanvas) return;
    width = avgCanvas.width = 64;
    height = avgCanvas.height = 64;
    calculateOverallLoad();
  });
}
`,
  ts: `// Team Workload Widget Logic (TypeScript)
interface WorkloadMember {
  id: string;
  slider: HTMLInputElement;
  pctText: HTMLElement;
  statusBadge: HTMLElement;
}

const container = document.getElementById('teamw-avg-canvas')?.closest('.teamw-container') as HTMLDivElement | null;
if (container) {
  const avgCanvas = container.querySelector('#teamw-avg-canvas') as HTMLCanvasElement;
  const ctx = avgCanvas.getContext('2d')!;
  const avgValDisplay = container.querySelector('#teamw-avg-val') as HTMLSpanElement;

  const members: WorkloadMember[] = [
    {
      id: 'sarah',
      slider: container.querySelector('#teamw-range-sarah') as HTMLInputElement,
      pctText: container.querySelector('#teamw-pct-sarah') as HTMLElement,
      statusBadge: container.querySelector('#teamw-status-sarah') as HTMLElement
    },
    {
      id: 'marcus',
      slider: container.querySelector('#teamw-range-marcus') as HTMLInputElement,
      pctText: container.querySelector('#teamw-pct-marcus') as HTMLElement,
      statusBadge: container.querySelector('#teamw-status-marcus') as HTMLElement
    },
    {
      id: 'john',
      slider: container.querySelector('#teamw-range-john') as HTMLInputElement,
      pctText: container.querySelector('#teamw-pct-john') as HTMLElement,
      statusBadge: container.querySelector('#teamw-status-john') as HTMLElement
    }
  ];

  let width = avgCanvas.width = 64;
  let height = avgCanvas.height = 64;

  const updateStatus = (val: number, badge: HTMLElement) => {
    badge.className = 'teamw-status-badge';
    if (val >= 80) {
      badge.textContent = 'Overloaded';
      badge.classList.add('overloaded');
    } else if (val <= 40) {
      badge.textContent = 'Underutilized';
      badge.classList.add('underutilized');
    } else {
      badge.textContent = 'Optimal';
      badge.classList.add('optimal');
    }
  };

  const drawAvgGauge = (percentage: number) => {
    ctx.clearRect(0, 0, width, height);
    
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 28, -Math.PI / 2, Math.PI * 1.5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    const endAngle = -Math.PI / 2 + (Math.PI * 2 * (percentage / 100));
    ctx.arc(width / 2, height / 2, 28, -Math.PI / 2, endAngle);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (percentage >= 80) {
      grad.addColorStop(0, '#f87171');
      grad.addColorStop(1, '#ef4444');
    } else if (percentage <= 40) {
      grad.addColorStop(0, '#60a5fa');
      grad.addColorStop(1, '#3b82f6');
    } else {
      grad.addColorStop(0, '#34d399');
      grad.addColorStop(1, '#10b981');
    }

    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const calculateOverallLoad = () => {
    let sum = 0;
    members.forEach(m => {
      sum += parseInt(m.slider.value, 10);
    });
    const avg = Math.round(sum / members.length);
    if (avgValDisplay) {
      avgValDisplay.textContent = \`\${avg}%\ site\`;
      avgValDisplay.textContent = \`\${avg}%\`;
    }
    drawAvgGauge(avg);
  };

  members.forEach(m => {
    if (m.slider) {
      const handler = () => {
        const val = parseInt(m.slider.value, 10);
        if (m.pctText) m.pctText.textContent = \`\${val}%\`;
        updateStatus(val, m.statusBadge);
        calculateOverallLoad();
      };
      m.slider.addEventListener('input', handler);
      m.slider.addEventListener('change', handler);
    }
  });

  calculateOverallLoad();

  window.addEventListener('resize', () => {
    if (!avgCanvas) return;
    width = avgCanvas.width = 64;
    height = avgCanvas.height = 64;
    calculateOverallLoad();
  });
}
`,
  css: `/* Team Workload Allocator Styles */
.teamw-wrapper {
  background: #04060f;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.teamw-container {
  width: 100%;
  max-width: 460px;
  background: rgba(10, 15, 30, 0.7);
  border-radius: 24px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.7);
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-sizing: border-box;
}

.teamw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding-bottom: 18px;
}

.teamw-title-area h2 {
  margin: 0 0 4px 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.5px;
}

.teamw-sub {
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 500;
}

.teamw-average-gauge {
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
}

.teamw-avg-canvas {
  width: 64px;
  height: 64px;
}

.teamw-avg-text {
  position: absolute;
  top: 50%;
  left: 32px;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
}

.teamw-avg-val {
  font-size: 0.85rem;
  font-weight: 700;
  color: #f8fafc;
  line-height: 1;
}

.teamw-avg-lbl {
  font-size: 0.55rem;
  color: #64748b;
  text-transform: uppercase;
  margin-top: 2px;
}

.teamw-member-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.teamw-member-card {
  background: rgba(255, 255, 255, 0.02);
  border-radius: 16px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.03);
  transition: border-color 0.3s;
}

.teamw-member-card:hover {
  border-color: rgba(255, 255, 255, 0.06);
}

.teamw-member-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  position: relative;
}

.teamw-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.1);
}

.teamw-member-meta {
  flex-grow: 1;
}

.teamw-member-meta h4 {
  margin: 0 0 2px 0;
  font-size: 0.88rem;
  font-weight: 600;
  color: #f8fafc;
}

.teamw-member-meta span {
  font-size: 0.72rem;
  color: #64748b;
}

.teamw-status-badge {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 6px;
}

.teamw-status-badge.optimal {
  color: #10b981;
  background: rgba(16, 185, 129, 0.08);
}

.teamw-status-badge.overloaded {
  color: #f87171;
  background: rgba(248, 113, 113, 0.08);
}

.teamw-status-badge.underutilized {
  color: #60a5fa;
  background: rgba(96, 165, 250, 0.08);
}

.teamw-member-slider-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.teamw-slider-labels {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #64748b;
}

.teamw-slider-labels strong {
  color: #f1f5f9;
}

.teamw-range-slider {
  -webkit-appearance: none;
  width: 100%;
  height: 5px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.08);
  outline: none;
  margin: 0;
}

.teamw-range-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #f8fafc;
  cursor: pointer;
  border: 2px solid #090d16;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
  transition: transform 0.1s;
}

.teamw-range-slider::-webkit-slider-thumb:hover {
  transform: scale(1.25);
}
`
};
