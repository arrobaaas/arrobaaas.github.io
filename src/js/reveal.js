/**
 * reveal.js — animación sutil al hacer scroll (aparece con un pequeño desplazamiento).
 * Los elementos con [data-reveal] reciben la clase .is-visible al entrar en pantalla.
 * El CSS solo los oculta si <html> tiene la clase "js" (sin JS, todo es visible)
 * y no anima nada con prefers-reduced-motion.
 */
export function initReveal(root = document) {
  const elements = root.querySelectorAll('[data-reveal]:not(.is-visible)');
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (reduced || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // solo una vez
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );
  elements.forEach((el) => observer.observe(el));
}
