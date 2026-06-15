export const component = {
  id: 'credit-card-checkout',
  name: 'Interactive Card Checkout',
  category: 'monetization',
  tag: 'Interactive',
  html: `<div class="cardchk-wrapper">
  <div class="cardchk-container">
    
    <!-- Virtual Credit Card -->
    <div class="cardchk-card-box">
      <div class="cardchk-card-inner" id="cardchk-card-inner">
        
        <!-- Card Front -->
        <div class="cardchk-card-front">
          <div class="cardchk-card-row header">
            <span class="cardchk-chip"></span>
            <span class="cardchk-type">VISA</span>
          </div>
          <div class="cardchk-card-number" id="cardchk-card-display-num">•••• •••• •••• ••••</div>
          <div class="cardchk-card-row footer">
            <div class="cardchk-card-holder">
              <span class="cardchk-card-label">CARD HOLDER</span>
              <div class="cardchk-card-name" id="cardchk-card-display-name">FULL NAME</div>
            </div>
            <div class="cardchk-card-expiry">
              <span class="cardchk-card-label">EXPIRES</span>
              <div class="cardchk-card-exp" id="cardchk-card-display-exp">MM/YY</div>
            </div>
          </div>
        </div>

        <!-- Card Back -->
        <div class="cardchk-card-back">
          <div class="cardchk-magnetic-strip"></div>
          <div class="cardchk-signature-box">
            <div class="cardchk-signature-strip"></div>
            <div class="cardchk-cvv-val" id="cardchk-card-display-cvv">•••</div>
          </div>
          <div class="cardchk-back-footer">
            <span>SECURE PAYMENT PORTAL</span>
          </div>
        </div>

      </div>
    </div>

    <!-- Inputs Form -->
    <div class="cardchk-form">
      <div class="cardchk-input-group">
        <label>Card Number</label>
        <input type="text" class="cardchk-field" id="cardchk-input-num" maxlength="19" placeholder="4000 1234 5678 9010" autocomplete="off">
      </div>

      <div class="cardchk-input-group">
        <label>Card Holder Name</label>
        <input type="text" class="cardchk-field" id="cardchk-input-name" placeholder="John Doe" autocomplete="off">
      </div>

      <div class="cardchk-row">
        <div class="cardchk-input-group expiry">
          <label>Expiration Date</label>
          <input type="text" class="cardchk-field" id="cardchk-input-exp" maxlength="5" placeholder="MM/YY" autocomplete="off">
        </div>
        <div class="cardchk-input-group cvv">
          <label>CVV</label>
          <input type="password" class="cardchk-field" id="cardchk-input-cvv" maxlength="4" placeholder="•••" autocomplete="off">
        </div>
      </div>

      <button class="cardchk-submit-btn">Authorize Payment</button>
    </div>

  </div>
</div>`,
  js: `// Credit Card Checkout Logic
const container = document.getElementById('cardchk-card-inner')?.closest('.cardchk-container');
if (container) {
  const cardInner = container.querySelector('#cardchk-card-inner');
  const inputNum = container.querySelector('#cardchk-input-num');
  const inputName = container.querySelector('#cardchk-input-name');
  const inputExp = container.querySelector('#cardchk-input-exp');
  const inputCvv = container.querySelector('#cardchk-input-cvv');

  const displayNum = container.querySelector('#cardchk-card-display-num');
  const displayName = container.querySelector('#cardchk-card-display-name');
  const displayExp = container.querySelector('#cardchk-card-display-exp');
  const displayCvv = container.querySelector('#cardchk-card-display-cvv');

  // Input Formatting & Updating
  inputNum?.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\\D/g, '');
    let formatted = val.match(/.{1,4}/g)?.join(' ') || '';
    e.target.value = formatted;
    
    if (displayNum) {
      displayNum.textContent = formatted || '•••• •••• •••• ••••';
    }
  });

  inputName?.addEventListener('input', (e) => {
    let val = e.target.value.toUpperCase();
    if (displayName) {
      displayName.textContent = val || 'FULL NAME';
    }
  });

  inputExp?.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\\D/g, '');
    if (val.length > 2) {
      val = val.substring(0, 2) + '/' + val.substring(2, 4);
    }
    e.target.value = val;
    if (displayExp) {
      displayExp.textContent = val || 'MM/YY';
    }
  });

  inputCvv?.addEventListener('input', (e) => {
    let val = e.target.value.replace(/\\D/g, '');
    e.target.value = val;
    if (displayCvv) {
      displayCvv.textContent = val || '•••';
    }
  });

  // 3D Flip triggers on CVV focus/blur
  inputCvv?.addEventListener('focus', () => {
    cardInner?.classList.add('flipped');
  });

  inputCvv?.addEventListener('blur', () => {
    cardInner?.classList.remove('flipped');
  });
}
`,
  ts: `// Credit Card Checkout Logic (TypeScript)
const container = document.getElementById('cardchk-card-inner')?.closest('.cardchk-container') as HTMLDivElement | null;
if (container) {
  const cardInner = container.querySelector('#cardchk-card-inner') as HTMLDivElement;
  const inputNum = container.querySelector('#cardchk-input-num') as HTMLInputElement;
  const inputName = container.querySelector('#cardchk-input-name') as HTMLInputElement;
  const inputExp = container.querySelector('#cardchk-input-exp') as HTMLInputElement;
  const inputCvv = container.querySelector('#cardchk-input-cvv') as HTMLInputElement;

  const displayNum = container.querySelector('#cardchk-card-display-num') as HTMLDivElement;
  const displayName = container.querySelector('#cardchk-card-display-name') as HTMLDivElement;
  const displayExp = container.querySelector('#cardchk-card-display-exp') as HTMLDivElement;
  const displayCvv = container.querySelector('#cardchk-card-display-cvv') as HTMLDivElement;

  inputNum?.addEventListener('input', (e: Event) => {
    const target = e.target as HTMLInputElement;
    let val = target.value.replace(/\\D/g, '');
    let formatted = val.match(/.{1,4}/g)?.join(' ') || '';
    target.value = formatted;
    
    if (displayNum) {
      displayNum.textContent = formatted || '•••• •••• •••• ••••';
    }
  });

  inputName?.addEventListener('input', (e: Event) => {
    const target = e.target as HTMLInputElement;
    let val = target.value.toUpperCase();
    if (displayName) {
      displayName.textContent = val || 'FULL NAME';
    }
  });

  inputExp?.addEventListener('input', (e: Event) => {
    const target = e.target as HTMLInputElement;
    let val = target.value.replace(/\\D/g, '');
    if (val.length > 2) {
      val = val.substring(0, 2) + '/' + val.substring(2, 4);
    }
    target.value = val;
    if (displayExp) {
      displayExp.textContent = val || 'MM/YY';
    }
  });

  inputCvv?.addEventListener('input', (e: Event) => {
    const target = e.target as HTMLInputElement;
    let val = target.value.replace(/\\D/g, '');
    target.value = val;
    if (displayCvv) {
      displayCvv.textContent = val || '•••';
    }
  });

  inputCvv?.addEventListener('focus', () => {
    cardInner?.classList.add('flipped');
  });

  inputCvv?.addEventListener('blur', () => {
    cardInner?.classList.remove('flipped');
  });
}
`,
  css: `/* Credit Card Checkout Styles */
.cardchk-wrapper {
  background: #020204;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.cardchk-container {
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

/* 3D Card Box */
.cardchk-card-box {
  width: 100%;
  height: 200px;
  perspective: 1000px;
  margin-bottom: 24px;
}

.cardchk-card-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.cardchk-card-inner.flipped {
  transform: rotateY(180deg);
}

.cardchk-card-front, .cardchk-card-back {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0; left: 0;
  backface-visibility: hidden;
  border-radius: 16px;
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.cardchk-card-front {
  background: linear-gradient(135deg, #1e1b4b, #311042);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 10px 30px rgba(49, 16, 66, 0.5);
}

.cardchk-card-back {
  background: linear-gradient(135deg, #311042, #1e1b4b);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transform: rotateY(180deg);
  box-shadow: 0 10px 30px rgba(49, 16, 66, 0.5);
  padding: 20px 0; /* Align back */
}

/* Card details styling */
.cardchk-card-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cardchk-chip {
  width: 36px;
  height: 26px;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  border-radius: 6px;
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.3);
}

.cardchk-type {
  font-weight: 800;
  font-style: italic;
  color: #fff;
  font-size: 1.1rem;
}

.cardchk-card-number {
  font-family: 'Fira Code', monospace;
  font-size: 1.15rem;
  color: #fff;
  letter-spacing: 2px;
  text-align: center;
  margin: 10px 0;
}

.cardchk-card-label {
  font-size: 0.55rem;
  color: rgba(255,255,255,0.4);
  letter-spacing: 1px;
  margin-bottom: 2px;
  display: block;
}

.cardchk-card-name, .cardchk-card-exp {
  color: #fff;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.5px;
}

/* Back styling */
.cardchk-magnetic-strip {
  width: 100%;
  height: 38px;
  background: #000;
  margin-top: 10px;
}

.cardchk-signature-box {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.15);
  margin: 20px;
  height: 34px;
  border-radius: 4px;
  padding-left: 10px;
  justify-content: space-between;
}

.cardchk-signature-strip {
  flex-grow: 1;
  height: 10px;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,0.1), rgba(255,255,255,0.1) 4px, rgba(255,255,255,0.2) 4px, rgba(255,255,255,0.2) 8px);
}

.cardchk-cvv-val {
  font-family: 'Fira Code', monospace;
  font-weight: 700;
  color: #000;
  background: #fff;
  height: 100%;
  display: flex;
  align-items: center;
  padding: 0 10px;
  border-radius: 0 4px 4px 0;
}

.cardchk-back-footer {
  font-size: 0.55rem;
  color: rgba(255,255,255,0.3);
  text-align: center;
  letter-spacing: 1px;
}

/* Form inputs styling */
.cardchk-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cardchk-input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cardchk-input-group label {
  font-size: 0.75rem;
  color: #94a3b8;
  font-weight: 600;
}

.cardchk-field {
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  padding: 10px 14px;
  color: #fff;
  outline: none;
  font-family: inherit;
  font-size: 0.85rem;
  transition: border-color 0.2s;
}

.cardchk-field:focus {
  border-color: rgba(255, 255, 255, 0.15);
}

.cardchk-row {
  display: flex;
  gap: 16px;
}

.cardchk-row .expiry { flex: 2; }
.cardchk-row .cvv { flex: 1; }

.cardchk-submit-btn {
  width: 100%;
  background: #10b981;
  border: none;
  outline: none;
  padding: 12px;
  border-radius: 12px;
  color: #fff;
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
  transition: background 0.2s;
}

.cardchk-submit-btn:hover {
  background: #059669;
}
`
};
