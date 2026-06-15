export const component = {
  id: 'social-engagement-widget',
  name: 'Social Engagement Grid',
  category: 'dashboard-widgets',
  tag: 'Advanced',
  html: `<div class="socw-wrapper">
  <div class="socw-container">
    <div class="socw-header">
      <div class="socw-title-area">
        <h2>Social Engagement Pulse</h2>
        <span class="socw-subtitle">Cross-platform performance</span>
      </div>
      <button class="socw-refresh-btn" id="socw-refresh-btn">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
        Sync
      </button>
    </div>

    <div class="socw-grid">
      <!-- Twitter -->
      <div class="socw-card twitter" data-platform="twitter">
        <div class="socw-card-header">
          <span class="socw-platform-name">Twitter / X</span>
          <span class="socw-trend positive">+12.4%</span>
        </div>
        <div class="socw-metric">
          <span class="socw-val" id="socw-val-twitter">45.2K</span>
          <span class="socw-lbl">Followers</span>
        </div>
        <div class="socw-spark-box">
          <canvas class="socw-sparkline" id="socw-spark-twitter"></canvas>
        </div>
      </div>

      <!-- YouTube -->
      <div class="socw-card youtube" data-platform="youtube">
        <div class="socw-card-header">
          <span class="socw-platform-name">YouTube</span>
          <span class="socw-trend positive">+8.2%</span>
        </div>
        <div class="socw-metric">
          <span class="socw-val" id="socw-val-youtube">128.5K</span>
          <span class="socw-lbl">Subscribers</span>
        </div>
        <div class="socw-spark-box">
          <canvas class="socw-sparkline" id="socw-spark-youtube"></canvas>
        </div>
      </div>

      <!-- GitHub -->
      <div class="socw-card github" data-platform="github">
        <div class="socw-card-header">
          <span class="socw-platform-name">GitHub</span>
          <span class="socw-trend positive">+15.8%</span>
        </div>
        <div class="socw-metric">
          <span class="socw-val" id="socw-val-github">8.9K</span>
          <span class="socw-lbl">Stars</span>
        </div>
        <div class="socw-spark-box">
          <canvas class="socw-sparkline" id="socw-spark-github"></canvas>
        </div>
      </div>

      <!-- LinkedIn -->
      <div class="socw-card linkedin" data-platform="linkedin">
        <div class="socw-card-header">
          <span class="socw-platform-name">LinkedIn</span>
          <span class="socw-trend negative">-1.2%</span>
        </div>
        <div class="socw-metric">
          <span class="socw-val" id="socw-val-linkedin">24.1K</span>
          <span class="socw-lbl">Connections</span>
        </div>
        <div class="socw-spark-box">
          <canvas class="socw-sparkline" id="socw-spark-linkedin"></canvas>
        </div>
      </div>
    </div>
  </div>
</div>`,
  js: `// Social Engagement Widget Logic
const container = document.getElementById('socw-refresh-btn')?.closest('.socw-container');
if (container) {
  const refreshBtn = container.querySelector('#socw-refresh-btn');
  const platforms = {
    twitter: { canvas: container.querySelector('#socw-spark-twitter'), color: '#38bdf8', points: [30, 42, 38, 55, 48, 62, 70], textId: '#socw-val-twitter', baseVal: 45.2 },
    youtube: { canvas: container.querySelector('#socw-spark-youtube'), color: '#f87171', points: [50, 45, 55, 68, 72, 60, 85], textId: '#socw-val-youtube', baseVal: 128.5 },
    github: { canvas: container.querySelector('#socw-spark-github'), color: '#e2e8f0', points: [20, 35, 42, 30, 58, 65, 75], textId: '#socw-val-github', baseVal: 8.9 },
    linkedin: { canvas: container.querySelector('#socw-spark-linkedin'), color: '#60a5fa', points: [60, 58, 50, 52, 48, 45, 42], textId: '#socw-val-linkedin', baseVal: 24.1 }
  };

  const drawSparkline = (platform) => {
    const canvas = platform.canvas;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.clientWidth;
    const height = canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);

    const points = platform.points;
    const maxVal = Math.max(...points) * 1.1;
    const minVal = Math.min(...points) * 0.9;
    const valDiff = maxVal - minVal;

    const coords = points.map((p, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - 5 - ((p - minVal) / valDiff) * (height - 10);
      return { x, y };
    });

    // Draw gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, platform.color + '22');
    grad.addColorStop(1, platform.color + '00');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(coords[0].x, height);
    coords.forEach(c => ctx.lineTo(c.x, c.y));
    ctx.lineTo(coords[coords.length - 1].x, height);
    ctx.closePath();
    ctx.fill();

    // Draw line
    ctx.strokeStyle = platform.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    coords.forEach((c, idx) => {
      if (idx === 0) ctx.moveTo(c.x, c.y);
      else {
        const prev = coords[idx - 1];
        const cpX = prev.x + (c.x - prev.x) / 2;
        ctx.bezierCurveTo(cpX, prev.y, cpX, c.y, c.x, c.y);
      }
    });
    ctx.stroke();

    // Terminal point dot
    const end = coords[coords.length - 1];
    ctx.beginPath();
    ctx.arc(end.x - 2, end.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 6;
    ctx.shadowColor = platform.color;
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  const updateAllSparklines = () => {
    Object.values(platforms).forEach(drawSparkline);
  };

  // Bind refresh click
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      refreshBtn.classList.add('syncing');
      setTimeout(() => refreshBtn.classList.remove('syncing'), 1000);

      // Randomize values a bit and draw
      Object.keys(platforms).forEach(key => {
        const p = platforms[key];
        p.points = p.points.map(() => Math.floor(20 + Math.random() * 65));
        
        // Randomize the textual counters
        const drift = (Math.random() - 0.4) * (p.baseVal * 0.05);
        const newVal = (p.baseVal + drift).toFixed(1);
        const display = container.querySelector(p.textId);
        if (display) {
          display.textContent = \`\${newVal}K\`;
        }
      });
      updateAllSparklines();
    });
  }

  // Init
  updateAllSparklines();

  // Resize listener
  window.addEventListener('resize', () => {
    if (!container) return;
    updateAllSparklines();
  });
}
`,
  ts: `// Social Engagement Widget Logic (TypeScript)
interface PlatformData {
  canvas: HTMLCanvasElement;
  color: string;
  points: number[];
  textId: string;
  baseVal: number;
}

const container = document.getElementById('socw-refresh-btn')?.closest('.socw-container') as HTMLDivElement | null;
if (container) {
  const refreshBtn = container.querySelector('#socw-refresh-btn') as HTMLButtonElement;
  const platforms: Record<string, PlatformData> = {
    twitter: { canvas: container.querySelector('#socw-spark-twitter') as HTMLCanvasElement, color: '#38bdf8', points: [30, 42, 38, 55, 48, 62, 70], textId: '#socw-val-twitter', baseVal: 45.2 },
    youtube: { canvas: container.querySelector('#socw-spark-youtube') as HTMLCanvasElement, color: '#f87171', points: [50, 45, 55, 68, 72, 60, 85], textId: '#socw-val-youtube', baseVal: 128.5 },
    github: { canvas: container.querySelector('#socw-spark-github') as HTMLCanvasElement, color: '#e2e8f0', points: [20, 35, 42, 30, 58, 65, 75], textId: '#socw-val-github', baseVal: 8.9 },
    linkedin: { canvas: container.querySelector('#socw-spark-linkedin') as HTMLCanvasElement, color: '#60a5fa', points: [60, 58, 50, 52, 48, 45, 42], textId: '#socw-val-linkedin', baseVal: 24.1 }
  };

  const drawSparkline = (platform: PlatformData) => {
    const canvas = platform.canvas;
    const ctx = canvas.getContext('2d')!;
    const width = canvas.width = canvas.clientWidth;
    const height = canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);

    const points = platform.points;
    const maxVal = Math.max(...points) * 1.1;
    const minVal = Math.min(...points) * 0.9;
    const valDiff = maxVal - minVal;

    const coords = points.map((p, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - 5 - ((p - minVal) / valDiff) * (height - 10);
      return { x, y };
    });

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, platform.color + '22');
    grad.addColorStop(1, platform.color + '00');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(coords[0].x, height);
    coords.forEach(c => ctx.lineTo(c.x, c.y));
    ctx.lineTo(coords[coords.length - 1].x, height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = platform.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    coords.forEach((c, idx) => {
      if (idx === 0) ctx.moveTo(c.x, c.y);
      else {
        const prev = coords[idx - 1];
        const cpX = prev.x + (c.x - prev.x) / 2;
        ctx.bezierCurveTo(cpX, prev.y, cpX, c.y, c.x, c.y);
      }
    });
    ctx.stroke();

    const end = coords[coords.length - 1];
    ctx.beginPath();
    ctx.arc(end.x - 2, end.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 6;
    ctx.shadowColor = platform.color;
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  const updateAllSparklines = () => {
    Object.values(platforms).forEach(drawSparkline);
  };

  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      refreshBtn.classList.add('syncing');
      setTimeout(() => refreshBtn.classList.remove('syncing'), 1000);

      Object.keys(platforms).forEach(key => {
        const p = platforms[key];
        p.points = p.points.map(() => Math.floor(20 + Math.random() * 65));
        
        const drift = (Math.random() - 0.4) * (p.baseVal * 0.05);
        const newVal = (p.baseVal + drift).toFixed(1);
        const display = container.querySelector(p.textId);
        if (display) {
          display.textContent = \`\${newVal}K\`;
        }
      });
      updateAllSparklines();
    });
  }

  updateAllSparklines();

  window.addEventListener('resize', () => {
    if (!container) return;
    updateAllSparklines();
  });
}
`,
  css: `/* Social Engagement Grid Styles */
.socw-wrapper {
  background: #020204;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.socw-container {
  width: 100%;
  max-width: 480px;
  background: #08090f;
  border-radius: 24px;
  box-shadow: 0 20px 60px -15px rgba(0, 0, 0, 0.6);
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-sizing: border-box;
}

.socw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.socw-title-area h2 {
  margin: 0 0 4px 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
}

.socw-subtitle {
  font-size: 0.75rem;
  color: #64748b;
}

.socw-refresh-btn {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

.socw-refresh-btn:hover {
  background: rgba(255, 255, 255, 0.08);
}

.socw-refresh-btn.syncing svg {
  animation: spin 0.8s linear infinite;
}

.socw-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.socw-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.03);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s, box-shadow 0.3s;
}

.socw-card:hover {
  border-color: var(--accent-hover);
  box-shadow: 0 0 15px var(--accent-shadow);
}

.socw-card.twitter { --accent-hover: rgba(56, 189, 248, 0.3); --accent-shadow: rgba(56, 189, 248, 0.05); }
.socw-card.youtube { --accent-hover: rgba(248, 113, 113, 0.3); --accent-shadow: rgba(248, 113, 113, 0.05); }
.socw-card.github { --accent-hover: rgba(226, 232, 240, 0.2); --accent-shadow: rgba(226, 232, 240, 0.03); }
.socw-card.linkedin { --accent-hover: rgba(96, 165, 250, 0.3); --accent-shadow: rgba(96, 165, 250, 0.05); }

.socw-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.socw-platform-name {
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
}

.socw-trend {
  font-size: 0.68rem;
  font-weight: 700;
}

.socw-trend.positive { color: #10b981; }
.socw-trend.negative { color: #ef4444; }

.socw-metric {
  margin-bottom: 12px;
}

.socw-val {
  font-size: 1.35rem;
  font-weight: 800;
  color: #f8fafc;
  display: block;
}

.socw-lbl {
  font-size: 0.68rem;
  color: #64748b;
  font-weight: 500;
}

.socw-spark-box {
  width: 100%;
  height: 40px;
  margin-top: auto;
}

.socw-sparkline {
  width: 100%;
  height: 100%;
  display: block;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 440px) {
  .socw-grid {
    grid-template-columns: 1fr;
  }
}
`
};
