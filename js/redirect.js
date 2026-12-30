window.initializeRedirects = () => {
  const config = typeof REDIRECT_CONFIG === 'undefined' ? null : REDIRECT_CONFIG;
  const storageKey = 'codepulse_first_visit_redirect_done';

  if (!config || document.body.dataset.redirectInitialized === 'true') return;

  const pathname = window.location.pathname;
  const isHomepage = pathname === '/' || /(^|\/)(index\.html)?$/.test(pathname);
  if (!isHomepage) return;

  const isValidUrl = value => {
    if (typeof value !== 'string' || value.trim() === '') return false;

    try {
      const url = new URL(value.trim());
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch (_) {
      return false;
    }
  };

  const getRedirectDone = () => {
    try {
      return window.localStorage.getItem(storageKey) === '1';
    } catch (_) {
      return false;
    }
  };

  const rememberRedirectDone = () => {
    try {
      window.localStorage.setItem(storageKey, '1');
    } catch (_) {
      // Continue safely when storage is unavailable or blocked.
    }
  };

  const validDirectLink = isValidUrl(config.directLink);
  document.body.dataset.redirectInitialized = 'true';

  document.querySelectorAll('.redirect-button').forEach(button => {
    button.addEventListener('click', () => {
      if (validDirectLink) {
        window.open(config.directLink.trim(), '_blank', 'noopener,noreferrer');
      }
    });
  });

  if (getRedirectDone() || !config.autoRedirectEnabled || !validDirectLink) return;

  const configuredDelay = Number(config.redirectDelay);
  const delayMilliseconds = Number.isFinite(configuredDelay) && configuredDelay >= 1000
    ? configuredDelay
    : 5000;

  let remainingSeconds = Math.ceil(delayMilliseconds / 1000);
  let timerId = null;
  let redirectStarted = false;

  const stopAutomaticRedirect = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  window.cancelAutomaticRedirect = () => {
    stopAutomaticRedirect();
    rememberRedirectDone();
    const toast = document.getElementById('redirectToast');
    if (toast) toast.classList.remove('show');
  };

  const redirectNow = () => {
    if (redirectStarted || !validDirectLink) return;

    redirectStarted = true;
    stopAutomaticRedirect();
    rememberRedirectDone();

    const toast = document.getElementById('redirectToast');
    if (toast) toast.classList.remove('show');

    window.location.assign(config.directLink.trim());
  };

  if (config.showCountdown) {
    const toast = document.getElementById('redirectToast');
    const number = document.getElementById('countdownNumber');
    const text = document.getElementById('countdownText');
    const destination = document.getElementById('redirectDestination');
    const continueButton = document.getElementById('continueRedirect');
    const cancelButton = document.getElementById('cancelRedirect');

    if (toast && number && text && continueButton && cancelButton) {
      if (destination) destination.textContent = config.directLink.trim();
      number.textContent = String(remainingSeconds);
      text.textContent = String(remainingSeconds);
      toast.classList.add('show');

      timerId = window.setInterval(() => {
        remainingSeconds -= 1;

        if (remainingSeconds <= 0) {
          redirectNow();
          return;
        }

        number.textContent = String(remainingSeconds);
        text.textContent = String(remainingSeconds);
      }, 1000);

      continueButton.addEventListener('click', redirectNow, { once: true });

      cancelButton.addEventListener('click', () => {
        stopAutomaticRedirect();
        rememberRedirectDone();
        toast.classList.remove('show');
      }, { once: true });

      return;
    }
  }

  timerId = window.setTimeout(redirectNow, delayMilliseconds);
};

const startRedirectWhenLoaded = () => window.initializeRedirects();

if (document.readyState === 'complete') {
  startRedirectWhenLoaded();
} else {
  window.addEventListener('load', startRedirectWhenLoaded, { once: true });
}
