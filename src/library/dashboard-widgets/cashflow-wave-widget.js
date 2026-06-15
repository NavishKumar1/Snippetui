export const component = {
  id: 'cashflow-wave-widget',
  name: 'Cashflow Wave Chart',
  category: 'dashboard-widgets',
  tag: 'Finance',
  html: `<div class="cashw-wrapper">
  <div class="cashw-container">
    <div class="cashw-header">
      <div class="cashw-title-area">
        <h2>Cashflow Wave Chart</h2>
        <span class="cashw-reserve">Reserve: <strong id="cashw-reserve-val">$184,250</strong></span>
      </div>
      <div class="cashw-toggle-group" id="cashw-toggle-group">
        <button class="cashw-toggle-btn active" data-range="monthly">Monthly</button>
        <button class="cashw-toggle-btn" data-range="quarterly">Quarterly</button>
      </div>
    </div>

    <div class="cashw-metrics">
      <div class="cashw-metric-card inflow">
        <span>Inflow</span>
        <h3 id="cashw-inflow-val">$48,250</h3>
      </div>
      <div class="cashw-metric-card outflow">
        <span>Outflow</span>
        <h3 id="cashw-outflow-val">$32,180</h3>
      </div>
    </div>

    <div class="cashw-chart-box">
      <canvas id="cashw-wave-canvas" class="cashw-wave-canvas"></canvas>
    </div>

    <div class="cashw-footer">
      <span class="cashw-net-label">Net Operating Cashflow</span>
      <span class="cashw-net-val positive" id="cashw-net-val">+$16,070</span>
    </div>
  </div>
</div>`,
  js: `// Cashflow Wave Widget Logic
const container = document.getElementById('cashw-wave-canvas')?.closest('.cashw-container');
if (container) {
  const canvas = container.querySelector('#cashw-wave-canvas');
  const ctx = canvas.getContext('2d');
  const toggleButtons = container.querySelectorAll('.cashw-toggle-btn');
  const inflowVal = container.querySelector('#cashw-inflow-val');
  const outflowVal = container.querySelector('#cashw-outflow-val');
  const netVal = container.querySelector('#cashw-net-val');
  const reserveVal = container.querySelector('#cashw-reserve-val');

  let width = canvas.width = canvas.clientWidth;
  let height = canvas.height = canvas.clientHeight;

  // Range-specific data
  const dataSets = {
    monthly: {
      inflow: 48250, outflow: 32180, net: 16070, reserve: 184250,
      wave1Amp: 25, wave1Freq: 0.015, wave2Amp: 18, wave2Freq: 0.02
    },
    quarterly: {
      inflow: 145900, outflow: 98400, net: 47500, reserve: 215700,
      wave1Amp: 35, wave1Freq: 0.008, wave2Amp: 28, wave2Freq: 0.012
    }
  };

  let currentRange = 'monthly';
  let targetData = { ...dataSets[currentRange] };
  let animData = { ...targetData }; // interpolation state

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = canvas.clientWidth;
    height = canvas.height = canvas.clientHeight;
  });

  // Toggle range selection
  toggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentRange = btn.getAttribute('data-range');
      
      const target = dataSets[currentRange];
      
      // Animate/Transition metrics
      if (inflowVal) inflowVal.textContent = \`\$\${target.inflow.toLocaleString()}\`;
      if (outflowVal) outflowVal.textContent = \`\$\${target.outflow.toLocaleString()}\`;
      if (netVal) {
        netVal.textContent = \`+\$\${target.net.toLocaleString()}\`;
        netVal.className = \`cashw-net-val \${target.net >= 0 ? 'positive' : 'negative'}\`;
      }
      if (reserveVal) reserveVal.textContent = \`\$\${target.reserve.toLocaleString()}\`;
    });
  });

  let time = 0;
  let active = true;

  const drawWaves = () => {
    ctx.clearRect(0, 0, width, height);

    // Interpolate amplitude and frequency for smooth transition animations
    const target = dataSets[currentRange];
    animData.wave1Amp += (target.wave1Amp - animData.wave1Amp) * 0.08;
    animData.wave1Freq += (target.wave1Freq - animData.wave1Freq) * 0.08;
    animData.wave2Amp += (target.wave2Amp - animData.wave2Amp) * 0.08;
    animData.wave2Freq += (target.wave2Freq - animData.wave2Freq) * 0.08;

    time += 0.02;

    // Draw Inflow Wave (Cyan/Green Gradient)
    const inflowGrad = ctx.createLinearGradient(0, 0, 0, height);
    inflowGrad.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
    inflowGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    
    ctx.fillStyle = inflowGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2 + Math.sin(x * animData.wave1Freq + time) * animData.wave1Amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Draw Outflow Wave (Red/Orange Gradient)
    const outflowGrad = ctx.createLinearGradient(0, 0, 0, height);
    outflowGrad.addColorStop(0, 'rgba(239, 68, 68, 0.16)');
    outflowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    
    ctx.fillStyle = outflowGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2.2 + Math.cos(x * animData.wave2Freq - time * 0.8) * animData.wave2Amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Outlines
    ctx.lineWidth = 2;
    
    // Inflow Wave Line
    ctx.strokeStyle = '#10b981';
    ctx.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2 + Math.sin(x * animData.wave1Freq + time) * animData.wave1Amp;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Outflow Wave Line
    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2.2 + Math.cos(x * animData.wave2Freq - time * 0.8) * animData.wave2Amp;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);
    drawWaves();
  };

  loop();

  container.addEventListener('destroyed', () => {
    active = false;
  });
}
`,
  ts: `// Cashflow Wave Widget Logic (TypeScript)
interface WaveDataSet {
  inflow: number;
  outflow: number;
  net: number;
  reserve: number;
  wave1Amp: number;
  wave1Freq: number;
  wave2Amp: number;
  wave2Freq: number;
}

const container = document.getElementById('cashw-wave-canvas')?.closest('.cashw-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#cashw-wave-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const toggleButtons = container.querySelectorAll<HTMLButtonElement>('.cashw-toggle-btn');
  const inflowVal = container.querySelector('#cashw-inflow-val') as HTMLHeadingElement;
  const outflowVal = container.querySelector('#cashw-outflow-val') as HTMLHeadingElement;
  const netVal = container.querySelector('#cashw-net-val') as HTMLSpanElement;
  const reserveVal = container.querySelector('#cashw-reserve-val') as HTMLElement;

  let width = canvas.width = canvas.clientWidth;
  let height = canvas.height = canvas.clientHeight;

  const dataSets: Record<string, WaveDataSet> = {
    monthly: {
      inflow: 48250, outflow: 32180, net: 16070, reserve: 184250,
      wave1Amp: 25, wave1Freq: 0.015, wave2Amp: 18, wave2Freq: 0.02
    },
    quarterly: {
      inflow: 145900, outflow: 98400, net: 47500, reserve: 215700,
      wave1Amp: 35, wave1Freq: 0.008, wave2Amp: 28, wave2Freq: 0.012
    }
  };

  let currentRange = 'monthly';
  const animData = { ...dataSets[currentRange] };

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = canvas.clientWidth;
    height = canvas.height = canvas.clientHeight;
  });

  toggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentRange = btn.getAttribute('data-range') || 'monthly';
      
      const target = dataSets[currentRange];
      
      if (inflowVal) inflowVal.textContent = \`\$\${target.inflow.toLocaleString()}\`;
      if (outflowVal) outflowVal.textContent = \`\$\${target.outflow.toLocaleString()}\`;
      if (netVal) {
        netVal.textContent = \`+\$\${target.net.toLocaleString()}\`;
        netVal.className = \`cashw-net-val \${target.net >= 0 ? 'positive' : 'negative'}\`;
      }
      if (reserveVal) reserveVal.textContent = \`\$\${target.reserve.toLocaleString()}\`;
    });
  });

  let time = 0;
  let active = true;

  const drawWaves = () => {
    ctx.clearRect(0, 0, width, height);

    const target = dataSets[currentRange];
    animData.wave1Amp += (target.wave1Amp - animData.wave1Amp) * 0.08;
    animData.wave1Freq += (target.wave1Freq - animData.wave1Freq) * 0.08;
    animData.wave2Amp += (target.wave2Amp - animData.wave2Amp) * 0.08;
    animData.wave2Freq += (target.wave2Freq - animData.wave2Freq) * 0.08;

    time += 0.02;

    const inflowGrad = ctx.createLinearGradient(0, 0, 0, height);
    inflowGrad.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
    inflowGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    
    ctx.fillStyle = inflowGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2 + Math.sin(x * animData.wave1Freq + time) * animData.wave1Amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    const outflowGrad = ctx.createLinearGradient(0, 0, 0, height);
    outflowGrad.addColorStop(0, 'rgba(239, 68, 68, 0.16)');
    outflowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    
    ctx.fillStyle = outflowGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2.2 + Math.cos(x * animData.wave2Freq - time * 0.8) * animData.wave2Amp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    ctx.lineWidth = 2;
    
    ctx.strokeStyle = '#10b981';
    ctx.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2 + Math.sin(x * animData.wave1Freq + time) * animData.wave1Amp;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2.2 + Math.cos(x * animData.wave2Freq - time * 0.8) * animData.wave2Amp;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);
    drawWaves();
  };

  loop();

  container.addEventListener('destroyed', () => {
    active = false;
  });
}
`,
  css: `/* Cashflow Wave Widget Styles */
.cashw-wrapper {
  background: #020205;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.cashw-container {
  width: 100%;
  max-width: 440px;
  background: #080a10;
  border-radius: 20px;
  box-shadow: 0 20px 50px -15px rgba(0, 0, 0, 0.5);
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-sizing: border-box;
}

.cashw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.cashw-title-area h2 {
  margin: 0 0 4px 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #fff;
}

.cashw-reserve {
  font-size: 0.75rem;
  color: #64748b;
}

.cashw-reserve strong {
  color: #38bdf8;
}

.cashw-toggle-group {
  display: flex;
  background: rgba(255, 255, 255, 0.04);
  padding: 3px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.03);
}

.cashw-toggle-btn {
  background: none;
  border: none;
  outline: none;
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  color: #64748b;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.cashw-toggle-btn.active {
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
}

.cashw-metrics {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.cashw-metric-card {
  flex: 1;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  padding: 12px 16px;
}

.cashw-metric-card span {
  font-size: 0.72rem;
  color: #64748b;
  display: block;
  margin-bottom: 4px;
}

.cashw-metric-card h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
}

.cashw-metric-card.inflow h3 {
  color: #10b981;
}

.cashw-metric-card.outflow h3 {
  color: #ef4444;
}

.cashw-chart-box {
  width: 100%;
  height: 150px;
  background: #040509;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.02);
  overflow: hidden;
}

.cashw-wave-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.cashw-footer {
  margin-top: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding-top: 14px;
}

.cashw-net-label {
  font-size: 0.78rem;
  color: #64748b;
}

.cashw-net-val {
  font-size: 0.85rem;
  font-weight: 700;
}

.cashw-net-val.positive {
  color: #10b981;
}

.cashw-net-val.negative {
  color: #ef4444;
}
`
};
