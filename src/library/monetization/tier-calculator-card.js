export const component = {
  id: 'tier-calculator-card',
  name: 'SaaS Tier Calculator',
  category: 'monetization',
  tag: 'Advanced',
  html: `<div class="tierc-wrapper">
  <div class="tierc-container">
    <div class="tierc-header">
      <h2>SaaS Tier Calculator</h2>
      <span class="tierc-billing-badge">Pay-as-you-go</span>
    </div>

    <!-- Sliders -->
    <div class="tierc-sliders">
      <!-- API Volume -->
      <div class="tierc-control-group">
        <div class="tierc-labels">
          <span>API Request Volume</span>
          <strong id="tierc-val-requests">100K / mo</strong>
        </div>
        <input type="range" class="tierc-range" id="tierc-range-requests" min="10" max="1000" step="10" value="100">
      </div>

      <!-- Storage Capacity -->
      <div class="tierc-control-group">
        <div class="tierc-labels">
          <span>Storage Capacity</span>
          <strong id="tierc-val-storage">250 GB</strong>
        </div>
        <input type="range" class="tierc-range" id="tierc-range-storage" min="10" max="2000" step="10" value="250">
      </div>

      <!-- User Seats -->
      <div class="tierc-control-group">
        <div class="tierc-labels">
          <span>Team Seats</span>
          <strong id="tierc-val-seats">5 Seats</strong>
        </div>
        <input type="range" class="tierc-range" id="tierc-range-seats" min="1" max="100" step="1" value="5">
      </div>
    </div>

    <!-- Dynamic Output Area -->
    <div class="tierc-output-box">
      <div class="tierc-gauge-box">
        <canvas id="tierc-gauge-canvas" class="tierc-gauge-canvas"></canvas>
        <div class="tierc-gauge-text">
          <span class="tierc-tier-name" id="tierc-tier-name">Growth Tier</span>
        </div>
      </div>
      <div class="tierc-cost-display">
        <span class="tierc-cost-label">Estimated Monthly</span>
        <div class="tierc-price-wrapper">
          <span class="tierc-symbol">$</span>
          <span class="tierc-price-val" id="tierc-price-val">59.00</span>
        </div>
        <span class="tierc-discount-alert" id="tierc-discount-alert">Volume Discount Applied!</span>
      </div>
    </div>

    <button class="tierc-checkout-btn">Proceed with Selected Tier</button>
  </div>
</div>`,
  js: `// SaaS Tier Calculator Logic
const container = document.getElementById('tierc-gauge-canvas')?.closest('.tierc-container');
if (container) {
  const canvas = container.querySelector('#tierc-gauge-canvas');
  const ctx = canvas.getContext('2d');
  const reqSlider = container.querySelector('#tierc-range-requests');
  const storageSlider = container.querySelector('#tierc-range-storage');
  const seatsSlider = container.querySelector('#tierc-range-seats');

  const reqText = container.querySelector('#tierc-val-requests');
  const storageText = container.querySelector('#tierc-val-storage');
  const seatsText = container.querySelector('#tierc-val-seats');

  const tierText = container.querySelector('#tierc-tier-name');
  const priceText = container.querySelector('#tierc-price-val');
  const discountAlert = container.querySelector('#tierc-discount-alert');

  let width = canvas.width = 96;
  let height = canvas.height = 96;

  const calculateCost = () => {
    const reqs = parseInt(reqSlider.value, 10); // in Thousands
    const storage = parseInt(storageSlider.value, 10); // in GB
    const seats = parseInt(seatsSlider.value, 10); // absolute counts

    // Text updates
    if (reqText) reqText.textContent = reqs >= 1000 ? \`\${(reqs / 1000).toFixed(1)}M / mo\` : \`\${reqs}K / mo\`;
    if (storageText) storageText.textContent = storage >= 1000 ? \`\${(storage / 1000).toFixed(1)} TB\` : \`\${storage} GB\`;
    if (seatsText) seatsText.textContent = \`\${seats} Seat\${seats > 1 ? 's' : ''}\`;

    // Tier algorithm
    let basePrice = 29.00;
    let tierName = 'Starter Tier';
    let requestsCost = reqs * 0.12;
    let storageCost = storage * 0.08;
    let seatsCost = seats * 6.00;

    let subTotal = basePrice + requestsCost + storageCost + seatsCost;
    let discount = 0;

    // Determine current Tier bracket
    if (subTotal > 250) {
      tierName = 'Enterprise Tier';
      discount = 0.20; // 20% off high volume
    } else if (subTotal > 90) {
      tierName = 'Growth Tier';
      discount = 0.10; // 10% off
    }

    if (tierText) {
      tierText.textContent = tierName;
      tierText.className = \`tierc-tier-name \${tierName.toLowerCase().split(' ')[0]}\`;
    }

    const discountedTotal = subTotal * (1 - discount);
    if (priceText) priceText.textContent = discountedTotal.toFixed(2);

    if (discountAlert) {
      if (discount > 0) {
        discountAlert.textContent = \`\${discount * 100}% \${tierName.split(' ')[0]} Discount Applied!\`;
        discountAlert.style.opacity = '1';
      } else {
        discountAlert.style.opacity = '0';
      }
    }

    // Gauge visualization percent based on subtotal ceiling
    const cap = Math.min(100, (subTotal / 400) * 100);
    drawGauge(cap, tierName);
  };

  const drawGauge = (percentage, tier) => {
    ctx.clearRect(0, 0, width, height);

    // Background track
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 40, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Foreground indicator arc
    ctx.beginPath();
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (Math.PI * 2 * (percentage / 100));
    ctx.arc(width / 2, height / 2, 40, startAngle, endAngle);

    // Color based on tier
    let color = '#3b82f6';
    if (tier.startsWith('Enterprise')) color = '#a855f7';
    else if (tier.startsWith('Growth')) color = '#10b981';

    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  // Add listeners
  [reqSlider, storageSlider, seatsSlider].forEach(slider => {
    slider.addEventListener('input', calculateCost);
    slider.addEventListener('change', calculateCost);
  });

  // Init
  calculateCost();

  // Resize handler
  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = 96;
    height = canvas.height = 96;
    calculateCost();
  });
}
`,
  ts: `// SaaS Tier Calculator Logic (TypeScript)
const container = document.getElementById('tierc-gauge-canvas')?.closest('.tierc-container') as HTMLDivElement | null;
if (container) {
  const canvas = container.querySelector('#tierc-gauge-canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d')!;
  const reqSlider = container.querySelector('#tierc-range-requests') as HTMLInputElement;
  const storageSlider = container.querySelector('#tierc-range-storage') as HTMLInputElement;
  const seatsSlider = container.querySelector('#tierc-range-seats') as HTMLInputElement;

  const reqText = container.querySelector('#tierc-val-requests') as HTMLElement;
  const storageText = container.querySelector('#tierc-val-storage') as HTMLElement;
  const seatsText = container.querySelector('#tierc-val-seats') as HTMLElement;

  const tierText = container.querySelector('#tierc-tier-name') as HTMLSpanElement;
  const priceText = container.querySelector('#tierc-price-val') as HTMLSpanElement;
  const discountAlert = container.querySelector('#tierc-discount-alert') as HTMLSpanElement;

  let width = canvas.width = 96;
  let height = canvas.height = 96;

  const calculateCost = () => {
    const reqs = parseInt(reqSlider.value, 10);
    const storage = parseInt(storageSlider.value, 10);
    const seats = parseInt(seatsSlider.value, 10);

    if (reqText) reqText.textContent = reqs >= 1000 ? \`\${(reqs / 1000).toFixed(1)}M / mo\` : \`\${reqs}K / mo\`;
    if (storageText) storageText.textContent = storage >= 1000 ? \`\${(storage / 1000).toFixed(1)} TB\` : \`\${storage} GB\`;
    if (seatsText) seatsText.textContent = \`\${seats} Seat\${seats > 1 ? 's' : ''}\`;

    const basePrice = 29.00;
    let tierName = 'Starter Tier';
    const requestsCost = reqs * 0.12;
    const storageCost = storage * 0.08;
    const seatsCost = seats * 6.00;

    const subTotal = basePrice + requestsCost + storageCost + seatsCost;
    let discount = 0;

    if (subTotal > 250) {
      tierName = 'Enterprise Tier';
      discount = 0.20;
    } else if (subTotal > 90) {
      tierName = 'Growth Tier';
      discount = 0.10;
    }

    if (tierText) {
      tierText.textContent = tierName;
      tierText.className = \`tierc-tier-name \${tierName.toLowerCase().split(' ')[0]}\`;
    }

    const discountedTotal = subTotal * (1 - discount);
    if (priceText) priceText.textContent = discountedTotal.toFixed(2);

    if (discountAlert) {
      if (discount > 0) {
        discountAlert.textContent = \`\${discount * 100}% \${tierName.split(' ')[0]} Discount Applied!\`;
        discountAlert.style.opacity = '1';
      } else {
        discountAlert.style.opacity = '0';
      }
    }

    const cap = Math.min(100, (subTotal / 400) * 100);
    drawGauge(cap, tierName);
  };

  const drawGauge = (percentage: number, tier: string) => {
    ctx.clearRect(0, 0, width, height);

    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 40, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.beginPath();
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (Math.PI * 2 * (percentage / 100));
    ctx.arc(width / 2, height / 2, 40, startAngle, endAngle);

    let color = '#3b82f6';
    if (tier.startsWith('Enterprise')) color = '#a855f7';
    else if (tier.startsWith('Growth')) color = '#10b981';

    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
  };

  [reqSlider, storageSlider, seatsSlider].forEach(slider => {
    slider.addEventListener('input', calculateCost);
    slider.addEventListener('change', calculateCost);
  });

  calculateCost();

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = 96;
    height = canvas.height = 96;
    calculateCost();
  });
}
`,
  css: `/* SaaS Tier Calculator Styles */
.tierc-wrapper {
  background: #020204;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.tierc-container {
  width: 100%;
  max-width: 480px;
  background: rgba(10, 15, 30, 0.6);
  border-radius: 24px;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.7);
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-sizing: border-box;
}

.tierc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding-bottom: 14px;
}

.tierc-header h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.5px;
}

.tierc-billing-badge {
  font-size: 0.72rem;
  color: #60a5fa;
  background: rgba(96, 165, 250, 0.08);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(96, 165, 250, 0.15);
  font-weight: 600;
}

.tierc-sliders {
  display: flex;
  flex-direction: column;
  gap: 18px;
  margin-bottom: 24px;
}

.tierc-control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tierc-labels {
  display: flex;
  justify-content: space-between;
  font-size: 0.78rem;
  color: #64748b;
  font-weight: 500;
}

.tierc-labels strong {
  color: #f1f5f9;
  font-weight: 600;
}

.tierc-range {
  -webkit-appearance: none;
  width: 100%;
  height: 5px;
  border-radius: 3px;
  background: rgba(255, 255, 255, 0.08);
  outline: none;
  margin: 0;
}

.tierc-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #f8fafc;
  cursor: pointer;
  border: 2px solid #090d16;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.3);
  transition: transform 0.1s;
}

.tierc-range::-webkit-slider-thumb:hover {
  transform: scale(1.3);
}

.tierc-output-box {
  display: flex;
  align-items: center;
  gap: 24px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.03);
  padding: 16px;
  border-radius: 16px;
  margin-bottom: 20px;
}

.tierc-gauge-box {
  position: relative;
  width: 96px;
  height: 96px;
  flex-shrink: 0;
}

.tierc-gauge-canvas {
  width: 100%;
  height: 100%;
}

.tierc-gauge-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  pointer-events: none;
}

.tierc-tier-name {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.tierc-tier-name.starter { color: #3b82f6; }
.tierc-tier-name.growth { color: #10b981; }
.tierc-tier-name.enterprise { color: #a855f7; }

.tierc-cost-display {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.tierc-cost-label {
  font-size: 0.72rem;
  color: #64748b;
  margin-bottom: 2px;
}

.tierc-price-wrapper {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.tierc-symbol {
  font-size: 1.1rem;
  color: #64748b;
  font-weight: 600;
}

.tierc-price-val {
  font-size: 2rem;
  font-weight: 800;
  color: #f8fafc;
  letter-spacing: -0.5px;
}

.tierc-discount-alert {
  font-size: 0.68rem;
  color: #10b981;
  font-weight: 700;
  margin-top: 4px;
  transition: opacity 0.2s;
}

.tierc-checkout-btn {
  width: 100%;
  background: #3b82f6;
  border: none;
  outline: none;
  padding: 12px;
  border-radius: 12px;
  color: #fff;
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.tierc-checkout-btn:hover {
  background: #2563eb;
}
`
};
