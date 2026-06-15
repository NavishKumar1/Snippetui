import { WORLD_MAP_BASE64 } from './world-data.js';

export const component = {
  id: 'cyber-synapse-globe',
  name: 'Cyber Synapse Globe',
  category: 'globe',
  tag: 'Digital 3D',
  html: `<div class="globe-sandbox synapse-theme" id="synapse-globe-container">
  <canvas class="globe-canvas" id="synapse-globe-canvas"></canvas>
  <div class="globe-overlay-hud">
    <div class="hud-scanner-line blue-scanner"></div>
    <div class="hud-data-panel">
      <span class="hud-label">COGNITIVE SYNAPSE MATRIX</span>
      <span class="hud-value" id="synapse-globe-stats">SYNAPSE FLOW: 1.2 PB/s // HUBS: 1,024 // STATUS: SECURE</span>
    </div>
  </div>
</div>`,
  js: `// Cyber Synapse Globe Implementation
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
const container = document.getElementById('synapse-globe-container');
if (container) {
  const canvas = container.querySelector('#synapse-globe-canvas');
  const ctx = canvas.getContext('2d');
  const statsDisplay = container.querySelector('#synapse-globe-stats');

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.2;
  let angleY = 0.7;
  let targetAngleX = 0.2;
  let targetAngleY = 0.7;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.003;
  let velocityY = 0;

  // Synapse hubs and pathways
  const hubs = [];
  const pathways = [];
  const activePulses = [];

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

      // Scan at 4.5-degree steps for standard neural grid mesh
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

      // Establish 18 cognitive hubs geographically on the landmasses
      for (let i = 0; i < 18; i++) {
        const pt = landPoints[Math.floor(Math.random() * landPoints.length)];
        if (pt) {
          hubs.push({
            x: pt.x,
            y: pt.y,
            z: pt.z,
            pulse: Math.random() * Math.PI,
            id: i
          });
        }
      }

      // Connect hubs close to each other with synaptic pathways
      for (let i = 0; i < hubs.length; i++) {
        const h1 = hubs[i];
        // Connect to 3 nearest hubs
        const dists = hubs
          .map((h2, idx) => {
            if (idx === i) return { hub: null, d: Infinity };
            const d = Math.sqrt(Math.pow(h2.x - h1.x, 2) + Math.pow(h2.y - h1.y, 2) + Math.pow(h2.z - h1.z, 2));
            return { hub: h2, d };
          })
          .sort((a, b) => a.d - b.d);

        for (let j = 0; j < 3; j++) {
          if (dists[j] && dists[j].hub) {
            const h2 = dists[j].hub;
            // Prevent duplicate paths
            if (!pathways.some(p => (p.from === h1.id && p.to === h2.id) || (p.from === h2.id && p.to === h1.id))) {
              pathways.push({ from: h1.id, to: h2.id, fromHub: h1, toHub: h2 });
            }
          }
        }
      }
    };
  };

  initLandDots();

  // Trigger natural synapse flow pulses periodically
  const pulseInterval = setInterval(() => {
    if (pathways.length > 0 && activePulses.length < 35) {
      const path = pathways[Math.floor(Math.random() * pathways.length)];
      activePulses.push({
        path,
        progress: 0,
        speed: 0.012 + Math.random() * 0.016,
        color: '#60a5fa' // blue synapse pulse
      });
    }
  }, 350);

  // Mouse interaction hooks
  const onMouseDown = (e) => {
    isDragging = true;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
    startAngleX = targetAngleX;
    startAngleY = targetAngleY;
    container.style.cursor = 'grabbing';

    // Trigger cascading synapse event at the drag position
    if (hubs.length > 0) {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - width / 2;
      const mouseY = e.clientY - rect.top - height / 2;
      
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      // Back-project screen coords to sphere
      const r = GLOBE_RADIUS;
      const tx = (mouseX / SCALE) * CAMERA_DISTANCE;
      const ty = (mouseY / SCALE) * CAMERA_DISTANCE;

      // Find closest hub
      let closestHub = null;
      let minDist = Infinity;
      hubs.forEach(h => {
        // Rotate hub
        const hx = h.x * GLOBE_RADIUS;
        const hy = h.y * GLOBE_RADIUS;
        const hz = h.z * GLOBE_RADIUS;
        const x1 = hx * cosY - hz * sinY;
        const z1 = hx * sinY + hz * cosY;
        const y2 = hy * cosX - z1 * sinX;

        const d = Math.sqrt(Math.pow(x1 - tx, 2) + Math.pow(y2 - ty, 2));
        if (d < minDist) {
          minDist = d;
          closestHub = h;
        }
      });

      // Trigger cascades from the closest hub
      if (closestHub && minDist < 60) {
        pathways.forEach(p => {
          if (p.from === closestHub.id || p.to === closestHub.id) {
            activePulses.push({
              path: p,
              progress: p.from === closestHub.id ? 0 : 1,
              speed: p.from === closestHub.id ? 0.035 : -0.035, // fast cascade speed
              color: '#38bdf8' // neon cyan cascade
            });
          }
        });
      }
    }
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

    // Fade background to trace trails
    ctx.fillStyle = 'rgba(2, 3, 8, 0.26)';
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

    // Process land base mesh (indigo synapse paths)
    const renderPoints = [];
    landPoints.forEach(p => {
      const rot = rotatePt(p.x * GLOBE_RADIUS, p.y * GLOBE_RADIUS, p.z * GLOBE_RADIUS);
      const fov = SCALE / (rot.z + CAMERA_DISTANCE);
      const projX = rot.x * fov + centerX;
      const projY = rot.y * fov + centerY;

      renderPoints.push({
        projX,
        projY,
        z: rot.z,
        isBack: rot.z < 0
      });
    });

    // Sort and draw land points (dark blue synapse mesh)
    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.14 : depthAlpha * 0.75;

      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? 0.8 : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = p.isBack ? \`rgba(30, 58, 138, \${opacity})\` : \`rgba(37, 99, 235, \${opacity})\`;
      ctx.fill();
    });

    // Draw active pathways (Bezier lines between hubs)
    pathways.forEach(p => {
      const fromRot = rotatePt(p.fromHub.x * GLOBE_RADIUS, p.fromHub.y * GLOBE_RADIUS, p.fromHub.z * GLOBE_RADIUS);
      const toRot = rotatePt(p.toHub.x * GLOBE_RADIUS, p.toHub.y * GLOBE_RADIUS, p.toHub.z * GLOBE_RADIUS);

      if (fromRot.z > -40 || toRot.z > -40) {
        const fromFov = SCALE / (fromRot.z + CAMERA_DISTANCE);
        const toFov = SCALE / (toRot.z + CAMERA_DISTANCE);
        const fx = fromRot.x * fromFov + centerX;
        const fy = fromRot.y * fromFov + centerY;
        const tx = toRot.x * toFov + centerX;
        const ty = toRot.y * toFov + centerY;

        // Quadratic curve offset
        const midX = (fx + tx) / 2;
        const midY = (fy + ty) / 2;
        const dx = midX - centerX;
        const dy = midY - centerY;
        const len = Math.sqrt(dx*dx + dy*dy);

        const cx = midX + (dx / len) * 20;
        const cy = midY + (dy / len) * 20;

        const avgZ = (fromRot.z + toRot.z) / 2;
        const depthAlpha = Math.max(0.04, (avgZ + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));

        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(cx, cy, tx, ty);
        ctx.strokeStyle = \`rgba(59, 130, 246, \${depthAlpha * 0.16})\`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    // Draw active moving synapse pulses
    for (let i = activePulses.length - 1; i >= 0; i--) {
      const pulse = activePulses[i];
      
      // Update pulse progression
      pulse.progress += pulse.speed;
      if (pulse.speed > 0) {
        if (pulse.progress >= 1) {
          activePulses.splice(i, 1);
          continue;
        }
      } else {
        if (pulse.progress <= 0) {
          activePulses.splice(i, 1);
          continue;
        }
      }

      const p = pulse.path;
      const fromRot = rotatePt(p.fromHub.x * GLOBE_RADIUS, p.fromHub.y * GLOBE_RADIUS, p.fromHub.z * GLOBE_RADIUS);
      const toRot = rotatePt(p.toHub.x * GLOBE_RADIUS, p.toHub.y * GLOBE_RADIUS, p.toHub.z * GLOBE_RADIUS);

      if (fromRot.z > -40 || toRot.z > -40) {
        const fromFov = SCALE / (fromRot.z + CAMERA_DISTANCE);
        const toFov = SCALE / (toRot.z + CAMERA_DISTANCE);
        const fx = fromRot.x * fromFov + centerX;
        const fy = fromRot.y * fromFov + centerY;
        const tx = toRot.x * toFov + centerX;
        const ty = toRot.y * toFov + centerY;

        const midX = (fx + tx) / 2;
        const midY = (fy + ty) / 2;
        const dx = midX - centerX;
        const dy = midY - centerY;
        const len = Math.sqrt(dx*dx + dy*dy);
        const cx = midX + (dx / len) * 20;
        const cy = midY + (dy / len) * 20;

        // Quadratic Bezier interpolation
        const t = pulse.progress;
        const px = (1 - t) * (1 - t) * fx + 2 * (1 - t) * t * cx + t * t * tx;
        const py = (1 - t) * (1 - t) * fy + 2 * (1 - t) * t * cy + t * t * ty;

        const avgZ = (fromRot.z + toRot.z) / 2;
        const depthAlpha = Math.max(0.04, (avgZ + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));

        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = pulse.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = pulse.color;
        ctx.globalAlpha = depthAlpha;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    }

    // Draw synapse hubs
    hubs.forEach(h => {
      const rot = rotatePt(h.x * GLOBE_RADIUS, h.y * GLOBE_RADIUS, h.z * GLOBE_RADIUS);
      if (rot.z > -15) {
        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        const projX = rot.x * fov + centerX;
        const projY = rot.y * fov + centerY;

        h.pulse += 0.04;
        const pulseSize = 2 + Math.sin(h.pulse) * 3;

        // Draw hub glowing center
        ctx.beginPath();
        ctx.arc(projX, projY, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#60a5fa';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#3b82f6';
        ctx.fill();
        ctx.shadowBlur = 0;

        // Draw surrounding halo ring
        ctx.beginPath();
        ctx.arc(projX, projY, pulseSize + 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.4)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    });

    // Update HUD console values
    if (statsDisplay && Math.random() < 0.05) {
      const flow = 1.0 + Math.random() * 0.4;
      statsDisplay.textContent = \`SYNAPSE FLOW: \${flow.toFixed(2)} PB/s // HUBS ACTIVE: 18 // STATUS: OPERATIONAL\`;
    }
  };

  loop();

  container.addEventListener('destroyed', () => {
    active = false;
    clearInterval(pulseInterval);
    container.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', handleVisibility);
    observer.disconnect();
  });
}
`,
  ts: `// Cyber Synapse Globe TS Definitions
const WORLD_MAP_BASE64 = "${WORLD_MAP_BASE64}";
interface SynapseHub {
  x: number;
  y: number;
  z: number;
  pulse: number;
  id: number;
}
interface SynapsePath {
  from: number;
  to: number;
  fromHub: SynapseHub;
  toHub: SynapseHub;
}
interface SynapsePulse {
  path: SynapsePath;
  progress: number;
  speed: number;
  color: string;
}

const container = document.getElementById('synapse-globe-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#synapse-globe-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const statsDisplay = container.querySelector('#synapse-globe-stats') as HTMLSpanElement;

  let width = canvas.width = container.clientWidth;
  let height = canvas.height = container.clientHeight;

  const GLOBE_RADIUS = Math.min(width, height) * 0.35;
  const CAMERA_DISTANCE = 500;
  const SCALE = 350;

  let angleX = 0.2;
  let angleY = 0.7;
  let targetAngleX = 0.2;
  let targetAngleY = 0.7;

  let isDragging = false;
  let startMouseX = 0;
  let startMouseY = 0;
  let startAngleX = 0;
  let startAngleY = 0;
  let velocityX = 0.003;
  let velocityY = 0;

  const hubs: SynapseHub[] = [];
  const pathways: SynapsePath[] = [];
  const activePulses: SynapsePulse[] = [];
  const landPoints: { x: number; y: number; z: number }[] = [];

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

      for (let i = 0; i < 18; i++) {
        const pt = landPoints[Math.floor(Math.random() * landPoints.length)];
        if (pt) {
          hubs.push({
            x: pt.x,
            y: pt.y,
            z: pt.z,
            pulse: Math.random() * Math.PI,
            id: i
          });
        }
      }

      for (let i = 0; i < hubs.length; i++) {
        const h1 = hubs[i];
        const dists = hubs
          .map((h2, idx) => {
            if (idx === i) return { hub: null, d: Infinity };
            const d = Math.sqrt(Math.pow(h2.x - h1.x, 2) + Math.pow(h2.y - h1.y, 2) + Math.pow(h2.z - h1.z, 2));
            return { hub: h2, d };
          })
          .sort((a, b) => a.d - b.d);

        for (let j = 0; j < 3; j++) {
          if (dists[j] && dists[j].hub) {
            const h2 = dists[j].hub!;
            if (!pathways.some(p => (p.from === h1.id && p.to === h2.id) || (p.from === h2.id && p.to === h1.id))) {
              pathways.push({ from: h1.id, to: h2.id, fromHub: h1, toHub: h2 });
            }
          }
        }
      }
    };
  };

  initLandDots();

  const pulseInterval = setInterval(() => {
    if (pathways.length > 0 && activePulses.length < 35) {
      const path = pathways[Math.floor(Math.random() * pathways.length)];
      activePulses.push({
        path,
        progress: 0,
        speed: 0.012 + Math.random() * 0.016,
        color: '#60a5fa'
      });
    }
  }, 350);

  const onMouseDown = (e: MouseEvent) => {
    isDragging = true;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
    startAngleX = targetAngleX;
    startAngleY = targetAngleY;
    container.style.cursor = 'grabbing';

    if (hubs.length > 0) {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - width / 2;
      const mouseY = e.clientY - rect.top - height / 2;
      
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      const r = GLOBE_RADIUS;
      const tx = (mouseX / SCALE) * CAMERA_DISTANCE;
      const ty = (mouseY / SCALE) * CAMERA_DISTANCE;

      let closestHub: SynapseHub | null = null;
      let minDist = Infinity;
      hubs.forEach(h => {
        const hx = h.x * GLOBE_RADIUS;
        const hy = h.y * GLOBE_RADIUS;
        const hz = h.z * GLOBE_RADIUS;
        const x1 = hx * cosY - hz * sinY;
        const z1 = hx * sinY + hz * cosY;
        const y2 = hy * cosX - z1 * sinX;

        const d = Math.sqrt(Math.pow(x1 - tx, 2) + Math.pow(y2 - ty, 2));
        if (d < minDist) {
          minDist = d;
          closestHub = h;
        }
      });

      if (closestHub && minDist < 60) {
        pathways.forEach(p => {
          if (p.from === closestHub!.id || p.to === closestHub!.id) {
            activePulses.push({
              path: p,
              progress: p.from === closestHub!.id ? 0 : 1,
              speed: p.from === closestHub!.id ? 0.035 : -0.035,
              color: '#38bdf8'
            });
          }
        });
      }
    }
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

    ctx.fillStyle = 'rgba(2, 3, 8, 0.26)';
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

    const renderPoints: any[] = [];
    landPoints.forEach(p => {
      const rot = rotatePt(p.x * GLOBE_RADIUS, p.y * GLOBE_RADIUS, p.z * GLOBE_RADIUS);
      const fov = SCALE / (rot.z + CAMERA_DISTANCE);
      const projX = rot.x * fov + centerX;
      const projY = rot.y * fov + centerY;

      renderPoints.push({
        projX,
        projY,
        z: rot.z,
        isBack: rot.z < 0
      });
    });

    renderPoints.sort((a, b) => b.z - a.z);

    renderPoints.forEach(p => {
      const depthAlpha = Math.max(0.04, (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));
      const opacity = p.isBack ? depthAlpha * 0.14 : depthAlpha * 0.75;

      ctx.beginPath();
      ctx.arc(p.projX, p.projY, p.isBack ? 0.8 : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = p.isBack ? \`rgba(30, 58, 138, \${opacity})\` : \`rgba(37, 99, 235, \${opacity})\`;
      ctx.fill();
    });

    pathways.forEach(p => {
      const fromRot = rotatePt(p.fromHub.x * GLOBE_RADIUS, p.fromHub.y * GLOBE_RADIUS, p.fromHub.z * GLOBE_RADIUS);
      const toRot = rotatePt(p.toHub.x * GLOBE_RADIUS, p.toHub.y * GLOBE_RADIUS, p.toHub.z * GLOBE_RADIUS);

      if (fromRot.z > -40 || toRot.z > -40) {
        const fromFov = SCALE / (fromRot.z + CAMERA_DISTANCE);
        const toFov = SCALE / (toRot.z + CAMERA_DISTANCE);
        const fx = fromRot.x * fromFov + centerX;
        const fy = fromRot.y * fromFov + centerY;
        const tx = toRot.x * toFov + centerX;
        const ty = toRot.y * toFov + centerY;

        const midX = (fx + tx) / 2;
        const midY = (fy + ty) / 2;
        const dx = midX - centerX;
        const dy = midY - centerY;
        const len = Math.sqrt(dx*dx + dy*dy);

        const cx = midX + (dx / len) * 20;
        const cy = midY + (dy / len) * 20;

        const avgZ = (fromRot.z + toRot.z) / 2;
        const depthAlpha = Math.max(0.04, (avgZ + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));

        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(cx, cy, tx, ty);
        ctx.strokeStyle = \`rgba(59, 130, 246, \${depthAlpha * 0.16})\`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    for (let i = activePulses.length - 1; i >= 0; i--) {
      const pulse = activePulses[i];
      
      pulse.progress += pulse.speed;
      if (pulse.speed > 0) {
        if (pulse.progress >= 1) {
          activePulses.splice(i, 1);
          continue;
        }
      } else {
        if (pulse.progress <= 0) {
          activePulses.splice(i, 1);
          continue;
        }
      }

      const p = pulse.path;
      const fromRot = rotatePt(p.fromHub.x * GLOBE_RADIUS, p.fromHub.y * GLOBE_RADIUS, p.fromHub.z * GLOBE_RADIUS);
      const toRot = rotatePt(p.toHub.x * GLOBE_RADIUS, p.toHub.y * GLOBE_RADIUS, p.toHub.z * GLOBE_RADIUS);

      if (fromRot.z > -40 || toRot.z > -40) {
        const fromFov = SCALE / (fromRot.z + CAMERA_DISTANCE);
        const toFov = SCALE / (toRot.z + CAMERA_DISTANCE);
        const fx = fromRot.x * fromFov + centerX;
        const fy = fromRot.y * fromFov + centerY;
        const tx = toRot.x * toFov + centerX;
        const ty = toRot.y * toFov + centerY;

        const midX = (fx + tx) / 2;
        const midY = (fy + ty) / 2;
        const dx = midX - centerX;
        const dy = midY - centerY;
        const len = Math.sqrt(dx*dx + dy*dy);
        const cx = midX + (dx / len) * 20;
        const cy = midY + (dy / len) * 20;

        const t = pulse.progress;
        const px = (1 - t) * (1 - t) * fx + 2 * (1 - t) * t * cx + t * t * tx;
        const py = (1 - t) * (1 - t) * fy + 2 * (1 - t) * t * cy + t * t * ty;

        const avgZ = (fromRot.z + toRot.z) / 2;
        const depthAlpha = Math.max(0.04, (avgZ + GLOBE_RADIUS) / (2 * GLOBE_RADIUS));

        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = pulse.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = pulse.color;
        ctx.globalAlpha = depthAlpha;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    }

    hubs.forEach(h => {
      const rot = rotatePt(h.x * GLOBE_RADIUS, h.y * GLOBE_RADIUS, h.z * GLOBE_RADIUS);
      if (rot.z > -15) {
        const fov = SCALE / (rot.z + CAMERA_DISTANCE);
        const projX = rot.x * fov + centerX;
        const projY = rot.y * fov + centerY;

        h.pulse += 0.04;
        const pulseSize = 2 + Math.sin(h.pulse) * 3;

        ctx.beginPath();
        ctx.arc(projX, projY, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#60a5fa';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#3b82f6';
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(projX, projY, pulseSize + 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.4)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    });

    if (statsDisplay && Math.random() < 0.05) {
      const flow = 1.0 + Math.random() * 0.4;
      statsDisplay.textContent = \`SYNAPSE FLOW: \${flow.toFixed(2)} PB/s // HUBS ACTIVE: 18 // STATUS: OPERATIONAL\`;
    }
  };

  loop();

  container.addEventListener('destroyed', () => {
    active = false;
    clearInterval(pulseInterval);
    container.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', handleVisibility);
    observer.disconnect();
  });
}
`,
  css: `/* Cyber Synapse Globe styles */
.globe-sandbox.synapse-theme {
  position: relative;
  width: 100%;
  height: 520px;
  background: #020308;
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

.hud-scanner-line.blue-scanner {
  width: 80px;
  height: 2px;
  background: #3b82f6;
  box-shadow: 0 0 10px #3b82f6;
  animation: scan-left-right 3s ease-in-out infinite alternate;
}

.hud-data-panel {
  background: rgba(2, 4, 10, 0.75);
  border: 1px solid rgba(59, 130, 246, 0.08);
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
  color: #1e40af;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.hud-value {
  font-size: 10.5px;
  color: #3b82f6;
  font-weight: 500;
}
`
};
