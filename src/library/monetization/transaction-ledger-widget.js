export const component = {
  id: 'transaction-ledger-widget',
  name: 'Billing Transaction Ledger',
  category: 'monetization',
  tag: 'Advanced',
  html: `<div class="ledgw-wrapper">
  <div class="ledgw-container">
    <div class="ledgw-header">
      <div class="ledgw-title-area">
        <h2>Billing Ledger</h2>
        <span class="ledgw-sub">Recent transaction history</span>
      </div>
      <!-- Search -->
      <input type="text" class="ledgw-search" id="ledgw-search-box" placeholder="Search invoices...">
    </div>

    <!-- Table -->
    <div class="ledgw-table">
      <div class="ledgw-thead">
        <span>Invoice</span>
        <span>Date</span>
        <span>Amount</span>
        <span>Status</span>
      </div>

      <div class="ledgw-tbody" id="ledgw-tbody-list">
        <!-- Row 1 -->
        <div class="ledgw-row" data-invoice="INV-2026-084">
          <div class="ledgw-main-info">
            <span>INV-2026-084</span>
            <span>Jun 15, 2026</span>
            <strong>$196.56</strong>
            <span class="ledgw-badge paid">Paid</span>
          </div>
          <div class="ledgw-details">
            <p><strong>Payment Method:</strong> Visa ending in 4242</p>
            <p><strong>Description:</strong> Base monthly license + 420K extra API queries.</p>
          </div>
        </div>

        <!-- Row 2 -->
        <div class="ledgw-row" data-invoice="INV-2026-083">
          <div class="ledgw-main-info">
            <span>INV-2026-083</span>
            <span>May 15, 2026</span>
            <strong>$120.00</strong>
            <span class="ledgw-badge paid">Paid</span>
          </div>
          <div class="ledgw-details">
            <p><strong>Payment Method:</strong> Visa ending in 4242</p>
            <p><strong>Description:</strong> Base monthly license fee.</p>
          </div>
        </div>

        <!-- Row 3 -->
        <div class="ledgw-row" data-invoice="INV-2026-082">
          <div class="ledgw-main-info">
            <span>INV-2026-082</span>
            <span>Apr 15, 2026</span>
            <strong>$154.20</strong>
            <span class="ledgw-badge refunded">Refunded</span>
          </div>
          <div class="ledgw-details">
            <p><strong>Payment Method:</strong> Mastercard ending in 9876</p>
            <p><strong>Description:</strong> Refunded due to duplicate transaction billing error.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,
  js: `// Billing Transaction Ledger Logic
const container = document.getElementById('ledgw-search-box')?.closest('.ledgw-container');
if (container) {
  const searchBox = container.querySelector('#ledgw-search-box');
  const rows = container.querySelectorAll('.ledgw-row');

  // Interactive row collapse/expand
  rows.forEach(row => {
    const mainInfo = row.querySelector('.ledgw-main-info');
    mainInfo?.addEventListener('click', () => {
      // Toggle current row
      const isExpanded = row.classList.contains('expanded');
      
      // Collapse others
      rows.forEach(r => r.classList.remove('expanded'));
      
      if (!isExpanded) {
        row.classList.add('expanded');
      }
    });
  });

  // Search Filter
  searchBox?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    rows.forEach(row => {
      const text = row.getAttribute('data-invoice').toLowerCase();
      if (text.includes(query) || query === '') {
        row.style.display = 'block';
      } else {
        row.style.display = 'none';
      }
    });
  });
}
`,
  ts: `// Billing Transaction Ledger Logic (TypeScript)
const container = document.getElementById('ledgw-search-box')?.closest('.ledgw-container') as HTMLDivElement | null;
if (container) {
  const searchBox = container.querySelector('#ledgw-search-box') as HTMLInputElement;
  const rows = container.querySelectorAll<HTMLDivElement>('.ledgw-row');

  rows.forEach(row => {
    const mainInfo = row.querySelector('.ledgw-main-info') as HTMLDivElement | null;
    mainInfo?.addEventListener('click', () => {
      const isExpanded = row.classList.contains('expanded');
      rows.forEach(r => r.classList.remove('expanded'));
      if (!isExpanded) {
        row.classList.add('expanded');
      }
    });
  });

  searchBox?.addEventListener('input', (e: Event) => {
    const target = e.target as HTMLInputElement;
    const query = target.value.toLowerCase().trim();
    rows.forEach(row => {
      const invoiceAttr = row.getAttribute('data-invoice');
      const text = invoiceAttr ? invoiceAttr.toLowerCase() : '';
      if (text.includes(query) || query === '') {
        row.style.display = 'block';
      } else {
        row.style.display = 'none';
      }
    });
  });
}
`,
  css: `/* Billing Transaction Ledger Styles */
.ledgw-wrapper {
  background: #020204;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.ledgw-container {
  width: 100%;
  max-width: 460px;
  background: rgba(15, 23, 42, 0.45);
  border-radius: 24px;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.6);
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-sizing: border-box;
}

.ledgw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 12px;
}

.ledgw-title-area h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.5px;
}

.ledgw-sub {
  font-size: 0.72rem;
  color: #64748b;
  display: block;
  margin-top: 2px;
}

.ledgw-search {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.05);
  outline: none;
  padding: 8px 12px;
  color: #fff;
  border-radius: 8px;
  font-family: inherit;
  font-size: 0.75rem;
  width: 140px;
  transition: border-color 0.2s, width 0.2s;
}

.ledgw-search:focus {
  border-color: rgba(255, 255, 255, 0.15);
  width: 160px;
}

.ledgw-table {
  display: flex;
  flex-direction: column;
}

.ledgw-thead {
  display: grid;
  grid-template-columns: 2fr 2fr 1.5fr 1.5fr;
  padding: 10px 14px;
  font-size: 0.68rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.ledgw-tbody {
  display: flex;
  flex-direction: column;
}

.ledgw-row {
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
}

.ledgw-main-info {
  display: grid;
  grid-template-columns: 2fr 2fr 1.5fr 1.5fr;
  padding: 14px;
  font-size: 0.8rem;
  align-items: center;
  cursor: pointer;
  transition: background 0.2s;
}

.ledgw-main-info:hover {
  background: rgba(255, 255, 255, 0.01);
}

.ledgw-main-info span {
  color: #cbd5e1;
}

.ledgw-main-info strong {
  color: #f8fafc;
}

.ledgw-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  text-align: center;
  width: fit-content;
}

.ledgw-badge.paid {
  color: #10b981;
  background: rgba(16, 185, 129, 0.08);
}

.ledgw-badge.refunded {
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.08);
}

/* Detail drawer styling */
.ledgw-details {
  max-height: 0;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.15);
  transition: max-height 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0 14px;
  box-sizing: border-box;
}

.ledgw-row.expanded .ledgw-details {
  max-height: 80px;
  padding: 12px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.02);
}

.ledgw-details p {
  margin: 0 0 6px 0;
  font-size: 0.72rem;
  color: #94a3b8;
  line-height: 1.4;
}

.ledgw-details p:last-child {
  margin: 0;
}

.ledgw-details strong {
  color: #e2e8f0;
}
`
};
