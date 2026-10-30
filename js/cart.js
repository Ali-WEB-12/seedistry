/* ==========================================================================
   Seedistry Cart State & Integer Minor-Unit Arithmetic (js/cart.js)
   WooCommerce conversion: replace localStorage cart with WooCommerce session cart
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};
  const STORAGE_KEY = 'seedistry_cart_v1';
  const SHIPPING_TEST_KEY = 'seedistry_shipping_test_v1';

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
    },

    /* Calculate totals using integer minor units (paisas: PKR * 100) */
    getDetailedCart: function (useSampleShipping) {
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

      const sampleShippingMinor = (useSampleShipping && lines.length > 0) ? 200 * 100 : 0;
      const grandTotalMinor = subtotalMinor + sampleShippingMinor;

      return {
        lines: lines,
        totalUnits: totalUnits,
        subtotalPKR: subtotalMinor / 100,
        shippingStatus: useSampleShipping ? 'PKR 200 (Standard Local Courier)' : (subtotalMinor >= 1500 * 100 ? 'FREE (Orders over PKR 1,500)' : 'PKR 200 (Calculated at Checkout)'),
        shippingPKR: sampleShippingMinor / 100,
        grandTotalPKR: grandTotalMinor / 100
      };
    },

    updateHeaderCount: function () {
      const badge = document.getElementById('header-cart-count');
      if (!badge) return;
      const details = this.getDetailedCart(false);
      badge.textContent = String(details.totalUnits);
    },

    renderCartPage: function () {
      const mount = document.getElementById('cart-page-mount');
      if (!mount) return;

      let sampleShippingActive = Seedistry.storage ? Seedistry.storage.get(SHIPPING_TEST_KEY, false) : false;

      function draw() {
        const cartData = cartApi.getDetailedCart(sampleShippingActive);
        if (cartData.lines.length === 0) {
          mount.innerHTML = `
            <div class="notice-banner" style="text-align: center; padding: var(--space-10);">
              <h2>Your Shopping Cart is Empty</h2>
              <p>Explore our 25 Islamabad seed varieties across fruits, vegetables, field crops, flowers, and herbs.</p>
              <div style="display: flex; justify-content: center; gap: var(--space-3); margin-top: var(--space-4); flex-wrap: wrap;">
                <a href="shop.html" class="btn btn-primary">Shop All 25 Seeds</a>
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
              <div class="summary-line">
                <span>Islamabad Delivery</span>
                <strong>${Seedistry.escapeHtml(cartData.shippingStatus)}</strong>
              </div>
              <div style="padding: var(--space-3) 0; border-bottom: 1px solid var(--color-bg-stone); font-size: var(--text-xs);">
                <label style="display: flex; align-items: flex-start; gap: 8px; cursor: pointer;">
                  <input type="checkbox" id="toggle-sample-shipping" ${sampleShippingActive ? 'checked' : ''} style="margin-top: 3px;">
                  <span>Add <strong>PKR 200</strong> express Islamabad courier delivery</span>
                </label>
              </div>
              <div class="summary-total">
                <span>Estimated Total</span>
                <span>${Seedistry.formatPKR(cartData.grandTotalPKR)}</span>
              </div>
              <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: var(--space-2);">
                Cash on Delivery (COD) and Mobile Wallets (JazzCash, Easypaisa) available across all sectors.
              </p>
              <div style="margin-top: var(--space-4); display: flex; flex-direction: column; gap: var(--space-2);">
                <a href="checkout.html" class="btn btn-primary btn-block">Proceed to Checkout</a>
                <a href="shop.html" class="btn btn-secondary btn-block">Continue Shopping Seeds</a>
              </div>
            </aside>
          </div>
        `;

        const shipCheckbox = document.getElementById('toggle-sample-shipping');
        if (shipCheckbox) {
          shipCheckbox.addEventListener('change', function () {
            sampleShippingActive = shipCheckbox.checked;
            if (Seedistry.storage) Seedistry.storage.set(SHIPPING_TEST_KEY, sampleShippingActive);
            draw();
          });
        }

        const clearBtn = document.getElementById('clear-cart-btn');
        if (clearBtn) {
          clearBtn.addEventListener('click', function () {
            cartApi.clear();
            draw();
          });
        }

        mount.querySelectorAll('.cart-item-row').forEach(function (row) {
          const pid = row.getAttribute('data-pid');
          const vid = row.getAttribute('data-vid');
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
            Seedistry.showToast('Removed ' + p.name + ' (' + v.label + ') from your cart.');
            draw();
          });
        });
      }

      draw();
    }
  };

  Seedistry.cart = cartApi;
})();
