export const component = {
  id: 'task-kanban-widget',
  name: 'Interactive Kanban Board',
  category: 'dashboard-widgets',
  tag: 'Collab',
  html: `<div class="kanw-wrapper">
  <div class="kanw-container">
    <div class="kanw-header">
      <h2>Interactive Kanban Board</h2>
      <span class="kanw-badge">Collab Mode</span>
    </div>
    <div class="kanw-board">
      <div class="kanw-column" id="kanw-todo">
        <div class="kanw-column-title">TO DO</div>
        <div class="kanw-cards-container">
          <div class="kanw-card" draggable="true" id="kanw-task-1">
            <h4>Design new landing page</h4>
            <p>Create visual style guides & mockups.</p>
            <div class="kanw-card-footer">
              <span class="kanw-tag high">High</span>
              <img src="https://i.pravatar.cc/150?img=12" class="kanw-avatar" alt="User">
            </div>
          </div>
          <div class="kanw-card" draggable="true" id="kanw-task-2">
            <h4>Review security log files</h4>
            <p>Trace warning issues reported by daemon node.</p>
            <div class="kanw-card-footer">
              <span class="kanw-tag low">Low</span>
              <img src="https://i.pravatar.cc/150?img=16" class="kanw-avatar" alt="User">
            </div>
          </div>
        </div>
      </div>
      <div class="kanw-column" id="kanw-progress">
        <div class="kanw-column-title">IN PROGRESS</div>
        <div class="kanw-cards-container">
          <div class="kanw-card" draggable="true" id="kanw-task-3">
            <h4>Build 3D particle globes</h4>
            <p>Integrate 6 core designs & telemetry HUDs.</p>
            <div class="kanw-card-footer">
              <span class="kanw-tag med">Medium</span>
              <img src="https://i.pravatar.cc/150?img=22" class="kanw-avatar" alt="User">
            </div>
          </div>
        </div>
      </div>
      <div class="kanw-column" id="kanw-done">
        <div class="kanw-column-title">DONE</div>
        <div class="kanw-cards-container">
          <div class="kanw-card" draggable="true" id="kanw-task-4">
            <h4>Setup server deployment</h4>
            <p>Deploy pipeline triggers on release tags.</p>
            <div class="kanw-card-footer">
              <span class="kanw-tag done">Done</span>
              <img src="https://i.pravatar.cc/150?img=32" class="kanw-avatar" alt="User">
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,
  js: `// Kanban Board Widget Logic
const container = document.getElementById('kanw-todo')?.closest('.kanw-container');
if (container) {
  const cards = container.querySelectorAll('.kanw-card');
  const columns = container.querySelectorAll('.kanw-cards-container');

  cards.forEach(card => {
    card.addEventListener('dragstart', (e) => {
      card.classList.add('dragging');
      e.dataTransfer.setData('text/plain', card.id);
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });
  });

  columns.forEach(col => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', () => {
      col.classList.remove('drag-over');
    });

    col.addEventListener('drop', (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const cardId = e.dataTransfer.getData('text/plain');
      const card = container.querySelector('#' + cardId);
      if (card) {
        col.appendChild(card);
        
        // Update tag colors based on columns dynamically
        const tag = card.querySelector('.kanw-tag');
        if (tag) {
          const colId = col.closest('.kanw-column').id;
          if (colId === 'kanw-done') {
            tag.textContent = 'Done';
            tag.className = 'kanw-tag done';
          } else if (colId === 'kanw-progress') {
            tag.textContent = 'Progress';
            tag.className = 'kanw-tag med';
          } else {
            // Keep default levels
            const text = card.id === 'kanw-task-1' ? 'High' : 'Low';
            tag.textContent = text;
            tag.className = \`kanw-tag \${text.toLowerCase()}\`;
          }
        }
      }
    });
  });
}
`,
  ts: `// Kanban Board Widget Logic (TypeScript)
const container = document.getElementById('kanw-todo')?.closest('.kanw-container') as HTMLDivElement | null;
if (container) {
  const cards = container.querySelectorAll<HTMLDivElement>('.kanw-card');
  const columns = container.querySelectorAll<HTMLDivElement>('.kanw-cards-container');

  cards.forEach(card => {
    card.addEventListener('dragstart', (e: DragEvent) => {
      card.classList.add('dragging');
      if (e.dataTransfer) {
        e.dataTransfer.setData('text/plain', card.id);
      }
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });
  });

  columns.forEach(col => {
    col.addEventListener('dragover', (e: DragEvent) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', () => {
      col.classList.remove('drag-over');
    });

    col.addEventListener('drop', (e: DragEvent) => {
      e.preventDefault();
      col.classList.remove('drag-over');
      if (e.dataTransfer) {
        const cardId = e.dataTransfer.getData('text/plain');
        const card = container.querySelector('#' + cardId) as HTMLDivElement | null;
        if (card) {
          col.appendChild(card);
          
          const tag = card.querySelector('.kanw-tag') as HTMLSpanElement | null;
          if (tag) {
            const colElement = col.closest('.kanw-column');
            const colId = colElement ? colElement.id : '';
            if (colId === 'kanw-done') {
              tag.textContent = 'Done';
              tag.className = 'kanw-tag done';
            } else if (colId === 'kanw-progress') {
              tag.textContent = 'Progress';
              tag.className = 'kanw-tag med';
            } else {
              const text = card.id === 'kanw-task-1' ? 'High' : 'Low';
              tag.textContent = text;
              tag.className = \`kanw-tag \${text.toLowerCase()}\`;
            }
          }
        }
      }
    });
  });
}
`,
  css: `/* Kanban Board Widget Styles */
.kanw-wrapper {
  background: #f1f5f9;
  padding: 60px 10px;
  display: flex;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  box-sizing: border-box;
}

.kanw-container {
  width: 100%;
  max-width: 760px;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 15px 40px -10px rgba(0,0,0,0.08);
  padding: 24px;
  border: 1px solid #e2e8f0;
  box-sizing: border-box;
}

.kanw-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 14px;
}

.kanw-header h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: #0f172a;
}

.kanw-badge {
  font-size: 0.75rem;
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.08);
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid rgba(59, 130, 246, 0.15);
  font-weight: 600;
}

.kanw-board {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.kanw-column {
  flex: 1;
  background: #f8fafc;
  border-radius: 12px;
  border: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.kanw-column-title {
  padding: 12px 14px 4px 14px;
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
  letter-spacing: 1.2px;
}

.kanw-cards-container {
  min-height: 180px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: background 0.2s;
  border-radius: 0 0 12px 12px;
}

.kanw-cards-container.drag-over {
  background: #f1f5f9;
}

.kanw-card {
  background: #ffffff;
  border-radius: 10px;
  padding: 12px 14px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.02);
  border: 1px solid #e2e8f0;
  cursor: grab;
  user-select: none;
  transition: transform 0.2s, box-shadow 0.2s;
}

.kanw-card:active {
  cursor: grabbing;
}

.kanw-card.dragging {
  opacity: 0.4;
  transform: scale(0.96);
}

.kanw-card h4 {
  margin: 0 0 6px 0;
  font-size: 0.88rem;
  font-weight: 600;
  color: #0f172a;
}

.kanw-card p {
  margin: 0 0 12px 0;
  font-size: 0.75rem;
  color: #64748b;
  line-height: 1.4;
}

.kanw-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kanw-tag {
  font-size: 0.68rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
}

.kanw-tag.high { color: #ef4444; background: rgba(239, 68, 68, 0.08); }
.kanw-tag.med { color: #f59e0b; background: rgba(245, 158, 11, 0.08); }
.kanw-tag.low { color: #3b82f6; background: rgba(59, 130, 246, 0.08); }
.kanw-tag.done { color: #10b981; background: rgba(16, 185, 129, 0.08); }

.kanw-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
}

@media (max-width: 600px) {
  .kanw-board {
    flex-direction: column;
    align-items: stretch;
  }
}
`
};
