export const component = {
  id: 'ai-sandbox-widget',
  name: 'AI Sandbox Widget',
  category: 'dashboard-widgets',
  tag: 'Advanced',
  html: `<div class="aisw-wrapper">
  <div class="aisw-container">
    <div class="aisw-header">
      <div class="aisw-title-area">
        <h2>AI Sandbox Terminal</h2>
        <span class="aisw-badge">GPT-4o Sandbox</span>
      </div>
      <button class="aisw-clear-btn" id="aisw-clear-btn">Reset</button>
    </div>

    <div class="aisw-chat-area" id="aisw-chat-area">
      <!-- Welcome message -->
      <div class="aisw-msg assistant">
        <div class="aisw-avatar-box">AI</div>
        <div class="aisw-msg-content">
          Hello! I am your sandbox assistant. Try selecting a prompt below or type your own to stream a live sandbox response.
        </div>
      </div>
    </div>

    <!-- Suggested quick prompts -->
    <div class="aisw-suggestions" id="aisw-suggestions">
      <button class="aisw-suggest-tag">Optimize code performance</button>
      <button class="aisw-suggest-tag">Explain quantum encryption</button>
    </div>

    <!-- Input Box -->
    <div class="aisw-input-area">
      <input type="text" class="aisw-input-box" id="aisw-input-box" placeholder="Ask sandbox anything..." autocomplete="off">
      <button class="aisw-send-btn" id="aisw-send-btn">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
      </button>
    </div>
  </div>
</div>`,
  js: `// AI Sandbox Widget Logic
const container = document.getElementById('aisw-input-box')?.closest('.aisw-container');
if (container) {
  const chatArea = container.querySelector('#aisw-chat-area');
  const inputBox = container.querySelector('#aisw-input-box');
  const sendBtn = container.querySelector('#aisw-send-btn');
  const clearBtn = container.querySelector('#aisw-clear-btn');
  const suggestionContainer = container.querySelector('#aisw-suggestions');

  const responses = {
    'optimize code performance': 'To optimize Javascript performance, prioritize caching array lengths in loops, leverage debouncing/throttling for scroll events, minimize DOM manipulations via DocumentFragments, and use requestAnimationFrame for canvas animations.',
    'explain quantum encryption': 'Quantum encryption uses quantum mechanics (like polarization of photons) to secure a communication channel. The Heisenberg Uncertainty Principle ensures that any eavesdropper attempting to intercept the key alters its state, alerting the sender and receiver instantly.',
    'default': 'Processing prompt sandbox payload... This is a mock stream response demonstrating fluid UI rendering and letter-by-letter typesetting. In production, this would bind directly to your server streaming endpoint.'
  };

  const createMessageBubble = (sender, content) => {
    const msgDiv = document.createElement('div');
    msgDiv.className = \`aisw-msg \${sender}\`;

    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'aisw-avatar-box';
    avatarDiv.textContent = sender === 'user' ? 'U' : 'AI';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'aisw-msg-content';
    contentDiv.textContent = content;

    msgDiv.appendChild(avatarDiv);
    msgDiv.appendChild(contentDiv);
    chatArea.appendChild(msgDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
    return contentDiv;
  };

  const streamText = (targetElement, fullText, callback) => {
    let index = 0;
    targetElement.textContent = '';
    const interval = setInterval(() => {
      targetElement.textContent += fullText[index];
      index++;
      chatArea.scrollTop = chatArea.scrollHeight;
      if (index >= fullText.length) {
        clearInterval(interval);
        if (callback) callback();
      }
    }, 15);
  };

  const submitQuery = (text) => {
    if (!text.trim()) return;

    // Create user bubble
    createMessageBubble('user', text);
    inputBox.value = '';

    // Create assistant thinking bubble
    const thinkingBubble = document.createElement('div');
    thinkingBubble.className = 'aisw-msg assistant thinking-state';
    thinkingBubble.innerHTML = \`<div class="aisw-avatar-box">AI</div><div class="aisw-msg-content"><span class="aisw-loader-dot"></span><span class="aisw-loader-dot"></span><span class="aisw-loader-dot"></span></div>\`;
    chatArea.appendChild(thinkingBubble);
    chatArea.scrollTop = chatArea.scrollHeight;

    // Simulate thinking delay then stream response
    setTimeout(() => {
      chatArea.removeChild(thinkingBubble);
      
      const normalizedText = text.toLowerCase().trim();
      const responseText = responses[normalizedText] || responses['default'];
      
      const answerBubble = createMessageBubble('assistant', '');
      streamText(answerBubble, responseText);
    }, 1200);
  };

  // Event bindings
  sendBtn?.addEventListener('click', () => submitQuery(inputBox.value));
  inputBox?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      submitQuery(inputBox.value);
    }
  });

  clearBtn?.addEventListener('click', () => {
    chatArea.innerHTML = \`<div class="aisw-msg assistant"><div class="aisw-avatar-box">AI</div><div class="aisw-msg-content">Hello! I am your sandbox assistant. Try selecting a prompt below or type your own to stream a live sandbox response.</div></div>\`;
  });

  // Suggested prompt tag click bindings
  suggestionContainer?.addEventListener('click', (e) => {
    const target = e.target.closest('.aisw-suggest-tag');
    if (target) {
      submitQuery(target.textContent);
    }
  });
}
`,
  ts: `// AI Sandbox Widget Logic (TypeScript)
const container = document.getElementById('aisw-input-box')?.closest('.aisw-container') as HTMLDivElement | null;
if (container) {
  const chatArea = container.querySelector('#aisw-chat-area') as HTMLDivElement;
  const inputBox = container.querySelector('#aisw-input-box') as HTMLInputElement;
  const sendBtn = container.querySelector('#aisw-send-btn') as HTMLButtonElement;
  const clearBtn = container.querySelector('#aisw-clear-btn') as HTMLButtonElement;
  const suggestionContainer = container.querySelector('#aisw-suggestions') as HTMLDivElement;

  const responses: Record<string, string> = {
    'optimize code performance': 'To optimize Javascript performance, prioritize caching array lengths in loops, leverage debouncing/throttling for scroll events, minimize DOM manipulations via DocumentFragments, and use requestAnimationFrame for canvas animations.',
    'explain quantum encryption': 'Quantum encryption uses quantum mechanics (like polarization of photons) to secure a communication channel. The Heisenberg Uncertainty Principle ensures that any eavesdropper attempting to intercept the key alters its state, alerting the sender and receiver instantly.',
    'default': 'Processing prompt sandbox payload... This is a mock stream response demonstrating fluid UI rendering and letter-by-letter typesetting. In production, this would bind directly to your server streaming endpoint.'
  };

  const createMessageBubble = (sender: 'user' | 'assistant', content: string): HTMLDivElement => {
    const msgDiv = document.createElement('div');
    msgDiv.className = \`aisw-msg \${sender}\`;

    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'aisw-avatar-box';
    avatarDiv.textContent = sender === 'user' ? 'U' : 'AI';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'aisw-msg-content';
    contentDiv.textContent = content;

    msgDiv.appendChild(avatarDiv);
    msgDiv.appendChild(contentDiv);
    chatArea.appendChild(msgDiv);
    chatArea.scrollTop = chatArea.scrollHeight;
    return contentDiv;
  };

  const streamText = (targetElement: HTMLElement, fullText: string, callback?: () => void) => {
    let index = 0;
    targetElement.textContent = '';
    const interval = setInterval(() => {
      targetElement.textContent += fullText[index];
      index++;
      chatArea.scrollTop = chatArea.scrollHeight;
      if (index >= fullText.length) {
        clearInterval(interval);
        if (callback) callback();
      }
    }, 15);
  };

  const submitQuery = (text: string) => {
    if (!text.trim()) return;

    createMessageBubble('user', text);
    inputBox.value = '';

    const thinkingBubble = document.createElement('div');
    thinkingBubble.className = 'aisw-msg assistant thinking-state';
    thinkingBubble.innerHTML = \`<div class="aisw-avatar-box">AI</div><div class="aisw-msg-content"><span class="aisw-loader-dot"></span><span class="aisw-loader-dot"></span><span class="aisw-loader-dot"></span></div>\`;
    chatArea.appendChild(thinkingBubble);
    chatArea.scrollTop = chatArea.scrollHeight;

    setTimeout(() => {
      chatArea.removeChild(thinkingBubble);
      
      const normalizedText = text.toLowerCase().trim();
      const responseText = responses[normalizedText] || responses['default'];
      
      const answerBubble = createMessageBubble('assistant', '');
      streamText(answerBubble, responseText);
    }, 1200);
  };

  sendBtn?.addEventListener('click', () => submitQuery(inputBox.value));
  inputBox?.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      submitQuery(inputBox.value);
    }
  });

  clearBtn?.addEventListener('click', () => {
    chatArea.innerHTML = \`<div class="aisw-msg assistant"><div class="aisw-avatar-box">AI</div><div class="aisw-msg-content">Hello! I am your sandbox assistant. Try selecting a prompt below or type your own to stream a live sandbox response.</div></div>\`;
  });

  suggestionContainer?.addEventListener('click', (e: MouseEvent) => {
    const target = (e.target as HTMLElement).closest('.aisw-suggest-tag');
    if (target) {
      submitQuery(target.textContent || '');
    }
  });
}
`,
  css: `/* AI Sandbox Widget Styles */
.aisw-wrapper {
  background: #020205;
  padding: 60px 20px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.aisw-container {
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
  display: flex;
  flex-direction: column;
}

.aisw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  padding-bottom: 14px;
}

.aisw-title-area h2 {
  margin: 0 0 4px 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: #fff;
}

.aisw-badge {
  font-size: 0.72rem;
  color: #a855f7;
  background: rgba(168, 85, 247, 0.08);
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid rgba(168, 85, 247, 0.15);
  font-weight: 600;
}

.aisw-clear-btn {
  background: none;
  border: none;
  font-family: inherit;
  font-size: 0.75rem;
  color: #64748b;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: all 0.2s;
}

.aisw-clear-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #f8fafc;
}

.aisw-chat-area {
  height: 200px;
  overflow-y: auto;
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-right: 4px;
}

.aisw-msg {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.aisw-msg.user {
  flex-direction: row-reverse;
}

.aisw-avatar-box {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.72rem;
  font-weight: 700;
  flex-shrink: 0;
}

.aisw-msg.user .aisw-avatar-box {
  background: #a855f7;
  border-color: #a855f7;
}

.aisw-msg-content {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.04);
  padding: 10px 14px;
  border-radius: 14px;
  font-size: 0.82rem;
  color: #cbd5e1;
  max-width: 75%;
  line-height: 1.4;
  word-break: break-word;
}

.aisw-msg.user .aisw-msg-content {
  background: rgba(168, 85, 247, 0.08);
  border-color: rgba(168, 85, 247, 0.15);
  color: #f3e8ff;
}

.aisw-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.aisw-suggest-tag {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  color: #94a3b8;
  font-family: inherit;
  font-size: 0.72rem;
  padding: 6px 12px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s;
}

.aisw-suggest-tag:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  border-color: rgba(255, 255, 255, 0.1);
}

.aisw-input-area {
  display: flex;
  background: rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 4px;
  align-items: center;
}

.aisw-input-box {
  flex-grow: 1;
  background: none;
  border: none;
  outline: none;
  padding: 8px 12px;
  color: #fff;
  font-family: inherit;
  font-size: 0.85rem;
}

.aisw-input-box::placeholder {
  color: #475569;
}

.aisw-send-btn {
  background: #a855f7;
  border: none;
  outline: none;
  color: #fff;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}

.aisw-send-btn:hover {
  background: #9333ea;
}

/* Thinking Loader Dot */
.aisw-loader-dot {
  width: 5px;
  height: 5px;
  background: #a855f7;
  border-radius: 50%;
  display: inline-block;
  margin: 0 2px;
  animation: aisw-bounce 1s infinite alternate;
}

.aisw-loader-dot:nth-child(2) { animation-delay: 0.2s; }
.aisw-loader-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes aisw-bounce {
  0% { transform: translateY(0); }
  100% { transform: translateY(-5px); }
}
`
};
