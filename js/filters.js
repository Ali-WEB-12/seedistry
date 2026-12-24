/* ==========================================================================
   Seedistry Shop Filtering, Sorting, URL State Sync & Load More (js/filters.js)
   Logic: OR within the same filter group, AND across distinct filter groups.
   Unknown/null growing data never counts as a silent verified match.
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};

  document.addEventListener('DOMContentLoaded', function () {
    const shopMount = document.getElementById('shop-products-grid');
    if (!shopMount) return;

    const PAGE_SIZE = 12;
    let visibleLimit = PAGE_SIZE;
    let viewMode = 'grid';

    const state = {
      q: '',
      categories: [],
      seasons: [],
      spaces: [],
      packFormat: [], // 'count' (Seed Count) or 'weight' (Gram/Kg Weight) — never mixed into one slider
      maxPrice: 1000,
      inStock: true,
      onSale: false,
      minRating: 0,
      sortBy: 'featured'
    };

    /* Helper debounce utility */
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

    /* Parse initial URL parameters */
    const params = new URLSearchParams(window.location.search);
    if (params.get('q')) state.q = params.get('q');
    if (params.get('category')) state.categories = params.getAll('category');
    if (params.get('season')) state.seasons = params.getAll('season');
    if (params.get('space')) state.spaces = params.getAll('space');
    if (params.get('packFormat')) state.packFormat = params.getAll('packFormat');
    if (params.get('maxPrice')) {
      const parsedP = parseInt(params.get('maxPrice'), 10);
      if (!isNaN(parsedP)) state.maxPrice = parsedP;
    }
    if (params.get('inStock') === '0') state.inStock = false;
    if (params.get('onSale') === '1') state.onSale = true;
    if (params.get('minRating')) {
      const parsedR = parseFloat(params.get('minRating'));
      if (!isNaN(parsedR)) state.minRating = parsedR;
    }
    if (params.get('sort')) state.sortBy = params.get('sort');

    function syncUrlFromState() {
      if (!window.history || !window.history.replaceState) return;
      try {
        const u = new URL(window.location.href);
        u.searchParams.delete('q');
        u.searchParams.delete('category');
        u.searchParams.delete('season');
        u.searchParams.delete('space');
        u.searchParams.delete('packFormat');
        u.searchParams.delete('maxPrice');
        u.searchParams.delete('inStock');
        u.searchParams.delete('onSale');
        u.searchParams.delete('minRating');
        u.searchParams.delete('sort');

        if (state.q) u.searchParams.set('q', state.q);
        state.categories.forEach(function (c) { u.searchParams.append('category', c); });
        state.seasons.forEach(function (s) { u.searchParams.append('season', s); });
        state.spaces.forEach(function (sp) { u.searchParams.append('space', sp); });
        state.packFormat.forEach(function (pf) { u.searchParams.append('packFormat', pf); });
        if (state.maxPrice < 1000) u.searchParams.set('maxPrice', String(state.maxPrice));
        if (!state.inStock) u.searchParams.set('inStock', '0');
        if (state.onSale) u.searchParams.set('onSale', '1');
        if (state.minRating > 0) u.searchParams.set('minRating', String(state.minRating));
        if (state.sortBy && state.sortBy !== 'featured') u.searchParams.set('sort', state.sortBy);

        const newSearch = u.searchParams.toString();
        const newUrl = u.pathname + (newSearch ? ('?' + newSearch) : '') + u.hash;
        window.history.replaceState(null, '', newUrl);
      } catch (err) {
        // file:// origin security restriction in some strict local browsers
      }
    }

    const searchInput = document.getElementById('shop-filter-search');
    const globalSearchInput = document.getElementById('global-search-input');
    if (searchInput && state.q) searchInput.value = state.q;
    if (globalSearchInput && state.q) globalSearchInput.value = state.q;

    function syncCheckboxesFromState() {
      document.querySelectorAll('[data-filter-group="category"]').forEach(function (cb) {
        cb.checked = state.categories.indexOf(cb.value) !== -1;
      });
      document.querySelectorAll('[data-filter-group="season"]').forEach(function (cb) {
        cb.checked = state.seasons.indexOf(cb.value) !== -1;
      });
      document.querySelectorAll('[data-filter-group="space"]').forEach(function (cb) {
        cb.checked = state.spaces.indexOf(cb.value) !== -1;
      });
      document.querySelectorAll('[data-filter-group="packFormat"]').forEach(function (cb) {
        cb.checked = state.packFormat.indexOf(cb.value) !== -1;
      });
      const priceInput = document.getElementById('shop-price-range');
      const priceVal = document.getElementById('shop-price-display');
      if (priceInput) priceInput.value = state.maxPrice;
      if (priceVal) priceVal.textContent = Seedistry.formatPKR(state.maxPrice);
      document.querySelectorAll('[data-filter-group="availability"]').forEach(function (cb) {
        if (cb.value === 'inStock') cb.checked = state.inStock;
        if (cb.value === 'onSale') cb.checked = state.onSale;
      });
      document.querySelectorAll('[data-filter-group="minRating"]').forEach(function (rb) {
        rb.checked = parseFloat(rb.value) === state.minRating;
      });
      const sortSel = document.getElementById('shop-sort-select');
      if (sortSel) sortSel.value = state.sortBy;
    }

    function applyFiltersAndSort() {
      let list = Seedistry.searchProducts(state.q);

      /* AND across groups, OR within each group */
      if (state.categories.length > 0) {
        list = list.filter(function (p) {
          return state.categories.indexOf(p.category) !== -1;
        });
      }

      if (state.seasons.length > 0) {
        list = list.filter(function (p) {
          if (!Array.isArray(p.seasons) || p.seasons.length === 0) return false;
          return p.seasons.some(function (s) { return state.seasons.indexOf(s) !== -1; });
        });
      }

      if (state.spaces.length > 0) {
        list = list.filter(function (p) {
          if (!Array.isArray(p.growingSpaces) || p.growingSpaces.length === 0) return false;
          return p.growingSpaces.some(function (sp) { return state.spaces.indexOf(sp) !== -1; });
        });
      }

      if (state.packFormat.length > 0) {
        list = list.filter(function (p) {
          return (p.packOptions || []).some(function (o) {
            return state.packFormat.indexOf(o.unitType) !== -1;
          });
        });
      }

      list = list.filter(function (p) {
        return p.price <= state.maxPrice;
      });

      if (state.inStock) {
        list = list.filter(function (p) {
          return (p.packOptions || []).some(function (o) { return (o.stock || 0) > 0; });
        });
      }

      if (state.onSale) {
        list = list.filter(function (p) {
          return Boolean(p.onSale);
        });
      }

      if (state.minRating > 0 && Seedistry.reviews && Seedistry.reviews.getProductStats) {
        list = list.filter(function (p) {
          const st = Seedistry.reviews.getProductStats(p.id);
          return st && Number(st.average) >= state.minRating;
        });
      }

      /* Stable sorting */
      list = list.slice().sort(function (a, b) {
        if (state.sortBy === 'price-asc') return a.price - b.price || a.name.localeCompare(b.name);
        if (state.sortBy === 'price-desc') return b.price - a.price || a.name.localeCompare(b.name);
        if (state.sortBy === 'name-asc') return a.name.localeCompare(b.name);
        if (state.sortBy === 'newest') return (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0) || a.name.localeCompare(b.name);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.id.localeCompare(b.id);
      });

      return list;
    }

    function renderActivePills() {
      const bar = document.getElementById('shop-active-filters');
      if (!bar) return;
      const pills = [];

      if (state.q) {
        pills.push({ type: 'q', val: state.q, label: 'Search: "' + state.q + '"' });
      }
      state.categories.forEach(function (c) { pills.push({ type: 'category', val: c, label: c }); });
      state.seasons.forEach(function (s) { pills.push({ type: 'season', val: s, label: 'Season: ' + s }); });
      state.spaces.forEach(function (sp) { pills.push({ type: 'space', val: sp, label: sp }); });
      state.packFormat.forEach(function (pf) {
        pills.push({ type: 'packFormat', val: pf, label: pf === 'count' ? 'Format: Seed Count' : 'Format: Weight (g/kg)' });
      });
      if (state.maxPrice < 1000) {
        pills.push({ type: 'price', val: state.maxPrice, label: 'Max Base Price: ' + Seedistry.formatPKR(state.maxPrice) });
      }
      if (state.onSale) {
        pills.push({ type: 'onSale', val: '1', label: 'On Sale' });
      }
      if (state.minRating > 0) {
        pills.push({ type: 'minRating', val: String(state.minRating), label: 'Rating: ' + state.minRating + '★ & up' });
      }

      const totalCatalog = (Seedistry.PRODUCTS || []).length;
      if (pills.length === 0) {
        bar.innerHTML = '<span style="font-size: var(--text-xs); color: var(--color-text-muted);">Showing all ' + totalCatalog + ' seed varieties across 5 categories.</span>';
        return;
      }

      bar.innerHTML = pills.map(function (p) {
        return `<button type="button" class="filter-chip" data-remove-type="${Seedistry.escapeHtml(p.type)}" data-remove-val="${Seedistry.escapeHtml(p.val)}">
          ${Seedistry.escapeHtml(p.label)} <span aria-hidden="true">×</span>
        </button>`;
      }).join('') + `<button type="button" class="btn btn-sm btn-secondary" id="clear-all-filters-btn">Clear All Filters</button>`;

      bar.querySelectorAll('.filter-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          const t = chip.getAttribute('data-remove-type');
          const v = chip.getAttribute('data-remove-val');
          if (t === 'q') {
            state.q = '';
            if (searchInput) searchInput.value = '';
            if (globalSearchInput) globalSearchInput.value = '';
          }
          if (t === 'category') state.categories = state.categories.filter(function (x) { return x !== v; });
          if (t === 'season') state.seasons = state.seasons.filter(function (x) { return x !== v; });
          if (t === 'space') state.spaces = state.spaces.filter(function (x) { return x !== v; });
          if (t === 'packFormat') state.packFormat = state.packFormat.filter(function (x) { return x !== v; });
          if (t === 'price') state.maxPrice = 1000;
          if (t === 'onSale') state.onSale = false;
          if (t === 'minRating') state.minRating = 0;
          syncCheckboxesFromState();
          updateView();
        });
      });

      const clearAll = document.getElementById('clear-all-filters-btn');
      if (clearAll) {
        clearAll.addEventListener('click', resetAllFilters);
      }
    }

    function resetAllFilters() {
      state.q = '';
      state.categories = [];
      state.seasons = [];
      state.spaces = [];
      state.packFormat = [];
      state.maxPrice = 1000;
      state.inStock = true;
      state.onSale = false;
      state.minRating = 0;
      state.sortBy = 'featured';
      visibleLimit = PAGE_SIZE;
      if (searchInput) searchInput.value = '';
      if (globalSearchInput) globalSearchInput.value = '';
      syncCheckboxesFromState();
      updateView();
    }

    function updateView() {
      const matched = applyFiltersAndSort();
      const topCount = document.getElementById('shop-result-count-top');
      const bottomCount = document.getElementById('shop-result-count-bottom');
      const loadMoreBtn = document.getElementById('shop-load-more-btn');
      const sliced = matched.slice(0, visibleLimit);

      const totalCatalog = (Seedistry.PRODUCTS || []).length;
      if (topCount) {
        topCount.textContent = 'Showing ' + sliced.length + ' of ' + matched.length + ' matching seed varieties (' + totalCatalog + ' total in catalogue)';
      }
      if (bottomCount) {
        bottomCount.textContent = 'Displaying ' + sliced.length + ' of ' + matched.length + ' matched seed products';
      }

      renderActivePills();
      syncUrlFromState();

      if (matched.length === 0) {
        shopMount.innerHTML = `
          <div class="notice-banner warn" style="grid-column: 1 / -1; text-align: center; padding: var(--space-8);">
            <h3>No Seed Varieties Match Your Current Filter Combination</h3>
            <p>Try broadening your price range, clearing one of the category or growing-space filters, or resetting all filters.</p>
            <button type="button" class="btn btn-primary" id="empty-reset-filters-btn" style="margin-top: var(--space-3);">Reset All Filters</button>
          </div>
        `;
        const resetEmptyBtn = document.getElementById('empty-reset-filters-btn');
        if (resetEmptyBtn) resetEmptyBtn.addEventListener('click', resetAllFilters);
        if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        return;
      }

      Seedistry.productUI.renderGrid(shopMount, sliced);
      if (loadMoreBtn) {
        loadMoreBtn.style.display = visibleLimit < matched.length ? 'inline-flex' : 'none';
      }
    }

    /* Bind filter inputs */
    if (searchInput) {
      searchInput.addEventListener('input', debounce(function () {
        state.q = searchInput.value;
        visibleLimit = PAGE_SIZE;
        updateView();
      }, 200));
    }

    document.querySelectorAll('[data-filter-group]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        const grp = cb.getAttribute('data-filter-group');
        const checkedVals = Array.from(document.querySelectorAll('[data-filter-group="' + grp + '"]:checked')).map(function (el) { return el.value; });
        if (grp === 'category') state.categories = checkedVals;
        if (grp === 'season') state.seasons = checkedVals;
        if (grp === 'space') state.spaces = checkedVals;
        if (grp === 'packFormat') state.packFormat = checkedVals;
        if (grp === 'availability') {
          state.inStock = checkedVals.indexOf('inStock') !== -1;
          state.onSale = checkedVals.indexOf('onSale') !== -1;
        }
        if (grp === 'minRating') {
          state.minRating = parseFloat(cb.value) || 0;
        }
        visibleLimit = PAGE_SIZE;
        updateView();
      });
    });

    const priceInput = document.getElementById('shop-price-range');
    const priceDisplay = document.getElementById('shop-price-display');
    if (priceInput) {
      const debouncedPriceUpdate = debounce(function () {
        visibleLimit = PAGE_SIZE;
        updateView();
      }, 150);

      priceInput.addEventListener('input', function () {
        state.maxPrice = parseInt(priceInput.value, 10) || 1000;
        if (priceDisplay) priceDisplay.textContent = Seedistry.formatPKR(state.maxPrice);
        debouncedPriceUpdate();
      });
    }

    const sortSel = document.getElementById('shop-sort-select');
    if (sortSel) {
      sortSel.addEventListener('change', function () {
        state.sortBy = sortSel.value;
        updateView();
      });
    }

    const loadMoreBtn = document.getElementById('shop-load-more-btn');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () {
        visibleLimit += PAGE_SIZE;
        updateView();
      });
    }

    const gridBtn = document.getElementById('view-toggle-grid');
    const listBtn = document.getElementById('view-toggle-list');
    if (gridBtn && listBtn) {
      gridBtn.addEventListener('click', function () {
        viewMode = 'grid';
        shopMount.classList.remove('list-view');
        gridBtn.classList.add('btn-primary');
        gridBtn.classList.remove('btn-secondary');
        listBtn.classList.add('btn-secondary');
        listBtn.classList.remove('btn-primary');
      });
      listBtn.addEventListener('click', function () {
        viewMode = 'list';
        shopMount.classList.add('list-view');
        listBtn.classList.add('btn-primary');
        listBtn.classList.remove('btn-secondary');
        gridBtn.classList.add('btn-secondary');
        gridBtn.classList.remove('btn-primary');
      });
    }

    /* Mobile filter drawer toggle */
    const mobileFilterBtn = document.getElementById('mobile-filter-drawer-btn');
    const mobileFilterClose = document.getElementById('mobile-filter-close-btn');
    const sidebar = document.getElementById('shop-filter-sidebar');
    const filterBackdrop = document.getElementById('filter-drawer-backdrop');

    function openFilterDrawer() {
      if (sidebar) sidebar.classList.add('is-open');
      if (filterBackdrop) filterBackdrop.classList.add('is-open');
      document.body.classList.add('drawer-open');
    }

    function closeFilterDrawer() {
      if (sidebar) sidebar.classList.remove('is-open');
      if (filterBackdrop) filterBackdrop.classList.remove('is-open');
      document.body.classList.remove('drawer-open');
    }

    if (mobileFilterBtn) {
      mobileFilterBtn.addEventListener('click', openFilterDrawer);
    }
    if (mobileFilterClose) {
      mobileFilterClose.addEventListener('click', closeFilterDrawer);
    }
    if (filterBackdrop) {
      filterBackdrop.addEventListener('click', closeFilterDrawer);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar && sidebar.classList.contains('is-open')) {
        closeFilterDrawer();
      }
    });

    syncCheckboxesFromState();
    updateView();
  });
})();
