/* ==========================================================================
   Seedistry Shared Layout & Safe Utility Helpers (file:// compatible)
   WordPress conversion: shared header becomes header.php, footer becomes footer.php
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};

  /* Safe HTML escaping to prevent DOM XSS from search or form strings */
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  Seedistry.escapeHtml = function (str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, function (c) { return ESC_MAP[c]; });
  };

  /* Centralized PKR Currency Formatter using Intl.NumberFormat */
  const pkrFmt = new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    maximumFractionDigits: 0
  });

  Seedistry.formatPKR = function (amountPKR) {
    if (amountPKR === null || amountPKR === undefined || isNaN(amountPKR)) return 'PKR —';
    return pkrFmt.format(Math.round(Number(amountPKR)));
  };

  /* Safe localStorage wrapper with in-memory fallback if storage is blocked/corrupted */
  const memoryStore = {};
  Seedistry.storage = {
    isAvailable: true,
    get: function (key, fallbackVal) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallbackVal;
        return JSON.parse(raw);
      } catch (err) {
        this.isAvailable = false;
        return memoryStore[key] !== undefined ? memoryStore[key] : fallbackVal;
      }
    },
    set: function (key, val) {
      try {
        memoryStore[key] = val;
        window.localStorage.setItem(key, JSON.stringify(val));
        return true;
      } catch (err) {
        this.isAvailable = false;
        memoryStore[key] = val;
        return false;
      }
    },
    clearDemoState: function () {
      const keys = ['seedistry_cart_v1', 'seedistry_wishlist_v1', 'seedistry_guides_v1', 'seedistry_ui_prefs_v1', 'seedistry_shipping_test_v1'];
      keys.forEach(function (k) {
        delete memoryStore[k];
        try { window.localStorage.removeItem(k); } catch (e) {}
      });
    }
  };

  /* Toast Notification Helper with optional direct action button */
  Seedistry.showToast = function (message, actionOptions) {
    let region = document.getElementById('seedistry-toast-region');
    if (!region) {
      region = document.createElement('div');
      region.id = 'seedistry-toast-region';
      region.className = 'toast-region';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    const card = document.createElement('div');
    card.className = 'toast-card';

    let actionBtnHtml = '';
    if (actionOptions && actionOptions.actionUrl && actionOptions.actionText) {
      actionBtnHtml = `<a href="${Seedistry.escapeHtml(actionOptions.actionUrl)}" class="btn btn-sm btn-terracotta" style="padding: 0.35rem 0.75rem; font-size: var(--text-xs); white-space: nowrap;">${Seedistry.escapeHtml(actionOptions.actionText)}</a>`;
    }

    card.innerHTML = `
      <span style="flex: 1;">${Seedistry.escapeHtml(message)}</span>
      <div style="display: flex; gap: var(--space-2); align-items: center; flex-shrink: 0;">
        ${actionBtnHtml}
        <button type="button" class="btn btn-sm btn-secondary" aria-label="Dismiss notification" style="padding: 0.25rem 0.55rem; font-size: 0.75rem; line-height: 1;">✕</button>
      </div>
    `;

    card.querySelector('button').addEventListener('click', function () {
      card.remove();
    });
    region.appendChild(card);
    setTimeout(function () {
      if (card.parentNode) card.remove();
    }, 4500);
  };

  /* Render Centralized Header & Announcement Bar */
  Seedistry.renderSharedHeader = function () {
    const headerMount = document.getElementById('site-header-mount');
    if (!headerMount) return;

    const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    function activeClass(target) {
      return currentFile === target ? 'is-active' : '';
    }

    headerMount.innerHTML = `
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <!-- WordPress conversion: shared header becomes header.php -->
      <div class="announcement-bar" role="region" aria-label="Storefront notice">
        <div class="container announcement-inner">
          <div>
            <span class="announcement-badge">Seasonal Sowing</span>
            <span><strong>Seedistry Islamabad:</strong> Free delivery across Islamabad on seed orders over PKR 1,500 • <em>Beej se Bagh Tak</em></span>
          </div>
          <div class="announcement-links">
            <a href="sowing-calendar.html">Islamabad Sowing Calendar</a>
            <a href="seed-finder.html">Seed Finder</a>
            <a href="bulk-business.html">Bulk Seed Supply (B2B)</a>
          </div>
        </div>
      </div>

      <header class="site-header" role="banner">
        <div class="container header-main">
          <a href="index.html" class="brand-logo-link" aria-label="Seedistry Home — Grow Green. Grow Local.">
            <img src="assets/images/brand/seedistry-logo-header.webp" alt="Seedistry logo" class="brand-logo-img" width="145" height="79">
            <div class="brand-tagline-mini">
              <strong>Grow Green. Grow Local.</strong>
              <span>Islamabad Online Seed Store</span>
            </div>
          </a>

          <div class="header-search-wrap">
            <form class="header-search-form" id="global-search-form" action="shop.html" method="get" role="search">
              <label for="global-search-input" class="sr-only">Search seeds by common name, botanical name, or Urdu name</label>
              <input type="search" id="global-search-input" name="q" class="header-search-input"
                placeholder="Search seeds (e.g., Tamatar, Palak, Marigold, Wheat)..." autocomplete="off">
              <button type="submit" class="header-search-btn">Search</button>
            </form>
            <div id="global-search-suggestions" class="search-suggestions-dropdown" role="listbox" aria-label="Search suggestions"></div>
          </div>

          <div class="header-actions">
            <a href="wishlist.html" class="header-action-btn" aria-label="Saved wishlist items">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              <span class="action-label">Wishlist</span>
              <span class="count-pill" id="header-wishlist-count">0</span>
            </a>
            <a href="cart.html" class="header-action-btn" aria-label="Shopping cart items">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
              <span class="action-label">Cart</span>
              <span class="count-pill" id="header-cart-count">0</span>
            </a>
            <a href="my-account.html" class="header-action-btn" aria-label="Customer Account">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
              <span class="action-label">Account</span>
            </a>
            <button type="button" class="mobile-menu-toggle" id="mobile-nav-toggle" aria-expanded="false" aria-controls="primary-navigation-bar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
              <span>Menu</span>
            </button>
          </div>
        </div>

        <nav class="header-nav-bar" id="primary-navigation-bar" aria-label="Main navigation">
          <div class="container">
            <ul class="main-nav-list">
              <li class="main-nav-item">
                <a href="index.html" class="main-nav-link ${activeClass('index.html')}">Home</a>
              </li>
              <li class="main-nav-item">
                <a href="shop.html" class="main-nav-link ${activeClass('shop.html')}" aria-haspopup="true">
                  Shop Seeds (25) <span aria-hidden="true">▾</span>
                </a>
                <ul class="nav-dropdown-menu" aria-label="Seed categories">
                  <li><a href="shop.html"><span>All 25 Seed Varieties</span> <span class="badge badge-sage">25</span></a></li>
                  <li><a href="shop.html?category=Fruit+Seeds"><span>Fruit Seeds</span> <span class="badge badge-sage">5</span></a></li>
                  <li><a href="shop.html?category=Vegetable+Seeds"><span>Vegetable Seeds</span> <span class="badge badge-sage">5</span></a></li>
                  <li><a href="shop.html?category=Field-Crop+Seeds"><span>Field-Crop Seeds</span> <span class="badge badge-sage">5</span></a></li>
                  <li><a href="shop.html?category=Flower+Seeds"><span>Flower Seeds</span> <span class="badge badge-sage">5</span></a></li>
                  <li><a href="shop.html?category=Herbs+%26+Ornamental-Plant+Seeds"><span>Herbs &amp; Ornamentals</span> <span class="badge badge-sage">5</span></a></li>
                </ul>
              </li>
              <li class="main-nav-item">
                <a href="seasonal-picks.html" class="main-nav-link ${activeClass('seasonal-picks.html')}">Seasonal Picks</a>
              </li>
              <li class="main-nav-item">
                <a href="sowing-calendar.html" class="main-nav-link ${activeClass('sowing-calendar.html')}">Islamabad Sowing Calendar</a>
              </li>
              <li class="main-nav-item">
                <a href="seed-finder.html" class="main-nav-link ${activeClass('seed-finder.html')}">Seed Finder</a>
              </li>
              <li class="main-nav-item">
                <a href="growing-guides.html" class="main-nav-link ${activeClass('growing-guides.html')}">Growing Guides</a>
              </li>
              <li class="main-nav-item">
                <a href="starter-kits.html" class="main-nav-link ${activeClass('starter-kits.html')}">Starter Kits &amp; Seed Box</a>
              </li>
              <li class="main-nav-item">
                <a href="bulk-business.html" class="main-nav-link ${activeClass('bulk-business.html')}">Bulk Supply (B2B)</a>
              </li>
              <li class="main-nav-item">
                <a href="about.html" class="main-nav-link ${activeClass('about.html')}">About</a>
              </li>
            </ul>
          </div>
        </nav>
      </header>
    `;
  };

  /* Render Centralized Footer */
  Seedistry.renderSharedFooter = function () {
    const footerMount = document.getElementById('site-footer-mount');
    if (!footerMount) return;

    footerMount.innerHTML = `
      <!-- WordPress conversion: shared footer becomes footer.php -->
      <footer class="site-footer" role="contentinfo">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col">
              <div class="footer-brand-badge">
                <img src="assets/images/brand/seedistry-logo-header.webp" alt="Seedistry logo" width="135" height="73" loading="lazy">
              </div>
              <p><strong>Grow Green. Grow Local.</strong><br><em>Beej se Bagh Tak — From Seed to Garden.</em></p>
              <p style="font-size: var(--text-xs); color: var(--color-text-inverse-muted);">
                Islamabad-focused online seed store featuring 25 premium seed varieties across 5 specialist categories, linked growing guides, and bulk seed supply.
              </p>
            </div>

            <div class="footer-col">
              <h3>Seed Categories</h3>
              <ul class="footer-links">
                <li><a href="shop.html?category=Fruit+Seeds">Fruit Seeds (5)</a></li>
                <li><a href="shop.html?category=Vegetable+Seeds">Vegetable Seeds (5)</a></li>
                <li><a href="shop.html?category=Field-Crop+Seeds">Field-Crop Seeds (5)</a></li>
                <li><a href="shop.html?category=Flower+Seeds">Flower Seeds (5)</a></li>
                <li><a href="shop.html?category=Herbs+%26+Ornamental-Plant+Seeds">Herbs &amp; Ornamental Seeds (5)</a></li>
                <li><a href="starter-kits.html">Starter Kits &amp; Seed Boxes</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h3>Planning &amp; Education</h3>
              <ul class="footer-links">
                <li><a href="sowing-calendar.html">Islamabad Sowing Calendar</a></li>
                <li><a href="seasonal-picks.html">Seasonal Picks (Rabi / Spring / Kharif)</a></li>
                <li><a href="seed-finder.html">Interactive Seed Finder</a></li>
                <li><a href="growing-guides.html">QR Growing Guides Hub</a></li>
                <li><a href="bulk-business.html">Bulk Seed Supply (B2B Enquiry)</a></li>
                <li><a href="green-pledge.html">Seedistry Green Pledge</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h3>Store Policies &amp; Info</h3>
              <ul class="footer-links">
                <li><a href="about.html">About Seedistry</a></li>
                <li><a href="contact.html">Contact &amp; Grower Enquiries</a></li>
                <li><a href="faq.html">Frequently Asked Questions</a></li>
                <li><a href="germination-promise.html">Germination Promise Policy</a></li>
                <li><a href="shipping-returns.html">Shipping &amp; Returns Policy</a></li>
                <li><a href="privacy.html">Privacy Notice</a></li>
              </ul>
              <div style="margin-top: var(--space-3);">
                <button type="button" class="btn btn-sm btn-secondary" id="footer-reset-demo-btn">Reset Cart &amp; Preferences</button>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <div>
              &copy; 2026 Seedistry. Islamabad, Pakistan • <code>seedistry.store</code>
            </div>
            <div>
              <strong>Grow Green. Grow Local.</strong> Serving home gardeners, kitchen farms, and green spaces across Islamabad &amp; Rawalpindi.
            </div>
          </div>
        </div>
      </footer>

      <!-- Reusable Packet Variant Selection Modal -->
      <div class="modal-backdrop" id="variant-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="variant-modal-title" hidden>
        <div class="modal-dialog">
          <h3 id="variant-modal-title">Choose Packet Size</h3>
          <p id="variant-modal-subtitle" style="font-size: var(--text-sm); color: var(--color-text-muted);"></p>
          <div id="variant-modal-options" class="variant-selector-grid"></div>
          <div style="display: flex; justify-content: flex-end; gap: var(--space-2); margin-top: var(--space-4);">
            <button type="button" class="btn btn-secondary" id="variant-modal-cancel">Cancel</button>
            <button type="button" class="btn btn-primary" id="variant-modal-confirm">Add Selected Packet to Cart</button>
          </div>
        </div>
      </div>
    `;

    const resetBtn = document.getElementById('footer-reset-demo-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        Seedistry.storage.clearDemoState();
        if (Seedistry.cart && Seedistry.cart.updateHeaderCount) Seedistry.cart.updateHeaderCount();
        if (Seedistry.wishlist && Seedistry.wishlist.updateHeaderCount) Seedistry.wishlist.updateHeaderCount();
        Seedistry.showToast('Cart, wishlist, and saved guides have been reset.');
        setTimeout(function () { window.location.reload(); }, 700);
      });
    }
  };
})();
