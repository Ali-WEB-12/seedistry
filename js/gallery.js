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
    const staticSlug = document.body.getAttribute('data-product-slug');
    const slug = requestedSlug || staticSlug || 'tomato-kitchen-garden-seeds';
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
            <a href="shop.html" class="btn btn-primary">Browse All 50 Seed Varieties</a>
            <a href="seed-finder.html" class="btn btn-secondary">Try the Seed Finder</a>
          </div>
        </div>
      `;
      const relatedGrid = document.getElementById('pdp-related-grid');
      if (relatedGrid && relatedGrid.closest('section')) {
        relatedGrid.closest('section').style.display = 'none';
      }
      const reviewsMount = document.getElementById('pdp-reviews-mount');
      if (reviewsMount && reviewsMount.closest('section')) {
        reviewsMount.closest('section').style.display = 'none';
      }
      return;
    }

    if (!staticSlug) {
      document.title = product.name + ' — PKR ' + product.price + ' | Seedistry Islamabad';
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc && product.shortDescription) {
        metaDesc.setAttribute('content', product.shortDescription.slice(0, 158));
      }
      /* Inject valid Product JSON-LD schema dynamically on generic product.html?slug=... */
      if (!document.querySelector('script[data-dynamic-product-schema]')) {
        const opts = product.packOptions || [];
        const prices = opts.map(function (o) { return Number(o.price); });
        const schemaObj = {
          '@context': 'https://schema.org/',
          '@type': 'Product',
          name: product.name + ' — ' + product.romanUrdu,
          image: ['https://seedistry.store/' + product.images[0].url],
          description: product.shortDescription,
          sku: product.sku,
          brand: { '@type': 'Brand', name: 'Seedistry' },
          category: product.category,
          offers: opts.length > 1 ? {
            '@type': 'AggregateOffer',
            priceCurrency: 'PKR',
            lowPrice: String(Math.min.apply(null, prices)),
            highPrice: String(Math.max.apply(null, prices)),
            offerCount: String(opts.length),
            availability: 'https://schema.org/InStock'
          } : {
            '@type': 'Offer',
            priceCurrency: 'PKR',
            price: String(product.price),
            availability: 'https://schema.org/InStock',
            url: 'https://seedistry.store/product.html?slug=' + encodeURIComponent(product.slug)
          }
        };
        const ld = document.createElement('script');
        ld.type = 'application/ld+json';
        ld.setAttribute('data-dynamic-product-schema', 'true');
        ld.textContent = JSON.stringify(schemaObj);
        document.head.appendChild(ld);
      }
    }
    const bcList = document.querySelector('.breadcrumb-bar .breadcrumb-list');
    if (bcList) {
      const catHref = product.category === 'Vegetable Seeds'
        ? 'vegetable-seeds.html'
        : ('shop.html?category=' + encodeURIComponent(product.category));
      bcList.innerHTML = `
        <li><a href="index.html">Home</a></li>
        <li><a href="shop.html">Shop Seeds</a></li>
        <li><a href="${catHref}">${Seedistry.escapeHtml(product.category)}</a></li>
        <li aria-current="page" id="pdp-breadcrumb-current"><strong>${Seedistry.escapeHtml(product.name)}</strong></li>
      `;
    }

    let activeImgIdx = 0;
    let currentQty = 1;
    const hasMultiVariants = product.packOptions.length > 1;
    let selectedVariantId = hasMultiVariants ? null : product.packOptions[0].id;

    const pouchPhotoUrl = (product.category === 'Flower Seeds')
      ? 'assets/images/packaging/pack-flower-seeds.jpg'
      : 'assets/images/packaging/pack-vegetable-seeds.jpg';

    const sowGuidePhotoUrl = (product.category === 'Fruit Seeds' || product.category === 'Flower Seeds' || /tomato|chili|brinjal|tray|transplant/i.test((product.name || '') + ' ' + (product.sowingMethod || '')))
      ? 'assets/images/guides/seed-starting-trays.webp'
      : ((product.category === 'Herbs & Ornamental-Plant Seeds' || (product.growingSpaces || []).join(' ').indexOf('Balcony') !== -1)
        ? 'assets/images/guides/balcony-pot-depth.webp'
        : 'assets/images/guides/direct-sowing-beds.webp');

    const galleryItems = [
      {
        kind: 'photo',
        type: 'Plant Photo',
        url: product.images[0].url,
        alt: product.images[0].alt,
        caption: product.images[0].caption || (product.name + ' growing in Islamabad climate')
      },
      {
        kind: 'packet',
        type: 'Seed Packet',
        url: product.images[0].url,
        alt: product.name + ' Seedistry moisture-barrier seed packet mockup',
        caption: 'Moisture-barrier packet • SKU ' + product.sku + ' • QR growing guide included'
      },
      {
        kind: 'photo',
        type: 'Pouch & Seeds',
        url: pouchPhotoUrl,
        alt: 'Seedistry matte emerald moisture-barrier foil pouch beside terracotta bowl of seeds',
        caption: 'Zip-seal foil packaging built for Islamabad monsoon humidity'
      },
      {
        kind: 'photo',
        type: 'Sowing Guide',
        url: sowGuidePhotoUrl,
        alt: product.name + ' recommended sowing depth and tray/pot infographic',
        caption: 'Step-by-step sowing depth & germination setup for Islamabad'
      },
      {
        kind: 'photo',
        type: 'Storage & Care',
        url: 'assets/images/guides/seed-storage-islamabad.webp',
        alt: 'Seedistry monsoon seed storage and preservation guide for Islamabad',
        caption: 'Monsoon-safe storage guide to keep leftover seeds viable'
      }
    ];

    function buildPacketMockupHtml(isEnlarged) {
      const months = product.sowingMonths && product.sowingMonths.length
        ? product.sowingMonths.slice(0, 4).join(', ') + (product.sowingMonths.length > 4 ? '…' : '')
        : ((product.seasons || []).join(', ') || 'Seasonal');
      const shortSun = (product.sunRequirements || 'Full Sun').split('(')[0].trim();
      const selOpt = getSelectedVariant() || product.packOptions[0];
      const packLabel = selOpt ? selOpt.label : 'Standard Pack';
      return `
        <div class="seed-packet-stage ${isEnlarged ? 'is-enlarged' : ''}" role="img" aria-label="${Seedistry.escapeHtml(product.name)} Seedistry packet design">
          <div class="seed-packet-pouch">
            <div class="sp-notch-bar" aria-hidden="true"><span></span><span></span></div>
            <div class="sp-top">
              <div class="sp-brand">
                <img src="assets/images/brand/seedistry-logo-header.webp" alt="Seedistry" width="90" height="49">
              </div>
              <span class="sp-seal">ISB Tested</span>
            </div>
            <div class="sp-window">
              <img src="${Seedistry.escapeHtml(product.images[0].url)}" alt="${Seedistry.escapeHtml(product.name)}" width="320" height="240">
              <span class="sp-cat-chip">${Seedistry.escapeHtml(product.category.replace(' Seeds', ''))}</span>
            </div>
            <div class="sp-title-block">
              <div class="sp-name">${Seedistry.escapeHtml(product.name)}</div>
              <div class="sp-sub"><em>${Seedistry.escapeHtml(product.botanicalName)}</em> • <span class="urdu-text">${Seedistry.escapeHtml(product.urduName)}</span></div>
            </div>
            <div class="sp-specs">
              <div><span>Sow</span><strong>${Seedistry.escapeHtml(months)}</strong></div>
              <div><span>Sprout</span><strong>${Seedistry.escapeHtml(product.germinationRange)}</strong></div>
              <div><span>Sun</span><strong>${Seedistry.escapeHtml(shortSun)}</strong></div>
            </div>
            <div class="sp-footer">
              <div class="sp-qr" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="#0D3B2E">
                  <rect x="2" y="2" width="7" height="7" rx="1"/><rect x="4" y="4" width="3" height="3" fill="#FFFFFF"/>
                  <rect x="15" y="2" width="7" height="7" rx="1"/><rect x="17" y="4" width="3" height="3" fill="#FFFFFF"/>
                  <rect x="2" y="15" width="7" height="7" rx="1"/><rect x="4" y="17" width="3" height="3" fill="#FFFFFF"/>
                  <rect x="11" y="3" width="2" height="2"/><rect x="11" y="7" width="2" height="4"/>
                  <rect x="3" y="11" width="4" height="2"/><rect x="9" y="11" width="4" height="2"/>
                  <rect x="15" y="11" width="2" height="2"/><rect x="19" y="11" width="3" height="2"/>
                  <rect x="11" y="15" width="3" height="3"/><rect x="16" y="15" width="2" height="5"/>
                  <rect x="20" y="15" width="2" height="2"/><rect x="11" y="20" width="3" height="2"/><rect x="19" y="19" width="3" height="3"/>
                </svg>
              </div>
              <div class="sp-qr-text">
                <strong>Plant it. Scan it. Grow it.</strong>
                <span>${Seedistry.escapeHtml(packLabel)} • ${Seedistry.escapeHtml(product.sku)}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function getSelectedVariant() {
      return product.packOptions.find(function (o) { return o.id === selectedVariantId; }) || null;
    }

    function renderPDP() {
      const curImg = galleryItems[activeImgIdx] || galleryItems[0];
      const selVar = getSelectedVariant();
      const maxQty = selVar && selVar.stock ? selVar.stock : 50;
      if (currentQty > maxQty) currentQty = maxQty;
      const isWishlisted = Seedistry.wishlist && Seedistry.wishlist.hasProduct(product.id);
      const displayPrice = selVar
        ? Seedistry.formatPKR(selVar.price)
        : ('From ' + Seedistry.formatPKR(product.price) + ' (Select packet size below)');
      const activeRegPrice = selVar
        ? Number(selVar.regularPrice || 0)
        : Number(product.regularPrice || 0);
      const activeSalePrice = selVar ? Number(selVar.price) : Number(product.price);
      const showSale = Boolean(activeRegPrice > activeSalePrice);
      const savePct = showSale ? Math.round(((activeRegPrice - activeSalePrice) / activeRegPrice) * 100) : 0;
      const totalStock = (product.packOptions || []).reduce(function (s, o) { return s + (Number(o.stock) || 0); }, 0);
      const activeSku = selVar ? selVar.sku : product.sku;
      const tagsList = Array.isArray(product.tags) ? product.tags : [];

      const thumbsHtml = galleryItems.map(function (im, idx) {
        const thumbVisual = im.kind === 'packet'
          ? `<div class="gallery-thumb-packet" aria-hidden="true">
               <span class="gtp-brand">SEEDISTRY</span>
               <img src="${Seedistry.escapeHtml(im.url)}" alt="" width="120" height="90">
               <span class="gtp-qr">QR Pack</span>
             </div>`
          : `<img src="${Seedistry.escapeHtml(im.url)}" alt="${Seedistry.escapeHtml(im.alt)}" width="160" height="120">`;
        return `
          <button type="button" class="gallery-thumb-btn ${idx === activeImgIdx ? 'is-active' : ''}"
            data-img-idx="${idx}" aria-label="View image ${idx + 1}: ${Seedistry.escapeHtml(im.type)}">
            ${thumbVisual}
            <div class="gallery-thumb-label">
              ${Seedistry.escapeHtml(im.type)}
            </div>
          </button>
        `;
      }).join('');

      const mainVisualHtml = curImg.kind === 'packet'
        ? buildPacketMockupHtml(false)
        : `<img src="${Seedistry.escapeHtml(curImg.url)}" alt="${Seedistry.escapeHtml(curImg.alt)}" id="pdp-main-img" width="640" height="480" fetchpriority="high">`;

      const variantsHtml = product.packOptions.map(function (opt) {
        const isSel = opt.id === selectedVariantId;
        const optReg = Number(opt.regularPrice || 0);
        const optOnSale = optReg > Number(opt.price);
        return `
          <button type="button" class="variant-option-btn ${isSel ? 'is-selected' : ''}" data-select-vid="${Seedistry.escapeHtml(opt.id)}"
            aria-pressed="${isSel ? 'true' : 'false'}">
            <div style="font-weight: 700; color: var(--color-forest);">${Seedistry.escapeHtml(opt.label)}</div>
            <div style="font-size: var(--text-md); font-weight: 700; color: var(--color-terracotta-dark);">
              ${optOnSale ? ('<del class="price-regular">' + Seedistry.formatPKR(optReg) + '</del> ') : ''}${Seedistry.formatPKR(opt.price)}
            </div>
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
            <div class="gallery-main-frame" tabindex="0" id="pdp-gallery-frame" aria-label="Product image gallery. Use left and right arrow keys to browse.">
              <div id="pdp-main-visual">${mainVisualHtml}</div>
              <div class="gallery-caption-bar">
                <span>${curImg.type ? ('<strong>' + Seedistry.escapeHtml(curImg.type) + ':</strong> ') : ''}${Seedistry.escapeHtml(curImg.caption || curImg.alt)}</span>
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
              <span class="badge badge-forest">${Seedistry.escapeHtml(product.verificationStatus)}</span>
            </div>

            <h1 style="font-size: var(--text-2xl); margin-bottom: 4px;">${Seedistry.escapeHtml(product.name)}</h1>
            <p style="font-size: var(--text-md); color: var(--color-text-muted); margin-bottom: var(--space-2);">
              <em>${Seedistry.escapeHtml(product.botanicalName)}</em> • <strong class="urdu-text">${Seedistry.escapeHtml(product.urduName)}</strong>
            </p>
            <div class="pdp-meta-strip">
              <div id="pdp-rating-summary" style="font-size: var(--text-sm);"></div>
              <span>•</span>
              <span>SKU: <strong>${Seedistry.escapeHtml(activeSku)}</strong></span>
              <span>•</span>
              <span style="color: var(--color-leaf-dark); font-weight: 700;">${totalStock > 0 ? ('✓ In Stock (' + totalStock + ')') : 'Out of Stock'}</span>
            </div>

            <div class="pdp-price-sale-row" style="font-family: var(--font-heading); font-size: var(--text-xl); font-weight: 700; color: var(--color-forest); margin-bottom: var(--space-3);" id="pdp-price-display">
              ${showSale ? ('<del class="price-regular" style="font-size: var(--text-md);">' + Seedistry.formatPKR(activeRegPrice) + '</del>') : ''}
              <span>${displayPrice}</span>
              ${showSale ? ('<span class="pdp-save-pill">SAVE ' + savePct + '%</span>') : ''}
            </div>

            <p style="font-size: var(--text-sm); background: var(--color-bg-stone); padding: var(--space-3); border-radius: var(--radius-md);">
              ${Seedistry.escapeHtml(product.shortDescription)}
            </p>

            <div style="margin: var(--space-4) 0;">
              <label class="form-label">Packet Size:</label>
              <div class="variant-selector-grid">
                ${variantsHtml}
              </div>
              <div class="form-error" id="pdp-variant-error" role="alert">
                Please select a packet size.
              </div>
            </div>

            <div style="display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; margin-bottom: var(--space-3);">
              <div class="qty-control">
                <button type="button" class="qty-btn" id="pdp-qty-dec" aria-label="Decrease quantity">−</button>
                <input type="number" id="pdp-qty-input" class="qty-input" value="${currentQty}" min="1" max="${maxQty}" aria-label="Quantity">
                <button type="button" class="qty-btn" id="pdp-qty-inc" aria-label="Increase quantity">+</button>
              </div>
              <button type="button" class="btn btn-primary" id="pdp-add-to-cart-btn" style="flex: 1;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-right: 4px;"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                <span>Add to Cart</span>
              </button>
              <button type="button" class="btn btn-terracotta" id="pdp-buy-now-btn">Buy Now</button>
              <button type="button" class="btn btn-secondary ${isWishlisted ? 'btn-wishlist-active' : ''}" id="pdp-wishlist-btn" aria-pressed="${isWishlisted ? 'true' : 'false'}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWishlisted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-right: 4px;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                <span>${isWishlisted ? 'Saved' : 'Save'}</span>
              </button>
            </div>
            <div style="margin-bottom: var(--space-4);">
              <button type="button" class="btn btn-whatsapp btn-block" id="pdp-whatsapp-btn">
                Order / Ask Advisor on WhatsApp (+92 348 1054538)
              </button>
            </div>

            ${(function () {
              const addon = Seedistry.getPartnerAddonForProduct ? Seedistry.getPartnerAddonForProduct(product) : null;
              if (!addon) return '';
              const partnerUrl = Seedistry.buildPartnerUrl
                ? Seedistry.buildPartnerUrl(addon.path || '', 'pdp_addon', product.slug)
                : 'https://floramesh.regongches.store/';
              const partnerWaUrl = Seedistry.buildPartnerWhatsAppUrl
                ? Seedistry.buildPartnerWhatsAppUrl('Assalam o Alaikum FloraMesh! I am looking at "' + product.name + '" on Seedistry and would like advice/pricing on matching pots, soil mix, or planting setup in Islamabad/Rawalpindi.')
                : 'https://wa.me/923228518118';
              return `
                <aside class="pdp-partner-card" aria-label="FloraMesh partner add-on suggestion">
                  <div class="pdp-partner-head">
                    <span class="badge badge-harvest">Seedistry &times; FloraMesh</span>
                    <span class="pdp-partner-price">${Seedistry.escapeHtml(addon.price)}</span>
                  </div>
                  <h3>Complete Your Setup: ${Seedistry.escapeHtml(addon.title)}</h3>
                  <p>${Seedistry.escapeHtml(addon.desc)}</p>
                  <div class="pdp-partner-actions">
                    <a href="${Seedistry.escapeHtml(partnerUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-secondary">Explore on FloraMesh ↗</a>
                    <a href="${Seedistry.escapeHtml(partnerWaUrl)}" target="_blank" rel="noopener" class="btn btn-sm btn-forest-outline">WhatsApp FloraMesh</a>
                    <span class="pdp-partner-note">14-day survival guarantee • ISB &amp; RWP</span>
                  </div>
                </aside>
              `;
            })()}

            ${tagsList.length > 0 ? `
            <div class="pdp-tags-row" aria-label="Product tags">
              <strong style="color: var(--color-forest);">Tags:</strong>
              ${tagsList.map(function (t) { return '<span class="pdp-tag-pill">' + Seedistry.escapeHtml(t) + '</span>'; }).join('')}
            </div>` : ''}

            <!-- Quick Section Tabs Strip -->
            <nav class="pdp-tabs-bar" aria-label="Product details sections">
              <button type="button" class="pdp-tab-btn is-active" data-pdp-jump="specs">Specifications</button>
              <button type="button" class="pdp-tab-btn" data-pdp-jump="desc">Description</button>
              <button type="button" class="pdp-tab-btn" data-pdp-jump="care">Care &amp; Videos</button>
              <a href="#pdp-reviews-mount" class="pdp-tab-btn">Reviews</a>
            </nav>

            <!-- Priority Spec Table -->
            <table class="spec-table" id="pdp-specs-table" aria-label="Seed specifications summary" style="margin-bottom: var(--space-5);">
              <tbody>
                <tr>
                  <th>Botanical Name</th>
                  <td><em>${Seedistry.escapeHtml(product.botanicalName)}</em> (${Seedistry.escapeHtml(product.romanUrdu)})</td>
                </tr>
                <tr>
                  <th>Seed Type</th>
                  <td>${Seedistry.escapeHtml(product.seedType)}</td>
                </tr>
                <tr>
                  <th>Treatment</th>
                  <td><strong style="color: var(--color-terracotta-dark);">${Seedistry.escapeHtml(product.seedTreatment)}</strong></td>
                </tr>
                <tr>
                  <th>Growing Spaces</th>
                  <td>${Seedistry.escapeHtml(product.growingSpaces.join(', '))}</td>
                </tr>
                <tr>
                  <th>Sunlight</th>
                  <td>${Seedistry.escapeHtml(product.sunRequirements)}</td>
                </tr>
                <tr>
                  <th>Sowing Months</th>
                  <td>${product.sowingMonths ? Seedistry.escapeHtml(product.sowingMonths.join(', ')) + ' (' + Seedistry.escapeHtml(product.seasons.join(', ')) + ')' : 'Local seasons'}</td>
                </tr>
                <tr>
                  <th>Method &amp; Depth</th>
                  <td>${Seedistry.escapeHtml(product.sowingMethod)} • Depth: ${product.sowingDepth ? Seedistry.escapeHtml(product.sowingDepth) : 'See guide'}</td>
                </tr>
                <tr>
                  <th>Spacing</th>
                  <td>${Seedistry.escapeHtml(product.spacing || 'See guide')}</td>
                </tr>
                <tr>
                  <th>Germination &amp; Maturity</th>
                  <td>Emergence: ${Seedistry.escapeHtml(product.germinationRange)} • Harvest: ${Seedistry.escapeHtml(product.maturityRange)}</td>
                </tr>
                <tr>
                  <th>Growing Guide</th>
                  <td><a href="guide.html?slug=${encodeURIComponent(product.growingGuideSlug)}" style="font-weight: 700;">View Growing Guide →</a></td>
                </tr>
              </tbody>
            </table>

            <!-- Vertically Collapsible Sections -->
            <div class="accordion-group">
              <div class="accordion-item">
                <button type="button" class="accordion-trigger" aria-expanded="true">
                  <span>Description</span>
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
                  <span>Care &amp; Storage</span>
                  <span aria-hidden="true">▾</span>
                </button>
                <div class="accordion-panel" hidden>
                  <p><strong>Watering:</strong> ${Seedistry.escapeHtml(product.wateringNotes)}</p>
                  <p><strong>Soil:</strong> ${Seedistry.escapeHtml(product.soilNotes)}</p>
                  ${(function () {
                    if (!Seedistry.renderCareVideoCard) return '';
                    const isCoriander = product.slug === 'coriander-dhania-seeds';
                    const isTransplant = /transplant|tray/i.test(product.sowingMethod || '');
                    const primaryKey = isCoriander ? 'crackCoriander' : (isTransplant ? 'rootPlug' : 'mistVsPour');
                    return Seedistry.renderCareVideoCard(primaryKey, true) + Seedistry.renderCareVideoCard('moisture', true);
                  })()}
                  <p><strong>Contents:</strong> ${Seedistry.escapeHtml(product.packageContents)}</p>
                  <p><strong>Storage:</strong> ${Seedistry.escapeHtml(product.storageInstructions)}</p>
                </div>
              </div>

              <div class="accordion-item">
                <button type="button" class="accordion-trigger" aria-expanded="false">
                  <span>Safety &amp; Handling</span>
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
                  <span>Delivery &amp; Guarantee</span>
                  <span aria-hidden="true">▾</span>
                </button>
                <div class="accordion-panel" hidden>
                  <p>Fast delivery across Islamabad &amp; Rawalpindi. Free shipping on orders over PKR 1,500.</p>
                  <p><a href="germination-promise.html">Germination Promise</a> • <a href="shipping-returns.html">Shipping &amp; Returns</a></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      function switchImage(newIdx) {
        activeImgIdx = (newIdx + galleryItems.length) % galleryItems.length;
        const targetImg = galleryItems[activeImgIdx] || galleryItems[0];
        const visualHost = document.getElementById('pdp-main-visual');
        const captionBar = pdpMount.querySelector('.gallery-caption-bar span');
        if (visualHost) {
          visualHost.innerHTML = targetImg.kind === 'packet'
            ? buildPacketMockupHtml(false)
            : `<img src="${Seedistry.escapeHtml(targetImg.url)}" alt="${Seedistry.escapeHtml(targetImg.alt)}" id="pdp-main-img" width="640" height="480">`;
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
          const cur = galleryItems[activeImgIdx] || galleryItems[0];
          if (cur.kind !== 'packet') {
            window.open(cur.url, '_blank', 'noopener');
            return;
          }
          let modal = document.getElementById('pdp-packet-modal');
          if (!modal) {
            modal = document.createElement('div');
            modal.id = 'pdp-packet-modal';
            modal.className = 'modal-backdrop';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-label', 'Enlarged Seed Packet Preview');
            document.body.appendChild(modal);
          }
          modal.innerHTML = `
            <div class="modal-dialog" style="max-width: 440px; padding: var(--space-4); text-align: center;">
              ${buildPacketMockupHtml(true)}
              <button type="button" class="btn btn-sm btn-secondary" id="pdp-packet-modal-close" style="margin-top: var(--space-3);">Close Preview</button>
            </div>
          `;
          modal.classList.add('is-open');
          modal.onclick = function (ev) { if (ev.target === modal) modal.classList.remove('is-open'); };
          const closeBtn = document.getElementById('pdp-packet-modal-close');
          if (closeBtn) closeBtn.onclick = function () { modal.classList.remove('is-open'); };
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
          currentQty = Math.max(1, Math.min(maxQty, parseInt(qtyInput.value, 10) || 1));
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
            currentQty = Math.min(maxQty, currentQty + 1);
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

      /* Buy Now — auto-picks first variant if none selected and jumps straight to Checkout */
      const buyNowBtn = document.getElementById('pdp-buy-now-btn');
      if (buyNowBtn) {
        buyNowBtn.addEventListener('click', function () {
          const chosenId = selectedVariantId || (product.packOptions[0] && product.packOptions[0].id);
          if (!chosenId) return;
          Seedistry.cart.addItem(product.id, chosenId, currentQty);
          window.location.href = 'checkout.html';
        });
      }

      /* Quick Section Tabs Strip */
      pdpMount.querySelectorAll('[data-pdp-jump]').forEach(function (tabBtn) {
        tabBtn.addEventListener('click', function () {
          const target = tabBtn.getAttribute('data-pdp-jump');
          pdpMount.querySelectorAll('.pdp-tab-btn').forEach(function (b) { b.classList.remove('is-active'); });
          tabBtn.classList.add('is-active');
          if (target === 'specs') {
            const el = document.getElementById('pdp-specs-table');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            const triggers = pdpMount.querySelectorAll('.accordion-trigger');
            const idx = target === 'desc' ? 0 : 1;
            const trig = triggers[idx];
            if (trig) {
              trig.setAttribute('aria-expanded', 'true');
              if (trig.nextElementSibling) trig.nextElementSibling.removeAttribute('hidden');
              trig.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        });
      });

      /* Wishlist toggle */
      document.getElementById('pdp-wishlist-btn').addEventListener('click', function () {
        Seedistry.wishlist.toggleProduct(product.id);
        renderPDP();
      });

      /* WhatsApp Order / Seed Advisor button */
      const waBtn = document.getElementById('pdp-whatsapp-btn');
      if (waBtn && Seedistry.buildWhatsAppUrl) {
        waBtn.addEventListener('click', function () {
          const chosen = getSelectedVariant() || product.packOptions[0];
          const qtyVal = Math.max(1, parseInt(currentQty, 10) || 1);
          const estTotal = chosen ? (chosen.price * qtyVal) : (product.price * qtyVal);
          const msg = [
            'Assalam o Alaikum Seedistry! I want to order / ask about this seed:',
            'Seed: ' + product.name + ' (' + product.romanUrdu + ')',
            'Packet: ' + (chosen ? (chosen.label + ' — SKU: ' + chosen.sku) : product.sku),
            'Quantity: ' + qtyVal + ' (Est. ' + Seedistry.formatPKR(estTotal) + ')',
            'Link: ' + window.location.href
          ].join('\n');
          window.open(Seedistry.buildWhatsAppUrl(msg), '_blank', 'noopener');
        });
      }

      /* Render interactive Grower Reviews & update top rating badge */
      if (Seedistry.reviews) {
        Seedistry.reviews.renderReviewsSection(product);
      }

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
