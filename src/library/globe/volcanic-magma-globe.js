import { WORLD_MAP_BASE64 } from './world-data.js';

export const component = {
  id: 'volcanic-magma-globe',
  name: 'Volcanic Magma Globe',
  category: 'globe',
  tag: 'Crustal 3D',
  html: `<div class="globe-sandbox magma-theme" id="magma-globe-container">
  <canvas class="globe-canvas" id="magma-globe-canvas"></canvas>
  <div class="globe-overlay-hud">
    <div class="hud-scanner-line red-scanner"></div>
    <div class="hud-data-panel">
      <span class="hud-label">SEISMIC MAGMA THERMALS</span>
      <span class="hud-value" id="magma-globe-coords">TEMP: 1242°C // FLOW: 4.8m/s // FAULT: STABLE</span>
    </div>
  </div>
</div>`,
  js: `// Volcanic Magma Globe Implementation
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
const container = document.getElementById('magma-globe-container');
if (container) {
  const canvas = container.querySelector('#magma-globe-canvas');
  const ctx = canvas.getContext('2d');
  const display = container.querySelector('#magma-globe-coords');

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.3;
  let angleY = 0.5;
  let targetAngleX = 0.3;
  let targetAngleY = 0.5;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.003;
  let velocityY = 0;

  // Embers system
  const embers = [];
  const maxEmbers = 60;

  // Tectonic cracks paths between points close to each other
  const cracks = [];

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

      // Scan at 4.2-degree steps for a rich density of magma hotspots
      const step = 4.2;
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
              pulseSpeed: 0.04 + Math.random() * 0.05,
              pulsePhase: Math.random() * Math.PI * 2,
              baseSize: 1 + Math.random() * 1.5,
              heatColor: Math.random() > 0.4 ? 'rgba(255, 75, 0, ' : 'rgba(255, 160, 0, ' // Lava orange vs glow gold
            });
          }
        }
      }

      // Generate tectonic cracks connections dynamically
      for (let i = 0; i < 40; i++) {
        const p1 = landPoints[Math.floor(Math.random() * landPoints.length)];
        if (!p1) continue;
        // Find a close point
        let p2 = null;
        let minDist = 0.2;
        for (let j = 0; j < 50; j++) {
          const testPt = landPoints[Math.floor(Math.random() * landPoints.length)];
          if (testPt && testPt !== p1) {
            const dist = Math.sqrt(Math.pow(testPt.x - p1.x, 2) + Math.pow(testPt.y - p1.y, 2) + Math.pow(testPt.z - p1.z, 2));
            if (dist < minDist) {
              p2 = testPt;
              minDist = dist;
            }
          }
        }
        if (p2) {
          cracks.push({ p1, p2, phase: Math.random() * Math.PI * 2 });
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

    // Spawn volcanic sparks/embers at the drag position
    if (Math.random() < 0.4 && embers.length < maxEmbers) {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - width / 2;
      const mouseY = e.clientY - rect.top - height / 2;
      // Convert to 3D approximations
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      // Back-project screen coordinates to sphere radius
      const r = GLOBE_RADIUS;
      const ex = (mouseX / SCALE) * CAMERA_DISTANCE;
      const ey = (mouseY / SCALE) * CAMERA_DISTANCE;
      
      embers.push({
        x: (ex * cosY) / r,
        y: ey / r,
        z: (ex * sinY) / r,
        vx: (Math.random() - 0.5) * 0.04,
        vy: -0.01 - Math.random() * 0.03,
        vz: (Math.random() - 0.5) * 0.04,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.02,
        size: 1.5 + Math.random() * 2
      });
    }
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

    time += 0.05;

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

    // Rich heat-flicker background trace
    ctx.fillStyle = 'rgba(5, 2, 2, 0.3)';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;

    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    const renderPoints = [];

    // Process land dots
    landPoints.forEach(p => {
      p.pulsePhase += p.pulseSpeed;
      const pulseVal = Math.sin(p.pulsePhase) * 0.35 + 0.65;

      const bx = p.x * GLOBE_RADIUS;
      const by = p.y * GLOBE_RADIUS;
      const bz = p.z * GLOBE_RADIUS;

      // 3D rotation
      const x1 = bx * cosY - bz * sinY;
      const z1 = bx * sinY + bz * cosY;
      const y2 = by * cosX - z1 * sinX;
      const z2 = by * sinX + z1 * cosX;

      const fov = SCALE / (z2 + CAMERA_DISTANCE);
      const projX = x1 * fov + centerX;
      const projY = y2 * fov + centerY;

      renderPoints.push({
        type: 'dot',
        projX,
        projY,
        z: z2,
        size: p.baseSize * (1 + pulseVal * 0.4),
        color: p.heatColor,
        alpha: pulseVal,
        isBack: z2 < 0
      });
    });

    // Update and process embers
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.x += e.vx;
      e.y += e.vy;
      e.z += e.vz;
      e.life -= e.decay;

      if (e.life <= 0) {
        embers.splice(i, 1);
        continue;
      }

      // Compute coordinate rotation
      const ex = e.x * GLOBE_RADIUS * 1.15; // float above sphere
      const ey = e.y * GLOBE_RADIUS * 1.15;
      const ez = e.z * GLOBE_RADIUS * 1.15;

      const x1 = ex * cosY - ez * sinY;
      const z1 = ex * sinY + ez * cosY;
      const y2 = ey * cosX - z1 * sinX;
      const z2 = ey * sinX + z1 * cosX;

      const fov = SCALE / (z2 + CAMERA_DISTANCE);
      const projX = x1 * fov + centerX;
      const projY = y2 * fov + centerY;

      renderPoints.push({
        type: 'ember',
        projX,
        projY,
        z: z2,
        size: e.size * e.life,
        color: \`rgba(255, \${Math.floor(100 + e.life * 155)}, 0, \`,
        alpha: e.life,
        isBack: z2 < 0
      });
    }

    // Sort by depth
    renderPoints.sort((a, b) => b.z - a.z);

    // Render back items first, then lines, then front items
    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.15 * p.alpha : depthAlpha * 0.85 * p.alpha;
      
      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? p.size * 0.6 : p.size, 0, Math.PI * 2);
      ctx.fillStyle = \`\${p.color}\${opacity})\`;
      
      if (p.type === 'ember') {
        ctx.shadowBlur = p.isBack ? 0 : 8;
        ctx.shadowColor = 'rgba(255, 80, 0, 0.8)';
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Render cracks/connections
    cracks.forEach(c => {
      const x1_1 = c.p1.x * GLOBE_RADIUS * cosY - c.p1.z * GLOBE_RADIUS * sinY;
      const z1_1 = c.p1.x * GLOBE_RADIUS * sinY + c.p1.z * GLOBE_RADIUS * cosY;
      const y2_1 = c.p1.y * GLOBE_RADIUS * cosX - z1_1 * sinX;
      const z2_1 = c.p1.y * GLOBE_RADIUS * sinX + z1_1 * cosX;

      const x1_2 = c.p2.x * GLOBE_RADIUS * cosY - c.p2.z * GLOBE_RADIUS * sinY;
      const z1_2 = c.p2.x * GLOBE_RADIUS * sinY + c.p2.z * GLOBE_RADIUS * cosY;
      const y2_2 = c.p2.y * GLOBE_RADIUS * cosX - z1_2 * sinX;
      const z2_2 = c.p2.y * GLOBE_RADIUS * sinX + z1_2 * cosX;

      if (z2_1 > -50 && z2_2 > -50) {
        const fov1 = SCALE / (z2_1 + CAMERA_DISTANCE);
        const fov2 = SCALE / (z2_2 + CAMERA_DISTANCE);
        const projX1 = x1_1 * fov1 + centerX;
        const projY1 = y2_1 * fov1 + centerY;
        const projX2 = x1_2 * fov2 + centerX;
        const projY2 = y2_2 * fov2 + centerY;

        const pulseVal = Math.sin(time * 2 + c.phase) * 0.3 + 0.7;
        const avgZ = (z2_1 + z2_2) / 2;
        const depthAlpha = Math.max(0.04, (avgZ + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));

        ctx.beginPath();
        ctx.moveTo(projX1, projY1);
        ctx.lineTo(projX2, projY2);
        ctx.strokeStyle = \`rgba(255, 60, 0, \${depthAlpha * pulseVal * 0.35})\`;
        ctx.lineWidth = 1 * pulseVal;
        ctx.stroke();
      }
    });

    // Update HUD console log
    if (display && Math.random() < 0.05) {
      const temp = 1200 + Math.random() * 95;
      const flow = 4.0 + Math.random() * 1.5;
      const stability = isDragging ? 'UNSTABLE // WARNING' : 'STABLE';
      display.textContent = \`TEMP: \${temp.toFixed(1)}°C // FLOW: \${flow.toFixed(2)}m/s // FAULT: \${stability}\`;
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
  ts: `// Volcanic Magma Globe TS Definitions
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
interface MagmaPoint {
  x: number;
  y: number;
  z: number;
  pulseSpeed: number;
  pulsePhase: number;
  baseSize: number;
  heatColor: string;
}
interface Ember {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  decay: number;
  size: number;
}
interface TectonicCrack {
  p1: MagmaPoint;
  p2: MagmaPoint;
  phase: number;
}

const container = document.getElementById('magma-globe-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#magma-globe-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const display = container.querySelector('#magma-globe-coords') as HTMLSpanElement;

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.3;
  let angleY = 0.5;
  let targetAngleX = 0.3;
  let targetAngleY = 0.5;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.003;
  let velocityY = 0;

  const embers: Ember[] = [];
  const maxEmbers = 60;
  const cracks: TectonicCrack[] = [];
  const landPoints: MagmaPoint[] = [];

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

      const step = 4.2;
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
              pulseSpeed: 0.04 + Math.random() * 0.05,
              pulsePhase: Math.random() * Math.PI * 2,
              baseSize: 1 + Math.random() * 1.5,
              heatColor: Math.random() > 0.4 ? 'rgba(255, 75, 0, ' : 'rgba(255, 160, 0, '
            });
          }
        }
      }

      for (let i = 0; i < 40; i++) {
        const p1 = landPoints[Math.floor(Math.random() * landPoints.length)];
        if (!p1) continue;
        let p2: MagmaPoint | null = null;
        let minDist = 0.2;
        for (let j = 0; j < 50; j++) {
          const testPt = landPoints[Math.floor(Math.random() * landPoints.length)];
          if (testPt && testPt !== p1) {
            const dist = Math.sqrt(Math.pow(testPt.x - p1.x, 2) + Math.pow(testPt.y - p1.y, 2) + Math.pow(testPt.z - p1.z, 2));
            if (dist < minDist) {
              p2 = testPt;
              minDist = dist;
            }
          }
        }
        if (p2) {
          cracks.push({ p1, p2, phase: Math.random() * Math.PI * 2 });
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

    if (Math.random() < 0.4 && embers.length < maxEmbers) {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - width / 2;
      const mouseY = e.clientY - rect.top - height / 2;
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const r = GLOBE_RADIUS;
      const ex = (mouseX / SCALE) * CAMERA_DISTANCE;
      const ey = (mouseY / SCALE) * CAMERA_DISTANCE;
      
      embers.push({
        x: (ex * cosY) / r,
        y: ey / r,
        z: (ex * sinY) / r,
        vx: (Math.random() - 0.5) * 0.04,
        vy: -0.01 - Math.random() * 0.03,
        vz: (Math.random() - 0.5) * 0.04,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.02,
        size: 1.5 + Math.random() * 2
      });
    }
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

    time += 0.05;

    if (!isDragging) {
      targetAngleY += velocityX;
      targetAngleX += velocityY;
      velocityX *= 0.96;
      velocityY *= 0.96;
      if (Math.abs(velocityX) < 0.001) velocityX = 0.0015;
    }

    angleX += (targetAngleX - angleX) * 0.12;
    angleY += (targetAngleY - angleY) * 0.12;

    ctx.fillStyle = 'rgba(5, 2, 2, 0.3)';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;

    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    const renderPoints: any[] = [];

    landPoints.forEach(p => {
      p.pulsePhase += p.pulseSpeed;
      const pulseVal = Math.sin(p.pulsePhase) * 0.35 + 0.65;

      const bx = p.x * GLOBE_RADIUS;
      const by = p.y * GLOBE_RADIUS;
      const bz = p.z * GLOBE_RADIUS;

      const x1 = bx * cosY - bz * sinY;
      const z1 = bx * sinY + bz * cosY;
      const y2 = by * cosX - z1 * sinX;
      const z2 = by * sinX + z1 * cosX;

      const fov = SCALE / (z2 + CAMERA_DISTANCE);
      const projX = x1 * fov + centerX;
      const projY = y2 * fov + centerY;

      renderPoints.push({
        type: 'dot',
        projX,
        projY,
        z: z2,
        size: p.baseSize * (1 + pulseVal * 0.4),
        color: p.heatColor,
        alpha: pulseVal,
        isBack: z2 < 0
      });
    });

    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.x += e.vx;
      e.y += e.vy;
      e.z += e.vz;
      e.life -= e.decay;

      if (e.life <= 0) {
        embers.splice(i, 1);
        continue;
      }

      const ex = e.x * GLOBE_RADIUS * 1.15;
      const ey = e.y * GLOBE_RADIUS * 1.15;
      const ez = e.z * GLOBE_RADIUS * 1.15;

      const x1 = ex * cosY - ez * sinY;
      const z1 = ex * sinY + ez * cosY;
      const y2 = ey * cosX - z1 * sinX;
      const z2 = ez * sinX + z1 * cosX;

      const fov = SCALE / (z2 + CAMERA_DISTANCE);
      const projX = x1 * fov + centerX;
      const projY = y2 * fov + centerY;

      renderPoints.push({
        type: 'ember',
        projX,
        projY,
        z: z2,
        size: e.size * e.life,
        color: \`rgba(255, \${Math.floor(100 + e.life * 155)}, 0, \`,
        alpha: e.life,
        isBack: z2 < 0
      });
    }

    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.15 * p.alpha : depthAlpha * 0.85 * p.alpha;
      
      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? p.size * 0.6 : p.size, 0, Math.PI * 2);
      ctx.fillStyle = \`\${p.color}\${opacity})\`;
      
      if (p.type === 'ember') {
        ctx.shadowBlur = p.isBack ? 0 : 8;
        ctx.shadowColor = 'rgba(255, 80, 0, 0.8)';
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    cracks.forEach(c => {
      const x1_1 = c.p1.x * GLOBE_RADIUS * cosY - c.p1.z * GLOBE_RADIUS * sinY;
      const z1_1 = c.p1.x * GLOBE_RADIUS * sinY + c.p1.z * GLOBE_RADIUS * cosY;
      const y2_1 = c.p1.y * GLOBE_RADIUS * cosX - z1_1 * sinX;
      const z2_1 = c.p1.y * GLOBE_RADIUS * sinX + z1_1 * cosX;

      const x1_2 = c.p2.x * GLOBE_RADIUS * cosY - c.p2.z * GLOBE_RADIUS * sinY;
      const z1_2 = c.p2.x * GLOBE_RADIUS * sinY + c.p2.z * GLOBE_RADIUS * cosY;
      const y2_2 = c.p2.y * GLOBE_RADIUS * cosX - z1_2 * sinX;
      const z2_2 = c.p2.y * GLOBE_RADIUS * sinX + z1_2 * cosX;

      if (z2_1 > -50 && z2_2 > -50) {
        const fov1 = SCALE / (z2_1 + CAMERA_DISTANCE);
        const fov2 = SCALE / (z2_2 + CAMERA_DISTANCE);
        const projX1 = x1_1 * fov1 + centerX;
        const projY1 = y2_1 * fov1 + centerY;
        const projX2 = x1_2 * fov2 + centerX;
        const projY2 = y2_2 * fov2 + centerY;

        const pulseVal = Math.sin(time * 2 + c.phase) * 0.3 + 0.7;
        const avgZ = (z2_1 + z2_2) / 2;
        const depthAlpha = Math.max(0.04, (avgZ + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));

        ctx.beginPath();
        ctx.moveTo(projX1, projY1);
        ctx.lineTo(projX2, projY2);
        ctx.strokeStyle = \`rgba(255, 60, 0, \${depthAlpha * pulseVal * 0.35})\`;
        ctx.lineWidth = 1 * pulseVal;
        ctx.stroke();
      }
    });

    if (display && Math.random() < 0.05) {
      const temp = 1200 + Math.random() * 95;
      const flow = 4.0 + Math.random() * 1.5;
      const stability = isDragging ? 'UNSTABLE // WARNING' : 'STABLE';
      display.textContent = \`TEMP: \${temp.toFixed(1)}°C // FLOW: \${flow.toFixed(2)}m/s // FAULT: \${stability}\`;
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
  css: `/* Volcanic Magma Globe styles */
.globe-sandbox.magma-theme {
  position: relative;
  width: 100%;
  height: 520px;
  background: #050202;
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

.hud-scanner-line.red-scanner {
  width: 80px;
  height: 2px;
  background: #f97316;
  box-shadow: 0 0 10px #ea580c;
  animation: scan-left-right 3s ease-in-out infinite alternate;
}

.hud-data-panel {
  background: rgba(12, 6, 6, 0.75);
  border: 1px solid rgba(255, 60, 0, 0.08);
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
  color: #854d0e;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.hud-value {
  font-size: 10.5px;
  color: #ea580c;
  font-weight: 500;
}
`
};
