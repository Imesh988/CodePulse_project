document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('globalSearch');
  input?.addEventListener('input', () => {
    const term = input.value.toLowerCase().trim();
    document.querySelectorAll('.article-card').forEach(card => {
      const content = `${card.dataset.search || ''} ${card.textContent}`.toLowerCase();
      card.classList.toggle('hidden', term.length > 0 && !content.includes(term));
    });
  });
});
