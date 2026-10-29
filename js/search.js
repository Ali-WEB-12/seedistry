/* ==========================================================================
   Seedistry Multi-Field Search & Autocomplete Engine (js/search.js)
   Supports common name, botanical name, Urdu/Roman Urdu, SKU, category & tags
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};

  Seedistry.searchProducts = function (rawQuery) {
    const q = (rawQuery || '').trim().toLowerCase();
    const all = Seedistry.PRODUCTS || [];
    if (!q) return all.slice();

    const terms = q.split(/\s+/);
    const exactMatches = [];
    const partialMatches = [];

    all.forEach(function (p) {
      const titleLower = p.name.toLowerCase();
      const romanLower = (p.romanUrdu || '').toLowerCase();
      const skuLower = p.sku.toLowerCase();
      const haystack = [
        p.name,
        p.botanicalName,
        p.urduName,
        p.romanUrdu,
        p.sku,
        p.category,
        (p.tags || []).join(' '),
        (p.growingSpaces || []).join(' '),
        (p.seasons || []).join(' ')
      ].join(' ').toLowerCase();

      const allTermsPresent = terms.every(function (t) { return haystack.indexOf(t) !== -1; });
      if (!allTermsPresent) return;

      if (titleLower === q || romanLower === q || skuLower === q || titleLower.indexOf(q) === 0) {
        exactMatches.push(p);
      } else {
        partialMatches.push(p);
      }
    });

    return exactMatches.concat(partialMatches);
  };

  document.addEventListener('DOMContentLoaded', function () {
    const input = document.getElementById('global-search-input');
    const dropdown = document.getElementById('global-search-suggestions');
    if (!input || !dropdown) return;

    function debounce(fn, delay) {
      let timer = null;
      return function () {
        const ctx = this;
        const args = arguments;
        clearTimeout(timer);
        timer = setTimeout(function () {
          fn.apply(ctx, args);
        }, delay);
      };
    }

    input.addEventListener('input', debounce(function () {
      const q = input.value.trim();
      if (q.length < 2) {
        dropdown.classList.remove('is-open');
        dropdown.innerHTML = '';
        return;
      }
      const matches = Seedistry.searchProducts(q).slice(0, 6);
      if (matches.length === 0) {
        dropdown.innerHTML = `<div class="suggestion-item"><span>No seeds matched "${Seedistry.escapeHtml(q)}"</span></div>`;
        dropdown.classList.add('is-open');
        return;
      }
      dropdown.innerHTML = matches.map(function (p) {
        return `
          <a href="product.html?slug=${encodeURIComponent(p.slug)}" class="suggestion-item" role="option">
            <div>
              <strong>${Seedistry.escapeHtml(p.name)}</strong>
              <span style="font-size: var(--text-xs); color: var(--color-text-muted); display: block;">
                <em>${Seedistry.escapeHtml(p.botanicalName)}</em> • ${Seedistry.escapeHtml(p.romanUrdu)} • ${Seedistry.escapeHtml(p.category)}
              </span>
            </div>
            <span class="badge badge-sage">${Seedistry.formatPKR(p.price)}</span>
          </a>
        `;
      }).join('') + `
        <a href="shop.html?q=${encodeURIComponent(q)}" class="suggestion-item" style="background: var(--color-bg-stone); font-weight: 700;">
          <span>View all search results for "${Seedistry.escapeHtml(q)}" →</span>
        </a>
      `;
      dropdown.classList.add('is-open');
    }, 150));

    document.addEventListener('click', function (e) {
      if (!input.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.remove('is-open');
      }
    });
  });
})();
