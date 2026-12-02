(function () {
  var heroVideo = document.querySelector('.home-hero__media video');
  if (heroVideo) {
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    heroVideo.addEventListener('error', function () {
      heroVideo.classList.add('is-unavailable');
    });
    heroVideo.addEventListener('timeupdate', function () {
      if (heroVideo.currentTime >= 4.6) heroVideo.pause();
    });
    reducedMotion.addEventListener('change', function (event) {
      if (event.matches) heroVideo.pause();
    });
    if (!reducedMotion.matches) {
      heroVideo.src = heroVideo.dataset.src;
      heroVideo.play().catch(function () {
        heroVideo.classList.add('is-unavailable');
      });
    }
  }

  // 1. Mobile navigation drawer toggle
  var toggle = document.getElementById('nav-toggle-btn');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    var menus = nav.querySelectorAll('.mega-menu > button');
    function closeMenus(except) {
      menus.forEach(function (menu) {
        if (menu !== except) menu.setAttribute('aria-expanded', 'false');
      });
    }
    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('is-open', !expanded);
      if (expanded) closeMenus();
    });
    menus.forEach(function (menu) {
      menu.addEventListener('click', function () {
        var opening = menu.getAttribute('aria-expanded') === 'false';
        closeMenus(menu);
        menu.setAttribute('aria-expanded', String(opening));
      });
    });
    document.addEventListener('click', function (event) {
      if (!nav.contains(event.target)) closeMenus();
    });
    nav.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      var openMenu = nav.querySelector('.mega-menu > button[aria-expanded="true"]');
      if (openMenu) {
        openMenu.setAttribute('aria-expanded', 'false');
        openMenu.focus();
      } else if (nav.classList.contains('is-open')) {
        toggle.click();
        toggle.focus();
      }
    });
  }

  // 2. Hide sticky mobile bar when booking form submit area is visible
  var stickyBar = document.getElementById('mobile-sticky-bar');
  var formButtons = document.querySelectorAll('.js-form-submit-area');
  if (stickyBar && formButtons.length > 0 && 'IntersectionObserver' in window) {
    var visibleForms = new Set();
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            visibleForms.add(entry.target);
          } else {
            visibleForms.delete(entry.target);
          }
        });
        stickyBar.classList.toggle('is-hidden', visibleForms.size > 0);
      },
      { threshold: 0.05 }
    );
    formButtons.forEach(function (el) {
      observer.observe(el);
    });
  }

  // 3. Analytics helper
  function pushAnalytics(eventName, payload) {
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(Object.assign({ event: eventName }, payload));
    }
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
  }

  // 4. Call link tracking
  document.querySelectorAll('.js-call-link').forEach(function (link) {
    link.addEventListener('click', function () {
      pushAnalytics('call_click', {
        state: '',
        region: '',
        suburb: '',
        page_path: window.location.pathname,
      });
    });
  });

  // 5. Shared suburb index cache
  var suburbCache = null;
  function getSuburbIndex() {
    if (!suburbCache) {
      suburbCache = fetch('/data/suburbs-search.json')
        .then(function (r) {
          return r.ok ? r.json() : [];
        })
        .catch(function () {
          return [];
        });
    }
    return suburbCache;
  }

  // 6. Suburb and postcode search widget
  document.querySelectorAll('.suburb-search').forEach(function (widget) {
    var input = widget.querySelector('.js-suburb-search-input');
    var results = widget.querySelector('.js-suburb-search-results');
    if (!input || !results) return;

    input.addEventListener('input', async function () {
      var q = input.value.trim().toLowerCase();
      if (q.length < 2) {
        results.hidden = true;
        results.innerHTML = '';
        return;
      }
      var data = await getSuburbIndex();
      var matches = data
        .filter(function (row) {
          return (
            row.suburb.toLowerCase().includes(q) ||
            (row.postcode && row.postcode.startsWith(q)) ||
            (row.region && row.region.toLowerCase().includes(q))
          );
        })
        .slice(0, 12);

      results.innerHTML = '';
      if (matches.length === 0) {
        var empty = document.createElement('li');
        empty.className = 'suburb-search__empty';
        empty.innerHTML =
          'No exact match found. <a href="/contact/#booking-form">Send a direct enquiry</a> with your suburb and postcode.';
        results.appendChild(empty);
        results.hidden = false;
        return;
      }

      matches.forEach(function (item) {
        var li = document.createElement('li');
        li.className = 'suburb-search__item';
        var contactHref =
          '/contact/?suburb=' +
          encodeURIComponent(item.suburb) +
          '&postcode=' +
          encodeURIComponent(item.postcode || '') +
          '#booking-form';
        var targetHref =
          item.published && item.url
            ? item.url
            : item.parentPublished && item.parentHub
            ? item.parentHub
            : contactHref;
        var targetLabel = item.published
          ? 'View suburb page'
          : item.parentPublished
          ? 'View region hub'
          : 'Book onsite visit';

        var info = document.createElement('div');
        info.className = 'suburb-search__info';
        var nameEl = document.createElement('strong');
        nameEl.textContent = item.suburb + (item.postcode ? ' ' + item.postcode : '');
        var stateBadge = document.createElement('span');
        stateBadge.className = 'badge';
        stateBadge.textContent = item.state;
        var regionEl = document.createElement('span');
        regionEl.className = 'muted';
        regionEl.textContent = item.region;
        info.appendChild(nameEl);
        info.appendChild(stateBadge);
        info.appendChild(regionEl);

        var action = document.createElement('a');
        action.href = targetHref;
        action.className = 'btn btn--outline suburb-search__action';
        action.textContent = targetLabel;

        li.appendChild(info);
        li.appendChild(action);
        results.appendChild(li);
      });
      results.hidden = false;
    });
  });

  // 7. Booking form validation, suburb autocomplete, and redirect
  var params = new URLSearchParams(window.location.search);
  var paramSuburb = params.get('suburb') || '';
  var paramPostcode = params.get('postcode') || '';

  document.querySelectorAll('.js-booking-form').forEach(function (form) {
    var card = form.closest('.booking-card');
    var endpoint = (card && card.getAttribute('data-endpoint')) || '/api/enquiry';
    var submitButton = form.querySelector('button[type="submit"]');
    var submitting = false;
    var pageUrlInput = form.querySelector('.js-page-url');
    if (pageUrlInput) pageUrlInput.value = window.location.href;

    var suburbInput = form.querySelector('.js-suburb-autocomplete');
    var postcodeInput = form.querySelector('.js-postcode-input');
    var stateInput = form.querySelector('.js-state-input');
    var regionInput = form.querySelector('.js-region-input');
    var suggestionList = form.querySelector('.js-suburb-suggestions');
    var checkbox = form.querySelector('.js-terms-checkbox');
    var errorBox = form.querySelector('.js-form-error');

    if (paramSuburb && suburbInput && !suburbInput.value) {
      suburbInput.value = paramSuburb;
    }
    if (paramPostcode && postcodeInput && !postcodeInput.value) {
      postcodeInput.value = paramPostcode;
    }

    var started = false;
    form.addEventListener(
      'focusin',
      function () {
        if (!started) {
          started = true;
          pushAnalytics('form_start', {
            state: stateInput ? stateInput.value : '',
            region: regionInput ? regionInput.value : '',
            suburb: suburbInput ? suburbInput.value : '',
          });
        }
      },
      { passive: true }
    );

    if (suburbInput && suggestionList) {
      suburbInput.addEventListener('input', async function () {
        var q = suburbInput.value.trim().toLowerCase();
        if (q.length < 2) {
          suggestionList.hidden = true;
          suggestionList.innerHTML = '';
          suburbInput.setAttribute('aria-expanded', 'false');
          return;
        }
        var rows = await getSuburbIndex();
        var matches = rows
          .filter(function (item) {
            return (
              item.suburb.toLowerCase().includes(q) ||
              (item.postcode && item.postcode.startsWith(q))
            );
          })
          .slice(0, 8);

        if (matches.length === 0) {
          suggestionList.hidden = true;
          suggestionList.innerHTML = '';
          suburbInput.setAttribute('aria-expanded', 'false');
          return;
        }

        suggestionList.innerHTML = '';
        matches.forEach(function (item) {
          var li = document.createElement('li');
          li.setAttribute('role', 'option');
          li.tabIndex = 0;
          li.className = 'autocomplete-item';
          li.textContent =
            item.suburb + ', ' + item.state + (item.postcode ? ' ' + item.postcode : '');
          li.addEventListener('click', function () {
            suburbInput.value = item.suburb;
            if (postcodeInput && item.postcode) postcodeInput.value = item.postcode;
            if (stateInput) stateInput.value = item.state;
            if (regionInput) regionInput.value = item.region;
            suggestionList.hidden = true;
            suburbInput.setAttribute('aria-expanded', 'false');
          });
          li.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              li.click();
            }
          });
          suggestionList.appendChild(li);
        });
        suggestionList.hidden = false;
        suburbInput.setAttribute('aria-expanded', 'true');
      });

      document.addEventListener('click', function (ev) {
        if (!form.contains(ev.target)) {
          suggestionList.hidden = true;
          suburbInput.setAttribute('aria-expanded', 'false');
        }
      });
    }

    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      if (submitting) return;
      if (errorBox) {
        errorBox.hidden = true;
        errorBox.textContent = '';
      }

      var hp = form.querySelector('input[name="website_url"]');
      if (hp && hp.value.trim() !== '') {
        return;
      }

      if (!checkbox || !checkbox.checked) {
        if (errorBox) {
          errorBox.textContent =
            'Please tick the Terms and Conditions and Booking Payment Cancellation Terms checkbox below the submit button before sending your enquiry.';
          errorBox.hidden = false;
        }
        if (checkbox) checkbox.focus();
        return;
      }

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      submitting = true;
      if (submitButton) submitButton.disabled = true;
      try {
        var result = await fetch(endpoint, { method: 'POST', body: new FormData(form) });
        if (result.status !== 204) throw new Error('Submission request failed');
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = result && result.status === 400
            ? 'Check your contact and booking details, then try again.'
            : 'Your enquiry could not be sent online right now. Please call us directly on 485934146.';
          errorBox.hidden = false;
        }
        submitting = false;
        if (submitButton) submitButton.disabled = false;
        return;
      }

      pushAnalytics('form_submit', {
        state: stateInput ? stateInput.value : '',
        region: regionInput ? regionInput.value : '',
        suburb: suburbInput ? suburbInput.value : '',
      });

      window.location.assign('/thank-you/');
    });
  });

  // 8. Gallery filters
  var typeSelect = document.querySelector('.js-gallery-type');
  var stateSelect = document.querySelector('.js-gallery-state');
  var galleryItems = document.querySelectorAll('.gallery-item');
  if (typeSelect && stateSelect && galleryItems.length > 0) {
    var applyGallery = function () {
      var t = typeSelect.value;
      var s = stateSelect.value;
      galleryItems.forEach(function (el) {
        var matchType = t === 'all' || el.getAttribute('data-type') === t;
        var matchState = s === 'all' || el.getAttribute('data-state') === s;
        el.hidden = !(matchType && matchState);
      });
    };
    typeSelect.addEventListener('change', applyGallery);
    stateSelect.addEventListener('change', applyGallery);
  }

  // 9. Reviews filter
  var revSelect = document.querySelector('.js-review-state');
  var revCards = document.querySelectorAll('.review-card');
  if (revSelect && revCards.length > 0) {
    revSelect.addEventListener('change', function () {
      var val = revSelect.value;
      revCards.forEach(function (c) {
        c.hidden = val !== 'all' && c.getAttribute('data-state') !== val;
      });
    });
  }
})();
