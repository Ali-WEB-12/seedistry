/* ==========================================================================
   Seedistry Reusable Product Card Renderer & Multi-Variant Picker Modal
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};

  let activeModalProduct = null;
  let selectedModalVariantId = null;

  function openVariantModal(product) {
    const backdrop = document.getElementById('variant-modal-backdrop');
    if (!backdrop) return;
    activeModalProduct = product;
    selectedModalVariantId = product.packOptions[0].id;

    document.getElementById('variant-modal-title').textContent = 'Select Packet Size — ' + product.name;
    document.getElementById('variant-modal-subtitle').textContent =
      product.name + ' (' + product.romanUrdu + ') • Please select a packet size before adding to cart.';

    const optsMount = document.getElementById('variant-modal-options');
    function drawOptions() {
      optsMount.innerHTML = product.packOptions.map(function (opt) {
        const isSel = opt.id === selectedModalVariantId;
        return `
          <button type="button" class="variant-option-btn ${isSel ? 'is-selected' : ''}" data-vid="${Seedistry.escapeHtml(opt.id)}">
            <div style="font-weight: 700; color: var(--color-forest);">${Seedistry.escapeHtml(opt.label)}</div>
            <div style="font-size: var(--text-md); font-weight: 700; margin: 4px 0;">${Seedistry.formatPKR(opt.price)}</div>
            <div style="font-size: var(--text-xs); color: var(--color-text-muted);">
              Unit: ${opt.quantity} ${Seedistry.escapeHtml(opt.unit)} • In Stock: ${opt.stock}
            </div>
          </button>
        `;
      }).join('');

      optsMount.querySelectorAll('.variant-option-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedModalVariantId = btn.getAttribute('data-vid');
          drawOptions();
        });
      });
    }

    drawOptions();
    backdrop.removeAttribute('hidden');
    backdrop.classList.add('is-open');
    const firstBtn = optsMount.querySelector('button');
    if (firstBtn) firstBtn.focus();
  }

  function closeVariantModal() {
    const backdrop = document.getElementById('variant-modal-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('hidden', '');
    activeModalProduct = null;
  }

  /* Document-level delegation ensures modal buttons work regardless of script load order */
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest('#variant-modal-cancel')) {
      closeVariantModal();
    } else if (e.target && e.target.closest('#variant-modal-confirm')) {
      if (activeModalProduct && selectedModalVariantId) {
        Seedistry.cart.addItem(activeModalProduct.id, selectedModalVariantId, 1);
        closeVariantModal();
      }
    } else {
      const backdrop = document.getElementById('variant-modal-backdrop');
      if (backdrop && e.target === backdrop) {
        closeVariantModal();
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeVariantModal();
  });

  const DEDICATED_PRODUCT_PAGES = {
    'tomato-kitchen-garden-seeds': 'tomato-kitchen-garden-seeds.html',
    'spinach-palak-seeds': 'spinach-palak-seeds.html'
  };

  function getProductUrl(slug) {
    return DEDICATED_PRODUCT_PAGES[slug] || ('product.html?slug=' + encodeURIComponent(slug));
  }

  Seedistry.productUI = {
    getProductUrl: getProductUrl,
    openVariantModal: openVariantModal,
    closeVariantModal: closeVariantModal,

    createCardHTML: function (p) {
      const productUrl = getProductUrl(p.slug);
      const opts = p.packOptions || [];
      const hasMultiple = opts.length > 1;
      const minPrice = Math.min.apply(null, opts.map(function (o) { return o.price; }));
      const regularBase = Number(p.regularPrice || (opts[0] && opts[0].regularPrice) || 0);
      const isSale = Boolean(p.onSale && regularBase > minPrice);
      const savePct = isSale ? Math.round(((regularBase - minPrice) / regularBase) * 100) : 0;
      const priceLabel = hasMultiple ? ('From ' + Seedistry.formatPKR(minPrice)) : Seedistry.formatPKR(minPrice);
      const packSummary = opts.map(function (o) { return o.quantity + ' ' + o.unit; }).join(' / ');
      const isSaved = Seedistry.wishlist && Seedistry.wishlist.hasProduct(p.id);
      const seasonsBadge = (p.seasons || []).join(' • ');
      const ratingStats = (Seedistry.reviews && Seedistry.reviews.getProductStats)
        ? Seedistry.reviews.getProductStats(p.id)
        : null;

      const catMeta = {
        'Vegetable Seeds': { cls: 'badge-cat-veg', icon: '🍅' },
        'Fruit Seeds': { cls: 'badge-cat-fruit', icon: '🍋' },
        'Herb Seeds': { cls: 'badge-cat-herb', icon: '🌿' },
        'Herbs & Ornamental-Plant Seeds': { cls: 'badge-cat-herb', icon: '🌿' },
        'Flower Seeds': { cls: 'badge-cat-flower', icon: '🌸' },
        'Field-Crop Seeds': { cls: 'badge-cat-crop', icon: '🌾' }
      }[p.category] || { cls: 'badge-sage', icon: '🌱' };

      return `
        <article class="product-card" data-product-id="${Seedistry.escapeHtml(p.id)}">
          <div class="product-card-media">
            <a href="${productUrl}" tabindex="-1" aria-hidden="true">
              <img src="${Seedistry.escapeHtml(p.images[0].url)}" alt="${Seedistry.escapeHtml(p.images[0].alt)}" width="320" height="400" loading="lazy">
            </a>
            <span class="product-card-badge"><span class="badge-live-dot" aria-hidden="true"></span> ${Seedistry.escapeHtml(seasonsBadge)}</span>
            ${isSale ? ('<span class="product-sale-badge">SAVE ' + savePct + '%</span>') : ''}
            <button type="button" class="product-card-wishlist ${isSaved ? 'is-saved' : ''}"
              data-wishlist-toggle="${Seedistry.escapeHtml(p.id)}"
              aria-label="${isSaved ? 'Remove ' + Seedistry.escapeHtml(p.name) + ' from wishlist' : 'Save ' + Seedistry.escapeHtml(p.name) + ' to wishlist'}"
              aria-pressed="${isSaved ? 'true' : 'false'}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            </button>
          </div>
          <div class="product-card-body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <div class="product-card-cat ${catMeta.cls}"><span aria-hidden="true">${catMeta.icon}</span> ${Seedistry.escapeHtml(p.category)}</div>
              ${ratingStats && ratingStats.count > 0 ? ('<span class="card-rating-chip" aria-label="Rated ' + ratingStats.average + ' out of 5">★ ' + Number(ratingStats.average).toFixed(1) + '</span>') : ''}
            </div>
            <h3 class="product-card-title">
              <a href="${productUrl}">${Seedistry.escapeHtml(p.name)}</a>
            </h3>
            <div class="product-card-botanical">
              <span class="urdu-text" style="font-size: 0.95rem; font-weight: 600; color: var(--color-leaf-dark);">${Seedistry.escapeHtml(p.urduName)}</span>
              <span style="color: var(--color-text-muted); font-size: var(--text-xs); margin-left: 6px;">(${Seedistry.escapeHtml(p.romanUrdu)})</span>
            </div>
            <div class="product-card-meta">
              ${(p.growingSpaces && p.growingSpaces[0]) ? ('<span class="badge badge-sage">' + Seedistry.escapeHtml(p.growingSpaces[0]) + '</span>') : ''}
              <span class="badge badge-harvest">${Seedistry.escapeHtml(packSummary)}</span>
            </div>
            <div class="product-card-footer">
              <div class="product-card-price-row">
                <span class="product-card-price">
                  ${isSale ? ('<del class="price-regular">' + Seedistry.formatPKR(regularBase) + '</del> ') : ''}${priceLabel}
                </span>
                <span class="product-card-pack-label">${hasMultiple ? opts.length + ' Pack Sizes' : (opts[0] ? opts[0].label : '')}</span>
              </div>
              <div class="product-card-actions">
                <a href="${productUrl}" class="btn btn-sm btn-secondary">View Details</a>
                <button type="button" class="btn btn-sm ${hasMultiple ? 'btn-terracotta' : 'btn-primary'}"
                  data-card-action="${hasMultiple ? 'choose-variant' : 'direct-add'}"
                  data-pid="${Seedistry.escapeHtml(p.id)}">
                  ${hasMultiple ? 'Choose Size' : 'Add to Cart'}
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    },

    bindCardEvents: function (container) {
      if (!container) return;
      const pMap = {};
      (Seedistry.PRODUCTS || []).forEach(function (p) { pMap[p.id] = p; });

      container.querySelectorAll('[data-wishlist-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pid = btn.getAttribute('data-wishlist-toggle');
          const prod = pMap[pid];
          const prodName = prod ? prod.name : 'seed';
          const nowSaved = Seedistry.wishlist.toggleProduct(pid);
          btn.classList.toggle('is-saved', nowSaved);
          btn.setAttribute('aria-pressed', nowSaved ? 'true' : 'false');
          btn.setAttribute('aria-label', nowSaved ? ('Remove ' + prodName + ' from wishlist') : ('Save ' + prodName + ' to wishlist'));
          const svg = btn.querySelector('svg');
          if (svg) svg.setAttribute('fill', nowSaved ? 'currentColor' : 'none');
        });
      });

      container.querySelectorAll('[data-card-action]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const pid = btn.getAttribute('data-pid');
          const prod = pMap[pid];
          if (!prod) return;
          const action = btn.getAttribute('data-card-action');
          if (action === 'choose-variant') {
            openVariantModal(prod);
          } else {
            Seedistry.cart.addItem(prod.id, prod.packOptions[0].id, 1);
          }
        });
      });
    },

    renderGrid: function (container, productsList) {
      if (!container) return;
      container.innerHTML = productsList.map(this.createCardHTML).join('');
      this.bindCardEvents(container);
    }
  };
})();
