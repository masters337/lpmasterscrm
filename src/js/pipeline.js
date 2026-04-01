/**
 * Interactive Pipeline Demo Fluid Drag & Drop Kanban
 * Cards animate smoothly to make room for the dragged card.
 */

let draggedEl = null;
let placeholder = null;

function createPlaceholder(refEl) {
  const ph = document.createElement('div');
  ph.className = 'pipeline__placeholder';
  ph.style.height = refEl.offsetHeight + 'px';
  ph.style.marginBottom = getComputedStyle(refEl).marginBottom;
  return ph;
}

function getInsertPosition(column, mouseY) {
  const leads = [...column.querySelectorAll('.pipeline__lead:not(.dragging)')];

  for (const lead of leads) {
    const rect = lead.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;

    if (mouseY < midY) {
      return lead;
    }
  }

  return null;
}

function movePlaceholder(col, mouseY) {
  if (!placeholder) return;

  const insertBefore = getInsertPosition(col, mouseY);

  if (insertBefore) {
    if (insertBefore !== placeholder.nextElementSibling) {
      col.insertBefore(placeholder, insertBefore);
    }
  } else {
    const valueEl = col.querySelector('.pipeline__col-value');
    if (valueEl) {
      if (placeholder.nextElementSibling !== valueEl) {
        col.insertBefore(placeholder, valueEl);
      }
    } else {
      if (placeholder.parentNode !== col || placeholder.nextElementSibling !== null) {
        col.appendChild(placeholder);
      }
    }
  }
}

function formatValue(val) {
  return 'R$ ' + val.toLocaleString('pt-BR');
}

function updateColumnCounts() {
  const columns = document.querySelectorAll('.pipeline__column');
  columns.forEach(col => {
    const leads = col.querySelectorAll('.pipeline__lead:not(.dragging)');
    const countEl = col.querySelector('.pipeline__col-count');
    const valueEl = col.querySelector('.pipeline__col-value');

    if (countEl) {
      // Se não tiver gravado a base inicial de itens vs total falso, gravar
      if (!col.hasAttribute('data-initial-leads')) {
        col.setAttribute('data-initial-leads', leads.length);
        col.setAttribute('data-base-count', parseInt(countEl.textContent || '0', 10));
      }
      
      const initialLeads = parseInt(col.getAttribute('data-initial-leads'), 10);
      const baseCount = parseInt(col.getAttribute('data-base-count'), 10);
      const currentLeads = leads.length;
      
      // O novo count será o baseCount + a variação de cards adicionados/retirados
      const diff = currentLeads - initialLeads;
      countEl.textContent = Math.max(0, baseCount + diff);
    }

    if (valueEl) {
      let total = 0;
      leads.forEach(lead => {
        total += parseInt(lead.dataset.value || '0', 10);
      });
      valueEl.textContent = total > 0 ? formatValue(total) : '';
    }
  });

  updateSummary();
}

function updateSummary() {
  const allLeads = document.querySelectorAll('.pipeline__lead');
  const wonLeads = document.querySelectorAll('[data-stage="won"] .pipeline__lead');

  let totalValue = 0;
  let wonValue = 0;

  allLeads.forEach(l => { totalValue += parseInt(l.dataset.value || '0', 10); });
  wonLeads.forEach(l => { wonValue += parseInt(l.dataset.value || '0', 10); });

  const totalEl = document.getElementById('pipeTotal');
  const leadsEl = document.getElementById('pipeLeads');
  const wonEl = document.getElementById('pipeWon');

  if (totalEl) totalEl.textContent = formatValue(totalValue);
  if (leadsEl) leadsEl.textContent = allLeads.length;
  if (wonEl) wonEl.textContent = formatValue(wonValue);
}

function removePlaceholder() {
  if (placeholder && placeholder.parentNode) {
    placeholder.parentNode.removeChild(placeholder);
  }
  placeholder = null;
}

// ── Desktop Drag Events ─────────────────────────────────

function handleDragStart(e) {
  draggedEl = e.target.closest('.pipeline__lead');
  if (!draggedEl) return;

  placeholder = createPlaceholder(draggedEl);
  draggedEl.parentNode.insertBefore(placeholder, draggedEl.nextSibling);

  // Removendo .dragging de forma assíncrona para que o fantasma original capturado pelo browser fique nítido
  // e escondendo a carta original após 1ms para ficar apenas o placeholder
  setTimeout(() => {
    draggedEl.classList.add('dragging');
    draggedEl.style.display = 'none';
  }, 0);

  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', '');
}

function handleDragEnd() {
  if (draggedEl) {
    draggedEl.classList.remove('dragging');
    draggedEl.style.display = '';

    // If placeholder exists but drop didn't happen, put card back
    if (placeholder && placeholder.parentNode) {
      placeholder.parentNode.insertBefore(draggedEl, placeholder);
      removePlaceholder();
    }

    draggedEl = null;
  }

  document.querySelectorAll('.pipeline__column').forEach(col => {
    col.classList.remove('drag-over');
  });
  removePlaceholder();
}

