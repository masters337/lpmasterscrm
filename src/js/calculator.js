/**
 * Savings Calculator Interactive tool cost comparison
 */

const TOOLS = [
  { name: 'Pipedrive',     perUser: 350 },
  { name: 'RD Station',    perUser: 299 },
  { name: 'Salesforce',    perUser: 375 },
  { name: 'HubSpot',       perUser: 225 },
  { name: 'Kommo',         perUser: 199 },
  { name: 'ChatGPT Pro',   perUser: 100 },
];

const CRM_MASTERS_PRICE = 697; // fixed monthly

function formatBRL(value) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const animators = new Map();

function animateValue(element, start, end, formatFn, duration = 400) {
  if (!element) return;
  const startTime = performance.now();
  
  if (animators.has(element)) {
    cancelAnimationFrame(animators.get(element));
  }

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // ease-out quartic
    const easeProgress = 1 - Math.pow(1 - progress, 4);
    const current = start + (end - start) * easeProgress;
    
    element.textContent = formatFn(current);
    
    if (progress < 1) {
      animators.set(element, requestAnimationFrame(tick));
    } else {
      animators.delete(element);
    }
  }
  
  animators.set(element, requestAnimationFrame(tick));
}

function setAnimatedValue(element, targetValue, formatFn) {
  if (!element) return;
  const startVal = parseFloat(element.dataset.currentVal) || 0;
  element.dataset.currentVal = targetValue;
  
  if (startVal === targetValue && startVal !== 0) {
      element.textContent = formatFn(targetValue);
      return;
  }

  animateValue(element, startVal, targetValue, formatFn);
}

function updateCalculator() {
  const slider = document.getElementById('calcSlider');
  if (!slider) return;

  const teamSize = parseInt(slider.value, 10);

  // Update team size display (no animation here to keep it snappy, or animate very fast)
  const sizeDisplay = document.getElementById('calcTeamSize');
  if (sizeDisplay) sizeDisplay.textContent = teamSize;

  const toolRows = document.querySelectorAll('.calculator__tool-row[data-tool-index]');
  let totalOther = 0;

  toolRows.forEach((row) => {
    const idx = parseInt(row.getAttribute('data-tool-index'), 10);
    if (idx >= TOOLS.length) return;
    const cost = TOOLS[idx].perUser * teamSize;
    totalOther += cost;
    const totalEl = row.querySelector('.calculator__tool-total');
    if (totalEl) {
      setAnimatedValue(totalEl, cost, (val) => formatBRL(val));
    }
  });

  const otherPrice = document.getElementById('calcOtherPrice');

  if (otherPrice) {
    setAnimatedValue(otherPrice, totalOther, (val) => formatBRL(val) + '/mês');
  }
}

export function initCalculator() {
  const slider = document.getElementById('calcSlider');
  if (!slider) return;

  // Initialize data attributes before first calculation so animation happens on first load too, if desired
  // Or run it once without animation:
  const teamSize = parseInt(slider.value, 10);
  let totalInit = 0;
  document.querySelectorAll('.calculator__tool-row[data-tool-index]').forEach(row => {
      const idx = parseInt(row.getAttribute('data-tool-index'), 10);
      if (idx < TOOLS.length) {
          const cost = TOOLS[idx].perUser * teamSize;
          totalInit += cost;
          const totalEl = row.querySelector('.calculator__tool-total');
          if (totalEl) {
              totalEl.dataset.currentVal = cost;
              totalEl.textContent = formatBRL(cost);
          }
      }
  });

  const otherPrice = document.getElementById('calcOtherPrice');
  if (otherPrice) {
      otherPrice.dataset.currentVal = totalInit;
      otherPrice.textContent = formatBRL(totalInit) + '/mês';
  }

  slider.addEventListener('input', updateCalculator);
  updateCalculator(); // subsequent will animate if different
}
