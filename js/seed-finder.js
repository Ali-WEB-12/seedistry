/* ==========================================================================
   Seedistry Interactive Seed Finder Tool (js/seed-finder.js)
   Matches Growing Space, Season/Month, Sun Exposure, Category, Experience,
   and Budget (PKR). Never forces recommendations on missing/null data.
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('seed-finder-form');
    const resultsMount = document.getElementById('seed-finder-results');
    const resetBtn = document.getElementById('seed-finder-reset');
    if (!form || !resultsMount) return;

    function runFinder() {
      const space = document.getElementById('finder-space').value;
      const season = document.getElementById('finder-season').value;
      const sun = document.getElementById('finder-sun').value;
      const category = document.getElementById('finder-category').value;
      const experience = document.getElementById('finder-experience').value;
      const maxBudget = parseInt(document.getElementById('finder-budget').value, 10) || 1000;

      const matched = [];

      (Seedistry.PRODUCTS || []).forEach(function (p) {
        const reasons = [];

        /* 1. Growing Space check (never match if null/missing) */
        if (space !== 'Any') {
          if (!Array.isArray(p.growingSpaces) || p.growingSpaces.indexOf(space) === -1) return;
          reasons.push('Fits ' + space);
        } else {
          reasons.push('Supports ' + (p.growingSpaces[0] || 'garden spaces'));
        }

        /* 2. Season check (never match if null/missing) */
        if (season !== 'Any') {
          if (!Array.isArray(p.seasons) || p.seasons.indexOf(season) === -1) return;
          reasons.push('Suited to ' + season + ' window (' + (p.sowingMonths ? p.sowingMonths.join(', ') : '') + ')');
        }

        /* 3. Sun Exposure check */
        if (sun !== 'Any') {
          if (!p.sunRequirements) return;
          if (sun === 'Partial' && p.sunRequirements.toLowerCase().indexOf('partial') === -1) return;
          if (sun === 'Full' && p.sunRequirements.toLowerCase().indexOf('full') === -1) return;
          reasons.push('Matches ' + p.sunRequirements);
        }

        /* 4. Category Interest check */
        if (category !== 'Any') {
          if (p.category !== category) return;
          reasons.push('In ' + p.category);
        }

        /* 5. Experience Level check */
        if (experience !== 'Any') {
          if (!p.experienceLevel || p.experienceLevel !== experience) return;
          reasons.push(p.experienceLevel + '-friendly sowing habit');
        }

        /* 6. Budget check */
        const affordableOpts = (p.packOptions || []).filter(function (o) { return o.price <= maxBudget; });
        if (affordableOpts.length === 0) return;
        reasons.push('Packet available at ' + Seedistry.formatPKR(affordableOpts[0].price) + ' (within ' + Seedistry.formatPKR(maxBudget) + ' budget)');

        matched.push({ product: p, reasons: reasons });
      });

      if (matched.length === 0) {
        resultsMount.innerHTML = `
          <div class="notice-banner warn" style="text-align: center; padding: var(--space-8);">
            <h3>No Verified Matches for This Exact Combination</h3>
            <p>We do not force recommendations when growing data does not match your criteria. Try setting Experience Level or Sun Exposure to "Any", or increasing your packet budget.</p>
          </div>
        `;
        return;
      }

      resultsMount.innerHTML = `
        <div class="notice-banner success">
          <strong>Found ${matched.length} Matching Seed Varieties:</strong> Each card below explains why the seed matched your selected planning criteria. Remember that recommendations are planning aids, not a guarantee of germination or harvest.
        </div>
        <div class="category-grid">
          ${matched.map(function (item) {
            const p = item.product;
            return `
              <article class="category-tile" style="justify-content: flex-start;">
                <div style="display: flex; gap: var(--space-3); align-items: center;">
                  <img src="${Seedistry.escapeHtml(p.images[0].url)}" alt="${Seedistry.escapeHtml(p.name)}" width="72" height="90" style="border-radius: var(--radius-sm); flex-shrink: 0;">
                  <div>
                    <span class="badge badge-sage">${Seedistry.escapeHtml(p.category)}</span>
                    <h3 style="font-size: var(--text-md); margin-top: 4px;">
                      <a href="product.html?slug=${encodeURIComponent(p.slug)}">${Seedistry.escapeHtml(p.name)}</a>
                    </h3>
                    <div style="font-size: var(--text-xs); color: var(--color-text-muted);">
                      <span class="urdu-text" style="font-size: 0.92rem; color: var(--color-leaf-dark);">${Seedistry.escapeHtml(p.urduName)}</span> (${Seedistry.escapeHtml(p.romanUrdu)}) • From <strong>${Seedistry.formatPKR(p.price)}</strong>
                    </div>
                  </div>
                </div>
                <div style="background: var(--color-bg-stone); padding: var(--space-3); border-radius: var(--radius-sm); font-size: var(--text-xs);">
                  <strong style="color: var(--color-forest); display: block; margin-bottom: 4px;">Why this seed matched:</strong>
                  <ul style="margin: 0; padding-left: 1.1rem;">
                    ${item.reasons.map(function (r) { return '<li>' + Seedistry.escapeHtml(r) + '</li>'; }).join('')}
                  </ul>
                </div>
                <div style="display: flex; gap: var(--space-2); margin-top: auto;">
                  <a href="product.html?slug=${encodeURIComponent(p.slug)}" class="btn btn-sm btn-primary" style="flex: 1;">View Seed Packet</a>
                  <a href="guide.html?slug=${encodeURIComponent(p.growingGuideSlug)}" class="btn btn-sm btn-secondary">Growing Guide</a>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      runFinder();
    });
    form.addEventListener('change', runFinder);
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        runFinder();
      });
    }

    runFinder();
  });
})();
