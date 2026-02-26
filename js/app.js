/* ============================================
   App Navigation & Screen Management
   ============================================ */

(function() {
  'use strict';

  // ---- State ----
  let currentTab = 'home';
  let beatCurrentView = 'gallery'; // 'gallery' or a case ID
  let mixCurrentView = 'consumer'; // 'consumer' or 'platform'
  let mixStream = 'direct'; // 'direct' or 'marketplace'

  // ---- Tab Navigation ----
  function switchTab(tabName) {
    if (tabName === currentTab) return;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    // Update panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === 'panel-' + tabName);
    });

    // Scroll to top
    const content = document.querySelector('.tab-content');
    if (content) content.scrollTop = 0;

    currentTab = tabName;

    // Reset Beat to gallery when switching away and back
    if (tabName === 'beat') {
      showBeatGallery();
    }

    // Trigger animations for Mix yield chart
    if (tabName === 'mix') {
      setTimeout(() => triggerYieldAnimation(), 300);
    }
  }

  // ---- Feed Sub-Navigation ----
  function switchFeedScreen(screenName) {
    document.querySelectorAll('.feed-screen').forEach(screen => {
      screen.style.display = screen.dataset.feed === screenName ? 'block' : 'none';
    });
    document.querySelectorAll('.sub-nav-pill[data-feed]').forEach(pill => {
      pill.classList.toggle('active', pill.dataset.feed === screenName);
    });

    // Reset overlays when switching
    resetPhoneOverlays();

    // Re-show overlay for the overlay demo screen
    if (screenName === 'overlay') {
      const feedOverlay = document.getElementById('feed-overlay');
      if (feedOverlay) feedOverlay.classList.add('visible');
    }
  }

  // ---- Beat Case Study Navigation ----
  function showBeatCase(caseId) {
    beatCurrentView = caseId;
    document.getElementById('beat-gallery').style.display = 'none';
    document.querySelectorAll('.beat-demo').forEach(demo => {
      demo.style.display = demo.dataset.case === caseId ? 'block' : 'none';
    });

    // Reset any overlays
    resetPhoneOverlays();

    // Re-show overlays for demos that start with one
    const overlayMap = { chicos: 'overlay-chicos', lanebryant: 'overlay-lanebryant', narvar: 'overlay-narvar' };
    if (overlayMap[caseId]) {
      const ol = document.getElementById(overlayMap[caseId]);
      if (ol) ol.classList.add('visible');
    }

    // Start GoPuff timer if showing that case
    if (caseId === 'gopuff') {
      startGoPuffTimer();
    }

    // Scroll to top
    document.querySelector('.tab-content').scrollTop = 0;
  }

  function showBeatGallery() {
    beatCurrentView = 'gallery';
    document.getElementById('beat-gallery').style.display = 'block';
    document.querySelectorAll('.beat-demo').forEach(demo => {
      demo.style.display = 'none';
    });
    stopGoPuffTimer();
  }

  // ---- Mix View Toggle ----
  function switchMixView(view) {
    mixCurrentView = view;
    document.querySelectorAll('.segment-btn[data-mix]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mix === view);
    });
    document.querySelectorAll('.mix-view').forEach(v => {
      v.style.display = v.dataset.mixview === view ? 'block' : 'none';
    });
    if (view === 'consumer') {
      setTimeout(() => triggerYieldAnimation(), 300);
    }
  }

  function toggleMixStream() {
    mixStream = mixStream === 'direct' ? 'marketplace' : 'direct';
    document.querySelectorAll('.mix-stream').forEach(s => {
      s.style.display = s.dataset.stream === mixStream ? 'block' : 'none';
    });
    const toggleBtn = document.querySelector('.stream-toggle-btn');
    if (toggleBtn) {
      toggleBtn.textContent = mixStream === 'direct'
        ? '↔ Switch to Marketplace Fill'
        : '↔ Switch to Direct-Sold';
    }
  }

  // ---- Phone Overlay Helpers ----
  function resetPhoneOverlays() {
    document.querySelectorAll('.phone-overlay-backdrop').forEach(overlay => {
      overlay.classList.remove('visible');
    });
    // Reset claim buttons
    document.querySelectorAll('.btn-claim.claimed').forEach(btn => {
      btn.classList.remove('claimed');
      btn.textContent = btn.dataset.originalText || 'Claim Offer';
    });
  }

  function showPhoneOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    if (overlay) overlay.classList.add('visible');
  }

  function hidePhoneOverlay(overlayId) {
    const overlay = document.getElementById(overlayId);
    if (overlay) overlay.classList.remove('visible');
  }

  // ---- GoPuff Timer ----
  let gopuffInterval = null;
  let gopuffSeconds = 165; // 2:45

  function startGoPuffTimer() {
    gopuffSeconds = 165;
    updateTimerDisplay();
    stopGoPuffTimer();
    gopuffInterval = setInterval(() => {
      gopuffSeconds--;
      if (gopuffSeconds <= 0) {
        gopuffSeconds = 165;
      }
      updateTimerDisplay();
    }, 1000);
  }

  function stopGoPuffTimer() {
    if (gopuffInterval) {
      clearInterval(gopuffInterval);
      gopuffInterval = null;
    }
  }

  function updateTimerDisplay() {
    const el = document.getElementById('gopuff-timer');
    if (!el) return;
    const m = Math.floor(gopuffSeconds / 60);
    const s = gopuffSeconds % 60;
    el.textContent = m + ':' + (s < 10 ? '0' : '') + s;
    if (gopuffSeconds <= 30) {
      el.parentElement.style.background = '#f8d7da';
      el.parentElement.style.color = '#721c24';
    } else {
      el.parentElement.style.background = '#fff3cd';
      el.parentElement.style.color = '#856404';
    }
  }

  // ---- Yield Chart Animation ----
  function triggerYieldAnimation() {
    const bars = document.querySelectorAll('.yield-bar');
    bars.forEach(bar => {
      bar.style.height = '0';
      bar.classList.remove('bar-animated');
      void bar.offsetWidth; // force reflow
      bar.classList.add('bar-animated');
    });
  }

  // ---- Claim Button Handler ----
  function handleClaim(btn) {
    if (btn.classList.contains('claimed')) return;
    btn.dataset.originalText = btn.textContent;
    btn.classList.add('claimed');
    btn.textContent = '✓ Claimed!';
    showSuccessToast();
  }

  // ---- Success Toast ----
  function showSuccessToast() {
    const toast = document.getElementById('success-toast');
    if (!toast) return;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1800);
  }

  // ---- Offer Cycling (Feed Multi-Offer) ----
  let currentOfferIndex = 0;
  const offers = [
    { brand: 'melin', bg: '#2c3e50', title: 'Premium Headwear', offer: '10% off On Your First Purchase', cta: 'Claim Offer' },
    { brand: 'Rakuten', bg: '#e60012', title: 'Cash Back Rewards', offer: 'Get $30 Cash Back when you join', cta: 'Save $30 Now' },
    { brand: 'Fetch', bg: '#7c3aed', title: 'Rewards App', offer: 'Earn 2,000 bonus points on sign up', cta: 'Get Fetch' },
    { brand: 'HelloFresh', bg: '#91c11e', title: 'Meal Delivery', offer: '60% off + free shipping on first box', cta: 'Start Cooking' },
  ];

  function nextOffer() {
    currentOfferIndex = (currentOfferIndex + 1) % offers.length;
    const offer = offers[currentOfferIndex];
    const card = document.getElementById('feed-offer-card');
    if (!card) return;

    card.style.opacity = '0';
    card.style.transform = 'translateX(20px)';

    setTimeout(() => {
      card.querySelector('.offer-card-image').style.background = offer.bg;
      card.querySelector('.offer-card-image').textContent = offer.brand;
      card.querySelector('.offer-card-image').style.color = '#fff';
      card.querySelector('.offer-card-title').textContent = offer.title;
      card.querySelector('.offer-card-desc').textContent = offer.offer;
      const ctaBtn = card.querySelector('.offer-card-cta');
      ctaBtn.textContent = offer.cta;
      ctaBtn.classList.remove('claimed');
      ctaBtn.dataset.originalText = offer.cta;

      card.style.opacity = '1';
      card.style.transform = 'translateX(0)';
    }, 200);
  }

  // ---- Feed Overlay Offer Cycling ----
  let overlayOfferIndex = 0;
  const overlayOffers = [
    { brand: 'FreeShipping.com', color: '#2196F3', title: 'Claim $10 cash back on today\'s purchase!', desc: 'Get cash back, food rebates & more.', cta: 'Redeem my $10' },
    { brand: 'Capital One Shopping', color: '#004977', title: 'Never miss a deal again', desc: 'Automatically find and apply coupon codes.', cta: 'Add to Browser' },
    { brand: 'Ibotta', color: '#F94E6D', title: 'Get $5 bonus cash back', desc: 'Earn cash back on everyday purchases.', cta: 'Claim $5' },
  ];

  function cycleOverlayOffer(direction) {
    overlayOfferIndex = (overlayOfferIndex + direction + overlayOffers.length) % overlayOffers.length;
    updateOverlayDots();
    const offer = overlayOffers[overlayOfferIndex];
    const card = document.getElementById('overlay-offer-content');
    if (!card) return;
    card.querySelector('.overlay-brand').textContent = offer.brand;
    card.querySelector('.overlay-brand').style.color = offer.color;
    card.querySelector('.overlay-title').textContent = offer.title;
    card.querySelector('.overlay-desc').textContent = offer.desc;
    const cta = card.querySelector('.offer-card-cta');
    cta.textContent = offer.cta;
    cta.classList.remove('claimed');
  }

  function updateOverlayDots() {
    document.querySelectorAll('#overlay-dots .pagination-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === overlayOfferIndex);
    });
  }

  // ---- Install Banner ----
  function checkInstallBanner() {
    if (window.matchMedia('(display-mode: standalone)').matches) return;
    if (window.navigator.standalone === true) return;
    const dismissed = localStorage.getItem('install-dismissed');
    if (dismissed) return;
    const banner = document.getElementById('install-banner');
    if (banner) banner.classList.add('show');
  }

  function dismissInstallBanner() {
    const banner = document.getElementById('install-banner');
    if (banner) banner.classList.remove('show');
    localStorage.setItem('install-dismissed', '1');
  }

  // ---- Init ----
  function init() {
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js');
    }

    // Tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Product cards on home
    document.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', () => switchTab(card.dataset.goto));
    });

    // Feed sub-nav
    document.querySelectorAll('.sub-nav-pill[data-feed]').forEach(pill => {
      pill.addEventListener('click', () => switchFeedScreen(pill.dataset.feed));
    });

    // Beat case cards
    document.querySelectorAll('.case-card').forEach(card => {
      card.addEventListener('click', () => showBeatCase(card.dataset.case));
    });

    // Beat back buttons
    document.querySelectorAll('.demo-back').forEach(btn => {
      btn.addEventListener('click', () => showBeatGallery());
    });

    // Mix segment toggle
    document.querySelectorAll('.segment-btn[data-mix]').forEach(btn => {
      btn.addEventListener('click', () => switchMixView(btn.dataset.mix));
    });

    // Mix stream toggle
    document.querySelectorAll('.stream-toggle-btn').forEach(btn => {
      btn.addEventListener('click', toggleMixStream);
    });

    // Claim buttons
    document.querySelectorAll('.btn-claim').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        handleClaim(btn);
      });
    });

    // Next offer button
    document.querySelectorAll('.next-offer-btn').forEach(btn => {
      btn.addEventListener('click', nextOffer);
    });

    // Phone overlay show/hide
    document.querySelectorAll('[data-show-overlay]').forEach(el => {
      el.addEventListener('click', () => showPhoneOverlay(el.dataset.showOverlay));
    });

    document.querySelectorAll('.phone-overlay-close, .phone-overlay-backdrop').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target === el || el.classList.contains('phone-overlay-close')) {
          const backdrop = el.closest('.phone-overlay-backdrop') || el;
          backdrop.classList.remove('visible');
        }
      });
    });

    // Prevent overlay card clicks from closing
    document.querySelectorAll('.phone-overlay-card').forEach(card => {
      card.addEventListener('click', e => e.stopPropagation());
    });

    // Overlay dots / cycling
    document.querySelectorAll('.overlay-dot-btn').forEach(btn => {
      btn.addEventListener('click', () => cycleOverlayOffer(1));
    });

    // Install banner
    checkInstallBanner();
    const dismissBtn = document.getElementById('dismiss-install');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', dismissInstallBanner);
    }

    // Show initial overlay for the overlay demo
    // (will be triggered when user navigates to that feed screen)
  }

  // Expose functions globally for inline handlers if needed
  window.DiscoApp = {
    switchTab,
    switchFeedScreen,
    showBeatCase,
    showBeatGallery,
    switchMixView,
    toggleMixStream,
    showPhoneOverlay,
    hidePhoneOverlay,
    handleClaim,
    nextOffer,
    showSuccessToast,
    triggerYieldAnimation
  };

  document.addEventListener('DOMContentLoaded', init);
})();
