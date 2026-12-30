window.CodePulseNavigationRedirect = (() => {
  const state = {
    pending: false,
    directTab: null,
    pollTimer: null,
    fallbackTimer: null,
    destination: null
  };

  const isValidUrl = value => {
    if (typeof value !== 'string' || value.trim() === '') return false;
    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch (_) {
      return false;
    }
  };

  const ensureFallback = () => {
    let fallback = document.getElementById('navigationRedirectFallback');
    if (fallback) return fallback;

    fallback = document.createElement('div');
    fallback.id = 'navigationRedirectFallback';
    fallback.className = 'navigation-fallback';
    fallback.setAttribute('role', 'alertdialog');
    fallback.setAttribute('aria-modal', 'true');
    fallback.innerHTML = `
      <div class="navigation-fallback-icon"><i class="fa-solid fa-window-restore"></i></div>
      <div class="navigation-fallback-copy">
        <strong>Recommended website did not open</strong>
        <span>Your browser blocked the new tab. You can continue to your selected CodePulse destination below.</span>
      </div>
      <div class="navigation-fallback-actions">
        <button id="navigationContinue" type="button">Continue</button>
        <button id="navigationCancel" type="button">Cancel</button>
      </div>`;
    document.body.appendChild(fallback);

    fallback.querySelector('#navigationContinue').addEventListener('click', () => {
      const destination = state.destination;
      hideFallback();
      resetPending();
      if (destination) navigateDestination(destination);
    });

    fallback.querySelector('#navigationCancel').addEventListener('click', () => {
      hideFallback();
      resetPending();
    });

    return fallback;
  };

  const showFallback = destination => {
    state.destination = destination;
    ensureFallback().classList.add('show');
  };

  const hideFallback = () => {
    document.getElementById('navigationRedirectFallback')?.classList.remove('show');
  };

  const resetPending = () => {
    if (state.pollTimer) window.clearInterval(state.pollTimer);
    if (state.fallbackTimer) window.clearTimeout(state.fallbackTimer);
    state.pollTimer = null;
    state.fallbackTimer = null;
    state.pending = false;
    state.directTab = null;
  };

  const navigateDestination = destination => {
    if (!destination || destination.origin !== window.location.origin) return;

    if (destination.pathname === window.location.pathname && destination.search === window.location.search) {
      if (destination.hash) {
        window.location.hash = destination.hash;
      }

      const category = destination.category;
      if (category && typeof window.filterArticles === 'function') {
        window.filterArticles(category);
      }

      const target = destination.hash ? document.querySelector(destination.hash) : null;
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    window.location.assign(destination.href);
  };

  const openDirectLinkThenNavigate = (link, event) => {
    event.preventDefault();

    if (state.pending) return;

    const config = typeof REDIRECT_CONFIG === 'undefined' ? null : REDIRECT_CONFIG;
    if (!config || !isValidUrl(config.directLink)) {
      navigateDestination(link.destination);
      return;
    }

    state.pending = true;
    state.destination = link.destination;

    if (typeof window.cancelAutomaticRedirect === 'function') {
      window.cancelAutomaticRedirect();
    }

    let directTab = null;
    try {
      directTab = window.open(config.directLink.trim(), '_blank');
    } catch (_) {
      directTab = null;
    }

    if (!directTab) {
      showFallback(link.destination);
      return;
    }

    state.directTab = directTab;
    try { directTab.opener = null; } catch (_) {}

    state.pollTimer = window.setInterval(() => {
      let closed = false;
      try { closed = directTab.closed === true; } catch (_) { closed = false; }

      if (closed) {
        window.clearInterval(state.pollTimer);
        state.pollTimer = null;
        const destination = state.destination;
        resetPending();
        if (destination) navigateDestination(destination);
      }
    }, 500);
  };

  const shouldHandleLink = anchor => {
    if (!(anchor instanceof HTMLAnchorElement)) return false;
    if (anchor.classList.contains('redirect-button')) return false;
    if (anchor.hasAttribute('download') || anchor.dataset.noDirectLink === 'true') return false;

    const href = anchor.getAttribute('href');
    if (!href || href === '#' || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return false;

    let destination;
    try { destination = new URL(href, window.location.href); } catch (_) { return false; }

    if (destination.origin !== window.location.origin) return false;

    destination.category = anchor.dataset.categoryLink || null;
    anchor.destinationUrl = destination;
    return true;
  };

  document.addEventListener('click', event => {
    const anchor = event.target.closest('a');
    if (!anchor || !shouldHandleLink(anchor)) return;

    openDirectLinkThenNavigate({ destination: anchor.destinationUrl }, event);
  }, true);

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-direct-destination], button[data-href]');
    if (!button || button.classList.contains('redirect-button') || button.dataset.noDirectLink === 'true') return;

    const href = button.dataset.directDestination || button.dataset.href;
    let destination;
    try { destination = new URL(href, window.location.href); } catch (_) { return; }

    if (destination.origin !== window.location.origin) return;
    destination.category = button.dataset.categoryLink || null;
    openDirectLinkThenNavigate({ destination }, event);
  }, true);

  return {
    openDirectLinkThenNavigate,
    navigateDestination,
    resetPending
  };
})();
