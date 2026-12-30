document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  const searchToggle = document.getElementById('searchToggle');
  const searchPanel = document.getElementById('searchPanel');
  const searchClose = document.getElementById('searchClose');

  window.addEventListener('scroll', () => header?.classList.toggle('scrolled', window.scrollY > 24), { passive: true });

  menuToggle?.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  mainNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  searchToggle?.addEventListener('click', () => {
    const open = searchPanel.classList.toggle('open');
    searchPanel.setAttribute('aria-hidden', String(!open));
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) document.getElementById('globalSearch')?.focus();
  });
  searchClose?.addEventListener('click', () => {
    searchPanel.classList.remove('open');
    searchPanel.setAttribute('aria-hidden', 'true');
    searchToggle?.setAttribute('aria-expanded', 'false');
  });

  const loader = document.getElementById('pageLoader');
  window.addEventListener('load', () => setTimeout(() => loader?.classList.add('hidden'), 350));

  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm?.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.getElementById('newsletterEmail');
    const message = document.getElementById('formMessage');
    if (!input.value.trim() || !input.validity.valid) {
      message.textContent = 'Please enter a valid email address.';
      message.style.color = '#ff9a9a';
      input.focus();
      return;
    }
    message.textContent = 'Thanks — your demo subscription is confirmed.';
    message.style.color = '#64f5a4';
    newsletterForm.reset();
  });

  document.querySelectorAll('.filter').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      window.filterArticles?.(button.dataset.category);
    });
  });

  document.querySelectorAll('[data-category-link]').forEach(link => {
    link.addEventListener('click', () => {
      const category = link.dataset.categoryLink;
      setTimeout(() => window.filterArticles?.(category), 20);
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) { event.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
});
