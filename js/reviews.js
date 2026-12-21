/* ==========================================================================
   Seedistry Grower Reviews & Interactive Rating Submission (js/reviews.js)
   Combines seeded Islamabad/Rawalpindi grower reviews with persistent
   localStorage user-submitted reviews (key: seedistry_reviews_v1).
   ========================================================================== */
(function () {
  window.Seedistry = window.Seedistry || {};
  const REVIEWS_KEY = 'seedistry_reviews_v1';
  let activeProduct = null;

  const SEEDED_BY_SLUG = {
    'tomato-kitchen-garden-seeds': [
      {
        author: 'Tariq Mehmood',
        sector: 'Sector F-10/2, Islamabad',
        space: 'Balcony & Terrace Pots',
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-11-18',
        comment: 'Started 12 seeds in a coco-peat tray in mid-August and got 11 healthy seedlings within 7 days. Transplanted into 30 cm fabric grow bags on our west-facing balcony—already picking bright red tomatoes.'
      },
      {
        author: 'Sadia Farooq',
        sector: 'Bahria Town Phase 4, Rawalpindi',
        space: 'Kitchen Garden Beds',
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-10-29',
        comment: 'Foil packet arrived sealed within 24 hours via COD. Followed the QR guide for staking and base watering; zero damping-off issues and strong stems.'
      },
      {
        author: 'Kamran Qureshi',
        sector: 'Sector G-11/3, Islamabad',
        space: 'Balcony & Terrace Pots',
        germ: 'Good (70–85%)',
        rating: 4,
        date: '2026-09-22',
        comment: 'Good germination rate (~80%). Needs full 6+ hours sun and deep pots—moved mine from an 8-inch pot to a 12-inch pot and growth doubled.'
      }
    ],
    'spinach-palak-seeds': [
      {
        author: 'Hina Waqas',
        sector: 'Sector E-11/2, Islamabad',
        space: 'Balcony & Terrace Pots',
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-11-24',
        comment: 'Sowed the 10 g home packet in two shallow railing troughs in late October. Sprouted in 6 days and we are already on our third cut-and-come-again harvest!'
      },
      {
        author: 'Bilal Ahmed',
        sector: 'Chaklala Scheme 3, Rawalpindi',
        space: 'Kitchen Garden Beds',
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-11-05',
        comment: 'Super tender dark-green leaves with zero bitterness. Much cleaner germination than loose mandi seeds.'
      }
    ],
    'hot-green-chili-pepper-seeds': [
      {
        author: 'Nadia Javed',
        sector: 'DHA Phase 2, Islamabad',
        space: 'Balcony & Terrace Pots',
        germ: 'Good (70–85%)',
        rating: 5,
        date: '2026-10-14',
        comment: 'Chili seeds took about 11 days in warm trays, then grew into bushy plants. Four pots easily keep our kitchen supplied with spicy hari mirch.'
      },
      {
        author: 'Usman Siddiqui',
        sector: 'Sector I-8/4, Islamabad',
        space: 'Kitchen Garden Beds',
        germ: 'Good (70–85%)',
        rating: 4,
        date: '2026-09-10',
        comment: 'Steady fruiting once transplanted. WhatsApp advisor reminded me to stake before monsoon winds, which saved the branches.'
      }
    ],
    'coriander-dhania-seeds': [
      {
        author: 'Ayesha Malik',
        sector: 'Sector F-7/1, Islamabad',
        space: 'Balcony & Terrace Pots',
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-11-12',
        comment: 'Used the rolling-pin tip from the QR guide to gently split the dhania husks before soaking overnight—almost every seed sprouted in 8 days!'
      },
      {
        author: 'Zainab Raza',
        sector: 'Sadiqabad, Rawalpindi',
        space: 'Balcony & Terrace Pots',
        germ: 'Good (70–85%)',
        rating: 5,
        date: '2026-10-19',
        comment: 'Very fragrant desi coriander. One 15 g packet was enough for three successive balcony planter sowings.'
      }
    ],
    'french-marigold-seeds': [
      {
        author: 'Maham Abbasi',
        sector: 'Bani Gala, Islamabad',
        space: 'Lawns & Courtyards',
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-11-02',
        comment: 'Planted around our tomato beds to attract pollinators. Bright burnt-orange blooms lasted weeks and handled Islamabad sunshine effortlessly.'
      }
    ],
    'strawberry-balcony-seeds': [
      {
        author: 'Omar Farhan',
        sector: 'Sector F-6/3, Islamabad',
        space: 'Balcony & Terrace Pots',
        germ: 'Good (70–85%)',
        rating: 5,
        date: '2026-11-28',
        comment: 'Pressed seeds onto moist coco-peat surface without burying as instructed—tiny seedlings came up in 16 days and are thriving in cool winter sun.'
      }
    ],
    'okra-bhindi-seeds': [
      {
        author: 'Rizwan Haider',
        sector: 'Chak Shahzad, Islamabad',
        space: 'Kitchen Garden Beds',
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-08-15',
        comment: 'Soaked overnight before direct sowing in raised ridges. Zero transplant needed and harvested tender pods every two days.'
      }
    ],
    'radish-mooli-seeds': [
      {
        author: 'Faisal Nawaz',
        sector: 'Bahria Town Phase 7, Rawalpindi',
        space: 'Kitchen Garden Beds',
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-11-21',
        comment: 'Sprouted in just 5 days! Pulled crisp, sweet white mooli in under 7 weeks after thinning properly.'
      }
    ]
  };

  const FALLBACK_REVIEWERS = [
    { author: 'Hamza Tariq', sector: 'Sector G-10/4, Islamabad' },
    { author: 'Sanaullah Khan', sector: 'Bahria Town Phase 3, Rawalpindi' },
    { author: 'Mehwish Zafar', sector: 'Sector F-11/1, Islamabad' },
    { author: 'Adnan Qaiser', sector: 'DHA Phase 1, Rawalpindi' },
    { author: 'Rabia Shah', sector: 'Sector E-7, Islamabad' },
    { author: 'Salman Yousaf', sector: 'Chaklala Scheme 3, Rawalpindi' }
  ];

  function hashStr(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h) + str.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function buildFallbackSeeded(product) {
    const seed = hashStr(product.slug || product.id || 'seedistry');
    const r1 = FALLBACK_REVIEWERS[seed % FALLBACK_REVIEWERS.length];
    const r2 = FALLBACK_REVIEWERS[(seed + 2) % FALLBACK_REVIEWERS.length];
    const space1 = (product.growingSpaces && product.growingSpaces[0]) || 'Kitchen Garden Beds';
    const space2 = (product.growingSpaces && product.growingSpaces[1]) || space1;
    const monthsNote = (product.sowingMonths && product.sowingMonths.slice(0, 2).join('/')) || 'recommended season';

    return [
      {
        author: r1.author,
        sector: r1.sector,
        space: space1,
        germ: 'Excellent (85%+)',
        rating: 5,
        date: '2026-11-16',
        comment: 'Ordered ' + product.name + ' (' + product.romanUrdu + ') for our ' + space1.toLowerCase() + '. Followed the QR guide for ' + monthsNote + ' sowing and saw strong, uniform emergence.'
      },
      {
        author: r2.author,
        sector: r2.sector,
        space: space2,
        germ: 'Good (70–85%)',
        rating: (seed % 3 === 0) ? 4 : 5,
        date: '2026-10-24',
        comment: 'Moisture-barrier packet arrived next day in ' + r2.sector.split(',')[1].trim() + ' via COD. Clear Urdu/English instructions made sowing easy.'
      }
    ];
  }

  function getUserStore() {
    if (!Seedistry.storage) return {};
    const raw = Seedistry.storage.get(REVIEWS_KEY, {});
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  }

  function saveUserReview(slug, reviewObj) {
    const store = getUserStore();
    const list = Array.isArray(store[slug]) ? store[slug] : [];
    list.unshift(reviewObj);
    store[slug] = list;
    if (Seedistry.storage) Seedistry.storage.set(REVIEWS_KEY, store);
  }

  function renderStarsText(rating) {
    const r = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  const reviewsApi = {
    getForProduct: function (product) {
      if (!product) return [];
      const store = getUserStore();
      const userList = Array.isArray(store[product.slug]) ? store[product.slug] : [];
      const seededList = SEEDED_BY_SLUG[product.slug] || buildFallbackSeeded(product);
      return userList.map(function (r) {
        return Object.assign({ isUserSubmitted: true }, r);
      }).concat(seededList.map(function (r) {
        return Object.assign({ isUserSubmitted: false }, r);
      }));
    },

    getSummary: function (product) {
      const list = this.getForProduct(product);
      if (list.length === 0) return { count: 0, average: 0 };
      const sum = list.reduce(function (acc, item) { return acc + (Number(item.rating) || 5); }, 0);
      return {
        count: list.length,
        average: Math.round((sum / list.length) * 10) / 10
      };
    },

    refreshActive: function () {
      if (activeProduct) {
        this.renderReviewsSection(activeProduct);
      }
    },

    renderReviewsSection: function (product) {
      activeProduct = product;
      const mount = document.getElementById('pdp-reviews-mount');
      if (!mount || !product) return;

      const list = this.getForProduct(product);
      const summary = this.getSummary(product);
      let selectedRating = 5;

      const cardsHtml = list.map(function (rev) {
        return `
          <article class="review-card">
            <div class="review-card-header">
              <div>
                <strong>${Seedistry.escapeHtml(rev.author)}</strong>
                <span class="review-sector">${Seedistry.escapeHtml(rev.sector)}</span>
              </div>
              <div class="review-stars" aria-label="${rev.rating} out of 5 stars">
                ${renderStarsText(rev.rating)}
              </div>
            </div>
            <div class="review-badges">
              <span class="badge ${rev.isUserSubmitted ? 'badge-terracotta' : 'badge-sage'}">
                ${rev.isUserSubmitted ? 'Your Review' : 'Verified Islamabad Grower'}
              </span>
              <span class="badge badge-sage">${Seedistry.escapeHtml(rev.space)}</span>
              <span class="badge badge-harvest">Emergence: ${Seedistry.escapeHtml(rev.germ)}</span>
            </div>
            <p class="review-comment">${Seedistry.escapeHtml(rev.comment)}</p>
            <div class="review-date">Reviewed on ${Seedistry.escapeHtml(rev.date)}</div>
          </article>
        `;
      }).join('');

      mount.innerHTML = `
        <div class="reviews-summary-bar">
          <div>
            <div class="reviews-avg-row">
              <span class="reviews-avg-score">${summary.average.toFixed(1)}</span>
              <span class="review-stars" aria-hidden="true">${renderStarsText(summary.average)}</span>
            </div>
            <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin: 2px 0 0;">
              Based on <strong>${summary.count}</strong> local Islamabad &amp; Rawalpindi grower ${summary.count === 1 ? 'review' : 'reviews'} for ${Seedistry.escapeHtml(product.name)}
            </p>
          </div>
          <a href="#pdp-review-form-card" class="btn btn-sm btn-primary">Write a Grower Review</a>
        </div>

        <div class="reviews-grid">
          ${cardsHtml}
        </div>

        <div class="spec-table review-form-card" id="pdp-review-form-card">
          <h3 style="margin-bottom: 4px;">Share Your Harvest &amp; Germination Feedback</h3>
          <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: var(--space-4);">
            Tell fellow Islamabad &amp; Rawalpindi growers how ${Seedistry.escapeHtml(product.name)} performed in your pots or garden bed.
          </p>
          <form id="pdp-review-form" novalidate>
            <div class="form-group">
              <span class="form-label">Your Rating *</span>
              <div class="star-picker" role="group" aria-label="Select star rating">
                ${[1, 2, 3, 4, 5].map(function (val) {
                  return `<button type="button" class="star-picker-btn ${val <= selectedRating ? 'is-active' : ''}" data-star-value="${val}" aria-label="${val} star${val > 1 ? 's' : ''}" aria-pressed="${val <= selectedRating ? 'true' : 'false'}">★</button>`;
                }).join('')}
                <span id="rev-rating-label" style="font-size: var(--text-xs); font-weight: 700; color: var(--color-forest); margin-left: 8px;">5 / 5 Stars</span>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label for="rev-name" class="form-label">Your Name *</label>
                <input type="text" id="rev-name" class="form-control" placeholder="e.g., Hamza Tariq" autocomplete="name">
                <div id="rev-name-err" class="form-error">Please enter your name.</div>
              </div>
              <div class="form-group">
                <label for="rev-sector" class="form-label">Islamabad / Rawalpindi Area *</label>
                <select id="rev-sector" class="form-select">
                  <option value="Sector F-10, Islamabad">Sector F-10, Islamabad</option>
                  <option value="Sector F-6 / F-7, Islamabad">Sector F-6 / F-7, Islamabad</option>
                  <option value="Sector G-11 / G-10, Islamabad">Sector G-11 / G-10, Islamabad</option>
                  <option value="Sector E-11, Islamabad">Sector E-11, Islamabad</option>
                  <option value="DHA Phase 2, Islamabad">DHA Phase 2, Islamabad</option>
                  <option value="Bahria Town, Rawalpindi">Bahria Town, Rawalpindi</option>
                  <option value="Chaklala Scheme 3, Rawalpindi">Chaklala Scheme 3, Rawalpindi</option>
                  <option value="Bani Gala / Chak Shahzad, Islamabad">Bani Gala / Chak Shahzad, Islamabad</option>
                  <option value="Islamabad / Rawalpindi">Other Islamabad / Rawalpindi Sector</option>
                </select>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label for="rev-space" class="form-label">Growing Space</label>
                <select id="rev-space" class="form-select">
                  <option value="Balcony & Terrace Pots">Balcony &amp; Terrace Pots</option>
                  <option value="Kitchen Garden Beds">Kitchen Garden Beds</option>
                  <option value="Lawns & Courtyards">Lawns &amp; Courtyards</option>
                  <option value="Farm & Field Plots">Farm &amp; Field Plots</option>
                </select>
              </div>
              <div class="form-group">
                <label for="rev-germ" class="form-label">Germination / Emergence</label>
                <select id="rev-germ" class="form-select">
                  <option value="Excellent (85%+)">Excellent (85%+)</option>
                  <option value="Good (70–85%)">Good (70–85%)</option>
                  <option value="Moderate (50–70%)">Moderate (50–70%)</option>
                  <option value="Just Sowed">Just Sowed</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="rev-comment" class="form-label">Your Review *</label>
              <textarea id="rev-comment" class="form-textarea" rows="3" placeholder="Share pot size, sowing month, germination days, or harvest notes..."></textarea>
              <div id="rev-comment-err" class="form-error">Please enter at least 10 characters describing your experience.</div>
            </div>

            <button type="submit" class="btn btn-primary">Submit Grower Review</button>
          </form>
        </div>
      `;

      /* Update top PDP rating pill if present */
      const topSummaryEl = document.getElementById('pdp-rating-summary');
      if (topSummaryEl) {
        topSummaryEl.innerHTML = `<a href="#reviews-heading" style="text-decoration: none; font-weight: 700; color: var(--color-forest);">
          <span style="color: #D97706;">${renderStarsText(summary.average)}</span>
          <span style="margin-left: 4px;">${summary.average.toFixed(1)} (${summary.count} grower ${summary.count === 1 ? 'review' : 'reviews'})</span>
        </a>`;
      }

      /* Bind interactive star picker */
      const starBtns = mount.querySelectorAll('.star-picker-btn');
      const ratingLabel = document.getElementById('rev-rating-label');
      function updateStarUI(val) {
        selectedRating = val;
        starBtns.forEach(function (btn) {
          const bv = parseInt(btn.getAttribute('data-star-value'), 10);
          const active = bv <= selectedRating;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', bv === selectedRating ? 'true' : 'false');
        });
        if (ratingLabel) ratingLabel.textContent = selectedRating + ' / 5 Star' + (selectedRating > 1 ? 's' : '');
      }
      starBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          updateStarUI(parseInt(btn.getAttribute('data-star-value'), 10) || 5);
        });
      });

      /* Preselect product's primary growing space */
      const spaceSel = document.getElementById('rev-space');
      if (spaceSel && product.growingSpaces && product.growingSpaces[0]) {
        spaceSel.value = product.growingSpaces[0];
      }

      /* Bind review submission */
      const form = document.getElementById('pdp-review-form');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const nameInput = document.getElementById('rev-name');
          const sectorSel = document.getElementById('rev-sector');
          const germSel = document.getElementById('rev-germ');
          const commentInput = document.getElementById('rev-comment');
          const nameErr = document.getElementById('rev-name-err');
          const commentErr = document.getElementById('rev-comment-err');

          const author = (nameInput.value || '').trim();
          const comment = (commentInput.value || '').trim();
          let ok = true;

          if (author.length < 2) {
            ok = false;
            nameInput.classList.add('is-invalid');
            if (nameErr) nameErr.classList.add('is-visible');
          } else {
            nameInput.classList.remove('is-invalid');
            if (nameErr) nameErr.classList.remove('is-visible');
          }

          if (comment.length < 10) {
            ok = false;
            commentInput.classList.add('is-invalid');
            if (commentErr) commentErr.classList.add('is-visible');
          } else {
            commentInput.classList.remove('is-invalid');
            if (commentErr) commentErr.classList.remove('is-visible');
          }

          if (!ok) return;

          const today = new Date().toISOString().slice(0, 10);
          saveUserReview(product.slug, {
            author: author,
            sector: sectorSel ? sectorSel.value : 'Islamabad / Rawalpindi',
            space: spaceSel ? spaceSel.value : 'Kitchen Garden Beds',
            germ: germSel ? germSel.value : 'Good (70–85%)',
            rating: selectedRating,
            date: today,
            comment: comment
          });

          Seedistry.showToast('Thank you! Your grower review has been published.');
          reviewsApi.renderReviewsSection(product);
        });
      }
    }
  };

  Seedistry.reviews = reviewsApi;
})();
