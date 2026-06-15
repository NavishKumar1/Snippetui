export const component = {
  id: 'plan-comparison-toggle',
  name: 'Plan Comparison Switcher',
  category: 'monetization',
  tag: 'Advanced',
  html: `<div class="compst-wrapper">
  <div class="compst-container">
    <div class="compst-header">
      <h2>Select Your Subscription Plan</h2>
      <p>Billed monthly or annually. Choose what works best.</p>
      
      <!-- Premium Billing Switcher Toggle -->
      <div class="compst-toggle-bar">
        <span class="compst-toggle-label active" id="compst-lbl-monthly">Monthly</span>
        <label class="compst-switch">
          <input type="checkbox" id="compst-period-cb">
          <span class="compst-slider"></span>
        </label>
        <span class="compst-toggle-label" id="compst-lbl-annual">Annually <span class="compst-save-tag">20% Off</span></span>
      </div>
    </div>

    <!-- Pricing Cards Grid -->
    <div class="compst-grid">
      <!-- Starter Plan -->
      <div class="compst-card" data-plan="starter">
        <div class="compst-card-header">
          <h3>Starter</h3>
          <span>For basic usage</span>
        </div>
        <div class="compst-price-box">
          <span class="compst-currency">$</span>
          <span class="compst-price-val" id="compst-price-starter" data-monthly="15" data-annual="12">15</span>
          <span class="compst-period">/mo</span>
        </div>
        <ul class="compst-features">
          <li>5 Projects Included</li>
          <li>10GB Cloud Storage</li>
          <li>Standard Support</li>
        </ul>
        <button class="compst-action-btn">Choose Starter</button>
      </div>

      <!-- Professional Plan (Featured) -->
      <div class="compst-card featured" data-plan="pro">
        <div class="compst-featured-badge">MOST POPULAR</div>
        <div class="compst-card-header">
          <h3>Professional</h3>
          <span>For scaling teams</span>
        </div>
        <div class="compst-price-box">
          <span class="compst-currency">$</span>
          <span class="compst-price-val" id="compst-price-pro" data-monthly="39" data-annual="31">39</span>
          <span class="compst-period">/mo</span>
        </div>
        <ul class="compst-features">
          <li>Unlimited Projects</li>
          <li>100GB Cloud Storage</li>
          <li>Priority 24/7 Support</li>
          <li>Advanced Analytics</li>
        </ul>
        <button class="compst-action-btn primary">Choose Pro</button>
      </div>

      <!-- Enterprise Plan -->
      <div class="compst-card" data-plan="enterprise">
        <div class="compst-card-header">
          <h3>Enterprise</h3>
          <span>For large scale setups</span>
        </div>
        <div class="compst-price-box">
          <span class="compst-currency">$</span>
          <span class="compst-price-val" id="compst-price-enterprise" data-monthly="99" data-annual="79">99</span>
          <span class="compst-period">/mo</span>
        </div>
        <ul class="compst-features">
          <li>Custom Clusters</li>
          <li>1TB Cloud Storage</li>
          <li>Dedicated Account Executive</li>
          <li>Custom SLA Guarantee</li>
        </ul>
        <button class="compst-action-btn">Choose Enterprise</button>
      </div>
    </div>
  </div>
</div>`,
  js: `// Plan Comparison Switcher Logic
const container = document.getElementById('compst-period-cb')?.closest('.compst-container');
if (container) {
  const periodCb = container.querySelector('#compst-period-cb');
  const labelMonthly = container.querySelector('#compst-lbl-monthly');
  const labelAnnual = container.querySelector('#compst-lbl-annual');
  const priceStarter = container.querySelector('#compst-price-starter');
  const pricePro = container.querySelector('#compst-price-pro');
  const priceEnterprise = container.querySelector('#compst-price-enterprise');

  const plans = [
    { el: priceStarter, monthly: 15, annual: 12 },
    { el: pricePro, monthly: 39, annual: 31 },
    { el: priceEnterprise, monthly: 99, annual: 79 }
  ];

  const animateValue = (element, start, end, duration) => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      element.textContent = Math.floor(progress * (end - start) + start);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  };

  const updatePricing = () => {
    const isAnnual = periodCb.checked;
    
    // Toggle active label styles
    if (isAnnual) {
      labelMonthly?.classList.remove('active');
      labelAnnual?.classList.add('active');
    } else {
      labelMonthly?.classList.add('active');
      labelAnnual?.classList.remove('active');
    }

    // Transition values
    plans.forEach(p => {
      if (p.el) {
        const startVal = parseInt(p.el.textContent, 10);
        const endVal = isAnnual ? p.annual : p.monthly;
        animateValue(p.el, startVal, endVal, 250);
      }
    });
  };

  periodCb?.addEventListener('change', updatePricing);
}
`,
  ts: `// Plan Comparison Switcher Logic (TypeScript)
interface PricingPlan {
  el: HTMLSpanElement | null;
  monthly: number;
  annual: number;
}

const container = document.getElementById('compst-period-cb')?.closest('.compst-container') as HTMLDivElement | null;
if (container) {
  const periodCb = container.querySelector('#compst-period-cb') as HTMLInputElement;
  const labelMonthly = container.querySelector('#compst-lbl-monthly') as HTMLSpanElement;
  const labelAnnual = container.querySelector('#compst-lbl-annual') as HTMLSpanElement;
  const priceStarter = container.querySelector('#compst-price-starter') as HTMLSpanElement;
  const pricePro = container.querySelector('#compst-price-pro') as HTMLSpanElement;
  const priceEnterprise = container.querySelector('#compst-price-enterprise') as HTMLSpanElement;

  const plans: PricingPlan[] = [
    { el: priceStarter, monthly: 15, annual: 12 },
    { el: pricePro, monthly: 39, annual: 31 },
    { el: priceEnterprise, monthly: 99, annual: 79 }
  ];

  const animateValue = (element: HTMLElement, start: number, end: number, duration: number) => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      element.textContent = Math.floor(progress * (end - start) + start).toString();
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  };

  const updatePricing = () => {
    const isAnnual = periodCb.checked;
    
    if (isAnnual) {
      labelMonthly?.classList.remove('active');
      labelAnnual?.classList.add('active');
    } else {
      labelMonthly?.classList.add('active');
      labelAnnual?.classList.remove('active');
    }

    plans.forEach(p => {
      if (p.el) {
        const startVal = parseInt(p.el.textContent || '0', 10);
        const endVal = isAnnual ? p.annual : p.monthly;
        animateValue(p.el, startVal, endVal, 250);
      }
    });
  };

  periodCb?.addEventListener('change', updatePricing);
}
`,
  css: `/* Plan Comparison Switcher Styles */
.compst-wrapper {
  background: #020204;
  padding: 80px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.compst-container {
  width: 100%;
  max-width: 1024px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.compst-header {
  text-align: center;
  margin-bottom: 48px;
}

.compst-header h2 {
  font-size: 2.1rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.5px;
  margin: 0 0 10px 0;
}

.compst-header p {
  font-size: 1rem;
  color: #64748b;
  margin: 0 0 24px 0;
}

/* Premium toggle switch */
.compst-toggle-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.compst-toggle-label {
  font-size: 0.88rem;
  font-weight: 600;
  color: #64748b;
  transition: color 0.3s;
}

.compst-toggle-label.active {
  color: #fff;
}

.compst-save-tag {
  font-size: 0.68rem;
  color: #10b981;
  background: rgba(16, 185, 129, 0.08);
  padding: 2px 8px;
  border-radius: 20px;
  border: 1px solid rgba(16, 185, 129, 0.2);
  margin-left: 4px;
}

.compst-switch {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
}

.compst-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.compst-slider {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.05);
  transition: .3s;
  border-radius: 24px;
}

.compst-slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 3px;
  bottom: 3px;
  background-color: #f8fafc;
  transition: .3s;
  border-radius: 50%;
}

.compst-switch input:checked + .compst-slider {
  background-color: rgba(96, 165, 250, 0.2);
  border-color: rgba(96, 165, 250, 0.4);
}

.compst-switch input:checked + .compst-slider:before {
  transform: translateX(20px);
  background-color: #60a5fa;
}

/* Pricing Grid */
.compst-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  align-items: stretch;
}

.compst-card {
  background: rgba(15, 23, 42, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  transition: border-color 0.3s, transform 0.3s;
  position: relative;
}

.compst-card:hover {
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-4px);
}

.compst-card.featured {
  border-color: rgba(96, 165, 250, 0.3);
  background: rgba(15, 23, 42, 0.6);
  transform: scale(1.02);
}

.compst-card.featured:hover {
  transform: scale(1.02) translateY(-4px);
}

.compst-featured-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: #3b82f6;
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 20px;
  letter-spacing: 0.5px;
}

.compst-card-header h3 {
  margin: 0 0 4px 0;
  font-size: 1.25rem;
  color: #fff;
}

.compst-card-header span {
  font-size: 0.78rem;
  color: #64748b;
  display: block;
  margin-bottom: 24px;
}

.compst-price-box {
  display: flex;
  align-items: baseline;
  gap: 2px;
  margin-bottom: 24px;
}

.compst-currency {
  font-size: 1.25rem;
  color: #64748b;
  font-weight: 600;
}

.compst-price-val {
  font-size: 3rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: -1px;
}

.compst-period {
  font-size: 0.88rem;
  color: #64748b;
}

.compst-features {
  list-style: none;
  padding: 0;
  margin: 0 0 32px 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  font-size: 0.85rem;
  color: #cbd5e1;
}

.compst-features li {
  display: flex;
  align-items: center;
  gap: 8px;
}

.compst-features li:before {
  content: "✓";
  color: #10b981;
  font-weight: 700;
}

.compst-action-btn {
  width: 100%;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  color: #fff;
  padding: 12px;
  border-radius: 12px;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: auto;
  transition: all 0.2s;
}

.compst-action-btn:hover {
  background: rgba(255, 255, 255, 0.08);
}

.compst-action-btn.primary {
  background: #3b82f6;
  border-color: #3b82f6;
}

.compst-action-btn.primary:hover {
  background: #2563eb;
}

@media (max-width: 768px) {
  .compst-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .compst-card.featured {
    transform: none;
  }
  .compst-card.featured:hover {
    transform: translateY(-4px);
  }
}
`
};
