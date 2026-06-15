import { WORLD_MAP_BASE64 } from './world-data.js';

export const component = {
  id: 'luxury-gold-contour-globe',
  name: 'Luxury Gold Contour Globe',
  category: 'globe',
  tag: 'Topographic 3D',
  html: `<div class="globe-sandbox luxury-gold-theme" id="luxury-gold-globe-container">
  <canvas class="globe-canvas" id="luxury-gold-globe-canvas"></canvas>
  <div class="globe-overlay-hud">
    <div class="hud-scanner-line luxury-scanner"></div>
    <div class="hud-data-panel">
      <span class="hud-label">TOPOGRAPHIC LAYER SCANNER</span>
      <span class="hud-value" id="luxury-gold-globe-stats">CONTOUR LAYERS: 12 // GOLD: 24K // RESOLUTION: ULTRA-HD</span>
    </div>
  </div>
</div>`,
  js: `// Luxury Gold Contour Globe Implementation
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
const container = document.getElementById('luxury-gold-globe-container');
if (container) {
  const canvas = container.querySelector('#luxury-gold-globe-canvas');
  const ctx = canvas.getContext('2d');
  const statsDisplay = container.querySelector('#luxury-gold-globe-stats');

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.35;
  let angleY = 0.4;
  let targetAngleX = 0.35;
  let targetAngleY = 0.4;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.0025;
  let velocityY = 0;

  // Specular light source coordinate (Top-Left Front)
  const lightVec = { x: -0.57, y: -0.57, z: 0.57 };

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

      // Scan at 4.2-degree steps for top-tier gold contour density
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
              baseSize: 1 + Math.random() * 1.2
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

    velocityX = dx * 0.0002;
    velocityY = -dy * 0.0002;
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

    time += 0.03;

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

    // Matte black premium background
    ctx.fillStyle = '#060608';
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

    // Draw watch-style bezel orbital rings floating around the globe
    const drawBezelRing = (radiusScale, axisRotation, opacity) => {
      const points = [];
      const steps = 64;
      const r = GLOBE_RADIUS * radiusScale;

      for (let i = 0; i <= steps; i++) {
        const theta = (i * Math.PI * 2) / steps;
        
        // Inclined ring coordinates
        let x = r * Math.sin(theta);
        let y = r * Math.cos(theta) * Math.sin(axisRotation);
        let z = r * Math.cos(theta) * Math.cos(axisRotation);

        const rot = rotatePt(x, y, z);
        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        points.push({ x: rot.x * fov + centerX, y: rot.y * fov + centerY, z: rot.z });
      }

      ctx.beginPath();
      points.forEach((p, idx) => {
        const alpha = Math.max(0.02, (p.z + r) / (2 * r));
        ctx.strokeStyle = \`rgba(212, 175, 55, \${alpha * opacity})\`;
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    };

    // Render outer rings with slow offset speeds
    drawBezelRing(1.15, 0.4 + Math.sin(time * 0.1) * 0.1, 0.12);
    drawBezelRing(1.22, -0.3 + Math.cos(time * 0.1) * 0.1, 0.08);

    // Process topographic land points
    const renderPoints = [];
    landPoints.forEach(p => {
      const rot = rotatePt(p.x, p.y, p.z);
      const fov = SCALE / (rot.z + CAMERA_DISTANCE);
      const projX = rot.x * fov + centerX;
      const projY = rot.y * fov + centerY;

      // Specular light calculations for golden glint shimmer reflection
      // Dot product of rotated coordinate (acting as normal) and lightVec
      const normalX = rot.x;
      const normalY = rot.y;
      const normalZ = rot.z;
      const len = Math.sqrt(normalX*normalX + normalY*normalY + normalZ*normalZ);
      
      let glint = 0;
      if (len > 0) {
        const nx = normalX / len;
        const ny = normalY / len;
        const nz = normalZ / len;
        glint = Math.max(0, nx * lightVec.x + ny * lightVec.y + nz * lightVec.z);
      }

      // High specular exponent for sharp shimmers
      const specularGlint = Math.pow(glint, 8); 

      renderPoints.push({
        projX,
        projY,
        z: rot.z,
        size: p.baseSize,
        glint: specularGlint,
        isBack: rot.z < 0
      });
    });

    // Sort and draw gold points
    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.18 : depthAlpha * 0.82;

      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? p.size * 0.75 : p.size + p.glint * 2, 0, Math.PI * 2);

      if (!p.isBack && p.glint > 0.45) {
        // Shimmering white-gold highlight
        ctx.fillStyle = \`rgba(255, 245, 210, \${opacity * (1 + p.glint)})\`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
      } else {
        // Standard rich gold color
        ctx.fillStyle = \`rgba(212, 175, 55, \${opacity})\`;
      }

      ctx.fill();
      ctx.shadowBlur = 0; // reset shadow
    });

    // Update HUD console values
    if (statsDisplay && Math.random() < 0.05) {
      statsDisplay.textContent = \`CONTOUR LAYERS: 12 // GOLD PURITY: 24K // RESOLUTION: ULTRA-HD\`;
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
  ts: `// Luxury Gold Contour Globe TS Definitions
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
interface GoldPoint {
  x: number;
  y: number;
  z: number;
  baseSize: number;
}

const container = document.getElementById('luxury-gold-globe-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#luxury-gold-globe-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const statsDisplay = container.querySelector('#luxury-gold-globe-stats') as HTMLSpanElement;

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.35;
  let angleY = 0.4;
  let targetAngleX = 0.35;
  let targetAngleY = 0.4;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.0025;
  let velocityY = 0;

  const lightVec = { x: -0.57, y: -0.57, z: 0.57 };
  const landPoints: GoldPoint[] = [];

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
              baseSize: 1 + Math.random() * 1.2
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

    velocityX = dx * 0.0002;
    velocityY = -dy * 0.0002;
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

    time += 0.03;

    if (!isDragging) {
      targetAngleY += velocityX;
      targetAngleX += velocityY;
      velocityX *= 0.96;
      velocityY *= 0.96;
      if (Math.abs(velocityX) < 0.001) velocityX = 0.0015;
    }

    angleX += (targetAngleX - angleX) * 0.12;
    angleY += (targetAngleY - angleY) * 0.12;

    ctx.fillStyle = '#060608';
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

    const drawBezelRing = (radiusScale: number, axisRotation: number, opacity: number) => {
      const points: any[] = [];
      const steps = 64;
      const r = GLOBE_RADIUS * radiusScale;

      for (let i = 0; i <= steps; i++) {
        const theta = (i * Math.PI * 2) / steps;
        
        let x = r * Math.sin(theta);
        let y = r * Math.cos(theta) * Math.sin(axisRotation);
        let z = r * Math.cos(theta) * Math.cos(axisRotation);

        const rot = rotatePt(x, y, z);
        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        points.push({ x: rot.x * fov + centerX, y: rot.y * fov + centerY, z: rot.z });
      }

      ctx.beginPath();
      points.forEach((p, idx) => {
        const alpha = Math.max(0.02, (p.z + r) / (2 * r));
        ctx.strokeStyle = \`rgba(212, 175, 55, \${alpha * opacity})\`;
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    };

    drawBezelRing(1.15, 0.4 + Math.sin(time * 0.1) * 0.1, 0.12);
    drawBezelRing(1.22, -0.3 + Math.cos(time * 0.1) * 0.1, 0.08);

    const renderPoints: any[] = [];
    landPoints.forEach(p => {
      const rot = rotatePt(p.x, p.y, p.z);
      const fov = SCALE / (rot.z + CAMERA_DISTANCE);
      const projX = rot.x * fov + centerX;
      const projY = rot.y * fov + centerY;

      const normalX = rot.x;
      const normalY = rot.y;
      const normalZ = rot.z;
      const len = Math.sqrt(normalX*normalX + normalY*normalY + normalZ*normalZ);
      
      let glint = 0;
      if (len > 0) {
        const nx = normalX / len;
        const ny = normalY / len;
        const nz = normalZ / len;
        glint = Math.max(0, nx * lightVec.x + ny * lightVec.y + nz * lightVec.z);
      }

      const specularGlint = Math.pow(glint, 8);

      renderPoints.push({
        projX,
        projY,
        z: rot.z,
        size: p.baseSize,
        glint: specularGlint,
        isBack: rot.z < 0
      });
    });

    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.18 : depthAlpha * 0.82;

      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? p.size * 0.75 : p.size + p.glint * 2, 0, Math.PI * 2);

      if (!p.isBack && p.glint > 0.45) {
        ctx.fillStyle = \`rgba(255, 245, 210, \${opacity * (1 + p.glint)})\`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(212, 175, 55, 0.8)';
      } else {
        ctx.fillStyle = \`rgba(212, 175, 55, \${opacity})\`;
      }

      ctx.fill();
      ctx.shadowBlur = 0;
    });

    if (statsDisplay && Math.random() < 0.05) {
      statsDisplay.textContent = \`CONTOUR LAYERS: 12 // GOLD PURITY: 24K // RESOLUTION: ULTRA-HD\`;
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
  css: `/* Luxury Gold Contour Globe styles */
.globe-sandbox.luxury-gold-theme {
  position: relative;
  width: 100%;
  height: 520px;
  background: #060608;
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

.hud-scanner-line.luxury-scanner {
  width: 80px;
  height: 2px;
  background: #d4af37;
  box-shadow: 0 0 10px #d4af37;
  animation: scan-left-right 3s ease-in-out infinite alternate;
}

.hud-data-panel {
  background: rgba(6, 6, 8, 0.75);
  border: 1px solid rgba(212, 175, 55, 0.08);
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
  color: #a68a2b;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.hud-value {
  font-size: 10.5px;
  color: #d4af37;
  font-weight: 500;
}
`
};
