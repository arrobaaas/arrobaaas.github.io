/**
 * nav.js — menú de navegación móvil.
 * El botón [data-nav-toggle] abre/cierra el panel #menu-movil, actualizando
 * aria-expanded. Se cierra con Escape, al elegir un enlace o al pasar a escritorio.
 */

export function initNav(doc = document, win = globalThis.window) {
  const button = doc.querySelector('[data-nav-toggle]');
  const menu = doc.getElementById(button?.getAttribute('aria-controls') ?? '');
  if (!button || !menu) return;

  const setOpen = (open) => {
    button.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  };

  button.addEventListener('click', () => {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });

  // Cerrar al navegar a una sección.
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  // Cerrar con Escape y devolver el foco al botón (accesibilidad).
  doc.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });

  // En pantallas md+ el menú móvil no se usa: dejarlo cerrado.
  win?.matchMedia?.('(min-width: 768px)').addEventListener?.('change', (e) => {
    if (e.matches) setOpen(false);
  });
}
