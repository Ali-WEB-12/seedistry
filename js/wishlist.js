/* ==========================================================================
   Seedistry Wishlist & Growing-Guide Bookmark Manager (js/wishlist.js)
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};
  const WISHLIST_KEY = 'seedistry_wishlist_v1';
  const GUIDES_KEY = 'seedistry_guides_v1';

  const wishlistApi = {
    getProductIds: function () {
      const list = Seedistry.storage.get(WISHLIST_KEY, []);
      return Array.isArray(list) ? list : [];
    },

    hasProduct: function (productId) {
      return this.getProductIds().indexOf(productId) !== -1;
    },

    toggleProduct: function (productId) {
      const current = this.getProductIds();
      const idx = current.indexOf(productId);
      let added = false;
      if (idx === -1) {
        current.push(productId);
        added = true;
      } else {
        current.splice(idx, 1);
      }
      Seedistry.storage.set(WISHLIST_KEY, current);
      this.updateHeaderCount();
      Seedistry.showToast(added ? 'Saved seed to your wishlist.' : 'Removed seed from your wishlist.');
      return added;
    },

    getGuideSlugs: function () {
      const list = Seedistry.storage.get(GUIDES_KEY, []);
      return Array.isArray(list) ? list : [];
    },

    hasGuide: function (slug) {
      return this.getGuideSlugs().indexOf(slug) !== -1;
    },

    toggleGuide: function (slug) {
      const current = this.getGuideSlugs();
      const idx = current.indexOf(slug);
      let added = false;
      if (idx === -1) {
        current.push(slug);
        added = true;
      } else {
        current.splice(idx, 1);
      }
      Seedistry.storage.set(GUIDES_KEY, current);
      this.updateHeaderCount();
      Seedistry.showToast(added ? 'Bookmarked growing guide for quick reference.' : 'Removed growing guide bookmark.');
      return added;
    },

    updateHeaderCount: function () {
      const badge = document.getElementById('header-wishlist-count');
      if (!badge) return;
      const total = this.getProductIds().length + this.getGuideSlugs().length;
      badge.textContent = String(total);
    },

    renderWishlistPage: function () {
      const mount = document.getElementById('wishlist-page-mount');
      if (!mount) return;

      const prodIds = this.getProductIds();
      const guideSlugs = this.getGuideSlugs();
      const savedProds = (Seedistry.PRODUCTS || []).filter(function (p) { return prodIds.indexOf(p.id) !== -1; });
      const savedGuides = (Seedistry.GUIDES || []).filter(function (g) { return guideSlugs.indexOf(g.slug) !== -1; });

      let html = '';
      if (savedProds.length === 0 && savedGuides.length === 0) {
        mount.innerHTML = `
          <div class="notice-banner" style="text-align: center; padding: var(--space-10);">
            <h2>No Saved Seeds or Guides Yet</h2>
            <p>Use the heart icon on any seed packet card or bookmark a growing guide to save items in your browser.</p>
            <div style="display: flex; justify-content: center; gap: var(--space-3); margin-top: var(--space-4);">
              <a href="shop.html" class="btn btn-primary">Explore 50 Seed Varieties</a>
              <a href="growing-guides.html" class="btn btn-secondary">Browse Growing Guides</a>
            </div>
          </div>
        `;
        return;
      }

      if (savedProds.length > 0) {
        html += `<h2 style="margin-bottom: var(--space-4);">Saved Seed Varieties (${savedProds.length})</h2>`;
        html += `<div class="product-grid" id="wishlist-products-grid"></div>`;
      }

      if (savedGuides.length > 0) {
        html += `<h2 style="margin: var(--space-8) 0 var(--space-4);">Bookmarked Growing Guides (${savedGuides.length})</h2>`;
        html += `<div class="category-grid">` + savedGuides.map(function (g) {
          return `
            <article class="category-tile">
              <div>
                <span class="badge badge-sage">${Seedistry.escapeHtml(g.category)}</span>
                <h3 style="font-size: var(--text-lg); margin-top: var(--space-2);">
                  <a href="guide.html?slug=${encodeURIComponent(g.slug)}">${Seedistry.escapeHtml(g.title)}</a>
                </h3>
                <p style="font-size: var(--text-sm); color: var(--color-text-muted);">${Seedistry.escapeHtml(g.subtitle)}</p>
              </div>
              <div style="display: flex; gap: var(--space-2);">
                <a href="guide.html?slug=${encodeURIComponent(g.slug)}" class="btn btn-sm btn-primary">Read Guide</a>
                <button type="button" class="btn btn-sm btn-secondary" data-remove-guide="${Seedistry.escapeHtml(g.slug)}">Remove</button>
              </div>
            </article>
          `;
        }).join('') + `</div>`;
      }

      mount.innerHTML = html;

      const grid = document.getElementById('wishlist-products-grid');
      if (grid && Seedistry.productUI) {
        Seedistry.productUI.renderGrid(grid, savedProds);
        grid.querySelectorAll('[data-wishlist-toggle]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            wishlistApi.renderWishlistPage();
          });
        });
      }

      mount.querySelectorAll('[data-remove-guide]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          wishlistApi.toggleGuide(btn.getAttribute('data-remove-guide'));
          wishlistApi.renderWishlistPage();
        });
      });
    }
  };

  Seedistry.wishlist = wishlistApi;
})();
