/* ==========================================================================
   Shared Interactive Logic — Academic Portfolio
   Features: Mobile Drawer, Smooth Back-to-Top, Publication Accordions &
   Filters, Timeline Filters, Copy Helpers, Inquiry Form Feedback
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Utility: Subtle Toast ---------- */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById('site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  /* ---------- Mobile Top Drawer Navigation ---------- */
  function initMobileDrawer() {
    const toggle = document.getElementById('menu-toggle');
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('drawer-backdrop');
    if (!toggle || !sidebar || !backdrop) return;

    const labelSpan = toggle.querySelector('[data-menu-label]');
    const iconMenu = toggle.querySelector('[data-icon-open]');
    const iconClose = toggle.querySelector('[data-icon-close]');

    function setOpen(open) {
      sidebar.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (labelSpan) labelSpan.textContent = open ? 'Close' : 'Menu';
      if (iconMenu) iconMenu.style.display = open ? 'none' : 'block';
      if (iconClose) iconClose.style.display = open ? 'block' : 'none';
      document.body.style.overflow = open && window.innerWidth <= 960 ? 'hidden' : '';
    }

    toggle.addEventListener('click', function () {
      const isOpen = sidebar.classList.contains('is-open');
      setOpen(!isOpen);
    });

    backdrop.addEventListener('click', function () {
      setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sidebar.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && sidebar.classList.contains('is-open')) {
        setOpen(false);
      }
    });

    sidebar.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 960) {
          setOpen(false);
        }
      });
    });
  }

  /* ---------- Smooth Back to Top Button ---------- */
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    function updateVisibility() {
      const shouldShow = window.scrollY > 260;
      btn.classList.toggle('is-visible', shouldShow);
    }

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });

    btn.addEventListener('click', function () {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
    });
  }

  /* ---------- Publications Accordion, Filter & Search ---------- */
  function initPublications() {
    const items = Array.from(document.querySelectorAll('.accordion-item'));
    if (!items.length) return;

    const groups = Array.from(document.querySelectorAll('.pub-group'));
    const filterButtons = Array.from(document.querySelectorAll('[data-pub-filter]'));
    const searchInput = document.getElementById('pub-search');
    const countEl = document.getElementById('pub-count');
    const emptyState = document.getElementById('pub-empty');
    const expandAllBtn = document.getElementById('expand-all');
    const collapseAllBtn = document.getElementById('collapse-all');

    let activeCategory = 'all';

    function setItemExpanded(item, expanded) {
      const trigger = item.querySelector('.accordion-trigger');
      const panel = item.querySelector('.accordion-panel');
      item.classList.toggle('is-open', expanded);
      if (trigger) trigger.setAttribute('aria-expanded', String(expanded));
      if (panel) panel.setAttribute('aria-hidden', String(!expanded));
    }

    items.forEach(function (item) {
      const trigger = item.querySelector('.accordion-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', function () {
        const isOpen = item.classList.contains('is-open');
        setItemExpanded(item, !isOpen);
      });
    });

    function applyFilters() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visibleTotal = 0;

      groups.forEach(function (group) {
        const groupCat = group.getAttribute('data-category');
        const groupItems = Array.from(group.querySelectorAll('.accordion-item'));
        let visibleInGroup = 0;

        groupItems.forEach(function (item) {
          const matchesCat = activeCategory === 'all' || groupCat === activeCategory;
          const haystack = (item.textContent || '').toLowerCase();
          const matchesSearch = !query || haystack.indexOf(query) !== -1;
          const show = matchesCat && matchesSearch;
          item.classList.toggle('is-hidden', !show);
          if (show) {
            visibleInGroup += 1;
            visibleTotal += 1;
          }
        });

        group.classList.toggle('is-hidden', visibleInGroup === 0);
      });

      if (countEl) {
        countEl.textContent =
          'Showing ' + visibleTotal + ' of ' + items.length + (visibleTotal === 1 ? ' entry' : ' entries');
      }
      if (emptyState) {
        emptyState.classList.toggle('is-visible', visibleTotal === 0);
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCategory = btn.getAttribute('data-pub-filter') || 'all';
        filterButtons.forEach(function (other) {
          other.classList.toggle('is-active', other === btn);
          other.setAttribute('aria-pressed', String(other === btn));
        });
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }

    if (expandAllBtn) {
      expandAllBtn.addEventListener('click', function () {
        items.forEach(function (item) {
          if (!item.classList.contains('is-hidden')) {
            setItemExpanded(item, true);
          }
        });
      });
    }

    if (collapseAllBtn) {
      collapseAllBtn.addEventListener('click', function () {
        items.forEach(function (item) {
          setItemExpanded(item, false);
        });
      });
    }

    applyFilters();
  }

  /* ---------- Achievements Timeline Filters ---------- */
  function initTimelineFilters() {
    const items = Array.from(document.querySelectorAll('.timeline-item'));
    const filterButtons = Array.from(document.querySelectorAll('[data-timeline-filter]'));
    const countEl = document.getElementById('timeline-count');
    if (!items.length || !filterButtons.length) return;

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const category = btn.getAttribute('data-timeline-filter') || 'all';
        filterButtons.forEach(function (other) {
          other.classList.toggle('is-active', other === btn);
          other.setAttribute('aria-pressed', String(other === btn));
        });

        let visible = 0;
        items.forEach(function (item) {
          const itemCat = item.getAttribute('data-category');
          const show = category === 'all' || itemCat === category;
          item.classList.toggle('is-hidden', !show);
          if (show) visible += 1;
        });

        if (countEl) {
          countEl.textContent =
            'Showing ' + visible + ' of ' + items.length + (visible === 1 ? ' milestone' : ' milestones');
        }
      });
    });
  }

  /* ---------- Copy-to-Clipboard Helpers ---------- */
  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const value = btn.getAttribute('data-copy') || '';
        const label = btn.getAttribute('data-copy-label') || 'Copied to clipboard';
        if (!value) return;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(
            function () {
              showToast(label);
            },
            function () {
              fallbackCopy(value, label);
            }
          );
        } else {
          fallbackCopy(value, label);
        }
      });
    });
  }

  function fallbackCopy(text, label) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast(label);
    } catch (_err) {
      showToast('Unable to copy automatically');
    }
    document.body.removeChild(area);
  }

  /* ---------- Academic Inquiry Form (Static Preview Feedback) ---------- */
  function initInquiryForm() {
    const form = document.getElementById('inquiry-form');
    const status = document.getElementById('inquiry-status');
    if (!form || !status) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const topicSelect = form.querySelector('#inquiry-topic');
      const topic = topicSelect ? topicSelect.value : 'Academic Inquiry';

      status.textContent =
        'Thank you for your ' +
        topic.toLowerCase() +
        '. This static academic portfolio preview does not transmit emails—please write directly to hod.comp@dypcoei.edu.in for an official response.';
      status.classList.add('is-visible');
      form.reset();
      showToast('Inquiry preview recorded');
    });
  }

  /* ---------- Dynamic Year Guard ---------- */
  function initYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ---------- Initialize ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    initMobileDrawer();
    initBackToTop();
    initPublications();
    initTimelineFilters();
    initCopyButtons();
    initInquiryForm();
    initYear();
  });
})();
