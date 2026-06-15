export const component = {
  id: 'server-health-widget',
  name: 'System Health Monitor',
  category: 'dashboard-widgets',
  tag: 'SysOps',
  html: `<div class="sysw-wrapper">
  <div class="sysw-container">
    <div class="sysw-header">
      <h2>System Health Monitor</h2>
      <span class="sysw-status-badge">ONLINE</span>
    </div>
    <div class="sysw-gauges">
      <div class="sysw-gauge-box">
        <div class="sysw-canvas-container">
          <canvas class="sysw-gauge-canvas" id="sysw-cpu-canvas"></canvas>
          <div class="sysw-gauge-text" id="sysw-cpu-text">0%</div>
        </div>
        <span class="sysw-gauge-label">CPU LOAD</span>
      </div>
      <div class="sysw-gauge-box">
        <div class="sysw-canvas-container">
          <canvas class="sysw-gauge-canvas" id="sysw-mem-canvas"></canvas>
          <div class="sysw-gauge-text" id="sysw-mem-text">0%</div>
        </div>
        <span class="sysw-gauge-label">MEMORY USAGE</span>
      </div>
    </div>
    <div class="sysw-console">
      <div class="sysw-console-header">SYSTEM DAEMON LOG</div>
      <div class="sysw-console-body" id="sysw-console-log">
        <div>[02:14:10] [INFO] System kernel init... OK</div>
        <div>[02:14:11] [INFO] Mounting local storage clusters... OK</div>
        <div>[02:14:13] [INFO] Socket gateway listening on port 8080.</div>
      </div>
    </div>
  </div>
</div>`,
  js: `// Server Health Widget Logic
const container = document.getElementById('sysw-cpu-canvas')?.closest('.sysw-container');
if (container) {
  const cpuCanvas = container.querySelector('#sysw-cpu-canvas');
  const memCanvas = container.querySelector('#sysw-mem-canvas');
  const cpuText = container.querySelector('#sysw-cpu-text');
  const memText = container.querySelector('#sysw-mem-text');
  const consoleLog = container.querySelector('#sysw-console-log');

  const cpuCtx = cpuCanvas.getContext('2d');
  const memCtx = memCanvas.getContext('2d');

  let size = cpuCanvas.clientWidth;
  cpuCanvas.width = cpuCanvas.height = size;
  memCanvas.width = memCanvas.height = size;

  let currentCpu = 42;
  let targetCpu = 42;
  let currentMem = 68;
  let targetMem = 68;

  const drawGauge = (ctx, value, color) => {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.42;

    // Track circle
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.06)';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Value Arc
    ctx.beginPath();
    // Start from top (-90 degrees)
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * value) / 100);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const addLogMessage = () => {
    if (!consoleLog) return;
    const services = ['DB_CLUSTER', 'AUTH_GW', 'CRON_MANAGER', 'CACHE_REDIS', 'API_MESH'];
    const actions = [
      'Cleared stale session cache data.',
      'Refreshed worker thread allocations.',
      'Sync finished in 45ms // Cache hit rate 94%.',
      'Established secure socket handshake.',
      'Auto-healing initialized on node_04.'
    ];
    const service = services[Math.floor(Math.random() * services.length)];
    const action = actions[Math.floor(Math.random() * actions.length)];
    const timeStr = new Date().toTimeString().split(' ')[0];

    const logItem = document.createElement('div');
    logItem.textContent = \`[\${timeStr}] [INFO] [\${service}] \${action}\`;
    consoleLog.appendChild(logItem);
    consoleLog.scrollTop = consoleLog.scrollHeight;

    // Clean up old log nodes to prevent leaks
    if (consoleLog.children.length > 20) {
      consoleLog.removeChild(consoleLog.firstChild);
    }
  };

  let active = true;
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    // Easing interpolation
    currentCpu += (targetCpu - currentCpu) * 0.08;
    currentMem += (targetMem - currentMem) * 0.05;

    drawGauge(cpuCtx, currentCpu, '#10b981'); // Emerald
    drawGauge(memCtx, currentMem, '#3b82f6'); // Blue

    if (cpuText) cpuText.textContent = \`\${Math.round(currentCpu)}%\`;
    if (memText) memText.textContent = \`\${Math.round(currentMem)}%\`;

    // Fluctuating values
    if (Math.random() < 0.02) targetCpu = Math.floor(10 + Math.random() * 80);
    if (Math.random() < 0.01) targetMem = Math.floor(40 + Math.random() * 45);

    if (Math.random() < 0.005) {
      addLogMessage();
    }
  };

  loop();

  // Periodically add log messages
  const logInterval = setInterval(addLogMessage, 4000);

  container.addEventListener('destroyed', () => {
    active = false;
    clearInterval(logInterval);
  });
}
`,
  ts: `// Server Health Widget Logic (TypeScript)
const container = document.getElementById('sysw-cpu-canvas')?.closest('.sysw-container') as HTMLDivElement | null;
if (container) {
  const cpuCanvas = container.querySelector('#sysw-cpu-canvas') as HTMLCanvasElement;
  const memCanvas = container.querySelector('#sysw-mem-canvas') as HTMLCanvasElement;
  const cpuText = container.querySelector('#sysw-cpu-text') as HTMLDivElement;
  const memText = container.querySelector('#sysw-mem-text') as HTMLDivElement;
  const consoleLog = container.querySelector('#sysw-console-log') as HTMLDivElement;

  const cpuCtx = cpuCanvas.getContext('2d')!;
  const memCtx = memCanvas.getContext('2d')!;

  const size = cpuCanvas.clientWidth;
  cpuCanvas.width = cpuCanvas.height = size;
  memCanvas.width = memCanvas.height = size;

  let currentCpu = 42;
  let targetCpu = 42;
  let currentMem = 68;
  let targetMem = 68;

  const drawGauge = (ctx: CanvasRenderingContext2D, value: number, color: string) => {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.42;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.06)';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * value) / 100);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  const addLogMessage = () => {
    if (!consoleLog) return;
    const services = ['DB_CLUSTER', 'AUTH_GW', 'CRON_MANAGER', 'CACHE_REDIS', 'API_MESH'];
    const actions = [
      'Cleared stale session cache data.',
      'Refreshed worker thread allocations.',
      'Sync finished in 45ms // Cache hit rate 94%.',
      'Established secure socket handshake.',
      'Auto-healing initialized on node_04.'
    ];
    const service = services[Math.floor(Math.random() * services.length)];
    const action = actions[Math.floor(Math.random() * actions.length)];
    const timeStr = new Date().toTimeString().split(' ')[0];

    const logItem = document.createElement('div');
    logItem.textContent = \`[\${timeStr}] [INFO] [\${service}] \${action}\`;
    consoleLog.appendChild(logItem);
    consoleLog.scrollTop = consoleLog.scrollHeight;

    if (consoleLog.children.length > 20) {
      consoleLog.removeChild(consoleLog.firstChild!);
    }
  };

  let active = true;
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    currentCpu += (targetCpu - currentCpu) * 0.08;
    currentMem += (targetMem - currentMem) * 0.05;

    drawGauge(cpuCtx, currentCpu, '#10b981');
    drawGauge(memCtx, currentMem, '#3b82f6');

    if (cpuText) cpuText.textContent = \`\${Math.round(currentCpu)}%\n\`;
    if (memText) memText.textContent = \`\${Math.round(currentMem)}%\n\`;

    if (Math.random() < 0.02) targetCpu = Math.floor(10 + Math.random() * 80);
    if (Math.random() < 0.01) targetMem = Math.floor(40 + Math.random() * 45);
  };

  loop();

  const logInterval = setInterval(addLogMessage, 4000);

  container.addEventListener('destroyed', () => {
    active = false;
    clearInterval(logInterval);
  });
}
`,
  css: `/* System Health Monitor Widget Styles */
.sysw-wrapper {
  background: #090d16;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
}

.sysw-container {
  width: 100%;
  max-width: 440px;
  background: #0d1527;
  border-radius: 20px;
  box-shadow: 0 20px 45px -15px rgba(0, 0, 0, 0.5);
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.04);
  box-sizing: border-box;
}

.sysw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding-bottom: 14px;
}

.sysw-header h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #f1f5f9;
  letter-spacing: 0.5px;
}

.sysw-status-badge {
  font-family: 'Fira Code', monospace;
  font-size: 0.75rem;
  color: #10b981;
  background: rgba(16, 185, 129, 0.08);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(16, 185, 129, 0.2);
  font-weight: 600;
}

.sysw-gauges {
  display: flex;
  justify-content: space-around;
  margin-bottom: 24px;
}

.sysw-gauge-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.sysw-canvas-container {
  position: relative;
  width: 80px;
  height: 80px;
}

.sysw-gauge-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.sysw-gauge-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: 'Fira Code', monospace;
  font-size: 0.95rem;
  color: #f1f5f9;
  font-weight: 600;
}

.sysw-gauge-label {
  font-size: 0.75rem;
  color: #64748b;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.sysw-console {
  background: #070a12;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.03);
  overflow: hidden;
}

.sysw-console-header {
  background: #0b101d;
  font-family: 'Fira Code', monospace;
  font-size: 0.7rem;
  color: #475569;
  padding: 6px 12px;
  font-weight: 700;
  border-bottom: 1px solid rgba(255, 255, 255, 0.02);
  letter-spacing: 0.8px;
}

.sysw-console-body {
  height: 110px;
  padding: 10px 12px;
  font-family: 'Fira Code', monospace;
  font-size: 0.7rem;
  color: #10b981;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-sizing: border-box;
}

.sysw-console-body::-webkit-scrollbar {
  width: 4px;
}

.sysw-console-body::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 2px;
}
`
};
