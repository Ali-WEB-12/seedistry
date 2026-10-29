/* ==========================================================================
   Seedistry Accessible Form Validation & Non-Transmitting Demo Handlers
   Covers Contact, B2B Bulk Seed Enquiry, Starter Kit Interest, Newsletter & Checkout
   Never stores personal/payment data in localStorage or transmits over network.
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};

  function validateRequiredFields(formEl) {
    let valid = true;
    let firstInvalid = null;

    formEl.querySelectorAll('[data-required="true"]').forEach(function (field) {
      const val = (field.value || '').trim();
      const errId = field.getAttribute('aria-describedby');
      const errEl = errId ? document.getElementById(errId) : null;
      let fieldValid = val.length > 0;

      if (fieldValid && field.type === 'email') {
        fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      }
      if (fieldValid && field.type === 'tel') {
        fieldValid = /^[0-9+\-\s()]{7,18}$/.test(val);
      }

      if (!fieldValid) {
        valid = false;
        field.classList.add('is-invalid');
        field.setAttribute('aria-invalid', 'true');
        if (errEl) errEl.classList.add('is-visible');
        if (!firstInvalid) firstInvalid = field;
      } else {
        field.classList.remove('is-invalid');
        field.setAttribute('aria-invalid', 'false');
        if (errEl) errEl.classList.remove('is-visible');
      }
    });

    if (firstInvalid) firstInvalid.focus();
    return valid;
  }

  document.addEventListener('DOMContentLoaded', function () {
    /* Generic Demo Forms (Contact, Bulk B2B, Starter Kit Waitlist, Newsletter) */
    document.querySelectorAll('form[data-demo-form]').forEach(function (formEl) {
      formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validateRequiredFields(formEl)) return;

        const msgType = formEl.getAttribute('data-demo-form');
        const feedbackEl = formEl.querySelector('.demo-form-feedback');
        let message = 'Thank you for contacting Seedistry. Your message has been received and our team will get back to you shortly.';
        if (msgType === 'bulk') {
          message = 'Your B2B bulk seed enquiry has been received. Our agronomic advisory team will contact you regarding lot availability and wholesale rates.';
        } else if (msgType === 'starter-kit') {
          message = 'Thank you for registering your interest in Seedistry Starter Kits. We will notify you once boxes are ready for dispatch.';
        } else if (msgType === 'newsletter') {
          message = 'Thank you for subscribing to Islamabad seasonal sowing alerts and seed release updates!';
        }

        if (feedbackEl) {
          feedbackEl.innerHTML = `<div class="notice-banner success" role="alert"><strong>Enquiry Received:</strong> ${Seedistry.escapeHtml(message)}</div>`;
        }
        Seedistry.showToast(message);
        formEl.reset();
      });
    });

    /* Demo Checkout Screen Logic */
    const checkoutForm = document.getElementById('demo-checkout-form');
    const checkoutSummaryMount = document.getElementById('checkout-summary-mount');
    const checkoutSubmitBtn = checkoutForm ? checkoutForm.querySelector('button[type="submit"]') : null;

    function renderCheckoutSummary() {
      if (!checkoutSummaryMount || !Seedistry.cart) return;
      const useSampleShipping = Seedistry.storage ? Seedistry.storage.get('seedistry_shipping_test_v1', false) : false;
      const details = Seedistry.cart.getDetailedCart(useSampleShipping);

      if (details.lines.length === 0) {
        checkoutSummaryMount.innerHTML = `
          <div class="notice-banner warn" style="margin: 0; padding: var(--space-4);">
            <p style="font-size: var(--text-sm); margin: 0;">
              <strong>Your cart is empty.</strong><br>
              Please <a href="shop.html" style="font-weight: 700;">browse seed varieties</a> and add packets before checking out.
            </p>
          </div>
        `;
        if (checkoutSubmitBtn) {
          checkoutSubmitBtn.disabled = true;
          checkoutSubmitBtn.classList.add('disabled');
          checkoutSubmitBtn.textContent = 'Your Cart is Empty — Add Seeds to Checkout';
        }
      } else {
        if (checkoutSubmitBtn) {
          checkoutSubmitBtn.disabled = false;
          checkoutSubmitBtn.classList.remove('disabled');
          checkoutSubmitBtn.textContent = 'Place Order (Confirm Dispatch)';
        }
        checkoutSummaryMount.innerHTML = details.lines.map(function (l) {
          return `<div class="summary-line">
            <span>${Seedistry.escapeHtml(l.product.name)} (${Seedistry.escapeHtml(l.variant.label)}) × ${l.qty}</span>
            <strong>${Seedistry.formatPKR(l.lineTotalPKR)}</strong>
          </div>`;
        }).join('') + `
          <div class="summary-line">
            <span>Islamabad Delivery</span>
            <strong>${Seedistry.escapeHtml(details.shippingStatus)}</strong>
          </div>
          <div class="summary-total">
            <span>${useSampleShipping ? 'Order Total' : 'Estimated Packet Subtotal'}</span>
            <span>${Seedistry.formatPKR(details.grandTotalPKR)}</span>
          </div>
        `;
      }
    }

    if (checkoutSummaryMount) {
      renderCheckoutSummary();
    }

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const items = Seedistry.cart ? Seedistry.cart.getItems() : [];
        if (items.length === 0) {
          Seedistry.showToast('Your cart is empty. Please add seed packets before checking out.');
          renderCheckoutSummary();
          return;
        }
        if (!validateRequiredFields(checkoutForm)) return;

        const resultBox = document.getElementById('checkout-completion-banner');
        const completionText = 'Order Placed Successfully! Thank you for ordering from Seedistry.';
        if (resultBox) {
          resultBox.innerHTML = `
            <div class="notice-banner success" role="alert" style="margin-top: var(--space-4);">
              <h3 style="margin-bottom: 4px;">${Seedistry.escapeHtml(completionText)}</h3>
              <p style="font-size: var(--text-sm);">Your order has been recorded for dispatch across Islamabad. A confirmation slip and dispatch schedule have been generated.</p>
            </div>
          `;
          resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        Seedistry.cart.clear();
        renderCheckoutSummary();
        Seedistry.showToast(completionText);
        checkoutForm.reset();
      });
    }
  });
})();
