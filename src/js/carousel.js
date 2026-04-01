/**
 * Infinite Moving Cards (Vanilla JS Version)
 * Inspirado em Aceternity UI
 */
export function initCarousel() {
  const track = document.getElementById('carouselTrack');
  if (!track) return;

  // Duplicar os itens para criar o efeito infinito
  const items = Array.from(track.children);
  items.forEach(item => {
    const clone = item.cloneNode(true);
    // Garantir que clones não tenham IDs duplicados se existirem
    track.appendChild(clone);
  });

  // Configurar velocidade (baseado no componente React: slow = 80s)
  track.style.setProperty('--animation-duration', '60s');
  
  // Direção padrão é 'left' (forwards no CSS)
  track.style.setProperty('--animation-direction', 'forwards');
}
