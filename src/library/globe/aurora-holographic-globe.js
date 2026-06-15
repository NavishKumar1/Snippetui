import { WORLD_MAP_BASE64 } from './world-data.js';

export const component = {
  id: 'aurora-holographic-globe',
  name: 'Aurora Holographic Globe',
  category: 'globe',
  tag: 'Quantum 3D',
  html: `<div class="globe-sandbox aurora-theme" id="aurora-globe-container">
  <canvas class="globe-canvas" id="aurora-globe-canvas"></canvas>
  <div class="globe-overlay-hud">
    <div class="hud-scanner-line cyan-scanner"></div>
    <div class="hud-data-panel">
      <span class="hud-label">MAGNETIC SHIELD RESONANCE</span>
      <span class="hud-value" id="aurora-globe-stats">SOLAR FLUX: 1420 W/m² // IONIZATION: 98.2%</span>
    </div>
  </div>
</div>`,
  js: `// Aurora Holographic Globe Implementation
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
const container = document.getElementById('aurora-globe-container');
if (container) {
  const canvas = container.querySelector('#aurora-globe-canvas');
  const ctx = canvas.getContext('2d');
  const statsDisplay = container.querySelector('#aurora-globe-stats');

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.3;
  let angleY = 0.8;
  let targetAngleX = 0.3;
  let targetAngleY = 0.8;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.003;
  let velocityY = 0;

  let dragDistortion = 0;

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

      // Scan at 4.5-degree steps for holographic dot mapping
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

            landPoints.push({
              x, y, z,
              baseSize: 1 + Math.random() * 1.2,
              color: Math.random() > 0.5 ? 'rgba(0, 242, 254, ' : 'rgba(236, 72, 153, ' // Cyan vs Pink
            });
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

    velocityX = dx * 0.0003;
    velocityY = -dy * 0.0003;

    // Increase distortion on drag
    dragDistortion = Math.min(25, dragDistortion + Math.sqrt(dx*dx + dy*dy) * 0.06);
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

    time += 0.02;
    dragDistortion *= 0.95; // decay distortion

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

    // Fade buffer for trails
    ctx.fillStyle = 'rgba(4, 8, 12, 0.25)';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;

    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    // Rotator helper
    const rotatePt = (px, py, pz) => {
      const x1 = px * cosY - pz * sinY;
      const z1 = px * sinY + pz * cosY;
      const y2 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;
      return { x: x1, y: y2, z: z2 };
    };

    // Draw Aurora Curtains
    const drawAurora = (latSign, color1, color2) => {
      const auroraPoints = [];
      const steps = 60;
      const auroraRadius = GLOBE_RADIUS * 1.08;

      for (let i = 0; i <= steps; i++) {
        const theta = (i * Math.PI * 2) / steps;
        
        // Base coordinate running around polar latitude
        const baseLat = (latSign * 62 * Math.PI) / 180; // 62 deg North/South
        const cosLat = Math.cos(baseLat);
        const sinLat = Math.sin(baseLat);

        // Sine waves for aurora folds
        const waveOffset = Math.sin(theta * 5 - time * 3) * (12 + dragDistortion) + Math.cos(theta * 3 + time * 2) * 5;
        const rad = auroraRadius + waveOffset;

        const bx = rad * cosLat * Math.sin(theta);
        const by = rad * sinLat + Math.sin(theta * 4 + time) * 6;
        const bz = rad * cosLat * Math.cos(theta);

        const rot = rotatePt(bx, by, bz);
        
        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        const px = rot.x * fov + centerX;
        const py = rot.y * fov + centerY;

        auroraPoints.push({ x: px, y: py, z: rot.z });
      }

      // Render vertical curtain projections (gradient effect)
      for (let i = 0; i < steps; i++) {
        const p1 = auroraPoints[i];
        const p2 = auroraPoints[i + 1] || auroraPoints[0];

        // Skip if both points are completely behind
        if (p1.z < -30 && p2.z < -30) continue;

        const avgZ = (p1.z + p2.z) / 2;
        const depthAlpha = Math.max(0.04, (avgZ + auroraRadius) / (2 * auroraRadius));

        // Draw multiple layered thin curtain segments
        const gradient = ctx.createLinearGradient(p1.x, p1.y, p1.x, p1.y + latSign * 28);
        gradient.addColorStop(0, \`\${color1}\${depthAlpha * 0.45})\`);
        gradient.addColorStop(0.5, \`\${color2}\${depthAlpha * 0.22})\`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p2.x, p2.y + latSign * 28);
        ctx.lineTo(p1.x, p1.y + latSign * 28);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    };

    // Draw Northern Aurora (Green/Teal)
    drawAurora(1, 'rgba(16, 185, 129, ', 'rgba(6, 182, 212, ');
    // Draw Southern Aurora (Purple/Pink)
    drawAurora(-1, 'rgba(138, 43, 226, ', 'rgba(236, 72, 153, ');

    // Sort and draw land points
    const renderPoints = [];
    landPoints.forEach(p => {
      const bx = p.x * GLOBE_RADIUS;
      const by = p.y * GLOBE_RADIUS;
      const bz = p.z * GLOBE_RADIUS;

      const rot = rotatePt(bx, by, bz);
      const fov = SCALE / (rot.z + CAMERA_DISTANCE);
      const projX = rot.x * fov + centerX;
      const projY = rot.y * fov + centerY;

      renderPoints.push({
        projX,
        projY,
        z: rot.z,
        size: p.baseSize,
        color: p.color,
        isBack: rot.z < 0
      });
    });

    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.15 : depthAlpha * 0.8;
      
      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? p.size * 0.75 : p.size, 0, Math.PI * 2);
      ctx.fillStyle = \`\${p.color}\${opacity})\`;
      ctx.fill();
    });

    // Draw atmospheric grid rings
    ctx.lineWidth = 0.5;
    const drawAtmosRing = (offsetY, scaleRad, opacity) => {
      const points = [];
      const steps = 48;
      const r = GLOBE_RADIUS * scaleRad;
      const h = GLOBE_RADIUS * offsetY;

      for (let i = 0; i <= steps; i++) {
        const theta = (i * Math.PI * 2) / steps;
        const x = r * Math.sin(theta);
        const z = r * Math.cos(theta);
        const rot = rotatePt(x, h, z);

        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        points.push({ x: rot.x * fov + centerX, y: rot.y * fov + centerY, z: rot.z });
      }

      ctx.beginPath();
      points.forEach((p, idx) => {
        const alpha = Math.max(0.02, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
        ctx.strokeStyle = \`rgba(0, 242, 254, \${alpha * opacity})\`;
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    };

    drawAtmosRing(0.65, 0.76, 0.08);
    drawAtmosRing(-0.65, 0.76, 0.08);
    drawAtmosRing(0, 1.05, 0.05);

    // Update HUD telemetry
    if (statsDisplay && Math.random() < 0.04) {
      const solarFlux = 1400 + Math.random() * 45;
      const ionization = 95 + Math.random() * 4.8;
      statsDisplay.textContent = \`SOLAR FLUX: \${solarFlux.toFixed(1)} W/m² // IONIZATION: \${ionization.toFixed(2)}%\`;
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
  ts: `// Aurora Holographic Globe TS Definitions
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
interface AuroraPoint {
  x: number;
  y: number;
  z: number;
  baseSize: number;
  color: string;
}

const container = document.getElementById('aurora-globe-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#aurora-globe-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const statsDisplay = container.querySelector('#aurora-globe-stats') as HTMLSpanElement;

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.3;
  let angleY = 0.8;
  let targetAngleX = 0.3;
  let targetAngleY = 0.8;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.003;
  let velocityY = 0;

  let dragDistortion = 0;
  const landPoints: AuroraPoint[] = [];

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

            landPoints.push({
              x, y, z,
              baseSize: 1 + Math.random() * 1.2,
              color: Math.random() > 0.5 ? 'rgba(0, 242, 254, ' : 'rgba(236, 72, 153, '
            });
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

    velocityX = dx * 0.0003;
    velocityY = -dy * 0.0003;

    dragDistortion = Math.min(25, dragDistortion + Math.sqrt(dx*dx + dy*dy) * 0.06);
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

    time += 0.02;
    dragDistortion *= 0.95;

    if (!isDragging) {
      targetAngleY += velocityX;
      targetAngleX += velocityY;
      velocityX *= 0.96;
      velocityY *= 0.96;
      if (Math.abs(velocityX) < 0.001) velocityX = 0.0015;
    }

    angleX += (targetAngleX - angleX) * 0.12;
    angleY += (targetAngleY - angleY) * 0.12;

    ctx.fillStyle = 'rgba(4, 8, 12, 0.25)';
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

    const drawAurora = (latSign: number, color1: string, color2: string) => {
      const auroraPoints: any[] = [];
      const steps = 60;
      const auroraRadius = GLOBE_RADIUS * 1.08;

      for (let i = 0; i <= steps; i++) {
        const theta = (i * Math.PI * 2) / steps;
        const baseLat = (latSign * 62 * Math.PI) / 180;
        const cosLat = Math.cos(baseLat);
        const sinLat = Math.sin(baseLat);

        const waveOffset = Math.sin(theta * 5 - time * 3) * (12 + dragDistortion) + Math.cos(theta * 3 + time * 2) * 5;
        const rad = auroraRadius + waveOffset;

        const bx = rad * cosLat * Math.sin(theta);
        const by = rad * sinLat + Math.sin(theta * 4 + time) * 6;
        const bz = rad * cosLat * Math.cos(theta);

        const rot = rotatePt(bx, by, bz);
        
        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        const px = rot.x * fov + centerX;
        const py = rot.y * fov + centerY;

        auroraPoints.push({ x: px, y: py, z: rot.z });
      }

      for (let i = 0; i < steps; i++) {
        const p1 = auroraPoints[i];
        const p2 = auroraPoints[i + 1] || auroraPoints[0];

        if (p1.z < -30 && p2.z < -30) continue;

        const avgZ = (p1.z + p2.z) / 2;
        const depthAlpha = Math.max(0.04, (avgZ + auroraRadius) / (2 * auroraRadius));

        const gradient = ctx.createLinearGradient(p1.x, p1.y, p1.x, p1.y + latSign * 28);
        gradient.addColorStop(0, \`\${color1}\${depthAlpha * 0.45})\`);
        gradient.addColorStop(0.5, \`\${color2}\${depthAlpha * 0.22})\`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p2.x, p2.y + latSign * 28);
        ctx.lineTo(p1.x, p1.y + latSign * 28);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    };

    drawAurora(1, 'rgba(16, 185, 129, ', 'rgba(6, 182, 212, ');
    drawAurora(-1, 'rgba(138, 43, 226, ', 'rgba(236, 72, 153, ');

    const renderPoints: any[] = [];
    landPoints.forEach(p => {
      const bx = p.x * GLOBE_RADIUS;
      const by = p.y * GLOBE_RADIUS;
      const bz = p.z * GLOBE_RADIUS;

      const rot = rotatePt(bx, by, bz);
      const fov = SCALE / (rot.z + CAMERA_DISTANCE);
      const projX = rot.x * fov + centerX;
      const projY = rot.y * fov + centerY;

      renderPoints.push({
        projX,
        projY,
        z: rot.z,
        size: p.baseSize,
        color: p.color,
        isBack: rot.z < 0
      });
    });

    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.15 : depthAlpha * 0.8;
      
      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? p.size * 0.75 : p.size, 0, Math.PI * 2);
      ctx.fillStyle = \`\${p.color}\${opacity})\`;
      ctx.fill();
    });

    const drawAtmosRing = (offsetY: number, scaleRad: number, opacity: number) => {
      const points: any[] = [];
      const steps = 48;
      const r = GLOBE_RADIUS * scaleRad;
      const h = GLOBE_RADIUS * offsetY;

      for (let i = 0; i <= steps; i++) {
        const theta = (i * Math.PI * 2) / steps;
        const x = r * Math.sin(theta);
        const z = r * Math.cos(theta);
        const rot = rotatePt(x, h, z);

        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        points.push({ x: rot.x * fov + centerX, y: rot.y * fov + centerY, z: rot.z });
      }

      ctx.beginPath();
      points.forEach((p, idx) => {
        const alpha = Math.max(0.02, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
        ctx.strokeStyle = \`rgba(0, 242, 254, \${alpha * opacity})\`;
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    };

    drawAtmosRing(0.65, 0.76, 0.08);
    drawAtmosRing(-0.65, 0.76, 0.08);
    drawAtmosRing(0, 1.05, 0.05);

    if (statsDisplay && Math.random() < 0.04) {
      const solarFlux = 1400 + Math.random() * 45;
      const ionization = 95 + Math.random() * 4.8;
      statsDisplay.textContent = \`SOLAR FLUX: \${solarFlux.toFixed(1)} W/m² // IONIZATION: \${ionization.toFixed(2)}%\`;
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
  css: `/* Aurora Holographic Globe styles */
.globe-sandbox.aurora-theme {
  position: relative;
  width: 100%;
  height: 520px;
  background: #04080c;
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

.hud-scanner-line.cyan-scanner {
  width: 80px;
  height: 2px;
  background: #06b6d4;
  box-shadow: 0 0 10px #0891b2;
  animation: scan-left-right 3s ease-in-out infinite alternate;
}

.hud-data-panel {
  background: rgba(4, 10, 16, 0.7);
  border: 1px solid rgba(0, 242, 254, 0.08);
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
  color: #0891b2;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.hud-value {
  font-size: 10.5px;
  color: #06b6d4;
  font-weight: 500;
}
`
};
