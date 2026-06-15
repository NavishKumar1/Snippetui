import { WORLD_MAP_BASE64 } from './world-data.js';

export const component = {
  id: 'cosmic-nebula-globe',
  name: 'Cosmic Nebula Globe',
  category: 'globe',
  tag: 'Stellar 3D',
  html: `<div class="globe-sandbox nebula-theme" id="nebula-globe-container">
  <canvas class="globe-canvas" id="nebula-globe-canvas"></canvas>
  <div class="globe-overlay-hud">
    <div class="hud-scanner-line gold-scanner"></div>
    <div class="hud-data-panel">
      <span class="hud-label">COSMIC DUST RESOLUTION</span>
      <span class="hud-value" id="nebula-globe-stats">SPECTRUM: INFRARED // SECTOR MASS: 8.5x10⁻⁸</span>
    </div>
  </div>
</div>`,
  js: `// Cosmic Nebula Globe Implementation
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
const container = document.getElementById('nebula-globe-container');
if (container) {
  const canvas = container.querySelector('#nebula-globe-canvas');
  const ctx = canvas.getContext('2d');
  const statsDisplay = container.querySelector('#nebula-globe-stats');

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = -0.15;
  let angleY = 0.4;
  let targetAngleX = -0.15;
  let targetAngleY = 0.4;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.0025;
  let velocityY = 0;

  // Swarm physical parameters
  let scatterFactor = 0;
  let targetScatter = 0;

  // Starfield background
  const stars = [];
  for (let i = 0; i < 120; i++) {
    stars.push({
      x: (Math.random() - 0.5) * width * 2,
      y: (Math.random() - 0.5) * height * 2,
      z: Math.random() * 500 + 200,
      size: 0.5 + Math.random() * 1.2,
      twinkle: Math.random() * Math.PI
    });
  }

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

      // Scan at 4.5-degree steps for dust density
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
              homeX: x,
              homeY: y,
              homeZ: z,
              offsetX: (Math.random() - 0.5) * 0.25,
              offsetY: (Math.random() - 0.5) * 0.25,
              offsetZ: (Math.random() - 0.5) * 0.25,
              noisePhase: Math.random() * Math.PI * 2,
              noiseSpeed: 0.02 + Math.random() * 0.03,
              size: 0.8 + Math.random() * 1.4,
              color: Math.random() > 0.6 ? 'rgba(236, 72, 153, ' : (Math.random() > 0.4 ? 'rgba(168, 85, 247, ' : 'rgba(234, 179, 8, ') // Pink vs Purple vs Gold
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
    targetScatter = 30; // scatter stardust outwards
  };

  const onMouseMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startMouseX;
    const dy = e.clientY - startMouseY;

    targetAngleY = startAngleY + dx * 0.005;
    targetAngleX = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, startAngleX - dy * 0.005));

    velocityX = dx * 0.0002;
    velocityY = -dy * 0.0002;
    targetScatter = Math.min(75, targetScatter + Math.sqrt(dx*dx + dy*dy) * 0.1);
  };

  const onMouseUp = () => {
    isDragging = false;
    container.style.cursor = 'grab';
    targetScatter = 0; // return to home continents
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
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    if (!visible) return;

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

    scatterFactor += (targetScatter - scatterFactor) * 0.08;

    // Dark space background
    ctx.fillStyle = '#030206';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;

    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    // Draw space gas nebula gradient backdrop
    const nebulaGrad = ctx.createRadialGradient(centerX, centerY, GLOBE_RADIUS * 0.15, centerX, centerY, GLOBE_RADIUS * 1.35);
    nebulaGrad.addColorStop(0, 'rgba(88, 28, 135, 0.16)');
    nebulaGrad.addColorStop(0.5, 'rgba(219, 39, 119, 0.07)');
    nebulaGrad.addColorStop(0.8, 'rgba(234, 179, 8, 0.02)');
    nebulaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = nebulaGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, GLOBE_RADIUS * 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Draw background stars
    stars.forEach(s => {
      s.twinkle += 0.04;
      const opacity = 0.2 + Math.max(0, Math.sin(s.twinkle)) * 0.8;
      
      // Project static stars slightly matching the camera angle depth
      const sx = s.x - (angleY * 20);
      const sy = s.y - (angleX * 20);
      const fov = SCALE / s.z;
      const projX = sx * fov + centerX;
      const projY = sy * fov + centerY;

      if (projX >= 0 && projX <= width && projY >= 0 && projY <= height) {
        ctx.beginPath();
        ctx.arc(projX, projY, s.size, 0, Math.PI * 2);
        ctx.fillStyle = \`rgba(255, 255, 255, \${opacity})\`;
        ctx.fill();
      }
    });

    // Process stardust land points
    const renderPoints = [];
    landPoints.forEach(p => {
      p.noisePhase += p.noiseSpeed;
      const wave = Math.sin(p.noisePhase);

      // Spherical coordinates
      const bx = p.homeX * GLOBE_RADIUS;
      const by = p.homeY * GLOBE_RADIUS;
      const bz = p.homeZ * GLOBE_RADIUS;

      // Add noise waves + scatter factor on click
      const sx = bx + p.offsetX * (wave * 6 + scatterFactor * 20);
      const sy = by + p.offsetY * (wave * 6 + scatterFactor * 20);
      const sz = bz + p.offsetZ * (wave * 6 + scatterFactor * 20);

      // 3D rotation
      const x1 = sx * cosY - sz * sinY;
      const z1 = sx * sinY + sz * cosY;
      const y2 = sy * cosX - z1 * sinX;
      const z2 = sy * sinX + z1 * cosX;

      const fov = SCALE / (z2 + CAMERA_DISTANCE);
      const projX = x1 * fov + centerX;
      const projY = y2 * fov + centerY;

      renderPoints.push({
        projX,
        projY,
        z: z2,
        size: p.size,
        color: p.color,
        isBack: z2 < 0
      });
    });

    // Sort and draw stardust particles
    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.15 : depthAlpha * 0.85;

      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? p.size * 0.6 : p.size, 0, Math.PI * 2);
      ctx.fillStyle = \`\${p.color}\${opacity})\`;
      ctx.fill();
    });

    // Update HUD console values
    if (statsDisplay && Math.random() < 0.05) {
      const density = 8.0 + Math.random() * 1.5;
      statsDisplay.textContent = \`SPECTRUM: INFRARED // SECTOR DUST DENSITY: \${density.toFixed(2)}x10⁻⁸ // SYS: LOCKED\`;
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
  ts: `// Cosmic Nebula Globe TS Definitions
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  twinkle: number;
}
interface NebulaPoint {
  homeX: number;
  homeY: number;
  homeZ: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  noisePhase: number;
  noiseSpeed: number;
  size: number;
  color: string;
}

