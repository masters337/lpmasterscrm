/**
 * Counter Animations
 *
 * Suporta dois tipos de elementos:
 *  1. .pain__stat[data-value]    Seção de dores (78%, 5 min, 48%)
 *  2. .counter[data-target]      Seção "O que muda" (30s, 25%, 100%)
 */

function easeOutQuad(t) {
  return t * (2 - t);
}

function animateCounter(el, target, suffix, prefix, duration) {
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased    = easeOutQuad(progress);
    const current  = Math.floor(eased * target);

    el.textContent = prefix + current + suffix;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = prefix + target + suffix;
    }
  }

  requestAnimationFrame(tick);
}

export function initCounters() {

  // ── 1. Pain stats (.pain__stat[data-value]) ──────────────
  const painStats = document.querySelectorAll('.pain__stat[data-value]');

  if (painStats.length) {
    const painObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const el     = entry.target;
        const target = parseInt(el.getAttribute('data-value'), 10);
        const text   = el.textContent.trim();
        const suffix = text.includes('%') ? '%' : (text.includes('x') ? 'x' : '');

        el.classList.add('animate-stat');
        animateCounter(el, target, suffix, '', 600);
        painObserver.unobserve(el);
      });
    }, { threshold: 0.5 });

    painStats.forEach(s => painObserver.observe(s));
  }

  // ── 2. Results counters (.counter[data-target]) ──────────
  const resultCounters = document.querySelectorAll('.counter[data-target]');

  if (resultCounters.length) {
    const resultObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const el     = entry.target;
        const target = parseInt(el.getAttribute('data-target'), 10);

        animateCounter(el, target, '', '', 600);
        resultObserver.unobserve(el);
      });
    }, {
      threshold: 0.4,
      rootMargin: '0px 0px -40px 0px'
    });

    resultCounters.forEach(c => resultObserver.observe(c));
  }
}
