export function initAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

  // Scroll Reveal para How It Works (Simples e Direto - Ativa no centro da tela)
  const howObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // Quando o elemento intersecciona o centro da tela (-40% de margem em cima e embaixo)
        if (entry.isIntersecting) {
          entry.target.classList.add('is-active');
        } else {
          entry.target.classList.remove('is-active');
        }
      });
    },
    { 
      threshold: 0,
      // Faz com que ative somente quando estiver bem no centro da tela (ignorando o rodapé e topo)
      rootMargin: "-40% 0px -40% 0px"
    }
  );

  document.querySelectorAll('.how__step, .how__line').forEach(el => howObserver.observe(el));
}
