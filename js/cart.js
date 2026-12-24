/* ==========================================================================
   Seedistry Cart State & Integer Minor-Unit Arithmetic (js/cart.js)
   WooCommerce conversion: replace localStorage cart with WooCommerce session cart
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};
  const STORAGE_KEY = 'seedistry_cart_v1';
  const COUPON_KEY = 'seedistry_coupon_v1';
  const FREE_SHIPPING_THRESHOLD_PKR = 1500;
  const STANDARD_SHIPPING_PKR = 200;

  const COUPONS = {
    'WELCOME10': { code: 'WELCOME10', pct: 10, minSubtotalPKR: 0, label: '10% Welcome Discount' },
    'SEEDFM10': { code: 'SEEDFM10', pct: 10, minSubtotalPKR: 0, label: '10% Seedistry × FloraMesh Partner Discount' },
    'SPRING15': { code: 'SPRING15', pct: 15, minSubtotalPKR: 1000, label: '15% Spring Sale (Orders ≥ PKR 1,000)' }
  };

  function getProductsMap() {
    const map = {};
    (Seedistry.PRODUCTS || []).forEach(function (p) {
      map[p.id] = p;
      map[p.slug] = p;
    });
    return map;
  }

  const cartApi = {
    getItems: function () {
      const raw = Seedistry.storage.get(STORAGE_KEY, []);
      return Array.isArray(raw) ? raw : [];
    },

    saveItems: function (items) {
      Seedistry.storage.set(STORAGE_KEY, items);
      this.updateHeaderCount();
    },

    addItem: function (productId, variantId, qty) {
      const pMap = getProductsMap();
      const prod = pMap[productId];
      if (!prod) return false;

      const variant = (prod.packOptions || []).find(function (v) { return v.id === variantId; }) || prod.packOptions[0];
      if (!variant) return false;

      const addQty = Math.max(1, parseInt(qty, 10) || 1);
      const maxStock = variant.stock || 50;
      const items = this.getItems();
      const existing = items.find(function (i) { return i.productId === prod.id && i.variantId === variant.id; });

      if (existing) {
        const nextQty = Math.min(maxStock, existing.qty + addQty);
        existing.qty = nextQty;
      } else {
        items.push({
          productId: prod.id,
          slug: prod.slug,
          variantId: variant.id,
          qty: Math.min(maxStock, addQty)
        });
      }
      this.saveItems(items);
      Seedistry.showToast('Added ' + prod.name + ' (' + variant.label + ') to your cart.', {
        actionText: 'View Cart →',
        actionUrl: 'cart.html'
      });
      return true;
    },

    updateQty: function (productId, variantId, newQty) {
      const pMap = getProductsMap();
      const prod = pMap[productId];
      if (!prod) return;
      const variant = (prod.packOptions || []).find(function (v) { return v.id === variantId; });
      if (!variant) return;

      const parsed = parseInt(newQty, 10);
      if (isNaN(parsed) || parsed <= 0) {
        this.removeItem(productId, variantId);
        return;
      }
      const clamped = Math.min(variant.stock || 99, Math.max(1, parsed));
      const items = this.getItems();
      items.forEach(function (item) {
        if (item.productId === productId && item.variantId === variantId) {
          item.qty = clamped;
        }
      });
      this.saveItems(items);
    },

    removeItem: function (productId, variantId) {
      const filtered = this.getItems().filter(function (i) {
        return !(i.productId === productId && i.variantId === variantId);
      });
      this.saveItems(filtered);
    },

    clear: function () {
      this.saveItems([]);
      this.removeCoupon();
    },

    getAppliedCoupon: function () {
      const code = Seedistry.storage.get(COUPON_KEY, '');
      return (code && COUPONS[code]) ? COUPONS[code] : null;
    },

    applyCoupon: function (rawCode) {
      const clean = String(rawCode || '').trim().toUpperCase();
      if (!clean) return { ok: false, message: 'Please enter a coupon code (e.g., WELCOME10).' };
      const spec = COUPONS[clean];
      if (!spec) {
        return { ok: false, message: 'Invalid coupon code "' + clean + '". Try WELCOME10, SEEDFM10, or SPRING15.' };
      }
      const cartData = this.getDetailedCart();
      if (spec.minSubtotalPKR && cartData.subtotalPKR < spec.minSubtotalPKR) {
        return { ok: false, message: spec.code + ' requires a subtotal of at least ' + Seedistry.formatPKR(spec.minSubtotalPKR) + '.' };
      }
      Seedistry.storage.set(COUPON_KEY, spec.code);
      return { ok: true, message: spec.code + ' applied: ' + spec.label + '!' };
    },

    removeCoupon: function () {
      Seedistry.storage.set(COUPON_KEY, '');
    },

    /* Calculate totals using integer minor units (paisas: PKR * 100) */
    getDetailedCart: function () {
      const pMap = getProductsMap();
      const rawItems = this.getItems();
      const lines = [];
      let subtotalMinor = 0;
      let totalUnits = 0;

      rawItems.forEach(function (entry) {
        const prod = pMap[entry.productId];
        if (!prod) return;
        const variant = (prod.packOptions || []).find(function (v) { return v.id === entry.variantId; }) || prod.packOptions[0];
        if (!variant) return;

        const qty = Math.min(variant.stock || 99, Math.max(1, parseInt(entry.qty, 10) || 1));
        const unitMinor = Math.round(Number(variant.price) * 100);
        const lineMinor = unitMinor * qty;
        subtotalMinor += lineMinor;
        totalUnits += qty;

        lines.push({
          product: prod,
          variant: variant,
          qty: qty,
          unitPricePKR: unitMinor / 100,
          lineTotalPKR: lineMinor / 100
        });
      });

      const thresholdMinor = FREE_SHIPPING_THRESHOLD_PKR * 100;
      const appliedCoupon = this.getAppliedCoupon();
      let activeCoupon = null;
      let discountMinor = 0;
      if (appliedCoupon && lines.length > 0 && (subtotalMinor / 100) >= (appliedCoupon.minSubtotalPKR || 0)) {
        activeCoupon = appliedCoupon;
        discountMinor = Math.round(subtotalMinor * (appliedCoupon.pct / 100));
      }
      const qualifiesForFreeShipping = lines.length > 0 && subtotalMinor >= thresholdMinor;
      const shippingMinor = (lines.length > 0 && !qualifiesForFreeShipping) ? STANDARD_SHIPPING_PKR * 100 : 0;
      const grandTotalMinor = Math.max(0, subtotalMinor - discountMinor) + shippingMinor;
      const remainingForFreePKR = qualifiesForFreeShipping ? 0 : Math.max(0, (thresholdMinor - subtotalMinor) / 100);

      return {
        lines: lines,
        totalUnits: totalUnits,
        subtotalPKR: subtotalMinor / 100,
        couponCode: activeCoupon ? activeCoupon.code : '',
        couponLabel: activeCoupon ? activeCoupon.label : '',
        discountPKR: discountMinor / 100,
        qualifiesForFreeShipping: qualifiesForFreeShipping,
        remainingForFreePKR: remainingForFreePKR,
        shippingStatus: lines.length === 0
          ? 'PKR 0'
          : (qualifiesForFreeShipping ? 'FREE (Orders over PKR 1,500)' : 'PKR 200 (Standard Islamabad Courier)'),
        shippingPKR: shippingMinor / 100,
        grandTotalPKR: grandTotalMinor / 100
      };
    },

    updateHeaderCount: function () {
      const badge = document.getElementById('header-cart-count');
      if (!badge) return;
      const details = this.getDetailedCart();
      badge.textContent = String(details.totalUnits);
    },

    renderCartPage: function () {
      const mount = document.getElementById('cart-page-mount');
      if (!mount) return;

      function draw() {
        const cartData = cartApi.getDetailedCart();
        if (cartData.lines.length === 0) {
          mount.innerHTML = `
            <div class="notice-banner" style="text-align: center; padding: var(--space-10);">
              <h2>Your Shopping Cart is Empty</h2>
              <p>Explore our 50 Islamabad seed varieties across fruits, vegetables, field crops, flowers, and herbs.</p>
              <div style="display: flex; justify-content: center; gap: var(--space-3); margin-top: var(--space-4); flex-wrap: wrap;">
                <a href="shop.html" class="btn btn-primary">Shop All 50 Seeds</a>
                <a href="seed-finder.html" class="btn btn-secondary">Try the Seed Finder</a>
              </div>
            </div>
          `;
          return;
        }

        const rowsHtml = cartData.lines.map(function (line) {
          const p = line.product;
          const v = line.variant;
          return `
            <div class="cart-item-row" data-pid="${Seedistry.escapeHtml(p.id)}" data-vid="${Seedistry.escapeHtml(v.id)}">
              <a href="product.html?slug=${encodeURIComponent(p.slug)}">
                <img src="${Seedistry.escapeHtml(p.images[0].url)}" alt="${Seedistry.escapeHtml(p.name)}" width="88" height="110" style="border-radius: var(--radius-sm);">
              </a>
              <div>
                <span class="badge badge-sage">${Seedistry.escapeHtml(p.category)}</span>
                <h3 style="font-size: var(--text-md); margin-top: 4px;">
                  <a href="product.html?slug=${encodeURIComponent(p.slug)}">${Seedistry.escapeHtml(p.name)}</a>
                </h3>
                <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: 4px;">
                  Packet: <strong>${Seedistry.escapeHtml(v.label)}</strong> • <span class="urdu-text">${Seedistry.escapeHtml(p.urduName)}</span> (SKU: ${Seedistry.escapeHtml(v.sku)})
                </p>
                <p style="font-size: var(--text-xs); color: var(--color-forest);">
                  Unit Price: <strong>${Seedistry.formatPKR(line.unitPricePKR)}</strong> • In Stock: ${v.stock}
                </p>
              </div>
              <div class="qty-control" aria-label="Quantity selector">
                <button type="button" class="qty-btn" data-action="dec" aria-label="Decrease quantity" ${line.qty <= 1 ? 'disabled style="opacity: 0.45; cursor: not-allowed;"' : ''}>−</button>
                <input type="number" class="qty-input" value="${line.qty}" min="1" max="${v.stock}" aria-label="Quantity for ${Seedistry.escapeHtml(p.name)}">
                <button type="button" class="qty-btn" data-action="inc" aria-label="Increase quantity" ${line.qty >= v.stock ? 'disabled style="opacity: 0.45; cursor: not-allowed;"' : ''}>+</button>
              </div>
              <div style="text-align: right; min-width: 110px;">
                <div style="font-weight: 700; color: var(--color-forest); font-size: var(--text-md);">
                  ${Seedistry.formatPKR(line.lineTotalPKR)}
                </div>
                <button type="button" class="btn btn-sm btn-secondary" data-action="remove" style="margin-top: 6px;">Remove</button>
              </div>
            </div>
          `;
        }).join('');

        mount.innerHTML = `
          <div class="cart-layout">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-3);">
                <h2 style="font-size: var(--text-xl); margin: 0;">Cart Items (${cartData.totalUnits} packets)</h2>
                <button type="button" class="btn btn-sm btn-secondary" id="clear-cart-btn">Clear Cart</button>
              </div>
              ${rowsHtml}
            </div>
            <aside class="summary-card" aria-label="Order summary">
              <h3 style="margin-bottom: var(--space-3);">Order Summary</h3>
              <div class="summary-line">
                <span>Packets Subtotal (${cartData.totalUnits})</span>
                <strong>${Seedistry.formatPKR(cartData.subtotalPKR)}</strong>
              </div>
              <div class="coupon-box">
                <label for="cart-coupon-input" class="coupon-label">Coupon Code</label>
                <div class="coupon-input-row">
                  <input type="text" id="cart-coupon-input" class="form-control" placeholder="WELCOME10 / SEEDFM10" value="${Seedistry.escapeHtml(cartData.couponCode || '')}" autocomplete="off">
                  <button type="button" class="btn btn-sm btn-primary" id="cart-apply-coupon-btn">Apply</button>
                </div>
                <div id="cart-coupon-feedback" class="coupon-feedback" aria-live="polite">
                  ${cartData.couponCode ? ('<span class="coupon-ok">✓ ' + Seedistry.escapeHtml(cartData.couponLabel) + ' applied (−' + Seedistry.formatPKR(cartData.discountPKR) + ')</span> <button type="button" class="coupon-remove-btn" id="cart-remove-coupon-btn">Remove</button>') : '<span class="coupon-hint">Try: <code>WELCOME10</code>, <code>SEEDFM10</code>, or <code>SPRING15</code></span>'}
                </div>
              </div>
              ${cartData.discountPKR > 0 ? `
              <div class="summary-line" style="color: var(--color-leaf-dark);">
                <span>Discount (${Seedistry.escapeHtml(cartData.couponCode)})</span>
                <strong>−${Seedistry.formatPKR(cartData.discountPKR)}</strong>
              </div>` : ''}
              <div class="summary-line">
                <span>Islamabad Delivery</span>
                <strong>${Seedistry.escapeHtml(cartData.shippingStatus)}</strong>
              </div>
              ${!cartData.qualifiesForFreeShipping ? `
              <div style="padding: var(--space-2) 0; border-bottom: 1px solid var(--color-bg-stone); font-size: var(--text-xs); color: var(--color-leaf-dark);">
                Add <strong>${Seedistry.formatPKR(cartData.remainingForFreePKR)}</strong> more to unlock FREE delivery in Islamabad.
              </div>` : ''}
              <div class="summary-total">
                <span>Order Total</span>
                <span>${Seedistry.formatPKR(cartData.grandTotalPKR)}</span>
              </div>
              <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: var(--space-2);">
                Cash on Delivery (COD) and Mobile Wallets (JazzCash, Easypaisa) available across all sectors.
              </p>
              <div style="margin-top: var(--space-4); display: flex; flex-direction: column; gap: var(--space-2);">
                <a href="checkout.html" class="btn btn-primary btn-block">Proceed to Checkout</a>
                <button type="button" class="btn btn-whatsapp btn-block" id="cart-whatsapp-order-btn">Order via WhatsApp (COD)</button>
                <a href="shop.html" class="btn btn-secondary btn-block">Continue Shopping Seeds</a>
              </div>
              <div class="cart-partner-box" aria-label="FloraMesh planting partner upsell">
                <div class="cart-partner-eyebrow">Need Pots, Soil or Setup?</div>
                <strong>Seedistry &times; FloraMesh</strong>
                <p>Pair these seeds with artisan Taxila pots, organic potting mix, IoT sensors, or on-site balcony planting in ISB/RWP.</p>
                <div class="cart-partner-actions">
                  <a href="${Seedistry.escapeHtml(Seedistry.buildPartnerUrl ? Seedistry.buildPartnerUrl('', 'cart_upsell', 'browse_partner') : 'https://floramesh.regongches.store/')}" target="_blank" rel="noopener" class="btn btn-sm btn-secondary btn-block">Browse FloraMesh ↗</a>
                  <button type="button" class="btn btn-sm btn-forest-outline btn-block" id="cart-floramesh-setup-btn">Request Partner Setup Quote</button>
                </div>
              </div>
            </aside>
          </div>
        `;

        const clearBtn = document.getElementById('clear-cart-btn');
        if (clearBtn) {
          clearBtn.addEventListener('click', function () {
            cartApi.clear();
            Seedistry.showToast('Cleared all items from your shopping cart.');
            draw();
          });
        }

        const applyCouponBtn = document.getElementById('cart-apply-coupon-btn');
        const couponInput = document.getElementById('cart-coupon-input');
        const couponFeedback = document.getElementById('cart-coupon-feedback');
        if (applyCouponBtn && couponInput) {
          applyCouponBtn.addEventListener('click', function () {
            const res = cartApi.applyCoupon(couponInput.value);
            if (res.ok) {
              Seedistry.showToast(res.message);
              draw();
            } else if (couponFeedback) {
              couponFeedback.innerHTML = '<span class="coupon-err">' + Seedistry.escapeHtml(res.message) + '</span>';
            }
          });
          couponInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              applyCouponBtn.click();
            }
          });
        }

        const removeCouponBtn = document.getElementById('cart-remove-coupon-btn');
        if (removeCouponBtn) {
          removeCouponBtn.addEventListener('click', function () {
            cartApi.removeCoupon();
            Seedistry.showToast('Coupon removed from cart.');
            draw();
          });
        }

        const waCartBtn = document.getElementById('cart-whatsapp-order-btn');
        if (waCartBtn) {
          waCartBtn.addEventListener('click', function () {
            const linesText = cartData.lines.map(function (l, idx) {
              return (idx + 1) + '. ' + l.product.name + ' (' + l.variant.label + ', SKU: ' + l.variant.sku + ') × ' + l.qty + ' = ' + Seedistry.formatPKR(l.lineTotalPKR);
            }).join('\n');
            const msg = [
              'Assalam o Alaikum Seedistry! I would like to place a Cash on Delivery (COD) order for Islamabad/Rawalpindi:',
              '',
              linesText,
              '',
              'Packets Subtotal: ' + Seedistry.formatPKR(cartData.subtotalPKR),
              (cartData.discountPKR > 0 ? ('Discount (' + cartData.couponCode + '): -' + Seedistry.formatPKR(cartData.discountPKR)) : ''),
              'Delivery: ' + cartData.shippingStatus,
              'Order Total: ' + Seedistry.formatPKR(cartData.grandTotalPKR),
              '',
              'My Sector/Address: [Please enter your sector & street]'
            ].join('\n');
            window.open(Seedistry.buildWhatsAppUrl(msg), '_blank', 'noopener');
          });
        }

        const fmSetupBtn = document.getElementById('cart-floramesh-setup-btn');
        if (fmSetupBtn) {
          fmSetupBtn.addEventListener('click', function () {
            const linesText = cartData.lines.map(function (l, idx) {
              return (idx + 1) + '. ' + l.product.name + ' (' + l.variant.label + ') × ' + l.qty;
            }).join('\n');
            const msg = [
              'Assalam o Alaikum FloraMesh! I am ordering these seeds from Seedistry and would like a quote for matching pots, organic soil mix, or on-site planting in Islamabad/Rawalpindi:',
              '',
              linesText,
              '',
              'Seed Subtotal: ' + Seedistry.formatPKR(cartData.subtotalPKR),
              'My Space (Balcony / Terrace / Lawn / Office): [Please specify]'
            ].join('\n');
            const openPartnerWa = Seedistry.buildPartnerWhatsAppUrl
              ? Seedistry.buildPartnerWhatsAppUrl(msg)
              : ('https://wa.me/923228518118?text=' + encodeURIComponent(msg));
            window.open(openPartnerWa, '_blank', 'noopener');
          });
        }

        mount.querySelectorAll('.cart-item-row').forEach(function (row) {
          const pid = row.getAttribute('data-pid');
          const vid = row.getAttribute('data-vid');
          const matchedLine = cartData.lines.find(function (l) {
            return l.product.id === pid && l.variant.id === vid;
          });
          const itemLabel = matchedLine
            ? (matchedLine.product.name + ' (' + matchedLine.variant.label + ')')
            : 'item';
          const input = row.querySelector('.qty-input');
          const decBtn = row.querySelector('[data-action="dec"]');
          const incBtn = row.querySelector('[data-action="inc"]');

          decBtn.addEventListener('click', function () {
            const curVal = parseInt(input.value, 10) || 1;
            if (curVal > 1) {
              cartApi.updateQty(pid, vid, curVal - 1);
              draw();
            }
          });
          incBtn.addEventListener('click', function () {
            const curVal = parseInt(input.value, 10) || 1;
            cartApi.updateQty(pid, vid, curVal + 1);
            draw();
          });
          input.addEventListener('change', function () {
            const parsed = parseInt(input.value, 10);
            if (isNaN(parsed) || parsed < 1) {
              cartApi.updateQty(pid, vid, 1);
            } else {
              cartApi.updateQty(pid, vid, parsed);
            }
            draw();
          });
          row.querySelector('[data-action="remove"]').addEventListener('click', function () {
            cartApi.removeItem(pid, vid);
            Seedistry.showToast('Removed ' + itemLabel + ' from your cart.');
            draw();
          });
        });
      }

      draw();
    }
  };

  Seedistry.cart = cartApi;
})();
