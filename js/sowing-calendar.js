/* ==========================================================================
   Seedistry Islamabad Sowing Calendar Interface (js/sowing-calendar.js)
   Includes Month Selection, Category & Method Filters, Verification Badges,
   and Accessible Matrix + Text/List View Toggle
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  document.addEventListener('DOMContentLoaded', function () {
    const mount = document.getElementById('sowing-calendar-mount');
    if (!mount) return;

    let selectedMonth = 'All';
    let selectedCategory = 'All';
    let selectedMethod = 'All';
    let viewFormat = 'matrix'; // 'matrix' or 'list'

    const monthPillsMount = document.getElementById('calendar-month-pills');
    const catSelect = document.getElementById('calendar-category-filter');
    const methodSelect = document.getElementById('calendar-method-filter');
    const matrixViewBtn = document.getElementById('calendar-view-matrix');
    const listViewBtn = document.getElementById('calendar-view-list');

    function renderMonthPills() {
      if (!monthPillsMount) return;
      const allOpts = ['All'].concat(MONTHS);
      monthPillsMount.innerHTML = allOpts.map(function (m) {
        const active = m === selectedMonth;
        return `<button type="button" class="month-pill-btn ${active ? 'is-active' : ''}" data-month="${m}" aria-pressed="${active ? 'true' : 'false'}">
          ${m === 'All' ? 'All 12 Months' : m}
        </button>`;
      }).join('');

      monthPillsMount.querySelectorAll('.month-pill-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectedMonth = btn.getAttribute('data-month');
          renderMonthPills();
          renderCalendar();
        });
      });
    }

    function renderCalendar() {
      const products = (Seedistry.PRODUCTS || []).filter(function (p) {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (selectedMethod !== 'All') {
          const mLower = (p.sowingMethod || '').toLowerCase();
          if (selectedMethod === 'direct') {
            const isDirect = mLower.indexOf('direct') !== -1 ||
                             mLower.indexOf('broadcast') !== -1 ||
                             mLower.indexOf('drill') !== -1 ||
                             mLower.indexOf('line sowing') !== -1 ||
                             mLower.indexOf('rows') !== -1 ||
                             mLower.indexOf('seedbed') !== -1;
            if (!isDirect) return false;
          }
          if (selectedMethod === 'tray') {
            if (mLower.indexOf('direct sow only') !== -1) return false;
            const isTray = mLower.indexOf('tray') !== -1 ||
                           mLower.indexOf('surface') !== -1 ||
                           mLower.indexOf('nursery') !== -1 ||
                           mLower.indexOf('polybag') !== -1 ||
                           (mLower.indexOf('transplant') !== -1 && mLower.indexOf('do not transplant') === -1);
            if (!isTray) return false;
          }
        }
        if (selectedMonth !== 'All') {
          if (!Array.isArray(p.sowingMonths) || p.sowingMonths.indexOf(selectedMonth) === -1) return false;
        }
        return true;
      });

      if (products.length === 0) {
        mount.innerHTML = `
          <div class="notice-banner warn" style="text-align: center;">
            <h3>No Seed Entries Match This Calendar Filter</h3>
            <p>Try selecting "All 12 Months" or clearing the category/method filter.</p>
          </div>
        `;
        return;
      }

      if (viewFormat === 'list') {
        mount.innerHTML = `<div class="category-grid">` + products.map(function (p) {
          return `
            <article class="category-tile">
              <div>
                <span class="badge badge-sage">${Seedistry.escapeHtml(p.category)}</span>
                <span class="badge badge-forest" style="margin-left: 4px;">Optimal Window</span>
                <h3 style="font-size: var(--text-md); margin-top: 8px;">
                  <a href="product.html?slug=${encodeURIComponent(p.slug)}">${Seedistry.escapeHtml(p.name)}</a>
                </h3>
                <p style="font-size: var(--text-xs); color: var(--color-text-muted);">
                  <span class="urdu-text" style="font-size: 0.95rem; color: var(--color-leaf-dark);">${Seedistry.escapeHtml(p.urduName)}</span> (${Seedistry.escapeHtml(p.romanUrdu)})
                </p>
                <p style="font-size: var(--text-sm); margin-top: 6px;">
                  <strong>Sowing Months:</strong> ${p.sowingMonths ? Seedistry.escapeHtml(p.sowingMonths.join(', ')) : 'To be confirmed'}<br>
                  <strong>Method:</strong> ${Seedistry.escapeHtml(p.sowingMethod)}
                </p>
              </div>
              <div style="display: flex; gap: var(--space-2);">
                <a href="product.html?slug=${encodeURIComponent(p.slug)}" class="btn btn-sm btn-primary">View Seed</a>
                <a href="guide.html?slug=${encodeURIComponent(p.growingGuideSlug)}" class="btn btn-sm btn-secondary">Growing Guide</a>
              </div>
            </article>
          `;
        }).join('') + `</div>`;
        return;
      }

      /* Matrix Table View (Accessible with text symbols ✓ and — so color is never used alone) */
      const rowsHtml = products.map(function (p) {
        const monthCells = MONTHS.map(function (m) {
          const isSow = Array.isArray(p.sowingMonths) && p.sowingMonths.indexOf(m) !== -1;
          return `<td class="${isSow ? 'cell-sow-active' : ''}" aria-label="${m}: ${isSow ? 'Optimal sowing window' : 'Not primary sowing month'}">
            ${isSow ? '✓ Sow' : '—'}
          </td>`;
        }).join('');

        return `
          <tr>
            <td>
              <strong><a href="product.html?slug=${encodeURIComponent(p.slug)}">${Seedistry.escapeHtml(p.name)}</a></strong>
              <div style="font-size: 0.72rem; color: var(--color-text-muted);">
                <span class="urdu-text" style="color: var(--color-leaf-dark);">${Seedistry.escapeHtml(p.urduName)}</span> • ${Seedistry.escapeHtml(p.romanUrdu)}
              </div>
            </td>
            <td><span class="badge badge-sage">${Seedistry.escapeHtml(p.category.replace(' Seeds', ''))}</span></td>
            ${monthCells}
            <td><a href="guide.html?slug=${encodeURIComponent(p.growingGuideSlug)}" style="font-weight: 700;">Guide →</a></td>
          </tr>
        `;
      }).join('');

      mount.innerHTML = `
        <div class="calendar-table-wrap">
          <table class="calendar-matrix-table" aria-label="Islamabad Sowing Calendar Matrix">
            <thead>
              <tr>
                <th scope="col">Seed Variety</th>
                <th scope="col">Category</th>
                ${MONTHS.map(function (m) { return '<th scope="col">' + m + '</th>'; }).join('')}
                <th scope="col">Guide</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      `;
    }

    if (catSelect) catSelect.addEventListener('change', function () { selectedCategory = catSelect.value; renderCalendar(); });
    if (methodSelect) methodSelect.addEventListener('change', function () { selectedMethod = methodSelect.value; renderCalendar(); });
    if (matrixViewBtn && listViewBtn) {
      matrixViewBtn.setAttribute('aria-pressed', 'true');
      listViewBtn.setAttribute('aria-pressed', 'false');
      matrixViewBtn.addEventListener('click', function () {
        viewFormat = 'matrix';
        matrixViewBtn.classList.add('btn-primary');
        matrixViewBtn.classList.remove('btn-secondary');
        matrixViewBtn.setAttribute('aria-pressed', 'true');
        listViewBtn.classList.add('btn-secondary');
        listViewBtn.classList.remove('btn-primary');
        listViewBtn.setAttribute('aria-pressed', 'false');
        renderCalendar();
      });
      listViewBtn.addEventListener('click', function () {
        viewFormat = 'list';
        listViewBtn.classList.add('btn-primary');
        listViewBtn.classList.remove('btn-secondary');
        listViewBtn.setAttribute('aria-pressed', 'true');
        matrixViewBtn.classList.add('btn-secondary');
        matrixViewBtn.classList.remove('btn-primary');
        matrixViewBtn.setAttribute('aria-pressed', 'false');
        renderCalendar();
      });
    }

    renderMonthPills();
    renderCalendar();
  });
})();
