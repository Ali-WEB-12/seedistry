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
      const keys = ['seedistry_cart_v1', 'seedistry_coupon_v1', 'seedistry_wishlist_v1', 'seedistry_guides_v1', 'seedistry_ui_prefs_v1', 'seedistry_shipping_test_v1', 'seedistry_reviews_v1'];
      keys.forEach(function (k) {
        delete memoryStore[k];
        try { window.localStorage.removeItem(k); } catch (e) {}
      });
    }
  };

  /* Build working WhatsApp click-to-chat URL using configured Seedistry store number */
  Seedistry.buildWhatsAppUrl = function (message) {
    const rawNum = (Seedistry.CONFIG && Seedistry.CONFIG.whatsappNumber) ? Seedistry.CONFIG.whatsappNumber : '923481054538';
    const cleanNum = String(rawNum).replace(/[^0-9]/g, '');
    const text = (message || '').trim();
    return 'https://wa.me/' + cleanNum + (text ? ('?text=' + encodeURIComponent(text)) : '');
  };

  /* Build working WhatsApp click-to-chat URL for sister partner FloraMesh */
  Seedistry.buildPartnerWhatsAppUrl = function (message) {
    const partnerCfg = (Seedistry.CONFIG && Seedistry.CONFIG.partner) ? Seedistry.CONFIG.partner : {};
    const cleanNum = String(partnerCfg.whatsappNumber || '923228518118').replace(/[^0-9]/g, '');
    const text = (message || '').trim();
    return 'https://wa.me/' + cleanNum + (text ? ('?text=' + encodeURIComponent(text)) : '');
  };

  /* Build UTM-tagged outbound URL to sister partner FloraMesh */
  Seedistry.buildPartnerUrl = function (subPath, medium, content) {
    const partnerCfg = (Seedistry.CONFIG && Seedistry.CONFIG.partner) ? Seedistry.CONFIG.partner : {};
    const base = String(partnerCfg.url || 'https://floramesh.regongches.store/').replace(/\/+$/, '') + '/';
    const cleanPath = String(subPath || '').replace(/^\/+/, '');
    const params = [
      'utm_source=seedistry',
      'utm_medium=' + encodeURIComponent(medium || 'partner_link'),
      'utm_campaign=twincity_ecosystem'
    ];
    if (content) params.push('utm_content=' + encodeURIComponent(content));
    return base + cleanPath + '?' + params.join('&');
  };

  /* Centralized 8-Second Instructional Micro-Video Catalog */
  Seedistry.CARE_VIDEOS = {
    moisture: {
      src: 'assets/videos/soil-moisture-squeeze-test.mp4',
      poster: 'assets/images/guides/balcony-pot-depth.webp',
      badge: '8-Sec Demo',
      title: 'Soil Moisture Check: The Hand Squeeze Test',
      aria: '8-second demonstration of the soil moisture hand squeeze test: muddy dripping wet soil, powdery dry soil, and properly moist soil that holds a soft clump without dripping',
      pills: [
        { cls: 'is-wet', text: '0–2s: Dripping = Too Wet' },
        { cls: 'is-dry', text: '3–4s: Dusty = Too Dry' },
        { cls: 'is-ok', text: '5–7s: Soft Clump = Just Right' }
      ],
      desc: 'Before sowing or watering, squeeze a handful of potting mix firmly. If muddy water drips out, hold off on watering so seeds do not rot; if it falls apart like dry dust, mist gently. Soil is ready when it holds a soft clump with zero drips and crumbles lightly when pressed.'
    },
    mistVsPour: {
      src: 'assets/videos/mist-vs-pour-watering.mp4',
      poster: 'assets/images/guides/seed-starting-trays.webp',
      badge: '8-Sec Demo',
      title: 'Watering Newly Sown Seeds: Mist vs. Pour',
      aria: '8-second comparison showing a mug stream washing newly sown seeds away versus a fine spray bottle misting them gently in place',
      pills: [
        { cls: 'is-wet', text: '0–2s: Mug Stream = Washes Seeds Away' },
        { cls: 'is-ok', text: '4–7s: Gentle Mist = Seeds Stay Put' }
      ],
      desc: 'Never pour water straight from a mug or hose over newly sown seeds — a heavy stream craters the soil and pushes seeds into one corner. Use a fine spray bottle to mist gently until the top layer darkens evenly while every seed stays undisturbed.'
    },
    rootPlug: {
      src: 'assets/videos/pop-root-plug-transplant.mp4',
      poster: 'assets/images/guides/seed-starting-trays.webp',
      badge: '8-Sec Demo',
      title: 'Safe Transplanting: Pop the Root Plug Intact',
      aria: '8-second demonstration showing how to lift an intact tomato seedling root plug from a nursery tray and place it gently into a terracotta pot',
      pills: [
        { cls: 'is-dry', text: '0–2s: Support Base (Never Yank Stem)' },
        { cls: 'is-ok', text: '3–7s: Lift Intact Plug & Firm Soil' }
      ],
      desc: 'Avoid pulling seedlings upward by their delicate stem, which snaps feeder roots and causes transplant shock. Gently loosen the cell from underneath so the entire soil-and-root plug slides out intact, then set it straight into your pre-dug pot hole and firm lightly.'
    },
    crackCoriander: {
      src: 'assets/videos/crack-coriander-seeds.mp4',
      poster: 'assets/images/products/coriander-dhania-seeds.webp',
      badge: '8-Sec Demo',
      title: 'Dhania Prep: Crack Gently, Do Not Crush',
      aria: '8-second demonstration showing light rolling of round coriander seeds into crisp split halves using a wooden rolling pin',
      pills: [
        { cls: 'is-dry', text: '0–1s: Whole Round Husks' },
        { cls: 'is-ok', text: '2–7s: Light Roll = Clean Split Halves' }
      ],
      desc: 'Each round coriander (dhania) husk actually holds two seeds inside. Before sowing, roll the dry seeds very lightly with a wooden rolling pin until they crack into clean halves (never crush to powder) — this simple step dramatically improves sprouting speed and evenness.'
    },
    sowingDepth: {
      src: 'assets/videos/three-point-sowing-depth.mp4',
      poster: 'assets/images/guides/direct-sowing-beds.webp',
      badge: '8-Sec Demo',
      title: 'The 3-Point Sowing Depth Rule',
      aria: '8-second side-angle demonstration of three seed sowing depths: surface press for tiny seeds, 1 cm dent for medium seeds, and 2.5 cm hole for large seeds',
      pills: [
        { cls: 'is-ok', text: '0–1s: Surface Press (Tiny Seeds)' },
        { cls: 'is-dry', text: '2–3s: ~1 cm Dent (Tomato/Chili)' },
        { cls: 'is-wet', text: '4–7s: ~2.5 cm Hole (Pea/Okra)' }
      ],
      desc: 'Burying seeds too deep is a top reason sprouts never emerge. Press tiny seeds (mint, strawberry, petunia) right onto the surface, tuck medium seeds (tomato, chili, palak) ~1 cm deep, and plant large seeds (peas, okra, beans) about 2.5 cm deep — roughly twice the seed width.'
    }
  };

  Seedistry.renderCareVideoCard = function (videoKey, isCompact) {
    const v = Seedistry.CARE_VIDEOS[videoKey] || Seedistry.CARE_VIDEOS.moisture;
    const pillsHtml = v.pills.map(function (p) {
      return '<span class="cvc-pill ' + p.cls + '">' + Seedistry.escapeHtml(p.text) + '</span>';
    }).join('');
    return `
      <figure class="care-video-card ${isCompact ? 'is-compact' : ''}">
        <div class="cvc-head">
          <span class="badge badge-sage">${Seedistry.escapeHtml(v.badge)}</span>
          <strong>${Seedistry.escapeHtml(v.title)}</strong>
        </div>
        <div class="cvc-player">
          <video autoplay muted loop playsinline controls preload="metadata" poster="${Seedistry.escapeHtml(v.poster)}" aria-label="${Seedistry.escapeHtml(v.aria)}">
            <source src="${Seedistry.escapeHtml(v.src)}" type="video/mp4">
            Your browser does not support embedded video playback.
          </video>
        </div>
        <figcaption class="cvc-caption">
          <div class="cvc-pills">${pillsHtml}</div>
          <p>${Seedistry.escapeHtml(v.desc)}</p>
        </figcaption>
      </figure>
    `;
  };

  /* Backwards-compatible alias */
  Seedistry.renderMoistureVideoCard = function (isCompact) {
    return Seedistry.renderCareVideoCard('moisture', isCompact);
  };

  /* Return category-aware FloraMesh add-on recommendation for a Seedistry product */
  Seedistry.getPartnerAddonForProduct = function (product) {
    const addons = (Seedistry.CONFIG && Seedistry.CONFIG.partner && Seedistry.CONFIG.partner.addons)
      ? Seedistry.CONFIG.partner.addons
      : {};
    const cat = (product && product.category) ? product.category : '';
    const spaces = (product && Array.isArray(product.growingSpaces)) ? product.growingSpaces.join(' ') : '';
    if (cat === 'Herbs & Ornamental-Plant Seeds' || cat === 'Flower Seeds') {
      return addons.herbFlower || { title: 'Multani Blue Pottery Duo + Organic Mix', price: 'Rs. 1,200 – 6,800', desc: 'Handcrafted planters and lightweight organic soil mix for balcony herbs and blooms.', path: '' };
    }
    if (cat === 'Field-Crop Seeds') {
      return addons.field || { title: 'Organic Soil Mix & Planting Consultation', price: 'Rs. 1,200+', desc: 'Pair trial and plot seeds with FloraMesh soil prep and landscaping advice.', path: '' };
    }
    if (cat === 'Vegetable Seeds' && spaces.indexOf('Balcony') !== -1) {
      return addons.balcony || { title: 'Taxila Terracotta Set + Balcony Setup', price: 'Rs. 4,800 – 16,500', desc: 'Breathable artisan pots, organic potting mix, and optional on-site planting.', path: '' };
    }
    if (cat === 'Fruit Seeds') {
      return addons.iot || { title: 'Smart Soil Sensor + Organic Potting Mix', price: 'Rs. 1,200 – 4,500', desc: 'Wireless moisture & pH alerts plus breathable potting mix for potted fruit crops.', path: '' };
    }
    return addons.balcony || { title: 'Taxila Terracotta Set + Balcony Setup', price: 'Rs. 4,800 – 16,500', desc: 'Breathable artisan pots, organic soil mix, and optional on-site planting.', path: '' };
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
  Seedistry.renderSharedHeader = function (force) {
    const headerMount = document.getElementById('site-header-mount');
    if (!headerMount) return;
    if (!force && headerMount.getAttribute('data-rendered') === 'true') return;
    headerMount.setAttribute('data-rendered', 'true');

    const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    function activeClass(target) {
      return currentFile === target ? 'is-active' : '';
    }

    headerMount.innerHTML = `
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <!-- WordPress conversion: shared header becomes header.php -->
      <div class="announcement-bar" role="region" aria-label="Storefront notice">
        <div class="container announcement-inner">
          <div class="eco-switcher" aria-label="Twin-City Green Network sister stores">
            <span class="eco-label">Twin-City Network:</span>
            <span class="eco-pill is-current">Seedistry • Seeds</span>
            <a href="${Seedistry.escapeHtml(Seedistry.buildPartnerUrl('', 'ecosystem_bar', 'header_switcher'))}" target="_blank" rel="noopener" class="eco-pill eco-link">FloraMesh • Pots &amp; Setup ↗</a>
          </div>
          <div class="announcement-links">
            <span>Free ISB delivery over PKR 1,500</span>
            <a href="sowing-calendar.html">Sowing Calendar</a>
            <a href="seed-finder.html">Seed Finder</a>
          </div>
        </div>
      </div>

      <header class="site-header" role="banner">
        <div class="container header-main">
          <a href="index.html" class="brand-logo-link" aria-label="Seedistry Home — Grow Green. Grow Local.">
            <img src="assets/images/brand/seedistry-logo-header.webp" alt="Seedistry logo" class="brand-logo-img" width="145" height="79">
            <div class="brand-tagline-mini">
              <strong>Grow Green. Grow Local.</strong>
              <span>Islamabad Seed Store</span>
            </div>
          </a>

          <div class="header-search-wrap">
            <form class="header-search-form" id="global-search-form" action="shop.html" method="get" role="search">
              <label for="global-search-input" class="sr-only">Search seeds</label>
              <input type="search" id="global-search-input" name="q" class="header-search-input"
                placeholder="Search seeds (e.g., Tomato, Palak, Marigold)..." autocomplete="off">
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
            <button type="button" class="mobile-menu-toggle" id="mobile-nav-toggle" aria-expanded="false" aria-controls="primary-navigation-bar" aria-label="Toggle navigation menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
              <span>Menu</span>
            </button>
          </div>
        </div>

        <div class="mobile-nav-backdrop" id="mobile-nav-backdrop" aria-hidden="true"></div>

        <nav class="header-nav-bar" id="primary-navigation-bar" aria-label="Main navigation">
          <div class="container">
            <div class="mobile-nav-header">
              <div class="mobile-nav-title">
                <strong>Seedistry Navigation</strong>
                <span>Islamabad Sowing Standard</span>
              </div>
              <button type="button" class="mobile-nav-close-btn" id="mobile-nav-close" aria-label="Close navigation menu">✕</button>
            </div>
            <ul class="main-nav-list">
              <li class="main-nav-item">
                <a href="index.html" class="main-nav-link ${activeClass('index.html')}">Home</a>
              </li>
              <li class="main-nav-item">
                <a href="shop.html" class="main-nav-link ${activeClass('shop.html')}" aria-haspopup="true">
                  Shop Seeds <span aria-hidden="true">▾</span>
                </a>
                <ul class="nav-dropdown-menu" aria-label="Seed categories">
                  <li><a href="shop.html"><span>All Seeds</span> <span class="badge badge-sage">50</span></a></li>
                  <li><a href="shop.html?category=Fruit+Seeds"><span>Fruit Seeds</span> <span class="badge badge-sage">10</span></a></li>
                  <li><a href="vegetable-seeds.html"><span>Vegetable Seeds</span> <span class="badge badge-sage">10</span></a></li>
                  <li><a href="shop.html?category=Field-Crop+Seeds"><span>Field-Crop Seeds</span> <span class="badge badge-sage">10</span></a></li>
                  <li><a href="shop.html?category=Flower+Seeds"><span>Flower Seeds</span> <span class="badge badge-sage">10</span></a></li>
                  <li><a href="shop.html?category=Herbs+%26+Ornamental-Plant+Seeds"><span>Herbs &amp; Ornamentals</span> <span class="badge badge-sage">10</span></a></li>
                </ul>
              </li>
              <li class="main-nav-item">
                <a href="seasonal-picks.html" class="main-nav-link ${activeClass('seasonal-picks.html')}">Seasonal Picks</a>
              </li>
              <li class="main-nav-item">
                <a href="sowing-calendar.html" class="main-nav-link ${activeClass('sowing-calendar.html')}">Sowing Calendar</a>
              </li>
              <li class="main-nav-item">
                <a href="seed-finder.html" class="main-nav-link ${activeClass('seed-finder.html')}">Seed Finder</a>
              </li>
              <li class="main-nav-item">
                <a href="growing-guides.html" class="main-nav-link ${activeClass('growing-guides.html')}">Growing Guides</a>
              </li>
              <li class="main-nav-item">
                <a href="starter-kits.html" class="main-nav-link ${activeClass('starter-kits.html')}">Starter Kits</a>
              </li>
              <li class="main-nav-item">
                <a href="bulk-business.html" class="main-nav-link ${activeClass('bulk-business.html')}">Bulk Supply</a>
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
  Seedistry.renderSharedFooter = function (force) {
    const footerMount = document.getElementById('site-footer-mount');
    if (!footerMount) return;
    if (!force && footerMount.getAttribute('data-rendered') === 'true') return;
    footerMount.setAttribute('data-rendered', 'true');

    footerMount.innerHTML = `
      <!-- WordPress conversion: shared footer becomes footer.php -->
      <footer class="site-footer" role="contentinfo">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col">
              <div class="footer-brand-badge">
                <img src="assets/images/brand/seedistry-logo-header.webp" alt="Seedistry logo" width="135" height="73" loading="lazy">
              </div>
              <p><strong>Grow Green. Grow Local.</strong><br><em>Beej se Bagh Tak</em></p>
              <p style="font-size: var(--text-xs); color: var(--color-text-inverse-muted);">
                Quality seeds and growing guides for Islamabad growers.
              </p>
              <div class="footer-partner-box">
                <span class="footer-partner-eyebrow">Sister Partner</span>
                <strong>Seedistry &times; FloraMesh</strong>
                <span>Artisan pots, organic soil, IoT sensors &amp; on-site planting in ISB/RWP.</span>
                <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:2px;">
                  <a href="${Seedistry.escapeHtml(Seedistry.buildPartnerUrl('', 'footer_partner', 'sister_card'))}" target="_blank" rel="noopener">Visit FloraMesh ↗</a>
                  <a href="${Seedistry.escapeHtml(Seedistry.buildPartnerWhatsAppUrl('Assalam o Alaikum FloraMesh! I found you via Seedistry and want to ask about planters, soil, or planting setup.'))}" target="_blank" rel="noopener">WhatsApp: +92 322 8518118</a>
                </div>
              </div>
            </div>

            <div class="footer-col">
              <h3>Seed Categories</h3>
              <ul class="footer-links">
                <li><a href="shop.html?category=Fruit+Seeds">Fruit Seeds</a></li>
                <li><a href="vegetable-seeds.html">Vegetable Seeds</a></li>
                <li><a href="shop.html?category=Field-Crop+Seeds">Field-Crop Seeds</a></li>
                <li><a href="shop.html?category=Flower+Seeds">Flower Seeds</a></li>
                <li><a href="shop.html?category=Herbs+%26+Ornamental-Plant+Seeds">Herbs &amp; Ornamentals</a></li>
                <li><a href="starter-kits.html">Starter Kits</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h3>Guides &amp; Tools</h3>
              <ul class="footer-links">
                <li><a href="sowing-calendar.html">Sowing Calendar</a></li>
                <li><a href="seasonal-picks.html">Seasonal Picks</a></li>
                <li><a href="seed-finder.html">Seed Finder</a></li>
                <li><a href="growing-guides.html">Growing Guides</a></li>
                <li><a href="how-to-grow-tomatoes-in-pots-islamabad.html">Balcony Tomato Guide</a></li>
                <li><a href="bulk-business.html">Bulk Supply (B2B)</a></li>
                <li><a href="green-pledge.html">Green Pledge</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h3>Information</h3>
              <ul class="footer-links">
                <li><a href="about.html">About Us</a></li>
                <li><a href="contact.html">Contact Support</a></li>
                <li><a href="faq.html">FAQ</a></li>
                <li><a href="germination-promise.html">Germination Promise</a></li>
                <li><a href="shipping-returns.html">Shipping &amp; Returns</a></li>
                <li><a href="sitemap.html">Sitemap</a></li>
                <li><a href="privacy.html">Privacy</a></li>
              </ul>
              <div style="margin-top: var(--space-3); font-size: var(--text-xs); color: var(--color-text-inverse-muted); display: flex; align-items: center; gap: 6px;">
                <span>🔒</span> <span>Direct Islamabad Sowing Standard</span>
              </div>
            </div>
          </div>

          <div class="footer-bottom">
            <div>
              &copy; 2026 Seedistry • Islamabad, Pakistan
            </div>
            <div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-4);">
              <span>Serving home gardeners and urban farms across Islamabad &amp; Rawalpindi.</span>
              <button type="button" id="footer-reset-state-btn" class="footer-reset-btn">Reset Cart &amp; Preferences</button>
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

      <!-- Floating WhatsApp Seed Advisor Widget (Bottom-Right) -->
      <div class="wa-floating-wrap" id="wa-advisor-widget">
        <div class="wa-popover" id="wa-advisor-panel" role="dialog" aria-label="Seedistry WhatsApp Seed Advisor" hidden>
          <div class="wa-popover-header">
            <div>
              <strong>Seedistry WhatsApp Advisor</strong>
              <span>+92 348 1054538 • Islamabad &amp; Rawalpindi</span>
            </div>
            <button type="button" class="wa-popover-close" id="wa-advisor-close" aria-label="Close WhatsApp Advisor">✕</button>
          </div>
          <div class="wa-popover-body">
            <p class="wa-popover-intro">Need help picking seeds for your pot, season, or placing a quick COD order? Start a direct WhatsApp chat:</p>
            <div class="wa-quick-links">
              <a href="${Seedistry.escapeHtml(Seedistry.buildWhatsAppUrl('Assalam o Alaikum Seedistry! Can you recommend seeds for my Islamabad balcony/garden right now?'))}" target="_blank" rel="noopener" class="wa-quick-link">
                <span>🌱</span> <span>Recommend seeds for my Islamabad balcony</span>
              </a>
              <a href="${Seedistry.escapeHtml(Seedistry.buildWhatsAppUrl('Assalam o Alaikum Seedistry! I want to check Cash on Delivery timing or my order status in Islamabad/Rawalpindi.'))}" target="_blank" rel="noopener" class="wa-quick-link">
                <span>🚚</span> <span>Check COD delivery &amp; order status</span>
              </a>
              <a href="${Seedistry.escapeHtml(Seedistry.buildWhatsAppUrl('Assalam o Alaikum Seedistry! Please share bulk / farm seed rates and availability.'))}" target="_blank" rel="noopener" class="wa-quick-link">
                <span>🌾</span> <span>Ask about bulk / farm seed rates</span>
              </a>
              <a href="${Seedistry.escapeHtml(Seedistry.buildPartnerWhatsAppUrl('Assalam o Alaikum FloraMesh! I came from Seedistry and need help with pots, organic soil, or on-site planting in Islamabad/Rawalpindi.'))}" target="_blank" rel="noopener" class="wa-quick-link wa-partner-link">
                <span>🪴</span> <span>Pots, soil or setup? Chat with FloraMesh (+92 322 8518118)</span>
              </a>
            </div>
            <form id="wa-advisor-form" class="wa-custom-form">
              <label for="wa-advisor-input" class="sr-only">Write your WhatsApp question or order note</label>
              <input type="text" id="wa-advisor-input" class="form-control" placeholder="Ask about a seed, pot size, or order..." autocomplete="off">
              <button type="submit" class="btn btn-sm btn-whatsapp btn-block">Send on WhatsApp →</button>
            </form>
          </div>
        </div>
        <button type="button" class="wa-floating-btn" id="wa-advisor-toggle" aria-expanded="false" aria-controls="wa-advisor-panel" aria-label="Open Seedistry WhatsApp Advisor">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.96L0 24l6.31-1.65a11.84 11.84 0 0 0 5.74 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.44-8.43zm-8.46 18.31h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.88-9.9 9.88zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg>
          <span>WhatsApp Advisor</span>
        </button>
      </div>
    `;

    const waToggle = document.getElementById('wa-advisor-toggle');
    const waPanel = document.getElementById('wa-advisor-panel');
    const waClose = document.getElementById('wa-advisor-close');
    const waForm = document.getElementById('wa-advisor-form');
    const waInput = document.getElementById('wa-advisor-input');

    function closeWaPopover() {
      if (!waPanel || !waToggle) return;
      waPanel.classList.remove('is-open');
      waPanel.setAttribute('hidden', '');
      waToggle.setAttribute('aria-expanded', 'false');
    }

    if (waToggle && waPanel) {
      waToggle.addEventListener('click', function () {
        const isOpen = waPanel.classList.contains('is-open');
        if (isOpen) {
          closeWaPopover();
        } else {
          waPanel.removeAttribute('hidden');
          waPanel.classList.add('is-open');
          waToggle.setAttribute('aria-expanded', 'true');
          if (waInput) waInput.focus();
        }
      });
    }
    if (waClose) {
      waClose.addEventListener('click', closeWaPopover);
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && waPanel && waPanel.classList.contains('is-open')) {
        closeWaPopover();
      }
    });
    if (waForm) {
      waForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const custom = waInput ? waInput.value.trim() : '';
        const msg = custom
          ? ('Assalam o Alaikum Seedistry! ' + custom + ' (From: ' + window.location.href + ')')
          : 'Assalam o Alaikum Seedistry! I need help choosing seeds for Islamabad/Rawalpindi.';
        window.open(Seedistry.buildWhatsAppUrl(msg), '_blank', 'noopener');
        if (waInput) waInput.value = '';
        closeWaPopover();
      });
    }

    const resetBtn = document.getElementById('footer-reset-state-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        Seedistry.storage.clearDemoState();
        if (Seedistry.cart) {
          Seedistry.cart.updateHeaderCount();
          if (document.getElementById('cart-page-mount')) Seedistry.cart.renderCartPage();
        }
        if (Seedistry.wishlist) {
          Seedistry.wishlist.updateHeaderCount();
          if (document.getElementById('wishlist-page-mount')) Seedistry.wishlist.renderWishlistPage();
        }
        if (Seedistry.renderCheckoutSummary) Seedistry.renderCheckoutSummary();
        if (Seedistry.reviews && Seedistry.reviews.refreshActive) Seedistry.reviews.refreshActive();
        Seedistry.showToast('Cleared cart, saved wishlist, reviews, and local browser preferences.');
      });
    }
  };

  /* Render shared header & footer first on DOMContentLoaded so downstream scripts (search, filters) find mounted elements */
  document.addEventListener('DOMContentLoaded', function () {
    Seedistry.renderSharedHeader();
    Seedistry.renderSharedFooter();
  });
})();
