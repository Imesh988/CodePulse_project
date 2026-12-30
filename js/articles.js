window.filterArticles = category => {
  const cards = document.querySelectorAll('.article-card');
  cards.forEach(card => {
    const matches = category === 'All' || card.dataset.category === category;
    card.classList.toggle('hidden', !matches);
  });
  document.querySelectorAll('.filter').forEach(button => {
    button.classList.toggle('active', button.dataset.category === category);
  });
};
