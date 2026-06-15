export const component = {
  id: 'crypto-portfolio-widget',
  name: 'Crypto Portfolio Tracker',
  category: 'dashboard-widgets',
  tag: 'Finance',
  html: `<div class="cryw-wrapper">
  <div class="cryw-container">
    <div class="cryw-header">
      <h2>Crypto Portfolio Tracker</h2>
      <span class="cryw-net-change" id="cryw-net-change">+8.42%</span>
    </div>
    <div class="cryw-balance-area">
      <span class="cryw-symbol">$</span>
      <span class="cryw-amount" id="cryw-balance">45,820.00</span>
    </div>
    <div class="cryw-chart-box">
      <canvas class="cryw-canvas" id="cryw-chart-canvas"></canvas>
    </div>
    <div class="cryw-allocations">
      <div class="cryw-alloc-item"><span class="cryw-dot btc"></span><span>BTC</span><strong>60%</strong></div>
      <div class="cryw-alloc-item"><span class="cryw-dot eth"></span><span>ETH</span><strong>30%</strong></div>
      <div class="cryw-alloc-item"><span class="cryw-dot sol"></span><span>SOL</span><strong>10%</strong></div>
    </div>
  </div>
</div>`,
  js: `// Crypto Portfolio Widget Logic
const container = document.getElementById('cryw-chart-canvas')?.closest('.cryw-container');
if (container) {
  const canvas = container.querySelector('#cryw-chart-canvas');
  const ctx = canvas.getContext('2d');
  const balanceDisplay = container.querySelector('#cryw-balance');
  const changeDisplay = container.querySelector('#cryw-net-change');

  let width = canvas.width = canvas.clientWidth;
  let height = canvas.height = canvas.clientHeight;

  // Chart data coordinates
  const dataPoints = [41200, 42500, 41900, 43200, 44800, 43900, 45820];
  let currentPoints = [...dataPoints];

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = canvas.clientWidth;
    height = canvas.height = canvas.clientHeight;
  });

  const drawChart = () => {
    ctx.clearRect(0, 0, width, height);

    // Grid support lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (height / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const padding = 15;
    const chartWidth = width;
    const chartHeight = height - padding * 2;
    const minVal = Math.min(...currentPoints) * 0.99;
    const maxVal = Math.max(...currentPoints) * 1.01;
    const valDiff = maxVal - minVal;

    // Build curve line points
    const points = currentPoints.map((val, idx) => {
      const x = (idx / (currentPoints.length - 1)) * chartWidth;
      const y = height - padding - ((val - minVal) / valDiff) * chartHeight;
      return { x, y };
    });

    // Create gradient underneath curve
    const areaGrad = ctx.createLinearGradient(0, 0, 0, height);
    areaGrad.addColorStop(0, 'rgba(245, 158, 11, 0.16)'); // amber/gold
    areaGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, height);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, height);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // Draw main curve stroke line
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else {
        // Smooth bezier connectors
        const prev = points[idx - 1];
        const cpX1 = prev.x + (p.x - prev.x) / 2;
        const cpY1 = prev.y;
        const cpX2 = prev.x + (p.x - prev.x) / 2;
        const cpY2 = p.y;
        ctx.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, p.x, p.y);
      }
    });
    ctx.stroke();

    // Pulse markers at terminal point
    const endP = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(endP.x - 3, endP.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#f59e0b';
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  let active = true;
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    // Apply minor random fluctuation to current balance points
    const lastIdx = currentPoints.length - 1;
    currentPoints[lastIdx] += (dataPoints[lastIdx] - currentPoints[lastIdx]) * 0.05;
    
    drawChart();

    if (Math.random() < 0.01) {
      const drift = (Math.random() - 0.5) * 120;
      dataPoints[lastIdx] = Math.max(42000, Math.min(48000, dataPoints[lastIdx] + drift));
      
      // Update HUD text displays
      if (balanceDisplay) {
        balanceDisplay.textContent = dataPoints[lastIdx].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      if (changeDisplay) {
        const pct = ((dataPoints[lastIdx] - 42200) / 42200) * 100;
        changeDisplay.textContent = \`\${pct >= 0 ? '+' : ''}\${pct.toFixed(2)}%\`;
        changeDisplay.className = \`cryw-net-change \${pct >= 0 ? 'positive' : 'negative'}\`;
      }
    }
  };

  loop();

  container.addEventListener('destroyed', () => {
    active = false;
  });
}
`,
  ts: `// Crypto Portfolio Widget Logic (TypeScript)
interface ChartPoint {
  x: number;
  y: number;
}

const container = document.getElementById('cryw-chart-canvas')?.closest('.cryw-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#cryw-chart-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const balanceDisplay = container.querySelector('#cryw-balance') as HTMLSpanElement;
  const changeDisplay = container.querySelector('#cryw-net-change') as HTMLSpanElement;

  let width = canvas.width = canvas.clientWidth;
  let height = canvas.height = canvas.clientHeight;

  const dataPoints = [41200, 42500, 41900, 43200, 44800, 43900, 45820];
  const currentPoints = [...dataPoints];

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = canvas.clientWidth;
    height = canvas.height = canvas.clientHeight;
  });

  const drawChart = () => {
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const y = (height / 4) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const padding = 15;
    const chartWidth = width;
    const chartHeight = height - padding * 2;
    const minVal = Math.min(...currentPoints) * 0.99;
    const maxVal = Math.max(...currentPoints) * 1.01;
    const valDiff = maxVal - minVal;

    const points: ChartPoint[] = currentPoints.map((val, idx) => {
      const x = (idx / (currentPoints.length - 1)) * chartWidth;
      const y = height - padding - ((val - minVal) / valDiff) * chartHeight;
      return { x, y };
    });

    const areaGrad = ctx.createLinearGradient(0, 0, 0, height);
    areaGrad.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
    areaGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, height);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, height);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    points.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else {
        const prev = points[idx - 1];
        const cpX1 = prev.x + (p.x - prev.x) / 2;
        const cpY1 = prev.y;
        const cpX2 = prev.x + (p.x - prev.x) / 2;
        const cpY2 = p.y;
        ctx.bezierCurveTo(cpX1, cpY1, cpX2, cpY2, p.x, p.y);
      }
    });
    ctx.stroke();

    const endP = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(endP.x - 3, endP.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 8;
    ctx.shadowColor = '#f59e0b';
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  let active = true;
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    const lastIdx = currentPoints.length - 1;
    currentPoints[lastIdx] += (dataPoints[lastIdx] - currentPoints[lastIdx]) * 0.05;
    
    drawChart();

    if (Math.random() < 0.01) {
      const drift = (Math.random() - 0.5) * 120;
      dataPoints[lastIdx] = Math.max(42000, Math.min(48000, dataPoints[lastIdx] + drift));
      
      if (balanceDisplay) {
        balanceDisplay.textContent = dataPoints[lastIdx].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      if (changeDisplay) {
        const pct = ((dataPoints[lastIdx] - 42200) / 42200) * 100;
        changeDisplay.textContent = \`\${pct >= 0 ? '+' : ''}\${pct.toFixed(2)}%\`;
        changeDisplay.className = \`cryw-net-change \${pct >= 0 ? 'positive' : 'negative'}\`;
      }
    }
  };

  loop();

  container.addEventListener('destroyed', () => {
    active = false;
  });
}
`,
  css: `/* Crypto Portfolio Widget Styles */
.cryw-wrapper {
  background: #020306;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
}

.cryw-container {
  width: 100%;
  max-width: 440px;
  background: rgba(15, 23, 42, 0.45);
  border-radius: 24px;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.6);
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-sizing: border-box;
}

.cryw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.cryw-header h2 {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: #94a3b8;
  letter-spacing: 0.5px;
}

.cryw-net-change {
  font-size: 0.8rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
}

.cryw-net-change.positive {
  color: #10b981;
  background: rgba(16, 185, 129, 0.08);
}

.cryw-net-change.negative {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.08);
}

.cryw-balance-area {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 20px;
}

.cryw-symbol {
  font-size: 1.5rem;
  color: #64748b;
  font-weight: 600;
}

.cryw-amount {
  font-size: 2.1rem;
  font-weight: 800;
  color: #f8fafc;
  letter-spacing: -1px;
}

.cryw-chart-box {
  width: 100%;
  height: 140px;
  overflow: hidden;
  position: relative;
}

.cryw-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.cryw-allocations {
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.04);
  padding-top: 18px;
}

.cryw-alloc-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: #64748b;
}

.cryw-alloc-item strong {
  color: #f1f5f9;
}

.cryw-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.cryw-dot.btc { background: #f59e0b; }
.cryw-dot.eth { background: #6366f1; }
.cryw-dot.sol { background: #14b8a6; }
`
};
