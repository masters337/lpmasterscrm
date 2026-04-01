export function initAccordion() {
  document.querySelectorAll('.faq__question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const isActive = item.classList.contains('active');
      
      // Fecha todos os outros (accordion behavior)
      document.querySelectorAll('.faq__item').forEach(i => i.classList.remove('active'));
      
      // Abre o atual se não estava aberto
      if (!isActive) item.classList.add('active');
    });
  });
}
