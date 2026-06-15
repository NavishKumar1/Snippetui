export const component = {
  id: 'billing-invoice-portal',
  name: 'Billing Invoice Portal',
  category: 'monetization',
  tag: 'Premium',
  html: `<div class="invp-wrapper">
  <div class="invp-container">
    <div class="invp-header">
      <div class="invp-brand">
        <span class="invp-logo">S</span>
        <div>
          <h2>SnippetUI Corp</h2>
          <span>Billing Services</span>
        </div>
      </div>
      <span class="invp-status-pill paid">Paid</span>
    </div>

    <!-- Invoice Details -->
    <div class="invp-meta">
      <div class="invp-meta-item">
        <span>Invoice Number</span>
        <strong>INV-2026-084</strong>
      </div>
      <div class="invp-meta-item">
        <span>Date Issued</span>
        <strong>June 15, 2026</strong>
      </div>
    </div>

    <!-- Itemized List -->
    <div class="invp-items">
      <div class="invp-row header">
        <span>Description</span>
        <span>Total</span>
      </div>
      
      <div class="invp-row item">
        <div class="invp-item-desc">
          <span>Enterprise Pro Plan</span>
          <small>Base monthly license fee</small>
        </div>
        <strong>$120.00</strong>
      </div>

      <div class="invp-row item">
        <div class="invp-item-desc">
          <span>Extra API Requests</span>
          <small>420K extra requests @ $0.10/K</small>
        </div>
        <strong>$42.00</strong>
      </div>

      <div class="invp-row item">
        <div class="invp-item-desc">
          <span>Cloud Storage</span>
          <small>250 GB storage capacity</small>
        </div>
        <strong>$20.00</strong>
      </div>
    </div>

    <!-- Calculations -->
    <div class="invp-totals">
      <div class="invp-totals-row">
        <span>Subtotal</span>
        <span>$182.00</span>
      </div>
      <div class="invp-totals-row">
        <span>Tax (8%)</span>
        <span>$14.56</span>
      </div>
      <div class="invp-totals-row grand">
        <span>Amount Paid</span>
        <strong>$196.56</strong>
      </div>
    </div>

    <!-- Interactive Actions -->
    <div class="invp-actions">
      <button class="invp-btn-download" id="invp-download-btn">
        <svg class="invp-icon-dl" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
        <span id="invp-btn-text">Download Invoice</span>
      </button>
      <div class="invp-progress-bar-box" id="invp-progress-box">
        <div class="invp-progress-fill" id="invp-progress-fill"></div>
      </div>
    </div>
  </div>
</div>`,
  js: `// Billing Invoice Portal Logic
const container = document.getElementById('invp-download-btn')?.closest('.invp-container');
if (container) {
  const downloadBtn = container.querySelector('#invp-download-btn');
  const btnText = container.querySelector('#invp-btn-text');
  const progressBox = container.querySelector('#invp-progress-box');
  const progressFill = container.querySelector('#invp-progress-fill');

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      // Prevent double trigger
      if (downloadBtn.classList.contains('processing')) return;
      downloadBtn.classList.add('processing');

      // Initialize download progress
      if (progressBox) progressBox.style.display = 'block';
      if (progressFill) progressFill.style.width = '0%';
      if (btnText) btnText.textContent = 'Generating PDF...';

      let percent = 0;
      const interval = setInterval(() => {
        percent += 4;
        if (progressFill) progressFill.style.width = \`\${percent}%\`;

        if (percent >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            if (progressBox) progressBox.style.display = 'none';
            if (btnText) btnText.textContent = 'Invoice Downloaded!';
            downloadBtn.classList.remove('processing');
            downloadBtn.classList.add('success');

            // Reset after 3 seconds
            setTimeout(() => {
              downloadBtn.classList.remove('success');
              if (btnText) btnText.textContent = 'Download Invoice';
            }, 3000);
          }, 400);
        }
      }, 50);
    });
  }
}
`,
  ts: `// Billing Invoice Portal Logic (TypeScript)
const container = document.getElementById('invp-download-btn')?.closest('.invp-container') as HTMLDivElement | null;
if (container) {
  const downloadBtn = container.querySelector('#invp-download-btn') as HTMLButtonElement | null;
  const btnText = container.querySelector('#invp-btn-text') as HTMLSpanElement | null;
  const progressBox = container.querySelector('#invp-progress-box') as HTMLDivElement | null;
  const progressFill = container.querySelector('#invp-progress-fill') as HTMLDivElement | null;

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (downloadBtn.classList.contains('processing')) return;
      downloadBtn.classList.add('processing');

      if (progressBox) progressBox.style.display = 'block';
      if (progressFill) progressFill.style.width = '0%';
      if (btnText) btnText.textContent = 'Generating PDF...';

      let percent = 0;
      const interval = setInterval(() => {
        percent += 4;
        if (progressFill) progressFill.style.width = \`\${percent}%\`;

        if (percent >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            if (progressBox) progressBox.style.display = 'none';
            if (btnText) btnText.textContent = 'Invoice Downloaded!';
            downloadBtn.classList.remove('processing');
            downloadBtn.classList.add('success');

            setTimeout(() => {
              downloadBtn.classList.remove('success');
              if (btnText) btnText.textContent = 'Download Invoice';
            }, 3000);
          }, 400);
        }
      }, 50);
    });
  }
}
`,
  css: `/* Billing Invoice Portal Styles */
.invp-wrapper {
  background: #020204;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.invp-container {
  width: 100%;
  max-width: 440px;
  background: rgba(15, 23, 42, 0.45);
  border-radius: 24px;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.6);
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-sizing: border-box;
}

.invp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding-bottom: 18px;
}

.invp-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.invp-logo {
  width: 34px;
  height: 34px;
  background: #3b82f6;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 800;
  font-size: 1.1rem;
}

.invp-brand h2 {
  margin: 0;
  font-size: 0.95rem;
  color: #fff;
  font-weight: 700;
}

.invp-brand span {
  font-size: 0.72rem;
  color: #64748b;
}

.invp-status-pill {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 6px;
}

.invp-status-pill.paid {
  color: #10b981;
  background: rgba(16, 185, 129, 0.08);
}

.invp-meta {
  display: flex;
  gap: 32px;
  margin-bottom: 24px;
}

.invp-meta-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.invp-meta-item span {
  font-size: 0.68rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.invp-meta-item strong {
  font-size: 0.85rem;
  color: #f1f5f9;
}

/* Items details table */
.invp-items {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 20px;
}

.invp-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.invp-row.header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  padding-bottom: 8px;
  font-size: 0.72rem;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.invp-item-desc {
  display: flex;
  flex-direction: column;
}

.invp-item-desc span {
  font-size: 0.85rem;
  font-weight: 600;
  color: #e2e8f0;
}

.invp-item-desc small {
  font-size: 0.7rem;
  color: #64748b;
  margin-top: 2px;
}

.invp-row strong {
  font-size: 0.88rem;
  color: #f8fafc;
}

/* Totals styling */
.invp-totals {
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 24px;
}

.invp-totals-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: #64748b;
}

.invp-totals-row.grand {
  font-size: 0.95rem;
  color: #fff;
  border-top: 1px dashed rgba(255, 255, 255, 0.1);
  padding-top: 10px;
}

.invp-totals-row.grand strong {
  color: #10b981;
}

/* Interactive Download Section */
.invp-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.invp-btn-download {
  width: 100%;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  outline: none;
  padding: 12px;
  border-radius: 12px;
  color: #fff;
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s;
}

.invp-btn-download:hover {
  background: rgba(255, 255, 255, 0.08);
}

.invp-btn-download.success {
  background: rgba(16, 185, 129, 0.1);
  border-color: rgba(16, 185, 129, 0.3);
  color: #10b981;
}

.invp-icon-dl {
  flex-shrink: 0;
}

.invp-btn-download.processing .invp-icon-dl {
  display: none;
}

.invp-progress-bar-box {
  width: 100%;
  height: 4px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 2px;
  overflow: hidden;
  display: none;
}

.invp-progress-fill {
  width: 0%;
  height: 100%;
  background: #3b82f6;
  transition: width 0.05s linear;
}
`
};