const container = document.getElementById('nebula-globe-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#nebula-globe-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const statsDisplay = container.querySelector('#nebula-globe-stats') as HTMLSpanElement;

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = -0.15;
  let angleY = 0.4;
  let targetAngleX = -0.15;
  let targetAngleY = 0.4;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.0025;
  let velocityY = 0;

  let scatterFactor = 0;
  let targetScatter = 0;

  const stars: Star[] = [];
  for (let i = 0; i < 120; i++) {
    stars.push({
      x: (Math.random() - 0.5) * width * 2,
      y: (Math.random() - 0.5) * height * 2,
      z: Math.random() * 500 + 200,
      size: 0.5 + Math.random() * 1.2,
      twinkle: Math.random() * Math.PI
    });
  }

  const landPoints: NebulaPoint[] = [];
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
              homeX: x,
              homeY: y,
              homeZ: z,
              offsetX: (Math.random() - 0.5) * 0.25,
              offsetY: (Math.random() - 0.5) * 0.25,
              offsetZ: (Math.random() - 0.5) * 0.25,
              noisePhase: Math.random() * Math.PI * 2,
              noiseSpeed: 0.02 + Math.random() * 0.03,
              size: 0.8 + Math.random() * 1.4,
              color: Math.random() > 0.6 ? 'rgba(236, 72, 153, ' : (Math.random() > 0.4 ? 'rgba(168, 85, 247, ' : 'rgba(234, 179, 8, ')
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
    targetScatter = 30;
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - startMouseX;
    const dy = e.clientY - startMouseY;

    targetAngleY = startAngleY + dx * 0.005;
    targetAngleX = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, startAngleX - dy * 0.005));

    velocityX = dx * 0.0002;
    velocityY = -dy * 0.0002;
    targetScatter = Math.min(75, targetScatter + Math.sqrt(dx*dx + dy*dy) * 0.1);
  };

  const onMouseUp = () => {
    isDragging = false;
    container.style.cursor = 'grab';
    targetScatter = 0;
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
  const loop = () => {
    if (!active) return;
    requestAnimationFrame(loop);

    if (!visible) return;

    if (!isDragging) {
      targetAngleY += velocityX;
      targetAngleX += velocityY;
      velocityX *= 0.96;
      velocityY *= 0.96;
      if (Math.abs(velocityX) < 0.001) velocityX = 0.0015;
    }

    angleX += (targetAngleX - angleX) * 0.12;
    angleY += (targetAngleY - angleY) * 0.12;

    scatterFactor += (targetScatter - scatterFactor) * 0.08;

    ctx.fillStyle = '#030206';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;

    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    const nebulaGrad = ctx.createRadialGradient(centerX, centerY, GLOBE_RADIUS * 0.15, centerX, centerY, GLOBE_RADIUS * 1.35);
    nebulaGrad.addColorStop(0, 'rgba(88, 28, 135, 0.16)');
    nebulaGrad.addColorStop(0.5, 'rgba(219, 39, 119, 0.07)');
    nebulaGrad.addColorStop(0.8, 'rgba(234, 179, 8, 0.02)');
    nebulaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = nebulaGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, GLOBE_RADIUS * 1.35, 0, Math.PI * 2);
    ctx.fill();

    stars.forEach(s => {
      s.twinkle += 0.04;
      const opacity = 0.2 + Math.max(0, Math.sin(s.twinkle)) * 0.8;
      
      const sx = s.x - (angleY * 20);
      const sy = s.y - (angleX * 20);
      const fov = SCALE / s.z;
      const projX = sx * fov + centerX;
      const projY = sy * fov + centerY;

      if (projX >= 0 && projX <= width && projY >= 0 && projY <= height) {
        ctx.beginPath();
        ctx.arc(projX, projY, s.size, 0, Math.PI * 2);
        ctx.fillStyle = \`rgba(255, 255, 255, \${opacity})\`;
        ctx.fill();
      }
    });

    const renderPoints: any[] = [];
    landPoints.forEach(p => {
      p.noisePhase += p.noiseSpeed;
      const wave = Math.sin(p.noisePhase);

      const bx = p.homeX * GLOBE_RADIUS;
      const by = p.homeY * GLOBE_RADIUS;
      const bz = p.homeZ * GLOBE_RADIUS;

      const sx = bx + p.offsetX * (wave * 6 + scatterFactor * 20);
      const sy = by + p.offsetY * (wave * 6 + scatterFactor * 20);
      const sz = bz + p.offsetZ * (wave * 6 + scatterFactor * 20);

      const x1 = sx * cosY - sz * sinY;
      const z1 = sx * sinY + sz * cosY;
      const y2 = sy * cosX - z1 * sinX;
      const z2 = sy * sinX + z1 * cosX;

      const fov = SCALE / (z2 + CAMERA_DISTANCE);
      const projX = x1 * fov + centerX;
      const projY = y2 * fov + centerY;

      renderPoints.push({
        projX,
        projY,
        z: z2,
        size: p.size,
        color: p.color,
        isBack: z2 < 0
      });
    });

    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.15 : depthAlpha * 0.85;

      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? p.size * 0.6 : p.size, 0, Math.PI * 2);
      ctx.fillStyle = \`\${p.color}\${opacity})\`;
      ctx.fill();
    });

    if (statsDisplay && Math.random() < 0.05) {
      const density = 8.0 + Math.random() * 1.5;
      statsDisplay.textContent = \`SPECTRUM: INFRARED // SECTOR DUST DENSITY: \${density.toFixed(2)}x10⁻⁸ // SYS: LOCKED\`;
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
  css: `/* Cosmic Nebula Globe styles */
.globe-sandbox.nebula-theme {
  position: relative;
  width: 100%;
  height: 520px;
  background: #030206;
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

.hud-scanner-line.gold-scanner {
  width: 80px;
  height: 2px;
  background: #eab308;
  box-shadow: 0 0 10px #ca8a04;
  animation: scan-left-right 3s ease-in-out infinite alternate;
}

.hud-data-panel {
  background: rgba(3, 2, 8, 0.75);
  border: 1px solid rgba(234, 179, 8, 0.08);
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
  color: #a16207;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.hud-value {
  font-size: 10.5px;
  color: #eab308;
  font-weight: 500;
}
`
};
