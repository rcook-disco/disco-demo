/* ============================================
   Stat Ticker & Chart Animations
   ============================================ */

(function() {
  'use strict';

  // ---- Stat Ticker Auto-scroll ----
  // The ticker is handled purely by CSS animation (see animations.css)
  // This file handles the yield chart number count-up

  // ---- Yield Chart Count-Up ----
  function animateValue(el, start, end, duration, prefix, suffix) {
    const range = end - start;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = Math.round(start + range * eased);
      el.textContent = (prefix || '') + current.toLocaleString() + (suffix || '');
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // Observe yield chart entering viewport
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const end = parseInt(el.dataset.value, 10);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        animateValue(el, 0, end, 1000, prefix, suffix);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.count-up').forEach(el => {
      observer.observe(el);
    });
  });

})();
