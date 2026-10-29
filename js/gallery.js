/* ==========================================================================
   Seedistry Product Detail Page (PDP) Renderer & Accessible Gallery (js/gallery.js)
   WordPress/WooCommerce conversion: becomes single-product.php template
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};

  document.addEventListener('DOMContentLoaded', function () {
    const pdpMount = document.getElementById('pdp-detail-mount');
    if (!pdpMount) return;

    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get('slug');
    const slug = requestedSlug || 'tomato-kitchen-garden-seeds';
    const all = Seedistry.PRODUCTS || [];
    const product = all.find(function (p) { return p.slug === slug; });

    if (!product) {
      document.title = 'Seed Variety Not Found — Seedistry Islamabad';
      const bcList = document.querySelector('.breadcrumb-bar .breadcrumb-list');
      if (bcList) {
        bcList.innerHTML = `
          <li><a href="index.html">Home</a></li>
          <li><a href="shop.html">Shop Seeds</a></li>
          <li aria-current="page" id="pdp-breadcrumb-current"><strong>Not Found</strong></li>
        `;
      }

      pdpMount.innerHTML = `
        <div class="notice-banner warn" style="text-align: center; padding: var(--space-10);">
          <h2>Seed Variety Not Found</h2>
          <p>We could not find a seed variety matching "<strong>${Seedistry.escapeHtml(requestedSlug || '')}</strong>" in our catalogue.</p>
          <div style="display: flex; justify-content: center; gap: var(--space-3); margin-top: var(--space-4); flex-wrap: wrap;">
            <a href="shop.html" class="btn btn-primary">Browse All 25 Seed Varieties</a>
            <a href="seed-finder.html" class="btn btn-secondary">Try the Seed Finder</a>
          </div>
        </div>
      `;
      const relatedGrid = document.getElementById('pdp-related-grid');
      if (relatedGrid && relatedGrid.closest('section')) {
        relatedGrid.closest('section').style.display = 'none';
      }
      return;
    }

    document.title = product.name + ' (' + product.botanicalName + ') — Seedistry Islamabad';
    const bcList = document.querySelector('.breadcrumb-bar .breadcrumb-list');
    if (bcList) {
      bcList.innerHTML = `
        <li><a href="index.html">Home</a></li>
        <li><a href="shop.html">Shop Seeds</a></li>
        <li><a href="shop.html?category=${encodeURIComponent(product.category)}">${Seedistry.escapeHtml(product.category)}</a></li>
        <li aria-current="page" id="pdp-breadcrumb-current"><strong>${Seedistry.escapeHtml(product.name)}</strong></li>
      `;
    }

    let activeImgIdx = 0;
    let currentQty = 1;
    const hasMultiVariants = product.packOptions.length > 1;
    let selectedVariantId = hasMultiVariants ? null : product.packOptions[0].id;

    function getSelectedVariant() {
      return product.packOptions.find(function (o) { return o.id === selectedVariantId; }) || null;
    }

    function renderPDP() {
      const curImg = product.images[activeImgIdx] || product.images[0];
      const selVar = getSelectedVariant();
      const isWishlisted = Seedistry.wishlist && Seedistry.wishlist.hasProduct(product.id);
      const displayPrice = selVar
        ? Seedistry.formatPKR(selVar.price)
        : ('From ' + Seedistry.formatPKR(product.price) + ' (Select packet size below)');

      const thumbsHtml = product.images.map(function (im, idx) {
        return `
          <button type="button" class="gallery-thumb-btn ${idx === activeImgIdx ? 'is-active' : ''}"
            data-img-idx="${idx}" aria-label="View image ${idx + 1}: ${Seedistry.escapeHtml(im.type)}">
            <img src="${Seedistry.escapeHtml(im.url)}" alt="${Seedistry.escapeHtml(im.alt)}" width="160" height="160">
            <div style="font-size: 0.7rem; padding: 4px; font-weight: 700; color: var(--color-forest);">
              ${Seedistry.escapeHtml(im.type)}
            </div>
          </button>
        `;
      }).join('');

      const variantsHtml = product.packOptions.map(function (opt) {
        const isSel = opt.id === selectedVariantId;
        return `
          <button type="button" class="variant-option-btn ${isSel ? 'is-selected' : ''}" data-select-vid="${Seedistry.escapeHtml(opt.id)}"
            aria-pressed="${isSel ? 'true' : 'false'}">
            <div style="font-weight: 700; color: var(--color-forest);">${Seedistry.escapeHtml(opt.label)}</div>
            <div style="font-size: var(--text-md); font-weight: 700; color: var(--color-terracotta-dark);">${Seedistry.formatPKR(opt.price)}</div>
            <div style="font-size: var(--text-xs); color: var(--color-text-muted);">
              Quantity: ${opt.quantity} ${Seedistry.escapeHtml(opt.unit)} • In Stock: ${opt.stock}
            </div>
          </button>
        `;
      }).join('');

      pdpMount.innerHTML = `
        <div class="pdp-grid">
          <!-- Gallery Column -->
          <div>
            <div class="gallery-main-frame" tabindex="0" id="pdp-gallery-frame" aria-label="Product image gallery. Use Left and Right arrow keys to switch images.">
              <img src="${Seedistry.escapeHtml(curImg.url)}" alt="${Seedistry.escapeHtml(curImg.alt)}" id="pdp-main-img" width="640" height="640">
              <div class="gallery-caption-bar">
                <span><strong>${Seedistry.escapeHtml(curImg.type)}:</strong> ${Seedistry.escapeHtml(curImg.caption)}</span>
                <button type="button" class="btn btn-sm btn-secondary" id="pdp-enlarge-btn">Enlarge</button>
              </div>
            </div>
            <div class="gallery-thumbs" role="group" aria-label="Product image thumbnails">
              ${thumbsHtml}
            </div>
          </div>

          <!-- Buy & Identity Column -->
          <div>
            <div style="display: flex; flex-wrap: wrap; gap: var(--space-2); margin-bottom: var(--space-2);">
              <a href="shop.html?category=${encodeURIComponent(product.category)}" class="badge badge-sage">${Seedistry.escapeHtml(product.category)}</a>
              <span class="badge badge-forest" style="color: #fff;">${Seedistry.escapeHtml(product.verificationStatus)}</span>
            </div>

            <h1 style="font-size: var(--text-2xl); margin-bottom: 4px;">${Seedistry.escapeHtml(product.name)}</h1>
            <p style="font-size: var(--text-md); color: var(--color-text-muted); margin-bottom: var(--space-3);">
              <em>${Seedistry.escapeHtml(product.botanicalName)}</em> • Local Name: <strong class="urdu-text">${Seedistry.escapeHtml(product.urduName)}</strong> (SKU: <code>${Seedistry.escapeHtml(product.sku)}</code>)
            </p>

            <div style="font-family: var(--font-heading); font-size: var(--text-xl); font-weight: 700; color: var(--color-forest); margin-bottom: var(--space-3);" id="pdp-price-display">
              ${displayPrice}
            </div>

            <p style="font-size: var(--text-sm); background: var(--color-bg-stone); padding: var(--space-3); border-radius: var(--radius-md);">
              ${Seedistry.escapeHtml(product.shortDescription)}
            </p>

            <div style="margin: var(--space-4) 0;">
              <label class="form-label">1. Choose Packet Option ${hasMultiVariants ? '(Required)' : ''}:</label>
              <div class="variant-selector-grid">
                ${variantsHtml}
              </div>
              <div class="form-error" id="pdp-variant-error" role="alert">
                Please select a packet size option above before adding to cart.
              </div>
            </div>

            <div style="display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; margin-bottom: var(--space-5);">
              <div class="qty-control">
                <button type="button" class="qty-btn" id="pdp-qty-dec" aria-label="Decrease quantity">−</button>
                <input type="number" id="pdp-qty-input" class="qty-input" value="${currentQty}" min="1" max="50" aria-label="Quantity">
                <button type="button" class="qty-btn" id="pdp-qty-inc" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="btn btn-primary" id="pdp-add-to-cart-btn" style="flex: 1;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-right: 4px;"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                <span>Add Packet to Cart</span>
              </button>
              <button type="button" class="btn btn-secondary ${isWishlisted ? 'btn-wishlist-active' : ''}" id="pdp-wishlist-btn" aria-pressed="${isWishlisted ? 'true' : 'false'}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-right: 4px;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                <span>${isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
              </button>
            </div>

            <!-- Priority Spec Table -->
            <table class="spec-table" aria-label="Seed specifications summary" style="margin-bottom: var(--space-5);">
              <tbody>
                <tr>
                  <th>Seed Type / Cultivar Status</th>
                  <td>${Seedistry.escapeHtml(product.seedType)}</td>
                </tr>
                <tr>
                  <th>Seed Treatment Status</th>
                  <td><strong style="color: var(--color-terracotta-dark);">${Seedistry.escapeHtml(product.seedTreatment)}</strong></td>
                </tr>
                <tr>
                  <th>Suitable Growing Spaces</th>
                  <td>${Seedistry.escapeHtml(product.growingSpaces.join(', '))}</td>
                </tr>
                <tr>
                  <th>Sun Exposure</th>
                  <td>${Seedistry.escapeHtml(product.sunRequirements)}</td>
                </tr>
                <tr>
                  <th>Islamabad Sowing Months</th>
                  <td>${product.sowingMonths ? Seedistry.escapeHtml(product.sowingMonths.join(', ')) + ' (' + Seedistry.escapeHtml(product.seasons.join(', ')) + ')' : 'To be confirmed locally'}</td>
                </tr>
                <tr>
                  <th>Sowing Method &amp; Depth</th>
                  <td>${Seedistry.escapeHtml(product.sowingMethod)} • Depth: ${product.sowingDepth ? Seedistry.escapeHtml(product.sowingDepth) : '<em>To be confirmed</em>'}</td>
                </tr>
                <tr>
                  <th>Plant Spacing</th>
                  <td>${Seedistry.escapeHtml(product.spacing || 'To be confirmed')}</td>
                </tr>
                <tr>
                  <th>Germination &amp; Maturity</th>
                  <td>Emergence: ${Seedistry.escapeHtml(product.germinationRange)} • Maturity: ${Seedistry.escapeHtml(product.maturityRange)}</td>
                </tr>
                <tr>
                  <th>QR Packet Growing Guide</th>
                  <td><a href="guide.html?slug=${encodeURIComponent(product.growingGuideSlug)}" style="font-weight: 700;">Scan / Open Linked Growing Guide →</a></td>
                </tr>
              </tbody>
            </table>

            <!-- Vertically Collapsible Sections (Baymard Guideline #751) -->
            <div class="accordion-group">
              <div class="accordion-item">
                <button type="button" class="accordion-trigger" aria-expanded="true">
                  <span>Detailed Description &amp; Growing Context</span>
                  <span aria-hidden="true">▾</span>
                </button>
                <div class="accordion-panel">
                  <p>${Seedistry.escapeHtml(product.description)}</p>
                  <ul style="margin-top: var(--space-2);">
                    ${product.keyFeatures.map(function (f) { return '<li>' + Seedistry.escapeHtml(f) + '</li>'; }).join('')}
                  </ul>
                </div>
              </div>

              <div class="accordion-item">
                <button type="button" class="accordion-trigger" aria-expanded="false">
                  <span>Watering, Soil &amp; Seed Storage Instructions</span>
                  <span aria-hidden="true">▾</span>
                </button>
                <div class="accordion-panel" hidden>
                  <p><strong>Watering:</strong> ${Seedistry.escapeHtml(product.wateringNotes)}</p>
                  <p><strong>Soil Preparation:</strong> ${Seedistry.escapeHtml(product.soilNotes)}</p>
                  <p><strong>Package Contents:</strong> ${Seedistry.escapeHtml(product.packageContents)}</p>
                  <p><strong>Storage:</strong> ${Seedistry.escapeHtml(product.storageInstructions)}</p>
                </div>
              </div>

              <div class="accordion-item">
                <button type="button" class="accordion-trigger" aria-expanded="false">
                  <span>Safety Warnings &amp; Agronomic Limitations</span>
                  <span aria-hidden="true">▾</span>
                </button>
                <div class="accordion-panel" hidden>
                  <ul>
                    ${product.warnings.map(function (w) { return '<li>' + Seedistry.escapeHtml(w) + '</li>'; }).join('')}
                  </ul>
                </div>
              </div>

              <div class="accordion-item">
                <button type="button" class="accordion-trigger" aria-expanded="false">
                  <span>Delivery, Returns &amp; Draft Germination Promise</span>
                  <span aria-hidden="true">▾</span>
                </button>
                <div class="accordion-panel" hidden>
                  <p><strong>Islamabad Delivery:</strong> Local courier rates and dispatch timelines are currently in draft status (to be confirmed prior to commercial launch).</p>
                  <p><a href="germination-promise.html">View Draft Germination Promise Policy</a> • <a href="shipping-returns.html">View Draft Shipping &amp; Returns Policy</a></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      function switchImage(newIdx) {
        activeImgIdx = (newIdx + product.images.length) % product.images.length;
        const targetImg = product.images[activeImgIdx] || product.images[0];
        const mainImg = document.getElementById('pdp-main-img');
        const captionBar = pdpMount.querySelector('.gallery-caption-bar span');
        if (mainImg) {
          mainImg.src = targetImg.url;
          mainImg.alt = targetImg.alt;
        }
        if (captionBar) {
          captionBar.innerHTML = '<strong>' + Seedistry.escapeHtml(targetImg.type) + ':</strong> ' + Seedistry.escapeHtml(targetImg.caption);
        }
        pdpMount.querySelectorAll('.gallery-thumb-btn').forEach(function (tb, idx) {
          tb.classList.toggle('is-active', idx === activeImgIdx);
        });
      }

      /* Bind thumbnail clicks & keyboard navigation with targeted DOM updates */
      pdpMount.querySelectorAll('[data-img-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = parseInt(btn.getAttribute('data-img-idx'), 10) || 0;
          switchImage(idx);
        });
      });

      const frame = document.getElementById('pdp-gallery-frame');
      if (frame) {
        frame.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            switchImage(activeImgIdx + 1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            switchImage(activeImgIdx - 1);
          }
        });
      }

      const enlargeBtn = document.getElementById('pdp-enlarge-btn');
      if (enlargeBtn) {
        enlargeBtn.addEventListener('click', function () {
          const cur = product.images[activeImgIdx] || product.images[0];
          window.open(cur.url, '_blank', 'noopener');
        });
      }

      /* Bind variant selection */
      pdpMount.querySelectorAll('[data-select-vid]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedVariantId = btn.getAttribute('data-select-vid');
          renderPDP();
        });
      });

      /* Quantity controls */
      const qtyInput = document.getElementById('pdp-qty-input');
      if (qtyInput) {
        qtyInput.addEventListener('change', function () {
          currentQty = Math.max(1, Math.min(50, parseInt(qtyInput.value, 10) || 1));
          qtyInput.value = currentQty;
        });
        const decBtn = document.getElementById('pdp-qty-dec');
        if (decBtn) {
          decBtn.addEventListener('click', function () {
            currentQty = Math.max(1, currentQty - 1);
            qtyInput.value = currentQty;
          });
        }
        const incBtn = document.getElementById('pdp-qty-inc');
        if (incBtn) {
          incBtn.addEventListener('click', function () {
            currentQty = Math.min(50, currentQty + 1);
            qtyInput.value = currentQty;
          });
        }
      }

      /* Add to Cart */
      document.getElementById('pdp-add-to-cart-btn').addEventListener('click', function () {
        const errEl = document.getElementById('pdp-variant-error');
        if (!selectedVariantId) {
          if (errEl) errEl.classList.add('is-visible');
          return;
        }
        if (errEl) errEl.classList.remove('is-visible');
        Seedistry.cart.addItem(product.id, selectedVariantId, currentQty);
      });

      /* Wishlist toggle */
      document.getElementById('pdp-wishlist-btn').addEventListener('click', function () {
        Seedistry.wishlist.toggleProduct(product.id);
        renderPDP();
      });

      /* Accordions */
      pdpMount.querySelectorAll('.accordion-trigger').forEach(function (trig) {
        trig.addEventListener('click', function () {
          const expanded = trig.getAttribute('aria-expanded') === 'true';
          trig.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          const panel = trig.nextElementSibling;
          if (panel) {
            if (expanded) panel.setAttribute('hidden', '');
            else panel.removeAttribute('hidden');
          }
        });
      });
    }

    renderPDP();

    /* Related Products (same category or shared season, with agronomic caveat) */
    const relatedMount = document.getElementById('pdp-related-grid');
    if (relatedMount && Seedistry.productUI) {
      const related = all.filter(function (p) {
        return p.id !== product.id && (p.category === product.category || p.seasons.some(function (s) { return product.seasons.indexOf(s) !== -1; }));
      }).slice(0, 4);
      Seedistry.productUI.renderGrid(relatedMount, related);
    }
  });
})();
