/* ==========================================================================
   Seedistry Global Initialization, Navigation Drawer & Page Bootstrapping
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};

  document.addEventListener('DOMContentLoaded', function () {
    /* 1. Render Shared Header & Footer */
    if (Seedistry.renderSharedHeader) Seedistry.renderSharedHeader();
    if (Seedistry.renderSharedFooter) Seedistry.renderSharedFooter();
    if (Seedistry.cart) Seedistry.cart.updateHeaderCount();
    if (Seedistry.wishlist) Seedistry.wishlist.updateHeaderCount();

    /* 2. Mobile Navigation Toggle & Drawer Controller */
    const navToggle = document.getElementById('mobile-nav-toggle');
    const navBar = document.getElementById('primary-navigation-bar');
    const navBackdrop = document.getElementById('mobile-nav-backdrop');
    const navClose = document.getElementById('mobile-nav-close');

    function openMobileNav() {
      if (navBar) navBar.classList.add('is-open');
      if (navBackdrop) navBackdrop.classList.add('is-open');
      if (navToggle) {
        navToggle.setAttribute('aria-expanded', 'true');
        navToggle.classList.add('is-active');
      }
      document.body.classList.add('nav-open');
    }

    function closeMobileNav() {
      if (navBar) navBar.classList.remove('is-open');
      if (navBackdrop) navBackdrop.classList.remove('is-open');
      if (navToggle) {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.classList.remove('is-active');
      }
      document.body.classList.remove('nav-open');
    }

    if (navToggle && navBar) {
      navToggle.addEventListener('click', function () {
        if (navBar.classList.contains('is-open')) {
          closeMobileNav();
        } else {
          openMobileNav();
        }
      });
    }

    if (navClose) {
      navClose.addEventListener('click', closeMobileNav);
    }

    if (navBackdrop) {
      navBackdrop.addEventListener('click', closeMobileNav);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navBar && navBar.classList.contains('is-open')) {
        closeMobileNav();
      }
    });

    // Auto-close menu when a navigation item is clicked
    if (navBar) {
      navBar.querySelectorAll('.main-nav-link, .nav-dropdown-menu a').forEach(function (link) {
        link.addEventListener('click', function () {
          closeMobileNav();
        });
      });
    }

    /* 3. Homepage Featured Grid & Dedicated Category Grids */
    const homeFeaturedMount = document.getElementById('home-featured-grid');
    if (homeFeaturedMount && Seedistry.productUI) {
      const featured = (Seedistry.PRODUCTS || []).filter(function (p) { return p.featured; }).slice(0, 8);
      Seedistry.productUI.renderGrid(homeFeaturedMount, featured);
    }

    const vegCatMount = document.getElementById('category-vegetable-grid');
    if (vegCatMount && Seedistry.productUI) {
      const vegList = (Seedistry.PRODUCTS || []).filter(function (p) { return p.category === 'Vegetable Seeds'; });
      Seedistry.productUI.renderGrid(vegCatMount, vegList);
    }

    /* 4. Seasonal Picks Page Grids */
    ['Rabi', 'Spring', 'Kharif'].forEach(function (seasonKey) {
      const el = document.getElementById('seasonal-grid-' + seasonKey.toLowerCase());
      if (el && Seedistry.productUI) {
        const list = (Seedistry.PRODUCTS || []).filter(function (p) {
          return Array.isArray(p.seasons) && p.seasons.indexOf(seasonKey) !== -1;
        });
        Seedistry.productUI.renderGrid(el, list);
      }
    });

    /* 5. Growing Guides Hub & Individual Guide Renderer */
    const guidesHubMount = document.getElementById('guides-hub-mount');
    if (guidesHubMount) {
      const searchEl = document.getElementById('guides-search-input');
      const catEl = document.getElementById('guides-category-select');

      function drawGuides() {
        const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
        const cat = catEl ? catEl.value : 'All';
        const filtered = (Seedistry.GUIDES || []).filter(function (g) {
          if (cat !== 'All' && g.category !== cat) return false;
          if (q && (g.title + ' ' + g.subtitle + ' ' + g.overview).toLowerCase().indexOf(q) === -1) return false;
          return true;
        });

        if (filtered.length === 0) {
          guidesHubMount.innerHTML = `
            <div class="notice-banner warn" style="grid-column: 1 / -1; text-align: center; padding: var(--space-8);">
              <h3>No Growing Guides Match Your Search</h3>
              <p>Try clearing the search box or switching the category filter back to "All Categories".</p>
            </div>
          `;
          return;
        }

        guidesHubMount.innerHTML = filtered.map(function (g) {
          const isSaved = Seedistry.wishlist && Seedistry.wishlist.hasGuide(g.slug);
          return `
            <article class="category-tile">
              <div>
                <img src="${Seedistry.escapeHtml(g.bannerImage)}" alt="${Seedistry.escapeHtml(g.title)}" width="400" height="225" style="border-radius: var(--radius-md); margin-bottom: var(--space-3); width: 100%; height: auto; aspect-ratio: 16/9; object-fit: cover; border: 1px solid var(--color-border); box-shadow: var(--shadow-sm);" loading="lazy">
                <span class="badge badge-sage">${Seedistry.escapeHtml(g.category)}</span>
                <span class="badge badge-harvest" style="margin-left: 4px;">${Seedistry.escapeHtml(g.readTime)}</span>
                <h3 style="font-size: var(--text-lg); margin-top: 8px;">
                  <a href="guide.html?slug=${encodeURIComponent(g.slug)}">${Seedistry.escapeHtml(g.title)}</a>
                </h3>
                <p style="font-size: var(--text-sm); color: var(--color-text-muted);">${Seedistry.escapeHtml(g.subtitle)}</p>
              </div>
              <div style="display: flex; gap: var(--space-2); margin-top: var(--space-3);">
                <a href="guide.html?slug=${encodeURIComponent(g.slug)}" class="btn btn-sm btn-primary" style="flex: 1;">Read Guide</a>
                <button type="button" class="btn btn-sm btn-secondary" data-bookmark-guide="${Seedistry.escapeHtml(g.slug)}">
                  ${isSaved ? '★ Saved' : '☆ Bookmark'}
                </button>
              </div>
            </article>
          `;
        }).join('');

        guidesHubMount.querySelectorAll('[data-bookmark-guide]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            Seedistry.wishlist.toggleGuide(btn.getAttribute('data-bookmark-guide'));
            drawGuides();
          });
        });
      }

      function debounce(fn, delay) {
        let timer = null;
        return function () {
          const ctx = this;
          const args = arguments;
          clearTimeout(timer);
          timer = setTimeout(function () { fn.apply(ctx, args); }, delay);
        };
      }

      if (searchEl) searchEl.addEventListener('input', debounce(drawGuides, 180));
      if (catEl) catEl.addEventListener('change', drawGuides);
      drawGuides();
    }

    const singleGuideMount = document.getElementById('single-guide-mount');
    if (singleGuideMount) {
      const params = new URLSearchParams(window.location.search);
      const requestedSlug = params.get('slug');
      const slug = requestedSlug || 'solanaceous-vegetables-guide';
      const guides = Seedistry.GUIDES || [];
      const guide = guides.find(function (g) { return g.slug === slug; });

      if (!guide) {
        document.title = 'Growing Guide Not Found — Seedistry';
        const bc = document.getElementById('guide-breadcrumb-current');
        if (bc) bc.innerHTML = '<strong>Not Found</strong>';
        singleGuideMount.innerHTML = `
          <div class="notice-banner warn" style="text-align: center; padding: var(--space-10);">
            <h2>Growing Guide Not Found</h2>
            <p>We could not find an educational growing guide matching "<strong>${Seedistry.escapeHtml(requestedSlug || '')}</strong>".</p>
            <div style="display: flex; justify-content: center; gap: var(--space-3); margin-top: var(--space-4); flex-wrap: wrap;">
              <a href="growing-guides.html" class="btn btn-primary">Browse All Growing Guides</a>
              <a href="shop.html" class="btn btn-secondary">Explore 50 Seed Varieties</a>
            </div>
          </div>
        `;
        const guideRelatedGrid = document.getElementById('guide-linked-products');
        if (guideRelatedGrid && guideRelatedGrid.parentElement) {
          guideRelatedGrid.parentElement.style.display = 'none';
        }
        return;
      }

      document.title = guide.title + ' — Seedistry Growing Guides';
      const bc = document.getElementById('guide-breadcrumb-current');
      if (bc) bc.innerHTML = '<strong>' + Seedistry.escapeHtml(guide.title) + '</strong>';
      const linkedProducts = (Seedistry.PRODUCTS || []).filter(function (p) { return p.growingGuideSlug === guide.slug; });

        function renderGuide() {
          const isSaved = Seedistry.wishlist && Seedistry.wishlist.hasGuide(guide.slug);
          singleGuideMount.innerHTML = `
            <div class="notice-banner" style="background: var(--color-bg-stone); border-left: 4px solid var(--color-forest);">
              <strong>Official Islamabad QR Growing Guide:</strong>
              Follow verified agronomic recommendations below for potting mix, sowing depth, irrigation frequency, and pest monitoring.
            </div>
            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-3); margin-bottom: var(--space-4);">
              <div>
                <span class="badge badge-sage">${Seedistry.escapeHtml(guide.category)}</span>
                <span class="badge badge-harvest">${Seedistry.escapeHtml(guide.seasons.join(' • '))}</span>
              </div>
              <button type="button" class="btn btn-sm btn-secondary" id="single-guide-bookmark-btn">
                ${isSaved ? '★ Bookmarked in Browser' : '☆ Bookmark This Guide'}
              </button>
            </div>
            <h1>${Seedistry.escapeHtml(guide.title)}</h1>
            <p style="font-size: var(--text-md); color: var(--color-text-muted); margin-bottom: var(--space-6);">${Seedistry.escapeHtml(guide.subtitle)}</p>
            <img src="${Seedistry.escapeHtml(guide.bannerImage)}" alt="${Seedistry.escapeHtml(guide.title)}" width="1200" height="675" style="border-radius: var(--radius-lg); margin-bottom: var(--space-6); width: 100%; height: auto; border: 1px solid var(--color-border); box-shadow: var(--shadow-md);">

            <div class="spec-table" style="padding: var(--space-6); margin-bottom: var(--space-6);">
              <h3>1. Overview</h3><p>${Seedistry.escapeHtml(guide.overview)}</p>
              <h3 style="margin-top: var(--space-4);">2. Before Sowing</h3><p>${Seedistry.escapeHtml(guide.beforeSowing)}</p>
              <h3 style="margin-top: var(--space-4);">3. Growing Location &amp; Sunlight</h3><p>${Seedistry.escapeHtml(guide.growingLocation)}</p>
              <h3 style="margin-top: var(--space-4);">4. Sowing Instructions</h3><p>${Seedistry.escapeHtml(guide.sowingInstructions)}</p>
              ${Seedistry.renderCareVideoCard ? Seedistry.renderCareVideoCard(guide.slug === 'culinary-herbs-ornamentals-guide' ? 'crackCoriander' : 'sowingDepth', false) : ''}
              <h3 style="margin-top: var(--space-4);">5. Watering</h3><p>${Seedistry.escapeHtml(guide.watering)}</p>
              ${Seedistry.renderCareVideoCard ? (Seedistry.renderCareVideoCard('mistVsPour', false) + Seedistry.renderCareVideoCard('moisture', false)) : ''}
              <h3 style="margin-top: var(--space-4);">6. Transplanting</h3><p>${Seedistry.escapeHtml(guide.transplanting)}</p>
              ${(Seedistry.renderCareVideoCard && /solanaceous|fruiting|flowers|herbs/i.test(guide.slug)) ? Seedistry.renderCareVideoCard('rootPlug', false) : ''}
              <h3 style="margin-top: var(--space-4);">7. General Care</h3><p>${Seedistry.escapeHtml(guide.generalCare)}</p>
              <h3 style="margin-top: var(--space-4);">8. Common Problems</h3><p>${Seedistry.escapeHtml(guide.commonProblems)}</p>
              <h3 style="margin-top: var(--space-4);">9. Harvest &amp; Flowering Notes</h3><p>${Seedistry.escapeHtml(guide.harvestOrFlowering)}</p>
              <h3 style="margin-top: var(--space-4);">10. Seed Storage &amp; Safety</h3>
              <p>${Seedistry.escapeHtml(guide.storage)}</p>
              <p style="color: var(--color-terracotta-dark); font-weight: 700;">${Seedistry.escapeHtml(guide.safetyNote)}</p>
              <h3 style="margin-top: var(--space-4);">11. Referenced Agricultural Sources</h3>
              <ul>
                ${guide.sources.map(function (s) {
                  return '<li><a href="' + Seedistry.escapeHtml(s.url) + '" target="_blank" rel="noopener">' + Seedistry.escapeHtml(s.title) + '</a></li>';
                }).join('')}
              </ul>
            </div>
          `;

          const bmBtn = document.getElementById('single-guide-bookmark-btn');
          if (bmBtn) {
            bmBtn.addEventListener('click', function () {
              Seedistry.wishlist.toggleGuide(guide.slug);
              renderGuide();
            });
          }
        }
        renderGuide();

        const guideRelatedGrid = document.getElementById('guide-linked-products');
        if (guideRelatedGrid && Seedistry.productUI) {
          Seedistry.productUI.renderGrid(guideRelatedGrid, linkedProducts);
        }
    }

    /* 6. Cart & Wishlist Page Mounts */
    if (Seedistry.cart && document.getElementById('cart-page-mount')) {
      Seedistry.cart.renderCartPage();
    }
    if (Seedistry.wishlist && document.getElementById('wishlist-page-mount')) {
      Seedistry.wishlist.renderWishlistPage();
    }

    /* 7. Generic Accordion Binding for FAQ & Policy Pages */
    document.querySelectorAll('[data-static-accordion] .accordion-trigger').forEach(function (trig) {
      trig.addEventListener('click', function () {
        const exp = trig.getAttribute('aria-expanded') === 'true';
        trig.setAttribute('aria-expanded', exp ? 'false' : 'true');
        const panel = trig.nextElementSibling;
        if (panel) {
          if (exp) panel.setAttribute('hidden', '');
          else panel.removeAttribute('hidden');
        }
      });
    });
  });
})();
