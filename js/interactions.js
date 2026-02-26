/* ============================================
   Additional Interactions & Touch Handling
   ============================================ */

(function() {
  'use strict';

  // ---- Dashboard Nav (Mix Platform View) ----
  document.addEventListener('click', function(e) {
    const navItem = e.target.closest('.dashboard-nav-item');
    if (!navItem) return;

    const section = navItem.dataset.section;
    document.querySelectorAll('.dashboard-nav-item').forEach(item => {
      item.classList.toggle('active', item === navItem);
    });
    document.querySelectorAll('.dashboard-section').forEach(sec => {
      sec.style.display = sec.dataset.section === section ? 'block' : 'none';
    });
  });

  // ---- Create Campaign Mock ----
  document.addEventListener('click', function(e) {
    if (e.target.closest('.create-campaign-btn')) {
      const form = document.getElementById('campaign-form');
      if (form) {
        form.style.display = form.style.display === 'none' ? 'block' : 'none';
      }
    }
  });

  // ---- Campaign Row Click ----
  document.addEventListener('click', function(e) {
    const row = e.target.closest('.campaign-row');
    if (!row) return;
    const detail = document.getElementById('campaign-detail');
    if (detail) {
      detail.style.display = detail.style.display === 'none' ? 'block' : 'none';
    }
  });

  // ---- Prevent double-tap zoom on buttons ----
  let lastTap = 0;
  document.addEventListener('touchend', function(e) {
    const now = Date.now();
    if (now - lastTap < 300) {
      e.preventDefault();
    }
    lastTap = now;
  }, { passive: false });

  // ---- Active states for touch ----
  document.addEventListener('touchstart', function(e) {
    const btn = e.target.closest('.btn, .card, .case-card, .product-card, .sub-nav-pill, .tab-btn, .segment-btn');
    if (btn) btn.style.opacity = '0.85';
  }, { passive: true });

  document.addEventListener('touchend', function(e) {
    const btn = e.target.closest('.btn, .card, .case-card, .product-card, .sub-nav-pill, .tab-btn, .segment-btn');
    if (btn) btn.style.opacity = '';
  }, { passive: true });

})();
