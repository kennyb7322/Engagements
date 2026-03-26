/* ============================================================
   Engagements Hub - Main JavaScript
   ============================================================ */

(function () {
  'use strict';

  /* ---- Search + Filter ---- */
  function initSearch() {
    var input = document.getElementById('searchInput');
    var cards = document.querySelectorAll('[data-searchable]');
    var statsEl = document.getElementById('visibleCount');
    var emptyEl = document.getElementById('emptyState');

    if (!input) return;

    function applySearch() {
      var term = input.value.toLowerCase().trim();
      var activeTag = document.querySelector('.filter-tag.active');
      var activeCategory = activeTag ? activeTag.dataset.category : 'all';
      var visible = 0;

      cards.forEach(function (card) {
        var text = card.textContent.toLowerCase();
        var category = card.dataset.category || '';
        var matchSearch = !term || text.includes(term);
        var matchCategory = activeCategory === 'all' || category === activeCategory;
        if (matchSearch && matchCategory) {
          card.classList.remove('hidden');
          visible++;
        } else {
          card.classList.add('hidden');
        }
      });

      if (statsEl) statsEl.textContent = visible;
      if (emptyEl) {
        emptyEl.classList.toggle('hidden', visible > 0);
      }
    }

    input.addEventListener('input', applySearch);

    /* Filter tags */
    document.querySelectorAll('.filter-tag').forEach(function (tag) {
      tag.addEventListener('click', function () {
        document.querySelectorAll('.filter-tag').forEach(function (t) {
          t.classList.remove('active');
        });
        tag.classList.add('active');
        applySearch();
      });
    });
  }

  /* ---- Animated bar chart ---- */
  function initCharts() {
    document.querySelectorAll('.chart-bars').forEach(function (container) {
      var bars = container.querySelectorAll('.bar');
      bars.forEach(function (bar) {
        var h = bar.dataset.height || '50';
        bar.style.height = '0%';
        setTimeout(function () {
          bar.style.transition = 'height 0.7s ease';
          bar.style.height = h + '%';
        }, 100);
      });
    });
  }

  /* ---- Progress bars animation ---- */
  function initProgress() {
    document.querySelectorAll('.progress-fill').forEach(function (fill) {
      var target = fill.dataset.width || '50';
      fill.style.width = '0%';
      setTimeout(function () {
        fill.style.transition = 'width 0.9s ease';
        fill.style.width = target + '%';
      }, 150);
    });
  }

  /* ---- Highlight active breadcrumb ---- */
  function initBreadcrumb() {
    // nothing needed; already static HTML
  }

  /* ---- Init on DOM ready ---- */
  document.addEventListener('DOMContentLoaded', function () {
    initSearch();
    initCharts();
    initProgress();
    initBreadcrumb();
  });
})();