function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  const col = e.target.closest('.pipeline__column');
  if (!col || !draggedEl) return;

  col.classList.add('drag-over');
  movePlaceholder(col, e.clientY);
}

function handleDragLeave(e) {
  const col = e.target.closest('.pipeline__column');
  if (col && !col.contains(e.relatedTarget)) {
    col.classList.remove('drag-over');
  }
}

function handleDrop(e) {
  e.preventDefault();
  const col = e.target.closest('.pipeline__column');
  if (!col || !draggedEl) return;

  col.classList.remove('drag-over');

  // Insert the real card where the placeholder is
  if (placeholder && placeholder.parentNode) {
    placeholder.parentNode.insertBefore(draggedEl, placeholder);
    removePlaceholder();
  }

  const dropped = draggedEl;
  dropped.classList.remove('dragging');
  dropped.style.display = ''; // restores display block exactly at drop, so it transitions neatly from phantom to real
  dropped.classList.add('just-dropped');
  dropped.addEventListener('animationend', () => {
    dropped.classList.remove('just-dropped');
  }, { once: true });

  draggedEl = null;

  updateColumnCounts();
}

// ── Touch Support for Mobile ────────────────────────────

let touchClone = null;
let touchStarted = false;
let touchStartX = 0;
let touchStartY = 0;
const TOUCH_THRESHOLD = 8;

function handleTouchStart(e) {
  const lead = e.target.closest('.pipeline__lead');
  if (!lead) return;

  draggedEl = lead;
  const touch = e.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
  touchStarted = false;
}

function handleTouchMove(e) {
  if (!draggedEl) return;

  const touch = e.touches[0];
  const dx = touch.clientX - touchStartX;
  const dy = touch.clientY - touchStartY;

  // Threshold to avoid accidental drags
  if (!touchStarted) {
    if (Math.abs(dx) < TOUCH_THRESHOLD && Math.abs(dy) < TOUCH_THRESHOLD) return;

    // Horizontal swipe → user wants to scroll the board, not drag a lead
    if (Math.abs(dx) > Math.abs(dy)) {
      draggedEl = null;
      return;
    }

    touchStarted = true;

    // Create placeholder and clone
    placeholder = createPlaceholder(draggedEl);
    draggedEl.parentNode.insertBefore(placeholder, draggedEl.nextSibling);

    touchClone = draggedEl.cloneNode(true);
    touchClone.className = 'pipeline__lead pipeline__touch-clone';
    touchClone.style.width = draggedEl.offsetWidth + 'px';
    document.body.appendChild(touchClone);

    draggedEl.classList.add('dragging');
    draggedEl.style.display = 'none';
    e.preventDefault();
    return;
  }

  e.preventDefault();

  touchClone.style.left = (touch.clientX - draggedEl.offsetWidth / 2) + 'px';
  touchClone.style.top = (touch.clientY - 30) + 'px';

  // Hide clone temporarily to find element below
  touchClone.style.display = 'none';
  const elemBelow = document.elementFromPoint(touch.clientX, touch.clientY);
  touchClone.style.display = '';

  const col = elemBelow && elemBelow.closest('.pipeline__column');

  document.querySelectorAll('.pipeline__column').forEach(c => {
    if (c !== col) c.classList.remove('drag-over');
  });

  if (col) {
    col.classList.add('drag-over');
    movePlaceholder(col, touch.clientY);
  }
}

function handleTouchEnd(e) {
  if (!draggedEl) return;

  if (touchClone) {
    document.body.removeChild(touchClone);
    touchClone = null;
  }

  // Place card where placeholder is
  if (placeholder && placeholder.parentNode) {
    placeholder.parentNode.insertBefore(draggedEl, placeholder);
    removePlaceholder();
  }

  const dropped = draggedEl;
  dropped.classList.remove('dragging');
  dropped.style.display = '';

  if (touchStarted) {
    dropped.classList.add('just-dropped');
    dropped.addEventListener('animationend', () => {
      dropped.classList.remove('just-dropped');
    }, { once: true });
  }

  draggedEl = null;
  touchStarted = false;

  document.querySelectorAll('.pipeline__column').forEach(c => c.classList.remove('drag-over'));
  updateColumnCounts();
}

export function initPipeline() {
  const board = document.querySelector('.pipeline__board');
  if (!board) return;

  // Desktop drag events
  board.addEventListener('dragstart', handleDragStart);
  board.addEventListener('dragend', handleDragEnd);
  board.addEventListener('dragover', handleDragOver);
  board.addEventListener('dragleave', handleDragLeave);
  board.addEventListener('drop', handleDrop);

  // Mobile touch events
  board.addEventListener('touchstart', handleTouchStart, { passive: true });
  board.addEventListener('touchmove', handleTouchMove, { passive: false });
  board.addEventListener('touchend', handleTouchEnd);

  // Initial counts
  updateColumnCounts();
}
