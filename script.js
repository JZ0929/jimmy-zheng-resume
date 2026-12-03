(function () {
  'use strict';

  var currentLang = 'zh';
  var activeFilter = 'all';
  var toastTimer = null;

  var FILTER_LABELS = {
    all: {
      zh: '全部經歷',
      en: 'All Roles'
    },
    'healthcare-ops': {
      zh: '醫療與營運',
      en: 'Healthcare & Ops'
    },
    'marketing-digital': {
      zh: '行銷與數位',
      en: 'Marketing & Digital'
    },
    'sales-early': {
      zh: '業務與早期歷練',
      en: 'Sales & Early Career'
    }
  };

  var COPY_LABELS_EN = {
    '手機號碼': 'Mobile',
    'E-mail': 'E-mail'
  };

  function init() {
    var htmlEl = document.documentElement;
    var mainNav = document.getElementById('main-nav');
    var menuToggle = document.getElementById('menu-toggle');
    var langToggle = document.getElementById('lang-toggle');
    var printButtons = document.querySelectorAll('.js-print-trigger');
    var navLinks = document.querySelectorAll('#main-nav .nav-link');
    var filterButtons = document.querySelectorAll('.filter-group .filter-btn');
    var timelineItems = document.querySelectorAll('#experience-timeline .timeline-item');
    var experienceCount = document.getElementById('experience-count');
    var copyButtons = document.querySelectorAll('.copy-btn[data-copy]');
    var toastEl = document.getElementById('toast');
    var revealItems = document.querySelectorAll('.reveal');

    // -------------------------------------------------------------------------
    // 1. Mobile Navigation Toggle
    // -------------------------------------------------------------------------
    function setMenuOpen(isOpen) {
      if (!mainNav || !menuToggle) return;
      mainNav.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute(
        'aria-label',
        isOpen
          ? (currentLang === 'zh' ? '關閉導覽選單' : 'Close navigation menu')
          : (currentLang === 'zh' ? '開啟導覽選單' : 'Open navigation menu')
      );
    }

    if (menuToggle && mainNav) {
      menuToggle.addEventListener('click', function () {
        var isOpen = mainNav.classList.contains('is-open');
        setMenuOpen(!isOpen);
      });

      navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          setMenuOpen(false);
        });
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
          setMenuOpen(false);
          menuToggle.focus();
        }
      });

      document.addEventListener('click', function (event) {
        if (!mainNav.classList.contains('is-open')) return;
        var target = event.target;
        if (target instanceof Node && !mainNav.contains(target) && !menuToggle.contains(target)) {
          setMenuOpen(false);
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth > 900 && mainNav.classList.contains('is-open')) {
          setMenuOpen(false);
        }
      });
    }

    // -------------------------------------------------------------------------
    // 2. Bilingual Toggle (Traditional Chinese / English)
    // -------------------------------------------------------------------------
    function applyLanguage(lang) {
      currentLang = lang === 'en' ? 'en' : 'zh';
      htmlEl.setAttribute('lang', currentLang === 'zh' ? 'zh-Hant' : 'en');

      if (langToggle) {
        langToggle.setAttribute('aria-pressed', String(currentLang === 'en'));
      }

      document.title = currentLang === 'zh'
        ? '鄭宇君 Jimmy Zheng | 個人履歷 Resume'
        : 'Jimmy Zheng (鄭宇君) | Personal Resume';

      var translatableEls = document.querySelectorAll('[data-zh][data-en]');
      translatableEls.forEach(function (el) {
        // Avoid overwriting temporary "Copied" button feedback while active
        if (el.classList.contains('is-copied')) return;
        var nextText = el.dataset[currentLang];
        if (typeof nextText === 'string') {
          el.textContent = nextText;
        }
      });

      if (menuToggle && mainNav) {
        var isOpen = mainNav.classList.contains('is-open');
        menuToggle.setAttribute(
          'aria-label',
          isOpen
            ? (currentLang === 'zh' ? '關閉導覽選單' : 'Close navigation menu')
            : (currentLang === 'zh' ? '開啟導覽選單' : 'Open navigation menu')
        );
      }

      if (mainNav) {
        mainNav.setAttribute('aria-label', currentLang === 'zh' ? '主要導覽' : 'Main navigation');
      }
    }

    if (langToggle) {
      langToggle.addEventListener('click', function () {
        applyLanguage(currentLang === 'zh' ? 'en' : 'zh');
      });
    }

    // -------------------------------------------------------------------------
    // 3. Experience Industry / Role Filter Pills
    // -------------------------------------------------------------------------
    function updateExperienceCount(filterKey, visibleCount, totalCount) {
      if (!experienceCount) return;

      var zhText;
      var enText;

      if (filterKey === 'all') {
        zhText = '共 ' + totalCount + ' 項工作經歷（2006/1 – 2026/9）';
        enText = totalCount + ' roles (2006/1 – 2026/9)';
      } else {
        var labelObj = FILTER_LABELS[filterKey] || { zh: filterKey, en: filterKey };
        zhText = '顯示 ' + visibleCount + ' 項「' + labelObj.zh + '」經歷（共 ' + totalCount + ' 項）';
        enText = 'Showing ' + visibleCount + ' ' + labelObj.en + ' roles (of ' + totalCount + ')';
      }

      experienceCount.dataset.zh = zhText;
      experienceCount.dataset.en = enText;
      experienceCount.textContent = currentLang === 'zh' ? zhText : enText;
    }

    function applyFilter(filterKey) {
      activeFilter = filterKey || 'all';
      var visibleCount = 0;
      var totalCount = timelineItems.length;

      filterButtons.forEach(function (btn) {
        var isMatch = btn.dataset.filter === activeFilter;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-pressed', String(isMatch));
      });

      timelineItems.forEach(function (item) {
        var category = item.dataset.category || '';
        var shouldShow = activeFilter === 'all' || category === activeFilter;

        item.classList.toggle('is-hidden', !shouldShow);
        item.hidden = !shouldShow;

        if (shouldShow) {
          visibleCount += 1;
          item.classList.add('is-visible');
        }
      });

      updateExperienceCount(activeFilter, visibleCount, totalCount);
    }

    if (filterButtons.length > 0 && timelineItems.length > 0) {
      filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          applyFilter(btn.dataset.filter || 'all');
        });
      });
    }

    // -------------------------------------------------------------------------
    // 4. Copy-to-Clipboard + Accessible Toast Notification
    // -------------------------------------------------------------------------
    function showToast(message) {
      if (!toastEl) return;

      if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
      }

      toastEl.textContent = message;
      toastEl.setAttribute('aria-hidden', 'false');
      toastEl.classList.add('is-visible');

      toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-visible');
        toastEl.setAttribute('aria-hidden', 'true');
        toastTimer = null;
      }, 2800);
    }

    function fallbackCopyText(text) {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();

      var succeeded = false;
      try {
        succeeded = document.execCommand('copy');
      } catch (err) {
        succeeded = false;
      }

      document.body.removeChild(textarea);
      return succeeded;
    }

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(
          function () { return true; },
          function () { return fallbackCopyText(text); }
        );
      }
      return Promise.resolve(fallbackCopyText(text));
    }

    copyButtons.forEach(function (btn) {
      var resetTimer = null;

      btn.addEventListener('click', function () {
        var value = btn.dataset.copy || '';
        var rawLabel = btn.dataset.copyLabel || '';
        var displayLabel = currentLang === 'zh'
          ? rawLabel
          : (COPY_LABELS_EN[rawLabel] || rawLabel || 'Contact');

        if (!value) return;

        copyText(value).then(function (ok) {
          if (ok) {
            var successMsg = currentLang === 'zh'
              ? '已複製' + displayLabel + '：' + value
              : 'Copied ' + displayLabel + ': ' + value;
            showToast(successMsg);

            if (resetTimer) {
              clearTimeout(resetTimer);
            }
            btn.classList.add('is-copied');
            btn.textContent = currentLang === 'zh' ? '已複製 ✓' : 'Copied ✓';

            resetTimer = setTimeout(function () {
              btn.classList.remove('is-copied');
              if (btn.dataset[currentLang]) {
                btn.textContent = btn.dataset[currentLang];
              }
              resetTimer = null;
            }, 1800);
          } else {
            var failMsg = currentLang === 'zh'
              ? '無法自動複製，請手動選取：' + value
              : 'Copy unavailable. Please copy manually: ' + value;
            showToast(failMsg);
          }
        });
      });
    });

    // -------------------------------------------------------------------------
    // 5. Print / Save as PDF
    // -------------------------------------------------------------------------
    function revealAll() {
      revealItems.forEach(function (el) {
        el.classList.add('is-visible');
      });
    }

    printButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setMenuOpen(false);
        revealAll();
        window.print();
      });
    });

    window.addEventListener('beforeprint', function () {
      revealAll();
    });

    // -------------------------------------------------------------------------
    // 6. Active Navigation Highlighting on Scroll
    // -------------------------------------------------------------------------
    var sectionLinkMap = new Map();
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href && href.charAt(0) === '#') {
        var section = document.getElementById(href.slice(1));
        if (section) {
          sectionLinkMap.set(section, link);
        }
      }
    });

    function setActiveNavById(sectionId) {
      navLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        link.classList.toggle('is-active', Boolean(sectionId) && href === '#' + sectionId);
      });
    }

    var observedSections = [];
    var heroSection = document.getElementById('hero');
    if (heroSection) observedSections.push(heroSection);
    sectionLinkMap.forEach(function (_, section) {
      observedSections.push(section);
    });

    function syncActiveNavByPosition() {
      if (!observedSections.length) return;

      // Clear active highlight when near top hero area
      if (window.scrollY < 80) {
        setActiveNavById(null);
        return;
      }

      // Highlight final contact section when scrolled to page bottom
      var docEl = document.documentElement;
      if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 24) {
        var lastSection = observedSections[observedSections.length - 1];
        if (lastSection && sectionLinkMap.has(lastSection)) {
          setActiveNavById(lastSection.id);
          return;
        }
      }

      var headerEl = document.getElementById('site-header');
      var offset = (headerEl ? headerEl.offsetHeight : 72) + 48;
      var activeId = null;

      observedSections.forEach(function (section) {
        var rect = section.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > offset) {
          activeId = section.id;
        }
      });

      if (activeId === 'hero') {
        setActiveNavById(null);
      } else if (activeId) {
        setActiveNavById(activeId);
      }
    }

    if ('IntersectionObserver' in window && observedSections.length > 0) {
      var intersectingIds = new Set();

      var navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              intersectingIds.add(entry.target.id);
            } else {
              intersectingIds.delete(entry.target.id);
            }
          });

          if (window.scrollY < 80) {
            setActiveNavById(null);
            return;
          }

          var docEl = document.documentElement;
          if (window.innerHeight + window.scrollY >= docEl.scrollHeight - 24) {
            var lastSection = observedSections[observedSections.length - 1];
            if (lastSection && sectionLinkMap.has(lastSection)) {
              setActiveNavById(lastSection.id);
              return;
            }
          }

          // Choose first matching nav section currently intersecting in document order
          var chosenId = null;
          for (var i = 0; i < observedSections.length; i += 1) {
            var sec = observedSections[i];
            if (intersectingIds.has(sec.id)) {
              chosenId = sec.id === 'hero' ? null : sec.id;
              if (sec.id !== 'hero') break;
            }
          }

          if (chosenId !== null || intersectingIds.has('hero')) {
            setActiveNavById(chosenId);
          } else {
            syncActiveNavByPosition();
          }
        },
        {
          rootMargin: '-18% 0px -52% 0px',
          threshold: [0, 0.15, 0.4]
        }
      );

      observedSections.forEach(function (section) {
        navObserver.observe(section);
      });
    }

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        var href = link.getAttribute('href');
        if (href && href.charAt(0) === '#') {
          var targetId = href.slice(1);
          setActiveNavById(targetId);
          var targetSection = document.getElementById(targetId);
          if (targetSection) {
            targetSection.classList.add('is-visible');
            targetSection.querySelectorAll('.reveal').forEach(function (child) {
              child.classList.add('is-visible');
            });
          }
        }
      });
    });

    // -------------------------------------------------------------------------
    // 7. Scroll-Reveal Animation (with reduced-motion & immediate fallback)
    // -------------------------------------------------------------------------
    var prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function revealVisibleInViewport() {
      var thresholdY = window.innerHeight * 0.96;
      revealItems.forEach(function (el) {
        if (el.classList.contains('is-visible')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top <= thresholdY) {
          el.classList.add('is-visible');
        }
      });
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealAll();
    } else {
      revealVisibleInViewport();

      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.05,
          rootMargin: '0px 0px -24px 0px'
        }
      );

      revealItems.forEach(function (el) {
        if (!el.classList.contains('is-visible')) {
          revealObserver.observe(el);
        }
      });

      window.addEventListener('hashchange', function () {
        var hash = window.location.hash;
        if (hash && hash.length > 1) {
          var target = document.getElementById(hash.slice(1));
          if (target) {
            target.classList.add('is-visible');
            target.querySelectorAll('.reveal').forEach(function (child) {
              child.classList.add('is-visible');
            });
          }
        }
        revealVisibleInViewport();
      });

      // Safety fallback: ensure no section stays hidden if IntersectionObserver is skipped
      if (document.readyState === 'complete') {
        setTimeout(revealAll, 1000);
      } else {
        window.addEventListener('load', function () {
          setTimeout(revealAll, 1000);
        });
      }
    }

    // Unified rAF-throttled scroll sync for nav edge cases & reveal fallback
    var scrollTicking = false;
    window.addEventListener(
      'scroll',
      function () {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(function () {
          syncActiveNavByPosition();
          if (!prefersReducedMotion) {
            revealVisibleInViewport();
          }
          scrollTicking = false;
        });
      },
      { passive: true }
    );

    // Ensure initial nav highlight matches initial scroll position (e.g., deep link)
    syncActiveNavByPosition();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
