import { WORLD_MAP_BASE64 } from './world-data.js';

export const component = {
  id: 'retro-synthwave-globe',
  name: 'Retro Synthwave Globe',
  category: 'globe',
  tag: 'Vector 3D',
  html: `<div class="globe-sandbox synthwave-theme" id="synthwave-globe-container">
  <canvas class="globe-canvas" id="synthwave-globe-canvas"></canvas>
  <div class="globe-overlay-hud">
    <div class="hud-scanner-line magenta-scanner"></div>
    <div class="hud-data-panel">
      <span class="hud-label">FM SYNTH QUANTUM DRIVER</span>
      <span class="hud-value" id="synthwave-globe-stats">FREQ: 80.4MHz // VHS TRACKING: OK // outrun.sys</span>
    </div>
  </div>
</div>`,
  js: `// Retro Synthwave Globe Implementation
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
const container = document.getElementById('synthwave-globe-container');
if (container) {
  const canvas = container.querySelector('#synthwave-globe-canvas');
  const ctx = canvas.getContext('2d');
  const statsDisplay = container.querySelector('#synthwave-globe-stats');

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.32;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.25;
  let angleY = 0.6;
  let targetAngleX = 0.25;
  let targetAngleY = 0.6;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.0035;
  let velocityY = 0;

  let trackingGlitch = 0; // Increases on drag, triggers CRT style tracking lines

  // Mapped land coordinate points
  const landPoints = [];
  
  const initLandDots = () => {
    const img = new Image();
    img.src = WORLD_MAP_BASE64;
    img.onload = () => {
      const offscreen = document.createElement('canvas');
      offscreen.width = 360;
      offscreen.height = 180;
      const oCtx = offscreen.getContext('2d');
      oCtx.drawImage(img, 0, 0, 360, 180);

      const imgData = oCtx.getImageData(0, 0, 360, 180).data;

      // Scan at 4.5-degree steps for synthwave dot styling
      const step = 4.5;
      for (let lat = -80; lat <= 80; lat += step) {
        const radLat = (lat * Math.PI) / 180;
        const cosLat = Math.cos(radLat);
        const sinLat = Math.sin(radLat);

        for (let lon = -180; lon < 180; lon += step) {
          const xIndex = Math.floor(lon + 180);
          const yIndex = Math.floor(90 - lat);
          const pixelIdx = (yIndex * 360 + xIndex) * 4;

          if (imgData[pixelIdx] > 128) {
            const radLon = (lon * Math.PI) / 180;
            const x = cosLat * Math.sin(radLon);
            const y = sinLat;
            const z = cosLat * Math.cos(radLon);

            landPoints.push({ x, y, z });
          }
        }
      }
    };
  };

  initLandDots();

  // Mouse interaction hooks
  const onMouseDown = (e) => {
    isDragging = true;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
    startAngleX = targetAngleX;
    startAngleY = targetAngleY;
    container.style.cursor = 'grabbing';
  };

  const onMouseMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startMouseX;
    const dy = e.clientY - startMouseY;

    targetAngleY = startAngleY + dx * 0.005;
    targetAngleX = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, startAngleX - dy * 0.005));

    velocityX = dx * 0.0002;
    velocityY = -dy * 0.0002;

    trackingGlitch = Math.min(30, trackingGlitch + Math.sqrt(dx*dx + dy*dy) * 0.12);
  };

  const onMouseUp = () => {
    isDragging = false;
    container.style.cursor = 'grab';
  };

  container.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);

  const resize = () => {
    width = canvas.width = container.clientWidth;
    height = canvas.height = container.clientHeight;
  };
  window.addEventListener('resize', resize);

  let visible = true;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      visible = entry.isIntersecting;
    });
  }, { threshold: 0.05 });
  observer.observe(container);

  const handleVisibility = () => {
    visible = !document.hidden;
  };
  document.addEventListener('visibilitychange', handleVisibility);

  let active = true;
  let time = 0;
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    if (!visible) return;

    time += 0.04;
    trackingGlitch *= 0.94; // decay tracking line jitter

    // Apply rotation drift
    if (!isDragging) {
      targetAngleY += velocityX;
      targetAngleX += velocityY;
      velocityX *= 0.96;
      velocityY *= 0.96;
      if (Math.abs(velocityX) < 0.001) velocityX = 0.0015;
    }

    angleX += (targetAngleX - angleX) * 0.12;
    angleY += (targetAngleY - angleY) * 0.12;

    // Classic retro CRT deep purple/blue background
    ctx.fillStyle = '#060112';
    ctx.fillRect(0, 0, width, height);

    // Draw grid lines in the background representing outrun neon grid floor
    const centerX = width / 2;
    const centerY = height / 2;

    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    const rotatePt = (px, py, pz) => {
      const x1 = px * cosY - pz * sinY;
      const z1 = px * sinY + pz * cosY;
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;
      return { x: x1, y: y2, z: z2 };
    };

    // Draw outrun neon grid floor at the bottom of screen
    const gridY = height * 0.72;
    const gridZOffset = (time * 24) % 40; // rolling speed

    ctx.strokeStyle = 'rgba(138, 43, 226, 0.25)';
    ctx.lineWidth = 1;
    
    // Draw vanishing lines
    const gridLines = 22;
    for (let i = 0; i <= gridLines; i++) {
      const ratio = i / gridLines;
      const gx = (ratio - 0.5) * width * 3;
      
      ctx.beginPath();
      ctx.moveTo(centerX + gx * 0.08, gridY);
      ctx.lineTo(centerX + gx, height);
      ctx.stroke();
    }

    // Draw rolling horizontal lines
    for (let z = 0; z < 250; z += 40) {
      const currZ = z - gridZOffset;
      if (currZ < 0) continue;
      const fov = 150 / (currZ + 150);
      const hy = gridY + (height - gridY) * (1 - fov);

      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(width, hy);
      ctx.stroke();
    }

    // Process land points with optional VHS jitter
    const renderPoints = [];
    const jitterVal = trackingGlitch > 5 ? (Math.random() - 0.5) * trackingGlitch * 0.8 : 0;

    landPoints.forEach(p => {
      const bx = p.x * GLOBE_RADIUS;
      const by = p.y * GLOBE_RADIUS;
      const bz = p.z * GLOBE_RADIUS;

      const rot = rotatePt(bx, by, bz);
      const fov = SCALE / (rot.z + CAMERA_DISTANCE);
      const projX = rot.x * fov + centerX + jitterVal;
      const projY = rot.y * fov + centerY;

      renderPoints.push({
        projX,
        projY,
        z: rot.z,
        isBack: rot.z < 0
      });
    });

    // Draw grid rings (Lat/Lon) to give vector 3D contour lines
    const rings = 8;
    for (let r = 0; r < rings; r++) {
      const lonAngle = (r * Math.PI) / rings;
      const pts = [];
      for (let s = 0; s <= 40; s++) {
        const t = (s * Math.PI * 2) / 40;
        const x = GLOBE_RADIUS * Math.sin(t) * Math.sin(lonAngle);
        const y = GLOBE_RADIUS * Math.cos(t);
        const z = GLOBE_RADIUS * Math.sin(t) * Math.cos(lonAngle);

        const rot = rotatePt(x, y, z);
        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        pts.push({ x: rot.x * fov + centerX + jitterVal, y: rot.y * fov + centerY, z: rot.z });
      }

      ctx.beginPath();
      pts.forEach((p, idx) => {
        const alpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
        ctx.strokeStyle = \`rgba(255, 0, 127, \${alpha * 0.14})\`;
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }

    // Sort and draw land points (cyan/pink outrun particles)
    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.15 : depthAlpha * 0.85;

      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? 1.0 : 1.75, 0, Math.PI * 2);
      ctx.fillStyle = p.isBack ? \`rgba(236, 72, 153, \${opacity})\` : \`rgba(0, 242, 254, \${opacity})\`;
      ctx.fill();
    });

    // VHS Tracking line glitch trigger
    if (trackingGlitch > 5 || Math.random() < 0.01) {
      const gy = Math.random() * height;
      ctx.fillStyle = 'rgba(0, 242, 254, 0.4)';
      ctx.fillRect(0, gy, width, 1.5);
      
      const gy2 = Math.random() * height;
      ctx.fillStyle = 'rgba(255, 0, 127, 0.35)';
      ctx.fillRect(0, gy2, width, 2.5);
    }

    // Update HUD Stats
    if (statsDisplay && Math.random() < 0.05) {
      const freq = 80 + Math.random() * 20;
      const tracking = trackingGlitch > 8 ? 'JITTER // DEVIATION' : 'OK // SECURE';
      statsDisplay.textContent = \`FREQ: \${freq.toFixed(1)}MHz // VHS TRACKING: \${tracking} // outrun.sys\`;
    }
  };

  loop();

  container.addEventListener('destroyed', () => {
    active = false;
    container.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', handleVisibility);
    observer.disconnect();
  });
}
`,
  ts: `// Retro Synthwave Globe TS Definitions
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
interface SynthwavePoint {
  x: number;
  y: number;
  z: number;
}

const container = document.getElementById('synthwave-globe-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#synthwave-globe-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const statsDisplay = container.querySelector('#synthwave-globe-stats') as HTMLSpanElement;

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.32;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.25;
  let angleY = 0.6;
  let targetAngleX = 0.25;
  let targetAngleY = 0.6;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.0035;
  let velocityY = 0;

  let trackingGlitch = 0;
  const landPoints: SynthwavePoint[] = [];

  const initLandDots = () => {
    const img = new Image();
    img.src = WORLD_MAP_BASE64;
    img.onload = () => {
      const offscreen = document.createElement('canvas');
      offscreen.width = 360;
      offscreen.height = 180;
      const oCtx = offscreen.getContext('2d')!;
      oCtx.drawImage(img, 0, 0, 360, 180);

      const imgData = oCtx.getImageData(0, 0, 360, 180).data;

      const step = 4.5;
      for (let lat = -80; lat <= 80; lat += step) {
        const radLat = (lat * Math.PI) / 180;
        const cosLat = Math.cos(radLat);
        const sinLat = Math.sin(radLat);

        for (let lon = -180; lon < 180; lon += step) {
          const xIndex = Math.floor(lon + 180);
          const yIndex = Math.floor(90 - lat);
          const pixelIdx = (yIndex * 360 + xIndex) * 4;

          if (imgData[pixelIdx] > 128) {
            const radLon = (lon * Math.PI) / 180;
            const x = cosLat * Math.sin(radLon);
            const y = sinLat;
            const z = cosLat * Math.cos(radLon);

            landPoints.push({ x, y, z });
          }
        }
      }
    };
  };

  initLandDots();

  const onMouseDown = (e: MouseEvent) => {
    isDragging = true;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
    startAngleX = targetAngleX;
    startAngleY = targetAngleY;
    container.style.cursor = 'grabbing';
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - startMouseX;
    const dy = e.clientY - startMouseY;

    targetAngleY = startAngleY + dx * 0.005;
    targetAngleX = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, startAngleX - dy * 0.005));

    velocityX = dx * 0.0002;
    velocityY = -dy * 0.0002;

    trackingGlitch = Math.min(30, trackingGlitch + Math.sqrt(dx*dx + dy*dy) * 0.12);
  };

  const onMouseUp = () => {
    isDragging = false;
    container.style.cursor = 'grab';
  };

  container.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);

  const resize = () => {
    width = canvas.width = container!.clientWidth;
    height = canvas.height = container!.clientHeight;
  };
  window.addEventListener('resize', resize);

  let visible = true;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      visible = entry.isIntersecting;
    });
  }, { threshold: 0.05 });
  observer.observe(container);

  const handleVisibility = () => {
    visible = !document.hidden;
  };
  document.addEventListener('visibilitychange', handleVisibility);

  let active = true;
  let time = 0;
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    if (!visible) return;

    time += 0.04;
    trackingGlitch *= 0.94;

    if (!isDragging) {
      targetAngleY += velocityX;
      targetAngleX += velocityY;
      velocityX *= 0.96;
      velocityY *= 0.96;
      if (Math.abs(velocityX) < 0.001) velocityX = 0.0015;
    }

    angleX += (targetAngleX - angleX) * 0.12;
    angleY += (targetAngleY - angleY) * 0.12;

    ctx.fillStyle = '#060112';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;

    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    const rotatePt = (px: number, py: number, pz: number) => {
      const x1 = px * cosY - pz * sinY;
      const z1 = px * sinY + pz * cosY;
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;
      return { x: x1, y: y2, z: z2 };
    };

    const gridY = height * 0.72;
    const gridZOffset = (time * 24) % 40;

    ctx.strokeStyle = 'rgba(138, 43, 226, 0.25)';
    ctx.lineWidth = 1;
    
    const gridLines = 22;
    for (let i = 0; i <= gridLines; i++) {
      const ratio = i / gridLines;
      const gx = (ratio - 0.5) * width * 3;
      
      ctx.beginPath();
      ctx.moveTo(centerX + gx * 0.08, gridY);
      ctx.lineTo(centerX + gx, height);
      ctx.stroke();
    }

    for (let z = 0; z < 250; z += 40) {
      const currZ = z - gridZOffset;
      if (currZ < 0) continue;
      const fov = 150 / (currZ + 150);
      const hy = gridY + (height - gridY) * (1 - fov);

      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(width, hy);
      ctx.stroke();
    }

    const renderPoints: any[] = [];
    const jitterVal = trackingGlitch > 5 ? (Math.random() - 0.5) * trackingGlitch * 0.8 : 0;

    landPoints.forEach(p => {
      const bx = p.x * GLOBE_RADIUS;
      const by = p.y * GLOBE_RADIUS;
      const bz = p.z * GLOBE_RADIUS;

      const rot = rotatePt(bx, by, bz);
      const fov = SCALE / (rot.z + CAMERA_DISTANCE);
      const projX = rot.x * fov + centerX + jitterVal;
      const projY = rot.y * fov + centerY;

      renderPoints.push({
        projX,
        projY,
        z: rot.z,
        isBack: rot.z < 0
      });
    });

    const rings = 8;
    for (let r = 0; r < rings; r++) {
      const lonAngle = (r * Math.PI) / rings;
      const pts: any[] = [];
      for (let s = 0; s <= 40; s++) {
        const t = (s * Math.PI * 2) / 40;
        const x = GLOBE_RADIUS * Math.sin(t) * Math.sin(lonAngle);
        const y = GLOBE_RADIUS * Math.cos(t);
        const z = GLOBE_RADIUS * Math.sin(t) * Math.cos(lonAngle);

        const rot = rotatePt(x, y, z);
        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        pts.push({ x: rot.x * fov + centerX + jitterVal, y: rot.y * fov + centerY, z: rot.z });
      }

      ctx.beginPath();
      pts.forEach((p, idx) => {
        const alpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
        ctx.strokeStyle = \`rgba(255, 0, 127, \${alpha * 0.14})\`;
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }

    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.15 : depthAlpha * 0.85;

      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? 1.0 : 1.75, 0, Math.PI * 2);
      ctx.fillStyle = p.isBack ? \`rgba(236, 72, 153, \${opacity})\` : \`rgba(0, 242, 254, \${opacity})\`;
      ctx.fill();
    });

    if (trackingGlitch > 5 || Math.random() < 0.01) {
      const gy = Math.random() * height;
      ctx.fillStyle = 'rgba(0, 242, 254, 0.4)';
      ctx.fillRect(0, gy, width, 1.5);
      
      const gy2 = Math.random() * height;
      ctx.fillStyle = 'rgba(255, 0, 127, 0.35)';
      ctx.fillRect(0, gy2, width, 2.5);
    }

    if (statsDisplay && Math.random() < 0.05) {
      const freq = 80 + Math.random() * 20;
      const tracking = trackingGlitch > 8 ? 'JITTER // DEVIATION' : 'OK // SECURE';
      statsDisplay.textContent = \`FREQ: \${freq.toFixed(1)}MHz // VHS TRACKING: \${tracking} // outrun.sys\`;
    }
  };

  loop();

  container.addEventListener('destroyed', () => {
    active = false;
    container.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', handleVisibility);
    observer.disconnect();
  });
}
`,
  css: `/* Retro Synthwave Globe styles */
.globe-sandbox.synthwave-theme {
  position: relative;
  width: 100%;
  height: 520px;
  background: #060112;
  border-radius: 24px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  user-select: none;
  box-sizing: border-box;
}

.globe-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: block;
  z-index: 1;
}

.globe-overlay-hud {
  position: absolute;
  top: 24px;
  left: 24px;
  z-index: 2;
  pointer-events: none;
  font-family: 'Fira Code', monospace;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.hud-scanner-line.magenta-scanner {
  width: 80px;
  height: 2px;
  background: #ff007f;
  box-shadow: 0 0 10px #ff007f;
  animation: scan-left-right 3s ease-in-out infinite alternate;
}

.hud-data-panel {
  background: rgba(6, 1, 18, 0.75);
  border: 1px solid rgba(255, 0, 127, 0.08);
  padding: 8px 14px;
  border-radius: 10px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.hud-label {
  font-size: 8px;
  color: #c084fc;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.hud-value {
  font-size: 10.5px;
  color: #ff007f;
  font-weight: 500;
}
`
};
